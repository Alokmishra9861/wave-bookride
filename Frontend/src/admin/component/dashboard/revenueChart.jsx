import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const PERIODS = [
  { label: "6M", value: "6m" },
  { label: "1Y", value: "1y" },
  { label: "30D", value: "30d" },
];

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
          <span className="font-bold text-slate-800">
            {p.name === "revenue" ? `$${p.value.toLocaleString()}` : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// data: [{ month, revenue, rides }]
export default function RevenueChart({ data = [], loading, onPeriodChange }) {
  const [activePeriod, setActivePeriod] = useState("6m");

  const handlePeriod = (p) => {
    setActivePeriod(p);
    onPeriodChange?.(p);
  };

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
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Revenue Overview</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Monthly revenue & ride volume
          </p>
        </div>
        <div className="flex gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => handlePeriod(p.value)}
              className={`
                px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                ${
                  activePeriod === p.value
                    ? "bg-white text-blue-600 shadow-sm shadow-slate-200"
                    : "text-slate-500 hover:text-slate-700"
                }
              `}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-slate-400">
          No revenue data yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart
            data={data}
            margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="rideGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.12} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#F1F5F9"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) =>
                v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
              }
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#2563EB"
              strokeWidth={2}
              fill="url(#revGrad)"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: "#2563EB" }}
            />
            <Area
              type="monotone"
              dataKey="rides"
              stroke="#10B981"
              strokeWidth={2}
              fill="url(#rideGrad)"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: "#10B981" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}

      {/* Legend */}
      <div className="flex gap-5 mt-3 pt-3 border-t border-slate-50">
        {[
          ["#2563EB", "Revenue"],
          ["#10B981", "Rides"],
        ].map(([color, label]) => (
          <div key={label} className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: color }}
            />
            <span className="text-xs text-slate-500">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
