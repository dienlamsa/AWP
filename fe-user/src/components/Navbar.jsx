import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {useCart} from "../contexts/useCart";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems } = useCart();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const dropdownRef = useRef();

  // Lấy user an toàn (fix lỗi undefined JSON)
  let user = null;
  try {
    const stored = localStorage.getItem("userInfo");
    user = stored && stored !== "undefined" ? JSON.parse(stored) : null;
  } catch {
    user = null;
  }

  // click ngoài → đóng dropdown
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const linkClass = (path) =>
    `cursor-pointer ${
      location.pathname === path
        ? "text-red-500"
        : "hover:text-black text-gray-600"
    }`;

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  return (
    <div className="border-b bg-white relative">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* LOGO */}
        <Link to="/" className="text-2xl font-bold text-gray-800">
          📚 Book Haven
        </Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex gap-8 font-medium">
          <Link to="/" className={linkClass("/")}>Trang chủ</Link>
          <Link to="/seat-bookings" className={linkClass("/seat-booking")}>Đặt chỗ</Link>
          <Link to="/books" className={linkClass("/books")}>Sách</Link>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center gap-4">
          {/* CART ICON */}
            <Link to="/cart" className="relative p-2">
              <span className="text-2xl">🛒</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>
          {/* USER */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg"
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center">
                  {user.lastName?.[0] || user.firstName?.[0] || "U"}
                </div>

                {/* TÊN (không phải họ) */}
                <span>
                  {user.lastName || user.firstName || "User"}
                </span>

                {/* ICON MŨI TÊN */}
                <svg
                  className={`w-4 h-4 transition-transform ${
                    isDropdownOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* DROPDOWN */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg border z-50">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    👤 Hồ sơ
                  </Link>

                  <Link
                    to="/my-borrows"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    📖 Sách mượn
                  </Link>
                  <Link
                    to="/my-purchases"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    💰 Lịch sử mua
                  </Link>

                  <Link
                    to="/my-seat-bookings"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    💺 Đặt chỗ
                  </Link>
                  <div className="border-t border-gray-300 my-2"></div>
                
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-500"
                  >
                    🚪 Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600"
            >
              Đăng nhập
            </Link>
          )}

          {/* MOBILE BUTTON */}
          <button
            className="md:hidden text-2xl"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            ☰
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t px-6 py-4 space-y-3">
          <Link to="/" onClick={() => setIsMenuOpen(false)}>Trang chủ</Link>
          <Link to="/booking" onClick={() => setIsMenuOpen(false)}>Đặt chỗ</Link>
          <Link to="/borrow" onClick={() => setIsMenuOpen(false)}>Mượn sách</Link>
          <Link to="/buy" onClick={() => setIsMenuOpen(false)}>Mua sách</Link>

          {user ? (
            <>
              <Link to="/profile">👤 Hồ sơ</Link>
              <button onClick={handleLogout} className="text-red-500">
                🚪 Đăng xuất
              </button>
            </>
          ) : (
            <Link to="/login">Đăng nhập</Link>
          )}
        </div>
      )}
    </div>
  );
}