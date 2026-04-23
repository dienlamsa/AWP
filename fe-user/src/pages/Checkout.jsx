// fe-user/src/pages/CheckOut.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useCart } from "../contexts/useCart";
import { useAuth } from "../contexts/useAuth";
import { OrdersAPI } from "../services/api";

const DISTRICTS = {
  inner: [
    "Quận 1", "Quận 2", "Quận 3", "Quận 4", "Quận 5",
    "Quận 6", "Quận 7", "Quận 8", "Quận 9", "Quận 10",
    "Quận 11", "Quận 12", "Bình Thạnh", "Gò Vấp",
    "Phú Nhuận", "Tân Bình", "Tân Phú", "Thủ Đức"
  ],
  outer: ["Bình Chánh", "Cần Giờ", "Củ Chi", "Hóc Môn", "Nhà Bè"]
};

const SHIPPING_FEE = { inner: 20000, outer: 35000 };

const BANK_INFO = {
  bank: "Vietcombank",
  account: "1234567890",
  name: "CONG TY THU VIEN AWP",
  branch: "Chi nhánh TP.HCM"
};

export default function CheckOut() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();

  const [method, setMethod] = useState("pickup");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [orderDone, setOrderDone] = useState(null); // lưu order sau khi tạo xong

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    pickupDate: "",
    pickupSession: "morning",
    deliveryAddress: user?.address || "",
    shippingDistrict: "",
  });

  const BANKS = [
    "Vietcombank", "Techcombank", "MB Bank", "BIDV",
    "Agribank", "VPBank", "TPBank", "Sacombank",
    "ACB", "HDBank", "VietinBank", "OCB"
  ];

  // ===== UPDATE USER INFO TRƯỚC KHI ĐẶT HÀNG =====
  const [transferForm, setTransferForm] = useState({
    transferBank: "",
    transferAccount: "",
    transferContent: `DH${orderDone?._id?.slice(-8).toUpperCase() || ""}`,
  });
  const [paying, setPaying] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  if (items.length === 0 && !orderDone) {
    navigate("/cart");
    return null;
  }

  // Tính phí ship
  const getZone = (district) => {
    if (DISTRICTS.inner.includes(district)) return "inner";
    if (DISTRICTS.outer.includes(district)) return "outer";
    return null;
  };

  const zone = getZone(form.shippingDistrict);
  const shippingFee = method === "delivery" && zone ? SHIPPING_FEE[zone] : 0;
  const grandTotal = totalPrice + shippingFee;

  const handleSubmit = async () => {
    if (!user?.phoneNumber) {
      toast.error("Vui lòng cập nhật số điện thoại trong hồ sơ");
      return;
    }

    if (method === "pickup" && !form.pickupDate) {
      toast.error("Vui lòng chọn ngày đến lấy");
      return;
    }

    if (method === "delivery") {
      if (!form.deliveryAddress || !form.shippingDistrict) {
        toast.error("Vui lòng nhập địa chỉ và chọn quận/huyện");
        return;
      }
    }

    const payload = {
      items: items.map(i => ({
        book: i.book._id,
        quantity: i.quantity
      })),
      deliveryMethod: method,
      paymentMethod,
      receiverName: `${user.firstName} ${user.lastName}`.trim(),
      receiverPhone: user.phoneNumber,
      ...(method === "pickup"
        ? { pickupDate: form.pickupDate, pickupSession: form.pickupSession }
        : {
            deliveryAddress: form.deliveryAddress,
            shippingDistrict: form.shippingDistrict,
          }
      )
    };

    try {
      setLoading(true);
      const res = await OrdersAPI.createOrder(payload);
      clearCart();
      setOrderDone(res.data || res);
    } catch (err) {
      toast.error(err.response?.data?.message || "Đặt hàng thất bại");
    } finally {
      setLoading(false);
    }
  };

  // ===== TRANG XÁC NHẬN SAU KHI ĐẶT HÀNG =====
  if (orderDone) {
    const isBankTransfer = orderDone.paymentMethod === "bank_transfer";

    return (
      <div className="min-h-screen bg-[#FBEFEF] flex items-center justify-center py-10 px-4">
        <div className="bg-white rounded-2xl shadow p-8 max-w-lg w-full space-y-6">

          <div className="text-center">
            <p className="text-5xl mb-3">{paymentDone ? "✅" : "📋"}</p>
            <h2 className="text-2xl font-bold">
              {paymentDone ? "Thanh toán thành công!" : "Đặt hàng thành công!"}
            </h2>
            <p className="text-gray-500 mt-1">
              Mã đơn: <span className="font-mono font-semibold">
                #{orderDone._id?.slice(-8).toUpperCase()}
              </span>
            </p>
          </div>

          {/* COD */}
          {!isBankTransfer && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800">
              {orderDone.deliveryMethod === "pickup"
                ? "Bạn sẽ thanh toán tiền mặt khi đến lấy sách tại cửa hàng."
                : "Bạn sẽ thanh toán tiền mặt khi nhận hàng."}
            </div>
          )}

          {/* BANK TRANSFER — form điền thông tin */}
          {isBankTransfer && !paymentDone && (
          <div className="space-y-4">

            {/* Thông tin tài khoản thư viện */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm space-y-2">
              <p className="font-semibold text-blue-800">Chuyển khoản đến:</p>
              <div className="grid grid-cols-2 gap-1 text-gray-700">
                <span className="text-gray-500">Ngân hàng:</span>
                <span className="font-semibold">Vietcombank</span>
                <span className="text-gray-500">Số tài khoản:</span>
                <span className="font-mono font-bold text-lg">1234567890</span>
                <span className="text-gray-500">Chủ tài khoản:</span>
                <span className="font-semibold">CONG TY THU VIEN AWP</span>
                <span className="text-gray-500">Số tiền:</span>
                <span className="font-bold text-red-500">
                  {orderDone.totalAmount?.toLocaleString("vi-VN")} đ
                </span>
                <span className="text-gray-500">Nội dung CK:</span>
                <span className="font-mono font-bold">
                  DH{orderDone._id?.slice(-8).toUpperCase()}
                </span>
              </div>
            </div>

            {/* Form xác nhận giao dịch */}
            <div className="space-y-3">
              <p className="font-semibold text-gray-700">Xác nhận giao dịch của bạn:</p>

              {/* CHỌN NGÂN HÀNG */}
              <div>
                <label className="text-sm text-gray-600">
                  Ngân hàng bạn dùng <span className="text-red-500">*</span>
                </label>
                <select
                  value={transferForm.transferBank}
                  onChange={e => setTransferForm({ ...transferForm, transferBank: e.target.value })}
                  className="w-full border rounded-lg p-2 mt-1 text-sm"
                >
                  <option value="">-- Chọn ngân hàng --</option>
                  {BANKS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* SỐ TÀI KHOẢN */}
              <div>
                <label className="text-sm text-gray-600">
                  Số tài khoản nguồn <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Số tài khoản của bạn"
                  value={transferForm.transferAccount}
                  onChange={e => setTransferForm({ ...transferForm, transferAccount: e.target.value })}
                  className="w-full border rounded-lg p-2 mt-1 text-sm"
                />
              </div>

              {/* NỘI DUNG CK */}
              <div>
                <label className="text-sm text-gray-600">
                  Nội dung chuyển khoản <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={transferForm.transferContent}
                  onChange={e => setTransferForm({ ...transferForm, transferContent: e.target.value })}
                  className="w-full border rounded-lg p-2 mt-1 text-sm font-mono"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Giữ nguyên nội dung để hệ thống xác nhận nhanh hơn
                </p>
              </div>

              {/* SỐ TIỀN — tự load, không cho sửa */}
              <div>
                <label className="text-sm text-gray-600">Số tiền chuyển khoản</label>
                <div className="w-full border rounded-lg p-2 mt-1 text-sm bg-gray-50 font-bold text-red-500">
                  {orderDone.totalAmount?.toLocaleString("vi-VN")} đ
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Số tiền được tính tự động theo đơn hàng
                </p>
              </div>

              <button
                onClick={async () => {
                  if (!transferForm.transferBank || !transferForm.transferAccount || !transferForm.transferContent) {
                    toast.error("Vui lòng điền đầy đủ thông tin");
                    return;
                  }
                  try {
                    setPaying(true);
                    await OrdersAPI.userConfirmPayment(orderDone._id, {
                      ...transferForm,
                      transferAmount: orderDone.totalAmount
                    });
                    setPaymentDone(true);
                    toast.success("Xác nhận thanh toán thành công!");
                  } catch (err) {
                    toast.error(err.response?.data?.message || "Xác nhận thất bại");
                  } finally {
                    setPaying(false);
                  }
                }}
                disabled={paying}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60"
              >
                {paying ? "Đang xác nhận..." : "✅ Xác nhận đã chuyển khoản"}
              </button>
            </div>
          </div>
        )}

          {/* Sau khi đã thanh toán xong */}
          {(paymentDone || !isBankTransfer) && (
            <div className="flex gap-3">
              <button
                onClick={() => navigate("/my-purchases")}
                className="flex-1 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600"
              >
                Xem đơn hàng
              </button>
              <button
                onClick={() => navigate("/books")}
                className="flex-1 py-2 border rounded-xl text-gray-600 hover:bg-gray-50"
              >
                Tiếp tục mua
              </button>
            </div>
          )}

        </div>
      </div>
    );
  }

  // ===== TRANG CHECKOUT CHÍNH =====
  return (
    <div className="min-h-screen bg-[#FBEFEF] py-10">
      <div className="max-w-4xl mx-auto px-4 grid md:grid-cols-2 gap-6">

        {/* LEFT */}
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Thanh toán</h1>

          {/* THÔNG TIN NGƯỜI NHẬN */}
          <div className="bg-white rounded-xl p-5 shadow-sm space-y-2">
            <h2 className="font-semibold text-gray-700">Người nhận</h2>
            <p className="text-sm">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-gray-500">{user?.phoneNumber || <span className="text-red-500">Chưa có SĐT — cập nhật hồ sơ</span>}</p>
          </div>

          {/* HÌNH THỨC NHẬN */}
          <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="font-semibold text-gray-700">Hình thức nhận hàng</h2>
            <div className="flex gap-3">
              {[
                { key: "pickup", label: "🏪 Đến lấy" },
                { key: "delivery", label: "🚚 Giao hàng" }
              ].map(m => (
                <button
                  key={m.key}
                  onClick={() => { setMethod(m.key); setPaymentMethod("cod"); }}
                  className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition ${
                    method === m.key
                      ? "border-red-500 bg-red-50 text-red-600"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {method === "pickup" && (
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Ngày đến lấy</label>
                  <input
                    type="date" min={today}
                    value={form.pickupDate}
                    onChange={e => setForm({ ...form, pickupDate: e.target.value })}
                    className="w-full border rounded-lg p-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600">Ca lấy</label>
                  <select
                    value={form.pickupSession}
                    onChange={e => setForm({ ...form, pickupSession: e.target.value })}
                    className="w-full border rounded-lg p-2 mt-1"
                  >
                    <option value="morning">Sáng (8:00 - 12:00)</option>
                    <option value="afternoon">Chiều (13:00 - 18:00)</option>
                  </select>
                </div>
              </div>
            )}

            {method === "delivery" && (
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Quận / Huyện</label>
                  <select
                    value={form.shippingDistrict}
                    onChange={e => setForm({ ...form, shippingDistrict: e.target.value })}
                    className="w-full border rounded-lg p-2 mt-1"
                  >
                    <option value="">-- Chọn quận/huyện --</option>
                    <optgroup label="Nội thành (20.000đ)">
                      {DISTRICTS.inner.map(d => <option key={d} value={d}>{d}</option>)}
                    </optgroup>
                    <optgroup label="Ngoại thành (35.000đ)">
                      {DISTRICTS.outer.map(d => <option key={d} value={d}>{d}</option>)}
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Địa chỉ cụ thể</label>
                  <input
                    type="text"
                    value={form.deliveryAddress}
                    onChange={e => setForm({ ...form, deliveryAddress: e.target.value })}
                    placeholder="Số nhà, tên đường..."
                    className="w-full border rounded-lg p-2 mt-1"
                  />
                </div>
                {shippingFee > 0 && (
                  <p className="text-sm text-blue-600 bg-blue-50 rounded-lg p-2">
                    Phí vận chuyển: <strong>{shippingFee.toLocaleString("vi-VN")} đ</strong>
                    ({zone === "inner" ? "Nội thành" : "Ngoại thành"})
                  </p>
                )}
              </div>
            )}
          </div>

          {/* PHƯƠNG THỨC THANH TOÁN */}
          <div className="bg-white rounded-xl p-5 shadow-sm space-y-3">
            <h2 className="font-semibold text-gray-700">Phương thức thanh toán</h2>
            <div className="space-y-2">
              <label className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition ${
                paymentMethod === "cod" ? "border-red-500 bg-red-50" : "border-gray-200"
              }`}>
                <input
                  type="radio" name="payment"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-red-500"
                />
                <div>
                  <p className="font-medium text-sm">💵 Tiền mặt (COD)</p>
                  <p className="text-xs text-gray-500">
                    {method === "pickup" ? "Thanh toán khi đến lấy" : "Thanh toán khi nhận hàng"}
                  </p>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition ${
                paymentMethod === "bank_transfer" ? "border-red-500 bg-red-50" : "border-gray-200"
              }`}>
                <input
                  type="radio" name="payment"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="accent-red-500"
                />
                <div>
                  <p className="font-medium text-sm">🏦 Chuyển khoản ngân hàng</p>
                  <p className="text-xs text-gray-500">Thông tin tài khoản hiển thị sau khi đặt hàng</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* RIGHT — TÓM TẮT ĐƠN */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Đơn hàng</h2>

          <div className="bg-white rounded-xl p-5 shadow-sm space-y-3">
            {items.map(item => (
              <div key={item.bookId} className="flex gap-3 items-center">
                <img
                  src={item.coverImage || "/default-book-cover.jpg"}
                  className="w-12 h-14 object-cover rounded"
                  alt={item.title}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <p className="text-xs text-gray-500">x{item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-red-500 shrink-0">
                  {(item.price * item.quantity).toLocaleString("vi-VN")} đ
                </p>
              </div>
            ))}

            <div className="border-t pt-3 space-y-1 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính</span>
                <span>{totalPrice.toLocaleString("vi-VN")} đ</span>
              </div>
              {method === "delivery" && (
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển</span>
                  <span>{shippingFee > 0 ? `${shippingFee.toLocaleString("vi-VN")} đ` : "Chọn quận/huyện"}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-1 border-t">
                <span>Tổng cộng</span>
                <span className="text-red-500">{grandTotal.toLocaleString("vi-VN")} đ</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 bg-red-500 text-white rounded-xl font-semibold text-lg hover:bg-red-600 transition disabled:opacity-60"
          >
            {loading ? "Đang xử lý..." : "Đặt hàng"}
          </button>

          <button
            onClick={() => navigate("/cart")}
            className="w-full py-2 text-gray-500 text-sm hover:text-gray-700"
          >
            ← Quay lại giỏ hàng
          </button>
        </div>

      </div>
    </div>
  );
}