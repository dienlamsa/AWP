import React, { useEffect, useState } from "react";
import { BorrowsAPI } from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FiCheck, FiEye } from "react-icons/fi";

const Borrows = () => {

  const navigate = useNavigate();

  const [borrows, setBorrows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [statusFilter, setStatusFilter] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchBorrows = async () => {
    try {
      setLoading(true);
      const data = await BorrowsAPI.getBorrows();
      setBorrows(data);
    } catch (err) {
      console.error(err);
      toast.error("Không tải được borrow records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrows();
  }, []);

  // ================= ACTION =================
  const returnBook = async (borrow) => {
    const result = await Swal.fire({
      title: "Trả sách?",
      text: borrow.book?.title,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Trả",
      cancelButtonText: "Hủy"
    });

    if (!result.isConfirmed) return;

    try {
      await BorrowsAPI.returnBook(borrow._id);

      setBorrows(prev =>
        prev.map(b =>
          b._id === borrow._id
            ? { ...b, status: "returned" }
            : b
        )
      );

      toast.success("Đã trả sách");

    } catch (err) {
      console.error(err);
      toast.error("Trả sách thất bại");
    }
  };

  const pickupBorrow = async (borrow) => {
    const result = await Swal.fire({
      title: "Xác nhận nhận sách?",
      text: borrow.book?.title,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Nhận",
      cancelButtonText: "Hủy"
    });

    if (!result.isConfirmed) return;

    try {
      await BorrowsAPI.pickupBorrow(borrow._id);

      setBorrows(prev =>
        prev.map(b =>
          b._id === borrow._id
            ? { ...b, status: "borrowed" }
            : b
        )
      );

      toast.success("Đã nhận sách");

    } catch (err) {
      console.error(err);
      toast.error("Nhận sách thất bại");
    }
  };

  // ================= FILTER =================
  const filtered = borrows.filter(b => {

    const d = new Date(b.borrowDate);

    const matchDay = !day || d.getDate() === Number(day);
    const matchMonth = !month || (d.getMonth() + 1) === Number(month);
    const matchYear = !year || d.getFullYear() === Number(year);

    const matchSearch =
      (b.book?.title || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchStatus =
      !statusFilter || b.status === statusFilter;

    return matchDay && matchMonth && matchYear && matchSearch && matchStatus;
  });

  // ================= PAGINATION =================
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  const paginatedBorrows = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, day, month, year, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // ================= STATS =================
  const totalBorrows = borrows.length;
  const borrowedCount = borrows.filter(b => b.status === "borrowed").length;
  const returnedCount = borrows.filter(b => b.status === "returned").length;

  return (

    <div className="p-6 space-y-6">

      <h1 className="text-2xl font-semibold">
        Quản lý mượn sách
      </h1>

      {/* STAT */}
      <div className="grid grid-cols-3 gap-4">

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Tổng lượt mượn</p>
          <p className="text-2xl font-bold">{totalBorrows}</p>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Đang mượn</p>
          <p className="text-2xl font-bold text-blue-600">
            {borrowedCount}
          </p>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Đã trả</p>
          <p className="text-2xl font-bold text-green-600">
            {returnedCount}
          </p>
        </div>

      </div>

      {/* FILTER */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-wrap gap-3 justify-between items-center">  

        <input
          placeholder="Tìm sách..."
          className="border px-3 py-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex gap-2 flex-wrap">

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="borrowed">Đang mượn</option>
            <option value="returned">Đã trả</option>
            <option value="overdue">Quá hạn</option>
            <option value="cancelled">Đã huỷ</option>
            <option value="reserved">Đặt trước</option>
          </select>

          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("");
              setDay("");
              setMonth("");
              setYear("");
            }}
            className="px-3 py-2 bg-gray-200 rounded"
          >
            Reset
          </button>

        </div>

        <button
          onClick={() => navigate("/admin/borrows/create")}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
        >
          + Thêm lượt mượn
        </button>

      </div>

      {/* TABLE */}
      <div className="bg-white shadow rounded overflow-hidden">

        <table className="min-w-full text-sm">

          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">User</th>
              <th className="p-3 text-left">Book</th>
              <th className="p-3 text-center">Số lượng</th>
              <th className="p-3 text-center">Borrow Date</th>
              <th className="p-3 text-center">Due Date</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="7" className="text-center p-6">Đang tải...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center p-6 text-gray-500">
                  Không có sách mượn
                </td>
              </tr>
            ) : (
              paginatedBorrows.map(b => (

                <tr key={b._id} className="border-t hover:bg-gray-50">

                  <td className="p-3">
                    {b.user
                      ? `${b.user.firstName || ""} ${b.user.lastName || ""}`
                      : "-"}
                  </td>

                  <td className="p-3">{b.book?.title || "-"}</td>

                  <td className="p-3 text-center">{b.quantity}</td>

                  <td className="p-3 text-center">
                    {new Date(b.borrowDate).toLocaleDateString()}
                  </td>

                  <td className="p-3 text-center">
                    {new Date(b.dueDate).toLocaleDateString()}
                  </td>

                  {/* STATUS */}
                  <td className="p-3 text-center">

                    {b.status === "borrowed" && (
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 text-xs rounded">
                        Đang mượn
                      </span>
                    )}

                    {b.status === "returned" && (
                      <span className="bg-green-100 text-green-700 px-2 py-1 text-xs rounded">
                        Đã trả
                      </span>
                    )}

                    {b.status === "overdue" && (
                      <span className="bg-red-100 text-red-700 px-2 py-1 text-xs rounded">
                        Quá hạn
                      </span>
                    )}

                    {b.status === "cancelled" && (
                      <span className="bg-gray-200 text-gray-700 px-2 py-1 text-xs rounded">
                        Đã huỷ
                      </span>
                    )}

                    {b.status === "reserved" && (
                      <span className="bg-yellow-100 text-yellow-700 px-2 py-1 text-xs rounded">
                        Đặt trước
                      </span>
                    )}

                  </td>

                  {/* ACTION */}
                  <td className="p-3">
                    <div className="flex justify-center gap-2">

                      <button
                        onClick={() => navigate(`/admin/borrows/${b._id}`)}
                        className="p-2 bg-gray-500 text-white rounded"
                      >
                        <FiEye />
                      </button>

                      {(b.status === "borrowed" || b.status === "overdue") && (
                        <button
                          onClick={() => returnBook(b)}
                          className="p-2 bg-green-600 text-white rounded"
                        >
                          <FiCheck />
                        </button>
                      )}

                      {b.status === "borrowed" && (
                        <button
                          onClick={async () => {
                            if (!window.confirm("Huỷ lượt mượn?")) return;
                            await BorrowsAPI.cancelBorrow(b._id);
                            fetchBorrows();
                          }}
                          className="p-2 bg-red-500 text-white rounded"
                        >
                          ✕
                        </button>
                      )}

                      {b.status === "reserved" && (
                        <button
                          onClick={() => pickupBorrow(b)}
                          className="px-2 py-1 bg-indigo-500 text-white rounded"
                        >
                          Nhận sách
                        </button>
                      )}

                    </div>
                  </td>

                </tr>

              ))
            )}

          </tbody>

        </table>

        {/* PAGINATION */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200 mt-4 bg-gray-50">

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Hiển thị</span>

            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="border px-2 py-1 rounded"
            >
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
              <option value={100}>100 / trang</option>
            </select>
          </div>

          <div className="flex items-center gap-3">

            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              ← Trước
            </button>

            <span className="text-sm">
              Trang <b>{currentPage}</b> / <b>{totalPages}</b>
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Sau →
            </button>

          </div>

        </div>

      </div>

    </div>
  );

};

export default Borrows;