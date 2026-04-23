import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { QRCodeCanvas } from "qrcode.react";
import QRCode from "qrcode"; // Thêm import này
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

  // State cho thanh toán QR
  const [showPayment, setShowPayment] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [bankInfo, setBankInfo] = useState(null);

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
      console.error("Lỗi chi tiết:", error);
      toast.error("Không thể tải thông tin đặt chỗ");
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

  const totalAmount = selectedSeat
    ? calculateDuration() * selectedSeat.pricePerHour
    : 0;

  // Tạo QR thanh toán
  // Tạo QR thanh toán (rút gọn nội dung)
  const generatePaymentQR = async (bookingData) => {
    const totalAmount = calculateDuration() * selectedSeat.pricePerHour;

    // Chỉ lấy thông tin cần thiết, rút gọn tối đa
    const shortId = bookingData._id.slice(-6);
    const shortDate = bookingDate.slice(5); // "04-11"

    // Tạo chuỗi ngắn gọn, không dùng JSON
    const qrText = `AWP|${selectedSeat.seatNumber}|${totalAmount}|${shortDate}|${shortId}`;

    try {
      const qrCodeDataUrl = await QRCode.toDataURL(qrText);
      setQrCode(qrCodeDataUrl);
      setBankInfo({
        bankName: "Ngân hàng TMCP Quân Đội (MB)",
        accountNo: "0123456789",
        accountName: "AWP LIBRARY",
        content: `DATVE ${selectedSeat.seatNumber} ${shortDate}`,
      });
    } catch (err) {
      console.error("Lỗi tạo QR:", err);
      toast.error("Lỗi tạo mã QR");
    }
  };

  // Xử lý đặt chỗ và hiển thị thanh toán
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

      if (res.data && res.data.success) {
        // Lưu thông tin booking và hiển thị QR
        setCurrentBooking(res.data.data);
        await generatePaymentQR(res.data.data);
        setShowPayment(true); // Hiển thị modal thanh toán
      } else {
        toast.error(res.data?.message || "Đặt chỗ thất bại");
        setSubmitting(false);
      }
    } catch (error) {
      console.error("❌ Booking error:", error);
      if (error.response) {
        toast.error(
          error.response.data?.message || `Lỗi ${error.response.status}`,
        );
      } else if (error.request) {
        toast.error("Không thể kết nối đến server");
      } else {
        toast.error("Lỗi: " + error.message);
      }
      setSubmitting(false);
    }
  };

  // Xác nhận thanh toán (demo)
  const confirmPayment = async () => {
    toast.success("Thanh toán thành công!");
    setShowPayment(false);
    setSelectedSeat(null);
    setBookingInfo(null);
    setCurrentBooking(null);
    setQrCode(null);
    fetchSeats();
    setSubmitting(false);
  };

  const formatDate = (date) => new Date(date).toLocaleDateString("vi-VN");

  if (loading) return <div className="p-6 text-center">Đang tải...</div>;

  return (
    <div className="bg-[#FBEFEF] min-h-screen">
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
                {seat.type === "vip" && (
                  <span className="ml-1 text-xs">👑</span>
                )}
                {!seat.isAvailable && <span className="ml-1 text-xs">🔒</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Thông tin chi tiết */}
        {selectedSeat && !showPayment && (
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
                    ⚠️ Ghế này đã được đặt. Vui lòng chọn ghế hoặc khung giờ
                    khác.
                  </p>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold mb-3">
                  Thông tin đặt chỗ
                </h3>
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
                      Tổng: {totalAmount.toLocaleString()}đ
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

        {/* Modal thanh toán QR */}
        {showPayment && qrCode && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow p-6 max-w-md w-full mx-4">
              <h2 className="text-xl font-bold mb-4">Thanh toán đặt chỗ</h2>

              <div className="text-center">
                <div className="mb-4 p-4 bg-gray-100 rounded-lg inline-block">
                  <QRCodeCanvas value={qrCode} size={200} />
                </div>

                <div className="text-left mb-4 p-3 bg-gray-50 rounded">
                  <p className="font-semibold">Thông tin chuyển khoản:</p>
                  <p className="text-sm">Ngân hàng: {bankInfo?.bankName}</p>
                  <p className="text-sm">Số TK: {bankInfo?.accountNo}</p>
                  <p className="text-sm">Chủ TK: {bankInfo?.accountName}</p>
                  <p className="text-sm font-mono bg-yellow-100 p-1 rounded break-all">
                    Nội dung: {bankInfo?.content}
                  </p>
                  <p className="text-lg font-bold text-red-600 mt-2">
                    Số tiền: {totalAmount.toLocaleString()}đ
                  </p>
                </div>

                <p className="text-sm text-gray-500 mb-4">
                  * Đây là thanh toán giả lập (demo). Nhấn nút dưới để mô phỏng.
                </p>

                <button
                  onClick={confirmPayment}
                  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                >
                  ✅ Xác nhận đã thanh toán (Demo)
                </button>

                <button
                  onClick={() => {
                    setShowPayment(false);
                    setSubmitting(false);
                  }}
                  className="w-full mt-2 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeatBooking;
