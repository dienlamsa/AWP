import React, { useEffect, useState } from "react";
import { BooksAPI, UsersAPI, BorrowsAPI } from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const CreateBorrow = () => {

  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);

  const [borrowType, setBorrowType] = useState("user");

  const [form, setForm] = useState({
    userId: "",
    guestName: "",
    guestPhone: "",
    guestIdCard: "",
    bookId: "",
    quantity: 1,
    dueDate: ""
  });

  // LOAD DATA
  useEffect(() => {
    const loadData = async () => {
      try {
        const booksRes = await BooksAPI.getBooks();
        const usersRes = await UsersAPI.getUsers();

        setBooks(booksRes || []);
        setUsers(usersRes.users || []);
      } catch {
        toast.error("Không tải được dữ liệu");
      }
    };

    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // CHỌN BOOK
  const handleBookChange = (e) => {
    const bookId = e.target.value;
    const book = books.find(b => b._id === bookId);

    setSelectedBook(book);

    setForm({
      ...form,
      bookId,
      quantity: 1
    });
  };

  // SUBMIT
 const handleSubmit = async (e) => {
  e.preventDefault();

  const today = new Date().setHours(0,0,0,0);
  const due = new Date(form.dueDate).setHours(0,0,0,0);

  if (due <= today) {
    toast.error("Hạn trả phải lớn hơn hôm nay");
    return;
  }

  if (!form.bookId || !form.quantity || !form.dueDate) {
    toast.error("Vui lòng nhập đủ các trường (*)");
    return;
  }

  if (borrowType === "user" && !form.userId) {
    toast.error("Vui lòng chọn user");
    return;
  }

  if (borrowType === "guest" && (!form.guestName || !form.guestPhone)) {
    toast.error("Nhập đầy đủ thông tin khách");
    return;
  }

  // --- KHAI BÁO payload TRƯỚC ---
  const payload = {
    bookId: form.bookId,
    quantity: Number(form.quantity),
    dueDate: form.dueDate
  };

  if (borrowType === "user") {
    payload.userId = form.userId;
  } else {
    payload.guestName = form.guestName;
    payload.guestPhone = form.guestPhone;
    payload.guestIdCard = form.guestIdCard;
  }

  // Thêm reservationDate và pickupSession nếu có
  if (form.reservationDate) payload.reservationDate = form.reservationDate;
  if (form.pickupSession) payload.pickupSession = form.pickupSession;

  try {
    await BorrowsAPI.createBorrow(payload);
    toast.success("Tạo lượt mượn thành công");
    navigate("/admin/borrows");
  } catch (err) {
    toast.error(err.response?.data?.message || "Tạo thất bại");
  }
};

  return (

    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6">
        Thêm lượt mượn
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 shadow rounded space-y-4"
      >

        {/* TYPE */}
        <div>
          <label className="font-medium">Loại người mượn *</label>

          <div className="flex gap-6 mt-2">
            <label>
              <input
                type="radio"
                checked={borrowType === "user"}
                onChange={() => setBorrowType("user")}
              />
              <span className="ml-2">User</span>
            </label>

            <label>
              <input
                type="radio"
                checked={borrowType === "guest"}
                onChange={() => setBorrowType("guest")}
              />
              <span className="ml-2">Khách</span>
            </label>
          </div>
        </div>

        {/* USER */}
        {borrowType === "user" && (
          <div>
            <label>User *</label>
            <select
              name="userId"
              value={form.userId}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            >
              <option value="">Chọn user</option>
              {users.map(u => (
                <option key={u._id} value={u._id}>
                  {u.firstName} {u.lastName} - {u.email}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* GUEST */}
        {borrowType === "guest" && (
          <>
            <input
              name="guestName"
              placeholder="Tên khách *"
              className="w-full border p-2 rounded"
              onChange={handleChange}
            />

            <input
              name="guestPhone"
              placeholder="SĐT *"
              className="w-full border p-2 rounded"
              onChange={handleChange}
            />

            <input
              name="guestIdCard"
              placeholder="CCCD"
              className="w-full border p-2 rounded"
              onChange={handleChange}
            />
          </>
        )}

        {/* BOOK */}
        <div>
          <label>Sách *</label>
          <select
            value={form.bookId}
            onChange={handleBookChange}
            className="w-full border p-2 rounded"
          >
            <option value="">Chọn sách</option>

            {books
              .filter(b => b.isForBorrow)
              .map(b => (
                <option key={b._id} value={b._id}>
                  {b.title}
                </option>
              ))}
          </select>
        </div>

        {selectedBook && (
          <div className="text-sm text-gray-600">
            Còn lại: <b>{selectedBook.availableQuantity}</b>
          </div>
        )}

        {/* QUANTITY */}
        <div>
          <label>Số lượng *</label>
          <input
            type="number"
            name="quantity"
            min="1"
            max={selectedBook?.availableQuantity || 1}
            value={form.quantity}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>
        {/* RESERVATION DATE */}
        <div>
          <label>Ngày đặt trước</label>
          <input
            type="date"
            name="reservationDate"
            value={form.reservationDate || ""}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>  

          {/* SESSION */}
        <div>
          <label>Buổi lấy sách</label>
          <select
            name="pickupSession"
            value={form.pickupSession || ""}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            <option value="">Chọn buổi</option>
            <option value="morning">Sáng</option>
            <option value="afternoon">Chiều</option>
          </select>
        </div>

        {/* DUE DATE */}
        <div>
          <label>Hạn trả *</label>
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <button className="px-4 py-2 bg-indigo-600 text-white rounded w-full">
          Tạo
        </button>

      </form>
    </div>
  );
};

export default CreateBorrow;