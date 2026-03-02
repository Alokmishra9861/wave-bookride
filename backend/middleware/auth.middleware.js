import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

/**
 * Core token verifier
 * Handles JWTs signed with { userId } OR { id } — both exist in this codebase
 * Reads user role from `accountType` OR `role` field — both exist in User docs
 */
export const authenticateToken = async (req, res, next) => {
  try {
    // 1. Try httpOnly cookie first (set on login — port-independent)
    // 2. Fall back to Authorization: Bearer <token> header (API clients / mobile)
    const authHeader = req.headers["authorization"];
    const token =
      req.cookies?.token ||
      (authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
      if (err) {
        return res.status(401).json({
          success: false,
          message:
            err.name === "TokenExpiredError"
              ? "Token has expired"
              : "Invalid token",
        });
      }

      try {
        // Support both { userId } and { id } in JWT payload
        const userId = decoded.userId || decoded.id;

        if (!userId) {
          return res.status(401).json({
            success: false,
            message: "Invalid token payload",
          });
        }

        const user = await User.findById(userId).select("-password");

        if (!user) {
          return res.status(404).json({
            success: false,
            message: "User not found",
          });
        }

        if (!user.isActive) {
          return res.status(403).json({
            success: false,
            message: "User account is inactive",
          });
        }

        // Normalize role — check accountType first, then role field, then JWT claim
        const accountType =
          user.accountType ||
          user.role ||
          decoded.accountType ||
          decoded.role ||
          "customer";

        req.user = user;
        req.userId = userId;
        req.accountType = accountType;

        next();
      } catch (error) {
        console.error("Auth DB error:", error.message);
        return res.status(500).json({
          success: false,
          message: "Server error while authenticating",
        });
      }
    });
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Authentication error",
    });
  }
};

// Alias — routes using `import { protect }` work without changes
export const protect = authenticateToken;

/**
 * Usage: router.get("/route", protect, authorizeRole("admin", "driver"))
 */
export const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.accountType) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }
    if (!roles.includes(req.accountType)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${roles.join(", ")}`,
      });
    }
    next();
  };
};

export const isAdmin = (req, res, next) => {
  if (req.accountType !== "admin") {
    return res
      .status(403)
      .json({ success: false, message: "Admin access required" });
  }
  next();
};

export const isDriver = (req, res, next) => {
  if (req.accountType !== "driver") {
    return res
      .status(403)
      .json({ success: false, message: "Driver access required" });
  }
  next();
};

export const isCustomer = (req, res, next) => {
  if (req.accountType !== "customer") {
    return res
      .status(403)
      .json({ success: false, message: "Customer access required" });
  }
  next();
};

export default authenticateToken;
