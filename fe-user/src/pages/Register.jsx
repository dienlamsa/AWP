import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthAPI } from "../services/authAPI";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});

    try {
      const res = await AuthAPI.register(form);

      localStorage.setItem("userToken", res.token);
      localStorage.setItem("userInfo", JSON.stringify(res.user));

      navigate("/");
      window.location.reload();

    } catch (err) {
      const data = err.response?.data;

      if (data?.errors) {
        const newErrors = {};
        data.errors.forEach((e) => {
          newErrors[e.path] = e.msg;
        });
        setErrors(newErrors);
      } else {
        setErrors({ general: data?.message || "Đăng ký thất bại" });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">

      <form className="bg-white p-6 rounded shadow w-96 space-y-3" onSubmit={handleSubmit}>

        <h2 className="text-xl font-bold text-center">Đăng ký</h2>

        {errors.general && (
          <p className="text-red-500 text-sm text-center">{errors.general}</p>
        )}

        {/* USERNAME */}
        <div>
          <label>Username</label>
          <input
            placeholder="Username"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
          {errors.username && (
            <p className="text-red-500 text-sm">{errors.username}</p>
          )}
        </div>

        {/* EMAIL */}
        <div>
          <label>Email</label>
          <input
            placeholder="Email"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {errors.email && (
            <p className="text-red-500 text-sm">{errors.email}</p>
          )}
        </div>

        {/* PASSWORD */}
        <div>
          <label>Mật khẩu</label>
          <input
            type="password"
            placeholder="Password"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {errors.password && (
            <p className="text-red-500 text-sm">{errors.password}</p>
          )}
        </div>

        {/* FIRST NAME */}
        <div>
          <label>Họ</label>
          <input
            placeholder="First Name"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />
          {errors.firstName && (
            <p className="text-red-500 text-sm">{errors.firstName}</p>
          )}
        </div>

        {/* LAST NAME */}
        <div>
          <label>Tên</label>
          <input
            placeholder="Last Name"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />
          {errors.lastName && (
            <p className="text-red-500 text-sm">{errors.lastName}</p>
          )}
        </div>
        <div>
          <label>Số điện thoại</label>
          <input
            placeholder="Số điện thoại"
            className="border p-2 w-full"
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
          />
          {errors.phoneNumber && (
            <p className="text-red-500 text-sm">{errors.phoneNumber}</p>
          )}
        </div>

        <button className="w-full bg-green-600 text-white py-2 rounded">
          Đăng ký
        </button>

        <p className="text-sm text-center">
          Đã có tài khoản?{" "}
          <Link to="/login" className="text-indigo-600">
            Đăng nhập
          </Link>
        </p>

      </form>
    </div>
  );
}