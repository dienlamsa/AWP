import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import BookDetail from "./pages/BookDetail";
import CheckOut from "./pages/CheckOut";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Books from "./pages/Books";
import Profile from "./pages/Profile";
import MySeatBookings from "./pages/MySeatBookings";
import SeatBooking from "./pages/SeatBooking";
import MyBorrows from "./pages/MyBorrows";
import MyPurchases from "./pages/MyPurchases";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Footer from "./components/Footer";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/checkout" element={<CheckOut />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="buy/:id" element={<CheckOut />} />
        <Route path="borrow/:id" element={<CheckOut />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/my-seat-bookings" element={<MySeatBookings />} />
        <Route path="/seat-booking" element={<SeatBooking />} />
        <Route path="/my-borrows" element={<MyBorrows />} />
        <Route path="/my-purchases" element={<MyPurchases />} />
        
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
      <Footer />
    </>
  );
}

export default App;