// src/admin/component/pages/PaymentAndWallet.jsx
import { useState, useEffect, useCallback } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { adminApi } from "../../../services/adminApi";

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

const STATUS_STYLES = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50  text-amber-700  border-amber-200",
  Failed: "bg-red-50    text-red-700    border-red-200",
};

const PIE_COLORS = ["#2563eb", "#10b981", "#8b5cf6", "#f59e0b"];

export default function PaymentAndWallet() {
  const [pStats, setPStats] = useState(null);
  const [txns, setTxns] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [statsLoading, setStatsLoading] = useState(true);
  const [txnLoading, setTxnLoading] = useState(true);

  const LIMIT = 15;
  const pages = Math.ceil(total / LIMIT);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await adminApi.getPaymentStats();
      if (data.success) setPStats(data.data);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchTxns = useCallback(async () => {
    setTxnLoading(true);
    try {
      const { data } = await adminApi.getTransactions({
        page,
        limit: LIMIT,
        status,
      });
      if (data.success) {
        setTxns(data.data.transactions);
        setTotal(data.data.total);
      }
    } finally {
      setTxnLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);
  useEffect(() => {
    fetchTxns();
  }, [fetchTxns]);
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchTxns();
    }, 300);
    return () => clearTimeout(t);
  }, [search, status]);

  const pieData = pStats
    ? [
        { name: "Driver Payouts", value: Math.round(pStats.driverPayouts) },
        { name: "Platform Revenue", value: Math.round(pStats.commission) },
        { name: "Pending", value: Math.round(pStats.pendingAmount) },
      ]
    : [];

  const filteredTxns = search
    ? txns.filter(
        (t) =>
          t.user.toLowerCase().includes(search.toLowerCase()) ||
          t.txnId.toLowerCase().includes(search.toLowerCase()),
      )
    : txns;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Payments & Wallet
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track revenue, payouts, and all financial transactions.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total Revenue",
            value: pStats?.totalRevenue,
            prefix: "$",
            color: "text-blue-600",
            bg: "bg-blue-50 border-blue-200",
          },
          {
            label: "Driver Payouts",
            value: pStats?.driverPayouts,
            prefix: "$",
            color: "text-violet-600",
            bg: "bg-violet-50 border-violet-200",
          },
          {
            label: "Platform Commission",
            value: pStats?.commission,
            prefix: "$",
            color: "text-emerald-600",
            bg: "bg-emerald-50 border-emerald-200",
          },
          {
            label: "Pending Settlement",
            value: pStats?.pendingAmount,
            prefix: "$",
            color: "text-amber-600",
            bg: "bg-amber-50 border-amber-200",
          },
        ].map(({ label, value, prefix, color, bg }) => (
          <div key={label} className={`rounded-2xl border px-5 py-4 ${bg}`}>
            {statsLoading ? (
              <Skeleton className="h-7 w-24 mb-1" />
            ) : (
              <p className={`text-2xl font-extrabold ${color}`}>
                {prefix}
                {(value || 0).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            )}
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Pie chart */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Revenue Breakdown
        </h2>
        {statsLoading || pieData.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-slate-400 text-sm">
            Loading chart…
          </div>
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) =>
                    `$${v.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                  }
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={32}
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => (
                    <span className="text-xs text-slate-600">{v}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Transaction table */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search by ID or user…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="All">All Status</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">TXN ID</th>
                <th className="px-5 py-3.5 text-left">User / Driver</th>
                <th className="px-5 py-3.5 text-left">Route</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center">Type</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-center">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txnLoading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-5 py-4">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : filteredTxns.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filteredTxns.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      {t.txnId}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">
                        {t.user || "—"}
                      </p>
                      <p className="text-xs text-slate-400">{t.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500 max-w-[160px] truncate">
                      {t.pickup} → {t.drop}
                    </td>
                    <td className="px-5 py-4 text-right font-semibold">
                      <span
                        className={
                          t.status === "Completed"
                            ? "text-emerald-600"
                            : t.status === "Failed"
                              ? "text-red-500"
                              : "text-amber-600"
                        }
                      >
                        $
                        {(t.amount || 0).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">
                        {t.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[t.status] || "bg-slate-50 text-slate-600 border-slate-200"}`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center text-xs text-slate-500">
                      {new Date(t.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">{total} transactions</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
