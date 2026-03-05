// src/utils/api.js
// Geocoding helpers using OpenStreetMap Nominatim (free, no API key required)

/**
 * Search for locations using Nominatim.
 * Returns an array of { address, shortName, city, coordinates: { lat, lng } }
 */
export async function searchLocations(query) {
  // countrycodes=us restricts results to the United States only
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=6&addressdetails=1&countrycodes=us`;
  const res = await fetch(url, {
    headers: {
      "Accept-Language": "en",
      // Nominatim requires a descriptive User-Agent
      "User-Agent": "WaveBookRide/1.0",
    },
  });

  if (!res.ok) throw new Error("Nominatim request failed");

  const data = await res.json();

  return data.map((item) => ({
    address: item.display_name,
    shortName:
      item.name || item.address?.road || item.display_name.split(",")[0].trim(),
    city:
      item.address?.city ||
      item.address?.town ||
      item.address?.village ||
      item.address?.state ||
      "",
    coordinates: {
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    },
  }));
}

/**
 * Reverse geocode a lat/lng to an address string.
 */
export async function reverseGeocode(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
  const res = await fetch(url, {
    headers: { "Accept-Language": "en", "User-Agent": "WaveBookRide/1.0" },
  });
  if (!res.ok) throw new Error("Reverse geocode failed");
  const data = await res.json();
  return data.display_name || "";
}
