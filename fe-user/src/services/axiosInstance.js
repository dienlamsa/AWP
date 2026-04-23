import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Thêm token (TRỪ reset-password)
axiosInstance.interceptors.request.use(
  (config) => {
    // Bỏ qua thêm token cho route reset-password
    if (config.url && config.url.includes("/reset-password")) {
      return config;
    }
    const token = localStorage.getItem("userToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor - Xử lý lỗi
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config.url.includes("/auth/login") &&
      !error.config.url.includes("/reset-password") // Bỏ qua xử lý lỗi cho reset-password
    ) {
      localStorage.removeItem("userToken");
      localStorage.removeItem("userInfo");

      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
