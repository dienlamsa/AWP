const Borrow = require("../models/Borrow");
const Book = require("../models/Book");
const User = require("../models/User");


// USER BORROW BOOK
exports.borrowBook = async (req, res) => {
  try {
    const {
      bookId,
      quantity = 1,
      dueDate,
      pickupDate,
      pickupSession
    } = req.body;

    if (!bookId || !dueDate) {
      return res.status(400).json({ message: "Thiếu thông tin" });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    if (!book.isForBorrow) {
      return res.status(400).json({ message: "Sách này không cho mượn" });
    }

    if (book.availableQuantity < quantity) {
      return res.status(400).json({ message: "Không đủ sách" });
    }

    // ================= RESERVATION LOGIC =================
    let status = "borrowed";
    let pickupDeadline = null;

    if (pickupDate && pickupSession) {
      status = "reserved";

      const date = new Date(pickupDate);

      if (pickupSession === "morning") {
        date.setHours(12, 0, 0, 0);
      } else {
        date.setHours(18, 0, 0, 0);
      }

      pickupDeadline = date;
    }

    // TRỪ SÁCH NGAY (giữ chỗ)
    book.availableQuantity -= quantity;
    book.borrowedQuantity += quantity;
    await book.save();

    const borrow = await Borrow.create({
      user: req.user._id,
      book: bookId,
      quantity,
      dueDate,
      reservationDate: pickupDate || null,
      pickupSession: pickupSession || null,
      pickupDeadline,
      status
    });

    res.status(201).json(borrow);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET BORROW BY ID
exports.getBorrowById = async (req, res) => {

  try {

    const borrow = await Borrow.findById(req.params.id)
      .populate("user", "firstName lastName email")
      .populate("book", "title author");

    if (!borrow) {
      return res.status(404).json({ message: "Borrow not found" });
    }

    res.json(borrow);

  } catch (err) {

    res.status(500).json({ message: err.message });

  }

};

// RETURN BOOK
exports.returnBook = async (req, res) => {

  try {

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (borrow.status === "returned") {
      return res.status(400).json({ message: "Already returned" });
    }

    const book = await Book.findById(borrow.book);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    book.availableQuantity += borrow.quantity;
    book.borrowedQuantity -= borrow.quantity;

    if (book.borrowedQuantity < 0) {
      book.borrowedQuantity = 0;
    }

    await book.save();

    borrow.status = "returned";
    borrow.returnDate = new Date();

    await borrow.save();

    res.json({ message: "Book returned successfully" });

  } catch (err) {

    res.status(500).json({ message: err.message });

  }

};



// GET MY BORROWS
exports.getMyBorrows = async (req, res) => {

  try {

    await Borrow.updateMany(
      { status: "borrowed", dueDate: { $lt: new Date() } },
      { status: "overdue" }
    );

    const borrows = await Borrow.find({ user: req.user._id })
      .populate("book", "title author");

    res.json(borrows);

  } catch (err) {

    res.status(500).json({ message: err.message });

  }

};



// ADMIN GET ALL BORROWS
exports.getAllBorrows = async (req, res) => {
  try {

    // AUTO UPDATE OVERDUE
    await Borrow.updateMany(
      {
        status: "borrowed",
        dueDate: { $lt: new Date() }
      },
      {
        status: "overdue"
      }
    );

    const borrows = await Borrow.find()
      .populate("user", "firstName lastName email")
      .populate("book", "title author")
      .sort({ createdAt: -1 });

    res.json(borrows);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
  // auto huỷ reservation quá hạn
  const expired = await Borrow.find({
    status: "reserved",
    pickupDeadline: { $lt: new Date() }
  });

  for (const b of expired) {
    const book = await Book.findById(b.book);

    if (book) {
      book.availableQuantity += b.quantity;
      book.borrowedQuantity -= b.quantity;
      await book.save();
    }

    b.status = "cancelled";
    await b.save();
  }
};

// cancel borrow (admin)
exports.cancelBorrow = async (req, res) => {
  try {

    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({ message: "Không tìm thấy" });
    }

    if (borrow.status !== "borrowed") {
      return res.status(400).json({ message: "Không thể huỷ" });
    }

    const book = await Book.findById(borrow.book);

    book.availableQuantity += borrow.quantity;
    book.borrowedQuantity -= borrow.quantity;

    await book.save();

    borrow.status = "cancelled";
    await borrow.save();

    res.json({ message: "Đã huỷ lượt mượn" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADMIN CREATE BORROW
exports.adminCreateBorrow = async (req, res) => {
  try {
    const {
      userId,
      guestName,
      guestPhone,
      guestIdCard,
      bookId,
      quantity,
      dueDate
    } = req.body;

    if (!bookId || !quantity || !dueDate) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }
    if (new Date(dueDate) <= new Date()) {
      return res.status(400).json({
        message: "Hạn trả phải lớn hơn ngày hiện tại"
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    // CHECK CHO MƯỢN
    if (!book.isForBorrow) {
      return res.status(400).json({ message: "Sách này không cho mượn" });
    }

    // CHECK TỒN KHO
    if (book.availableQuantity < quantity) {
      return res.status(400).json({
        message: `Chỉ còn ${book.availableQuantity} quyển`
      });
    }

    // Cộng trừ tồn kho và số lượng đã mượn
    book.availableQuantity -= quantity;
    book.borrowedQuantity += quantity;
    await book.save();

   let status = "borrowed";
let pickupDeadline = null;

if (req.body.reservationDate && req.body.pickupSession) {
  status = "reserved";

  const date = new Date(req.body.reservationDate);

    if (req.body.pickupSession === "morning") {
      date.setHours(12, 0, 0, 0);
    } else {
      date.setHours(18, 0, 0, 0);
    }

    pickupDeadline = date;
  }

  const borrow = await Borrow.create({
    user: userId || null,
    guestName,
    guestPhone,
    guestIdCard,
    book: bookId,
    quantity,
    dueDate,
    reservationDate: req.body.reservationDate,
    pickupSession: req.body.pickupSession,
    pickupDeadline,
    status
  });

    res.status(201).json(borrow);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
  // XỬ LÝ ĐẶT TRƯỚC
  let status = "borrowed";
  let pickupDeadline = null;

  if (reservationDate && pickupSession) {
    status = "reserved";

    const date = new Date(reservationDate);

    if (pickupSession === "morning") {
      date.setHours(12, 0, 0, 0);
    } else {
      date.setHours(18, 0, 0, 0);
    }

    pickupDeadline = date;
  }
};

// ADMIN PICKUP BORROW (từ trạng thái reserved)
exports.pickupBorrow = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({ message: "Not found" });
    }

    if (borrow.status !== "reserved") {
      return res.status(400).json({ message: "Không phải trạng thái đặt trước" });
    }

    borrow.status = "borrowed";
    borrow.borrowDate = new Date();

    await borrow.save();

    res.json({ message: "Đã nhận sách" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};