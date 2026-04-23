const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");

// ================= USER ORDERS =================
// User tạo order
router.post("/", protect, orderController.createOrder);
// User xem order của mình
router.get("/my", protect, orderController.getMyOrders);
// User tự confirm chuyển khoản
router.put("/:id/user-confirm-payment", protect, orderController.userConfirmPayment);

// ================= ADMIN ORDERS =================
// Admin xem tất cả order
router.get("/", protect, authorize(["admin"]), orderController.getAllOrders);

// Admin cập nhật trạng thái order
router.put("/:id/status", protect, authorize(["admin"]), orderController.updateStatus);

// Admin xác nhận đã nhận tiền (thay đổi paymentStatus → paid)
router.put("/:id/confirm-payment", protect, authorize(["admin"]), orderController.confirmPayment);

// Chung
// Xem chi tiết order
router.get("/:id", protect, orderController.getOrderById);


module.exports = router;