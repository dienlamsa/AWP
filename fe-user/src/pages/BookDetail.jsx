import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BookAPI, BorrowsAPI, OrdersAPI } from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/useAuth";
import { useCart } from "../contexts/useCart";
import { useNavigate } from "react-router-dom";

export default function BookDetail() {
  // ================= STATE =================
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [showBorrowPopup, setShowBorrowPopup] = useState(false);
  const navigate = useNavigate();
  
  const requireLoginToast = () => {
    toast.info(
      <div>
        <p>Bạn cần đăng nhập để sử dụng chức năng này</p>
        <button
          onClick={() => navigate("/login")}
          className="mt-2 px-3 py-1 bg-blue-500 text-white rounded"
        >
          Đi đến đăng nhập
        </button>
      </div>,
      { autoClose: 4000 }
    );
  };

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
              {/* MƯỢN */}
              <button
                disabled={!book.isForBorrow || book.availableQuantity === 0}
                onClick={() => {
                  if (!localStorage.getItem("userToken")) {
                    requireLoginToast();
                    return;
                  }
                  setShowBorrowPopup(true);
                }}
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
                  if (!localStorage.getItem("userToken")) {
                    requireLoginToast();
                    return;
                  }

                  try {
                    await addToCart(book, 1);
                    toast.success(`Đã thêm "${book.title}" vào giỏ hàng`);
                  } catch (err) {
                    console.error(err);
                    toast.error("Thêm vào giỏ thất bại");
                  }
                }}
                className={`px-6 py-2 rounded-lg ${
                  book.availableQuantity > 0
                    ? "bg-green-500 text-white hover:bg-green-600"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Thêm vào giỏ hàng
              </button>
            </div>
          </div>
        </div>
      </div>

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