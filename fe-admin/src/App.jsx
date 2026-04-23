import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Books from "./pages/Books";
import Borrows from "./pages/Borrows";
import Orders from "./pages/Orders";
import AdminLayout from "./layouts/AdminLayout";
import EditUser from "./pages/EditUser";
import CreateUser from "./pages/CreateUser";
import CreateBook from "./pages/CreateBook";
import EditBook from "./pages/EditBook";
import CreateBorrow from "./pages/CreateBorrow";
import BorrowDetail from "./pages/BorrowDetail";
import OrderDetail from "./pages/OrderDetail";
import BookDetail from "./pages/BookDetail";
import SeatBookingManagement from "./pages/SeatBookingManagement";
import AdminSeatBooking from "./pages/AdminSeatBooking";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Login */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Admin layout */}
        <Route path="/admin" element={<AdminLayout />}>

          <Route index element={<Navigate to="dashboard" />} />

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="books" element={<Books />} />
          <Route path="books/create" element={<CreateBook />} />
          <Route path="books/:bookId/edit" element={<EditBook />} />
          <Route path="borrows" element={<Borrows />} />
          <Route path="orders" element={<Orders />} />
          <Route path="users/:userId" element={<EditUser />} />
          <Route path="users/create" element={<CreateUser />} />
          <Route path="users/:userId/edit" element={<EditUser />} />
          <Route path="/admin/borrows" element={<Borrows />} />
          <Route path="/admin/borrows/create" element={<CreateBorrow />} />
          <Route path="/admin/borrows/:id" element={<BorrowDetail />} />
          <Route path="/admin/orders/:id" element={<OrderDetail />} />
          <Route path="admin/books/:bookId" element={<BookDetail />} />
          <Route path="admin-bookings" element={<AdminSeatBooking />} />
          <Route path="bookings" element={<SeatBookingManagement />} />

        </Route>

      </Routes>

      {/* Toast Notification */}
      <ToastContainer
        position="top-right"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />

    </BrowserRouter>
  );
}

export default App;