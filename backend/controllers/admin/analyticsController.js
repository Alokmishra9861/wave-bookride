// controllers/admin/analyticsController.js
import Booking from "../../models/Booking.js"; // Booking is your real booking model
import User from "../../models/User.js";
import Driver from "../../models/Driver.js";
const Ride = Booking; // alias so rest of file works unchanged
import Driver from "../../models/Driver.js";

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

// GET /api/admin/analytics?period=6m|1y|30d
export const getAnalytics = async (req, res) => {
  try {
    const period = req.query.period || "6m";
    const months = period === "1y" ? 12 : period === "30d" ? 1 : 6;
    const from = new Date();
    from.setMonth(from.getMonth() - months);
    from.setDate(1);
    from.setHours(0, 0, 0, 0);

    // ── Monthly revenue ──────────────────────────────────────────────────────
    const revenueAgg = await Ride.aggregate([
      { $match: { status: "completed", createdAt: { $gte: from } } },
      {
        $project: {
          month: { $month: "$createdAt" },
          year: { $year: "$createdAt" },
          revenue: { $multiply: ["$fare", 1] },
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

    const revenueData = revenueAgg.map((d) => ({
      name: MONTHS[d._id.month - 1],
      revenue: Math.round(d.revenue),
      rides: d.rides,
    }));

    // ── Ride status breakdown ────────────────────────────────────────────────
    const [completed, cancelled, ongoing, scheduled] = await Promise.all([
      Ride.countDocuments({ status: "completed", createdAt: { $gte: from } }),
      Ride.countDocuments({ status: "cancelled", createdAt: { $gte: from } }),
      Ride.countDocuments({ status: "in_progress", createdAt: { $gte: from } }),
      Ride.countDocuments({ status: "requested", createdAt: { $gte: from } }),
    ]);

    const rideStatusData = [
      { name: "Completed", value: completed },
      { name: "Cancelled", value: cancelled },
      { name: "Ongoing", value: ongoing },
      { name: "Scheduled", value: scheduled },
    ].filter((d) => d.value > 0);

    // ── Monthly user + driver growth ─────────────────────────────────────────
    const userGrowthAgg = await User.aggregate([
      { $match: { accountType: "customer", createdAt: { $gte: from } } },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const driverGrowthAgg = await Driver.aggregate([
      { $match: { createdAt: { $gte: from } } },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Merge into one array keyed by "Jan", "Feb", etc.
    const growthMap = {};
    userGrowthAgg.forEach((d) => {
      const k = MONTHS[d._id.month - 1];
      growthMap[k] = { ...(growthMap[k] || {}), name: k, users: d.count };
    });
    driverGrowthAgg.forEach((d) => {
      const k = MONTHS[d._id.month - 1];
      growthMap[k] = { ...(growthMap[k] || {}), name: k, drivers: d.count };
    });
    const growthData = Object.values(growthMap).map((d) => ({
      name: d.name,
      users: d.users || 0,
      drivers: d.drivers || 0,
    }));

    // ── Top summary KPIs ─────────────────────────────────────────────────────
    const totalRevenue = revenueAgg.reduce((s, d) => s + d.revenue, 0);
    const totalRides = completed + cancelled + ongoing + scheduled;
    const completionRate =
      totalRides > 0 ? ((completed / totalRides) * 100).toFixed(1) : "0";
    const totalUsers = await User.countDocuments({
      accountType: "customer",
      createdAt: { $gte: from },
    });
    const totalDrivers = await Driver.countDocuments({
      createdAt: { $gte: from },
    });

    res.json({
      success: true,
      data: {
        kpis: {
          totalRevenue: Math.round(totalRevenue),
          totalRides,
          completionRate,
          totalUsers,
          totalDrivers,
        },
        revenueData,
        rideStatusData,
        growthData,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
