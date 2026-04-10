import React, { useEffect, useState } from "react";
import { BooksAPI } from "../services/api";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const EditBook = () => {

  const { bookId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    price: "",
    quantity: "",
    coverImage: "",
    description: "",
    isHot: false,
    isForSale: true,
    isForBorrow: true,
    status: true
  });

  const categories = [
    "Kinh tế",
    "Tâm lý",
    "Lịch sử",
    "Văn học",
    "Toán học",
    "Công nghệ",
    "Trinh thám",
    "Kinh dị",
    "Ngôn tình",
    "Khoa học",
    "Thiếu nhi",
    "Kỹ năng sống",
    "Khác"
  ];

  useEffect(() => {

    const loadBook = async () => {
      try {

        const data = await BooksAPI.getBookById(bookId);

        setForm({
          title: data.title || "",
          author: data.author || "",
          category: data.category.trim() || "",
          price: data.price || "",
          quantity: data.quantity || "",
          coverImage: data.coverImage || "",
          description: data.description || "",
          isHot: data.isHot || false,
          isForSale: data.isForSale ?? true,
          isForBorrow: data.isForBorrow ?? true,
          status: data.status ?? true
        });

      } catch (err) {
        console.error(err);
        toast.error("Không tải được sách");
      }
    };

    if (bookId) loadBook();

  }, [bookId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value 
    }));
  };

  const submit = async (e) => {

    e.preventDefault();

    if (!form.title || !form.author || !form.category || !form.price || !form.quantity || !form.description)  {
      toast.error("Vui lòng nhập đầy đủ các trường bắt buộc (*)");
      return;
    }

    try {

      await BooksAPI.updateBook(bookId, form);

      toast.success("Cập nhật thành công");
      navigate("/admin/books");

    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Cập nhật thất bại");
    }

  };

  return (

    <div className="p-8 flex justify-center">

      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-3xl">

        <div className="flex items-center justify-between mb-6 border-b pb-4">

          <h1 className="text-2xl font-semibold">
            Cập nhật sách
          </h1>

          <span
            className={`px-3 py-1 text-xs font-medium rounded-full ${
              form.status
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {form.status ? "Hoạt động" : "Vô hiệu"}
          </span>

        </div>

        <form onSubmit={submit} className="space-y-6">

          <div className="grid grid-cols-2 gap-6">

            <div>
              <label className="block text-sm mb-1">
                Tên sách *
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="border p-2 w-full rounded"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Tác giả *
              </label>
              <input
                name="author"
                value={form.author}
                onChange={handleChange}
                className="border p-2 w-full rounded"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Thể loại *
              </label>
              <select
                name="category"
                value={form.category.trim()}
                onChange={handleChange}
                className="border p-2 w-full rounded"
              >
                <option value="">-- Chọn --</option>
                {categories.map((c, i) => (
                  <option key={i} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">
                Giá *
              </label>
              <input
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
                className="border p-2 w-full rounded"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Số lượng *
              </label>
              <input
                name="quantity"
                type="number"
                value={form.quantity}
                onChange={handleChange}
                className="border p-2 w-full rounded"
              />
            </div>

            <div className="flex items-center mt-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isHot"
                  checked={form.isHot}
                  onChange={handleChange}
                />
                Sách HOT
              </label>
            </div>

            <div className="flex gap-6 mt-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isForSale"
                  checked={form.isForSale}
                  onChange={handleChange}
                />
                Cho phép mua
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isForBorrow"
                  checked={form.isForBorrow}
                  onChange={handleChange}
                />
                Cho phép mượn
              </label>
            </div>

          </div>

          <div>
            <label className="block text-sm mb-1">
              URL ảnh
            </label>
            <input
              name="coverImage"
              value={form.coverImage}
              onChange={handleChange}
              className="border p-2 w-full rounded"
            />
          </div>

          {form.coverImage && (
            <img
              src={form.coverImage}
              alt="preview"
              className="h-40 rounded border"
            />
          )}

          <div>
            <label className="block text-sm mb-1">
              Mô tả
            </label>
            <textarea
              name="description"
              rows="4"
              value={form.description}
              onChange={handleChange}
              className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3">

            <button
              type="button"
              onClick={() => navigate("/admin/books")}
              className="px-4 py-2 border rounded"
            >
              Hủy
            </button>

            <button className="bg-indigo-600 text-white px-5 py-2 rounded">
              Cập nhật
            </button>

          </div>

        </form>

      </div>

    </div>

  );

};

export default EditBook;