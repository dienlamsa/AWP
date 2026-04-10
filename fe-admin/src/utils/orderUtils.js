export const getAvailableActions = (order) => {
  const { status, deliveryMethod } = order;

  // DONE → không cho thao tác nữa
  if (["cancelled", "delivered", "pickedup", "expired"].includes(status)) {
    return [];
  }

  // ================= PICKUP =================
  if (deliveryMethod === "pickup") {
    if (status === "ready") {
      return [
        { value: "pickedup", label: "Đã lấy" },
        { value: "cancelled", label: "Hủy đơn" },
        { value: "expired", label: "Quá hạn" } // 👈 thêm cái này
      ];
    }
  }

  // ================= DELIVERY =================
  if (deliveryMethod === "delivery") {
    if (status === "ready") {
      return [
        { value: "shipping", label: "Đã xử lý" },
        { value: "cancelled", label: "Hủy đơn" }
      ];
    }

    if (status === "shipping") {
      return [
        { value: "delivered", label: "Đã giao" },
        { value: "cancelled", label: "Hủy đơn" }
      ];
    }
  }

  return [];
};

export const getDisplayStatus = (order) => {
  if (!order) return "unknown";

  const { status, deliveryMethod } = order;

  // READY → tách theo deliveryMethod
  if (status === "ready") {
    if (deliveryMethod === "pickup") return "ready_pickup";
    if (deliveryMethod === "delivery") return "ready_delivery";
  }

  return status;
};