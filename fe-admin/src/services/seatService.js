import api from "./api";

const seatService = {
  // Get all rooms
  getRooms: async () => {
    try {
      const response = await api.get("/admin/seats/rooms");
      return response.data;
    } catch (error) {
      console.error("Error fetching rooms:", error);
      throw error;
    }
  },

  // Get seats by room
  getSeatsByRoom: async (roomId) => {
    try {
      const response = await api.get(`/admin/seats/room/${roomId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching seats:", error);
      throw error;
    }
  },

  // Get available seats
  getAvailableSeats: async (roomId, bookingDate, startTime, endTime) => {
    try {
      const response = await api.get("/admin/seats/available", {
        params: { roomId, bookingDate, startTime, endTime },
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching available seats:", error);
      throw error;
    }
  },

  // Create seat booking
  createBooking: async (bookingData) => {
    try {
      const response = await api.post("/admin/seats/book", bookingData);
      return response.data;
    } catch (error) {
      console.error("Error creating booking:", error);
      throw error;
    }
  },

  // Get all bookings
  getBookings: async (params = {}) => {
    try {
      const response = await api.get("/admin/seats/bookings", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching bookings:", error);
      throw error;
    }
  },

  // Cancel booking
  cancelBooking: async (id) => {
    try {
      const response = await api.patch(`/admin/seats/bookings/${id}/cancel`);
      return response.data;
    } catch (error) {
      console.error("Error canceling booking:", error);
      throw error;
    }
  },

  // Checkin
  checkin: async (id) => {
    try {
      const response = await api.patch(`/admin/seats/bookings/${id}/checkin`);
      return response.data;
    } catch (error) {
      console.error("Error checking in:", error);
      throw error;
    }
  },

  // Create room
  createRoom: async (roomData) => {
    try {
      const response = await api.post("/admin/seats/rooms", roomData);
      return response.data;
    } catch (error) {
      console.error("Error creating room:", error);
      throw error;
    }
  },
};

export default seatService;
