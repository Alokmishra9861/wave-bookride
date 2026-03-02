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
