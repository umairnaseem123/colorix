import { useContext, useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { BatchesContext } from "../context/BatchesContext";

const STATUS_COLORS = {
  Passed: "#22c55e",
  Flagged: "#ef4444",
  Processing: "#f59e0b",
};

const STATUSES = ["Passed", "Flagged", "Processing"];

const DEFECT_COLOR = "#4f46e5";

const AnalyticsPage = () => {
  const { batches } = useContext(BatchesContext);

  const statusBreakdown = useMemo(
    () =>
      STATUSES.map((status) => ({
        status,
        count: batches.filter((b) => b.status === status).length,
      })),
    [batches],
  );

  const defectBreakdown = useMemo(
    () =>
      Object.entries(batches.flatMap((batch) => batch.defectTypes).reduce((counts, type) => ({ ...counts, [type]: (counts[type] || 0) + 1 }), {}))
        .map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
    [batches],
  );
  const qualityTrend = useMemo(() => Object.values(batches.reduce((groups, batch) => {
    if (batch.qualityScore == null) return groups;
    (groups[batch.date] ||= { date: batch.date, total: 0, count: 0 }).total += batch.qualityScore;
    groups[batch.date].count += 1; return groups;
  }, {})).sort((a, b) => a.date.localeCompare(b.date)).slice(-14).map((item) => ({ date: item.date, quality: Math.round(item.total / item.count) })), [batches]);

  const totalInspected = statusBreakdown.reduce((sum, s) => sum + s.count, 0);
  const passRate = totalInspected
    ? Math.round(
        ((statusBreakdown.find((s) => s.status === "Passed")?.count ?? 0) /
          totalInspected) *
          100,
      )
    : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Analytics</h1>
        <p className="text-slate-600 mt-1">
          Quality trends and defect patterns across all inspections
        </p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-semibold text-slate-500 mb-1">Pass Rate</p>
          <p className="text-3xl font-black text-slate-900">{passRate}%</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-semibold text-slate-500 mb-1">
            Most Common Defect
          </p>
          <p className="text-2xl font-black text-slate-900">
            {defectBreakdown[0]?.type || "None"}
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-semibold text-slate-500 mb-1">
            Batches Inspected
          </p>
          <p className="text-3xl font-black text-slate-900">{totalInspected}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quality trend line */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black text-slate-900 mb-1">
            Quality Score Over Time
          </h3>
          <p className="text-sm text-slate-500 mb-4">Last 14 days</p>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={qualityTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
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
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }}
                formatter={(value) => [`${value}%`, "Quality"]}
              />
              <Line
                type="monotone"
                dataKey="quality"
                stroke="#4f46e5"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#4f46e5" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status breakdown pie */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black text-slate-900 mb-1">
            Inspection Outcomes
          </h3>
          <p className="text-sm text-slate-500 mb-4">By status</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={statusBreakdown}
                dataKey="count"
                nameKey="status"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {statusBreakdown.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, fontWeight: 600, color: "#475569" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Defect breakdown bar - full width */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black text-slate-900 mb-1">
            Defects by Type
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            Across all inspected batches
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={defectBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="type"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={{ stroke: "#e2e8f0" }}
                tickLine={false}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={60}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }}
              />
              <Bar dataKey="count" fill={DEFECT_COLOR} radius={[6, 6, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
