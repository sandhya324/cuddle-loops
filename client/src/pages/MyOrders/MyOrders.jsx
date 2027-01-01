import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingBag,
  Package,
  Heart,
  Trash2,
} from "lucide-react";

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

  if (typeof image === "string") {
    return assets?.[image] || image;
  }

  return null;
};

// Back to Dashboard Button
function DashboardButton({ navigate }) {
  return (
    <button
      onClick={() => navigate("/user-dashboard")}
      className="group inline-flex items-center gap-2.5 px-5 py-2.5 mb-8 rounded-full bg-white border border-[#C9828F] text-[#9F5B69] font-medium text-sm shadow-sm hover:bg-[#9F5B69] hover:text-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
    >
      <ArrowLeft
        size={18}
        className="transition-transform duration-300 group-hover:-translate-x-1"
      />
      Back to Dashboard
    </button>
  );
}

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
        [productId]:
          "Your review must contain at least 5 characters.",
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
      <div className="min-h-screen px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <DashboardButton navigate={navigate} />

          <div className="flex items-center justify-center py-20">
            <p className="text-[#9F5B69] text-lg font-medium">
              Loading your CuddleLoops orders...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="min-h-screen px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <DashboardButton navigate={navigate} />

          <div className="bg-white rounded-3xl shadow-sm border border-[#F1E1DB] p-8 text-center max-w-md mx-auto">
            <Package
              size={42}
              className="text-[#C9828F] mx-auto mb-4"
            />

            <h2 className="text-xl font-semibold text-[#4A3835] mb-3">
              Unable to load orders
            </h2>

            <p className="text-[#746966] mb-6">
              {error}
            </p>

            <button
              onClick={loadOrders}
              className="bg-[#9F5B69] hover:bg-[#854956] text-white px-6 py-2.5 rounded-full transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty orders
  if (orders.length === 0) {
    return (
      <div className="min-h-screen px-4 sm:px-6 lg:px-10 py-12">
        <div className="max-w-5xl mx-auto">

          <DashboardButton navigate={navigate} />

          <div className="bg-white rounded-3xl shadow-sm border border-[#F1E1DB] p-10 text-center">

            <div className="w-20 h-20 rounded-full bg-[#F5E3E6] flex items-center justify-center mx-auto mb-6">
              <ShoppingBag
                size={36}
                className="text-[#B84F70]"
              />
            </div>

            <h2 className="text-2xl font-semibold text-[#4A3835] mb-3">
              No Orders Yet ♡
            </h2>

            <p className="text-[#746966] mb-7 max-w-md mx-auto">
              Your CuddleLoops orders will appear here once
              you discover something special and place your
              first order.
            </p>

            <button
              onClick={() => navigate("/collections")}
              className="inline-flex items-center gap-2 bg-[#9F5B69] hover:bg-[#854956] text-white px-7 py-3 rounded-full transition"
            >
              <ShoppingBag size={18} />
              Explore Collections
            </button>

            <p className="text-[#C9828F] mt-8 font-medium">
              Little loops, lots of love. ♡
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-10 py-12">
      <div className="max-w-5xl mx-auto">

        {/* Back to Dashboard */}
        <DashboardButton navigate={navigate} />

        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-[#C9828F] text-sm tracking-widest uppercase mb-2">
            Your little order corner ♡
          </p>

          <h1 className="text-3xl md:text-4xl font-semibold text-[#4A3835]">
            My Orders
          </h1>

          <p className="text-[#746966] mt-3">
            Keep track of your CuddleLoops purchases and see
            where your handmade happiness is on its journey to you.
          </p>
        </div>

        {/* Orders */}
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl shadow-sm border border-[#F1E1DB] overflow-hidden hover:shadow-md transition-shadow duration-300"
            >

              {/* Order Header */}
              <div className="bg-[#F5E3E6]/60 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                <div>
                  <p className="text-sm text-[#746966]">
                    Order ID
                  </p>

                  <p className="font-medium text-[#4A3835] break-all">
                    #{order._id}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-sm text-[#746966]">
                    Order Date
                  </p>

                  <p className="font-medium text-[#4A3835]">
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
                    <p className="text-sm text-[#746966] mb-1">
                      Items
                    </p>

                    <p className="font-medium text-[#4A3835]">
                      {order.items?.reduce(
                        (total, item) =>
                          total + (Number(item.quantity) || 0),
                        0
                      ) || 0}{" "}
                      Items
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[#746966] mb-1">
                      Total Amount
                    </p>

                    <p className="font-semibold text-[#4A3835]">
                      ₹{order.totalAmount}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[#746966] mb-1">
                      Order Status
                    </p>

                    <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-[#F5E3E6] text-[#9F5B69]">
                      {formatStatus(order.orderStatus)}
                    </span>
                  </div>

                </div>

                {/* Order Items */}
                <div className="mt-6 border-t border-[#F1E1DB] pt-5">
                  <h3 className="text-lg font-semibold text-[#4A3835] mb-4">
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
                          className="bg-[#FFF9F6] rounded-xl border border-[#F1E1DB] p-4"
                        >

                          {/* Product information */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                            <div className="flex items-center gap-4 min-w-0">

                              {/* Product Image */}
                              {productImage ? (
                                <img
                                  src={productImage}
                                  alt={productName}
                                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl border border-[#F1E1DB] shrink-0"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#F5E3E6] border border-[#F1E1DB] flex items-center justify-center shrink-0">
                                  <span className="text-xs text-[#9F5B69]">
                                    No image
                                  </span>
                                </div>
                              )}

                              <div>
                                <h4 className="font-semibold text-[#4A3835]">
                                  {productName}
                                </h4>

                                <p className="text-sm text-[#746966] mt-1">
                                  Quantity: {item.quantity}
                                </p>
                              </div>
                            </div>

                            {/* Review Action */}
                            {order.orderStatus === "DELIVERED" && (
                              <div className="sm:text-right shrink-0">

                                {eligibilityLoading[productId] ? (
                                  <span className="text-sm text-[#746966]">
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
                                      className="text-sm underline text-[#9F5B69]"
                                    >
                                      Try again
                                    </button>
                                  </div>
                                ) : isEligible ? (
                                  <button
                                    onClick={() =>
                                      handleOpenReview(productId)
                                    }
                                    className="px-5 py-2 rounded-full bg-[#9F5B69] hover:bg-[#854956] text-white text-sm font-medium transition"
                                  >
                                    {openReview === productId
                                      ? "Close Review"
                                      : "Write a Review"}
                                  </button>
                                ) : productEligibility ? (
                                  <span className="text-sm text-[#746966]">
                                    Review not available for this product.
                                  </span>
                                ) : (
                                  <span className="text-sm text-[#746966]">
                                    Checking review eligibility...
                                  </span>
                                )}

                              </div>
                            )}
                          </div>

                          {/* Review Form */}
                          {openReview === productId &&
                            isEligible && (
                              <div className="mt-5 pt-5 border-t border-[#F1E1DB]">

                                <h4 className="font-semibold text-[#4A3835] mb-3">
                                  Share your experience ♡
                                </h4>

                                {/* Rating */}
                                <p className="text-sm text-[#746966] mb-2">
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
                                <label className="block text-sm text-[#746966] mb-2">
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
                                  className="w-full border border-[#EAD2D6] rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-[#C9828F]/30 focus:border-[#C9828F] resize-none"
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
                                    className="px-6 py-2.5 rounded-full bg-[#9F5B69] hover:bg-[#854956] disabled:opacity-60 text-white text-sm font-medium transition"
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
              <div className="bg-[#FFF9F6] border-t border-[#F1E1DB] px-6 py-4 flex justify-end">
                <button
                  onClick={() => handleRemoveOrder(order._id)}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#C9828F] text-[#9F5B69] hover:bg-[#9F5B69] hover:text-white transition duration-300"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Bottom Brand Message */}
        <div className="text-center mt-14">
          <p className="text-[#C9828F] font-[Allura] text-3xl">
            Little loops, lots of love. ♡
          </p>

          <p className="text-sm text-[#746966] mt-2">
            With love, CuddleLoops
          </p>
        </div>

      </div>
    </div>
  );
}

export default MyOrders;