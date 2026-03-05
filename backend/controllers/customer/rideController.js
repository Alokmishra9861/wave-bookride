import Booking from "../../models/Booking.js";
import Driver from "../../models/Drivers.js";
import RideType from "../../models/RideType.js";
import { asyncHandler } from "../../middleware/errorhandler.js";
import { haversineKm, getSurge } from "../../services/user/fareService.js";

const Ride = Booking; // alias

/* =========================================================
   Helper Function (DECLARE ONLY ONCE)
========================================================= */
function normaliseStatus(s) {
  const map = {
    requested: "SCHEDULED",
    accepted: "SCHEDULED",
    in_progress: "ONGOING",
    completed: "COMPLETED",
    cancelled: "CANCELLED",
  };
  return map[s] || (s || "SCHEDULED").toUpperCase();
}

/* =========================================================
   ADMIN CONTROLLERS
========================================================= */

// GET /api/admin/rides
export const getRides = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "", status } = req.query;
    const skip = (page - 1) * limit;

    const query = {};

    if (status && status !== "All") {
      const statusMap = {
        SCHEDULED: "requested",
        ONGOING: "in_progress",
        COMPLETED: "completed",
        CANCELLED: "cancelled",
      };
      query.status = statusMap[status] || status.toLowerCase();
    }

    if (search) {
      query.$or = [
        { "pickupLocation.address": { $regex: search, $options: "i" } },
        { "dropoffLocation.address": { $regex: search, $options: "i" } },
      ];
    }

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate({
          path: "driver",
          select: "vehicle onlineStatus",
          populate: { path: "user", select: "name email" },
        })
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(+limit)
        .lean(),
      Booking.countDocuments(query),
    ]);

    const rides = bookings.map((b) => ({
      _id: b._id,
      pickup: b.pickupLocation?.address || "—",
      drop: b.dropoffLocation?.address || "—",
      farePerSeat: b.fare || 0,
      totalSeats: b.passengers || 1,
      availableSeats: 0,
      status: normaliseStatus(b.status),
      departureDate: b.scheduledTime || b.createdAt,
      createdAt: b.createdAt,
      driverId: b.driver
        ? { user: b.driver.user, vehicle: b.driver.vehicle }
        : null,
      customerId: b.customer || null,
      rideType: b.rideType || "car",
    }));

    res.json({
      success: true,
      data: { rides, total, page: +page, pages: Math.ceil(total / limit) },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/admin/rides/:id
export const getRideById = async (req, res) => {
  try {
    const b = await Booking.findById(req.params.id)
      .populate({
        path: "driver",
        populate: { path: "user", select: "name email" },
      })
      .populate("customer", "name email")
      .lean();

    if (!b)
      return res
        .status(404)
        .json({ success: false, message: "Ride not found" });

    res.json({
      success: true,
      data: {
        _id: b._id,
        pickup: b.pickupLocation?.address || "—",
        drop: b.dropoffLocation?.address || "—",
        farePerSeat: b.fare || 0,
        totalSeats: b.passengers || 1,
        availableSeats: 0,
        status: normaliseStatus(b.status),
        departureDate: b.scheduledTime || b.createdAt,
        createdAt: b.createdAt,
        driverId: b.driver
          ? { user: b.driver.user, vehicle: b.driver.vehicle }
          : null,
        rideType: b.rideType || "car",
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PATCH /api/admin/rides/:id/assign
export const assignDriver = async (req, res) => {
  try {
    const { driverId } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { driver: driverId, status: "accepted" },
      { new: true },
    ).populate({ path: "driver", populate: { path: "user", select: "name" } });

    res.json({
      success: true,
      data: {
        ...booking.toObject(),
        status: "ONGOING",
        driverId: booking.driver,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PATCH /api/admin/rides/:id/cancel
export const cancelRide = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "cancelled" },
      { new: true },
    );

    res.json({
      success: true,
      data: { ...booking.toObject(), status: "CANCELLED" },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/admin/rides/available-drivers
export const getAvailableDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find({ isApproved: true })
      .populate({ path: "user", select: "name isActive" })
      .lean();

    const active = drivers.filter((d) => d.user?.isActive !== false);

    res.json({ success: true, data: active });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

/* =========================================================
   CUSTOMER CONTROLLERS
========================================================= */

// POST /api/rides/book
export const bookRide = asyncHandler(async (req, res) => {
  const userId = req.user?.userId || req.user?.id || req.userId;
  const {
    pickup,
    drop,
    departureDate,
    rideType = "car",
    passengers = 1,
    notes,
  } = req.body;

  if (!pickup || !drop) {
    return res
      .status(400)
      .json({ success: false, message: "pickup and drop are required." });
  }

  const booking = await Booking.create({
    customer: userId,
    pickupLocation: { address: pickup },
    dropoffLocation: { address: drop },
    rideType,
    passengers: Number(passengers),
    scheduledTime: departureDate ? new Date(departureDate) : undefined,
    notes: notes || "",
    status: "requested",
    fare: 0,
  });

  res.status(201).json({ success: true, data: booking });
});

// GET /api/rides/my-bookings
export const getMyBookings = asyncHandler(async (req, res) => {
  const userId = req.user?.userId || req.user?.id || req.userId;

  const bookings = await Booking.find({ customer: userId })
    .sort({ createdAt: -1 })
    .limit(30)
    .populate({
      path: "driver",
      select: "vehicle",
      populate: { path: "user", select: "name" },
    })
    .lean();

  const data = bookings.map((b) => ({
    _id: b._id,
    pickup: b.pickupLocation?.address || "—",
    drop: b.dropoffLocation?.address || "—",
    farePerSeat: b.fare || 0,
    totalSeats: b.passengers || 1,
    availableSeats: 0,
    status: normaliseStatus(b.status),
    departureDate: b.scheduledTime || b.createdAt,
    createdAt: b.createdAt,
    driverId: b.driver
      ? { user: { name: b.driver.user?.name }, vehicle: b.driver.vehicle }
      : null,
  }));

  res.json({ success: true, data });
});

// ── Fare / vehicle helpers ───────────────────────────────────────────────────

// Hardcoded fallback rates — used when no RideType records exist in DB
const FALLBACK_RATES = [
  {
    rideType: "car",
    name: "Economy",
    icon: "🚗",
    description: "Affordable & quick",
    capacity: 4,
    baseFare: 3,
    perKmRate: 1.5,
    eta: "3 min",
  },
  {
    rideType: "sedan",
    name: "Sedan",
    icon: "🚙",
    description: "Comfortable sedan",
    capacity: 4,
    baseFare: 5,
    perKmRate: 2.0,
    eta: "5 min",
  },
  {
    rideType: "bike",
    name: "Bike",
    icon: "🏍️",
    description: "Quick & cheap",
    capacity: 1,
    baseFare: 2,
    perKmRate: 0.75,
    eta: "2 min",
  },
  {
    rideType: "premium",
    name: "Premium",
    icon: "🚘",
    description: "Luxury experience",
    capacity: 4,
    baseFare: 7,
    perKmRate: 3.0,
    eta: "7 min",
  },
];

// Maps RideType.category (DB) to Booking.rideType enum
const CATEGORY_TO_ENUM = {
  mini: "car",
  sedan: "sedan",
  suv: "premium",
  shared: "car",
};
const CATEGORY_ICON = { mini: "🚗", sedan: "🚙", suv: "🚘", shared: "🚌" };
const CATEGORY_ETA = {
  mini: "3 min",
  sedan: "5 min",
  suv: "7 min",
  shared: "8 min",
};

/**
 * Resolve rate list: try DB first, fallback to hardcoded.
 */
async function resolveRates() {
  try {
    const types = await RideType.find({ isActive: true }).lean();
    if (types.length) {
      return types.map((rt) => ({
        rideType: CATEGORY_TO_ENUM[rt.category] || "car",
        category: rt.category,
        name: rt.name,
        icon: CATEGORY_ICON[rt.category] || "🚗",
        description: rt.description || "",
        capacity: rt.capacity,
        baseFare: rt.baseFare,
        perKmRate: rt.perKmRate,
        perMinRate: rt.perMinRate || 0,
        eta: CATEGORY_ETA[rt.category] || "5 min",
        source: "db",
      }));
    }
  } catch {
    /* fall through */
  }
  return FALLBACK_RATES.map((r) => ({ ...r, source: "fallback" }));
}

// GET /api/rides/vehicle-types  — returns available vehicle types with admin rates
export const getVehicleTypes = asyncHandler(async (req, res) => {
  const rates = await resolveRates();
  res.json({ success: true, data: rates });
});

// POST /api/rides/estimate-fare
// Body: { pickupLat, pickupLng, dropoffLat, dropoffLng, rideType? }
export const estimateFare = asyncHandler(async (req, res) => {
  const { pickupLat, pickupLng, dropoffLat, dropoffLng, rideType } = req.body;

  if (!pickupLat || !pickupLng || !dropoffLat || !dropoffLng) {
    return res.status(400).json({
      success: false,
      message: "pickupLat, pickupLng, dropoffLat, dropoffLng are all required",
    });
  }

  const distanceKm = haversineKm(
    parseFloat(pickupLat),
    parseFloat(pickupLng),
    parseFloat(dropoffLat),
    parseFloat(dropoffLng),
  );
  const surge = getSurge();
  const durationMin = Math.ceil((distanceKm / 30) * 60);

  const rates = await resolveRates();

  const makeEstimate = (r) => {
    const distanceFare = Math.round(r.perKmRate * distanceKm);
    const totalFare = Math.round((r.baseFare + distanceFare) * surge);
    return {
      rideType: r.rideType,
      category: r.category || r.rideType,
      name: r.name,
      icon: r.icon,
      description: r.description,
      capacity: r.capacity,
      baseFare: r.baseFare,
      perKmRate: r.perKmRate,
      distanceFare,
      totalFare,
      surgeMultiplier: surge,
      isSurging: surge > 1,
      eta: r.eta,
      source: r.source || "fallback",
    };
  };

  let estimates;
  if (rideType) {
    const found = rates.find(
      (r) => r.rideType === rideType || r.category === rideType,
    );
    if (!found)
      return res
        .status(400)
        .json({ success: false, message: `Unknown ride type: ${rideType}` });
    estimates = [makeEstimate(found)];
  } else {
    estimates = rates.map(makeEstimate);
  }

  res.json({
    success: true,
    data: {
      distanceKm: Math.round(distanceKm * 10) / 10,
      durationMin,
      surgeMultiplier: surge,
      estimates,
    },
  });
});

export default {
  getRides,
  getRideById,
  assignDriver,
  cancelRide,
  getAvailableDrivers,
  bookRide,
  getMyBookings,
  estimateFare,
  getVehicleTypes,
};
