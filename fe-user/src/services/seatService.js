import api from "./api";

const seatService = {
  getAvailableSeats: (bookingDate, startTime, endTime) =>
    api.get(
      `/seat-booking/available-seats?bookingDate=${bookingDate}&startTime=${startTime}&endTime=${endTime}`,
    ),

  getSeatBookings: (seatId, bookingDate, startTime, endTime) =>
    api.get(
      `/seat-booking/seat/${seatId}/bookings?bookingDate=${bookingDate}&startTime=${startTime}&endTime=${endTime}`,
    ),

  createBooking: (data) => api.post("/seat-booking/bookings", data),

  getMyBookings: () => api.get("/seat-booking/my-bookings"),

  cancelUserBooking: (bookingId) =>
    api.delete(`/seat-booking/bookings/${bookingId}`), // ← THÊM DÒNG NÀY
};

export default seatService;
