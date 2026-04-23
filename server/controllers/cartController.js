const Cart = require("../models/Cart");
const Book = require("../models/Book");

// Lấy giỏ hàng của user
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate("items.book", "title author coverImage price availableQuantity isForSale");

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Thêm sách vào giỏ
exports.addToCart = async (req, res) => {
  try {
    const { bookId, quantity = 1 } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Không tìm thấy sách" });
    if (!book.isForSale) return res.status(400).json({ message: "Sách này không bán" });
    if (book.availableQuantity < quantity) {
      return res.status(400).json({ message: "Không đủ sách trong kho" });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    const existIndex = cart.items.findIndex(
      i => i.book.toString() === bookId
    );

    if (existIndex >= 0) {
      const newQty = cart.items[existIndex].quantity + quantity;
      if (newQty > book.availableQuantity) {
        return res.status(400).json({ message: `Chỉ còn ${book.availableQuantity} cuốn` });
      }
      cart.items[existIndex].quantity = newQty;
    } else {
      cart.items.push({ book: bookId, quantity, price: book.price });
    }

    await cart.save();

    // Populate trước khi trả về
    await cart.populate("items.book", "title author coverImage price availableQuantity");
    res.json(cart);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Cập nhật số lượng
exports.updateItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { bookId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Không tìm thấy giỏ hàng" });

    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i.book.toString() !== bookId);
    } else {
      const book = await Book.findById(bookId);
      if (book && quantity > book.availableQuantity) {
        return res.status(400).json({ message: `Chỉ còn ${book.availableQuantity} cuốn` });
      }
      const item = cart.items.find(i => i.book.toString() === bookId);
      if (item) item.quantity = quantity;
    }

    await cart.save();
    await cart.populate("items.book", "title author coverImage price availableQuantity");
    res.json(cart);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xóa 1 sách khỏi giỏ
exports.removeItem = async (req, res) => {
  try {
    const { bookId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Không tìm thấy giỏ hàng" });

    cart.items = cart.items.filter(i => i.book.toString() !== bookId);
    await cart.save();
    await cart.populate("items.book", "title author coverImage price availableQuantity");
    res.json(cart);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xóa toàn bộ giỏ
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: "Đã xóa giỏ hàng" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};