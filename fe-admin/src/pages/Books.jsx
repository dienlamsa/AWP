import React, { useEffect, useState } from "react";
import { BooksAPI } from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FiEdit2, FiEye, FiTrash2 } from "react-icons/fi";

const Books = () => {

  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [hotFilter, setHotFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const data = await BooksAPI.getBooks();
      setBooks(data);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Không tải được sách");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const onDelete = async (book) => {

    const result = await Swal.fire({
      title: "Xóa sách?",
      text: book.title,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy"
    });

    if (!result.isConfirmed) return;

    try {
      await BooksAPI.deleteBook(book._id);
      setBooks(prev => prev.filter(b => b._id !== book._id));
      toast.success("Đã xóa sách");
    } catch (err) {
      console.error(err);
      toast.error("Xóa thất bại");
    }
  };

  const toggleStatus = async (book) => {

    try {

      setTogglingId(book._id);

      const updated = await BooksAPI.updateBook(book._id, {
        status: !book.status
      });

      setBooks(prev =>
        prev.map(b =>
          b._id === book._id ? { ...b, status: updated.status } : b
        )
      );

      toast.success(
        updated.status
          ? "Đã kích hoạt sách"
          : "Đã vô hiệu hóa sách"
      );

    } catch (err) {
      console.error(err);
      toast.error("Không cập nhật được trạng thái");
    } finally {
      setTogglingId(null);
    }

  };

  // FILTER LOGIC
  const filtered = books.filter(b => {

    const matchSearch =
      (b.title || "").toLowerCase().includes(search.toLowerCase());

    const matchCategory =
      !categoryFilter || b.category === categoryFilter;

    const matchHot =
      hotFilter === ""
        ? true
        : hotFilter === "hot"
        ? b.isHot
        : !b.isHot;

    const matchStatus =
      statusFilter === ""
        ? true
        : statusFilter === "active"
        ? b.status
        : !b.status;

    return matchSearch && matchCategory && matchHot && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  // PAGINATION LOGIC
  const paginatedBooks = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // reset page khi filter đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, hotFilter, statusFilter, itemsPerPage]);

  // tránh vượt page
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const totalBooks = books.length;
  const hotBooks = books.filter(b => b.isHot).length;
  const totalStock = books.reduce((sum, b) => sum + (b.quantity || 0), 0);

  return (

    <div className="p-6 space-y-6">

      <h1 className="text-2xl font-semibold">Quản lý sách</h1>

      {/* STAT */}
      <div className="grid grid-cols-3 gap-4">

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Tổng sách</p>
          <p className="text-2xl font-bold">{totalBooks}</p>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Sách HOT</p>
          <p className="text-2xl font-bold text-red-500">{hotBooks}</p>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Tổng kho</p>
          <p className="text-2xl font-bold">{totalStock}</p>
        </div>

      </div>

      {/* ACTION + FILTER */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-wrap gap-3 justify-between items-center">

        {/* SEARCH */}
        <input
          placeholder="Tìm sách..."
          className="border px-3 py-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex gap-2 flex-wrap">

          {/* CATEGORY */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="">Tất cả thể loại</option>
            <option>Kinh tế</option>
            <option>Tâm lý</option>
            <option>Lịch sử</option>
            <option>Văn học</option>
            <option>Toán học</option>
            <option>Công nghệ</option>
            <option>Trinh thám</option>
            <option>Kinh dị</option>
            <option>Ngôn tình</option>
            <option>Khoa học</option>
            <option>Thiếu nhi</option>
            <option>Kỹ năng sống</option>
            <option>Khác</option>
          </select>

          {/* HOT */}
          <select
            value={hotFilter}
            onChange={(e) => setHotFilter(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="">Tất cả</option>
            <option value="hot">HOT</option>
            <option value="normal">Không HOT</option>
          </select>

          {/* STATUS */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border px-3 py-2 rounded"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Vô hiệu</option>
          </select>

          {/* RESET */}
          <button
            onClick={() => {
              setSearch("");
              setCategoryFilter("");
              setHotFilter("");
              setStatusFilter("");
            }}
            className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Reset
          </button>

        </div>

        {/* ADD */}
        <button
          onClick={() => navigate("/admin/books/create")}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
        >
          + Thêm sách
        </button>

      </div>

      {/* RESULT COUNT */}
      <p className="text-sm text-gray-500">
        Tìm thấy {filtered.length} sách
      </p>

      {/* TABLE */}
      <div className="bg-white shadow rounded overflow-hidden">

        <table className="min-w-full text-sm">

          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Tên</th>
              <th className="p-3 text-left">Thể loại</th>
              <th className="p-3 text-center">Giá</th>
              <th className="p-3 text-center">Kho</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody>

            {loading && (
              <tr>
                <td colSpan="10" className="text-center p-6">
                  Đang tải...
                </td>
              </tr>
            )}

            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan="10" className="text-center p-6 text-gray-500">
                  Không có sách
                </td>
              </tr>
            )}

            {!loading && paginatedBooks.map(b => (

              <tr key={b._id} className="border-t hover:bg-gray-50">

                <td className="p-3 font-medium">{b.title || "-"}</td>
                <td className="p-3">{b.category || "-"}</td>

                <td className="p-3 text-center">
                  {b.price ? `${b.price.toLocaleString("vi-VN")} đ` : "-"}
                </td>

                <td className="p-3 text-center">{b.quantity ?? "-"}</td>

                
                {/* STATUS */}
                <td className="p-3 text-center">

                  <label className="inline-flex items-center cursor-pointer">

                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={b.status}
                      disabled={togglingId === b._id}
                      onChange={() => toggleStatus(b)}
                    />

                    <div className="
                      w-11 h-6 bg-gray-200 rounded-full peer
                      peer-checked:bg-green-500
                      relative
                      after:content-['']
                      after:absolute
                      after:top-0.5
                      after:left-0.5
                      after:bg-white
                      after:border
                      after:rounded-full
                      after:h-5
                      after:w-5
                      after:transition-all
                      peer-checked:after:translate-x-full
                    " />

                    <span className="ml-2 text-xs">
                      {b.status ? "Hoạt động" : "Vô hiệu"}
                    </span>

                  </label>

                </td>

                {/* ACTION */}
                <td className="p-3">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => navigate(`/admin/books/${b._id}`)}
                      className="p-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                    >
                      <FiEye />
                    </button>

                    <button
                      onClick={() => navigate(`/admin/books/${b._id}/edit`)}
                      className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      <FiEdit2 />
                    </button>

                    <button
                      onClick={() => onDelete(b)}
                      className="p-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      <FiTrash2 />
                    </button>

                  </div>
                </td>

              </tr>

            ))}

          </tbody>

        </table>
        {/* PAGINATION */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200 bg-gray-50">

          {/* LEFT */}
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

          {/* RIGHT */}
          <div className="flex items-center gap-3">

            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              ← Trước
            </button>

            <span className="text-sm">
              Trang <b>{currentPage}</b> / <b>{totalPages}</b>
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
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

export default Books;