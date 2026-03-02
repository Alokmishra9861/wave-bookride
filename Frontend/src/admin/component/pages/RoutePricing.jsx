// src/admin/component/pages/RoutePricing.jsx
import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../../services/adminApi";

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

const EMPTY = {
  name: "",
  start: "",
  end: "",
  baseFare: "",
  pricePerKm: "",
  surge: 1.0,
  status: "Active",
};

export default function RoutePricing() {
  const [routes, setRoutes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [current, setCurrent] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getRoutePricing({ search });
      if (data.success) setRoutes(data.data);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchRoutes, 300);
    return () => clearTimeout(t);
  }, [search]);

  const openNew = () => {
    setCurrent(null);
    setForm(EMPTY);
    setModal(true);
  };
  const openEdit = (route) => {
    setCurrent(route);
    setForm({ ...route });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.start || !form.end) return;
    setSaving(true);
    try {
      if (current) {
        const { data } = await adminApi.updateRoute(current._id, form);
        if (data.success)
          setRoutes((r) =>
            r.map((x) => (x._id === current._id ? data.data : x)),
          );
      } else {
        const { data } = await adminApi.createRoute(form);
        if (data.success) setRoutes((r) => [data.data, ...r]);
      }
      setModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this route?")) return;
    setDeleting(id);
    try {
      await adminApi.deleteRoute(id);
      setRoutes((r) => r.filter((x) => x._id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const statusColor = (s) =>
    ({
      Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
      "High Demand": "bg-amber-50 text-amber-700 border-amber-200",
      Inactive: "bg-slate-100 text-slate-500 border-slate-200",
    })[s] || "bg-slate-100 text-slate-500 border-slate-200";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Route Pricing
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage routes, fares, and dynamic surge multipliers.
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-sm shadow-blue-200 transition-colors"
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Route
        </button>
      </div>

      <div className="relative max-w-sm">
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
          placeholder="Search routes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">Route Name</th>
                <th className="px-5 py-3.5 text-left">From</th>
                <th className="px-5 py-3.5 text-left">To</th>
                <th className="px-5 py-3.5 text-right">Base Fare</th>
                <th className="px-5 py-3.5 text-right">Per KM</th>
                <th className="px-5 py-3.5 text-center">Surge</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-5 py-4">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : routes.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    No routes configured yet.
                  </td>
                </tr>
              ) : (
                routes.map((r) => (
                  <tr
                    key={r._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {r.name}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                        {r.start}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                        {r.end}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-slate-900">
                      ${Number(r.baseFare).toFixed(2)}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-slate-900">
                      ${Number(r.pricePerKm).toFixed(2)}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg ${r.surge > 1 ? "bg-orange-50 text-orange-700" : "bg-slate-100 text-slate-500"}`}
                      >
                        {Number(r.surge).toFixed(1)}x
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColor(r.status)}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openEdit(r)}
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
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(r._id)}
                          disabled={deleting === r._id}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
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
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-900">
                {current ? "Edit Route" : "Add New Route"}
              </h3>
              <button
                onClick={() => setModal(false)}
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
            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    label: "Route Name",
                    key: "name",
                    type: "text",
                    placeholder: "e.g. Downtown Loop",
                  },
                  {
                    label: "Status",
                    key: "status",
                    type: "select",
                    options: ["Active", "Inactive", "High Demand"],
                  },
                  {
                    label: "Start Location",
                    key: "start",
                    type: "text",
                    placeholder: "Pickup city / station",
                  },
                  {
                    label: "End Location",
                    key: "end",
                    type: "text",
                    placeholder: "Drop city / station",
                  },
                  {
                    label: "Base Fare ($)",
                    key: "baseFare",
                    type: "number",
                    placeholder: "5.00",
                  },
                  {
                    label: "Price per KM ($)",
                    key: "pricePerKm",
                    type: "number",
                    placeholder: "1.20",
                  },
                ].map(({ label, key, type, placeholder, options }) => (
                  <div key={key} className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {label}
                    </label>
                    {type === "select" ? (
                      <select
                        value={form[key]}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, [key]: e.target.value }))
                        }
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      >
                        {options.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={type}
                        placeholder={placeholder}
                        value={form[key]}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            [key]:
                              type === "number"
                                ? e.target.value
                                : e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    )}
                  </div>
                ))}
              </div>
              {/* Surge slider */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">
                    Surge Multiplier
                  </span>
                  <span className="text-sm font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-lg">
                    {Number(form.surge).toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="3.0"
                  step="0.1"
                  value={form.surge}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      surge: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Standard (1.0x)</span>
                  <span>High Demand (2.0x)</span>
                  <span>Peak (3.0x)</span>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
              <button
                onClick={() => setModal(false)}
                className="px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-sm shadow-blue-200"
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {saving ? "Saving…" : "Save Route"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
