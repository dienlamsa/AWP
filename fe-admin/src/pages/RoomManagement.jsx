import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import seatService from "../services/seatService";

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    capacity: "",
    rows: "",
    columns: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await seatService.getRooms();
      setRooms(res.data || []);
    } catch (error) {
      toast.error("Không thể tải danh sách phòng");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await seatService.createRoom(formData);
      toast.success("Tạo phòng thành công");
      setShowModal(false);
      fetchRooms();
      setFormData({ name: "", capacity: "", rows: "", columns: "" });
    } catch (error) {
      toast.error("Tạo phòng thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quản lý phòng</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Thêm phòng
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room._id} className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-semibold mb-2">{room.name}</h3>
            <p className="text-gray-600">Sức chứa: {room.capacity} chỗ</p>
            <p className="text-gray-600">Số hàng: {room.rows}</p>
            <p className="text-gray-600">Số cột: {room.columns}</p>
            <p
              className={`text-sm mt-2 ${room.isActive ? "text-green-600" : "text-red-600"}`}
            >
              {room.isActive ? "Đang hoạt động" : "Đã khóa"}
            </p>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Thêm phòng mới</h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Tên phòng"
                className="w-full border rounded p-2 mb-3"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
              <input
                type="number"
                placeholder="Sức chứa"
                className="w-full border rounded p-2 mb-3"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({ ...formData, capacity: e.target.value })
                }
                required
              />
              <input
                type="number"
                placeholder="Số hàng"
                className="w-full border rounded p-2 mb-3"
                value={formData.rows}
                onChange={(e) =>
                  setFormData({ ...formData, rows: e.target.value })
                }
                required
              />
              <input
                type="number"
                placeholder="Số cột"
                className="w-full border rounded p-2 mb-4"
                value={formData.columns}
                onChange={(e) =>
                  setFormData({ ...formData, columns: e.target.value })
                }
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-300 rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  {loading ? "Đang xử lý..." : "Thêm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomManagement;
