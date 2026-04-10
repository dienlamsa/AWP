import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import seatService from "../services/seatService";

const SeatBooking = () => {
  const [seats, setSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [bookingDate, setBookingDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("12:00");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch ghế khi đổi ngày/giờ
  useEffect(() => {
    fetchSeats();
  }, [bookingDate, startTime, endTime]);

  const fetchSeats = async () => {
    console.log("Đang gọi API...");
    try {
      const res = await seatService.getAvailableSeats(
        bookingDate,
        startTime,
        endTime,
      );
      const seatsData = res.data?.data || [];
      setSeats(seatsData);
    } catch (error) {
      console.error("Lỗi chi tiết:", error);
      toast.error("Không thể tải danh sách ghế");
    } finally {
      setLoading(false);
    }
  };

  const fetchSeatBookingInfo = async (seatId) => {
    try {
      // Truyền cả ngày và giờ đã chọn
      const res = await seatService.getSeatBookings(
        seatId,
        bookingDate,
        startTime,
        endTime,
      );

      if (res.data?.data && res.data.data._id) {
        setBookingInfo(res.data.data);
      } else {
        setBookingInfo(null);
      }
    } catch (error) {
      setBookingInfo(null);
    }
  };

  const handleSeatClick = async (seat) => {
    if (!seat.isAvailable) {
      await fetchSeatBookingInfo(seat._id);
      setSelectedSeat(seat);
    } else {
      setBookingInfo(null);
      setSelectedSeat(seat);
    }
  };

  const calculateDuration = () => {
    const startHour = parseInt(startTime.split(":")[0]);
    const endHour = parseInt(endTime.split(":")[0]);
    return endHour - startHour;
  };

  const isTimeValid = () => {
    const startHour = parseInt(startTime.split(":")[0]);
    const endHour = parseInt(endTime.split(":")[0]);
    return startHour < endHour && startHour >= 7 && endHour <= 22;
  };

  // ========== CHỈ GIỮ 1 HÀM handleBooking ==========
  const handleBooking = async () => {
    if (!selectedSeat) {
      toast.error("Vui lòng chọn ghế");
      return;
    }

    if (!isTimeValid()) {
      toast.error("Giờ kết thúc phải lớn hơn giờ bắt đầu (7:00 - 22:00)");
      return;
    }

    const bookingData = {
      seatId: selectedSeat._id,
      bookingDate: bookingDate,
      startTime: startTime,
      endTime: endTime,
    };
    console.log("📤 Sending booking data:", bookingData);

    setSubmitting(true);
    try {
      const res = await seatService.createBooking(bookingData);
      console.log("✅ Booking response:", res);
      toast.success("Đặt chỗ thành công!");
      setSelectedSeat(null);
      setBookingInfo(null);
      fetchSeats();
    } catch (error) {
      console.error("❌ Booking error:", error.response?.data);
      toast.error(error.response?.data?.message || "Đặt chỗ thất bại");
    } finally {
      setSubmitting(false);
    }
  };
  // ================================================

  const formatDate = (date) => new Date(date).toLocaleDateString("vi-VN");

  if (loading) return <div className="p-6 text-center">Đang tải...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Đặt chỗ học tập</h1>

      {/* Form chọn ngày giờ */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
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
        <h2 className="text-lg font-semibold mb-4">Sơ đồ ghế</h2>
        <div className="grid grid-cols-6 gap-2">
          {seats.map((seat) => (
            <button
              key={seat._id}
              onClick={() => handleSeatClick(seat)}
              className={`p-3 rounded text-sm font-medium transition ${
                !seat.isAvailable
                  ? "bg-red-200 text-red-700 cursor-pointer hover:bg-red-300"
                  : selectedSeat?._id === seat._id
                    ? "bg-blue-600 text-white"
                    : "bg-green-100 hover:bg-green-200"
              }`}
            >
              {seat.seatNumber}
              {seat.type === "vip" && <span className="ml-1 text-xs">👑</span>}
              {!seat.isAvailable && <span className="ml-1 text-xs">🔒</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Thông tin chi tiết */}
      {selectedSeat && (
        <div className="bg-white rounded-lg shadow p-4">
          {!selectedSeat.isAvailable && bookingInfo ? (
            <>
              <h3 className="text-lg font-semibold mb-3 text-red-600">
                Ghế {selectedSeat.seatNumber} đã được đặt
              </h3>
              <div className="space-y-2">
                <p>
                  <strong>Ngày đặt:</strong>{" "}
                  {formatDate(bookingInfo.bookingDate)}
                </p>
                <p>
                  <strong>Thời gian:</strong> {bookingInfo.startTime} -{" "}
                  {bookingInfo.endTime}
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  ⚠️ Ghế này đã được đặt. Vui lòng chọn ghế hoặc khung giờ khác.
                </p>
              </div>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold mb-3">Thông tin đặt chỗ</h3>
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
              {calculateDuration() > 0 ? (
                <>
                  <p>Số giờ: {calculateDuration()} giờ</p>
                  <p className="text-xl font-bold text-blue-600 mt-2">
                    Tổng:{" "}
                    {(
                      calculateDuration() * selectedSeat.pricePerHour
                    ).toLocaleString()}
                    đ
                  </p>
                </>
              ) : (
                <p className="text-red-500 mt-2">
                  ⚠️ Vui lòng chọn khung giờ hợp lệ
                </p>
              )}
              <button
                onClick={handleBooking}
                disabled={submitting || !isTimeValid()}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Đang xử lý..." : "Xác nhận đặt chỗ"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SeatBooking;
