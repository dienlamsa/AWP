import React, { useState } from "react";
import { BooksAPI } from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const CreateBook = () => {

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
    isForBorrow: true
  });

  // danh sách thể loại (hard-code)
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
      toast.error("Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }

    try {

      await BooksAPI.createBook(form);

      toast.success("Tạo sách thành công");

      navigate("/admin/books");

    } catch (err) {

      console.error(err);
      toast.error(err?.response?.data?.message || "Tạo sách thất bại");

    }

  };

  return (

    <div className="p-8 flex justify-center">

      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-2xl">

        <h1 className="text-2xl font-semibold mb-6">
          Thêm sách
        </h1>

        <form onSubmit={submit} className="space-y-6">

          {/* GRID 2 COLUMN */}
          <div className="grid grid-cols-2 gap-6">

            {/* TITLE */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Tên sách <span className="text-red-500">*</span>
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* AUTHOR */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Tác giả <span className="text-red-500">*</span>
              </label>
              <input
                name="author"
                value={form.author}
                onChange={handleChange}
                className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* CATEGORY DROPDOWN */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Thể loại <span className="text-red-500">*</span>
              </label>

              <select
                name="category"
                value={form.category.trim()}
                onChange={handleChange}
                className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- Chọn thể loại --</option>

                {categories.map((c, index) => (
                  <option key={index} value={c}>
                    {c}
                  </option>
                ))}

              </select>
            </div>

            {/* PRICE */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Giá (VND) <span className="text-red-500">*</span>
              </label>
              <input
                name="price"
                type="number"
                min="0"
                value={form.price}
                placeholder="Ví dụ: 100000"
                onChange={handleChange}
                className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* QUANTITY */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Số lượng <span className="text-red-500">*</span>
              </label>
              <input
                name="quantity"
                type="number"
                min="0"
                value={form.quantity}
                onChange={handleChange}
                className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* HOT */}
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isHot"
                  checked={form.isHot}
                  onChange={handleChange}
                />
                Sách HOT
              </label>
            </div>

          </div>

          {/* CHECKBOX IS FOR SALE & IS FOR BORROW */}
          <div className="flex gap-6 mt-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isForSale"
                checked={form.isForSale}
                onChange={handleChange}
              />
              Cho phép mua
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isForBorrow"
                checked={form.isForBorrow}
                onChange={handleChange}
              />
              Cho phép mượn
            </label>

          </div>
          
          {/* COVER */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              URL ảnh bìa
            </label>
            <input
              name="coverImage"
              value={form.coverImage}
              placeholder="Link ảnh"
              onChange={handleChange}
              className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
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

          {/* BUTTON */}
          <div className="flex justify-end gap-3">

            <button
              type="button"
              onClick={() => navigate("/admin/books")}
              className="px-4 py-2 border rounded hover:bg-gray-100"
            >
              Hủy
            </button>

            <button
              className="bg-indigo-600 text-white px-5 py-2 rounded hover:bg-indigo-700"
            >
              Tạo sách
            </button>

          </div>

        </form>

      </div>

    </div>

  );

};

export default CreateBook;