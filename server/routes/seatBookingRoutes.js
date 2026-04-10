const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  getAvailableSeats,
  createBooking,
  getUserBookings,
  getSeatBookings,
  cancelUserBooking,
  // Thêm các hàm admin
  getAllBookings,
  cancelBooking,
  checkinBooking,
} = require("../controllers/seatBookingController");

// ==================== USER ====================
router.get("/available-seats", getAvailableSeats);
router.get("/seat/:seatId/bookings", getSeatBookings);
router.post("/bookings", protect, createBooking);
router.get("/my-bookings", protect, getUserBookings);
router.delete("/bookings/:id", protect, cancelUserBooking);

// ==================== ADMIN ====================
router.post("/admin/bookings", protect, adminOnly, adminCreateBooking);
router.get("/admin/bookings", protect, getAllBookings);
router.delete("/admin/bookings/:id", protect, cancelBooking);
router.patch("/admin/bookings/:id/checkin", protect, checkinBooking);

module.exports = router;
