// middleware/authentication.js
// Alias — driverRoutes.js and others import from here
export {
  authenticateToken,
  protect,
  isAdmin,
  isDriver,
  isCustomer,
  authorizeRole,
  default,
} from "./auth.middleware.js";
