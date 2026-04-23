import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import axios from "../services/axiosInstance";
import toast from "react-hot-toast";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const data = localStorage.getItem("userInfo");
    return data ? JSON.parse(data) : null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem("userToken");
  });
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("/auth/profile");
        setUser(res.data.user);
        localStorage.setItem("userInfo", JSON.stringify(res.data.user));
      } catch (err) {
        console.error("Lỗi khi lấy thông tin người dùng:", err);
        // Token không hợp lệ hoặc hết hạn → clear hết
        localStorage.removeItem("userToken");
        localStorage.removeItem("userInfo");
        setUser(null);
        setIsAuthenticated(false);
      }
    };

    if (localStorage.getItem("userToken")) {
      fetchProfile();
    }
  }, []);
  const [loading, _setLoading] = useState(false);

  // ================= LOGIN =================
  const login = async (username, password) => {
    try {
      const response = await axios.post("/auth/login", { identifier: username, password });
      const { token, user } = response.data;

      localStorage.setItem("userToken", token);
      localStorage.setItem("userInfo", JSON.stringify(user));
      setUser(user);
      setIsAuthenticated(true);

      // Báo CartProvider load giỏ hàng mới
      window.dispatchEvent(new Event("userAuthChanged"));

      toast.success("Đăng nhập thành công");
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || "Đăng nhập thất bại";
      toast.error(message);
      return { success: false, message };
    }
  };

  // ================= REGISTER =================
  const register = async (userData) => {
    try {
      const response = await axios.post("/auth/register", userData);

      const { token, user } = response.data;

      localStorage.setItem("userToken", token);
      localStorage.setItem("userInfo", JSON.stringify(user));

      setUser(user);
      setIsAuthenticated(true);

      toast.success("Đăng ký thành công");
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || "Đăng ký thất bại";
      toast.error(message);
      return { success: false, message };
    }
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userInfo");
    setUser(null);
    setIsAuthenticated(false);

    // Báo CartProvider clear giỏ hàng
    window.dispatchEvent(new Event("userAuthChanged"));

    toast.success("Đăng xuất thành công");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        setUser, // 👈 để Profile dùng
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;