const mongoose = require("mongoose");
const Order = require("../models/Order");
const Book = require("../models/Book");

// ================= CREATE ORDER =================
exports.createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      items,
      deliveryMethod,
      pickupDate,
      pickupSession,
      deliveryAddress,
      deliveryDate,
      deliveryTimeSlot,
      receiverName,
      receiverPhone
    } = req.body;

    // ---------- VALIDATE PAYLOAD ----------
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order items required" });
    }

    for (const item of items) {
      if (!item.book || !item.quantity || item.quantity <= 0) {
        return res.status(400).json({ message: "Book ID và quantity hợp lệ là bắt buộc" });
      }
    }

    if (deliveryMethod === "pickup") {
      if (!pickupDate || !pickupSession) {
        return res.status(400).json({ message: "Pickup info required" });
      }
    }

    if (deliveryMethod === "delivery") {
      if (!deliveryAddress || !deliveryDate || !deliveryTimeSlot || !receiverName || !receiverPhone) {
        return res.status(400).json({ message: "Delivery info required" });
      }
    }

    // ---------- CHECK DATE ----------
    const today = new Date();
    today.setHours(0,0,0,0);

    let selectedDateStr = deliveryMethod === "pickup" ? pickupDate : deliveryDate;
    if (!selectedDateStr) selectedDateStr = new Date().toISOString().split("T")[0]; // fallback
    const selectedDate = new Date(selectedDateStr);
    selectedDate.setHours(0,0,0,0);

    if (selectedDate < today) {
      return res.status(400).json({ message: "Ngày không hợp lệ" });
    }

    // ---------- CALCULATE TOTAL & UPDATE STOCK ----------
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const book = await Book.findById(item.book).session(session);
      if (!book) {
        await session.abortTransaction();
        return res.status(404).json({ message: `Book not found: ${item.book}` });
      }

      if (book.availableQuantity < item.quantity) {
        await session.abortTransaction();
        return res.status(400).json({ message: `Not enough stock for ${book.title}` });
      }

      const price = book.price || book.giaBan || 0;
      totalAmount += price * item.quantity;

      orderItems.push({ book: book._id, quantity: item.quantity, price });

      // update stock
      book.availableQuantity -= item.quantity;
      book.soldQuantity = (book.soldQuantity || 0) + item.quantity;
      await book.save({ session });
    }

    // ---------- CREATE ORDER ----------
    const order = new Order({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      deliveryMethod,
      pickupDate: pickupDate || null,
      pickupSession: pickupSession || null,
      deliveryAddress: deliveryAddress || null,
      deliveryDate: deliveryDate || null,
      deliveryTimeSlot: deliveryTimeSlot || null,
      receiverName: receiverName || null,
      receiverPhone: receiverPhone || null,
      status: "ready",
      statusHistory: [{ status: "ready", updatedBy: req.user._id }]
    });

    await order.save({ session });
    await session.commitTransaction();
    res.status(201).json(order);

  } catch (err) {
    await session.abortTransaction();
    console.error("CREATE ORDER ERROR:", err);
    res.status(500).json({ message: err.message || "Server error" });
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
      .populate("items.book", "title price");
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ================= UPDATE STATUS (ADMIN) =================
exports.updateStatus = async (req, res) => {
  try {
    const { status, force } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const current = order.status;

    // KHÔNG cho update nếu đã kết thúc (trừ khi force)
    if ((current === "pickedup" || current === "cancelled") && !force) {
      return res.status(400).json({
        message: "Đơn đã kết thúc. Cần quyền force để sửa."
      });
    }

    // chỉ cho phép chuyển từ ready
    const allowed = ["pickedup", "cancelled", "delivered", "shipping"];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        message: "Trạng thái không hợp lệ"
      });
    }

    // chỉ cho phép chuyển từ ready -> pickedup/shipping/cancelled, shipping -> delivered
    const allowedTransitions = {
          // PICKUP
      ready: ["pickedup", "cancelled"],

      // DELIVERY
      shipping: ["delivered"],

      // DELIVERY START
      ready_delivery: ["shipping", "cancelled"]
    };
    if (order.deliveryMethod === "pickup") {
      if (!["pickedup", "cancelled"].includes(status)) {
        return res.status(400).json({ message: "Sai flow pickup" });
      }
    }

    if (order.deliveryMethod === "delivery") {
      if (order.status === "ready" && !["shipping", "cancelled"].includes(status)) {
        return res.status(400).json({ message: "Sai flow delivery" });
      }

      if (order.status === "shipping" && status !== "delivered") {
        return res.status(400).json({ message: "Sai flow delivery" });
      }
    }

    if (!allowedTransitions[current]?.includes(status)) {
      return res.status(400).json({
        message: "Không thể chuyển trạng thái"
      });
    }

    // lưu history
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