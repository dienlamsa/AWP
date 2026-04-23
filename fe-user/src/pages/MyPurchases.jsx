import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../services/axiosInstance";
import "./MyPurchases.css";

const MyPurchases = () => {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  // ================= FETCH =================
  const fetchMyPurchases = useCallback(async () => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/orders/my", {
        signal: abortControllerRef.current.signal,
      });
      if (isMountedRef.current) {
        setPurchases(response.data || []);
      }
    } catch (err) {
      if (err.name !== "CanceledError" && err.name !== "AbortError") {
        if (isMountedRef.current) {
          setError("Không thể tải lịch sử mua sách");
          toast.error("Không thể tải lịch sử mua sách");
        }
      }
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchMyPurchases();
    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, [fetchMyPurchases]);

  // ================= HELPERS =================
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("vi-VN", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price || 0);

  const getStatusBadge = (status) => {
    const map = {
      ready:     { class: "status-processing", text: "Chờ xử lý", icon: "⏳" },
      shipping:  { class: "status-shipped",    text: "Đang giao",  icon: "🚚" },
      delivered: { class: "status-delivered",  text: "Đã giao",    icon: "✅" },
      pickedup:  { class: "status-delivered",  text: "Đã lấy",     icon: "✅" },
      cancelled: { class: "status-cancelled",  text: "Đã hủy",     icon: "❌" },
      expired:   { class: "status-cancelled",  text: "Quá hạn",    icon: "⌛" },
    };
    return map[status] || map.ready;
  };

  const getPaymentText = (method) =>
    method === "bank_transfer" ? "🏦 Chuyển khoản" : "💵 Tiền mặt";

  // ================= COMPUTED =================
  const stats = {
    total: purchases.length,
    pending: purchases.filter(p => ["ready", "shipping"].includes(p.status)).length,
    delivered: purchases.filter(p => ["delivered", "pickedup"].includes(p.status)).length,
    cancelled: purchases.filter(p => ["cancelled", "expired"].includes(p.status)).length,
  };

  const filteredPurchases = purchases.filter(p => {
    if (filter === "all") return true;
    if (filter === "pending") return ["ready", "shipping"].includes(p.status);
    if (filter === "delivered") return ["delivered", "pickedup"].includes(p.status);
    if (filter === "cancelled") return ["cancelled", "expired"].includes(p.status);
    return true;
  });

  // ================= LOADING / ERROR =================
  if (loading) return (
    <div className="my-purchases">
      <div className="container">
        <div className="loading-container">
          <div className="spinner" />
          <p>Đang tải lịch sử mua sách...</p>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="my-purchases">
      <div className="container">
        <div className="error-container">
          <div className="error-icon">📦</div>
          <h2>Không thể tải lịch sử</h2>
          <p>{error}</p>
          <button onClick={fetchMyPurchases} className="btn-retry">Thử lại</button>
        </div>
      </div>
    </div>
  );

  // ================= RENDER =================
  return (
    <div className="my-purchases">
      <div className="container">

        <div className="page-header">
          <h1 className="page-title">
            <span className="title-icon">📦</span>
            Lịch sử mua sách
            <span className="order-count">{stats.total} đơn</span>
          </h1>
        </div>

        {/* STATS */}
        <div className="purchase-stats">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Tổng đơn</div>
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

        {/* FILTER */}
        <div className="filter-tabs">
          {[
            { key: "all",       label: "Tất cả",      count: stats.total },
            { key: "pending",   label: "Đang xử lý",  count: stats.pending },
            { key: "delivered", label: "Đã giao",      count: stats.delivered },
            { key: "cancelled", label: "Đã hủy",       count: stats.cancelled },
          ].map(f => (
            <button
              key={f.key}
              className={`filter-tab ${filter === f.key ? "active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
              <span className="tab-count">{f.count}</span>
            </button>
          ))}
        </div>

        {/* EMPTY */}
        {filteredPurchases.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🛍️</div>
            <h3>Chưa có đơn hàng</h3>
            <p>{filter !== "all" ? "Không có đơn ở trạng thái này" : "Bạn chưa mua sách nào"}</p>
            <button className="btn-explore" onClick={() => navigate("/books")}>
              Mua sách ngay <span className="btn-arrow">→</span>
            </button>
          </div>
        ) : (
          <div className="purchases-list">
            {filteredPurchases.map((order) => {
              const status = getStatusBadge(order.status);

              // Lấy ảnh bìa từ sách đầu tiên trong items
              const firstItem = order.items?.[0];
              const coverImage = firstItem?.book?.coverImage;

              // Tổng số cuốn
              const totalQty = order.items?.reduce((s, i) => s + i.quantity, 0) || 0;

              // Tiền hàng (chưa ship)
              const itemsTotal = order.totalAmount - (order.shippingFee || 0);

              return (
                <div key={order._id} className="purchase-card">

                  {/* HEADER */}
                  <div className="purchase-header">
                    <div className="order-info">
                      <span className="order-id">
                        #{order._id?.slice(-8).toUpperCase()}
                      </span>
                      <span className="order-date">
                        <span className="date-icon">📅</span>
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <div className="status-badge-wrapper">
                      <span className={`status-badge ${status.class}`}>
                        <span className="status-icon">{status.icon}</span>
                        {status.text}
                      </span>
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="purchase-content">

                    {/* ẢNH */}
                    <div className="purchase-cover">
                      <img
                        src={coverImage || "https://picsum.photos/id/100/80/100"}
                        alt="order"
                        onError={e => { e.target.src = "https://picsum.photos/id/100/80/100"; }}
                      />
                      {order.items?.length > 1 && (
                        <span style={{
                          position: "absolute", bottom: 2, right: 2,
                          background: "rgba(0,0,0,0.6)", color: "#fff",
                          fontSize: 10, padding: "1px 4px", borderRadius: 4
                        }}>
                          +{order.items.length - 1}
                        </span>
                      )}
                    </div>

                    {/* INFO */}
                    <div className="purchase-info">

                      {/* DANH SÁCH SÁCH */}
                      <div style={{ marginBottom: 8 }}>
                        {order.items?.map((item, idx) => (
                          <div key={idx} style={{
                            fontSize: 13, display: "flex",
                            justifyContent: "space-between", marginBottom: 2
                          }}>
                            <span style={{ flex: 1, marginRight: 8 }}>
                              {item.book?.title || "Sách không xác định"}
                              <span style={{ color: "#888", marginLeft: 4 }}>
                                x{item.quantity}
                              </span>
                            </span>
                            <span style={{ color: "#666", flexShrink: 0 }}>
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* CHI TIẾT GIÁ */}
                      <div className="purchase-details">
                        <div className="detail-item">
                          <span className="detail-icon">🔢</span>
                          <span className="detail-label">Tổng số cuốn:</span>
                          <span className="detail-value">{totalQty}</span>
                        </div>
                        {order.shippingFee > 0 && (
                          <div className="detail-item">
                            <span className="detail-icon">🚚</span>
                            <span className="detail-label">Phí ship:</span>
                            <span className="detail-value">
                              {formatPrice(order.shippingFee)}
                            </span>
                          </div>
                        )}
                        <div className="detail-item total">
                          <span className="detail-icon">🏷️</span>
                          <span className="detail-label">Thành tiền:</span>
                          <span className="detail-value total-amount">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>

                      {/* THANH TOÁN */}
                      <div className="payment-info">
                        <span className="payment-icon">💳</span>
                        <span className="payment-method">
                          {getPaymentText(order.paymentMethod)}
                        </span>
                        <span style={{ marginLeft: 8 }} className={`status-badge ${
                          order.paymentStatus === "paid"
                            ? "status-delivered"
                            : "status-processing"
                        }`} >
                          {order.paymentStatus === "paid" ? "Đã TT" : "Chưa TT"}
                        </span>
                      </div>

                      {/* ĐỊA CHỈ / HÌNH THỨC */}
                      <div className="address-info">
                        <span className="address-icon">📍</span>
                        <span className="address-text">
                          {order.deliveryMethod === "pickup"
                            ? `Đến lấy tại cửa hàng${order.pickupDate ? ` — ${new Date(order.pickupDate).toLocaleDateString("vi-VN")}` : ""}`
                            : order.deliveryAddress || "Giao hàng tận nơi"
                          }
                        </span>
                      </div>
                    </div>

                    {/* ACTIONS */}
                    <div className="purchase-actions">
                      <button
                        className="btn-view-book"
                        onClick={() => navigate(`/my-purchases/${order._id}`)}
                        style={{ cursor: "pointer" }}
                      >
                        <span className="btn-icon">📋</span>
                        Xem đơn hàng
                      </button>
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