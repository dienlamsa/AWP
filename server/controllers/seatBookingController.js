const Seat = require("../models/Seat");
const SeatBooking = require("../models/SeatBooking");
// ==================== ADMIN ====================
// Lấy tất cả đặt chỗ
const getAllBookings = async (req, res) => {
  try {
    const bookings = await SeatBooking.find()
      .populate("user", "username email")
      .populate("seat", "seatNumber type pricePerHour")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};
// Admin đặt chỗ cho khách
const adminCreateBooking = async (req, res) => {
  try {
    const { userId, seatId, bookingDate, startTime, endTime } = req.body;

    const seat = await Seat.findById(seatId);
    if (!seat) return res.status(404).json({ message: "Ghế không tồn tại" });

    // Kiểm tra trùng lặp
    const start = new Date(bookingDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(bookingDate);
    end.setHours(23, 59, 59, 999);

    const conflict = await SeatBooking.findOne({
      seat: seatId,
      bookingDate: { $gte: start, $lte: end },
      status: "confirmed",
      $or: [{ startTime: { $lte: endTime }, endTime: { $gte: startTime } }],
    });

    if (conflict) {
      return res.status(400).json({ message: "Khung giờ này đã có người đặt" });
    }

    const duration =
      parseInt(endTime.split(":")[0]) - parseInt(startTime.split(":")[0]);
    const totalAmount = duration * seat.pricePerHour;

    const newBooking = await SeatBooking.create({
      user: userId,
      seat: seatId,
      bookingDate: new Date(bookingDate),
      startTime,
      endTime,
      duration,
      totalAmount,
      status: "confirmed",
    });

    res
      .status(201)
      .json({ success: true, message: "Đặt chỗ thành công", data: newBooking });
  } catch (error) {
    console.error("Admin create booking error:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Thêm vào module.exports
module.exports = {
  // ... các hàm khác
  adminCreateBooking,
};
// Hủy đặt chỗ (admin)
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await SeatBooking.findById(id);
    if (!booking) return res.status(404).json({ message: "Không tìm thấy" });
    booking.status = "cancelled";
    await booking.save();
    res.json({ success: true, message: "Hủy thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Check-in (admin)
const checkinBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await SeatBooking.findById(id);
    if (!booking) return res.status(404).json({ message: "Không tìm thấy" });
    if (booking.status !== "confirmed") {
      return res
        .status(400)
        .json({ message: "Chỉ check-in cho đặt chỗ đã xác nhận" });
    }
    booking.status = "completed";
    booking.checkinTime = new Date();
    await booking.save();
    res.json({ success: true, message: "Check-in thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ==================== LẤY DANH SÁCH GHẾ TRỐNG ====================
const getAvailableSeats = async (req, res) => {
  try {
    const { bookingDate, startTime, endTime } = req.query;

    if (!bookingDate || !startTime || !endTime) {
      return res.status(400).json({ message: "Thiếu ngày hoặc giờ" });
    }

    const allSeats = await Seat.find();
    console.log("All seats found:", allSeats.length);

    const start = new Date(bookingDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(bookingDate);
    end.setHours(23, 59, 59, 999);

    const bookings = await SeatBooking.find({
      bookingDate: { $gte: start, $lte: end },
      status: "confirmed",
    });
    console.log("Bookings found:", bookings.length);

    const bookedSeatIds = new Set();

    for (const b of bookings) {
      const bStart = b.startTime;
      const bEnd = b.endTime;
      const isOverlap = !(endTime <= bStart || startTime >= bEnd);
      if (isOverlap) {
        bookedSeatIds.add(b.seat.toString());
      }
    }

    const result = allSeats.map((seat) => ({
      ...seat.toObject(),
      isAvailable: !bookedSeatIds.has(seat._id.toString()),
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    console.error("Get available seats error:", error);
    res.status(500).json({ message: "Lỗi lấy ghế trống: " + error.message });
  }
};

// ==================== ĐẶT GHẾ ====================
const createBooking = async (req, res) => {
  try {
    const { seatId, bookingDate, startTime, endTime } = req.body;
    console.log("Create booking request:", {
      seatId,
      bookingDate,
      startTime,
      endTime,
    });
    console.log("User ID:", req.user?._id);

    // Kiểm tra Seat model
    if (!Seat) {
      console.error("Seat model is not defined!");
      return res.status(500).json({ message: "Lỗi cấu hình: Seat model" });
    }

    const seat = await Seat.findById(seatId);
    if (!seat) {
      return res.status(404).json({ message: "Ghế không tồn tại" });
    }
    console.log("Seat found:", seat.seatNumber);

    // Kiểm tra trùng lặp
    const start = new Date(bookingDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(bookingDate);
    end.setHours(23, 59, 59, 999);

    const conflict = await SeatBooking.findOne({
      seat: seatId,
      bookingDate: { $gte: start, $lte: end },
      status: "confirmed",
      $or: [{ startTime: { $lte: endTime }, endTime: { $gte: startTime } }],
    });

    if (conflict) {
      return res.status(400).json({ message: "Khung giờ này đã có người đặt" });
    }

    const duration =
      parseInt(endTime.split(":")[0]) - parseInt(startTime.split(":")[0]);
    const totalAmount = duration * seat.pricePerHour;

    const newBooking = await SeatBooking.create({
      user: req.user._id,
      seat: seatId,
      bookingDate: new Date(bookingDate),
      startTime,
      endTime,
      duration,
      totalAmount,
      status: "confirmed",
    });

    console.log("Booking created:", newBooking._id);
    res
      .status(201)
      .json({ success: true, message: "Đặt chỗ thành công", data: newBooking });
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
};

// ==================== LẤY ĐẶT CHỖ CỦA TÔI ====================
const getUserBookings = async (req, res) => {
  try {
    const bookings = await SeatBooking.find({ user: req.user._id })
      .populate("seat", "seatNumber type pricePerHour")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({ message: "Lỗi lấy đặt chỗ" });
  }
};

// Lấy thông tin đặt chỗ của một ghế (không cần ngày)
const cancelUserBooking = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Cancelling booking:", id);

    const booking = await SeatBooking.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({ message: "Không tìm thấy đặt chỗ" });
    }

    // Nếu đã hủy rồi, vẫn trả về thành công (không báo lỗi)
    if (booking.status === "cancelled") {
      return res.json({
        success: true,
        message: "Đặt chỗ đã được hủy trước đó",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    console.log("Booking cancelled:", booking._id);
    res.json({ success: true, message: "Hủy đặt chỗ thành công" });
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ message: "Lỗi server khi hủy đặt chỗ" });
  }
};
const getSeatBookings = async (req, res) => {
  try {
    const { seatId } = req.params;
    const { bookingDate, startTime, endTime } = req.query;

    console.log(
      "Get seat bookings for seat:",
      seatId,
      "date:",
      bookingDate,
      "time:",
      startTime,
      "-",
      endTime,
    );

    let query = { seat: seatId, status: "confirmed" };

    // Nếu có ngày và giờ, tìm booking trùng với thời gian đã chọn
    if (bookingDate && startTime && endTime) {
      const start = new Date(bookingDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(bookingDate);
      end.setHours(23, 59, 59, 999);

      query.bookingDate = { $gte: start, $lte: end };
      query.startTime = startTime;
      query.endTime = endTime;
    }

    const booking = await SeatBooking.findOne(query)
      .populate("user", "username email")
      .sort({ createdAt: -1 });

    console.log("Found booking:", booking);
    res.json({ success: true, data: booking || null });
  } catch (error) {
    console.error("Get seat bookings error:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};
module.exports = {
  getAvailableSeats,
  createBooking,
  getUserBookings,
  getSeatBookings, // ← THÊM DÒNG NÀY
  cancelUserBooking, // ← PHẢI CÓ
  getAllBookings, // Thêm
  cancelBooking, // Thêm
  checkinBooking, // Thêm
};
