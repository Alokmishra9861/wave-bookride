import Driver from "../../models/Drivers.js";
import User from "../../models/User.js";

// GET /api/admin/drivers/stats
export const getDriverStats = async (req, res) => {
  try {
    const [total, approved, pending, online, earnings] = await Promise.all([
      Driver.countDocuments(),
      Driver.countDocuments({ isApproved: true }),
      Driver.countDocuments({ "backgroundCheck.status": "pending" }),
      Driver.countDocuments({
        onlineStatus: { $in: ["online", "on_ride"] },
        isApproved: true,
      }),
      Driver.aggregate([
        { $group: { _id: null, total: { $sum: "$totalEarnings" } } },
      ]),
    ]);
    res.json({
      success: true,
      data: {
        total,
        approved,
        pending,
        online,
        totalEarnings: earnings[0]?.total || 0,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/admin/drivers?page=1&limit=20&search=&verification=
export const getDrivers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "", verification } = req.query;
    const skip = (page - 1) * limit;

    // Match user names via populate so we need to search User first
    let userIds;
    if (search) {
      const users = await User.find({
        accountType: "driver",
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }).select("_id");
      userIds = users.map((u) => u._id);
    }

    const query = {};
    if (userIds) query.user = { $in: userIds };
    if (verification && verification !== "All") {
      if (verification === "Verified") query.isApproved = true;
      if (verification === "Pending")
        query["backgroundCheck.status"] = "pending";
      if (verification === "Rejected")
        query["backgroundCheck.status"] = "rejected";
    }

    const [drivers, total] = await Promise.all([
      Driver.find(query)
        .populate("user", "name email profileImage isActive")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(+limit)
        .lean(),
      Driver.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { drivers, total, page: +page, pages: Math.ceil(total / limit) },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/admin/drivers/:id
export const getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id)
      .populate("user", "name email profileImage isActive")
      .lean();
    if (!driver)
      return res
        .status(404)
        .json({ success: false, message: "Driver not found" });
    res.json({ success: true, data: driver });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PATCH /api/admin/drivers/:id/verification  { status: "approved"|"rejected" }
export const updateDriverVerification = async (req, res) => {
  try {
    const { status } = req.body; // "approved" | "rejected"
    const driver = await Driver.findById(req.params.id);
    if (!driver)
      return res
        .status(404)
        .json({ success: false, message: "Driver not found" });

    driver.backgroundCheck.status = status;
    driver.backgroundCheck.completed = status === "approved";
    driver.backgroundCheck.date = new Date();
    if (status === "approved") {
      driver.isApproved = true;
      driver.approvalDate = new Date();
    } else {
      driver.isApproved = false;
    }
    await driver.save({ validateBeforeSave: false });
    res.json({
      success: true,
      data: {
        isApproved: driver.isApproved,
        backgroundCheck: driver.backgroundCheck,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
