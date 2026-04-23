// server/utils/emailService.js
const nodemailer = require("nodemailer");

// Cấu hình transporter gửi email (dùng Gmail)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Gửi email đặt lại mật khẩu
 * @param {string} toEmail - Email người nhận
 * @param {string} resetToken - Token đặt lại mật khẩu
 * @param {string} username - Tên người dùng
 */
const sendResetPasswordEmail = async (toEmail, resetToken, username) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: `"AWP Library" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "🔐 Đặt lại mật khẩu - AWP Library",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Đặt lại mật khẩu</title>
        <style>
          body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; }
          .header { background: linear-gradient(135deg, #3b82f6, #1e40af); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .button { display: inline-block; padding: 12px 30px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .button:hover { background-color: #2563eb; }
          .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
          .warning { color: #ef4444; font-size: 12px; margin-top: 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📚 AWP Library</h1>
          </div>
          <div class="content">
            <p>Xin chào <strong>${username}</strong>,</p>
            <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn tại <strong>AWP Library</strong>.</p>
            <p>Vui lòng click vào nút bên dưới để đặt lại mật khẩu:</p>
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Đặt lại mật khẩu</a>
            </div>
            <p>Hoặc copy link dưới đây vào trình duyệt:</p>
            <p style="background: #f1f5f9; padding: 10px; border-radius: 5px; word-break: break-all;">
              <a href="${resetUrl}" style="color: #3b82f6;">${resetUrl}</a>
            </p>
            <p class="warning">⚠️ Link này có hiệu lực trong <strong>1 giờ</strong>. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 AWP Library. Hệ thống quản lý thư viện trực tuyến.</p>
            <p>Mọi thắc mắc vui lòng liên hệ: support@awplibrary.com</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email reset password sent to ${toEmail}`);
    return { success: true };
  } catch (error) {
    console.error("❌ Error sending email:", error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendResetPasswordEmail };
