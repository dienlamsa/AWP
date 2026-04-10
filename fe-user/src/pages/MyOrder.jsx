import React, { useEffect, useState } from "react";
import { OrdersAPI } from "../services/api";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await OrdersAPI.getMyOrders(); // cần backend endpoint /orders/my-orders
      setOrders(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Đơn hàng của tôi</h1>
      {loading && <div>Đang tải...</div>}
      {!loading && orders.length === 0 && <div>Bạn chưa có đơn hàng nào</div>}

      {!loading && orders.map((o) => (
        <div key={o._id} className="bg-white shadow rounded p-4 space-y-2">
          <p><b>Date:</b> {new Date(o.createdAt).toLocaleDateString()}</p>
          <p><b>Total:</b> {o.totalAmount?.toLocaleString("vi-VN")} đ</p>
          <p><b>Status:</b> {o.status}</p>
          <div>
            <b>Items:</b>
            <ul>
              {o.items.map((i) => (
                <li key={i._id}>{i.book?.title} x {i.quantity}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyOrders;