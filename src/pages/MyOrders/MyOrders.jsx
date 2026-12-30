import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../../assets/assets";

import {
  getMyOrders,
  checkReviewEligibility,
  submitReview,
} from "../../api";

// Format order status
const formatStatus = (status) => {
  if (!status) return "Pending";

  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

// Get product ID
const getProductId = (item) => {
  const product = item.product || item.productId;

  if (!product) return null;

  return typeof product === "object"
    ? product._id
    : product;
};

// Get product name
const getProductName = (item) => {
  const product = item.product || item.productId;

  if (typeof product === "object" && product?.name) {
    return product.name;
  }

  return item.productName || item.name || "Your Product";
};

// Get product image
const getProductImage = (item) => {
  const product = item.product || item.productId;

  const image =
    (typeof product === "object" && product?.image) ||
    item.image;

  if (!image) return null;

  // Resolve image keys such as img_21 from imported assets
  if (typeof image === "string") {
    return assets?.[image] || image;
  }

  return null;
};

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Review states
  const [eligibility, setEligibility] = useState({});
  const [eligibilityLoading, setEligibilityLoading] = useState({});

  const [openReview, setOpenReview] = useState(null);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [reviewErrors, setReviewErrors] = useState({});
  const [reviewMessages, setReviewMessages] = useState({});
  const [submitting, setSubmitting] = useState({});

  // Load customer orders
  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login to view your orders.");
      }

      const data = await getMyOrders(token);

      const removedOrders = JSON.parse(
        localStorage.getItem("removedOrders") || "[]"
      );

      const visibleOrders = data.filter(
        (order) => !removedOrders.includes(order._id)
      );

      setOrders(visibleOrders);
    } catch (err) {
      console.error("Load orders error:", err);
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  // Check review eligibility
  const loadEligibility = async (productId) => {
    if (!productId) return;

    try {
      setEligibilityLoading((prev) => ({
        ...prev,
        [productId]: true,
      }));

      const result = await checkReviewEligibility(productId);

      const reviewData = result?.data || result;

      setEligibility((prev) => ({
        ...prev,
        [productId]: {
          eligible: reviewData.eligible,
          alreadyReviewed: reviewData.alreadyReviewed,
          error: "",
        },
      }));
    } catch (err) {
      console.error("Review eligibility error:", err);

      setEligibility((prev) => ({
        ...prev,
        [productId]: {
          eligible: false,
          alreadyReviewed: false,
          error:
            err.message ||
            "Unable to check review eligibility.",
        },
      }));
    } finally {
      setEligibilityLoading((prev) => ({
        ...prev,
        [productId]: false,
      }));
    }
  };

  // Initial orders fetch
  useEffect(() => {
    loadOrders();
  }, []);

  // Check eligibility for delivered products
  useEffect(() => {
    if (!orders.length) return;

    const productIds = new Set();

    orders.forEach((order) => {
      if (order.orderStatus !== "DELIVERED") return;

      order.items?.forEach((item) => {
        const productId = getProductId(item);

        if (productId) {
          productIds.add(productId);
        }
      });
    });

    productIds.forEach((productId) => {
      if (!eligibility[productId]) {
        loadEligibility(productId);
      }
    });
  }, [orders]);

  // Remove order locally
  const handleRemoveOrder = (orderId) => {
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order._id !== orderId)
    );

    const removedOrders = JSON.parse(
      localStorage.getItem("removedOrders") || "[]"
    );

    if (!removedOrders.includes(orderId)) {
      localStorage.setItem(
        "removedOrders",
        JSON.stringify([...removedOrders, orderId])
      );
    }
  };

  // Open or close review form
  const handleOpenReview = (productId) => {
    setOpenReview((current) =>
      current === productId ? null : productId
    );

    setReviewErrors((prev) => ({
      ...prev,
      [productId]: "",
    }));
  };

  // Change rating
  const handleRatingChange = (productId, rating) => {
    setRatings((prev) => ({
      ...prev,
      [productId]: rating,
    }));
  };

  // Change comment
  const handleCommentChange = (productId, comment) => {
    setComments((prev) => ({
      ...prev,
      [productId]: comment,
    }));
  };

  // Submit review
  const handleSubmitReview = async (productId) => {
    const rating = ratings[productId] || 0;
    const comment = comments[productId]?.trim() || "";

    if (!rating) {
      setReviewErrors((prev) => ({
        ...prev,
        [productId]: "Please select a rating.",
      }));
      return;
    }

    if (comment.length < 5) {
      setReviewErrors((prev) => ({
        ...prev,
        [productId]: "Your review must contain at least 5 characters.",
      }));
      return;
    }

    try {
      setSubmitting((prev) => ({
        ...prev,
        [productId]: true,
      }));

      setReviewErrors((prev) => ({
        ...prev,
        [productId]: "",
      }));

      await submitReview({
        productId,
        rating,
        comment,
      });

      setReviewMessages((prev) => ({
        ...prev,
        [productId]:
          "Thank you! Your review has been submitted and is waiting for approval.",
      }));

      setEligibility((prev) => ({
        ...prev,
        [productId]: {
          eligible: false,
          alreadyReviewed: true,
          error: "",
        },
      }));

      setRatings((prev) => ({
        ...prev,
        [productId]: 0,
      }));

      setComments((prev) => ({
        ...prev,
        [productId]: "",
      }));

      setOpenReview(null);
    } catch (err) {
      console.error("Submit review error:", err);

      setReviewErrors((prev) => ({
        ...prev,
        [productId]:
          err.message || "Unable to submit your review.",
      }));
    } finally {
      setSubmitting((prev) => ({
        ...prev,
        [productId]: false,
      }));
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#B76E79] text-lg font-medium">
          Loading your orders...
        </p>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-[#F5E3E6] p-8 text-center max-w-md w-full">
          <h2 className="text-xl font-semibold text-[#7B3F4A] mb-3">
            Unable to load orders
          </h2>

          <p className="text-gray-500 mb-6">{error}</p>

          <button
            onClick={loadOrders}
            className="bg-[#B76E79] hover:bg-[#9F5965] text-white px-6 py-2.5 rounded-full transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Empty orders
  if (orders.length === 0) {
    return (
      <div className="min-h-screen px-4 sm:px-6 lg:px-10 py-12">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-[#F5E3E6] p-10 text-center">
          <h2 className="text-2xl font-semibold text-[#7B3F4A] mb-3">
            No Orders Yet
          </h2>

          <p className="text-gray-500 mb-6">
            Your orders will appear here once you place an order.
          </p>

          <button
            onClick={() => navigate("/collections")}
            className="bg-[#B76E79] hover:bg-[#9F5965] text-white px-6 py-3 rounded-full transition"
          >
            Explore Collection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-10 py-12 bg-[#FFFCFA]">
      <div className="max-w-5xl mx-auto">

        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-[#7B3F4A]">
            My Orders
          </h1>

          <p className="text-gray-500 mt-2">
            Keep track of your lovely purchases.
          </p>
        </div>

        {/* Orders */}
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-[#FFF8F4] rounded-2xl shadow-sm border border-[#F5E3E6] overflow-hidden hover:shadow-md transition-shadow duration-300"
            >

              {/* Order Header */}
              <div className="bg-[#F5E3E6]/60 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-sm text-gray-500">
                    Order ID
                  </p>

                  <p className="font-medium text-[#7B3F4A] break-all">
                    #{order._id}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-sm text-gray-500">
                    Order Date
                  </p>

                  <p className="font-medium text-[#7B3F4A]">
                    {new Date(order.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </p>
                </div>
              </div>

              {/* Order Summary */}
              <div className="px-6 py-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Items
                    </p>

                    <p className="font-medium text-[#7B3F4A]">
                      {order.items?.reduce(
                        (total, item) =>
                          total + (Number(item.quantity) || 0),
                        0
                      ) || 0}{" "}
                      Items
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Total Amount
                    </p>

                    <p className="font-semibold text-[#7B3F4A]">
                      ₹{order.totalAmount}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Order Status
                    </p>

                    <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-[#F5E3E6] text-[#9F5965]">
                      {formatStatus(order.orderStatus)}
                    </span>
                  </div>

                </div>

                {/* Order Items */}
                <div className="mt-6 border-t border-[#F5E3E6] pt-5">
                  <h3 className="text-lg font-semibold text-[#7B3F4A] mb-4">
                    Order Items
                  </h3>

                  <div className="space-y-4">
                    {order.items?.map((item, index) => {
                      const productId = getProductId(item);
                      const productName = getProductName(item);
                      const productImage = getProductImage(item);

                      const productEligibility =
                        eligibility[productId];

                      const isEligible =
                        productEligibility?.eligible;

                      const alreadyReviewed =
                        productEligibility?.alreadyReviewed;

                      return (
                        <div
                          key={productId || index}
                          className="bg-white rounded-xl border border-[#F5E3E6] p-4"
                        >

                          {/* Product information */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                            <div className="flex items-center gap-4 min-w-0">

                              {/* Product Image */}
                              {productImage ? (
                                <img
                                  src={productImage}
                                  alt={productName}
                                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl border border-[#F5E3E6] shrink-0"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#FFF3F1] border border-[#F5E3E6] flex items-center justify-center shrink-0">
                                  <span className="text-xs text-[#B76E79]">
                                    No image
                                  </span>
                                </div>
                              )}

                              <div>
                                <h4 className="font-semibold text-[#7B3F4A]">
                                  {productName}
                                </h4>

                                <p className="text-sm text-gray-500 mt-1">
                                  Quantity: {item.quantity}
                                </p>
                              </div>
                            </div>

                            {/* Review Action */}
                            {order.orderStatus === "DELIVERED" && (
                              <div className="sm:text-right shrink-0">

                                {eligibilityLoading[productId] ? (
                                  <span className="text-sm text-gray-500">
                                    Checking eligibility...
                                  </span>
                                ) : alreadyReviewed ? (
                                  <span className="text-sm font-medium text-green-700">
                                    ✓ Review submitted
                                  </span>
                                ) : productEligibility?.error ? (
                                  <div className="flex flex-col sm:items-end gap-2">
                                    <p className="text-sm text-red-500 max-w-xs">
                                      {productEligibility.error}
                                    </p>

                                    <button
                                      onClick={() =>
                                        loadEligibility(productId)
                                      }
                                      className="text-sm underline text-[#B76E79]"
                                    >
                                      Try again
                                    </button>
                                  </div>
                                ) : isEligible ? (
                                  <button
                                    onClick={() =>
                                      handleOpenReview(productId)
                                    }
                                    className="px-5 py-2 rounded-full bg-[#B76E79] hover:bg-[#9F5965] text-white text-sm font-medium transition"
                                  >
                                    {openReview === productId
                                      ? "Close Review"
                                      : "Write a Review"}
                                  </button>
                                ) : productEligibility ? (
                                  <span className="text-sm text-gray-500">
                                    Review not available for this product.
                                  </span>
                                ) : (
                                  <span className="text-sm text-gray-500">
                                    Checking review eligibility...
                                  </span>
                                )}

                              </div>
                            )}
                          </div>

                          {/* Review Form */}
                          {openReview === productId &&
                            isEligible && (
                              <div className="mt-5 pt-5 border-t border-[#F5E3E6]">

                                <h4 className="font-semibold text-[#7B3F4A] mb-3">
                                  Share your experience ♡
                                </h4>

                                {/* Rating */}
                                <p className="text-sm text-gray-600 mb-2">
                                  Your Rating
                                </p>

                                <div className="flex gap-2 mb-4">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() =>
                                        handleRatingChange(
                                          productId,
                                          star
                                        )
                                      }
                                      className="text-3xl transition hover:scale-110"
                                      aria-label={`Rate ${star} stars`}
                                    >
                                      <span
                                        className={
                                          star <=
                                          (ratings[productId] || 0)
                                            ? "text-[#D6A34A]"
                                            : "text-gray-300"
                                        }
                                      >
                                        ★
                                      </span>
                                    </button>
                                  ))}
                                </div>

                                {/* Comment */}
                                <label className="block text-sm text-gray-600 mb-2">
                                  Your Review
                                </label>

                                <textarea
                                  value={comments[productId] || ""}
                                  onChange={(e) =>
                                    handleCommentChange(
                                      productId,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Tell us what you loved about this product..."
                                  rows={4}
                                  maxLength={1000}
                                  className="w-full border border-[#EAD2D6] rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-[#B76E79]/30 focus:border-[#B76E79] resize-none"
                                />

                                <p className="text-xs text-gray-400 text-right mt-1">
                                  {(comments[productId] || "").length}/1000
                                </p>

                                {/* Review Error */}
                                {reviewErrors[productId] && (
                                  <p className="text-sm text-red-500 mt-2">
                                    {reviewErrors[productId]}
                                  </p>
                                )}

                                {/* Submit Button */}
                                <div className="flex justify-end mt-4">
                                  <button
                                    onClick={() =>
                                      handleSubmitReview(productId)
                                    }
                                    disabled={submitting[productId]}
                                    className="px-6 py-2.5 rounded-full bg-[#B76E79] hover:bg-[#9F5965] disabled:opacity-60 text-white text-sm font-medium transition"
                                  >
                                    {submitting[productId]
                                      ? "Submitting..."
                                      : "Submit Review"}
                                  </button>
                                </div>

                              </div>
                            )}

                          {/* Review Success */}
                          {reviewMessages[productId] && (
                            <p className="text-sm text-green-700 mt-3 bg-green-50 rounded-lg p-3">
                              {reviewMessages[productId]}
                            </p>
                          )}

                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Order Footer */}
              <div className="bg-white/60 border-t border-[#F5E3E6] px-6 py-4 flex justify-end">
                <button
                  onClick={() => handleRemoveOrder(order._id)}
                  className="px-5 py-2 rounded-full border border-[#B76E79] text-[#B76E79] hover:bg-[#B76E79] hover:text-white transition duration-300"
                >
                  Remove
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MyOrders;