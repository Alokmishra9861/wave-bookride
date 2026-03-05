// routes/adminRoutes/analyticsRoutes.js
import express from "express";
import { getAnalytics } from "../../controllers/admin/analyticsController.js";

const router = express.Router();

router.get("/", getAnalytics); // GET /api/admin/analytics?period=6m|1y|30d

export default router;
