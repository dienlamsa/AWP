import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthAPI } from "../services/api";
import {
  ArrowPathIcon,
  EyeIcon,
  EyeSlashIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";

const LoginPage = ({ onLogin = () => {} }) => {
  const [credentials, setCredentials] = useState({
    identifier: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await AuthAPI.login(credentials);

      onLogin(result.token);

      toast.success("Đăng nhập thành công!");

      navigate("/admin/dashboard");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Đăng nhập thất bại";

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-500 to-blue-700 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-2xl p-8">

        <div className="text-center mb-6">
          <div className="mx-auto h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Squares2X2Icon className="h-8 w-8 text-blue-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900">
            Đăng nhập Admin
          </h2>

          <p className="text-gray-500 mt-1">
            Hệ thống quản lý thư viện
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <input
            name="identifier"
            type="text"
            placeholder="Email hoặc tên đăng nhập"
            value={credentials.identifier}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />

          <div className="relative">

            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Mật khẩu"
              value={credentials.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-gray-400"
            >
              {showPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 rounded-lg text-white bg-blue-600 hover:bg-blue-700"
          >
            {loading ? (
              <>
                <ArrowPathIcon className="animate-spin h-5 w-5 mr-2" />
                Đang đăng nhập...
              </>
            ) : (
              "Đăng nhập"
            )}
          </button>

        </form>
      </div>
    </div>
  );
};

export default LoginPage;