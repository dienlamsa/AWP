import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UsersAPI } from "../services/api";
import { toast } from "react-toastify";

const CreateUser = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
    dateOfBirth: "",
    role: "user",
  });

  // ERROR STATE
  const [errors, setErrors] = useState({});

  const onChange = (e) => {
    const { name, value } = e.target;

    setForm((f) => ({ ...f, [name]: value }));

    // clear lỗi khi user sửa
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // VALIDATE TRẢ VỀ OBJECT
  const validate = () => {
    const newErrors = {};

    const username = form.username?.trim() || "";
    if (!username || username.length < 3)
      newErrors.username = "Ít nhất 3 ký tự";

    if (username.length > 30)
      newErrors.username = "Không quá 30 ký tự";

    const email = (form.email || "").trim().toLowerCase();
    if (!email) newErrors.email = "Email không hợp lệ";

    const pwd = form.password || "";
    if (pwd.length < 6)
      newErrors.password = "Tối thiểu 6 ký tự";

    if (!form.firstName)
      newErrors.firstName = "Bắt buộc";

    if (!form.lastName)
      newErrors.lastName = "Bắt buộc";

    if (form.phoneNumber && !/^\d{10,11}$/.test(form.phoneNumber))
      newErrors.phoneNumber = "Sai định dạng";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validateErrors = validate();

    if (Object.keys(validateErrors).length > 0) {
      setErrors(validateErrors);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        email: form.email.trim().toLowerCase(),
        username: form.username.trim(),
      };

      if (!payload.phoneNumber) delete payload.phoneNumber;
      if (!payload.studentId) delete payload.studentId;
      if (!payload.dateOfBirth) delete payload.dateOfBirth;

      await UsersAPI.createUser(payload);

      toast.success("Tạo người dùng thành công");
      navigate("/admin/users");

    } catch (e) {
        console.log(e.response?.data);
        const msg = e.response?.data?.message;
        const data = e.response?.data;

        if (data?.errors) {
          data.errors.forEach(err => {
            console.log(err);
          })
        }
        if (msg) {
          const lower = msg.toLowerCase();

          // map lỗi về field
          if (lower.includes("email")) {
            setErrors((prev) => ({ ...prev, email: msg }));
          } 
          else if (lower.includes("username")) {
            setErrors((prev) => ({ ...prev, username: msg }));
          } 
          else if (lower.includes("mật khẩu") || lower.includes("password")) {
            setErrors((prev) => ({ ...prev, password: msg }));
          } 
          else if (lower.includes("số điện thoại")) {
            setErrors((prev) => ({ ...prev, phoneNumber: msg }));
          } 
          else {
            // lỗi không rõ field → show toast
            toast.error(msg);
          }
        } else {
          toast.error("Không thể tạo user");
        }
    } finally {
      setLoading(false);
    }
  };

  // UI helper
  const inputClass = (field) =>
    `w-full px-3 py-2 border rounded-lg ${
      errors[field] ? "border-red-500" : ""
    }`;

  const errorText = (field) =>
    errors[field] && (
      <p className="text-red-500 text-xs mt-1">{errors[field]}</p>
    );

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tạo người dùng</h1>

        <Link to="/admin/users" className="px-3 py-2 border rounded">
          Quay lại
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-6">

        {/* ACCOUNT */}
        <div className="grid md:grid-cols-2 gap-4">

          <div>
            <label>Tên đăng nhập</label>
            <input 
              name="username" 
              value={form.username} 
              onChange={onChange} 
              className={inputClass("username")} />
            {errorText("username")}
          </div>

          <div>
            <label>Email</label>
            <input 
              name="email" 
              value={form.email} 
              onChange={onChange} 
              className={inputClass("email")} />
            {errorText("email")}
          </div>

          <div>
            <label>Mật khẩu</label>
            <input 
              type="password" 
              name="password" 
              value={form.password} 
              onChange={onChange} 
              className={inputClass("password")} />
            {errorText("password")}
          </div>

          <div>
            <label>Vai trò</label>
            <select 
              name="role" 
              value={form.role} 
              onChange={onChange} 
              className="w-full px-3 py-2 border rounded-lg">
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>

        </div>

        {/* PROFILE */}
        <div className="grid md:grid-cols-2 gap-4">

          <div>
            <label>Họ</label>
            <input 
              name="firstName" 
              value={form.firstName} 
              onChange={onChange} 
              className={inputClass("firstName")} />
            {errorText("firstName")}
          </div>

          <div>
            <label>Tên</label>
            <input 
              name="lastName" 
              value={form.lastName} 
              onChange={onChange} 
              className={inputClass("lastName")} />
            {errorText("lastName")}
          </div>

          <div>
            <label>SĐT</label>
            <input 
              name="phoneNumber" 
              value={form.phoneNumber} 
              onChange={onChange} 
              className={inputClass("phoneNumber")} />
            {errorText("phoneNumber")}
          </div>


          <div>
            <label>Ngày sinh</label>
            <input 
              type="date" 
              name="dateOfBirth" 
              value={form.dateOfBirth} 
              onChange={onChange} 
              className="w-full px-3 py-2 border rounded-lg" />
          </div>

        </div>

        <div className="flex justify-end gap-3">
          <Link to="/admin/users" className="px-4 py-2 border rounded">
            Hủy
          </Link>

          <button
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded"
          >
            {loading ? "Đang tạo..." : "Tạo user"}
          </button>
        </div>

      </form>

    </div>
  );
};

export default CreateUser;