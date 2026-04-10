import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import api from "../services/api";
import "./PurchasedBooks.css";

const PurchasedBooks = () => {
  const [purchases, setPurchases] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    userId: "",
    bookId: "",
    quantity: 1,
    paymentMethod: "cash",
    deliveryAddress: "",
    notes: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch purchases
      const purchasesRes = await api.get("/admin/purchases");
      setPurchases(purchasesRes.data.data || []);

      // Fetch books
      const booksRes = await api.get("/books?limit=100");
      setBooks(booksRes.data.data || []);

      // Fetch users
      const usersRes = await api.get("/admin/users?limit=100");
      setUsers(usersRes.data.data?.users || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (e) => {
    e.preventDefault();
    if (!formData.userId || !formData.bookId) {
      toast.error("Vui lòng chọn người dùng và sách");
      return;
    }

    const selectedBook = books.find((b) => b._id === formData.bookId);
    if (!selectedBook) {
      toast.error("Không tìm thấy sách");
      return;
    }

    try {
      await api.post("/admin/purchases", formData);
      toast.success("Mua sách thành công");
      setShowForm(false);
      setFormData({
        userId: "",
        bookId: "",
        quantity: 1,
        paymentMethod: "cash",
        deliveryAddress: "",
        notes: "",
      });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Mua sách thất bại");
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("vi-VN");
  };

  const getPaymentMethodName = (method) => {
    const methods = {
      cash: "Tiền mặt",
      credit_card: "Thẻ tín dụng",
      bank_transfer: "Chuyển khoản",
      momo: "MoMo",
      zalopay: "ZaloPay",
    };
    return methods[method] || method;
  };

  const getDeliveryStatusBadge = (status) => {
    const statusMap = {
      pending: { class: "status-pending", text: "Chờ xử lý" },
      processing: { class: "status-processing", text: "Đang xử lý" },
      shipped: { class: "status-shipped", text: "Đang giao" },
      delivered: { class: "status-delivered", text: "Đã giao" },
      cancelled: { class: "status-cancelled", text: "Đã hủy" },
    };
    const s = statusMap[status] || statusMap.pending;
    return <span className={`status-badge ${s.class}`}>{s.text}</span>;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="purchased-books">
      <div className="page-header">
        <div>
          <h1>Quản lý mua sách</h1>
          <p>Quản lý đơn hàng mua sách của người dùng</p>
        </div>
        <button className="btn-add" onClick={() => setShowForm(true)}>
          + Tạo đơn hàng
        </button>
      </div>

      {/* Purchase Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div
            className="modal-container purchase-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Mua sách</h2>
              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handlePurchase} className="modal-form">
              <div className="form-group">
                <label>Người mua *</label>
                <select
                  value={formData.userId}
                  onChange={(e) =>
                    setFormData({ ...formData, userId: e.target.value })
                  }
                  required
                >
                  <option value="">Chọn người dùng</option>
                  {users.map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.fullName || user.username} - {user.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Sách mua *</label>
                <select
                  value={formData.bookId}
                  onChange={(e) => {
                    const book = books.find((b) => b._id === e.target.value);
                    setFormData({ ...formData, bookId: e.target.value });
                  }}
                  required
                >
                  <option value="">Chọn sách</option>
                  {books
                    .filter((b) => b.quantity > 0)
                    .map((book) => (
                      <option key={book._id} value={book._id}>
                        {book.title} - {formatPrice(book.price)} (còn{" "}
                        {book.quantity} cuốn)
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Số lượng</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: parseInt(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Phương thức thanh toán</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        paymentMethod: e.target.value,
                      })
                    }
                  >
                    <option value="cash">Tiền mặt</option>
                    <option value="bank_transfer">Chuyển khoản</option>
                    <option value="momo">MoMo</option>
                    <option value="zalopay">ZaloPay</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Địa chỉ giao hàng</label>
                <textarea
                  value={formData.deliveryAddress}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      deliveryAddress: e.target.value,
                    })
                  }
                  rows="2"
                  placeholder="Nhập địa chỉ giao hàng..."
                />
              </div>

              <div className="form-group">
                <label>Ghi chú</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows="2"
                  placeholder="Nhập ghi chú..."
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-submit">
                  Xác nhận mua
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Purchases List */}
      <div className="purchases-list">
        <div className="stats-summary">
          <div className="stat-item">
            <span className="stat-label">Tổng đơn hàng:</span>
            <span className="stat-value">{purchases.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Doanh thu:</span>
            <span className="stat-value">
              {formatPrice(
                purchases.reduce((sum, p) => sum + (p.totalAmount || 0), 0),
              )}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Đã giao:</span>
            <span className="stat-value">
              {purchases.filter((p) => p.deliveryStatus === "delivered").length}
            </span>
          </div>
        </div>

        <div className="purchases-table-container">
          <table className="purchases-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Người mua</th>
                <th>Sách</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th>Ngày mua</th>
                <th>Thanh toán</th>
                <th>Giao hàng</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {purchases.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-row">
                    Chưa có đơn hàng nào
                  </td>
                </tr>
              ) : (
                purchases.map((purchase) => (
                  <tr key={purchase._id}>
                    <td className="order-id">#{purchase._id.slice(-8)}</td>
                    <td>
                      {purchase.user?.fullName ||
                        purchase.user?.username ||
                        "N/A"}
                    </td>
                    <td className="book-title-cell">
                      {purchase.book?.title || "N/A"}
                    </td>
                    <td>{purchase.quantity}</td>
                    <td className="price-cell">
                      {formatPrice(purchase.totalAmount)}
                    </td>
                    <td>{formatDate(purchase.createdAt)}</td>
                    <td>{getPaymentMethodName(purchase.paymentMethod)}</td>
                    <td>{getDeliveryStatusBadge(purchase.deliveryStatus)}</td>
                    <td>
                      {purchase.deliveryStatus !== "delivered" &&
                        purchase.deliveryStatus !== "cancelled" && (
                          <button
                            className="update-btn"
                            onClick={() => {
                              const newStatus = prompt(
                                "Cập nhật trạng thái giao hàng (pending/processing/shipped/delivered/cancelled):",
                                purchase.deliveryStatus,
                              );
                              if (newStatus) {
                                api
                                  .patch(
                                    `/admin/purchases/${purchase._id}/status`,
                                    {
                                      deliveryStatus: newStatus,
                                    },
                                  )
                                  .then(() => {
                                    toast.success("Cập nhật thành công");
                                    fetchData();
                                  })
                                  .catch(() =>
                                    toast.error("Cập nhật thất bại"),
                                  );
                              }
                            }}
                          >
                            Cập nhật
                          </button>
                        )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PurchasedBooks;
