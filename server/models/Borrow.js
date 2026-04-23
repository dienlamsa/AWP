const mongoose = require("mongoose");

const borrowSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Book",
    required: true
  },

  quantity: {
    type: Number,
    default: 1,
    min: 1
  },

  borrowDate: {
    type: Date,
    default: Date.now
  },

  dueDate: {
    type: Date,
    required: true
  },

  returnDate: {
    type: Date
  },

  status: {
    type: String,
    enum: ["borrowed", "returned", "overdue", "cancelled", "reserved"],
    default: "borrowed"
  },
  renewed: {
    type: Boolean,
    default: false
  },

  guestName: String,
  guestPhone: String,
  guestIdCard: String,
  reservationDate: Date,
  pickupSession: {
    type: String,
    enum: ["morning", "afternoon"]
  },
  pickupDeadline: Date,

}, { timestamps: true });

module.exports = mongoose.model("Borrow", borrowSchema);