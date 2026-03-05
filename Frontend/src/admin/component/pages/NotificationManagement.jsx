// src/admin/component/pages/NotificationManagement.jsx
import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../../services/adminApi";

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

const AUDIENCE_OPTS = [
  {
    value: "all",
    label: "Everyone",
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    value: "customers",
    label: "Riders Only",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    value: "drivers",
    label: "Drivers Only",
    color: "bg-violet-50 text-violet-700 border-violet-200",
  },
];

const TYPE_OPTS = ["general", "system", "promo", "incentive", "alert"];

export default function NotificationManagement() {
  const [notifs, setNotifs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    title: "",
    message: "",
    audience: "all",
    type: "general",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleting, setDeleting] = useState(null);

  const fetchNotifs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getNotifications();
      if (data.success) {
        setNotifs(data.data);
        setStats(data.stats);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifs();
  }, [fetchNotifs]);

  const handleSend = async () => {
    if (!form.title.trim() || !form.message.trim()) {
      setError("Title and message are required.");
      return;
    }
    setSending(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await adminApi.sendNotification(form);
      if (data.success) {
        setNotifs((n) => [data.data, ...n]);
        setForm({ title: "", message: "", audience: "all", type: "general" });
        setSuccess("Notification sent successfully!");
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (e) {
      setError(e.response?.data?.message || "Failed to send.");
    } finally {
      setSending(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await adminApi.markNotifRead(id);
      setNotifs((n) => n.map((x) => (x._id === id ? { ...x, read: true } : x)));
    } catch {}
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notification?")) return;
    setDeleting(id);
    try {
      await adminApi.deleteNotification(id);
      setNotifs((n) => n.filter((x) => x._id !== id));
    } catch (e) {
      setError(e.response?.data?.message || "Failed to delete.");
    } finally {
      setDeleting(null);
    }
  };

  const audienceLabel = (a) =>
    AUDIENCE_OPTS.find((o) => o.value === a)?.label || a;
  const audienceColor = (a) =>
    AUDIENCE_OPTS.find((o) => o.value === a)?.color ||
    "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Notification Management
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Send targeted announcements to riders, drivers, or everyone.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Total Users",
            value: stats?.totalUsers,
            color: "text-blue-600",
            bg: "bg-blue-50 border-blue-200",
          },
          {
            label: "Total Drivers",
            value: stats?.totalDrivers,
            color: "text-violet-600",
            bg: "bg-violet-50 border-violet-200",
          },
          {
            label: "Unread Alerts",
            value: stats?.unread,
            color: "text-amber-600",
            bg: "bg-amber-50 border-amber-200",
          },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`rounded-2xl border px-5 py-4 ${bg}`}>
            {loading ? (
              <Skeleton className="h-7 w-16 mb-1" />
            ) : (
              <p className={`text-2xl font-extrabold ${color}`}>
                {value ?? "—"}
              </p>
            )}
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        {/* Compose panel */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 h-fit">
          <h2 className="font-bold text-slate-900">Compose Notification</h2>

          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              {error}
            </div>
          )}
          {success && (
            <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
              {success}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Title
            </label>
            <input
              type="text"
              placeholder="Notification title…"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Message
            </label>
            <textarea
              rows={4}
              placeholder="Write your message…"
              value={form.message}
              onChange={(e) =>
                setForm((f) => ({ ...f, message: e.target.value }))
              }
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Audience
              </label>
              <select
                value={form.audience}
                onChange={(e) =>
                  setForm((f) => ({ ...f, audience: e.target.value }))
                }
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {AUDIENCE_OPTS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value }))
                }
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {TYPE_OPTS.map((t) => (
                  <option key={t} value={t} className="capitalize">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            onClick={handleSend}
            disabled={sending}
            className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-blue-200 transition-colors"
          >
            {sending ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>{" "}
                Sending…
              </>
            ) : (
              <>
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
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>{" "}
                Send Notification
              </>
            )}
          </button>
        </div>

        {/* Notifications list */}
        <div className="xl:col-span-3 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Recent Notifications</h2>
            <button
              onClick={fetchNotifs}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              Refresh
            </button>
          </div>
          {loading ? (
            [...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))
          ) : notifs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
              No notifications sent yet.
            </div>
          ) : (
            notifs.map((n) => (
              <div
                key={n._id}
                className={`bg-white rounded-2xl border shadow-sm p-4 flex items-start gap-4 transition-opacity ${n.read ? "opacity-60 border-slate-100" : "border-slate-200"}`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    n.type === "system"
                      ? "bg-blue-100 text-blue-600"
                      : n.type === "promo"
                        ? "bg-emerald-100 text-emerald-600"
                        : n.type === "alert"
                          ? "bg-red-100 text-red-600"
                          : "bg-violet-100 text-violet-600"
                  }`}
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
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900 text-sm">
                      {n.title}
                    </p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${audienceColor(n.audience)}`}
                      >
                        {audienceLabel(n.audience)}
                      </span>
                      {!n.read && (
                        <button
                          onClick={() => handleMarkRead(n._id)}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap"
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(n._id)}
                        disabled={deleting === n._id}
                        className="text-xs text-red-500 hover:text-red-700 font-medium whitespace-nowrap disabled:opacity-40"
                        title="Delete notification"
                      >
                        {deleting === n._id ? (
                          <svg
                            className="w-3.5 h-3.5 animate-spin inline"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-3.5 h-3.5 inline"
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
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                    {n.message}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
