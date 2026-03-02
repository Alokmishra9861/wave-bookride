// src/admin/component/pages/RideBooking.jsx
import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../../services/adminApi";

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

const STATUS_COLORS = {
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ONGOING: "bg-blue-50 text-blue-700 border-blue-200",
  SCHEDULED: "bg-amber-50 text-amber-700 border-amber-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export default function RideBooking() {
  const [rides, setRides] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [assigning, setAssigning] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const LIMIT = 15;
  const pages = Math.ceil(total / LIMIT);

  const fetchRides = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getRides({
        page,
        limit: LIMIT,
        search,
        status,
      });
      if (data.success) {
        setRides(data.data.rides);
        setTotal(data.data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  const fetchDrivers = useCallback(async () => {
    try {
      const { data } = await adminApi.getDrivers({
        verification: "Verified",
        limit: 50,
      });
      if (data.success) setDrivers(data.data.drivers || []);
    } catch {}
  }, []);

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);
  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchRides();
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleAssign = async (rideId, driverId) => {
    setAssigning(rideId);
    try {
      const { data } = await adminApi.assignDriver(rideId, driverId);
      if (data.success) {
        setRides((r) =>
          r.map((x) =>
            x._id === rideId
              ? { ...x, driverId: data.data.driverId, status: data.data.status }
              : x,
          ),
        );
        setSelected(null);
      }
    } finally {
      setAssigning(null);
    }
  };

  const handleCancel = async (rideId) => {
    if (!window.confirm("Cancel this ride?")) return;
    setCancelling(rideId);
    try {
      const { data } = await adminApi.cancelRide(rideId);
      if (data.success) {
        setRides((r) =>
          r.map((x) => (x._id === rideId ? { ...x, status: "CANCELLED" } : x)),
        );
        setSelected(null);
      }
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Ride Management
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track rides, assign drivers, and manage bookings.
        </p>
      </div>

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
            placeholder="Search by pickup or drop…"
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
          <option value="SCHEDULED">Scheduled</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5 text-left">Route</th>
                <th className="px-5 py-3.5 text-left">Driver</th>
                <th className="px-5 py-3.5 text-center">Seats</th>
                <th className="px-5 py-3.5 text-right">Fare</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-center">Date</th>
                <th className="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-5 py-4">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : rides.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    No rides found.
                  </td>
                </tr>
              ) : (
                rides.map((r) => {
                  const driverName = r.driverId?.user?.name || null;
                  const fare =
                    (r.farePerSeat || 0) *
                    ((r.totalSeats || 0) - (r.availableSeats || 0));
                  return (
                    <tr
                      key={r._id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-1.5">
                          <div>
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                              <span className="truncate max-w-[140px]">
                                {r.pickup}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                              <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                              <span className="truncate max-w-[140px]">
                                {r.drop}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {driverName ? (
                          <span className="text-slate-700 font-medium">
                            {driverName}
                          </span>
                        ) : (
                          <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-center text-slate-600">
                        {(r.totalSeats || 0) - (r.availableSeats || 0)}/
                        {r.totalSeats || 0}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold text-slate-900">
                        ${fare.toFixed(2)}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[r.status] || "bg-slate-50 text-slate-600 border-slate-200"}`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center text-xs text-slate-500">
                        {r.departureDate
                          ? new Date(r.departureDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => setSelected(r)}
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">{total} rides total</span>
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

      {/* Ride Detail Modal */}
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
              <h3 className="font-bold text-slate-900">Ride Details</h3>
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
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "Pickup", value: selected.pickup },
                  { label: "Drop", value: selected.drop },
                  { label: "Status", value: selected.status },
                  {
                    label: "Fare/Seat",
                    value: `$${selected.farePerSeat || 0}`,
                  },
                  {
                    label: "Seats",
                    value: `${(selected.totalSeats || 0) - (selected.availableSeats || 0)} / ${selected.totalSeats || 0} booked`,
                  },
                  {
                    label: "Driver",
                    value: selected.driverId?.user?.name || "Unassigned",
                  },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-slate-50 rounded-xl px-4 py-3">
                    <p className="text-xs text-slate-400">{label}</p>
                    <p className="font-semibold text-slate-800 mt-0.5 truncate">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Assign driver */}
              {(selected.status === "SCHEDULED" ||
                selected.status === "ONGOING") && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Assign Driver
                  </p>
                  <div className="max-h-40 overflow-y-auto space-y-2 border border-slate-100 rounded-xl p-2 bg-slate-50">
                    {drivers.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">
                        No verified drivers found.
                      </p>
                    ) : (
                      drivers.map((d) => (
                        <button
                          key={d._id}
                          onClick={() => handleAssign(selected._id, d._id)}
                          disabled={assigning === selected._id}
                          className="w-full flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-300 transition-all text-left disabled:opacity-50"
                        >
                          <div>
                            <p className="font-medium text-slate-800 text-sm">
                              {d.user?.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {d.vehicle?.make} {d.vehicle?.model}
                            </p>
                          </div>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-lg ${
                              d.onlineStatus === "online"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {d.onlineStatus || "offline"}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-between">
              {selected.status !== "CANCELLED" &&
                selected.status !== "COMPLETED" && (
                  <button
                    onClick={() => handleCancel(selected._id)}
                    disabled={cancelling === selected._id}
                    className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                  >
                    {cancelling ? "Cancelling…" : "Cancel Ride"}
                  </button>
                )}
              <button
                onClick={() => setSelected(null)}
                className="ml-auto px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
