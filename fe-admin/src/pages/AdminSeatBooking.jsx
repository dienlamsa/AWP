import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const AdminSeatBooking = () => {
  const [users, setUsers] = useState([]);
  const [seats, setSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookingDate, setBookingDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("12:00");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // State cho khách mới
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    username: "",
    email: "",
    password: "123456",
    fullName: "",
    phone: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchSeats();
  }, [bookingDate, startTime, endTime]);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data?.users || []);
    } catch (error) {
      toast.error("Không thể tải danh sách người dùng", error);
    }
  };

  const fetchSeats = async () => {
    try {
      const res = await api.get(
        `/seat-bookings/available-seats?bookingDate=${bookingDate}&startTime=${startTime}&endTime=${endTime}`,
      );
      setSeats(res.data.data || []);
    } catch (error) {
      toast.error("Không thể tải sơ đồ ghế", error);
    } finally {
      setLoading(false);
    }
  };

  const createNewCustomer = async () => {
    try {
      const res = await api.post("/auth/register", newCustomer);
      return res.data.user._id;
    } catch (error) {
      toast.error("Tạo tài khoản thất bại: " + error.response?.data?.message);
      return null;
    }
  };

  const handleBooking = async () => {
    let userId = selectedUserId;

    // Nếu là khách mới, tạo tài khoản trước
    if (isNewCustomer) {
      if (
        !newCustomer.username ||
        !newCustomer.email ||
        !newCustomer.fullName
      ) {
        toast.error("Vui lòng nhập đầy đủ thông tin khách hàng");
        return;
      }
      userId = await createNewCustomer();
      if (!userId) return;
    }

    if (!userId) {
      toast.error("Vui lòng chọn người dùng");
      return;
    }
    if (!selectedSeat) {
      toast.error("Vui lòng chọn ghế");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/seat-booking/admin/bookings", {
        userId: userId,
        seatId: selectedSeat._id,
        bookingDate,
        startTime,
        endTime,
      });
      toast.success("Đặt chỗ thành công!");
      setSelectedSeat(null);
      setSelectedUserId("");
      setIsNewCustomer(false);
      setNewCustomer({
        username: "",
        email: "",
        password: "123456",
        fullName: "",
        phone: "",
      });
      fetchSeats();
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Đặt chỗ thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const calculateDuration = () => {
    const startHour = parseInt(startTime.split(":")[0]);
    const endHour = parseInt(endTime.split(":")[0]);
    return endHour - startHour;
  };

  if (loading) return <div className="p-6 text-center">Đang tải...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Đặt chỗ cho khách (Admin)</h1>

      {/* Chọn người dùng */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">1. Chọn người dùng</h2>
          <button
            onClick={() => setIsNewCustomer(!isNewCustomer)}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {isNewCustomer ? "← Chọn từ danh sách" : "+ Khách mới"}
          </button>
        </div>

        {!isNewCustomer ? (
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full border rounded p-2"
          >
            <option value="">-- Chọn người dùng --</option>
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.fullName || user.username} - {user.email}
              </option>
            ))}
          </select>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Họ tên *"
              value={newCustomer.fullName}
              onChange={(e) =>
                setNewCustomer({ ...newCustomer, fullName: e.target.value })
              }
              className="border rounded p-2"
            />
            <input
              type="text"
              placeholder="Tên đăng nhập *"
              value={newCustomer.username}
              onChange={(e) =>
                setNewCustomer({ ...newCustomer, username: e.target.value })
              }
              className="border rounded p-2"
            />
            <input
              type="email"
              placeholder="Email *"
              value={newCustomer.email}
              onChange={(e) =>
                setNewCustomer({ ...newCustomer, email: e.target.value })
              }
              className="border rounded p-2"
            />
            <input
              type="tel"
              placeholder="Số điện thoại"
              value={newCustomer.phone}
              onChange={(e) =>
                setNewCustomer({ ...newCustomer, phone: e.target.value })
              }
              className="border rounded p-2"
            />
            <div className="text-xs text-gray-500 col-span-2">
              Mật khẩu mặc định: 123456 (khách có thể đổi sau)
            </div>
          </div>
        )}
      </div>

      {/* Chọn thời gian */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="text-lg font-semibold mb-4">2. Chọn thời gian</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Ngày đặt</label>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full border rounded p-2"
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Giờ bắt đầu
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Giờ kết thúc
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>
        </div>
      </div>

      {/* Sơ đồ ghế */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="text-lg font-semibold mb-4">3. Chọn ghế</h2>
        <div className="grid grid-cols-6 gap-2">
          {seats.map((seat) => (
            <button
              key={seat._id}
              onClick={() => setSelectedSeat(seat)}
              disabled={!seat.isAvailable}
              className={`p-3 rounded text-sm font-medium transition ${
                !seat.isAvailable
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : selectedSeat?._id === seat._id
                    ? "bg-blue-600 text-white"
                    : "bg-green-100 hover:bg-green-200"
              }`}
            >
              {seat.seatNumber}
              {seat.type === "vip" && <span className="ml-1 text-xs">👑</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Thông tin đặt chỗ */}
      {selectedSeat && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-3">Thông tin đặt chỗ</h3>
          <p>
            Khách hàng:{" "}
            <strong>
              {isNewCustomer
                ? newCustomer.fullName || "Chưa nhập"
                : users.find((u) => u._id === selectedUserId)?.fullName ||
                  "Chưa chọn"}
            </strong>
          </p>
          <p>
            Ghế: <strong>{selectedSeat.seatNumber}</strong>
          </p>
          <p>
            Loại:{" "}
            {selectedSeat.type === "vip"
              ? "VIP"
              : selectedSeat.type === "premium"
                ? "Premium"
                : "Thường"}
          </p>
          <p>Giá: {selectedSeat.pricePerHour?.toLocaleString()}đ/giờ</p>
          <p>
            Thời gian: {startTime} - {endTime}
          </p>
          <p>Số giờ: {calculateDuration()} giờ</p>
          <p className="text-xl font-bold text-blue-600 mt-2">
            Tổng:{" "}
            {(calculateDuration() * selectedSeat.pricePerHour).toLocaleString()}
            đ
          </p>
          <button
            onClick={handleBooking}
            disabled={
              submitting ||
              (!selectedUserId && !isNewCustomer) ||
              (isNewCustomer && !newCustomer.fullName)
            }
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Đang xử lý..." : "Xác nhận đặt chỗ"}
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminSeatBooking;
