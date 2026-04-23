// routes/dashboardRoutes.js

const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/auth");

// API: GET /api/dashboard
// Chỉ admin mới được truy cập
router.get(
  "/",
  protect,
  authorize(["admin"]),
  dashboardController.getAdminDashboard
);

module.exports = router;