import React, { useEffect, useState, useCallback } from "react";
import { OrdersAPI } from "../services/api";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { STATUS_MAP, STATUS_STYLE } from "../constants/orderStatus";
import { getAvailableActions, getDisplayStatus } from "../utils/orderUtils";

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      const data = await OrdersAPI.getOrderById(id);
      setOrder(data);
    } catch (err) {
      console.error(err);
      toast.error("Không tải được đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // ================= UPDATE STATUS =================
  const updateStatus = async (status) => {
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
      setUpdating(true);
      await OrdersAPI.updateStatus(order._id, { status });
      toast.success("Cập nhật thành công");
      fetchOrder();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Cập nhật thất bại");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="p-6">Đang tải...</div>;
  if (!order) return <div className="p-6">Không tìm thấy đơn</div>;

  const actions = getAvailableActions(order);
  const isDone = ["cancelled", "delivered", "pickedup", "expired"].includes(order.status);
  const displayStatus = getDisplayStatus(order);
  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Chi tiết đơn hàng</h1>

        <button
          onClick={() => navigate("/admin/orders")}
          className="px-3 py-2 border rounded hover:bg-gray-100"
        >
          ← Quay lại
        </button>
      </div>

      {/* INFO */}
      <div className="bg-white shadow rounded-xl p-6 grid md:grid-cols-2 gap-6">

        <div className="space-y-2">
          <p><b>Khách hàng:</b> {order.user ? `${order.user.firstName} ${order.user.lastName}` : "-"}</p>
          <p><b>Email:</b> {order.user?.email}</p>
          <p><b>Tổng tiền:</b> {order.totalAmount?.toLocaleString("vi-VN")} đ</p>
        </div>

        <div className="space-y-2">
          <p><b>Ngày đặt:</b> {new Date(order.createdAt).toLocaleDateString("vi-VN")}</p>

          <p>
            <b>Hình thức:</b>{" "}
            {order.deliveryMethod === "pickup" ? "Đến lấy" : "Giao hàng"}
          </p>

          <p>
            <b>Thời gian:</b>{" "}
            {order.deliveryMethod === "pickup" ? (
              <>
                {new Date(order.pickupDate).toLocaleDateString("vi-VN")}
                <span className="ml-2 text-xs px-2 py-1 bg-gray-100 rounded">
                  {order.pickupSession === "morning" ? "Sáng" : "Chiều"}
                </span>
              </>
            ) : (
              <>
                {new Date(order.deliveryDate).toLocaleDateString("vi-VN")}
                <span className="ml-2 text-xs px-2 py-1 bg-gray-100 rounded">
                  {order.deliveryTimeSlot === "morning"
                    ? "Sáng"
                    : order.deliveryTimeSlot === "afternoon"
                    ? "Chiều"
                    : "Tối"}
                </span>
              </>
            )}
          </p>

          {order.deliveryMethod === "delivery" && (
            <p>
              <b>Địa chỉ:</b> {order.deliveryAddress}
            </p>
          )}

          <p>
            <b>Trạng thái:</b>{" "}
            <span
              className={`px-2 py-1 rounded text-sm font-semibold ${
                STATUS_STYLE[displayStatus] || "bg-gray-100"
              }`}
            >
              {STATUS_MAP[displayStatus] || "Không rõ"}
            </span>
          </p>

          {/* ACTION */}
          <div>
            <b>Hành động:</b>{" "}
            <select
              value=""
              disabled={isDone || updating}
              onChange={(e) => updateStatus(e.target.value)}
              className="ml-2 border px-2 py-1 rounded disabled:opacity-50"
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
          </div>

        </div>

      </div>

      {/* ITEMS */}
      <div className="bg-white shadow rounded-xl overflow-hidden">

        <table className="min-w-full text-sm">

          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Sách</th>
              <th className="p-3 text-center">Giá</th>
              <th className="p-3 text-center">Số lượng</th>
            </tr>
          </thead>

          <tbody>
            {order.items.map((item) => (
              <tr key={item._id} className="border-t hover:bg-gray-50">

                <td className="p-3">
                  <div className="font-medium">
                    {item.book?.title || "Không có tên"}
                  </div>
                  <div className="text-xs text-gray-500">
                    ID: {item.book?._id}
                  </div>
                </td>

                <td className="p-3 text-center">
                  {item.price.toLocaleString("vi-VN")} đ
                </td>

                <td className="p-3 text-center">
                  {item.quantity}
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </div>

    </div>
  );
};

export default OrderDetail;