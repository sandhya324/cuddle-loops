
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  createReview,
  getProductReviews,
  getAllApprovedReviews,
  getMyReviews,
  updateReview,
  deleteMyReview,
  getAllReviews,
  updateReviewStatus,
  adminDeleteReview,
  checkReviewEligibility,
} = require("../controllers/reviewController");

// Customer routes
router.get("/eligibility/:productId", protect, checkReviewEligibility);
router.get("/my-reviews", protect, getMyReviews);
router.get("/product/:productId", getProductReviews);
router.get("/approved", getAllApprovedReviews);

router.post("/", protect, createReview);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteMyReview);

// Admin routes
router.get("/admin/all", adminMiddleware, getAllReviews);
router.patch("/admin/:id", adminMiddleware, updateReviewStatus);
router.delete("/admin/:id", adminMiddleware, adminDeleteReview);

module.exports = router;