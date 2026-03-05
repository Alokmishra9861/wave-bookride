// routes/adminRoutes/paymentMgmtRoutes.js
import express from "express";
import {
  getPaymentStats,
  getTransactions,
} from "../../controllers/admin/paymentController.js";

const router = express.Router();

router.get("/stats", getPaymentStats); // GET /api/admin/payments/stats
router.get("/transactions", getTransactions); // GET /api/admin/payments/transactions

export default router;
