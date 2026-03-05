// controllers/admin/userMgmtController.js
import User from "../../models/User.js";
import Booking from "../../models/Booking.js";

// ─── GET /api/admin/users ─────────────────────────────────────────────────────
// Query: page, limit, search, status (All | Active | Blocked)
export const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 15, search = "", status = "All" } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter = { accountType: "customer" };

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (status === "Active") filter.isActive = true;
    if (status === "Blocked") filter.isActive = false;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        users,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── GET /api/admin/users/:id ─────────────────────────────────────────────────
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password").lean();
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.json({ success: true, data: user });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── PATCH /api/admin/users/:id/status ───────────────────────────────────────
// Toggles isActive between true/false
export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, data: { isActive: user.isActive } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── GET /api/admin/users/:id/rides ──────────────────────────────────────────
export const getUserRides = async (req, res) => {
  try {
    const rides = await Booking.find({ customer: req.params.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const data = rides.map((r) => ({
      _id: r._id,
      pickup: r.pickupLocation?.address || "—",
      drop: r.dropoffLocation?.address || "—",
      status: r.status?.toUpperCase() || "UNKNOWN",
      fare: r.fare || 0,
      date: r.createdAt,
      rideType: r.rideType,
    }));

    res.json({ success: true, data });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
