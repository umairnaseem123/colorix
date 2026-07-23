import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  AlertTriangle,
  Gauge,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { BatchesContext } from "../context/BatchesContext";
import { SkeletonStat, SkeletonCard } from "../components/common/Skeleton";

const statusStyles = {
  Passed: "bg-green-100 text-green-700",
  Flagged: "bg-red-100 text-red-700",
  Processing: "bg-amber-100 text-amber-700",
};

const DashboardPage = () => {
  const { batches } = useContext(BatchesContext);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const recentBatches = batches.slice(0, 6);
  const totalDefects = batches.reduce((sum, b) => sum + b.defectCount, 0);
  const completed = batches.filter((b) => b.qualityScore != null);
  const averageQuality = completed.length ? Math.round(completed.reduce((sum, b) => sum + b.qualityScore, 0) / completed.length) : 0;
  const qualityTrend = useMemo(() => Object.values(batches.reduce((groups, batch) => {
    if (batch.qualityScore == null) return groups;
    (groups[batch.date] ||= { date: batch.date, total: 0, count: 0 }).total += batch.qualityScore;
    groups[batch.date].count += 1; return groups;
  }, {})).sort((a, b) => a.date.localeCompare(b.date)).slice(-14).map((item) => ({ date: item.date, quality: Math.round(item.total / item.count) })), [batches]);
  const defectBreakdown = useMemo(() => Object.entries(batches.flatMap((batch) => batch.defectTypes).reduce((counts, type) => ({ ...counts, [type]: (counts[type] || 0) + 1 }), {})).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count), [batches]);
  const costSaved = completed.filter((batch) => batch.status === "Passed").reduce((sum, batch) => sum + batch.meters * 45, 0);

  const statCards = [
    {
      key: "totalBatches",
      label: "Total Batches",
      value: batches.length,
      trend: 0,
      icon: Package,
      accent: "from-blue-50 to-blue-100 border-blue-200 text-blue-600",
      valueColor: "text-blue-900",
    },
    {
      key: "defectsFound",
      label: "Defects Found",
      value: totalDefects,
      trend: 0,
      trendGoodDirection: "down",
      icon: AlertTriangle,
      accent: "from-red-50 to-red-100 border-red-200 text-red-600",
      valueColor: "text-red-900",
    },
    {
      key: "avgQuality",
      label: "Avg Quality Score",
      value: `${averageQuality}%`,
      trend: 0,
      icon: Gauge,
      accent: "from-green-50 to-green-100 border-green-200 text-green-600",
      valueColor: "text-green-900",
    },
    {
      key: "costSaved",
      label: "Cost Saved",
      value: `PKR ${costSaved.toLocaleString("en-PK")}`,
      trend: 0,
      icon: Wallet,
      accent: "from-purple-50 to-purple-100 border-purple-200 text-purple-600",
      valueColor: "text-purple-900",
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-1">
            Overview of your dyeing &amp; printing quality checks
          </p>
        </div>
        <span className="hidden sm:inline text-sm font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
          Last 14 days
        </span>
      </div>

      {!loading && batches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center py-20">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <Package className="text-blue-600" size={26} />
          </div>
          <p className="font-black text-slate-900 text-lg mb-1">
            No data yet
          </p>
          <p className="text-slate-500 text-sm mb-6 max-w-sm">
            Once you upload and process your first batch, your stats and
            trends will show up here.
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
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
              : statCards.map((stat) => {
                  const Icon = stat.icon;
                  const isGoodTrend =
                    stat.trendGoodDirection === "down"
                      ? stat.trend < 0
                      : stat.trend > 0;
                  const TrendIcon = stat.trend >= 0 ? ArrowUpRight : ArrowDownRight;

                  return (
                    <div
                      key={stat.key}
                      className={`bg-gradient-to-br ${stat.accent} p-6 rounded-2xl border shadow-sm`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
                          <Icon size={20} />
                        </div>
                        <span
                          className={`flex items-center gap-0.5 text-xs font-bold ${
                            isGoodTrend ? "text-green-700" : "text-red-700"
                          }`}
                        >
                          <TrendIcon size={14} />
                          {Math.abs(stat.trend)}%
                        </span>
                      </div>
                      <p className="text-sm font-semibold mb-1">{stat.label}</p>
                      <p className={`text-3xl font-black ${stat.valueColor}`}>
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {loading ? (
              <>
                <div className="lg:col-span-2">
                  <SkeletonCard />
                </div>
                <SkeletonCard />
              </>
            ) : (
              <>
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-black text-slate-900 mb-1">
                    Quality Score Trend
                  </h3>
                  <p className="text-sm text-slate-500 mb-4">
                    Average AI-assessed quality across all batches
                  </p>
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={qualityTrend}>
                      <defs>
                        <linearGradient id="qualityFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e2e8f0"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(d) => d.slice(5)}
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        axisLine={{ stroke: "#e2e8f0" }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[60, 100]}
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                        width={32}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #e2e8f0",
                          fontSize: 13,
                        }}
                        formatter={(value) => [`${value}%`, "Quality"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="quality"
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        fill="url(#qualityFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-black text-slate-900 mb-1">
                    Top Defect Types
                  </h3>
                  <p className="text-sm text-slate-500 mb-4">By occurrence count</p>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart
                      data={defectBreakdown.slice(0, 5)}
                      layout="vertical"
                      margin={{ left: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e2e8f0"
                        horizontal={false}
                      />
                      <XAxis type="number" hide />
                      <YAxis
                        type="category"
                        dataKey="type"
                        width={110}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #e2e8f0",
                          fontSize: 13,
                        }}
                      />
                      <Bar
                        dataKey="count"
                        fill="#ef4444"
                        radius={[0, 6, 6, 0]}
                        barSize={14}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </div>

          {/* Recent batches */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between p-6 pb-4">
              <h3 className="text-lg font-black text-slate-900">
                Recent Batches
              </h3>
              <Link
                to="/batches"
                className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                View all
                <ArrowRight size={14} />
              </Link>
            </div>
            {loading ? (
              <div className="px-6 pb-6">
                <div className="h-40 bg-slate-100 rounded-xl animate-pulse" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-t border-slate-100">
                      <th className="font-semibold px-6 py-3">Batch</th>
                      <th className="font-semibold px-6 py-3">Fabric</th>
                      <th className="font-semibold px-6 py-3">Date</th>
                      <th className="font-semibold px-6 py-3">Quality</th>
                      <th className="font-semibold px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBatches.map((batch) => (
                      <tr
                        key={batch.id}
                        className="border-t border-slate-100 hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-6 py-3">
                          <Link
                            to={`/batches/${batch.id}`}
                            className="font-bold text-slate-900 hover:text-blue-600"
                          >
                            {batch.id}
                          </Link>
                        </td>
                        <td className="px-6 py-3 text-slate-600">
                          {batch.fabricType}
                        </td>
                        <td className="px-6 py-3 text-slate-600">{batch.date}</td>
                        <td className="px-6 py-3 text-slate-600">
                          {batch.qualityScore ? `${batch.qualityScore}%` : "—"}
                        </td>
                        <td className="px-6 py-3">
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
        </>
      )}
    </div>
  );
};

export default DashboardPage;
