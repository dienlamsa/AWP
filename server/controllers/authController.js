const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { generateToken } = require("../middleware/auth");
const { sendResetPasswordEmail } = require("../utils/emailService");

// ==================== ĐĂNG KÝ ====================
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
    if (error.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: Object.values(error.errors)[0].message });
    }
    res.status(500).json({ message: error.message });
  }
};

// ==================== ĐĂNG NHẬP ====================
const loginUser = async (req, res) => {
  try {
    const { identifier, password, email } = req.body;
    const identifierInput = identifier ?? email;
    const trimmedIdentifier = identifierInput?.trim();

    if (!trimmedIdentifier) {
      return res
        .status(400)
        .json({ message: "Email hoặc tên đăng nhập là bắt buộc" });
    }

    let user;
    if (trimmedIdentifier.includes("@")) {
      user = await User.findOne({
        email: trimmedIdentifier.toLowerCase(),
      }).select("+password");
    } else {
      user = await User.findOne({ username: trimmedIdentifier }).select(
        "+password",
      );
    }

    if (!user) {
      return res
        .status(401)
        .json({ message: "Thông tin đăng nhập hoặc mật khẩu không đúng" });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: "Tài khoản đã bị vô hiệu hóa" });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res
        .status(401)
        .json({ message: "Thông tin đăng nhập hoặc mật khẩu không đúng" });
    }

    await User.updateOne(
      { _id: user._id },
      { $set: { lastLogin: new Date() } },
    );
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

// ==================== PROFILE ====================
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ message: "Lấy thông tin profile thành công", user });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy thông tin profile" });
  }
};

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
        return res
          .status(400)
          .json({ message: "Email đã được sử dụng bởi tài khoản khác" });
      }
    }

    if (phoneNumber && phoneNumber !== req.user.phoneNumber) {
      const existingUser = await User.findOne({
        phoneNumber,
        _id: { $ne: req.user._id },
      });
      if (existingUser) {
        return res.status(400).json({
          message: "Số điện thoại đã được sử dụng bởi tài khoản khác",
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { firstName, lastName, email, phoneNumber, dateOfBirth, address },
      { new: true, runValidators: true },
    );

    res.json({ message: "Cập nhật profile thành công", user });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Lỗi server khi cập nhật profile" });
  }
};

// ==================== ĐỔI MẬT KHẨU ====================
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: "Đổi mật khẩu thành công" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Lỗi server khi đổi mật khẩu" });
  }
};

// ==================== QUÊN MẬT KHẨU ====================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy tài khoản với email này" });
    }

    if (!user.isActive) {
      return res.status(400).json({ message: "Tài khoản đã bị vô hiệu hóa" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000;
    await user.save();

    const emailResult = await sendResetPasswordEmail(
      user.email,
      resetToken,
      user.username,
    );

    if (emailResult.success) {
      res.json({ message: "Email reset mật khẩu đã được gửi thành công" });
    } else {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      res.status(500).json({ message: "Không thể gửi email reset mật khẩu" });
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
    console.log("=== RESET PASSWORD ===");
    console.log("Token nhận từ body:", token);
    console.log("Type of token:", typeof token);
    console.log("Length:", token?.length);

    // Tìm user theo token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    console.log("User tìm thấy:", user ? user.email : "KHÔNG");

    if (!user) {
      // Kiểm tra token có tồn tại trong DB không (kể cả hết hạn)
      const anyUser = await User.findOne({ resetPasswordToken: token });
      console.log(
        "Token tồn tại trong DB?",
        anyUser ? "CÓ nhưng hết hạn" : "KHÔNG",
      );
      return res
        .status(400)
        .json({ message: "Token không hợp lệ hoặc đã hết hạn" });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ message: "Đặt lại mật khẩu thành công" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ==================== ĐĂNG XUẤT ====================
const logoutUser = async (req, res) => {
  try {
    res.json({ message: "Đăng xuất thành công" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Lỗi server khi đăng xuất" });
  }
};

// ==================== UPLOAD AVATAR ====================
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Vui lòng chọn file hình ảnh" });
    }

    const userId = req.user.id;
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      userId,
      { avatar: avatarUrl },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    res.status(200).json({
      success: true,
      message: "Cập nhật avatar thành công",
      user: user,
      avatarUrl: avatarUrl,
    });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({ message: "Lỗi server khi upload avatar" });
  }
};

// ==================== EXPORT ====================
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
