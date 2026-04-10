const mongoose = require("mongoose");

const seatBookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    seat: { type: mongoose.Schema.Types.ObjectId, ref: "Seat", required: true },
    bookingDate: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    duration: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    status: { type: String, default: "confirmed" },
  },
  { timestamps: true },
);

// KHÔNG có unique index nào ở đây

module.exports = mongoose.model("SeatBooking", seatBookingSchema);
