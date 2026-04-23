import React, { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "react-hot-toast";
import api from "../services/api";

const PaymentQR = ({ orderId, amount, onSuccess }) => {
  const [qrCode, setQrCode] = useState(null);
  const [bankInfo, setBankInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateQR = async () => {
    setLoading(true);
    try {
      const res = await api.post("/payment/generate-qr", {
        orderId,
        amount,
        orderInfo: `Thanh toan don hang ${orderId}`,
      });

      setQrCode(res.data.qrCode);
      setBankInfo(res.data.paymentData.bankInfo);
    } catch (error) {
      toast.error("Lỗi tạo QR");
    } finally {
      setLoading(false);
    }
  };

  const confirmPayment = async () => {
    try {
      await api.post("/payment/confirm", { orderId });
      toast.success("Thanh toán thành công!");
      onSuccess();
    } catch (error) {
      toast.error("Xác nhận thất bại");
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Thanh toán đơn hàng</h2>

      {!qrCode ? (
        <button
          onClick={generateQR}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          {loading ? "Đang tạo QR..." : "Tạo mã QR thanh toán"}
        </button>
      ) : (
        <div className="text-center">
          <div className="mb-4 p-4 bg-gray-100 rounded-lg">
            <QRCodeCanvas value={qrCode} size={200} className="mx-auto" />
          </div>

          <div className="text-left mb-4 p-3 bg-gray-50 rounded">
            <p className="font-semibold">Thông tin chuyển khoản:</p>
            <p className="text-sm">Ngân hàng: {bankInfo?.bankName}</p>
            <p className="text-sm">Số TK: {bankInfo?.accountNo}</p>
            <p className="text-sm">Chủ TK: {bankInfo?.accountName}</p>
            <p className="text-sm font-mono bg-yellow-100 p-1 rounded">
              Nội dung: {bankInfo?.content}
            </p>
            <p className="text-lg font-bold text-red-600 mt-2">
              Số tiền: {amount?.toLocaleString()}đ
            </p>
          </div>

          <p className="text-sm text-gray-500 mb-4">
            * Đây là thanh toán giả lập (demo). Nhấn nút dưới để mô phỏng.
          </p>

          <button
            onClick={confirmPayment}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
          >
            ✅ Xác nhận đã thanh toán (Demo)
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentQR;
