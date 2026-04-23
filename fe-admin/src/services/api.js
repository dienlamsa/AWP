import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});


// ================= TOKEN UTILS =================

export const authUtils = {
  setToken: (token) => {
    localStorage.setItem("adminToken", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  },

  getToken: () => {
    return localStorage.getItem("adminToken");
  },

  removeToken: () => {
    localStorage.removeItem("adminToken");
    delete api.defaults.headers.common["Authorization"];
  },

  initToken: () => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  },
};


// ================= INTERCEPTORS =================

api.interceptors.request.use(
  (config) => {
    const token = authUtils.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authUtils.removeToken();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);


// ================= AUTH API =================

export class AuthAPI {
  static async login(credentials) {
    const response = await api.post("/auth/login", credentials);
    const authData = response.data;

    authUtils.setToken(authData.token);

    return authData;
  }

  static async logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      authUtils.removeToken();
    }
  }

  static async getCurrentUser() {
    const response = await api.get("/auth/profile");
    return response.data.user;
  }
}


// ================= DASHBOARD API =================

export class DashboardAPI {

  // Lấy thống kê dashboard
  static async getStats() {
    const response = await api.get("/dashboard/stats");

    return response.data;
  }

  // Lấy danh sách sách mới thêm
  static async getRecentBooks() {
    const response = await api.get("/dashboard/recent-books");

    return response.data;
  }

  // Lấy danh sách người dùng mới
  static async getRecentUsers() {
    const response = await api.get("/dashboard/recent-users");

    return response.data;
  }

}


// ================= USERS API =================
export class UsersAPI {

  static async getUsers(params = {}) {
    const response = await api.get("/users", { params });

    return {
      users: response.data.users || [],
      pagination: response.data.pagination,
    };
  }
  static async getUserStats() {
    const res = await api.get("/users/stats");
    return res.data.statistics;
  }

  static async getUserById(userId) {
    const response = await api.get(`/users/${userId}`);
    return response.data.user;
  }

  static async createUser(data) {
    const response = await api.post("/users", data);
    return response.data.user;
  }

  static async updateUser(userId, data) {
    const response = await api.put(`/users/${userId}`, data);
    return response.data.user;
  }

  static async deleteUser(userId) { 
    await api.delete(`/users/${userId}`);
  }

  static async toggleUserStatus(userId, nextStatus) {
    const response = await api.put(`/users/${userId}`, {
      isActive: nextStatus,
    });

    return response.data.user;
  }

  static async updateUserRole(userId, role) {
    const response = await api.put(`/users/${userId}`, { role });
    return response.data.user;
  }

}

// ================= BOOKS API =================
export const BooksAPI = {
  getBooks: async () => {
    const res = await api.get("/books");
    return res.data;
  },

  getBookById: async (id) => {
    const res = await api.get(`/books/${id}`);
    return res.data;
  },

  createBook: async (data) => {
    const res = await api.post("/books", data);
    return res.data;
  },

  updateBook: async (id, data) => {
    const res = await api.put(`/books/${id}`, data);
    return res.data;
  },

  deleteBook: async (id) => {
    const res = await api.delete(`/books/${id}`);
    return res.data;
  },
};

// ================= BORROWS API =================
export const BorrowsAPI = {

  getBorrows: async () => {
    const res = await api.get("/borrows");
    return res.data;
  },

  getBorrow: async (id) => {
    const res = await api.get(`/borrows/${id}`);
    return res.data;
  },

  returnBook: async (id) => {
    const res = await api.put(`/borrows/return/${id}`);
    return res.data;
  },

  createBorrow: async (data) => {
    const res = await api.post("/borrows/admin-create", data);
    return res.data;
  },

  cancelBorrow: async (id) => {
    const res = await api.put(`/borrows/cancel/${id}`);
    return res.data;
  },
  pickupBorrow: async (id) => {
    const res = await api.put(`/borrows/pickup/${id}`);
    return res.data;
  },
};


// ================= ORDERS API =================
export const OrdersAPI = {

  getOrders: async (query = "") => {
    const res = await api.get(`/orders${query}`);
    return res.data;
  },

  getOrderById: async (id) => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  updateStatus: async (id, data) => {
    const res = await api.put(`/orders/${id}/status`, data);
    return res.data;
  },
  
  confirmPayment: async (id, note = "") => {
    const res = await api.put(`/orders/${id}/confirm-payment`, { note });
    return res.data;
  }

};

// ================= INIT TOKEN =================

authUtils.initToken();

export default api;