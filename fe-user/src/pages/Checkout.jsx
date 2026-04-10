import React, { useState } from "react";
import { OrdersAPI } from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Checkout = () => {
  const navigate = useNavigate();

  const [method, setMethod] = useState("pickup");

  const [form, setForm] = useState({
    pickupDate: "",
    pickupSession: "morning",

    deliveryAddress: "",
    deliveryDate: "",
    deliveryTimeSlot: "morning",

    receiverName: "",
    receiverPhone: ""
  });

  const handleSubmit = async () => {
    try {
      const payload = {
        deliveryMethod: method,
        items: JSON.parse(localStorage.getItem("cart") || "[]"),
        ...form
      };

      await OrdersAPI.createOrder(payload);

      toast.success("Đặt hàng thành công");
      localStorage.removeItem("cart");
      navigate("/orders");

    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi");
    }
  };

  return (
    <div className="p-6 space-y-4">

      <h1 className="text-xl font-semibold">Thanh toán</h1>

      {/* METHOD */}
      <select
        value={method}
        onChange={(e) => setMethod(e.target.value)}
        className="border p-2 rounded"
      >
        <option value="pickup">Đến lấy</option>
        <option value="delivery">Giao hàng</option>
      </select>

      {/* PICKUP */}
      {method === "pickup" && (
        <>
          <input
            type="date"
            onChange={(e) =>
              setForm({ ...form, pickupDate: e.target.value })
            }
          />

          <select
            onChange={(e) =>
              setForm({ ...form, pickupSession: e.target.value })
            }
          >
            <option value="morning">Sáng</option>
            <option value="afternoon">Chiều</option>
          </select>
        </>
      )}

      {/* DELIVERY */}
      {method === "delivery" && (
        <>
          <input
            placeholder="Tên người nhận"
            onChange={(e) =>
              setForm({ ...form, receiverName: e.target.value })
            }
          />

          <input
            placeholder="SĐT"
            onChange={(e) =>
              setForm({ ...form, receiverPhone: e.target.value })
            }
          />

          <input
            placeholder="Địa chỉ"
            onChange={(e) =>
              setForm({ ...form, deliveryAddress: e.target.value })
            }
          />

          <input
            type="date"
            onChange={(e) =>
              setForm({ ...form, deliveryDate: e.target.value })
            }
          />

          <select
            onChange={(e) =>
              setForm({ ...form, deliveryTimeSlot: e.target.value })
            }
          >
            <option value="morning">Sáng</option>
            <option value="afternoon">Chiều</option>
            <option value="evening">Tối</option>
          </select>
        </>
      )}

      <button
        onClick={handleSubmit}
        className="bg-indigo-600 text-white px-4 py-2 rounded"
      >
        Đặt hàng
      </button>

    </div>
  );
};

export default Checkout;