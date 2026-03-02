import express from "express";
import driverRoutes from "./driverRouter.js";

const router = express.Router();

// Mount driver routes
router.use("/", driverRoutes);

export default router;
