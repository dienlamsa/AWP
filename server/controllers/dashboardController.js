// controllers/dashboardController.js

const Book = require("../models/Book");
const User = require("../models/User");
const Order = require("../models/Order");
const Borrow = require("../models/Borrow");
// Chức năng: Lấy thống kê tổng quan cho admin
exports.getAdminDashboard = async (req, res) => {
  try {

    // Đếm tổng số sách
    const totalBooks = await Book.countDocuments();

    // Đếm tổng số người dùng
    const totalUsers = await User.countDocuments();

    // Đếm tổng số đơn mua sách
    const totalOrders = await Order.countDocuments();

    // Đếm tổng số lượt mượn sách
    const totalBorrows = await Borrow.countDocuments();

    // Trả dữ liệu về frontend
    res.json({
      stats: {
        totalBooks,
        totalUsers,
        totalOrders,
        totalBorrows
      }
    });

  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ message: "Lỗi dashboard" });
  }
};