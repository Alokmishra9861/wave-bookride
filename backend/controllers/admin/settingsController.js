// controllers/admin/settingsController.js
import User from "../../models/User.js";

// GET /api/admin/settings
export const getSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user.id || req.user.userId).select(
      "-password",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "Admin not found" });
    res.json({
      success: true,
      data: { user, preferences: user.preferences || {} },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PATCH /api/admin/settings  { name, email, phone, preferences }
export const updateSettings = async (req, res) => {
  try {
    const { name, email, phone, preferences } = req.body;
    const user = await User.findById(req.user.id || req.user.userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "Admin not found" });
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (preferences)
      user.preferences = { ...(user.preferences || {}), ...preferences };
    await user.save({ validateBeforeSave: false });
    const updated = await User.findById(user._id).select("-password");
    res.json({ success: true, data: updated });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/admin/settings/change-password  { currentPassword, newPassword }
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res
        .status(400)
        .json({ success: false, message: "Both passwords are required" });

    const user = await User.findById(req.user.id || req.user.userId);
    const ok = await user.comparePassword(currentPassword);
    if (!ok)
      return res
        .status(401)
        .json({ success: false, message: "Current password is incorrect" });

    user.password = newPassword; // model pre-save hook should hash it
    await user.save();
    res.json({ success: true, message: "Password changed successfully" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
