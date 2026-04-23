import { useCart } from "../contexts/useCart";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems, clearCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FBEFEF] flex items-center justify-center">
        <div className="text-center">
          <p className="text-6xl mb-4">🛒</p>
          <h2 className="text-2xl font-semibold mb-2">Giỏ hàng trống</h2>
          <p className="text-gray-500 mb-6">Hãy thêm sách vào giỏ hàng</p>
          <button
            onClick={() => navigate("/books")}
            className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          >
            Khám phá sách
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBEFEF] py-10">
      <div className="max-w-4xl mx-auto px-4 space-y-6">

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">
            Giỏ hàng ({totalItems} sách)
          </h1>
          <button
            onClick={clearCart}
            className="text-sm text-red-500 hover:underline"
          >
            Xóa tất cả
          </button>
        </div>

        {/* DANH SÁCH */}
        <div className="space-y-4">
          {items.map(item => (
            <div
              key={item.book._id}
              className="bg-white rounded-xl p-4 flex gap-4 items-center shadow-sm"
            >
              {/* ẢNH */}
              <img
                src={item.book.coverImage || "/default-book-cover.jpg"}
                alt={item.book.title}
                className="w-20 h-24 object-cover rounded-lg shrink-0"
              />

              {/* INFO */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{item.book.title}</h3>
                <p className="text-sm text-gray-500">{item.book.author}</p>
                <p className="text-red-500 font-bold mt-1">
                  {item.book.price.toLocaleString("vi-VN")} đ
                </p>
              </div>

              {/* QUANTITY */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => updateQuantity(item.book._id, item.quantity - 1)}
                  className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-100 font-bold"
                >
                  −
                </button>
                <span className="w-8 text-center font-medium">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.book._id, item.quantity + 1)}
                  disabled={item.quantity >= item.book.availableQuantity}
                  className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-100 font-bold disabled:opacity-40"
                >
                  +
                </button>
              </div>

              {/* SUBTOTAL */}
              <div className="text-right shrink-0 w-28">
                <p className="font-semibold text-gray-800">
                  {(item.book.price * item.quantity).toLocaleString("vi-VN")} đ
                </p>
                <button
                  onClick={() => removeFromCart(item.book._id)}
                  className="text-xs text-red-400 hover:text-red-600 mt-1"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* TỔNG TIỀN + THANH TOÁN */}
        <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center text-lg">
            <span className="text-gray-600">Tạm tính ({totalItems} sách)</span>
            <span className="font-bold text-xl text-red-500">
              {totalPrice.toLocaleString("vi-VN")} đ
            </span>
          </div>

          <button
            onClick={() => navigate("/checkout")}
            className="w-full py-3 bg-red-500 text-white rounded-xl font-semibold text-lg hover:bg-red-600 transition"
          >
            Tiến hành thanh toán
          </button>

          <button
            onClick={() => navigate("/books")}
            className="w-full py-2 text-gray-500 hover:text-gray-700 text-sm"
          >
            ← Tiếp tục mua sách
          </button>
        </div>

      </div>
    </div>
  );
}