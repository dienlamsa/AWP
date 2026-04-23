import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const BookingManagement = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => { fetchBookings(); }, []);

  useEffect(() => { setCurrentPage(1); }, [filter, search, itemsPerPage]);

  const fetchBookings = async () => {
    try {
      const res = await api.get("/seat-bookings/admin/bookings");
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
      await api.delete(`/seat-bookings/admin/bookings/${id}`);
      toast.success("Hủy đặt chỗ thành công");
      fetchBookings();
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast.error("Hủy thất bại");
    }
  };

  const handleCheckin = async (id) => {
    try {
      await api.patch(`/seat-bookings/admin/bookings/${id}/checkin`);
      toast.success("Check-in thành công");
      fetchBookings();
    } catch (error) {
      console.error("Error during check-in:", error);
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
    return <span className={`px-2 py-1 rounded text-sm ${s.class}`}>{s.text}</span>;
  };

  // Filter + search
  const filtered = bookings.filter((b) => {
    const matchStatus = filter === "all" || b.status === filter;
    const matchSearch =
      !search ||
      b.user?.username?.toLowerCase().includes(search.toLowerCase()) ||
      b.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      b.seat?.seatNumber?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginated = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) return <div className="p-6 text-center">Đang tải...</div>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Quản lý đặt chỗ</h1>

      {/* Stat bar */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Tổng</p>
          <p className="text-2xl font-bold">{bookings.length}</p>
        </div>
        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Chờ check-in</p>
          <p className="text-2xl font-bold text-green-600">
            {bookings.filter((b) => b.status === "confirmed").length}
          </p>
        </div>
        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Đã check-in</p>
          <p className="text-2xl font-bold text-blue-600">
            {bookings.filter((b) => b.status === "completed").length}
          </p>
        </div>
        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Đã hủy</p>
          <p className="text-2xl font-bold text-red-500">
            {bookings.filter((b) => b.status === "cancelled").length}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-wrap gap-3 justify-between items-center">
        <input
          placeholder="Tìm theo tên, email, ghế..."
          className="border px-3 py-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex gap-2 flex-wrap">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="confirmed">Chờ check-in</option>
            <option value="completed">Đã check-in</option>
            <option value="cancelled">Đã hủy</option>
          </select>

          <button
            onClick={() => { setSearch(""); setFilter("all"); }}
            className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Reset
          </button>
        </div>

        <button
          onClick={() => navigate("/admin/admin-bookings")}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          ➕ Đặt chỗ mới
        </button>
      </div>

      <p className="text-sm text-gray-500">Tìm thấy {filtered.length} đặt chỗ</p>

      {/* Table */}
      <div className="bg-white shadow rounded overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Người đặt</th>
              <th className="p-3 text-left">Ghế</th>
              <th className="p-3 text-left">Ngày đặt</th>
              <th className="p-3 text-left">Thời gian</th>
              <th className="p-3 text-left">Thành tiền</th>
              <th className="p-3 text-left">Trạng thái</th>
              <th className="p-3 text-left">Thời gian đặt</th>
              <th className="p-3 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-6 text-center text-gray-500">
                  Chưa có đặt chỗ nào
                </td>
              </tr>
            ) : (
              paginated.map((booking) => (
                <tr key={booking._id} className="border-t hover:bg-gray-50">
                  <td className="p-3">
                    {booking.user?.username || "N/A"}
                    <br />
                    <span className="text-xs text-gray-500">{booking.user?.email}</span>
                  </td>
                  <td className="p-3 font-semibold">{booking.seat?.seatNumber}</td>
                  <td className="p-3">{formatDate(booking.bookingDate)}</td>
                  <td className="p-3">{booking.startTime} - {booking.endTime}</td>
                  <td className="p-3 text-blue-600 font-semibold">
                    {booking.totalAmount?.toLocaleString()}đ
                  </td>
                  <td className="p-3">{getStatusBadge(booking.status)}</td>
                  <td className="p-3 text-sm text-gray-500">
                    {formatDateTime(booking.createdAt)}
                  </td>
                  <td className="p-3">
                    {booking.status === "confirmed" && (
                      <div className="flex justify-center gap-2">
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
                      <span className="text-green-600 text-sm flex justify-center">✓ Đã check-in</span>
                    )}
                    {booking.status === "cancelled" && (
                      <span className="text-red-600 text-sm flex justify-center">✗ Đã hủy</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Hiển thị</span>
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="border px-2 py-1 rounded"
            >
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              ← Trước
            </button>
            <span className="text-sm">
              Trang <b>{currentPage}</b> / <b>{totalPages}</b>
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Sau →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingManagement;