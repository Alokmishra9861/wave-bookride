import { MapPin, Clock, CheckCircle, XCircle, Loader } from "lucide-react";

const STATUS_CONFIG = {
  completed: {
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    label: "Completed",
    icon: CheckCircle,
  },
  cancelled: {
    color: "text-red-600",
    bg: "bg-red-50",
    label: "Cancelled",
    icon: XCircle,
  },
  ongoing: {
    color: "text-blue-600",
    bg: "bg-blue-50",
    label: "Ongoing",
    icon: Loader,
  },
};

// Demo data
const DEMO_BOOKINGS = [
  {
    id: "B001",
    from: "Rasulgarh, Bhubaneswar",
    to: "BBI Airport",
    date: "25 Feb 2026, 10:30 AM",
    fare: 320,
    type: "Airport Transfer",
    status: "completed",
    driver: { name: "Ramesh Kumar", rating: 4.8 },
    vehicle: "Sedan • OD 01 AB 1234",
  },
  {
    id: "B002",
    from: "Patia, Bhubaneswar",
    to: "Cuttack New Bus Stand",
    date: "22 Feb 2026, 2:00 PM",
    fare: 180,
    type: "City to City",
    status: "completed",
    driver: { name: "Suresh Das", rating: 4.6 },
    vehicle: "Mini • OD 02 CD 5678",
  },
  {
    id: "B003",
    from: "KIIT University",
    to: "BBI Airport",
    date: "20 Feb 2026, 6:00 AM",
    fare: 250,
    type: "Airport Transfer",
    status: "cancelled",
    driver: null,
    vehicle: null,
  },
];

export default function BookingHistory() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {DEMO_BOOKINGS.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🚗</div>
          <h2 className="text-xl font-bold mb-2">No rides yet</h2>
          <p className="text-gray-500 text-sm max-w-xs mx-auto">
            Your booking history will appear here once you book your first ride.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {DEMO_BOOKINGS.map((b) => {
            const status = STATUS_CONFIG[b.status];
            const StatusIcon = status.icon;

            return (
              <div
                key={b.id}
                className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
              >
                {/* Top */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="font-bold text-sm">{b.type}</div>
                    <div className="text-xs text-gray-500 mt-1">#{b.id}</div>
                  </div>

                  <span
                    className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${status.color} ${status.bg}`}
                  >
                    <StatusIcon size={12} />
                    {status.label}
                  </span>
                </div>

                {/* Route */}
                <div className="mb-4">
                  <div className="flex items-center gap-3 text-sm font-medium py-1">
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                    <span>{b.from}</span>
                  </div>

                  <div className="w-[1.5px] h-5 bg-gray-300 ml-1 my-1" />

                  <div className="flex items-center gap-3 text-sm font-medium py-1">
                    <div className="w-2.5 h-2.5 bg-pink-500 rounded-full" />
                    <span>{b.to}</span>
                  </div>
                </div>

                {/* Bottom */}
                <div className="flex justify-between items-end border-t pt-4">
                  <div className="flex flex-col gap-1 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {b.date}
                    </span>

                    {b.vehicle && <span>🚗 {b.vehicle}</span>}

                    {b.driver && (
                      <span>
                        ⭐ {b.driver.name} ({b.driver.rating})
                      </span>
                    )}
                  </div>

                  <div className="text-xl font-extrabold text-gray-900">
                    ₹{b.fare}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
