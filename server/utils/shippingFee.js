// Phí ship theo khu vực — có thể điều chỉnh
const SHIPPING_ZONES = {
  inner: {
    label: "Nội thành",
    fee: 20000,
    districts: [
      "Quận 1", "Quận 2", "Quận 3", "Quận 4", "Quận 5",
      "Quận 6", "Quận 7", "Quận 8", "Quận 9", "Quận 10",
      "Quận 11", "Quận 12", "Bình Thạnh", "Gò Vấp",
      "Phú Nhuận", "Tân Bình", "Tân Phú", "Thủ Đức"
    ]
  },
  outer: {
    label: "Ngoại thành",
    fee: 35000,
    districts: [
      "Bình Chánh", "Cần Giờ", "Củ Chi", "Hóc Môn", "Nhà Bè"
    ]
  }
};

const getShippingFee = (district) => {
  for (const [zone, data] of Object.entries(SHIPPING_ZONES)) {
    if (data.districts.includes(district)) {
      return { zone, fee: data.fee, label: data.label };
    }
  }
  // Mặc định ngoại thành nếu không tìm thấy
  return { zone: "outer", fee: 35000, label: "Ngoại thành" };
};

module.exports = { SHIPPING_ZONES, getShippingFee };