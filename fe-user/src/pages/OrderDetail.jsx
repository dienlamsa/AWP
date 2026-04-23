import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/axiosInstance";
import { toast } from "react-toastify";

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(res => setOrder(res.data))
      .catch(() => toast.error("Không tải được đơn hàng"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-10 text-center">Đang tải...</div>;
  if (!order) return <div className="p-10 text-center">Không tìm thấy đơn hàng</div>;

  const itemsTotal = order.totalAmount - (order.shippingFee || 0);

  return (
    <div className="min-h-screen bg-[#FBEFEF] py-10">
      <div className="max-w-3xl mx-auto px-4 space-y-4">

        {/* HEADER */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Chi tiết đơn hàng</h1>
          <button onClick={() => navigate("/my-purchases")}
            className="text-sm text-gray-500 hover:text-gray-700">
            ← Quay lại
          </button>
        </div>

        {/* MÃ ĐƠN + TRẠNG THÁI */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start flex-wrap gap-3">
            <div>
              <p className="text-xs text-gray-400">Mã đơn hàng</p>
              <p className="font-mono font-bold text-lg">
                #{order._id?.slice(-8).toUpperCase()}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Đặt lúc: {new Date(order.createdAt).toLocaleString("vi-VN")}
              </p>
            </div>
            <div className="text-right space-y-1">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                order.status === "delivered" || order.status === "pickedup"
                  ? "bg-green-100 text-green-700"
                  : order.status === "cancelled" || order.status === "expired"
                  ? "bg-red-100 text-red-700"
                  : order.status === "shipping"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}>
                {order.status === "ready" && "⏳ Chờ xử lý"}
                {order.status === "shipping" && "🚚 Đang giao"}
                {order.status === "delivered" && "✅ Đã giao"}
                {order.status === "pickedup" && "✅ Đã lấy"}
                {order.status === "cancelled" && "❌ Đã hủy"}
                {order.status === "expired" && "⌛ Quá hạn"}
              </span>
            </div>
          </div>
        </div>

        {/* DANH SÁCH SÁCH */}
        <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
          <h2 className="font-semibold">Sản phẩm</h2>
          {order.items?.map(item => (
            <div key={item._id} className="flex gap-4 items-center">
              <img
                src={item.book?.coverImage || "/default-book-cover.jpg"}
                className="w-14 h-16 object-cover rounded-lg"
                alt={item.book?.title}
              />
              <div className="flex-1">
                <p className="font-medium">{item.book?.title}</p>
                <p className="text-sm text-gray-500">{item.book?.author}</p>
                <p className="text-sm text-gray-500">
                  {item.price?.toLocaleString("vi-VN")} đ × {item.quantity}
                </p>
              </div>
              <p className="font-semibold text-red-500">
                {(item.price * item.quantity)?.toLocaleString("vi-VN")} đ
              </p>
            </div>
          ))}

          {/* TỔNG TIỀN */}
          <div className="border-t pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Tạm tính</span>
              <span>{itemsTotal?.toLocaleString("vi-VN")} đ</span>
            </div>
            {order.shippingFee > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Phí ship ({order.shippingDistrict})</span>
                <span>{order.shippingFee?.toLocaleString("vi-VN")} đ</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base">
              <span>Tổng cộng</span>
              <span className="text-red-500">{order.totalAmount?.toLocaleString("vi-VN")} đ</span>
            </div>
          </div>
        </div>

        {/* THÔNG TIN NHẬN HÀNG */}
        <div className="bg-white rounded-xl p-5 shadow-sm space-y-2 text-sm">
          <h2 className="font-semibold">Thông tin nhận hàng</h2>
          <p><span className="text-gray-500">Người nhận:</span> {order.receiverName}</p>
          <p><span className="text-gray-500">SĐT:</span> {order.receiverPhone}</p>
          {order.deliveryMethod === "pickup" ? (
            <>
              <p><span className="text-gray-500">Hình thức:</span> 🏪 Đến lấy tại cửa hàng</p>
              {order.pickupDate && (
                <p><span className="text-gray-500">Ngày lấy:</span>{" "}
                  {new Date(order.pickupDate).toLocaleDateString("vi-VN")} —{" "}
                  {order.pickupSession === "morning" ? "Sáng" : "Chiều"}
                </p>
              )}
            </>
          ) : (
            <>
              <p><span className="text-gray-500">Hình thức:</span> 🚚 Giao hàng</p>
              <p><span className="text-gray-500">Địa chỉ:</span> {order.deliveryAddress}</p>
              <p><span className="text-gray-500">Quận/Huyện:</span> {order.shippingDistrict}</p>
            </>
          )}
        </div>

        {/* THANH TOÁN */}
        <div className="bg-white rounded-xl p-5 shadow-sm space-y-2 text-sm">
          <h2 className="font-semibold">Thanh toán</h2>
          <p>
            <span className="text-gray-500">Phương thức:</span>{" "}
            {order.paymentMethod === "bank_transfer" ? "🏦 Chuyển khoản" : "💵 Tiền mặt"}
          </p>
          <p>
            <span className="text-gray-500">Trạng thái:</span>{" "}
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
              order.paymentStatus === "paid"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}>
              {order.paymentStatus === "paid" ? "✅ Đã thanh toán" : "⏳ Chưa thanh toán"}
            </span>
          </p>
          {order.paymentStatus === "paid" && order.paymentConfirmedAt && (
            <p>
              <span className="text-gray-500">Thanh toán lúc:</span>{" "}
              {new Date(order.paymentConfirmedAt).toLocaleString("vi-VN")}
            </p>
          )}
          {order.paymentNote && (
            <p>
              <span className="text-gray-500">Ghi chú:</span>{" "}
              <span className="font-mono text-xs">{order.paymentNote}</span>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}