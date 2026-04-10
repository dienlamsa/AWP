import * as api from "./api"; // import tất cả

const seatService = {
  // Admin
  getSeats: () => api.get("/seat-booking/admin/seats"),
  createSeat: (data) => api.post("/seat-booking/admin/seats", data),
  getBookings: () => api.get("/seat-booking/admin/bookings"),
  cancelBooking: (id) => api.delete(`/seat-booking/admin/bookings/${id}`),
};

export default seatService;
