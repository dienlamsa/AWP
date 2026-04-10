const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");

// ================= USER ORDERS =================
// User tạo order
router.post("/", protect, orderController.createOrder);
// User xem order của mình
router.get("/my", protect, orderController.getMyOrders);

// ================= ADMIN ORDERS =================
// Admin xem tất cả order
router.get("/", protect, authorize(["admin"]), orderController.getAllOrders);

// Admin xem chi tiết order
router.get("/:id", protect, authorize(["admin"]), orderController.getOrderById);

// Admin cập nhật trạng thái order
router.put("/:id/status", protect, authorize(["admin"]), orderController.updateStatus);

module.exports = router;