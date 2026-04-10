import axiosInstance from "./axiosInstance";

// ================= AUTH =================
export const AuthAPI = {
  login: (data) => axiosInstance.post("/auth/login", data),
  register: (data) => axiosInstance.post("/auth/register", data),
  getProfile: () => axiosInstance.get("/auth/profile"),
};

// ================= ORDERS =================
export const OrdersAPI = {
  createOrder: (data) => axiosInstance.post("/orders", data),
  getMyOrders: () => axiosInstance.get("/orders/my"),
  getOrderById: (id) => axiosInstance.get(`/orders/${id}`),
};

// ================= BOOKS =================
export const BookAPI = {
  getAll: () => axiosInstance.get("/books"),
  getHot: (limit) => axiosInstance.get(`/books?hot=true&limit=${limit}`),
  getById: (id) => axiosInstance.get(`/books/${id}`),
};

// ================= BORROWS =================
export const BorrowsAPI = {
  createBorrow: (data) => axiosInstance.post("/borrows", data),
  getMyBorrows: () => axiosInstance.get("/borrows/my"),
};

// THÊM DÒNG NÀY - export default cho seatService dùng
export default axiosInstance;
