import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import api from "../services/axiosInstance";
import BookCard from "../components/BookCard";

const Home = () => {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedBooks();
  }, []);

  const fetchFeaturedBooks = async () => {
    try {
      const response = await api.get("/books?hot=true&limit=8");
      setFeaturedBooks(response.data || []);
    } catch (error) {
      console.error("Error fetching books:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Đang tải...</div>;
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Chào mừng đến với <span className="highlight">AWP Library</span>
          </h1>
          <p className="hero-subtitle">
            Khám phá hàng ngàn đầu sách hay, đặt chỗ học tập và quản lý thư viện
            dễ dàng
          </p>
          <div className="hero-buttons">
            <Link to="/books" className="btn-primary">
              Khám phá ngay
            </Link>
            <Link to="/seat-booking" className="btn-outline">
              Đặt chỗ học tập
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Tính năng nổi bật</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Kho sách đa dạng</h3>
              <p>Hàng ngàn đầu sách từ nhiều thể loại khác nhau</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💺</div>
              <h3>Đặt chỗ học tập</h3>
              <p>Đặt chỗ trực tuyến tại các phòng học</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📖</div>
              <h3>Mượn sách dễ dàng</h3>
              <p>Quản lý sách đang mượn và lịch sử mượn</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Mua sách trực tuyến</h3>
              <p>Đặt mua sách và nhận tại nhà</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="featured-books">
        <div className="container">
          <h2 className="section-title">Sách nổi bật</h2>
          <div className="books-grid">
            <div className="books-grid">
              {featuredBooks.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="text-center mt-6">
      <Link
        to="/books"
        className="text-red-500 hover:underline font-medium"
      >
        Xem thêm →
      </Link>
    </div>
    </div>
  );
};

export default Home;
