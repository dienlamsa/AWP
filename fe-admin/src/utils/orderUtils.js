export const getAvailableActions = (order) => {
  const { status, deliveryMethod } = order;

  if (["cancelled", "delivered", "pickedup", "expired"].includes(status)) {
    return [];
  }

  if (deliveryMethod === "pickup") {
    if (status === "ready") {
      return [
        { value: "pickedup", label: "Đã lấy" },
        { value: "expired", label: "Quá hạn" },
        { value: "cancelled", label: "Hủy đơn" },
      ];
    }
  }

  if (deliveryMethod === "delivery") {
    if (status === "ready") {
      return [
        { value: "shipping", label: "Đang giao" },
        { value: "cancelled", label: "Hủy đơn" },
      ];
    }
    if (status === "shipping") {
      return [
        { value: "delivered", label: "Đã giao" },
        { value: "cancelled", label: "Hủy đơn" },
      ];
    }
  }

  return [];
};

export const getDisplayStatus = (order) => {
  if (!order) return "unknown";
  const { status, deliveryMethod } = order;

  if (status === "ready") {
    if (deliveryMethod === "pickup") return "ready_pickup";
    if (deliveryMethod === "delivery") return "ready_delivery";
  }

  return status;
};