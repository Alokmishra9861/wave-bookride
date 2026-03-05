// controllers/admin/driverMgmtController.js
import Driver from "../../models/Drivers.js";

// ─── GET /api/admin/drivers/stats ────────────────────────────────────────────
export const getDriverStats = async (req, res) => {
  try {
    const [total, approved, pending, online] = await Promise.all([
      Driver.countDocuments(),
      Driver.countDocuments({ isApproved: true }),
      Driver.countDocuments({ isApproved: false }),
      Driver.countDocuments({
        onlineStatus: { $in: ["online", "on_ride"] },
        isApproved: true,
      }),
    ]);

    res.json({ success: true, data: { total, approved, pending, online } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── GET /api/admin/drivers ───────────────────────────────────────────────────
// Query: page, limit, search, verification (All | Verified | Pending)
export const getDrivers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      search = "",
      verification = "All",
    } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter = {};

    if (verification === "Verified") filter.isApproved = true;
    if (verification === "Pending") filter.isApproved = false;

    // search on joined user name/email after populate — use aggregation
    let pipeline = [
      { $match: filter },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmpty: true } },
    ];

    if (search.trim()) {
      pipeline.push({
        $match: {
          $or: [
            { "user.name": { $regex: search, $options: "i" } },
            { "user.email": { $regex: search, $options: "i" } },
            { "vehicle.licensePlate": { $regex: search, $options: "i" } },
          ],
        },
      });
    }

    const countPipeline = [...pipeline, { $count: "total" }];

    pipeline.push(
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: Number(limit) },
    );

    const [drivers, countResult] = await Promise.all([
      Driver.aggregate(pipeline),
      Driver.aggregate(countPipeline),
    ]);

    const total = countResult[0]?.total || 0;

    res.json({
      success: true,
      data: {
        drivers,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── GET /api/admin/drivers/:id ───────────────────────────────────────────────
export const getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id)
      .populate("user", "-password")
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

// ─── PATCH /api/admin/drivers/:id/verification ───────────────────────────────
// Body: { status: "approved" | "rejected" }
export const updateDriverVerification = async (req, res) => {
  try {
    const { status } = req.body;
    const driver = await Driver.findById(req.params.id);

    if (!driver)
      return res
        .status(404)
        .json({ success: false, message: "Driver not found" });

    if (status === "approved") {
      driver.isApproved = true;
      driver.backgroundCheck = {
        completed: true,
        date: new Date(),
      };
    } else if (status === "rejected") {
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
