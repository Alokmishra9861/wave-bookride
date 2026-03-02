// controllers/admin/paymentController.js
import Booking from "../../models/Booking.js"; // Booking is your real booking model
import Driver from "../../models/Drivers.js";
const Ride = Booking; // alias so rest of file works unchanged

// GET /api/admin/payments/stats
export const getPaymentStats = async (req, res) => {
  try {
    const revenueAgg = await Ride.aggregate([
      { $match: { status: "completed" } },
      {
        $project: {
          revenue: {
            $multiply: ["$fare", 1],
          },
        },
      },
      {
        $group: { _id: null, total: { $sum: "$revenue" }, count: { $sum: 1 } },
      },
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;
    const totalCompleted = revenueAgg[0]?.count || 0;
    const commission = totalRevenue * 0.15; // 15% platform cut
    const driverPayouts = totalRevenue * 0.85;

    // Pending = rides that are ONGOING (payment not yet settled)
    const pendingAgg = await Ride.aggregate([
      { $match: { status: "in_progress" } },
      {
        $project: {
          revenue: {
            $multiply: ["$fare", 1],
          },
        },
      },
      { $group: { _id: null, total: { $sum: "$revenue" } } },
    ]);

    const pendingAmount = pendingAgg[0]?.total || 0;

    res.json({
      success: true,
      data: {
        totalRevenue,
        driverPayouts,
        commission,
        pendingAmount,
        totalCompleted,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/admin/payments/transactions?page=1&limit=20&status=&type=
export const getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, type } = req.query;
    const skip = (page - 1) * limit;

    const match = {};
    if (status && status !== "All") {
      if (status === "Completed") match.status = "completed";
      if (status === "Pending") match.status = "in_progress";
      if (status === "Failed") match.status = "cancelled";
    }

    const [rides, total] = await Promise.all([
      Ride.find(match)
        .populate({
          path: "driverId",
          populate: { path: "user", select: "name email" },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(+limit)
        .lean(),
      Ride.countDocuments(match),
    ]);

    const transactions = rides.map((r) => {
      const amount =
        (r.farePerSeat || 0) * ((r.totalSeats || 0) - (r.availableSeats || 0));
      return {
        _id: r._id,
        txnId: `TXN-${r._id.toString().slice(-6).toUpperCase()}`,
        user: r.driverId?.user?.name || "Unknown",
        email: r.driverId?.user?.email || "",
        type:
          r.status === "completed"
            ? "Ride Fare"
            : r.status === "in_progress"
              ? "Pending"
              : "Cancelled",
        amount,
        mode: r.paymentMode || "Card",
        status:
          r.status === "completed"
            ? "Completed"
            : r.status === "in_progress"
              ? "Pending"
              : "Failed",
        pickup: r.pickup,
        drop: r.drop,
        date: r.createdAt,
      };
    });

    res.json({
      success: true,
      data: {
        transactions,
        total,
        page: +page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
