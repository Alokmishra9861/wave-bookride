import { useNavigate } from "react-router-dom";

// status from your Ride model: "SCHEDULED" | "ONGOING" | "COMPLETED"
const STATUS_STYLES = {
  COMPLETED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  ONGOING: "bg-blue-50 text-blue-700 border border-blue-200",
  SCHEDULED: "bg-amber-50 text-amber-700 border border-amber-200",
};

const STATUS_DOT = {
  COMPLETED: "bg-emerald-500",
  ONGOING: "bg-blue-500 animate-pulse",
  SCHEDULED: "bg-amber-400",
};

function truncate(str, len = 22) {
  if (!str) return "—";
  return str.length > len ? str.slice(0, len) + "…" : str;
}

// rides: array from GET /api/admin/dashboard/recent-rides
export default function RecentRidesTable({ rides = [], loading }) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse">
        <div className="h-4 w-36 bg-slate-100 rounded mb-5" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-slate-50 rounded-xl mb-2" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Recent Rides</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Latest ride records from database
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/rides")}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
        >
          View all
          <svg
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {rides.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-400">
          No rides recorded yet
        </div>
      ) : (
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-sm">
            <thead>
              <tr>
                {[
                  "Pickup → Drop",
                  "Driver",
                  "Vehicle",
                  "Seats",
                  "Fare/Seat",
                  "Status",
                  "Date",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-3 py-2 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rides.map((ride) => (
                <tr
                  key={ride._id}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                  onClick={() => navigate(`/admin/rides/${ride._id}`)}
                >
                  {/* Route */}
                  <td className="px-3 py-3 max-w-[180px]">
                    <div className="flex flex-col gap-0.5">
                      <span
                        className="text-xs font-medium text-slate-800 truncate"
                        title={ride.pickup}
                      >
                        {truncate(ride.pickup)}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <svg
                          className="w-2.5 h-2.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 14l-7 7m0 0l-7-7m7 7V3"
                          />
                        </svg>
                        <span className="truncate" title={ride.drop}>
                          {truncate(ride.drop)}
                        </span>
                      </span>
                    </div>
                  </td>

                  {/* Driver */}
                  <td className="px-3 py-3">
                    {ride.driver ? (
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                          {ride.driver.name?.[0] || "?"}
                        </div>
                        <span className="text-xs text-slate-700 font-medium truncate max-w-[80px]">
                          {ride.driver.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Unassigned</span>
                    )}
                  </td>

                  {/* Vehicle */}
                  <td className="px-3 py-3">
                    {ride.driver?.vehicleMake ? (
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-700">
                          {ride.driver.vehicleMake} {ride.driver.vehicleModel}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {ride.driver.licensePlate}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  {/* Seats */}
                  <td className="px-3 py-3">
                    <span className="text-xs text-slate-700">
                      {ride.bookedSeats}/{ride.totalSeats}
                    </span>
                  </td>

                  {/* Fare */}
                  <td className="px-3 py-3">
                    <span className="text-xs font-semibold text-slate-800">
                      ${ride.farePerSeat?.toFixed(2) ?? "—"}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap ${STATUS_STYLES[ride.status] || "bg-slate-100 text-slate-500"}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[ride.status] || "bg-slate-400"}`}
                      />
                      {ride.status}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-3 py-3">
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {ride.departureDate
                        ? new Date(ride.departureDate).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )
                        : "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
