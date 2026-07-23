/**
 * ColorIX API
 * Zero-dependency Node backend: authenticated users, durable JSON storage,
 * image uploads and a swappable visual inspection inference adapter.
 */
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");

const PORT = Number(process.env.PORT || 5000);
const ROOT = path.resolve(__dirname, "..");
const DATA_FILE = path.join(__dirname, "data", "store.json");
const UPLOAD_DIR = path.join(ROOT, "uploads");
const SECRET = process.env.JWT_SECRET || "change-this-colorix-secret-before-production";
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const DEFECT_TYPES = ["Shade Variation", "Print Misalignment", "Streak Marks", "Uneven Dyeing", "Color Bleeding", "Stain / Spot", "Pattern Skew"];

const state = { users: [], batches: [], nextUserId: 1, nextBatchNumber: 1000 };
let writeQueue = Promise.resolve();

async function initialize() {
  await fsp.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fsp.mkdir(UPLOAD_DIR, { recursive: true });
  try { Object.assign(state, JSON.parse(await fsp.readFile(DATA_FILE, "utf8"))); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
}
function persist() {
  const snapshot = JSON.stringify(state, null, 2);
  writeQueue = writeQueue.then(async () => {
    const temp = `${DATA_FILE}.${process.pid}.tmp`;
    await fsp.writeFile(temp, snapshot, "utf8");
    await fsp.rename(temp, DATA_FILE);
  });
  return writeQueue;
}
function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": process.env.FRONTEND_URL || "http://localhost:5173", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS" });
  res.end(JSON.stringify(body));
}
function error(res, status, message) { json(res, status, { error: message }); }
function getBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on("data", (chunk) => { size += chunk.length; if (size > MAX_UPLOAD_BYTES + 1024 * 1024) { reject(new Error("Request is too large")); req.destroy(); } else chunks.push(chunk); });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}
function verifyPassword(password, value) {
  const [salt, hash] = value.split(":");
  const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(candidate, "hex"));
}
function tokenFor(user) {
  const payload = Buffer.from(JSON.stringify({ sub: user.id, exp: Date.now() + 7 * 86400000 })).toString("base64url");
  const signature = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}
