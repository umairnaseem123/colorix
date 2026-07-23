// Dummy/mock data for UI development.
// Replace with real API calls (see src/services/api.js) once the backend is wired up.

export const DEFECT_TYPES = [
  "Shade Variation",
  "Print Misalignment",
  "Streak Marks",
  "Uneven Dyeing",
  "Color Bleeding",
  "Stain / Spot",
  "Pattern Skew",
];

export const FABRIC_TYPES = [
  "Cotton Poplin",
  "Polyester Blend",
  "Denim Twill",
  "Linen",
  "Rayon Jersey",
  "Cotton Voile",
];

const STATUS = ["Passed", "Flagged", "Processing"];

function seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

const rand = seededRandom(42);

function pick(arr) {
  return arr[Math.floor(rand() * arr.length)];
}

function formatDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export const batches = Array.from({ length: 18 }, (_, i) => {
  // Only the newest batch is still "in progress" — every older batch
  // should have finished analysis by now (Passed or Flagged).
  const status = i === 0 ? "Processing" : pick(["Passed", "Flagged"]);
  const defectCount =
    status === "Passed" ? 0 : Math.floor(rand() * 4) + 1;
  const qualityScore =
    status === "Passed"
      ? 92 + Math.floor(rand() * 8)
      : status === "Flagged"
        ? 55 + Math.floor(rand() * 30)
        : null;

  return {
    id: `B-${1042 - i}`,
    fabricType: pick(FABRIC_TYPES),
    date: formatDate(i),
    status,
    qualityScore,
    defectCount,
    defectTypes:
      defectCount > 0
        ? Array.from(
            new Set(Array.from({ length: defectCount }, () => pick(DEFECT_TYPES))),
          )
        : [],
    inspector: "AI Auto-Scan",
    meters: 200 + Math.floor(rand() * 800),
  };
});

export const dashboardStats = {
  totalBatches: batches.length,
  totalBatchesTrend: 8.2,
  defectsFound: batches.reduce((sum, b) => sum + b.defectCount, 0),
  defectsTrend: -12.4,
  avgQuality: Math.round(
    batches.filter((b) => b.qualityScore).reduce((sum, b) => sum + b.qualityScore, 0) /
      batches.filter((b) => b.qualityScore).length,
  ),
  avgQualityTrend: 3.1,
  costSaved: 184500,
  costSavedTrend: 15.6,
};

export const qualityTrend = Array.from({ length: 14 }, (_, i) => ({
  date: formatDate(13 - i),
  quality: 84 + Math.round(rand() * 14),
}));

export const defectBreakdown = DEFECT_TYPES.map((type) => ({
  type,
  count: batches.filter((b) => b.defectTypes.includes(type)).length,
})).sort((a, b) => b.count - a.count);

export const statusBreakdown = STATUS.map((status) => ({
  status,
  count: batches.filter((b) => b.status === status).length,
}));
