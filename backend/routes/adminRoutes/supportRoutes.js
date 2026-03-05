// routes/adminRoutes/supportRoutes.js
import express from "express";
import {
  getTickets,
  getTicketById,
  updateTicketStatus,
} from "../../controllers/admin/supportController.js";

const router = express.Router();

router.get("/", getTickets); // GET /api/admin/support
router.get("/:id", getTicketById); // GET /api/admin/support/:id
router.patch("/:id/status", updateTicketStatus); // PATCH /api/admin/support/:id/status

export default router;
