import jwt from "jsonwebtoken";
import User from "../../models/User.js";
import { asyncHandler } from "../../middleware/errorhandler.js";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const JWT_EXPIRE = process.env.JWT_EXPIRE || "7d";
const REFRESH_TOKEN_EXPIRE = process.env.REFRESH_TOKEN_EXPIRE || "30d";

const generateToken = (user) =>
  jwt.sign({ userId: user._id, accountType: user.accountType }, JWT_SECRET, {
    expiresIn: JWT_EXPIRE,
  });

const generateRefreshToken = (userId) =>
  jwt.sign({ userId }, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRE });

const getUserRole = (user) => user.accountType || user.role || "customer";

export const authController = {
  /**
   * POST /api/auth/register
   * Only customer and driver allowed
   */
  register: asyncHandler(async (req, res) => {
    const { name, email, password, accountType } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // Admin cannot register
    const validAccountTypes = ["customer", "driver"];
    const userAccountType = accountType || "customer";

    if (!validAccountTypes.includes(userAccountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type. Must be customer or driver",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const user = new User({
      name,
      email,
      password,
      accountType: userAccountType,
    });

    await user.save();

    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          accountType: getUserRole(user),
        },
        token,
        refreshToken,
      },
    });
  }),

  /**
   * POST /api/auth/login
   */
  login: asyncHandler(async (req, res) => {
    const { email, password, accountType } = req.body;

    if (!email || !password || !accountType) {
      return res.status(400).json({
        success: false,
        message: "Email, password and role are required",
      });
    }

    const validAccountTypes = ["customer", "driver", "admin"];
    if (!validAccountTypes.includes(accountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const userRole = getUserRole(user);

    if (userRole !== accountType) {
      return res.status(403).json({
        success: false,
        message: `This account is registered as ${userRole}. Please select correct role.`,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          accountType: userRole,
        },
        token,
        refreshToken,
      },
    });
  }),

  /**
   * POST /api/auth/logout
   */
  logout: asyncHandler(async (req, res) => {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    res.json({ success: true, message: "Logout successful" });
  }),

  /**
   * GET /api/auth/me
   */
  getCurrentUser: asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          accountType: getUserRole(user),
          isActive: user.isActive,
        },
      },
    });
  }),
};

export default authController;
