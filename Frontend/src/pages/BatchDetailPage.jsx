import { useContext, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Ruler,
  User,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { BatchesContext } from "../context/BatchesContext";

const statusStyles = {
  Passed: "bg-green-100 text-green-700",
  Flagged: "bg-red-100 text-red-700",
  Processing: "bg-amber-100 text-amber-700",
};

// Deterministic pseudo-positions so each defect marker sits somewhere
// different on the fabric preview, but stays put across re-renders.
function markerPosition(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 997;
  const top = 15 + (h % 70);
  const left = 15 + ((h * 7) % 70);
  return { top: `${top}%`, left: `${left}%` };
}

const BatchDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getBatchById } = useContext(BatchesContext);
  const batch = getBatchById(id);

  const markers = useMemo(() => {
    if (!batch) return [];
    return batch.defectTypes.map((type, i) => ({
      type,
      ...markerPosition(`${batch.id}-${type}-${i}`),
    }));
  }, [batch]);

  if (!batch) {
    return (
      <div className="text-center py-20">
        <p className="text-xl font-black text-slate-900 mb-2">
          Batch not found
        </p>
        <p className="text-slate-500 mb-6">
          "{id}" doesn't match any batch on record.
        </p>
        <Link
          to="/batches"
          className="inline-flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700"
        >
          <ArrowLeft size={16} />
          Back to Batches
        </Link>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => navigate("/batches")}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-semibold text-sm mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Batches
      </button>

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-black text-slate-900">{batch.id}</h1>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${statusStyles[batch.status]}`}
            >
              {batch.status}
            </span>
          </div>
          <p className="text-slate-600">{batch.fabricType}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fabric preview with defect markers */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-black text-slate-900 mb-4">
            Fabric Scan
          </h3>
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100">
            {batch.imageUrl && <img src={`${(import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/api$/, "")}${batch.imageUrl}`} alt="Fabric scan" className="absolute inset-0 w-full h-full object-cover" />}
            {/* Woven texture placeholder */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(100,116,139,0.15) 0px, rgba(100,116,139,0.15) 2px, transparent 2px, transparent 8px), repeating-linear-gradient(0deg, rgba(100,116,139,0.15) 0px, rgba(100,116,139,0.15) 2px, transparent 2px, transparent 8px)",
              }}
            />

            {batch.status === "Processing" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <Loader2 className="animate-spin text-blue-600" size={32} />
                <p className="text-slate-500 font-semibold text-sm">
                  AI is analyzing this batch...
                </p>
              </div>
            ) : (
              markers.map((marker, i) => (
                <div
                  key={i}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group"
                  style={{ top: marker.top, left: marker.left }}
                >
                  <div className="w-14 h-14 border-2 border-red-500 rounded-lg bg-red-500/10 flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                  </div>
                  <div className="hidden group-hover:block absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg whitespace-nowrap z-10">
                    {marker.type}
                  </div>
                </div>
              ))
            )}

            {batch.status === "Passed" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex items-center gap-2 bg-white/90 px-4 py-2 rounded-xl shadow">
                  <CheckCircle2 className="text-green-600" size={18} />
                  <span className="font-bold text-slate-900 text-sm">
                    No defects detected
                  </span>
                </div>
              </div>
            )}
          </div>
          {batch.status !== "Processing" && (
            <p className="text-xs text-slate-400 mt-3">
              {batch.status === "Flagged"
                ? "Boxes mark approximate defect locations detected by the AI model."
                : "This is a placeholder preview — real scans will show the actual fabric image."}
            </p>
          )}
        </div>

        {/* Info panel */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-black text-slate-900 mb-4">
              Batch Info
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Gauge size={16} className="text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-500">Quality Score</p>
                  <p className="font-bold text-slate-900">
                    {batch.qualityScore ? `${batch.qualityScore}%` : "Pending"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Ruler size={16} className="text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-500">Length</p>
                  <p className="font-bold text-slate-900">{batch.meters} m</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-500">Date Submitted</p>
                  <p className="font-bold text-slate-900">{batch.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User size={16} className="text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-500">Inspector</p>
                  <p className="font-bold text-slate-900">{batch.inspector}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={16} className="text-red-500" />
              <h3 className="text-lg font-black text-slate-900">
                Defects Found ({batch.defectCount})
              </h3>
            </div>
            {batch.defectTypes.length === 0 ? (
              <p className="text-sm text-slate-500">
                {batch.status === "Processing"
                  ? "Results will appear once analysis finishes."
                  : "No defects were found in this batch."}
              </p>
            ) : (
              <ul className="space-y-2">
                {batch.defectTypes.map((type) => (
                  <li
                    key={type}
                    className="flex items-center gap-2 text-sm font-semibold text-slate-700 bg-red-50 px-3 py-2 rounded-lg"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    {type}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchDetailPage;
