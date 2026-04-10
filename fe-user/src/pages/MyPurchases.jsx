import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../services/axiosInstance";
import "./MyPurchases.css";

const MyPurchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [cancelling, setCancelling] = useState(null);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    fetchMyPurchases();

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchMyPurchases]);

  const fetchMyPurchases = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/user/purchases", {
        signal: abortControllerRef.current.signal,
      });

      if (isMountedRef.current) {
        setPurchases(response.data.data || []);
      }
    } catch (error) {
      if (error.name !== "CanceledError" && error.name !== "AbortError") {
        console.error("Error fetching purchases:", error);
        if (isMountedRef.current) {
          setError("Không thể tải lịch sử mua sách");
          toast.error("Không thể tải lịch sử mua sách");
        }
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const handleCancelOrder = async (purchaseId) => {
    if (!window.confirm("Bạn có chắc muốn hủy đơn hàng này?")) {
      return;
    }

    setCancelling(purchaseId);
    try {
      await api.post(`/user/purchases/${purchaseId}/cancel`);
      toast.success("Hủy đơn hàng thành công!");
      await fetchMyPurchases();
    } catch (error) {
      const message = error.response?.data?.message || "Hủy đơn hàng thất bại";
      toast.error(message);
    } finally {
      setCancelling(null);
    }
  };

  const handleReorder = async (purchase) => {
    try {
      await api.post("/user/purchases", {
        bookId: purchase.book._id,
        quantity: purchase.quantity,
        paymentMethod: purchase.paymentMethod,
        deliveryAddress: purchase.deliveryAddress,
      });
      toast.success("Đặt hàng lại thành công!");
      fetchMyPurchases();
    } catch (error) {
      const message = error.response?.data?.message || "Đặt hàng lại thất bại";
      toast.error(message);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: {
        class: "status-pending",
        text: "Chờ xử lý",
        icon: "⏳",
        canCancel: true,
      },
      processing: {
        class: "status-processing",
        text: "Đang xử lý",
        icon: "🔄",
        canCancel: true,
      },
      shipped: {
        class: "status-shipped",
        text: "Đang giao",
        icon: "🚚",
        canCancel: false,
      },
      delivered: {
        class: "status-delivered",
        text: "Đã giao",
        icon: "✅",
        canCancel: false,
      },
      cancelled: {
        class: "status-cancelled",
        text: "Đã hủy",
        icon: "❌",
        canCancel: false,
      },
    };
    return statusMap[status] || statusMap.pending;
  };

  const getPaymentMethodText = (method) => {
    const methods = {
      cash: "💵 Tiền mặt khi nhận hàng",
      bank_transfer: "🏦 Chuyển khoản ngân hàng",
      momo: "📱 Ví MoMo",
      zalopay: "💳 ZaloPay",
    };
    return methods[method] || method;
  };

  const filteredPurchases = purchases.filter((purchase) => {
    if (filter === "all") return true;
    return purchase.deliveryStatus === filter;
  });

  const stats = {
    total: purchases.length,
    pending: purchases.filter(
      (p) =>
        p.deliveryStatus === "pending" || p.deliveryStatus === "processing",
    ).length,
    delivered: purchases.filter((p) => p.deliveryStatus === "delivered").length,
    cancelled: purchases.filter((p) => p.deliveryStatus === "cancelled").length,
  };

  if (loading) {
    return (
      <div className="my-purchases">
        <div className="container">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Đang tải lịch sử mua sách...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-purchases">
        <div className="container">
          <div className="error-container">
            <div className="error-icon">📦</div>
            <h2>Không thể tải lịch sử</h2>
            <p>{error}</p>
            <button onClick={fetchMyPurchases} className="btn-retry">
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-purchases">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">
            <span className="title-icon">📦</span>
            Lịch sử mua sách
            <span className="order-count">{stats.total} đơn</span>
          </h1>
          <p className="page-subtitle">
            Quản lý đơn hàng, theo dõi trạng thái giao hàng
          </p>
        </div>

        {/* Stats Cards */}
        <div className="purchase-stats">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Tổng đơn hàng</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Đang xử lý</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.delivered}</div>
            <div className="stat-label">Đã giao</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.cancelled}</div>
            <div className="stat-label">Đã hủy</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            Tất cả
            <span className="tab-count">{stats.total}</span>
          </button>
          <button
            className={`filter-tab ${filter === "pending" ? "active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            Đang xử lý
            <span className="tab-count">{stats.pending}</span>
          </button>
          <button
            className={`filter-tab ${filter === "delivered" ? "active" : ""}`}
            onClick={() => setFilter("delivered")}
          >
            Đã giao
            <span className="tab-count">{stats.delivered}</span>
          </button>
          <button
            className={`filter-tab ${filter === "cancelled" ? "active" : ""}`}
            onClick={() => setFilter("cancelled")}
          >
            Đã hủy
            <span className="tab-count">{stats.cancelled}</span>
          </button>
        </div>

        {filteredPurchases.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🛍️</div>
            <h3>Chưa có đơn hàng</h3>
            <p>
              {filter !== "all"
                ? "Không có đơn hàng nào ở trạng thái này"
                : "Bạn chưa mua sách nào. Hãy khám phá kho sách của chúng tôi!"}
            </p>
            <Link to="/books" className="btn-explore">
              Mua sách ngay
              <span className="btn-arrow">→</span>
            </Link>
          </div>
        ) : (
          <div className="purchases-list">
            {filteredPurchases.map((purchase) => {
              const status = getStatusBadge(purchase.deliveryStatus);
              return (
                <div key={purchase._id} className="purchase-card">
                  <div className="purchase-header">
                    <div className="order-info">
                      <span className="order-date">
                        <span className="date-icon">📅</span>
                        {formatDate(purchase.createdAt)}
                      </span>
                    </div>
                    <div className="status-badge-wrapper">
                      <span className={`status-badge ${status.class}`}>
                        <span className="status-icon">{status.icon}</span>
                        {status.text}
                      </span>
                    </div>
                  </div>

                  <div className="purchase-content">
                    <div className="purchase-cover">
                      <img
                        src={
                          purchase.book?.coverImage ||
                          `https://picsum.photos/id/${(purchase.book?._id?.charCodeAt(0) || 1) % 100}/80/100`
                        }
                        alt={purchase.book?.title}
                        onError={(e) => {
                          e.target.src = "https://picsum.photos/id/100/80/100";
                        }}
                      />
                    </div>

                    <div className="purchase-info">
                      <h3 className="book-title">{purchase.book?.title}</h3>
                      <p className="book-author">
                        <span className="author-icon">✍️</span>
                        {purchase.book?.author}
                      </p>

                      <div className="purchase-details">
                        <div className="detail-item">
                          <span className="detail-icon">🔢</span>
                          <span className="detail-label">Số lượng:</span>
                          <span className="detail-value">
                            {purchase.quantity}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-icon">💰</span>
                          <span className="detail-label">Đơn giá:</span>
                          <span className="detail-value">
                            {formatPrice(purchase.book?.price)}
                          </span>
                        </div>
                        <div className="detail-item total">
                          <span className="detail-icon">🏷️</span>
                          <span className="detail-label">Thành tiền:</span>
                          <span className="detail-value total-amount">
                            {formatPrice(purchase.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className="payment-info">
                        <span className="payment-icon">💳</span>
                        <span className="payment-method">
                          {getPaymentMethodText(purchase.paymentMethod)}
                        </span>
                      </div>

                      <div className="address-info">
                        <span className="address-icon">📍</span>
                        <span className="address-text">
                          {purchase.deliveryAddress}
                        </span>
                      </div>

                      {purchase.notes && (
                        <div className="order-notes">
                          <span className="notes-icon">📝</span>
                          {purchase.notes}
                        </div>
                      )}
                    </div>

                    <div className="purchase-actions">
                      {status.canCancel && (
                        <button
                          className="btn-cancel"
                          onClick={() => handleCancelOrder(purchase._id)}
                          disabled={cancelling === purchase._id}
                        >
                          {cancelling === purchase._id ? (
                            <>
                              <span className="spinner-small"></span>
                              Đang xử lý...
                            </>
                          ) : (
                            <>
                              <span className="btn-icon">❌</span>
                              Hủy đơn
                            </>
                          )}
                        </button>
                      )}

                      {purchase.deliveryStatus === "delivered" && (
                        <button
                          className="btn-reorder"
                          onClick={() => handleReorder(purchase)}
                        >
                          <span className="btn-icon">🔄</span>
                          Mua lại
                        </button>
                      )}

                      <Link
                        to={`/books/${purchase.book?._id}`}
                        className="btn-view-book"
                      >
                        <span className="btn-icon">📖</span>
                        Xem sách
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPurchases;
