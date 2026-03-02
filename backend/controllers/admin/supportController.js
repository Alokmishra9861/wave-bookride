// controllers/admin/supportController.js
let tickets = [];
let idCounter = 1;

const seed = () => {
  if (tickets.length) return;
  const now = new Date();
  tickets = [
    {
      _id: String(idCounter++),
      ticketId: "TKT-001",
      user: "John Doe",
      userType: "Passenger",
      subject: "Driver did not arrive",
      category: "Ride Issue",
      priority: "High",
      status: "Open",
      description: "I waited 15 min but the driver never showed.",
      createdAt: new Date(now - 3600000 * 2),
    },
    {
      _id: String(idCounter++),
      ticketId: "TKT-002",
      user: "James Bond",
      userType: "Driver",
      subject: "Payout missing for last week",
      category: "Payment",
      priority: "Critical",
      status: "In Progress",
      description: "My weekly payout of $500 is missing from my bank.",
      createdAt: new Date(now - 3600000 * 5),
    },
    {
      _id: String(idCounter++),
      ticketId: "TKT-003",
      user: "Alice Johnson",
      userType: "Passenger",
      subject: "Charged twice for same ride",
      category: "Payment",
      priority: "High",
      status: "Open",
      description: "Two charges of $15 on my credit card.",
      createdAt: new Date(now - 3600000 * 10),
    },
    {
      _id: String(idCounter++),
      ticketId: "TKT-004",
      user: "Dom Toretto",
      userType: "Driver",
      subject: "App crashes on navigation",
      category: "Technical",
      priority: "Medium",
      status: "Resolved",
      description: "Map freezes when I start a ride.",
      createdAt: new Date(now - 86400000),
    },
    {
      _id: String(idCounter++),
      ticketId: "TKT-005",
      user: "Sarah Connor",
      userType: "Passenger",
      subject: "Lost item in car",
      category: "Lost & Found",
      priority: "Low",
      status: "Open",
      description: "Left my sunglasses in the backseat.",
      createdAt: new Date(now - 86400000 * 2),
    },
  ];
};

export const getTickets = async (req, res) => {
  seed();
  const { search = "", status } = req.query;
  let data = [...tickets];
  if (search)
    data = data.filter(
      (t) =>
        t.user.toLowerCase().includes(search.toLowerCase()) ||
        t.subject.toLowerCase().includes(search.toLowerCase()) ||
        t.ticketId.toLowerCase().includes(search.toLowerCase()),
    );
  if (status && status !== "All")
    data = data.filter((t) => t.status === status);
  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "Open").length,
    inProgress: tickets.filter((t) => t.status === "In Progress").length,
    resolved: tickets.filter((t) => t.status === "Resolved").length,
  };
  res.json({ success: true, data, stats });
};

export const getTicketById = async (req, res) => {
  seed();
  const t = tickets.find((t) => t._id === req.params.id);
  if (!t)
    return res
      .status(404)
      .json({ success: false, message: "Ticket not found" });
  res.json({ success: true, data: t });
};

export const updateTicketStatus = async (req, res) => {
  seed();
  const idx = tickets.findIndex((t) => t._id === req.params.id);
  if (idx === -1)
    return res
      .status(404)
      .json({ success: false, message: "Ticket not found" });
  tickets[idx] = { ...tickets[idx], status: req.body.status };
  res.json({ success: true, data: tickets[idx] });
};
