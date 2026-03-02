import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg shadow-slate-200/60 text-xs">
      <p className="font-semibold text-slate-700 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: p.color }}
          />
          <span className="text-slate-500 capitalize">{p.name}:</span>
          <span className="font-bold text-slate-800">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// data: [{ day, completed, scheduled, ongoing, total }]
export default function RideChart({ data = [], loading }) {
  const totalCompleted = data.reduce((s, d) => s + (d.completed || 0), 0);
  const totalScheduled = data.reduce((s, d) => s + (d.scheduled || 0), 0);
  const totalOngoing = data.reduce((s, d) => s + (d.ongoing || 0), 0);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-5 h-80 animate-pulse">
        <div className="h-4 w-32 bg-slate-100 rounded mb-6" />
        <div className="h-56 bg-slate-50 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Weekly Rides</h3>
          <p className="text-xs text-slate-400 mt-0.5">Last 7 days by status</p>
        </div>
        <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg">
          7 Days
        </span>
      </div>

      {/* Summary pills */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: "Completed", val: totalCompleted, color: "bg-blue-500" },
          { label: "Scheduled", val: totalScheduled, color: "bg-amber-400" },
          { label: "Ongoing", val: totalOngoing, color: "bg-emerald-500" },
        ].map(({ label, val, color }) => (
          <div
            key={label}
            className="bg-slate-50 rounded-xl px-3 py-2.5 text-center"
          >
            <div className={`w-2 h-2 rounded-full ${color} mx-auto mb-1`} />
            <p className="text-base font-bold text-slate-900">{val}</p>
            <p className="text-[10px] text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {data.length === 0 ? (
        <div className="h-40 flex items-center justify-center text-sm text-slate-400">
          No ride data yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={160}>
          <BarChart
            data={data}
            margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
            barSize={10}
            barGap={3}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#F1F5F9"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#94A3B8" }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "#F8FAFC", radius: 4 }}
            />
            <Bar dataKey="completed" fill="#2563EB" radius={[3, 3, 0, 0]} />
            <Bar dataKey="scheduled" fill="#FCD34D" radius={[3, 3, 0, 0]} />
            <Bar dataKey="ongoing" fill="#10B981" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
