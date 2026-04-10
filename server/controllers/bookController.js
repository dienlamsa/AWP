const Book = require("../models/Book");


// GET ALL BOOKS
exports.getAllBooks = async (req, res, next) => {
  try {
    let query = {};

    // nếu có ?hot=true
    if (req.query.hot === "true") {
      query.isHot = true;
    }

    // limit
    let booksQuery = Book.find(query);

    if (req.query.limit) {
      booksQuery = booksQuery.limit(Number(req.query.limit));
    }

    const books = await booksQuery;

    res.json(books);
  } catch (error) {
    next(error);
  }
};


// GET BOOK BY ID
exports.getBookById = async (req, res, next) => {
  try {

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json(book);

  } catch (error) {
    next(error);
  }
};


// CREATE BOOK
exports.createBook = async (req, res, next) => {
  try {

    const { quantity = 0 } = req.body;

    const book = await Book.create({
      ...req.body,
      category: req.body.category?.trim(),
      quantity,
      availableQuantity: quantity,
      borrowedQuantity: 0
    });

    res.status(201).json(book);

  } catch (error) {
    next(error);
  }
};


exports.updateBook = async (req, res, next) => {
  try {

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    const oldQuantity = book.quantity;

    // trim category trước khi gán
    if (req.body.category) {
      req.body.category = req.body.category.trim();
    }

    Object.assign(book, req.body);

    // xử lý quantity
    if (req.body.quantity !== undefined) {
      const diff = req.body.quantity - oldQuantity;

      book.availableQuantity += diff;

      if (book.availableQuantity < 0) {
        book.availableQuantity = 0;
      }
    }

    await book.save();

    res.json(book);

  } catch (error) {
    console.log(error); 
    next(error);
  }
};

// DELETE BOOK
exports.deleteBook = async (req, res, next) => {
  try {

    await Book.findByIdAndDelete(req.params.id);

    res.json({ message: "Book deleted" });

  } catch (error) {
    next(error);
  }
};