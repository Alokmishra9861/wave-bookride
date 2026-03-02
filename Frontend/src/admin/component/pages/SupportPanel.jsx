// src/admin/component/pages/SupportPanel.jsx
import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../../services/adminApi";

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

const PRIORITY_STYLES = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-blue-50 text-blue-700 border-blue-200",
  Low: "bg-slate-100 text-slate-600 border-slate-200",
};

const STATUS_STYLES = {
  Open: "bg-red-50 text-red-700 border-red-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function SupportPanel() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getTickets({ search, status: filter });
      if (data.success) {
        setTickets(data.data);
        setStats(data.stats);
      }
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    const t = setTimeout(fetchTickets, 300);
    return () => clearTimeout(t);
  }, [fetchTickets]);

  const handleStatusChange = async (id, status) => {
    setUpdating(id + status);
    try {
      const { data } = await adminApi.updateTicketStatus(id, status);
      if (data.success) {
        setTickets((t) => t.map((x) => (x._id === id ? { ...x, status } : x)));
        if (selected?._id === id) setSelected((s) => ({ ...s, status }));
      }
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Support & Help Desk
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage customer and driver support tickets.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total Tickets",
            value: stats?.total,
            color: "text-blue-600",
            bg: "bg-blue-50 border-blue-200",
          },
          {
            label: "Open",
            value: stats?.open,
            color: "text-red-600",
            bg: "bg-red-50 border-red-200",
          },
          {
            label: "In Progress",
            value: stats?.inProgress,
            color: "text-amber-600",
            bg: "bg-amber-50 border-amber-200",
          },
          {
            label: "Resolved",
            value: stats?.resolved,
            color: "text-emerald-600",
            bg: "bg-emerald-50 border-emerald-200",
          },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`rounded-2xl border px-5 py-4 ${bg}`}>
            {loading ? (
              <Skeleton className="h-7 w-12 mb-1" />
            ) : (
              <p className={`text-2xl font-extrabold ${color}`}>
                {value ?? "—"}
              </p>
            )}
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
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
            placeholder="Search tickets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="All">All Status</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">Ticket</th>
                <th className="px-5 py-3.5 text-left">User</th>
                <th className="px-5 py-3.5 text-left">Subject</th>
                <th className="px-5 py-3.5 text-center">Category</th>
                <th className="px-5 py-3.5 text-center">Priority</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-5 py-4">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : tickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    No tickets found.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      {t.ticketId}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                            t.userType === "Driver"
                              ? "bg-violet-100 text-violet-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {t.user?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{t.user}</p>
                          <p className="text-xs text-slate-400">{t.userType}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-800 font-medium">
                      {t.subject}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-lg text-xs font-medium border ${PRIORITY_STYLES[t.priority] || "bg-slate-100 text-slate-500 border-slate-200"}`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[t.status] || "bg-slate-100 text-slate-600 border-slate-200"}`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => setSelected(t)}
                        className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <p className="font-mono text-xs text-slate-400">
                  {selected.ticketId}
                </p>
                <h3 className="font-bold text-slate-900 text-lg mt-0.5">
                  {selected.subject}
                </h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selected.description}
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  Reported by <strong>{selected.user}</strong> (
                  {selected.userType}) ·{" "}
                  {new Date(selected.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Update Status
                </p>
                <div className="flex gap-2">
                  {["Open", "In Progress", "Resolved"].map((s) => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(selected._id, s)}
                      disabled={updating === selected._id + s}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all disabled:opacity-50 ${
                        selected.status === s
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              {selected.category === "Payment" && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                  <p className="text-sm font-semibold text-emerald-800 mb-3">
                    Payment Resolution
                  </p>
                  <div className="flex gap-3">
                    <button className="flex-1 bg-white border border-emerald-200 text-emerald-700 py-2 rounded-xl text-sm font-medium hover:bg-emerald-50">
                      Approve Refund
                    </button>
                    <button className="flex-1 bg-white border border-red-200 text-red-700 py-2 rounded-xl text-sm font-medium hover:bg-red-50">
                      Reject Dispute
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex gap-3">
              <input
                type="text"
                placeholder="Type a reply and press Enter…"
                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                onKeyDown={(e) =>
                  e.key === "Enter" && e.target.value && (e.target.value = "")
                }
              />
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
