import Booking from "../../models/Booking.js";
import Driver from "../../models/Driver.js";

/**
 * Create a cab booking
 */
export async function createBooking(customerId, data) {
  try {
    const {
      pickupLocation,
      dropoffLocation,
      rideType,
      passengers,
      distance, // in km
      duration, // in minutes
      paymentMethod,
      scheduledTime,
    } = data;

    // 1️⃣ Find nearby available driver
    const nearbyDrivers = await Driver.getNearbyDrivers(
      pickupLocation.latitude,
      pickupLocation.longitude,
      10, // 10 miles radius
    );

    if (!nearbyDrivers.length) {
      throw new Error("No drivers available nearby");
    }

    const assignedDriver = nearbyDrivers[0];

    // 2️⃣ Base pricing logic (you can move this to config)
    const pricingTable = {
      car: { baseFare: 50, perMile: 15, perMin: 2 },
      sedan: { baseFare: 80, perMile: 20, perMin: 3 },
      bike: { baseFare: 30, perMile: 10, perMin: 1 },
      premium: { baseFare: 120, perMile: 30, perMin: 5 },
    };

    const baseRates = pricingTable[rideType];

    if (!baseRates) {
      throw new Error("Invalid ride type");
    }

    // 3️⃣ Create booking
    const booking = new Booking({
      customer: customerId,
      pickupLocation,
      dropoffLocation,
      rideType,
      passengers,
      distance,
      duration,
      estimatedDistance: distance,
      estimatedDuration: duration,
      paymentMethod,
      scheduledTime: scheduledTime || null,
      driver: assignedDriver._id,
      driverDetails: {
        name: assignedDriver.user?.name || "Driver",
        phone: assignedDriver.user?.phone || "",
        rating: assignedDriver.averageRating,
        vehicle: `${assignedDriver.vehicle.make} ${assignedDriver.vehicle.model}`,
        licensePlate: assignedDriver.vehicle.licensePlate,
      },
      status: "requested",
    });

    // 4️⃣ Calculate Fare (using your model method)
    booking.calculateFare(baseRates);

    await booking.save();

    return booking;
  } catch (error) {
    throw error;
  }
}
