// controllers/admin/routePricingController.js
// Uses a lightweight in-memory store.
// If you have a RoutePricing Mongoose model, swap the array with DB calls.

let routes = [
  {
    _id: "1",
    name: "Downtown Loop",
    start: "Central Station",
    end: "City Mall",
    baseFare: 5.0,
    pricePerKm: 1.2,
    surge: 1.0,
    status: "Active",
  },
  {
    _id: "2",
    name: "Airport Express",
    start: "City Center",
    end: "Intl Airport",
    baseFare: 15.0,
    pricePerKm: 2.5,
    surge: 1.5,
    status: "High Demand",
  },
  {
    _id: "3",
    name: "Suburb Connector",
    start: "North Hills",
    end: "Downtown",
    baseFare: 8.0,
    pricePerKm: 1.5,
    surge: 1.1,
    status: "Active",
  },
];

export const getRoutePricing = async (req, res) => {
  const { search = "" } = req.query;
  const filtered = search
    ? routes.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.start.toLowerCase().includes(search.toLowerCase()) ||
          r.end.toLowerCase().includes(search.toLowerCase()),
      )
    : routes;
  res.json({ success: true, data: filtered });
};

export const createRoute = async (req, res) => {
  const route = { ...req.body, _id: Date.now().toString() };
  routes.push(route);
  res.status(201).json({ success: true, data: route });
};

export const updateRoute = async (req, res) => {
  routes = routes.map((r) =>
    r._id === req.params.id ? { ...r, ...req.body } : r,
  );
  const updated = routes.find((r) => r._id === req.params.id);
  if (!updated)
    return res.status(404).json({ success: false, message: "Route not found" });
  res.json({ success: true, data: updated });
};

export const deleteRoute = async (req, res) => {
  const before = routes.length;
  routes = routes.filter((r) => r._id !== req.params.id);
  if (routes.length === before)
    return res.status(404).json({ success: false, message: "Route not found" });
  res.json({ success: true });
};

/**
 * Public pricing rates — used by the customer booking UI.
 * Returns a simplified rate config derived from active routes.
 * GET /api/pricing/rates  (no auth required)
 */
export const getPublicPricing = async (req, res) => {
  const active = routes.filter(
    (r) => r.status === "Active" || r.status === "High Demand",
  );

  const count = active.length || 1;
  const avgBaseFare =
    Math.round(
      (active.reduce((s, r) => s + (r.baseFare || 0), 0) / count) * 100,
    ) / 100;
  const avgPricePerKm =
    Math.round(
      (active.reduce((s, r) => s + (r.pricePerKm || 0), 0) / count) * 100,
    ) / 100;
  const maxSurge = Math.max(...active.map((r) => r.surge || 1), 1);

  // Per-vehicle multipliers applied on top of the base rate
  const vehicleTypes = [
    {
      id: "car",
      name: "Car",
      icon: "🚗",
      description: "Standard 4-seater",
      capacity: 4,
      multiplier: 1.0,
    },
    {
      id: "sedan",
      name: "Sedan",
      icon: "🚙",
      description: "Comfortable sedan",
      capacity: 4,
      multiplier: 1.3,
    },
    {
      id: "bike",
      name: "Bike",
      icon: "🏍️",
      description: "Fast & affordable",
      capacity: 1,
      multiplier: 0.55,
    },
  ];

  res.json({
    success: true,
    data: {
      baseFare: avgBaseFare,
      pricePerKm: avgPricePerKm,
      surge: maxSurge,
      vehicleTypes,
    },
  });
};
