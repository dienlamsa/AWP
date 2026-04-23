const mongoose = require("mongoose");
const Order = require("../models/Order");
const Book = require("../models/Book");
const { getShippingFee } = require("../utils/shippingFee");

// ================= CREATE ORDER =================
exports.createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      items, deliveryMethod,
      pickupDate, pickupSession,
      deliveryAddress, shippingDistrict,
      receiverName, receiverPhone,
      paymentMethod = "cod"
    } = req.body;

    // Validate như cũ...
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order items required" });
    }

    if (deliveryMethod === "pickup" && (!pickupDate || !pickupSession)) {
      return res.status(400).json({ message: "Pickup info required" });
    }

    if (deliveryMethod === "delivery" && (!deliveryAddress || !shippingDistrict || !receiverName || !receiverPhone)) {
      return res.status(400).json({ message: "Delivery info required" });
    }

    // Tính shipping fee
    let shippingFee = 0;
    let shippingZone = null;

    if (deliveryMethod === "delivery") {
      const shipping = getShippingFee(shippingDistrict);
      shippingFee = shipping.fee;
      shippingZone = shipping.zone;
    }

    // Tính total items
    let itemsTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const book = await Book.findById(item.book).session(session);
      if (!book) {
        console.error("CREATE ORDER ERROR:", err);
        await session.abortTransaction();
        return res.status(404).json({ message: `Book not found: ${item.book}` });
      }
      if (book.availableQuantity < item.quantity) {
        console.error("CREATE ORDER ERROR:", err);
        await session.abortTransaction();
        return res.status(400).json({ message: `Không đủ sách: ${book.title}` });
      }

      const price = book.price || 0;
      itemsTotal += price * item.quantity;
      orderItems.push({ book: book._id, quantity: item.quantity, price });

      book.availableQuantity -= item.quantity;
      book.soldQuantity = (book.soldQuantity || 0) + item.quantity;
      await book.save({ session });
    }

    const totalAmount = itemsTotal + shippingFee;

    // Với bank_transfer + delivery → paymentStatus = unpaid
    // Với cod → unpaid (trả khi nhận)
    const paymentStatus = "unpaid";

    const order = new Order({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      shippingFee,
      shippingDistrict: shippingDistrict || null,
      shippingZone,
      deliveryMethod,
      pickupDate: pickupDate || null,
      pickupSession: pickupSession || null,
      deliveryAddress: deliveryAddress || null,
      receiverName: receiverName || null,
      receiverPhone: receiverPhone || null,
      paymentMethod,
      paymentStatus,
      status: "ready",
      statusHistory: [{ status: "ready", updatedBy: req.user._id }]
    });

    await order.save({ session });
    await session.commitTransaction();
    res.status(201).json(order);

  } catch (err) {
    await session.abortTransaction();
    console.error("CREATE ORDER ERROR:", err);
    res.status(500).json({ message: err.message });
  } finally {
    session.endSession();
  }
};

// ================= USER ORDERS =================
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.book", "title author price")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin xác nhận đã nhận tiền
exports.confirmPayment = async (req, res) => {
  try {
    const { note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.paymentStatus === "paid") {
      return res.status(400).json({ message: "Đơn đã được thanh toán" });
    }

    order.paymentStatus = "paid";
    order.paymentConfirmedAt = new Date();
    order.paymentConfirmedBy = req.user._id;
    order.paymentNote = note || "";

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// User tự xác nhận đã chuyển khoản (giả lập)
exports.userConfirmPayment = async (req, res) => {
  try {
    const { transferContent, transferAmount, transferBank, transferAccount } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    // Chỉ user sở hữu đơn mới được confirm
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({ message: "Đơn đã được thanh toán" });
    }

    if (order.paymentMethod !== "bank_transfer") {
      return res.status(400).json({ message: "Đơn này không dùng chuyển khoản" });
    }

    // Giả lập: lưu thông tin user đã nhập và đánh dấu paid luôn
    order.paymentStatus = "paid";
    order.paymentConfirmedAt = new Date();
    order.paymentNote = `Chuyển khoản qua ${transferBank} - TK: ${transferAccount} - ND: ${transferContent} - Số tiền: ${transferAmount}đ`;

    await order.save();
    res.json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ================= ADMIN ORDERS =================
exports.getAllOrders = async (req, res) => {
  try {
    const { status, pickupDate } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (pickupDate) {
      const start = new Date(pickupDate); start.setHours(0,0,0,0);
      const end = new Date(pickupDate); end.setHours(23,59,59,999);
      filter.$or = [
      { pickupDate: { 
        $gte: start, 
        $lte: end 
      } },
      { deliveryDate: { 
        $gte: start, 
        $lte: end } }
  ];
    }
    const now = new Date();

    await Order.updateMany(
      {
        status: "ready",
        deliveryMethod: "pickup",
        pickupDate: { $lt: now }
      },
      { $set: { status: "expired" } }
    );
    const orders = await Order.find(filter)
      .populate("user", "firstName lastName email")
      .populate("items.book", "title price")
      .sort({ pickupDate: 1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ================= ORDER DETAIL =================
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "firstName lastName email")
      .populate("items.book", "title author coverImage price");

    if (!order) return res.status(404).json({ message: "Order not found" });

    // User chỉ xem được đơn của mình, admin xem được tất cả
    if (req.user.role !== "admin" &&
        order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Không có quyền xem đơn này" });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin xác nhận đã nhận tiền
exports.confirmPayment = async (req, res) => {
  try {
    const { note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.paymentStatus === "paid") {
      return res.status(400).json({ message: "Đơn đã được thanh toán" });
    }

    order.paymentStatus = "paid";
    order.paymentConfirmedAt = new Date();
    order.paymentConfirmedBy = req.user._id;
    order.paymentNote = note || "";

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ================= UPDATE STATUS (ADMIN) =================
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const current = order.status;
    const method = order.deliveryMethod;

    // Đơn đã xong → không cho sửa
    if (["pickedup", "delivered", "cancelled", "expired"].includes(current)) {
      return res.status(400).json({ message: "Đơn đã kết thúc, không thể cập nhật" });
    }

    // Định nghĩa transition hợp lệ theo deliveryMethod
    const allowedTransitions = {
      pickup: {
        ready: ["pickedup", "cancelled", "expired"]
      },
      delivery: {
        ready: ["shipping", "cancelled"],
        shipping: ["delivered", "cancelled"]
      }
    };

    const allowed = allowedTransitions[method]?.[current] || [];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        message: `Không thể chuyển từ "${current}" sang "${status}" với hình thức ${method}`
      });
    }

    order.statusHistory.push({
      status,
      updatedBy: req.user._id
    });

    order.status = status;
    await order.save();

    res.json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};