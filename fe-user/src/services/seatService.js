import axios from "./axiosInstance";

const seatService = {
  getAvailableSeats: (bookingDate, startTime, endTime) =>
    axios.get(
      `/seat-bookings/available-seats?bookingDate=${bookingDate}&startTime=${startTime}&endTime=${endTime}`
    ),

  getSeatBookings: (seatId, bookingDate, startTime, endTime) =>
    axios.get(
      `/seat-bookings/seat/${seatId}/bookings?bookingDate=${bookingDate}&startTime=${startTime}&endTime=${endTime}`
    ),

  createBooking: (data) =>
    axios.post("/seat-bookings/bookings", data),

  getMyBookings: () =>
    axios.get("/seat-bookings/my-bookings"),

  cancelUserBooking: (bookingId) =>
    axios.delete(`/seat-bookings/bookings/${bookingId}`),
};

export default seatService;