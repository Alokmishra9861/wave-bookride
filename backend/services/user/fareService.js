// src/services/fare.service.js
import RideType from "../../models/RideType.js";
import { SURGE_WINDOWS } from "../../config/constants.js";

// Haversine formula — straight-line km between two coords
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
const toRad = (d) => (d * Math.PI) / 180;

export function getSurge() {
  const h = new Date().getHours();
  const window = SURGE_WINDOWS.find((w) => h >= w.start && h < w.end);
  return window ? window.multiplier : 1.0;
}

const ETA = { mini: "3 min", sedan: "5 min", suv: "7 min", shared: "8 min" };

export async function estimateAllFares(distanceKm) {
  const types = await RideType.find({ isActive: true });
  const surge = getSurge();
  return types.map((rt) => ({
    rideTypeId: rt._id,
    category: rt.category,
    name: rt.name,
    description: rt.description,
    capacity: rt.capacity,
    fare: Math.round((rt.baseFare + rt.perKmRate * distanceKm) * surge),
    surgeMultiplier: surge,
    isSurging: surge > 1,
    eta: ETA[rt.category] || "5 min",
  }));
}

export function calcFare(rideType, distanceKm, surge = 1.0) {
  return Math.round(
    (rideType.baseFare + rideType.perKmRate * distanceKm) * surge,
  );
}
