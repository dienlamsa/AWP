import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import seatService from "../services/seatService";

const MySeatBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchMyBookings = async () => {
    try {
      const res = await seatService.getMyBookings();
      console.log("Fetched bookings:", res.data);
      // Chỉ hiển thị booking có status confirmed (chưa hủy)
      const activeBookings = (res.data.data || []).filter(
        (b) => b.status === "confirmed",
      );
      setBookings(activeBookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Không thể tải danh sách đặt chỗ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (cancellingId === bookingId) return;

    if (!window.confirm("Bạn có chắc muốn hủy đặt chỗ này?")) return;

    setCancellingId(bookingId);
    try {
      await seatService.cancelUserBooking(bookingId);
      toast.success("Hủy đặt chỗ thành công!");
      // Fetch lại danh sách sau khi hủy
      await fetchMyBookings();
    } catch (error) {
      console.error("Cancel error:", error);
      toast.error(error.response?.data?.message || "Hủy đặt chỗ thất bại");
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString("vi-VN");
  const formatPrice = (price) => price?.toLocaleString() + "đ";

  if (loading) return <div className="p-6 text-center">Đang tải...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Đặt chỗ của tôi</h1>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          Bạn chưa có đặt chỗ nào
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p>
                    Ghế: <strong>{booking.seat?.seatNumber}</strong>
                  </p>
                  <p>Ngày: {formatDate(booking.bookingDate)}</p>
                  <p>
                    Giờ: {booking.startTime} - {booking.endTime}
                  </p>
                  <p>Thành tiền: {formatPrice(booking.totalAmount)}</p>
                  <p className="mt-1">
                    <span className="px-2 py-1 rounded text-sm bg-green-100 text-green-800">
                      Đã xác nhận
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => handleCancel(booking._id)}
                  disabled={cancellingId === booking._id}
                  className="text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  {cancellingId === booking._id ? "Đang xử lý..." : "Hủy"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySeatBookings;
