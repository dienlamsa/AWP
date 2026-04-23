const express = require("express");
const router = express.Router();
const borrowController = require("../controllers/borrowController");
const { protect } = require("../middleware/auth"); 

// Borrow book
router.post("/", protect, borrowController.borrowBook);

// Return book
router.put("/return/:id", protect, borrowController.returnBook);

// Get my borrows
router.get("/my-borrows", protect, borrowController.getMyBorrows);

// Get all borrows (admin)
router.get("/", protect, borrowController.getAllBorrows);

// Renew borrow
router.put("/renew/:id", protect, borrowController.renewBorrow);

// GET BORROW DETAIL
router.get("/:id", protect, borrowController.getBorrowById);

// Admin create borrow
router.post("/admin-create", protect, borrowController.adminCreateBorrow);

// Admin cancel borrow
router.put("/cancel/:id", protect, borrowController.cancelBorrow);

// Admin mark as picked up
router.put("/pickup/:id", protect, borrowController.pickupBorrow);



module.exports = router;