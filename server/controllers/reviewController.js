const mongoose = require("mongoose");
const Review = require("../models/Review");
const Order = require("../models/Order");

// ------------------------------------
// 1. SUBMIT CUSTOMER REVIEW
// ------------------------------------
const createReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (!comment || comment.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Review must contain at least 5 characters",
      });
    }

    // Verify customer has a delivered order containing this product
    const order = await Order.findOne({
      user: req.user.id,
      orderStatus: "DELIVERED",
      "items.product": productId,
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message: "You can review only products from delivered orders",
      });
    }

    // Prevent duplicate reviews
    const existingReview = await Review.findOne({
      user: req.user.id,
      product: productId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    const review = await Review.create({
      user: req.user.id,
      product: productId,
      order: order._id,
      rating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully. Waiting for approval.",
      review,
    });

  } catch (error) {
    console.error("Create Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit review",
    });
  }
};

// ------------------------------------
// 2. GET APPROVED REVIEWS FOR A PRODUCT
// ------------------------------------
const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const reviews = await Review.find({
      product: productId,
      status: "APPROVED",
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) /
          totalReviews
        : 0;

    return res.status(200).json({
      success: true,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
      reviews,
    });

  } catch (error) {
    console.error("Get Product Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

// ------------------------------------
// GET ALL APPROVED REVIEWS FOR LOVE NOTES PAGE
// ------------------------------------
const getAllApprovedReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      status: "APPROVED",
    })
      .populate("user", "name")
      .populate("product", "name image")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) /
          totalReviews
        : 0;

    return res.status(200).json({
      success: true,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
      reviews,
    });
  } catch (error) {
    console.error("Get All Approved Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch approved reviews",
    });
  }
};

// ------------------------------------
// 3. GET LOGGED-IN CUSTOMER'S REVIEWS
// ------------------------------------
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      user: req.user.id,
    })
      .populate("product", "name image price")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reviews,
    });

  } catch (error) {
    console.error("Get My Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your reviews",
    });
  }
};

// ------------------------------------
// 4. UPDATE CUSTOMER REVIEW
// ------------------------------------
const updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (!comment || comment.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Review must contain at least 5 characters",
      });
    }

    const review = await Review.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    review.rating = rating;
    review.comment = comment.trim();

    // Edited reviews must be approved again
    review.status = "PENDING";

    await review.save();

    return res.status(200).json({
      success: true,
      message: "Review updated and submitted for approval",
      review,
    });

  } catch (error) {
    console.error("Update Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update review",
    });
  }
};

// ------------------------------------
// 5. DELETE CUSTOMER'S OWN REVIEW
// ------------------------------------
const deleteMyReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });

  } catch (error) {
    console.error("Delete Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete review",
    });
  }
};

// ------------------------------------
// 6. ADMIN: GET ALL REVIEWS
// ------------------------------------
const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("product", "name image price")
      .populate("order", "orderStatus createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalReviews: reviews.length,
      reviews,
    });

  } catch (error) {
    console.error("Admin Get Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

// ------------------------------------
// 7. ADMIN: APPROVE OR REJECT REVIEW
// ------------------------------------
const updateReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review status",
      });
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Review ${status.toLowerCase()} successfully`,
      review,
    });

  } catch (error) {
    console.error("Update Review Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update review status",
    });
  }
};

// ------------------------------------
// 8. ADMIN: DELETE ANY REVIEW
// ------------------------------------
const adminDeleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });

  } catch (error) {
    console.error("Admin Delete Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete review",
    });
  }
};


const checkReviewEligibility = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const deliveredOrder = await Order.findOne({
      user: req.user.id,
      orderStatus: "DELIVERED",
      "items.product": productId,
    });

    const existingReview = await Review.findOne({
      user: req.user.id,
      product: productId,
    });

    return res.status(200).json({
      success: true,
      eligible: !!deliveredOrder && !existingReview,
      alreadyReviewed: !!existingReview,
    });
  } catch (error) {
    console.error("Check review eligibility error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to check review eligibility",
    });
  }
};


module.exports = {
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
};