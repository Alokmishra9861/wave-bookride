// middleware/role.middleware.js
// Single source of truth is auth.middleware.js — this just re-exports
export {
  isAdmin,
  isDriver,
  isCustomer,
  authorizeRole,
  protect,
} from "./auth.middleware.js";
