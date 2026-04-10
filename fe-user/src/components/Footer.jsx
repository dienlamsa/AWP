import React, { memo } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const socialLinks = [
    {
      icon: "📘",
      name: "Facebook",
      url: "https://facebook.com",
      color: "#1877f2",
    },
    {
      icon: "📷",
      name: "Instagram",
      url: "https://instagram.com",
      color: "#e4405f",
    },
    {
      icon: "🐦",
      name: "Twitter",
      url: "https://twitter.com",
      color: "#1da1f2",
    },
    {
      icon: "▶️",
      name: "Youtube",
      url: "https://youtube.com",
      color: "#ff0000",
    },
  ];

  const quickLinks = [
    { name: "Trang chủ", path: "/" },
    { name: "Danh sách sách", path: "/books" },
    { name: "Đặt chỗ", path: "/seat-booking" },
    { name: "Sách nổi bật", path: "/featured" },
    { name: "Tin tức", path: "/news" },
  ];

  const supportInfo = [
    {
      type: "email",
      value: "support@awplibrary.com",
      label: "support@awplibrary.com",
    },
    { type: "phone", value: "1900 1234", label: "Hotline: 1900 1234" },
    {
      type: "time",
      value: "Thứ 2 - Thứ 7: 8:00 - 21:00",
      label: "Thứ 2 - Thứ 7: 8:00 - 21:00",
    },
    {
      type: "time",
      value: "Chủ nhật: 9:00 - 17:00",
      label: "Chủ nhật: 9:00 - 17:00",
    },
  ];

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* About Section */}
          <div className="footer-section">
            <h3 className="footer-title">
              <span className="title-icon">📚</span>
              <span>AWP Library</span>
            </h3>
            <p className="footer-description">
              Hệ thống quản lý thư viện trực tuyến hiện đại, mang đến trải
              nghiệm đọc sách tuyệt vời cho bạn.
            </p>
            <div className="footer-stats">
              <div className="stat-item">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Độc giả</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">5K+</span>
                <span className="stat-label">Đầu sách</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4 className="footer-subtitle">
              <span className="subtitle-icon">🔗</span>
              Liên kết nhanh
            </h4>
            <ul className="footer-links">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.path}
                    onClick={() => handleNavigation(link.path)}
                    className="footer-link"
                  >
                    <span className="link-icon">›</span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="footer-section">
            <h4 className="footer-subtitle">
              <span className="subtitle-icon">🎧</span>
              Hỗ trợ
            </h4>
            <ul className="footer-contact">
              {supportInfo.map((info, index) => (
                <li key={index}>
                  {info.type === "email" ? (
                    <a href={`mailto:${info.value}`} className="contact-link">
                      <span className="contact-icon">✉️</span>
                      {info.label}
                    </a>
                  ) : info.type === "phone" ? (
                    <a
                      href={`tel:${info.value.replace(/\s/g, "")}`}
                      className="contact-link"
                    >
                      <span className="contact-icon">📞</span>
                      {info.label}
                    </a>
                  ) : (
                    <span className="contact-text">
                      <span className="contact-icon">🕐</span>
                      {info.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Follow Us */}
          <div className="footer-section">
            <h4 className="footer-subtitle">
              <span className="subtitle-icon">📱</span>
              Theo dõi
            </h4>
            <div className="social-links">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  className="social-link"
                  aria-label={social.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ "--hover-color": social.color }}
                >
                  {social.icon}
                </a>
              ))}
            </div>
            <div className="newsletter">
              <p className="newsletter-text">Đăng ký nhận tin mới</p>
              <form
                className="newsletter-form"
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  type="email"
                  placeholder="Email của bạn"
                  className="newsletter-input"
                />
                <button type="submit" className="newsletter-btn">
                  Đăng ký
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="footer-bottom">
          <p className="copyright">
            © {currentYear} <strong>AWP Library</strong>. Tất cả quyền được bảo
            lưu.
          </p>
          <div className="footer-legal">
            <Link to="/terms" className="legal-link">
              Điều khoản sử dụng
            </Link>
            <span className="legal-separator">|</span>
            <Link to="/privacy" className="legal-link">
              Chính sách bảo mật
            </Link>
            <span className="legal-separator">|</span>
            <Link to="/sitemap" className="legal-link">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
