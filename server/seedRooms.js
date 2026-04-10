const mongoose = require("mongoose");
const Seat = require("./models/Seat");
require("dotenv").config();

const MONGODB_URI =
  "mongodb+srv://user1:12345678Abc@cluster0.161wnu8.mongodb.net/libraryDB";

const seats = [
  { seatNumber: "A1", type: "vip", pricePerHour: 20000 },
  { seatNumber: "A2", type: "vip", pricePerHour: 20000 },
  { seatNumber: "A3", type: "vip", pricePerHour: 20000 },
  { seatNumber: "B1", type: "premium", pricePerHour: 15000 },
  { seatNumber: "B2", type: "premium", pricePerHour: 15000 },
  { seatNumber: "B3", type: "premium", pricePerHour: 15000 },
  { seatNumber: "C1", type: "regular", pricePerHour: 10000 },
  { seatNumber: "C2", type: "regular", pricePerHour: 10000 },
  { seatNumber: "C3", type: "regular", pricePerHour: 10000 },
  { seatNumber: "D1", type: "regular", pricePerHour: 10000 },
  { seatNumber: "D2", type: "regular", pricePerHour: 10000 },
  { seatNumber: "D3", type: "regular", pricePerHour: 10000 },
];

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Kết nối thành công!");

    await Seat.deleteMany({});
    await Seat.insertMany(seats);
    console.log(`✅ Đã tạo ${seats.length} ghế`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
};

seedData();
