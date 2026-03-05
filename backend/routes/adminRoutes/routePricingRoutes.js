// routes/adminRoutes/routePricingRoutes.js
import express from "express";
import {
  getRoutePricing,
  createRoute,
  updateRoute,
  deleteRoute,
} from "../../controllers/admin/routePricingController.js";

const router = express.Router();

router.get("/", getRoutePricing); // GET /api/admin/route-pricing
router.post("/", createRoute); // POST /api/admin/route-pricing
router.put("/:id", updateRoute); // PUT /api/admin/route-pricing/:id
router.delete("/:id", deleteRoute); // DELETE /api/admin/route-pricing/:id

export default router;
