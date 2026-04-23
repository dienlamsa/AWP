const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  book: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Book", 
    required: true },
  quantity: { 
    type: Number, 
    required: true },
  price: { 
    type: Number, 
    required: true },
});
const orderSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  items: [orderItemSchema],
  totalAmount: { 
    type: Number, 
    required: true 
  },
  status: {
    type: String,
    enum: ["ready", "pickedup", "shipping", "delivered", "cancelled", "expired"],
    default: "ready",
  },
  statusHistory: [
    {
      status: String,
      updatedAt: { type: Date, default: Date.now },
      updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
    }
  ],
  deliveryMethod: {
  type: String,
    enum: ["pickup", "delivery"],
    default: "pickup"
  },
  deliveryAddress: {
    type: String
  },
  receiverName: String,
  receiverPhone: String,
  deliveryDate: {
    type: Date
  },

  deliveryTimeSlot: {
    type: String,
    enum: ["morning", "afternoon", "evening"]
  }, 
  pickupDate: Date,
  pickupSession: {
    type: String,
    enum: ["morning", "afternoon"]
  },

  // PAYMENT
  paymentMethod: {
    type: String,
    enum: ["cod", "bank_transfer"],
    default: "cod"
  },
  paymentStatus: {
    type: String,
    enum: ["unpaid", "paid", "refunded"],
    default: "unpaid"
  },
  paymentConfirmedAt: Date,
  paymentConfirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  paymentNote: String,

  // SHIPPING FEE
  shippingFee: {
    type: Number,
    default: 0
  },
  shippingDistrict: String,
  shippingZone: {
    type: String,
    enum: ["inner", "outer"],  // nội thành / ngoại thành
  },
}, { timestamps: true });

orderSchema.pre("validate", async function () {
  if (this.deliveryMethod === "pickup") {
    if (!this.pickupDate || !this.pickupSession) {
      throw new Error("Pickup info required");
    }
  }

  if (this.deliveryMethod === "delivery") {
    if (
      !this.deliveryAddress ||
      !this.shippingDistrict ||
      !this.receiverName ||
      !this.receiverPhone
    ) {
      throw new Error("Delivery info required");
    }
  }
});

module.exports = mongoose.model("Order", orderSchema);