function requireUser(req) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const [payload, signature] = token.split(".");
  const expected = crypto.createHmac("sha256", SECRET).update(payload || "").digest("base64url");
  if (!signature || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try { const data = JSON.parse(Buffer.from(payload, "base64url").toString()); return data.exp > Date.now() ? state.users.find((user) => user.id === data.sub) : null; } catch { return null; }
}
function publicUser(user) { return { id: user.id, name: user.name, email: user.email, millName: user.millName || "", millLocation: user.millLocation || "" }; }
function publicBatch(batch) { return { ...batch, imageUrl: batch.imageName ? `/uploads/${encodeURIComponent(batch.imageName)}` : null }; }
function parseMultipart(body, contentType) {
  const boundary = /boundary=([^;]+)/i.exec(contentType)?.[1]?.replace(/(^"|"$)/g, "");
  if (!boundary) {
    const error = new Error("Upload must use multipart/form-data");
    error.statusCode = 400;
    throw error;
  }
  const chunks = body.toString("latin1").split(`--${boundary}`);
  const fields = {}; let file;
  for (const chunk of chunks) {
    const split = chunk.indexOf("\r\n\r\n"); if (split < 0) continue;
    const headers = chunk.slice(0, split); let value = chunk.slice(split + 4);
    value = value.replace(/\r\n$/, "");
    const name = /name="([^"]+)"/i.exec(headers)?.[1]; if (!name) continue;
    const filename = /filename="([^"]*)"/i.exec(headers)?.[1];
    if (filename !== undefined) file = { name: path.basename(filename), mime: /content-type:\s*([^\r\n]+)/i.exec(headers)?.[1] || "", data: Buffer.from(value, "latin1") };
    else fields[name] = value;
  }
  return { fields, file };
}
function imageDimensions(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    for (let i = 2; i < buffer.length - 9; i++) if (buffer[i] === 0xff && [0xc0,0xc1,0xc2].includes(buffer[i + 1])) return { height: buffer.readUInt16BE(i + 5), width: buffer.readUInt16BE(i + 7) };
  }
  return { width: null, height: null };
}
/** Vision baseline. Replace this function with an ONNX/TensorFlow model adapter in production. */
function analyzeFabric(buffer) {
  const sample = buffer.subarray(0, Math.min(buffer.length, 250000));
  let sum = 0, sumSquares = 0, transitions = 0;
  for (let i = 0; i < sample.length; i++) { const value = sample[i]; sum += value; sumSquares += value * value; if (i && Math.abs(value - sample[i - 1]) > 96) transitions++; }
  const mean = sum / Math.max(sample.length, 1); const variance = sumSquares / Math.max(sample.length, 1) - mean * mean;
  const texture = transitions / Math.max(sample.length - 1, 1);
  const fingerprint = crypto.createHash("sha256").update(sample).digest()[0];
  const anomaly = Math.min(1, Math.max(0, (Math.sqrt(Math.max(variance, 0)) / 80) * 0.45 + texture * 1.4 + (fingerprint % 13) / 100));
  const defectCount = anomaly > 0.5 ? Math.min(3, 1 + Math.floor((anomaly - 0.5) * 6)) : 0;
  const defectTypes = Array.from({ length: defectCount }, (_, i) => DEFECT_TYPES[(fingerprint + i * 3) % DEFECT_TYPES.length]);
  const qualityScore = Math.round(Math.max(52, Math.min(99, 99 - anomaly * 55)));
  return { status: defectCount ? "Flagged" : "Passed", qualityScore, defectCount, defectTypes, model: "vision-baseline-v1", confidence: Math.round((72 + (1 - Math.abs(anomaly - 0.5)) * 24) * 10) / 10 };
}
function analyticsFor(batches) {
  const completed = batches.filter((batch) => batch.qualityScore != null);
  const average = completed.length ? Math.round(completed.reduce((sum, batch) => sum + batch.qualityScore, 0) / completed.length) : 0;
  const byDate = new Map(); for (const batch of completed) { const current = byDate.get(batch.date) || []; current.push(batch.qualityScore); byDate.set(batch.date, current); }
  return { stats: { totalBatches: batches.length, defectsFound: batches.reduce((sum, batch) => sum + batch.defectCount, 0), avgQuality: average, costSaved: completed.filter((batch) => batch.status === "Passed").reduce((sum, batch) => sum + batch.meters * 45, 0) }, qualityTrend: [...byDate].sort(([a],[b]) => a.localeCompare(b)).slice(-14).map(([date, values]) => ({ date, quality: Math.round(values.reduce((a,b) => a + b, 0) / values.length) })), defectBreakdown: DEFECT_TYPES.map((type) => ({ type, count: batches.filter((batch) => batch.defectTypes.includes(type)).length })), statusBreakdown: ["Passed", "Flagged", "Processing"].map((status) => ({ status, count: batches.filter((batch) => batch.status === status).length })) };
}
async function handler(req, res) {
  if (req.method === "OPTIONS") return json(res, 204, {});
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith("/uploads/")) {
    const name = path.basename(decodeURIComponent(url.pathname.slice(9))); const file = path.join(UPLOAD_DIR, name);
    if (!file.startsWith(UPLOAD_DIR) || !fs.existsSync(file)) return error(res, 404, "Image not found");
    res.writeHead(200, { "Content-Type": name.endsWith(".png") ? "image/png" : "image/jpeg", "Access-Control-Allow-Origin": process.env.FRONTEND_URL || "http://localhost:5173" }); return fs.createReadStream(file).pipe(res);
  }
  if (url.pathname === "/api/health") return json(res, 200, { status: "ok", service: "colorix-api" });
  const user = requireUser(req);
  if (req.method === "POST" && url.pathname === "/api/auth/register") {
    const body = JSON.parse((await getBody(req)).toString() || "{}");
    if (!body.name?.trim() || !/^\S+@\S+\.\S+$/.test(body.email || "") || (body.password || "").length < 8) return error(res, 400, "Name, a valid email, and an 8-character password are required");
    const email = body.email.trim().toLowerCase(); if (state.users.some((item) => item.email === email)) return error(res, 409, "An account already exists for that email");
    const newUser = { id: `U-${state.nextUserId++}`, name: body.name.trim(), email, passwordHash: hashPassword(body.password), millName: (body.millName || "").trim(), millLocation: "", createdAt: new Date().toISOString() }; state.users.push(newUser); await persist(); return json(res, 201, { token: tokenFor(newUser), user: publicUser(newUser) });
  }
  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    const body = JSON.parse((await getBody(req)).toString() || "{}"); const found = state.users.find((item) => item.email === (body.email || "").trim().toLowerCase());
    if (!found || !verifyPassword(body.password || "", found.passwordHash)) return error(res, 401, "Invalid email or password"); return json(res, 200, { token: tokenFor(found), user: publicUser(found) });
  }
  if (!user) return error(res, 401, "Authentication required");
  if (req.method === "GET" && url.pathname === "/api/auth/me") return json(res, 200, { user: publicUser(user) });
  if (req.method === "PUT" && url.pathname === "/api/profile") { const body = JSON.parse((await getBody(req)).toString() || "{}"); const email = (body.email || user.email).trim().toLowerCase(); if (!body.name?.trim() || !/^\S+@\S+\.\S+$/.test(email)) return error(res, 400, "Name and a valid email are required"); if (state.users.some((item) => item.id !== user.id && item.email === email)) return error(res, 409, "An account already exists for that email"); Object.assign(user, { name: body.name.trim(), email, millName: (body.millName || "").trim(), millLocation: (body.millLocation || "").trim() }); await persist(); return json(res, 200, { user: publicUser(user) }); }
  const batches = state.batches.filter((batch) => batch.userId === user.id);
  if (req.method === "GET" && url.pathname === "/api/batches") return json(res, 200, { batches: batches.sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(publicBatch) });
  if (req.method === "GET" && url.pathname === "/api/analytics") return json(res, 200, analyticsFor(batches));
  if (req.method === "GET" && url.pathname === "/api/dashboard") return json(res, 200, analyticsFor(batches));
  const match = /^\/api\/batches\/([^/]+)$/.exec(url.pathname);
  if (req.method === "GET" && match) { const batch = batches.find((item) => item.id === decodeURIComponent(match[1])); return batch ? json(res, 200, { batch: publicBatch(batch) }) : error(res, 404, "Batch not found"); }
  if (req.method === "POST" && url.pathname === "/api/batches") {
    const parsed = parseMultipart(await getBody(req), req.headers["content-type"] || ""); const meters = Number(parsed.fields.meters);
    if (!parsed.file || !parsed.file.mime.startsWith("image/") || !parsed.file.data.length || !Number.isFinite(meters) || meters <= 0 || !parsed.fields.fabricType?.trim()) return error(res, 400, "An image, fabric type, and valid length are required");
    const extension = parsed.file.mime.includes("png") ? ".png" : ".jpg"; const imageName = `${crypto.randomUUID()}${extension}`; await fsp.writeFile(path.join(UPLOAD_DIR, imageName), parsed.file.data);
    const result = analyzeFabric(parsed.file.data); const now = new Date(); const dimensions = imageDimensions(parsed.file.data);
    const batch = { id: `B-${state.nextBatchNumber++}`, userId: user.id, fabricType: parsed.fields.fabricType.trim(), meters: Math.round(meters), fileName: parsed.file.name, imageName, date: now.toISOString().slice(0, 10), createdAt: now.toISOString(), inspector: "ColorIX Vision AI", ...dimensions, ...result }; state.batches.push(batch); await persist(); return json(res, 201, { batch: publicBatch(batch) });
  }
  return error(res, 404, "Endpoint not found");
}
initialize().then(() => http.createServer((req, res) => handler(req, res).catch((err) => { console.error(err); error(res, err.statusCode || 500, err.statusCode ? err.message : "Unexpected server error"); })).listen(PORT, () => console.log(`ColorIX API listening on http://localhost:${PORT}`)));
