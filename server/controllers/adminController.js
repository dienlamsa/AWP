const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { generateToken } = require("../middleware/auth");
const { sendResetPasswordEmail } = require("../utils/emailService"); // ⬅️ SỬA ĐƯỜNG DẪN

// Đăng ký tài khoản
const registerUser = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      dateOfBirth,
      address,
    } = req.body;

    const existingUserEmail = await User.findOne({ email });
    if (existingUserEmail) {
      return res.status(400).json({ message: "Email đã được sử dụng" });
    }

    const existingUserUsername = await User.findOne({ username });
    if (existingUserUsername) {
      return res.status(400).json({ message: "Username đã được sử dụng" });
    }

    if (phoneNumber) {
      const existingUserPhone = await User.findOne({ phoneNumber });
      if (existingUserPhone) {
        return res
          .status(400)
          .json({ message: "Số điện thoại đã được sử dụng" });
      }
    }

    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      dateOfBirth,
      address,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      message: "Đăng ký thành công",
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Lỗi server khi đăng ký" });
  }
};

// Đăng nhập
const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }

    let user;
    if (identifier.includes("@")) {
      user = await User.findOne({ email: identifier.toLowerCase() }).select(
        "+password",
      );
    } else {
      user = await User.findOne({ username: identifier }).select("+password");
    }

    if (!user) {
      return res
        .status(401)
        .json({ message: "Email hoặc mật khẩu không đúng" });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: "Tài khoản đã bị vô hiệu hóa" });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res
        .status(401)
        .json({ message: "Email hoặc mật khẩu không đúng" });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      message: "Đăng nhập thành công",
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Lỗi server khi đăng nhập" });
  }
};

// Xem thông tin profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ message: "Lấy thông tin profile thành công", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Cập nhật profile
const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, dateOfBirth, address } =
      req.body;

    if (email && email !== req.user.email) {
      const existingUser = await User.findOne({
        email,
        _id: { $ne: req.user._id },
      });
      if (existingUser) {
        return res.status(400).json({ message: "Email đã được sử dụng" });
      }
    }

    if (phoneNumber && phoneNumber !== req.user.phoneNumber) {
      const existingUser = await User.findOne({
        phoneNumber,
        _id: { $ne: req.user._id },
      });
      if (existingUser) {
        return res
          .status(400)
          .json({ message: "Số điện thoại đã được sử dụng" });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { firstName, lastName, email, phoneNumber, dateOfBirth, address },
      { new: true, runValidators: true },
    );

    res.json({ message: "Cập nhật thành công", user });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Đổi mật khẩu
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: "Đổi mật khẩu thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ==================== QUÊN MẬT KHẨU ====================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("📧 Forgot password for:", email);

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "Email không tồn tại trong hệ thống" });
    }

    // Tạo token ngẫu nhiên
    const resetToken = crypto.randomBytes(32).toString("hex");
    console.log("🔑 Token created:", resetToken);

    // Lưu token vào database
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 3600000; // 1 giờ
    await user.save();

    console.log("💾 Token saved to DB");

    // Gửi email
    const emailSent = await sendResetPasswordEmail(
      user.email,
      resetToken,
      user.username,
    );

    if (emailSent.success) {
      res.json({ message: "Email đặt lại mật khẩu đã được gửi" });
    } else {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      res.status(500).json({ message: "Không thể gửi email" });
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ==================== RESET MẬT KHẨU ====================
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    console.log("🔐 Reset password with token:", token);

    // Tìm user theo token (chưa hết hạn)
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    console.log("👤 User found:", user ? user.email : "NOT FOUND");

    if (!user) {
      return res
        .status(400)
        .json({ message: "Token không hợp lệ hoặc đã hết hạn" });
    }

    // Cập nhật mật khẩu mới
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    console.log("✅ Password reset successfully for:", user.email);
    res.json({ message: "Đặt lại mật khẩu thành công" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// Đăng xuất
const logoutUser = async (req, res) => {
  res.json({ message: "Đăng xuất thành công" });
};

// Upload avatar
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Vui lòng chọn file" });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true },
    ).select("-password");

    res.json({ success: true, message: "Upload thành công", user, avatarUrl });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  logoutUser,
  uploadAvatar,
};
