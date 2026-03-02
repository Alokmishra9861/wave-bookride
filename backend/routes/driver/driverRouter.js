// routes/driver/driverRouter.js
import express from "express";
import upload from "../../middleware/multer.js";
import * as driverController from "../../controllers/driver/driverController.js";
import { protect } from "../../middleware/auth.middleware.js";
import { isDriver } from "../../middleware/role.middleware.js";

const router = express.Router();

// Public routes
router.post(
  "/register",
  upload.fields([
    { name: "aadhaarImage" },
    { name: "panImage" },
    { name: "passportPhoto" },
    { name: "companyCertificate" },
  ]),
  driverController.registerDriver,
);

router.post("/login", driverController.loginDriver);

export default router;
