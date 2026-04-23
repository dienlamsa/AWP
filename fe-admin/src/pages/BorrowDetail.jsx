import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BorrowsAPI } from "../services/api";
import { toast } from "react-toastify";

const BorrowDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [borrow, setBorrow] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBorrow = async () => {
      try {
        const res = await BorrowsAPI.getBorrow(id);
        setBorrow(res);
      } catch (error) {
        console.error(error);
        toast.error("Không tải được borrow detail");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchBorrow();
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 text-gray-500 text-center">Đang tải dữ liệu...</div>
    );
  }

  if (!borrow) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500 mb-4">Không tìm thấy lượt mượn</p>
        <button
          onClick={() => navigate("/admin/borrows")}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded transition"
        >
          Quay lại
        </button>
      </div>
    );
  }

  // Helper để render trạng thái với màu sắc
  const renderStatus = (status) => {
    const statusMap = {
      borrowed: "bg-blue-100 text-blue-700",
      returned: "bg-green-100 text-green-700",
      overdue: "bg-red-100 text-red-700",
    };
    return (
      <span
        className={`${statusMap[status] || "bg-gray-100 text-gray-700"} 
                    px-3 py-1 rounded-full text-xs font-medium`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-7x1 mx-auto space-y-6">

      <button
        onClick={() => navigate("/admin/borrows")}
        className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded transition"
      >
        ← Quay lại
      </button>

      <h1 className="text-3xl font-semibold text-gray-800">Chi tiết lượt mượn</h1>

      <div className="bg-white shadow-lg rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-black-500 font-medium">Người mượn</p>
            <p className="text-gray-800">
              {borrow.user ? `${borrow.user.firstName || ""} ${borrow.user.lastName || ""}` : borrow.guestName || "-"}
            </p>
            {borrow.user?.email && (
              <p className="text-black-600 text-sm">{borrow.user.email}</p>
            )}
          </div>

          <div>
            <p className="text-black-500 font-medium">Sách</p>
            <p className="text-black-800">{borrow.book?.title || "-"}</p>
            <p className="text-black-600 text-sm">Tác giả: {borrow.book?.author || "-"}</p>
          </div>

          <div>
            <p className="text-black-500 font-medium">Số lượng</p>
            <p className="text-black-800">{borrow.quantity}</p>
          </div>

          <div>
            <p className="text-black-500 font-medium">Trạng thái</p>
            <div className="mt-1">{renderStatus(borrow.status)}</div>
          </div>

          <div>
            <p className="text-black-500 font-medium">Ngày mượn</p>
            <p className="text-black-800">
              {borrow.borrowDate ? new Date(borrow.borrowDate).toLocaleDateString() : "-"}
            </p>
          </div>

          <div>
            <p className="text-black-500 font-medium">Hạn trả</p>
            <p className="text-black-800">
              {borrow.dueDate ? new Date(borrow.dueDate).toLocaleDateString() : "-"}
            </p>
          </div>

          {borrow.returnDate && (
            <div>
              <p className="text-black-500 font-medium">Ngày trả</p>
              <p className="text-black-800">
                {new Date(borrow.returnDate).toLocaleDateString()}
              </p>
            </div>
          )}

          {borrow.reservationDate && (
            <div>
              <p className="text-black-500 font-medium">Ngày đặt trước</p>
              <p className="text-black-800">
                {new Date(borrow.reservationDate).toLocaleDateString()}
              </p>
            </div>
          )}

          {borrow.pickupSession && (
            <div>
              <p className="text-black-500 font-medium">Buổi lấy sách</p>
              <p className="text-black-800 capitalize">{borrow.pickupSession}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BorrowDetail;