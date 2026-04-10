import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
import api from "../services/axiosInstance";
import "./MyBorrows.css";

const MyBorrows = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [renewing, setRenewing] = useState(null);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    fetchMyBorrows();

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const fetchMyBorrows = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/user/borrows", {
        signal: abortControllerRef.current.signal,
      });

      if (isMountedRef.current) {
        setBorrows(response.data.data || []);
      }
    } catch (error) {
      if (error.name !== "CanceledError" && error.name !== "AbortError") {
        console.error("Error fetching borrows:", error);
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

  const handleRenew = async (borrowId) => {
    setRenewing(borrowId);
    try {
      await api.post(`/user/borrows/${borrowId}/renew`);
      toast.success("Gia hạn sách thành công!");
      await fetchMyBorrows();
    } catch (error) {
      const message = error.response?.data?.message || "Gia hạn thất bại";
      toast.error(message);
    } finally {
      setRenewing(null);
    }
  };

  const handleReturn = async (borrowId) => {
    if (!window.confirm("Bạn có chắc muốn trả sách này?")) {
      return;
    }

    try {
      await api.post(`/user/borrows/${borrowId}/return`);
      toast.success("Trả sách thành công!");
      await fetchMyBorrows();
    } catch (error) {
      const message = error.response?.data?.message || "Trả sách thất bại";
      toast.error(message);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  const getDaysRemaining = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const canRenew = (borrow) => {
    // Check if can renew (not overdue, not renewed before, etc.)
    return !isOverdue(borrow.dueDate) && !borrow.renewed;
  };

  const getStatusBadge = (borrow) => {
    if (isOverdue(borrow.dueDate)) {
      return { text: "Quá hạn", class: "status-overdue", icon: "⚠️" };
    }
    const daysLeft = getDaysRemaining(borrow.dueDate);
    if (daysLeft <= 3) {
      return { text: "Sắp hết hạn", class: "status-warning", icon: "⏰" };
    }
    return { text: "Đang mượn", class: "status-active", icon: "📖" };
  };

  if (loading) {
    return (
      <div className="my-borrows">
        <div className="container">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Đang tải danh sách sách đang mượn...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-borrows">
        <div className="container">
          <div className="error-container">
            <div className="error-icon">📚</div>
            <h2>Không thể tải danh sách</h2>
            <p>{error}</p>
            <button onClick={fetchMyBorrows} className="btn-retry">
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-borrows">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">
            <span className="title-icon">📖</span>
            Sách đang mượn
            <span className="borrow-count">
              {borrows.length} {borrows.length === 1 ? "cuốn" : "cuốn"}
            </span>
          </h1>
        </div>

        {borrows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>Chưa có sách nào</h3>
            <p>Bạn chưa mượn sách nào. Hãy khám phá kho sách của chúng tôi!</p>
            <a href="/books" className="btn-explore">
              Khám phá sách ngay
              <span className="btn-arrow">→</span>
            </a>
          </div>
        ) : (
          <>
            <div className="borrows-stats">
              <div className="stat-card">
                <div className="stat-value">{borrows.length}</div>
                <div className="stat-label">Đang mượn</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {borrows.filter((b) => isOverdue(b.dueDate)).length}
                </div>
                <div className="stat-label">Quá hạn</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {
                    borrows.filter(
                      (b) =>
                        !isOverdue(b.dueDate) &&
                        getDaysRemaining(b.dueDate) <= 3,
                    ).length
                  }
                </div>
                <div className="stat-label">Sắp hết hạn</div>
              </div>
            </div>

            <div className="borrows-list">
              {borrows.map((borrow) => {
                const status = getStatusBadge(borrow);
                const daysRemaining = !isOverdue(borrow.dueDate)
                  ? getDaysRemaining(borrow.dueDate)
                  : null;

                return (
                  <div key={borrow._id} className="borrow-card">
                    <div className="borrow-cover">
                      <img
                        src={
                          borrow.book?.coverImage ||
                          `https://picsum.photos/id/${(borrow.book?._id?.charCodeAt(0) || 1) % 100}/100/120`
                        }
                        alt={borrow.book?.title}
                        onError={(e) => {
                          e.target.src = "https://picsum.photos/id/100/100/120";
                        }}
                      />
                    </div>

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
                          <span className="date-value">
                            {formatDate(borrow.borrowDate)}
                          </span>
                        </div>
                        <div
                          className={`date-item ${isOverdue(borrow.dueDate) ? "overdue" : ""}`}
                        >
                          <span className="date-icon">⏰</span>
                          <span className="date-label">Hạn trả:</span>
                          <span className="date-value">
                            {formatDateTime(borrow.dueDate)}
                          </span>
                        </div>
                        {!isOverdue(borrow.dueDate) && (
                          <div className="date-item days-left">
                            <span className="date-icon">📆</span>
                            <span className="date-label">Còn lại:</span>
                            <span
                              className={`days-value ${daysRemaining <= 3 ? "warning" : ""}`}
                            >
                              {daysRemaining} ngày
                            </span>
                          </div>
                        )}
                      </div>

                      {borrow.renewed && (
                        <div className="renewed-badge">
                          <span className="renewed-icon">🔄</span>
                          Đã gia hạn 1 lần
                        </div>
                      )}

                      {borrow.notes && (
                        <div className="borrow-notes">
                          <span className="notes-icon">📝</span>
                          {borrow.notes}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyBorrows;
