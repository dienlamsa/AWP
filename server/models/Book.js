const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true
  },

  author: String,

  category: {
  type: String,
  enum: [
    "Kinh tế",
    "Tâm lý",
    "Lịch sử",
    "Văn học",
    "Toán học",
    "Công nghệ",
    "Trinh thám",
    "Kinh dị",
    "Ngôn tình",
    "Khoa học",
    "Thiếu nhi",
    "Kỹ năng sống",
    "Khác"
   ]
  },

  price: Number,

  quantity: {
    type: Number,
    default: 0,
    min: 0
  },

  availableQuantity: {
    type: Number,
    default: 0,
    min: 0
  },

  borrowedQuantity: {
    type: Number,
    default: 0,
    min: 0
  },

  soldQuantity: {
    type: Number,
    default: 0,
    min: 0
  },

  coverImage: String,

  description: String,

  isHot: {
    type: Boolean,
    default: false
  },

  status: {
    type: Boolean,
    default: true
  },
  isForSale: {
    type: Boolean,
    default: true
  },
  isForBorrow: {
    type: Boolean,
    default: true
  },

}, { timestamps: true });

module.exports = mongoose.model("Book", bookSchema);