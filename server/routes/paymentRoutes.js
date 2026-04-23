const express = require("express");
const router = express.Router();

// Route tạm thời để test
router.get("/test", (req, res) => {
  res.json({ message: "Payment route is working" });
});

module.exports = router;
