import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Plus, SlidersHorizontal, Inbox, Package } from "lucide-react";
import { BatchesContext } from "../context/BatchesContext";
import { SkeletonTable } from "../components/common/Skeleton";

const statusStyles = {
  Passed: "bg-green-100 text-green-700",
  Flagged: "bg-red-100 text-red-700",
  Processing: "bg-amber-100 text-amber-700",
};

const FILTERS = ["All", "Passed", "Flagged", "Processing"];

const BatchesPage = () => {
  const { batches } = useContext(BatchesContext);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  // Brief simulated load so the skeleton table actually gets used —
  // once a real API is wired up, this becomes a genuine fetch state.
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const matchesFilter = filter === "All" || batch.status === filter;
      const matchesQuery =
        query.trim() === "" ||
        batch.id.toLowerCase().includes(query.toLowerCase()) ||
        batch.fabricType.toLowerCase().includes(query.toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [batches, query, filter]);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Batches</h1>
          <p className="text-slate-600 mt-1">
            All fabric batches submitted for inspection
          </p>
        </div>
        <Link
          to="/batches/new"
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all"
        >
          <Plus size={18} />
          New Batch
        </Link>
      </div>

      {batches.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center py-20">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <Package className="text-blue-600" size={26} />
          </div>
          <p className="font-black text-slate-900 text-lg mb-1">
            No batches yet
          </p>
          <p className="text-slate-500 text-sm mb-6 max-w-sm">
            Upload your first fabric scan to get started with AI-powered
            defect detection.
          </p>
          <Link
            to="/batches/new"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all"
          >
            <Plus size={18} />
            Upload First Batch
          </Link>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by batch ID or fabric type..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-xl px-3 py-2.5 overflow-x-auto">
              <SlidersHorizontal size={16} className="text-slate-400 shrink-0" />
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
                    filter === f
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <SkeletonTable />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {filteredBatches.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                    <Inbox className="text-slate-400" size={22} />
                  </div>
                  <p className="font-bold text-slate-900 mb-1">
                    No batches found
                  </p>
                  <p className="text-slate-500 text-sm">
                    Try a different search term or filter.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500 bg-slate-50">
                        <th className="font-semibold px-6 py-3">Batch</th>
                        <th className="font-semibold px-6 py-3">Fabric Type</th>
                        <th className="font-semibold px-6 py-3">Length</th>
                        <th className="font-semibold px-6 py-3">Date</th>
                        <th className="font-semibold px-6 py-3">Quality</th>
                        <th className="font-semibold px-6 py-3">Defects</th>
                        <th className="font-semibold px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBatches.map((batch) => (
                        <tr
                          key={batch.id}
                          onClick={() => navigate(`/batches/${batch.id}`)}
                          className="border-t border-slate-100 hover:bg-slate-50/60 transition-colors cursor-pointer"
                        >
                          <td className="px-6 py-3.5 font-bold text-slate-900">
                            {batch.id}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {batch.fabricType}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {batch.meters} m
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {batch.date}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {batch.qualityScore ? `${batch.qualityScore}%` : "—"}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {batch.defectCount > 0 ? (
                              <span title={batch.defectTypes.join(", ")}>
                                {batch.defectCount} found
                              </span>
                            ) : batch.status === "Processing" ? (
                              "—"
                            ) : (
                              "None"
                            )}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusStyles[batch.status]}`}
                            >
                              {batch.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BatchesPage;
