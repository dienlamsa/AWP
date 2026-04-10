import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const BookingManagement = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get("/seat-booking/admin/bookings");
      setBookings(res.data.data || []);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Không thể tải danh sách đặt chỗ");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Bạn có chắc muốn hủy đặt chỗ này?")) return;
    try {
      await api.delete(`/seat-booking/admin/bookings/${id}`);
      toast.success("Hủy đặt chỗ thành công");
      fetchBookings();
    } catch (error) {
      toast.error("Hủy thất bại");
    }
  };

  const handleCheckin = async (id) => {
    try {
      await api.patch(`/seat-booking/admin/bookings/${id}/checkin`);
      toast.success("Check-in thành công");
      fetchBookings();
    } catch (error) {
      toast.error("Check-in thất bại");
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString("vi-VN");
  const formatDateTime = (date) => new Date(date).toLocaleString("vi-VN");

  const getStatusBadge = (status) => {
    const statusMap = {
      confirmed: { class: "bg-green-100 text-green-800", text: "Đã xác nhận" },
      cancelled: { class: "bg-red-100 text-red-800", text: "Đã hủy" },
      completed: { class: "bg-blue-100 text-blue-800", text: "Đã check-in" },
    };
    const s = statusMap[status] || statusMap.confirmed;
    return (
      <span className={`px-2 py-1 rounded text-sm ${s.class}`}>{s.text}</span>
    );
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === "all") return true;
    return b.status === filter;
  });

  if (loading) {
    return <div className="p-6 text-center">Đang tải...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quản lý đặt chỗ</h1>
        <button
          onClick={() => navigate("/admin-booking")}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          ➕ Đặt chỗ mới
        </button>
      </div>

      {/* Filter buttons */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Tất cả ({bookings.length})
        </button>
        <button
          onClick={() => setFilter("confirmed")}
          className={`px-3 py-1 rounded ${filter === "confirmed" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Chờ check-in (
          {bookings.filter((b) => b.status === "confirmed").length})
        </button>
        <button
          onClick={() => setFilter("completed")}
          className={`px-3 py-1 rounded ${filter === "completed" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Đã check-in ({bookings.filter((b) => b.status === "completed").length}
          )
        </button>
        <button
          onClick={() => setFilter("cancelled")}
          className={`px-3 py-1 rounded ${filter === "cancelled" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Đã hủy ({bookings.filter((b) => b.status === "cancelled").length})
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Người đặt</th>
              <th className="p-3 text-left">Ghế</th>
              <th className="p-3 text-left">Ngày đặt</th>
              <th className="p-3 text-left">Thời gian</th>
              <th className="p-3 text-left">Thành tiền</th>
              <th className="p-3 text-left">Trạng thái</th>
              <th className="p-3 text-left">Thời gian đặt</th>
              <th className="p-3 text-left">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-6 text-center text-gray-500">
                  Chưa có đặt chỗ nào
                </td>
              </tr>
            ) : (
              filteredBookings.map((booking) => (
                <tr key={booking._id} className="border-t hover:bg-gray-50">
                  <td className="p-3">
                    {booking.user?.username || "N/A"}
                    <br />
                    <span className="text-xs text-gray-500">
                      {booking.user?.email}
                    </span>
                  </td>
                  <td className="p-3 font-semibold">
                    {booking.seat?.seatNumber}
                  </td>
                  <td className="p-3">{formatDate(booking.bookingDate)}</td>
                  <td className="p-3">
                    {booking.startTime} - {booking.endTime}
                  </td>
                  <td className="p-3 text-blue-600 font-semibold">
                    {booking.totalAmount?.toLocaleString()}đ
                  </td>
                  <td className="p-3">{getStatusBadge(booking.status)}</td>
                  <td className="p-3 text-sm text-gray-500">
                    {formatDateTime(booking.createdAt)}
                  </td>
                  <td className="p-3">
                    {booking.status === "confirmed" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCheckin(booking._id)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          Check-in
                        </button>
                        <button
                          onClick={() => handleCancel(booking._id)}
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                        >
                          Hủy
                        </button>
                      </div>
                    )}
                    {booking.status === "completed" && (
                      <span className="text-green-600 text-sm">
                        ✓ Đã check-in
                      </span>
                    )}
                    {booking.status === "cancelled" && (
                      <span className="text-red-600 text-sm">✗ Đã hủy</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingManagement;
