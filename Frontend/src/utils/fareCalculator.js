const FARE_CONFIG = {
  economy: {
    baseFare: 3,
    perKmRate: 1.5,
    perMinRate: 0.25,
    minFare: 5,
  },
  premium: {
    baseFare: 5,
    perKmRate: 2.5,
    perMinRate: 0.35,
    minFare: 8,
  },
  xl: {
    baseFare: 7,
    perKmRate: 3.5,
    perMinRate: 0.45,
    minFare: 10,
  },
};

const SURGE_MULTIPLIERS = {
  LOW: 1.0,
  NORMAL: 1.2,
  HIGH: 1.5,
  VERY_HIGH: 2.0,
};

const getPeakHourMultiplier = (hour) => {
  if ((hour >= 7 && hour < 10) || (hour >= 17 && hour < 20)) {
    return 1.5;
  }
  if (hour >= 23 || hour < 5) {
    return 1.3;
  }
  return 1.0;
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const estimateDuration = (distance) => {
  const avgSpeed = 30;
  return Math.ceil((distance / avgSpeed) * 60) + Math.random() * 10;
};

export const calculateRideFare = (
  pickupCoords,
  dropoffCoords,
  rideType = "economy",
  surgeLevel = "NORMAL",
) => {
  if (
    !pickupCoords ||
    !dropoffCoords ||
    !pickupCoords.lat ||
    !pickupCoords.lng ||
    !dropoffCoords.lat ||
    !dropoffCoords.lng
  ) {
    throw new Error("Invalid coordinates provided");
  }

  if (!FARE_CONFIG[rideType]) {
    throw new Error(`Invalid ride type: ${rideType}`);
  }

  const distance = calculateDistance(
    pickupCoords.lat,
    pickupCoords.lng,
    dropoffCoords.lat,
    dropoffCoords.lng,
  );

  const duration = estimateDuration(distance);
  const config = FARE_CONFIG[rideType];

  const baseFare = config.baseFare;
  const distanceFare = distance * config.perKmRate;
  const timeFare = (duration / 60) * config.perMinRate;

  let subtotal = baseFare + distanceFare + timeFare;
  subtotal = Math.max(subtotal, config.minFare);

  const surgeFactor = SURGE_MULTIPLIERS[surgeLevel] || 1.0;
  const peakMultiplier = getPeakHourMultiplier(new Date().getHours());
  const totalMultiplier = surgeFactor * peakMultiplier;

  const totalFare = subtotal * totalMultiplier;

  return {
    baseFare: Math.round(baseFare * 100) / 100,
    distanceFare: Math.round(distanceFare * 100) / 100,
    timeFare: Math.round(timeFare * 100) / 100,
    subtotal: Math.round(subtotal * 100) / 100,
    surgeMultiplier: totalMultiplier,
    totalFare: Math.round(totalFare * 100) / 100,
    distance: Math.round(distance * 100) / 100,
    duration: Math.round(duration),
  };
};

export const formatCurrency = (amount) => {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
};

export const formatDuration = (minutes) => {
  if (minutes < 60) {
    return `${Math.round(minutes)} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${Math.round(mins)}m`;
};

export const formatDistance = (km) => {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${(Math.round(km * 10) / 10).toFixed(1)} km`;
};
