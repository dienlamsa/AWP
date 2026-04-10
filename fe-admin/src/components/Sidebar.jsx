import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Book,
  ShoppingCart,
  BookOpen,
  Calendar,
  PlusCircle, // THÊM ICON CHO ĐẶT CHỖ ADMIN
} from "lucide-react";

export default function Sidebar() {
  return (
    <div className="w-64 bg-slate-900 text-white min-h-screen p-6">
      {/* Logo */}
      <h2 className="text-xl font-bold mb-8 text-purple-400">Library Admin</h2>

      {/* Menu */}
      <nav className="space-y-3">
        <Link
          to="/admin/dashboard"
          className="flex items-center gap-3 p-2 rounded hover:bg-slate-700"
        >
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        <Link
          to="/admin/users"
          className="flex items-center gap-3 p-2 rounded hover:bg-slate-700"
        >
          <Users size={18} />
          Users
        </Link>

        <Link
          to="/admin/books"
          className="flex items-center gap-3 p-2 rounded hover:bg-slate-700"
        >
          <Book size={18} />
          Books
        </Link>

        <Link
          to="/admin/borrows"
          className="flex items-center gap-3 p-2 rounded hover:bg-slate-700"
        >
          <BookOpen size={18} />
          Borrows
        </Link>

        <Link
          to="/admin/orders"
          className="flex items-center gap-3 p-2 rounded hover:bg-slate-700"
        >
          <ShoppingCart size={18} />
          Orders
        </Link>

        {/* Quản lý đặt chỗ */}
        <Link
          to="/admin/bookings"
          className="flex items-center gap-3 p-2 rounded hover:bg-slate-700"
        >
          <Calendar size={18} />
          Quản lý đặt chỗ
        </Link>

        {/* THÊM MENU ĐẶT CHỖ CHO KHÁCH (ADMIN) */}
        <Link
          to="/admin/admin-booking"
          className="flex items-center gap-3 p-2 rounded hover:bg-slate-700"
        >
          <PlusCircle size={18} />
          Đặt chỗ (Admin)
        </Link>
      </nav>
    </div>
  );
}
