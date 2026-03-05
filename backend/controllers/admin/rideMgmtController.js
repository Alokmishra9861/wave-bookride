// controllers/admin/rideMgmtController.js
import Booking from "../../models/Booking.js";
import Driver from "../../models/Drivers.js";

// ─── GET /api/admin/rides ─────────────────────────────────────────────────────
// Query: page, limit, search, status (All | COMPLETED | ONGOING | SCHEDULED | CANCELLED)
export const getRides = async (req, res) => {
  try {
    const { page = 1, limit = 15, search = "", status = "All" } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter = {};

    if (status !== "All") {
      const statusMap = {
        COMPLETED: "completed",
        ONGOING: "in_progress",
        SCHEDULED: "requested",
        CANCELLED: "cancelled",
      };
      if (statusMap[status]) filter.status = statusMap[status];
    }

    if (search.trim()) {
      filter.$or = [
        { "pickupLocation.address": { $regex: search, $options: "i" } },
        { "dropoffLocation.address": { $regex: search, $options: "i" } },
      ];
    }

    const [rides, total] = await Promise.all([
      Booking.find(filter)
        .populate("customer", "name email")
        .populate({
          path: "driver",
          populate: { path: "user", select: "name email" },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Booking.countDocuments(filter),
    ]);

    const data = rides.map((r) => ({
      _id: r._id,
      pickup: r.pickupLocation?.address || "—",
      drop: r.dropoffLocation?.address || "—",
      status: r.status?.toUpperCase() || "UNKNOWN",
      fare: r.fare || 0,
      rideType: r.rideType,
      passengers: r.passengers,
      scheduledTime: r.scheduledTime,
      createdAt: r.createdAt,
      customer: r.customer
        ? { name: r.customer.name, email: r.customer.email }
        : null,
      driverId: r.driver?._id || null,
      driver: r.driver
        ? {
            name: r.driver.user?.name || "—",
            email: r.driver.user?.email || "—",
            vehicle: r.driver.vehicle
              ? `${r.driver.vehicle.make} ${r.driver.vehicle.model}`
              : "—",
            licensePlate: r.driver.vehicle?.licensePlate || "—",
          }
        : null,
    }));

    res.json({
      success: true,
      data: {
        rides: data,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── GET /api/admin/rides/:id ─────────────────────────────────────────────────
export const getRideById = async (req, res) => {
  try {
    const ride = await Booking.findById(req.params.id)
      .populate("customer", "name email")
      .populate({
        path: "driver",
        populate: { path: "user", select: "name email" },
      })
      .lean();

    if (!ride)
      return res
        .status(404)
        .json({ success: false, message: "Ride not found" });

    res.json({ success: true, data: ride });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── PATCH /api/admin/rides/:id/assign ───────────────────────────────────────
// Body: { driverId }
export const assignDriver = async (req, res) => {
  try {
    const { driverId } = req.body;
    if (!driverId)
      return res
        .status(400)
        .json({ success: false, message: "driverId is required" });

    const [ride, driver] = await Promise.all([
      Booking.findById(req.params.id),
      Driver.findById(driverId).populate("user", "name email"),
    ]);

    if (!ride)
      return res
        .status(404)
        .json({ success: false, message: "Ride not found" });
    if (!driver)
      return res
        .status(404)
        .json({ success: false, message: "Driver not found" });

    ride.driver = driverId;
    ride.driverDetails = {
      name: driver.user?.name || "",
      vehicle: driver.vehicle
        ? `${driver.vehicle.make} ${driver.vehicle.model}`
        : "",
      licensePlate: driver.vehicle?.licensePlate || "",
    };
    if (ride.status === "requested") ride.status = "confirmed";

    await ride.save({ validateBeforeSave: false });

    res.json({
      success: true,
      data: {
        driverId: ride.driver,
        status: ride.status?.toUpperCase(),
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── PATCH /api/admin/rides/:id/cancel ───────────────────────────────────────
export const cancelRide = async (req, res) => {
  try {
    const ride = await Booking.findById(req.params.id);
    if (!ride)
      return res
        .status(404)
        .json({ success: false, message: "Ride not found" });

    ride.status = "cancelled";
    await ride.save({ validateBeforeSave: false });

    res.json({ success: true, data: { status: "CANCELLED" } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
