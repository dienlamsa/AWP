const User = require("../models/User");


// ================= GET ALL USERS =================
const getAllUsers = async (req, res) => {
  try {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const role = req.query.role || "";
    const isActive = req.query.isActive;

    const skip = (page - 1) * limit;

    let query = {};

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } }
      ];
    }

    if (role) {
      query.role = role;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    const users = await User.find(query)
      .select("-password -resetPasswordToken -resetPasswordExpire")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({
      message: "Lấy danh sách người dùng thành công",
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách users" });
  }
};


// ================= USER STATS =================
const getUserStats = async (req, res) => {
  try {

    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });
    const adminUsers = await User.countDocuments({ role: "admin" });
    const regularUsers = await User.countDocuments({ role: "user" });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    res.json({
      statistics: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        adminUsers,
        regularUsers,
        newUsersLast30Days: newUsers
      }
    });

  } catch (error) {
    console.error("Get user stats error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy thống kê" });
  }
};


// ================= GET USER BY ID =================
const getUserById = async (req, res) => {
  try {

    const user = await User.findById(req.params.id)
      .select("-password -resetPasswordToken -resetPasswordExpire");

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy user" });
    }

    res.json({ user });

  } catch (error) {

    if (error.name === "CastError") {
      return res.status(400).json({ message: "ID user không hợp lệ" });
    }

    res.status(500).json({ message: "Lỗi server" });
  }
};


// ================= CREATE USER =================
const createUser = async (req, res) => {

  try {

    const {
      username,
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      studentId,
      dateOfBirth,
      role = "user"
    } = req.body;


    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Role không hợp lệ" });
    }

    const existEmail = await User.findOne({ email });
    if (existEmail) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    const existUsername = await User.findOne({ username });
    if (existUsername) {
      return res.status(400).json({ message: "Username đã tồn tại" });
    }


    const user = await User.create({
      username,
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      studentId,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      role
    });


    res.status(201).json({
      message: "Tạo user thành công",
      user
    });

  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({ message: "Lỗi server khi tạo user" });
  }
};


// ================= UPDATE USER =================
const updateUser = async (req, res) => {

  try {

    const {
      firstName,
      lastName,
      phoneNumber,
      studentId,
      dateOfBirth,
      avatar,
      role,
      isActive
    } = req.body;


    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy user" });
    }


    // ===== CHECK ROLE VALID =====
    if (role && !["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "Role không hợp lệ" });
    }


    // ===== CHECK ADMIN COUNT (DOWNGRADE) =====
    if (role === "user" && user.role === "admin") {

      const adminCount = await User.countDocuments({ role: "admin" });

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "Hệ thống phải có ít nhất 1 admin"
        });
      }

    }


    // ===== CHECK DISABLE ADMIN =====
    if (isActive === false && user.role === "admin") {

      const activeAdmin = await User.countDocuments({
        role: "admin",
        isActive: true
      });

      if (activeAdmin <= 1) {
        return res.status(400).json({
          message: "Phải có ít nhất 1 admin đang hoạt động"
        });
      }

    }


    // ===== UNIQUE CHECK =====
    if (studentId && studentId !== user.studentId) {

      const existStudent = await User.findOne({
        studentId,
        _id: { $ne: user._id }
      });

      if (existStudent) {
        return res.status(400).json({ message: "Mã sinh viên đã tồn tại" });
      }

    }


    if (phoneNumber && phoneNumber !== user.phoneNumber) {

      const existPhone = await User.findOne({
        phoneNumber,
        _id: { $ne: user._id }
      });

      if (existPhone) {
        return res.status(400).json({ message: "Số điện thoại đã tồn tại" });
      }

    }


    // ===== UPDATE FIELDS =====
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
    if (studentId !== undefined) user.studentId = studentId;
    if (avatar !== undefined) user.avatar = avatar;

    if (dateOfBirth !== undefined) {
      user.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    }

      if (role !== undefined) {
      user.role = role;
    }

if (isActive !== undefined) {
  user.isActive = Boolean(isActive);
}


    const updatedUser = await user.save();


    res.json({
      message: "Cập nhật user thành công",
      user: updatedUser
    });

  } catch (error) {

    if (error.name === "CastError") {
      return res.status(400).json({ message: "ID user không hợp lệ" });
    }

    console.error("Update user error:", error);

    res.status(500).json({ message: "Lỗi server khi cập nhật user" });
  }
};


// ================= DELETE USER =================
const deleteUser = async (req, res) => {

  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy user" });
    }


    // ===== CHECK ADMIN COUNT =====
    if (user.role === "admin") {

      const adminCount = await User.countDocuments({ role: "admin" });

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "Không thể xóa admin cuối cùng"
        });
      }

    }


    await User.findByIdAndDelete(req.params.id);


    res.json({
      message: "Xóa user thành công"
    });

  } catch (error) {

    if (error.name === "CastError") {
      return res.status(400).json({ message: "ID user không hợp lệ" });
    }

    res.status(500).json({ message: "Lỗi server khi xóa user" });
  }

};


module.exports = {
  getAllUsers,
  getUserStats,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};