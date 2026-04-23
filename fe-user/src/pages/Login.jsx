import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthAPI } from "../services/authAPI";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    identifier: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // validate FE
    const newErrors = {};
    if (!form.identifier)
      newErrors.identifier = "Vui lòng nhập email hoặc username";
    if (!form.password) newErrors.password = "Vui lòng nhập mật khẩu";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const res = await AuthAPI.login(form);

      localStorage.setItem("userToken", res.data.token);
      localStorage.setItem("userInfo", JSON.stringify(res.data.user));

      navigate("/");
    } catch (err) {
      const message = err.response?.data?.message;

      if (message === "Thông tin đăng nhập hoặc mật khẩu không đúng") {
        setErrors({
          password: "Sai mật khẩu hoặc tài khoản",
        });
      } else if (message) {
        setErrors({ general: message });
      } else {
        setErrors({ general: "Lỗi server" });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow w-96 space-y-4"
      >
        <h2 className="text-xl font-bold text-center">Đăng nhập</h2>

        {errors.general && (
          <p className="text-red-500 text-sm text-center">{errors.general}</p>
        )}

        {/* IDENTIFIER */}
        <div>
          <label>Email hoặc username</label>
          <input
            placeholder="Nhập vào Email hoặc username"
            className={`w-full border p-2 rounded ${errors.identifier ? "border-red-500" : ""}`}
            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
          />
          {errors.identifier && (
            <p className="text-red-500 text-sm">{errors.identifier}</p>
          )}
        </div>

        {/* PASSWORD */}
        <div>
          <label>Mật khẩu</label>
          <input
            type="password"
            placeholder="Nhập vào Mật khẩu"
            className={`w-full border p-2 rounded ${errors.password ? "border-red-500" : ""}`}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {errors.password && (
            <p className="text-red-500 text-sm">{errors.password}</p>
          )}
        </div>

        {/* Thêm link Quên mật khẩu */}
        <div className="text-right">
          <Link
            to="/forgot-password"
            className="text-sm text-indigo-600 hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <button className="w-full bg-indigo-600 text-white py-2 rounded">
          Đăng nhập
        </button>

        <p className="text-sm text-center">
          Chưa có tài khoản?{" "}
          <Link to="/register" className="text-indigo-600">
            Đăng ký
          </Link>
        </p>
      </form>
    </div>
  );
}
