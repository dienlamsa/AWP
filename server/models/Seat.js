// models/Seat.js
const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema(
  {
    seatNumber: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ["regular", "premium", "vip"],
      default: "regular",
    },
    pricePerHour: { type: Number, default: 10000 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Seat", seatSchema);
