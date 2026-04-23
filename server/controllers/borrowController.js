const Borrow = require("../models/Borrow");
const Book = require("../models/Book");
const User = require("../models/User");
const autoUpdateBorrows = require("../middleware/autoUpdateBorrows");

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
      .populate("book", "title author coverImage");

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
    // Auto update overdue trước
    await Borrow.updateMany(
      { 
        user: req.user._id,
        status: "borrowed", 
        dueDate: { $lt: new Date() } 
      },
      { status: "overdue" }
    );

    // Trả TẤT CẢ borrow của user, kể cả returned
    const borrows = await Borrow.find({ user: req.user._id })
      .populate("book", "title author coverImage")
      .sort({ createdAt: -1 });

    res.json(borrows);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// RENEW BORROW (user)
exports.renewBorrow = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return res.status(404).json({ message: "Không tìm thấy" });
    }

    if (borrow.status !== "borrowed") {
      return res.status(400).json({ message: "Không thể gia hạn" });
    }

    // ví dụ: gia hạn thêm 7 ngày
    const newDueDate = new Date(borrow.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 7);

    borrow.dueDate = newDueDate;
    borrow.renewed = true; // nhớ thêm field này trong schema

    await borrow.save();

    res.json({ message: "Gia hạn thành công", borrow });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADMIN GET ALL BORROWS
exports.getAllBorrows = async (req, res) => {
  try {
    // Gọi middleware để đảm bảo data mới nhất
    await autoUpdateBorrows();

    const borrows = await Borrow.find()
      .populate("user", "firstName lastName email")
      .populate("book", "title author")
      .sort({ createdAt: -1 });

    res.json(borrows);

  } catch (err) {
    res.status(500).json({ message: err.message });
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
    const { userId, guestName, guestPhone, guestIdCard, bookId, quantity, dueDate } = req.body;

    if (!bookId || !quantity || !dueDate) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }
    if (new Date(dueDate) <= new Date()) {
      return res.status(400).json({ message: "Hạn trả phải lớn hơn ngày hiện tại" });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });
    if (!book.isForBorrow) return res.status(400).json({ message: "Sách này không cho mượn" });
    if (book.availableQuantity < quantity) {
      return res.status(400).json({ message: `Chỉ còn ${book.availableQuantity} quyển` });
    }

    book.availableQuantity -= quantity;
    book.borrowedQuantity += quantity;
    await book.save();

    // XỬ LÝ ĐẶT TRƯỚC
    let status = "borrowed";
    let pickupDeadline = null;

    if (req.body.reservationDate && req.body.pickupSession) {
      status = "reserved";
      const date = new Date(req.body.reservationDate);
      date.setHours(req.body.pickupSession === "morning" ? 12 : 18, 0, 0, 0);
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
      reservationDate: req.body.reservationDate || null,
      pickupSession: req.body.pickupSession || null,
      pickupDeadline,
      status
    });

    res.status(201).json(borrow);

  } catch (err) {
    res.status(500).json({ message: err.message });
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