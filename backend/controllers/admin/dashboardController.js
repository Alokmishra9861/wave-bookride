import User from "../../models/User.js";
import Driver from "../../models/Drivers.js";
import Booking from "../../models/Booking.js"; // customer bookings live here
// If you also have a separate Ride model for driver-posted rides, import it too:
// import Ride from "../../models/Ride.js";
const Ride = Booking; // alias — remove this line if you have a separate Ride model

// ─── helpers ────────────────────────────────────────────────────────────────

const startOf = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(0, 0, 0, 0);
  return d;
};

const percentChange = (current, previous) => {
  if (!previous) return current > 0 ? "+100%" : "0%";
  const pct = (((current - previous) / previous) * 100).toFixed(1);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
};

// ─── GET /api/admin/dashboard/stats ─────────────────────────────────────────
export const getStats = async (req, res) => {
  try {
    const now = new Date();
    const start30 = startOf(30);
    const start60 = startOf(60);

    // ── Current period counts ──────────────────────────────────────────────
    const [
      totalUsers,
      totalDrivers,
      activeDrivers,
      totalRides,
      completedRides,
      cancelledRides,

      // Previous 30-day window for % change
      prevUsers,
      prevDrivers,
      prevRides,
      prevCompletedRides,
    ] = await Promise.all([
      User.countDocuments({ accountType: "customer" }),
      Driver.countDocuments(),
      Driver.countDocuments({
        onlineStatus: { $in: ["online", "on_ride"] },
        isApproved: true,
      }),
      Ride.countDocuments(),
      Ride.countDocuments({ status: "completed" }),
      Ride.countDocuments({
        status: "completed",
        createdAt: { $gte: start30 },
      }),

      // previous window (30-60 days ago)
      User.countDocuments({
        accountType: "customer",
        createdAt: { $lt: start30, $gte: start60 },
      }),
      Driver.countDocuments({ createdAt: { $lt: start30, $gte: start60 } }),
      Ride.countDocuments({ createdAt: { $lt: start30, $gte: start60 } }),
      Ride.countDocuments({
        status: "completed",
        createdAt: { $lt: start30, $gte: start60 },
      }),
    ]);

    // ── Revenue from farePerSeat × (totalSeats - availableSeats) on completed rides ──
    const revenueAgg = await Ride.aggregate([
      { $match: { status: "completed" } },
      {
        $project: {
          revenue: { $ifNull: ["$fare", 0] },
        },
      },
      { $group: { _id: null, total: { $sum: "$revenue" } } },
    ]);

    const prevRevenueAgg = await Ride.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: { $lt: start30, $gte: start60 },
        },
      },
      {
        $project: {
          revenue: { $ifNull: ["$fare", 0] },
        },
      },
      { $group: { _id: null, total: { $sum: "$revenue" } } },
    ]);

    const curRevenue = revenueAgg[0]?.total || 0;
    const prevRevenue = prevRevenueAgg[0]?.total || 0;

    // ── New this month ─────────────────────────────────────────────────────
    const newUsersThisMonth = await User.countDocuments({
      accountType: "customer",
      createdAt: { $gte: start30 },
    });
    const newDriversThisMonth = await Driver.countDocuments({
      createdAt: { $gte: start30 },
    });
    const newRidesThisMonth = await Ride.countDocuments({
      createdAt: { $gte: start30 },
    });
    const completedThisMonth = await Ride.countDocuments({
      status: "completed",
      createdAt: { $gte: start30 },
    });

    return res.json({
      success: true,
      data: {
        totalUsers,
        totalDrivers,
        activeDrivers,
        totalRides,
        completedRides,
        cancelledRides,
        totalRevenue: curRevenue,

        // This-month numbers
        newUsersThisMonth,
        newDriversThisMonth,
        newRidesThisMonth,
        completedThisMonth,

        // % changes vs previous 30-day window
        usersChange: percentChange(newUsersThisMonth, prevUsers),
        driversChange: percentChange(newDriversThisMonth, prevDrivers),
        ridesChange: percentChange(newRidesThisMonth, prevRides),
        revenueChange: percentChange(curRevenue, prevRevenue),
      },
    });
  } catch (err) {
    console.error("getStats error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/admin/dashboard/revenue ────────────────────────────────────────
// Returns per-month revenue + ride count for the last N months
export const getRevenueChart = async (req, res) => {
  try {
    const period = req.query.period || "6m";
    const months = period === "1y" ? 12 : period === "30d" ? 1 : 6;
    const from = new Date();
    from.setMonth(from.getMonth() - months);
    from.setDate(1);
    from.setHours(0, 0, 0, 0);

    const agg = await Ride.aggregate([
      { $match: { status: "completed", createdAt: { $gte: from } } },
      {
        $project: {
          month: { $month: "$createdAt" },
          year: { $year: "$createdAt" },
          revenue: { $ifNull: ["$fare", 0] },
        },
      },
      {
        $group: {
          _id: { month: "$month", year: "$year" },
          revenue: { $sum: "$revenue" },
          rides: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const MONTHS = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const data = agg.map((d) => ({
      month: MONTHS[d._id.month - 1],
      year: d._id.year,
      revenue: Math.round(d.revenue),
      rides: d.rides,
    }));

    res.json({ success: true, data });
  } catch (err) {
    console.error("getRevenueChart error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/admin/dashboard/ride-stats ─────────────────────────────────────
// Returns daily completed vs cancelled for the last 7 days
export const getRideChart = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const from = startOf(days - 1);

    const agg = await Ride.aggregate([
      { $match: { createdAt: { $gte: from } } },
      {
        $project: {
          dayOfWeek: { $dayOfWeek: "$createdAt" }, // 1=Sun … 7=Sat
          date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          status: 1,
        },
      },
      {
        $group: {
          _id: "$date",
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          scheduled: {
            $sum: { $cond: [{ $eq: ["$status", "requested"] }, 1, 0] },
          },
          ongoing: {
            $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] },
          },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const data = agg.map((d) => {
      const dateObj = new Date(d._id);
      return {
        day: DAYS[dateObj.getDay()],
        date: d._id,
        completed: d.completed,
        scheduled: d.scheduled,
        ongoing: d.ongoing,
        total: d.total,
      };
    });

    res.json({ success: true, data });
  } catch (err) {
    console.error("getRideChart error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/admin/dashboard/recent-rides ───────────────────────────────────
export const getRecentRides = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 8;

    const rides = await Ride.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate({
        path: "driver",
        select: "vehicle",
        populate: { path: "user", select: "name email" },
      })
      .lean();

    const data = rides.map((r) => ({
      _id: r._id,
      pickup: r.pickupLocation?.address || r.pickup || "—",
      drop: r.dropoffLocation?.address || r.drop || "—",
      farePerSeat: r.fare || 0,
      totalSeats: r.passengers || 1,
      availableSeats: 0,
      bookedSeats: r.passengers || 0,
      status: r.status,
      departureDate: r.scheduledTime || r.createdAt,
      driver: r.driver
        ? {
            name: r.driver.user?.name || "—",
            email: r.driver.user?.email || "—",
            vehicleMake: r.driver.vehicle?.make || "",
            vehicleModel: r.driver.vehicle?.model || "",
            licensePlate: r.driver.vehicle?.licensePlate || "",
          }
        : null,
      createdAt: r.createdAt,
    }));

    res.json({ success: true, data });
  } catch (err) {
    console.error("getRecentRides error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
