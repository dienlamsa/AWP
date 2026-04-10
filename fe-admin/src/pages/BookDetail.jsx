import React, { useEffect, useState } from "react";
import { BooksAPI } from "../services/api";
import { useParams, useNavigate } from "react-router-dom";

const BookDetail = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);

  useEffect(() => {
    const load = async () => {
      const data = await BooksAPI.getBookById(bookId);
      setBook(data);
    };
    load();
  }, [bookId]);

  if (!book) return <div className="p-6">Đang tải...</div>;

  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">📘 Chi tiết sách</h1>

        <button
          onClick={() => navigate("/admin/books")}
          className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
        >
          ← Quay lại
        </button>
      </div>

      {/* MAIN CARD */}
      <div className="bg-white rounded-2xl shadow p-6 grid md:grid-cols-3 gap-6">

        {/* IMAGE */}
        <div className="flex flex-col items-center">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-56 h-72 object-cover rounded-xl shadow"
            />
          ) : (
            <div className="w-56 h-72 flex items-center justify-center bg-gray-100 rounded-xl">
              No Image
            </div>
          )}

          {/* BADGES */}
          <div className="flex gap-2 mt-4 flex-wrap justify-center">
            {book.isHot && (
              <span className="px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full">
                🔥 HOT
              </span>
            )}
            {book.isForSale && (
              <span className="px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">
                Bán
              </span>
            )}
            {book.isForBorrow && (
              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
                Mượn
              </span>
            )}
          </div>
        </div>

        {/* INFO */}
        <div className="md:col-span-2 space-y-4">

          <h2 className="text-xl font-bold">{book.title}</h2>

          <div className="grid grid-cols-2 gap-4 text-sm">

            <p><span className="text-gray-500">Tác giả:</span> {book.author}</p>
            <p><span className="text-gray-500">Thể loại:</span> {book.category}</p>

            <p className="col-span-2">
              <span className="text-gray-500">Giá:</span>{" "}
              <span className="text-indigo-600 font-semibold text-lg">
                {book.price?.toLocaleString("vi-VN")} đ
              </span>
            </p>

            <p><span className="text-gray-500">Tổng kho:</span> {book.quantity}</p>
            <p><span className="text-gray-500">Đã mượn:</span> {book.borrowedQuantity}</p>

            <p className="col-span-2">
              <span className="text-gray-500">Còn lại:</span>{" "}
              <span className="font-semibold text-green-600">
                {book.availableQuantity}
              </span>
            </p>

          </div>

          {/* DESCRIPTION */}
          <div className="pt-4 border-t">
            <p className="font-semibold mb-2">📖 Mô tả</p>
            <p className="text-gray-600 leading-relaxed">
              {book.description || "Không có mô tả"}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default BookDetail;