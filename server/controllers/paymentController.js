const QRCode = require("qrcode");
const { Purchase } = require("../models");

// Tạo QR thanh toán cho đơn hàng
const generatePaymentQR = async (req, res) => {
  try {
    const { orderId, amount, orderInfo } = req.body;

    // Tạo nội dung QR (có thể là mã đơn hàng + số tiền)
    const paymentData = JSON.stringify({
      orderId,
      amount,
      orderInfo,
      time: new Date().toISOString(),
      bankCode: "MB_BANK",
      accountNo: "0123456789",
      accountName: "AWP Library",
    });

    // Tạo QR code dạng base64
    const qrCodeDataUrl = await QRCode.toDataURL(paymentData);

    res.json({
      success: true,
      qrCode: qrCodeDataUrl,
      paymentData: {
        orderId,
        amount,
        bankInfo: {
          bankName: "Ngân hàng TMCP Quân Đội (MB)",
          accountNo: "0123456789",
          accountName: "AWP LIBRARY",
          content: `THANHTOAN ${orderId}`,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi tạo QR" });
  }
};

// Xác nhận thanh toán giả lập
const confirmPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    // Cập nhật trạng thái đơn hàng
    await Purchase.findByIdAndUpdate(orderId, {
      paymentStatus: "paid",
      deliveryStatus: "processing",
    });

    res.json({ success: true, message: "Thanh toán thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi xác nhận" });
  }
};

module.exports = { generatePaymentQR, confirmPayment };
