// src/admin/component/pages/DriverManagement.jsx
import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../../services/adminApi";

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

const VerificationBadge = ({ status }) => {
  const map = {
    true: "bg-emerald-50 text-emerald-700 border-emerald-200",
    false: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${status ? map.true : map.false}`}
    >
      {status ? "Verified" : "Pending"}
    </span>
  );
};

export default function DriverManagement() {
  const [drivers, setDrivers] = useState([]);
  const [dStats, setDStats] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [verifying, setVerifying] = useState(null);

  const LIMIT = 15;
  const pages = Math.ceil(total / LIMIT);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await adminApi.getDriverStats();
      if (data.success) setDStats(data.data);
    } catch {}
  }, []);

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getDrivers({
        page,
        limit: LIMIT,
        search,
        verification: filter,
      });
      if (data.success) {
        setDrivers(data.data.drivers);
        setTotal(data.data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, filter]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);
  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchDrivers();
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleVerify = async (id, status) => {
    setVerifying(id + status);
    try {
      const { data } = await adminApi.updateDriverVerification(id, status);
      if (data.success) {
        setDrivers((d) =>
          d.map((x) =>
            x._id === id
              ? {
                  ...x,
                  isApproved: data.data.isApproved,
                  backgroundCheck: data.data.backgroundCheck,
                }
              : x,
          ),
        );
        setSelected(null);
        fetchStats();
      }
    } finally {
      setVerifying(null);
    }
  };

  const STAT_CARDS = dStats
    ? [
        {
          label: "Total Drivers",
          value: dStats.total,
          color: "text-blue-600",
          bg: "bg-blue-50 border-blue-200",
        },
        {
          label: "Verified",
          value: dStats.approved,
          color: "text-emerald-600",
          bg: "bg-emerald-50 border-emerald-200",
        },
        {
          label: "Pending Verification",
          value: dStats.pending,
          color: "text-amber-600",
          bg: "bg-amber-50 border-amber-200",
        },
        {
          label: "Online Now",
          value: dStats.online,
          color: "text-violet-600",
          bg: "bg-violet-50 border-violet-200",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Driver Management
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Verify documents, track earnings and monitor driver activity.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {dStats
          ? STAT_CARDS.map((s) => (
              <div
                key={s.label}
                className={`rounded-2xl border px-5 py-4 ${s.bg}`}
              >
                <p className={`text-2xl font-extrabold ${s.color}`}>
                  {s.value?.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))
          : [...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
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
            placeholder="Search drivers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
          className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="All">All</option>
          <option value="Verified">Verified</option>
          <option value="Pending">Pending</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">Driver</th>
                <th className="px-5 py-3.5 text-left">Vehicle</th>
                <th className="px-5 py-3.5 text-center">Verified</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Earnings</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-5 py-4">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : drivers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    No drivers found.
                  </td>
                </tr>
              ) : (
                drivers.map((d) => (
                  <tr
                    key={d._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-sm flex-shrink-0">
                          {d.user?.name?.[0]?.toUpperCase() || "D"}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {d.user?.name || "—"}
                          </p>
                          <p className="text-xs text-slate-400">
                            {d.user?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {d.vehicle
                        ? `${d.vehicle.make} ${d.vehicle.model} (${d.vehicle.year || ""})`
                        : "—"}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <VerificationBadge status={d.isApproved} />
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          d.onlineStatus === "online" ||
                          d.onlineStatus === "on_ride"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${d.onlineStatus === "online" || d.onlineStatus === "on_ride" ? "bg-emerald-400" : "bg-slate-400"}`}
                        />
                        {d.onlineStatus || "offline"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-slate-900">
                      $
                      {(d.totalEarnings || 0).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => setSelected(d)}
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
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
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
        {pages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">{total} drivers total</span>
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

      {/* Verification Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900">
                  Document Verification
                </h3>
                <p className="text-sm text-slate-500">{selected.user?.name}</p>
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
            <div className="p-6 grid grid-cols-2 gap-4">
              {["Driver's License", "Vehicle Insurance"].map((label) => (
                <div key={label} className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    {label}
                  </p>
                  <div className="aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400">
                    <div className="text-center">
                      <svg
                        className="w-8 h-8 mx-auto mb-1.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <p className="text-xs">{label}.pdf</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-6 pb-4 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  {
                    label: "Vehicle",
                    value: selected.vehicle
                      ? `${selected.vehicle.make} ${selected.vehicle.model}`
                      : "—",
                  },
                  {
                    label: "License",
                    value: selected.vehicle?.licensePlate || "—",
                  },
                  { label: "Total Rides", value: selected.totalRides || 0 },
                  {
                    label: "Verified",
                    value: selected.isApproved ? "Yes" : "No",
                  },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-slate-50 rounded-xl px-4 py-3">
                    <p className="text-xs text-slate-400">{label}</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
              <button
                onClick={() => handleVerify(selected._id, "rejected")}
                disabled={!!verifying}
                className="flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Reject
              </button>
              <button
                onClick={() => handleVerify(selected._id, "approved")}
                disabled={!!verifying}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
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
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {verifying ? "Saving…" : "Approve & Verify"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
