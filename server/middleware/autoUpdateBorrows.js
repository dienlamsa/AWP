const Borrow = require("../models/Borrow");
const Book = require("../models/Book");

const autoUpdateBorrows = async () => {
  // 1. Cập nhật borrowed -> overdue khi quá dueDate
  await Borrow.updateMany(
    { status: "borrowed", dueDate: { $lt: new Date() } },
    { status: "overdue" }
  );

  // 2. Huỷ reserved quá pickupDeadline và hoàn trả sách
  const expired = await Borrow.find({
    status: "reserved",
    pickupDeadline: { $lt: new Date() }
  });

  for (const b of expired) {
    const book = await Book.findById(b.book);
    if (book) {
      book.availableQuantity += b.quantity;
      book.borrowedQuantity = Math.max(0, book.borrowedQuantity - b.quantity);
      await book.save();
    }
    b.status = "cancelled";
    await b.save();
  }
};

module.exports = autoUpdateBorrows;