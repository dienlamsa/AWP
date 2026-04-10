import { useEffect, useState } from "react";
import API from "../services/axiosInstance";
import BookCard from "../components/BookCard";
import Books from "../../../fe-admin/src/pages/Books";

export default function Home() {

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    API.get("/books")
      .then(res => setBooks(res.data))
      .catch(err => console.log(err));
  }, []);

  // LẤY CATEGORY
  const categories = [
    ...new Set(books.map(b => b.category).filter(Boolean))
  ];

  // SORT CATEGORY (HOT lên đầu)
  const sortedCategories = [
    "HOT",
    ...categories.filter(c => c !== "HOT").sort()
  ];

  // FILTER SEARCH + CATEGORY
  const filteredBooks = books.filter(b => {

    const matchSearch =
      (b.title || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchCategory =
      !selectedCategory ||
      (selectedCategory === "HOT"
        ? b.isHot
        : b.category === selectedCategory);

    return matchSearch && matchCategory;
  });

  return (
    <>
      <div className="bg-[#FBEFEF] min-h-screen">
        <div className="max-w-7xl mx-auto px-6 pb-20">

          {/* HERO */}
          <div
            className="mt-6 rounded-xl py-20 text-center"
            style={{
              background: "linear-gradient(90deg, #FBE6E4 27%, #FCECD9 100%)"
            }}
          >
            <h1 className="text-4xl font-bold mb-4">
              Chào mừng đến với Book Haven
            </h1>

            <p className="text-gray-600 max-w-2xl mx-auto">
              Khám phá thế giới tri thức với hàng nghìn đầu sách chất lượng.
            </p>
          </div>

          {/* 🔥 SEARCH + FILTER */}
          <div className="flex gap-4 mt-10 bg-white p-4 rounded-lg shadow border border-gray-100  flex-wrap justify-between items-center">

            <input
              placeholder="Tìm sách..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border px-4 py-2 rounded-lg"
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border px-4 py-2 rounded-lg"
            >
              <option value="">Tất cả thể loại</option>
              <option value="HOT">🔥 Sách hot</option>
              {categories.sort().map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

          </div>

          {/* 🔥 HIỂN THỊ */}

          {/* Nếu đang search hoặc chọn filter */}
          {(search || selectedCategory) ? (

            <div className="mt-10">

              <h2 className="text-2xl font-bold mb-6">
                Kết quả tìm kiếm
              </h2>

              <div className="grid grid-cols-4 gap-8">
                {filteredBooks.map(book => (
                  <BookCard key={book._id} book={book} />
                ))}
              </div>

              {filteredBooks.length === 0 && (
                <p className="text-gray-500 mt-6">
                  Không tìm thấy sách
                </p>
              )}

            </div>

          ) : (

            <>
              {/* 🔥 HOT luôn đầu */}
              <h2 className="text-2xl font-bold mt-16 mb-6">
                🔥 Sách hot
              </h2>

              <div className="grid grid-cols-4 gap-8">
                {books
                  .filter(b => b.isHot)
                  .map(book => (
                    <BookCard key={book._id} book={book} />
                  ))}
              </div>

              {/* 🔥 CATEGORY DYNAMIC */}
              {sortedCategories
                .filter(c => c !== "HOT")
                .map(category => (

                  <div key={category}>

                    <h2 className="text-2xl font-bold mt-16 mb-2">
                      📚 {category}
                    </h2>

                    <p className="text-gray-500 mb-6">
                      Sách thuộc thể loại {category}
                    </p>

                    <div className="grid grid-cols-4 gap-8">
                      {books
                        .filter(b => b.category === category)
                        .map(book => (
                          <BookCard key={book._id} book={book} />
                        ))}
                    </div>
                    
                  </div>

                ))}

            </>
          )}

        </div>
      </div>
    </>
  );
}
