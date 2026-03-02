import express from "express";
import * as driverController from "../../controllers/driver/driverController.js";

const router = express.Router();

router.post("/register", driverController.registerDriver);
router.post("/login", driverController.loginDriver);

export default router;
