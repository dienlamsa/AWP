import axios from "./axiosInstance";

// ================= AUTH =================
export const AuthAPI = {
  login: (data) => axios.post("/auth/login", data),
  register: (data) => axios.post("/auth/register", data),
  getProfile: () => axios.get("/auth/profile"),
};

// ================= ORDERS =================
export const OrdersAPI = {
  createOrder: (data) => axios.post("/orders", data),
  getMyOrders: () => axios.get("/orders/my"),
  getOrderById: (id) => axios.get(`/orders/${id}`),
  userConfirmPayment: (id, data) =>
    axios.put(`/orders/${id}/user-confirm-payment`, data),
};

// ================= BOOKS =================
export const BookAPI = {
  getAll: () => axios.get("/books"),
  getHot: (limit) => axios.get(`/books?hot=true&limit=${limit}`),
  getById: (id) => axios.get(`/books/${id}`),
};

// ================= BORROWS =================
export const BorrowsAPI = {
  createBorrow: (data) => axios.post("/borrows", data),
  getMyBorrows: () => axios.get("/borrows/my"),
};

// ================= CART =================
export const CartAPI = {
  get: () => axios.get("/cart"),
  add: (data) => axios.post("/cart/add", data),
  update: (bookId, data) => axios.put(`/cart/item/${bookId}`, data),
  remove: (bookId) => axios.delete(`/cart/item/${bookId}`),
  clear: () => axios.delete("/cart/clear"),
};
export default axios;
