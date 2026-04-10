import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BookAPI, BorrowsAPI, OrdersAPI } from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/useAuth";

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // ================= STATE =================
  const [showBuyPopup, setShowBuyPopup] = useState(false);
  const [showBorrowPopup, setShowBorrowPopup] = useState(false);

  // state form mua sách
  const [_buyForm, _setBuyForm] = useState({
    quantity: 1,
    deliveryMethod: "", // fix lỗi deliveryMethod undefined
  });

  // state delivery
  const [deliveryMethod, setDeliveryMethod] = useState("");

  // Fetch book detail
  const fetchBook = useCallback(async () => {
    try {
      setLoading(true);
      const res = await BookAPI.getById(id);
      setBook(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi khi tải sách");
    } finally {
      setLoading(false);
    }
  }, [id]); 

useEffect(() => {
  fetchBook();
}, [fetchBook]); // 

   // ================= HANDLE BUY =================
 const handleBuySubmit = async (e) => {
    e.preventDefault();

    if (!user || !user.firstName || !user.lastName || !user.phoneNumber) {
      toast.error("Thông tin người dùng chưa đầy đủ");
      return;
    }

    const quantity = Number(e.target.quantity.value);
    const method = deliveryMethod;

    if (!method) {
      toast.error("Vui lòng chọn phương thức mua");
      return;
    }

    let payload = {
      items: [{ book: book._id, quantity }],
      deliveryMethod: method,
      receiverName: `${user.firstName} ${user.lastName}`.trim(),
      receiverPhone: user.phoneNumber,
    };

    if (method === "pickup") {
      const pickupDate = e.target.pickupDate.value;
      const pickupSession = e.target.pickupSession.value;

      if (!pickupDate || !pickupSession) {
        toast.error("Vui lòng chọn ngày và ca đến lấy");
        return;
      }

      payload.pickupDate = pickupDate;
      payload.pickupSession = pickupSession;
    } else if (method === "delivery") {
      const deliveryAddress = e.target.deliveryAddress.value;
      const deliveryDate = e.target.deliveryDate.value;
      const deliveryTimeSlot = e.target.deliveryTimeSlot.value;

      if (!deliveryAddress || !deliveryDate || !deliveryTimeSlot) {
        toast.error("Vui lòng điền đủ thông tin giao hàng");
        return;
      }

      payload.deliveryAddress = deliveryAddress;
      payload.deliveryDate = deliveryDate;
      payload.deliveryTimeSlot = deliveryTimeSlot;
    }

    console.log("Payload trước khi gửi:", payload);

    try {
      await OrdersAPI.createOrder(payload);
      toast.success(`Bạn đã đặt mua ${quantity} cuốn ${book.title}`);
      setShowBuyPopup(false);
      fetchBook();
    } catch (err) {
      console.log(err.response?.data);
      toast.error(err.response?.data?.message || "Mua sách thất bại");
    }
  };
  // ================= HANDLE BORROW =================
  const handleBorrowSubmit = async (e) => {
  e.preventDefault();

  const form = e.target;

  try {
    await BorrowsAPI.createBorrow({
      bookId: book._id,
      quantity: Number(form.quantity.value),
      pickupDate: form.pickupDate.value,
      pickupSession: form.pickupSession.value,
      dueDate: form.dueDate.value,
    });

    toast.success(`Bạn đã mượn ${form.quantity.value} cuốn ${book.title}`);
    setShowBorrowPopup(false);
    fetchBook();
  } catch (err) {
    toast.error(err.response?.data?.message || "Mượn sách thất bại");
  }
};

  if (loading) return <p className="p-6">Đang tải...</p>;
  if (!book) return <p className="p-6">Không tìm thấy sách</p>;

  // ================= RENDER =================
  return (
    <div className="bg-[#FBEFEF] min-h-screen py-10">
      <button
        onClick={() => window.history.back()}
        className="mb-6 px-4 py-2 ml-24 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
      >
        Quay lại
      </button>
      
      {/* BOOK DETAIL */}
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl shadow">
        <div className="grid grid-cols-2 gap-8">
          <img
            src={book.coverImage}
            alt={book.title}
            className="w-full h-96 object-cover rounded"
          />
          <div>
            <h1 className="text-3xl font-bold mb-4">{book.title}</h1>
            <p className="text-gray-600 mb-2">
              <strong>Thể loại:</strong> {book.category}
            </p>
            <p className="text-gray-600 mb-2">
              <strong>Tác giả:</strong> {book.author}
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Số lượng:</strong> {book.availableQuantity}
            </p>
            <p className="text-gray-700 mb-6">
              <strong>Mô tả:</strong> {book.description || "Chưa có mô tả"}
            </p>

            <div className="flex gap-4">
              {/* MUA */}
              <button
                disabled={!book.isForSale || book.availableQuantity === 0}
                onClick={() => setShowBuyPopup(true)}
                className={`px-6 py-2 rounded-lg ${
                  book.isForSale && book.availableQuantity > 0
                    ? "bg-red-500 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Mua sách
              </button>

              {/* MƯỢN */}
              <button
                disabled={!book.isForBorrow || book.availableQuantity === 0}
                onClick={() => setShowBorrowPopup(true)}
                className={`px-6 py-2 rounded-lg ${
                  book.isForBorrow && book.availableQuantity > 0
                    ? "bg-blue-600 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Mượn sách
              </button>

              {/* THÊM GIỎ HÀNG */}
              <button
                disabled={book.availableQuantity === 0}
                onClick={async () => {
                  try {
                    await OrdersAPI.createOrder({
                      items: [{ book: book._id, quantity: 1 }],
                      deliveryMethod: "pickup",
                      pickupDate: new Date().toISOString().split("T")[0],
                      pickupSession: "morning",
                    });
                    toast.success(`${book.title} đã thêm vào giỏ hàng`);
                    fetchBook();
                  } catch (err) {
                    toast.error(err.response?.data?.message || "Thêm thất bại");
                  }
                }}
                className={`px-6 py-2 rounded-lg ${
                  book.availableQuantity > 0
                    ? "bg-green-500 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Thêm vào giỏ hàng
              </button>
            </div>
          </div>
        </div>
      </div>

      
      {/* POPUP MUA */}
      {showBuyPopup && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Mua sách</h2>
            <form onSubmit={handleBuySubmit}>
              {/* Họ tên */}
              <label className="block mb-2">
                Họ tên:
                <input
                  type="text"
                  value={`${user.firstName} ${user.lastName}`}
                  disabled
                  className="border p-2 w-full rounded mt-1 bg-gray-100"
                />
              </label>

              {/* SĐT */}
              <label className="block mb-2">
                Số điện thoại:
                <input
                  type="text"
                  value={user.phoneNumber || ""}
                  disabled
                  className="border p-2 w-full rounded mt-1 bg-gray-100"
                />
              </label>

              {/* Số lượng */}
              <label className="block mb-2">
                Số lượng:
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max={book.availableQuantity}
                  defaultValue={1}
                  className="border p-2 w-full rounded mt-1"
                />
              </label>

              {/* Hình thức mua */}
              <label className="block mb-2">
                Hình thức mua:
                <select
                  name="deliveryMethod"
                  className="border p-2 w-full rounded mt-1"
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                >
                  <option value="" disabled>Chọn phương thức mua</option>
                  <option value="pickup">Đến lấy trực tiếp</option>
                  <option value="delivery">Giao hàng</option>
                </select>
              </label>

              {deliveryMethod === "pickup" && (
                <>
                  <label className="block mb-2">
                    Ngày đến lấy:
                    <input
                      type="date"
                      name="pickupDate"
                      min={new Date().toISOString().split("T")[0]}
                      className="border p-2 w-full rounded mt-1"
                      required
                    />
                  </label>
                  <label className="block mb-2">
                    Ca lấy:
                    <select
                      name="pickupSession"
                      className="border p-2 w-full rounded mt-1"
                      required
                    >
                      <option value="morning">Sáng</option>
                      <option value="afternoon">Chiều</option>
                    </select>
                  </label>
                </>
              )}

              {deliveryMethod === "delivery" && (
                <>
                  <label className="block mb-2">
                    Địa chỉ giao:
                    <input
                      type="text"
                      name="deliveryAddress"
                      defaultValue={user.address || ""}
                      className="border p-2 w-full rounded mt-1"
                      required
                    />
                  </label>
                  <label className="block mb-2">
                    Ngày giao:
                    <input
                      type="date"
                      name="deliveryDate"
                      min={new Date().toISOString().split("T")[0]}
                      className="border p-2 w-full rounded mt-1"
                      required
                    />
                  </label>
                  <label className="block mb-2">
                    Ca giao:
                    <select
                      name="deliveryTimeSlot"
                      className="border p-2 w-full rounded mt-1"
                      required
                    >
                      <option value="morning">Sáng</option>
                      <option value="afternoon">Chiều</option>
                      <option value="evening">Tối</option>
                    </select>
                  </label>
                </>
              )}

              <button
                type="submit"
                className="mt-4 w-full bg-red-500 text-white p-2 rounded hover:bg-red-600"
              >
                Xác nhận mua
              </button>
            </form>
          </div>
        </div>
      )}


      {/* POPUP MƯỢN */}
      {showBorrowPopup && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Mượn sách</h2>

            <form onSubmit={handleBorrowSubmit}>
              {/* TÊN */}
              <label className="block mb-2">
                Họ tên:
                <input
                  type="text"
                  value={`${user.firstName} ${user.lastName}`}
                  disabled
                  className="border p-2 w-full rounded mt-1 bg-gray-100"
                />
              </label>

              {/* SĐT */}
              <label className="block mb-2">
                Số điện thoại:
                <input
                  type="text"
                  value={user.phoneNumber || ""}
                  disabled
                  className="border p-2 w-full rounded mt-1 bg-gray-100"
                />
              </label>

              {/* NGÀY LẤY */}
              <label className="block mb-2">
                Ngày đến lấy:
                <input
                  type="date"
                  name="pickupDate"
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="border p-2 w-full rounded mt-1"
                />
              </label>

              {/* BUỔI */}
              <label className="block mb-2">
                Buổi lấy:
                <select
                  name="pickupSession"
                  className="border p-2 w-full rounded mt-1"
                >
                  <option value="morning">Sáng</option>
                  <option value="afternoon">Chiều</option>
                </select>
              </label>

              {/* NGÀY TRẢ */}
              <label className="block mb-2">
                Ngày trả:
                <input
                  type="date"
                  name="dueDate"
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="border p-2 w-full rounded mt-1"
                   onChange={(e) => {
                    const pickupInput = document.querySelector('input[name="pickupDate"]');
                    e.target.min = pickupInput.value; // tự động giới hạn ngày trả
                  }}
                />
              </label>

              {/* SỐ LƯỢNG */}
              <label className="block mb-2">
                Số lượng:
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max={book.availableQuantity}
                  defaultValue={1}
                  className="border p-2 w-full rounded mt-1"
                />
              </label>

              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowBorrowPopup(false)}
                  className="px-4 py-2 rounded bg-gray-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-600 text-white"
                >
                  Mượn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}