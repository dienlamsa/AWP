import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
import api from "../services/axiosInstance";
import "./MyBorrows.css";

const MyBorrows = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [renewing, setRenewing] = useState(null);
  const [filter, setFilter] = useState("active");

  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  // ================= FETCH =================
  const fetchMyBorrows = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/borrows/my-borrows", {
        signal: abortControllerRef.current.signal,
      });

      if (isMountedRef.current) {
        setBorrows(response.data || []);
      }
    } catch (err) {
      if (err.name !== "CanceledError" && err.name !== "AbortError") {
        if (isMountedRef.current) {
          setError("Không thể tải danh sách mượn sách");
          toast.error("Không thể tải danh sách mượn sách");
        }
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchMyBorrows();
    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, [fetchMyBorrows]);

  // ================= ACTIONS =================
  const handleRenew = async (borrowId) => {
    setRenewing(borrowId);
    try {
      await api.put(`/borrows/renew/${borrowId}`);
      toast.success("Gia hạn thêm 7 ngày thành công!");
      await fetchMyBorrows();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gia hạn thất bại");
    } finally {
      setRenewing(null);
    }
  };

  // ================= HELPERS =================
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("vi-VN");

  const formatDateTime = (date) =>
    new Date(date).toLocaleString("vi-VN");

  const getDaysRemaining = (dueDate) =>
    Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));

  const isOverdue = (dueDate) => new Date(dueDate) < new Date();

  // ================= STATUS BADGE =================
  const getStatusBadge = (borrow) => {
    switch (borrow.status) {
      case "overdue":
        return { text: "Quá hạn", class: "status-overdue", icon: "⚠️" };
      case "returned":
        return { text: "Đã trả", class: "status-returned", icon: "✅" };
      case "reserved":
        return { text: "Đặt trước", class: "status-reserved", icon: "📌" };
      case "cancelled":
        return { text: "Đã huỷ", class: "status-cancelled", icon: "❌" };
      default: {
        const days = getDaysRemaining(borrow.dueDate);
        if (days <= 3) {
          return { text: "Sắp hết hạn", class: "status-warning", icon: "⏰" };
        }
        return { text: "Đang mượn", class: "status-active", icon: "📖" };
      }
    }
  };

  // ================= FILTER =================
  const FILTERS = [
    { key: "active",   label: "Đang mượn" },
    { key: "warning",  label: "Sắp hết hạn" },
    { key: "overdue",  label: "Quá hạn" },
    { key: "returned", label: "Đã trả" },
    { key: "all",      label: "Tất cả" },
  ];

  const filteredBorrows = borrows.filter((b) => {
    if (filter === "all") return true;
    if (filter === "returned") return b.status === "returned";
    if (filter === "overdue") return b.status === "overdue";
    if (filter === "warning") {
      return b.status === "borrowed" && getDaysRemaining(b.dueDate) <= 3;
    }
    // "active" = borrowed + reserved (chưa xong)
    return ["borrowed", "reserved"].includes(b.status);
  });

  // ================= STATS (tính trên toàn bộ, không theo filter) =================
  const stats = {
    active: borrows.filter(b => ["borrowed", "reserved"].includes(b.status)).length,
    overdue: borrows.filter(b => b.status === "overdue").length,
    warning: borrows.filter(b => b.status === "borrowed" && getDaysRemaining(b.dueDate) <= 3).length,
    returned: borrows.filter(b => b.status === "returned").length,
  };

  // ================= LOADING / ERROR =================
  if (loading) return (
    <div className="my-borrows">
      <div className="container">
        <div className="loading-container">
          <div className="spinner" />
          <p>Đang tải danh sách...</p>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="my-borrows">
      <div className="container">
        <div className="error-container">
          <p>{error}</p>
          <button className="btn-retry" onClick={fetchMyBorrows}>Thử lại</button>
        </div>
      </div>
    </div>
  );

  // ================= RENDER =================
  return (
    <div className="my-borrows">
      <div className="container">

        {/* HEADER */}
        <div className="page-header">
          <h1 className="page-title">📖 Sách đang mượn</h1>
        </div>

        {/* STATS */}
        <div className="borrows-stats">
          <div className="stat-card">
            <div className="stat-value">{stats.active}</div>
            <div className="stat-label">Đang mượn</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">Quá hạn</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.warning}</div>
            <div className="stat-label">Sắp hết hạn</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.returned}</div>
            <div className="stat-label">Đã trả</div>
          </div>
        </div>

        {/* FILTER TABS */}
        <div className="filters" style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          {FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: "6px 16px",
                borderRadius: 20,
                border: "1px solid",
                borderColor: filter === f.key ? "transparent" : "var(--color-border-tertiary)",
                background: filter === f.key ? "var(--color-text-info)" : "transparent",
                color: filter === f.key ? "#fff" : "var(--color-text-secondary)",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: filter === f.key ? 500 : 400,
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* EMPTY */}
        {filteredBorrows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>Không có dữ liệu</h3>
            <p>Không có sách nào ở mục này</p>
          </div>
        ) : (
          <div className="borrows-list">
            {filteredBorrows.map((borrow) => {
              const status = getStatusBadge(borrow);
              const daysLeft = getDaysRemaining(borrow.dueDate);
              const canRenew = borrow.status === "borrowed" && !borrow.renewed;

              return (
                <div key={borrow._id} className="borrow-card">

                  {/* COVER */}
                  <div className="borrow-cover">
                    <img
                      src={borrow.book?.coverImage || "/default-book-cover.jpg"}
                      alt={borrow.book?.title}
                      onError={e => { e.target.src = "/default-book-cover.jpg"; }}
                    />
                  </div>

                  {/* INFO */}
                  <div className="borrow-info">

                    <div className="borrow-header">
                      <h3 className="book-title">{borrow.book?.title}</h3>
                      <div className={`status-badge ${status.class}`}>
                        <span className="status-icon">{status.icon}</span>
                        {status.text}
                      </div>
                    </div>

                    <div className="book-author">
                      <span className="author-icon">✍️</span>
                      {borrow.book?.author}
                    </div>

                    <div className="borrow-dates">
                      <div className="date-item">
                        <span className="date-icon">📅</span>
                        <span className="date-label">Ngày mượn:</span>
                        <span className="date-value">{formatDate(borrow.borrowDate)}</span>
                      </div>

                      <div className={`date-item ${isOverdue(borrow.dueDate) && borrow.status !== "returned" ? "overdue" : ""}`}>
                        <span className="date-icon">⏰</span>
                        <span className="date-label">Hạn trả:</span>
                        <span className="date-value">{formatDateTime(borrow.dueDate)}</span>
                      </div>

                      {borrow.status === "returned" && borrow.returnDate && (
                        <div className="date-item">
                          <span className="date-icon">✅</span>
                          <span className="date-label">Đã trả:</span>
                          <span className="date-value">{formatDate(borrow.returnDate)}</span>
                        </div>
                      )}

                      {borrow.status === "borrowed" && !isOverdue(borrow.dueDate) && (
                        <div className="date-item days-left">
                          <span className="date-icon">📆</span>
                          <span className="date-label">Còn lại:</span>
                          <span className={`days-value ${daysLeft <= 3 ? "warning" : ""}`}>
                            {daysLeft} ngày
                          </span>
                        </div>
                      )}
                    </div>

                    {borrow.renewed && (
                      <div className="renewed-badge">🔄 Đã gia hạn 1 lần</div>
                    )}
                  </div>

                  {/* ACTIONS — chỉ cho gia hạn, không cho tự trả */}
                  {canRenew && (
                    <div className="borrow-actions">
                      <button
                        className="btn-renew"
                        disabled={renewing === borrow._id}
                        onClick={() => handleRenew(borrow._id)}
                      >
                        {renewing === borrow._id ? "Đang gia hạn..." : "🔄 Gia hạn (+7 ngày)"}
                      </button>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default MyBorrows;