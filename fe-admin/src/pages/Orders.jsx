import React, { useEffect, useState, useCallback } from "react";
import { OrdersAPI } from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { STATUS_MAP, STATUS_STYLE } from "../constants/orderStatus";
import { getAvailableActions, getDisplayStatus } from "../utils/orderUtils";

const Orders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [activeTab, setActiveTab] = useState("pickup");

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // ================= FETCH =================
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (statusFilter) params.append("status", statusFilter);
      if (dateFilter) params.append("pickupDate", dateFilter);

      const res = await OrdersAPI.getOrders(
        params.toString() ? `?${params}` : ""
      );

      setOrders(res.orders || res);
    } catch (err) {
      console.error(err);
      toast.error("Không tải được đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ================= UPDATE STATUS =================
  const updateStatus = async (id, status) => {
    const result = await Swal.fire({
      title: "Xác nhận cập nhật?",
      text: "Thao tác này không thể hoàn tác",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xác nhận",
      cancelButtonText: "Hủy",
    });

    if (!result.isConfirmed) return;

    try {
      setUpdatingId(id);
      await OrdersAPI.updateStatus(id, { status });
      toast.success("Cập nhật thành công");
      fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Cập nhật thất bại");
    } finally {
      setUpdatingId(null);
    }
  };

  // ================= FILTER =================
  const filtered = orders
  .filter((o) =>
    (o.user?.email || "").toLowerCase().includes(search.toLowerCase())
  )
  .filter((o) =>
    activeTab === "pickup"
      ? o.deliveryMethod === "pickup"
      : o.deliveryMethod === "delivery"
  )
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // ================= PAGINATION =================
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  const paginatedOrders = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, dateFilter, itemsPerPage, activeTab]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // ================= STATS =================
 const totalOrders = filtered.length;

  const processingOrders = filtered.filter(
    (o) => ["ready", "shipping"].includes(o.status)
  ).length;

  const completedOrders = filtered.filter(
    (o) => ["pickedup", "delivered"].includes(o.status)
  ).length;

  const totalRevenue = filtered
    .filter((o) => ["pickedup", "delivered"].includes(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl font-semibold">Quản lý đơn hàng</h1>

      {/* ================= TABS ================= */}
      <div className="flex gap-3">
        <button
          onClick={() => setActiveTab("pickup")}
          className={`px-4 py-2 rounded ${
            activeTab === "pickup"
              ? "bg-indigo-600 text-white"
              : "bg-gray-200"
          }`}
        >
          🏪 Nhận tại cửa hàng
        </button>

        <button
          onClick={() => setActiveTab("delivery")}
          className={`px-4 py-2 rounded ${
            activeTab === "delivery"
              ? "bg-indigo-600 text-white"
              : "bg-gray-200"
          }`}
        >
          🚚 Giao hàng
        </button>

      </div>
      {/* STAT */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Tổng đơn</p>
          <p className="text-2xl font-bold">{totalOrders}</p>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Đang xử lý</p>
          <p className="text-2xl font-bold text-yellow-600">
            {processingOrders}
          </p>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Hoàn thành</p>
          <p className="text-2xl font-bold text-green-600">
            {completedOrders}
          </p>
        </div>

        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-500">Doanh thu</p>
          <p className="text-2xl font-bold text-indigo-600">
            {totalRevenue.toLocaleString()} đ
          </p>
        </div>

      </div>

      {/* FILTER */}
      <div className="bg-white p-4 rounded shadow flex flex-wrap gap-3 items-center">

        <input
          placeholder="Tìm email..."
          className="border px-3 py-2 rounded w-60"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="border px-3 py-2 rounded"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border px-3 py-2 rounded"
        >
          <option value="">Tất cả</option>
          <option value="ready">Đang chờ</option>
          <option value="pickedup">Đã lấy</option>
          <option value="shipping">Đang giao</option>
          <option value="delivered">Đã giao</option>
          <option value="cancelled">Đã hủy</option>
          <option value="expired">Quá hạn</option>
        </select>

      </div>

      {/* TABLE */}
      <div className="bg-white shadow rounded overflow-hidden">
        <table className="min-w-full text-sm">

          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">User</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-center">Items</th>
              <th className="p-3 text-center">Total</th>
              <th className="p-3 text-center">Thời gian</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center p-6">
                  Đang tải...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center p-6 text-gray-500">
                  Không có đơn hàng
                </td>
              </tr>
            ) : (
              paginatedOrders.map((o) => {
                const actions = getAvailableActions(o);
                const isDone = ["cancelled", "delivered", "pickedup", "expired"].includes(o.status);
                const displayStatus = getDisplayStatus(o);

                return (
                  <tr key={o._id} className="border-t hover:bg-gray-50">

                    <td className="p-3">
                      {o.user?.firstName} {o.user?.lastName}
                    </td>

                    <td className="p-3">{o.user?.email}</td>

                    <td className="p-3 text-center">
                      {o.items?.length || 0}
                    </td>

                    <td className="p-3 text-center">
                      {o.totalAmount?.toLocaleString()} đ
                    </td>

                    <td className="p-3 text-center">
                      {o.deliveryMethod === "pickup"
                        ? new Date(o.pickupDate).toLocaleDateString("vi-VN")
                        : new Date(o.deliveryDate).toLocaleDateString("vi-VN")}
                    </td>

                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        STATUS_STYLE[displayStatus] || "bg-gray-100"
                      }`}>
                        {STATUS_MAP[displayStatus] || "Không rõ"}
                      </span>
                    </td>

                    <td className="p-3 text-center space-x-2">

                      <button
                        onClick={() => navigate(`/admin/orders/${o._id}`)}
                        className="px-3 py-1 bg-indigo-600 text-white rounded"
                      >
                        Xem
                      </button>

                      <select
                        value=""
                        disabled={isDone || updatingId === o._id}
                        onChange={(e) => updateStatus(o._id, e.target.value)}
                        className="border px-2 py-1 rounded disabled:opacity-50"
                      >
                        <option value="">
                          {isDone ? "Đã hoàn tất" : "-- Hành động --"}
                        </option>

                        {actions.map((a) => (
                          <option key={a.value} value={a.value}>
                            {a.label}
                          </option>
                        ))}
                      </select>

                    </td>

                  </tr>
                );
              })
            )}
          </tbody>

        </table>

        {/* PAGINATION */}
        <div className="flex justify-between items-center p-4 border-t bg-gray-50">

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
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              ← Trước
            </button>

            <span className="text-sm">
              Trang <b>{currentPage}</b> / <b>{totalPages}</b>
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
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

export default Orders;