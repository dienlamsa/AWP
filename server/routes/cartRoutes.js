const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const { protect } = require("../middleware/auth");

router.get("/", protect, cartController.getCart);
router.post("/add", protect, cartController.addToCart);
router.put("/item/:bookId", protect, cartController.updateItem);
router.delete("/item/:bookId", protect, cartController.removeItem);
router.delete("/clear", protect, cartController.clearCart);

module.exports = router;