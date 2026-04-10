import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../services/axiosInstance";
import { useAuth } from "../contexts/useAuth";
import "./Profile.css";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phoneNumber: user.phoneNumber || "",
        address: user.address || "",
      });
    }
  }, [user]);

  const [_errors, setErrors] = useState({});
  const validateProfile = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "Họ không được để trống";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Tên không được để trống";
    }

    if (formData.phoneNumber && !/^\d{10,11}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Số điện thoại không hợp lệ";
    }

    return newErrors;
  };

  const handleUpdateProfile = async (e) => {
  e.preventDefault();

  const validateErrors = validateProfile();
    if (Object.keys(validateErrors).length > 0) {
      setErrors(validateErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await api.put("/auth/profile", formData);
      const updatedUser = response.data.user;

      localStorage.setItem("userInfo", JSON.stringify(updatedUser));
      setUser(updatedUser);

      toast.success("Cập nhật thông tin thành công");
    } catch (error) {
      toast.error(error.response?.data?.message || "Cập nhật thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    setLoading(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success("Đổi mật khẩu thành công");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Đổi mật khẩu thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="container">
        <h1 className="page-title">Hồ sơ cá nhân</h1>

        <div className="profile-grid">
          <div className="profile-card">
            <h2>Thông tin cá nhân</h2>
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label>Tên đăng nhập</label>
                <input type="text" value={user?.username} disabled />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={user?.email} disabled />
              </div>
              <div className="form-group">
                <label>Họ (*)</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => {
                    setFormData({ ...formData, firstName: e.target.value });
                    setErrors((prev) => ({ ...prev, firstName: "" }));
                  }}
                  className={_errors.firstName ? "input-error" : ""}
                />
                {_errors.firstName && (
                  <p className="error-text">{_errors.firstName}</p>
                )}
              </div>
              <div className="form-group">
                <label>Tên (*)</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => {
                    setFormData({ ...formData, lastName: e.target.value });
                    setErrors((prev) => ({ ...prev, lastName: "" }));
                  }}
                   className={_errors.lastName ? "input-error" : ""}
                />
                {_errors.lastName && (
                  <p className="error-text">{_errors.lastName}</p>
                )}
              </div>
              <div className="form-group">
                <label>Số điện thoại</label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => {
                    setFormData({ ...formData, phoneNumber: e.target.value });
                    setErrors((prev) => ({ ...prev, phoneNumber: "" }));
                  }}
                  className={_errors.phoneNumber ? "input-error" : ""}
                />
                {_errors.phoneNumber && (
                  <p className="error-text">{_errors.phoneNumber}</p>
                )}
              </div>
              <div className="form-group">
                <label>Địa chỉ</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className={_errors.address ? "input-error" : ""}
                />
                {_errors.address && (
                  <p className="error-text">{_errors.address}</p>
                )}
              </div>
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? "Đang lưu..." : "Cập nhật"}
              </button>
            </form>
          </div>

          <div className="profile-card">
            <h2>Đổi mật khẩu</h2>
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label>Mật khẩu hiện tại</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Mật khẩu mới</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Xác nhận mật khẩu</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? "Đang xử lý..." : "Đổi mật khẩu"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
