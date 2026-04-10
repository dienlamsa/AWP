import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import axios from "../services/axiosInstance";
import toast from "react-hot-toast";

const AuthProvider = ({ children }) => {
  // Xử lý an toàn khi lấy dữ liệu từ localStorage
  const getUserFromStorage = () => {
    try {
      const userInfo = localStorage.getItem("userInfo");
      if (userInfo && userInfo !== "undefined" && userInfo !== "null") {
        return JSON.parse(userInfo);
      }
    } catch (error) {
      console.error("Error parsing userInfo:", error);
      localStorage.removeItem("userInfo");
    }
    return null;
  };

  const [user, setUser] = useState(getUserFromStorage);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token = localStorage.getItem("userToken");
    return token && token !== "undefined" && token !== "null";
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("userToken");
      if (!token || token === "undefined" || token === "null") {
        return;
      }

      try {
        setLoading(true);
        const res = await axios.get("/auth/profile");
        if (res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem("userInfo", JSON.stringify(res.data.user));
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.log("Không load được profile", err);
        // Token không hợp lệ, xóa localStorage
        localStorage.removeItem("userToken");
        localStorage.removeItem("userInfo");
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchProfile();
    }
  }, []); // Chỉ chạy 1 lần khi mount

  // ================= LOGIN =================
  const login = async (username, password) => {
    try {
      const response = await axios.post("/auth/login", {
        identifier: username,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("userToken", token);
      localStorage.setItem("userInfo", JSON.stringify(user));

      setUser(user);
      setIsAuthenticated(true);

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
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
