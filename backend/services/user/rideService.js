import Ride from "../../models/Ride.js";

export async function searchRides({ pickup, drop, date, seats }) {
  return await Ride.find({
    pickup,
    drop,
    departureDate: date,
    availableSeats: { $gte: seats },
    status: "SCHEDULED",
  }).populate("driverId", "name rating");
}

export default { searchRides };
