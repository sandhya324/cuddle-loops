import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import { useWishlist } from "../../Context/WishlistContext";
import { useCart } from "../../Context/CartContext";
import { useAuth } from "../../Context/AuthContext";

import { assets } from "../../assets/assets";

import {
  getProductById,
  getProductReviews,
  checkReviewEligibility,
  submitReview,
} from "../../api";

import { FaHeart, FaRegHeart } from "react-icons/fa";
import { GrSecure } from "react-icons/gr";
import { MdOutlineEco } from "react-icons/md";

const ProductDetails = ({
  setShowLogin,
  setLoginState,
  setPendingAction,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { id } = useParams();

  // Product states
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quantity
  const [quantity, setQuantity] = useState(1);

  // Approved review states
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({
    averageRating: 0,
    totalReviews: 0,
  });

  // Review eligibility
  const [reviewEligibility, setReviewEligibility] = useState(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Cart and wishlist
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isWishlisted = product ? isInWishlist(product._id) : false;

  // Tabs
  const [activeTab, setActiveTab] = useState("description");

  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProductById(id);

        setProduct(data);
        setQuantity(1);
      } catch (error) {
        console.error("Error fetching product:", error);
        setError(error.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Fetch approved customer reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const result = await getProductReviews(id);

        setReviews(result.reviews || []);

        setReviewSummary({
          averageRating: result.averageRating || 0,
          totalReviews: result.totalReviews || 0,
        });
      } catch (error) {
        console.error("Error fetching reviews:", error);
      }
    };

    fetchReviews();
  }, [id]);

  // Check review eligibility
  useEffect(() => {
    const checkEligibility = async () => {
      if (!isAuthenticated) {
        setReviewEligibility(null);
        setEligibilityLoading(false);
        return;
      }

      try {
        setEligibilityLoading(true);

        const result = await checkReviewEligibility(id);
        setReviewEligibility(result);
      } catch (error) {
        console.error("Review eligibility error:", error);
        setReviewEligibility(null);
      } finally {
        setEligibilityLoading(false);
      }
    };

    checkEligibility();
  }, [id, isAuthenticated]);

  // Quantity controls
  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  // Login popup
  const openLoginPopup = (action) => {
    setPendingAction(() => action);
    setLoginState("login");
    setShowLogin(true);
  };

  // Add to Basket
  const handleAddToCart = () => {
    if (!isAuthenticated) {
      openLoginPopup(() => {
        addToCart(product, quantity);
      });
      return;
    }

    addToCart(product, quantity);
  };

  // Buy Now
  const handleBuyNow = () => {
    if (!isAuthenticated) {
      openLoginPopup(() => {
        navigate("/checkout", {
          state: { product, quantity, source: "buy-now" },
        });
      });
      return;
    }

    navigate("/checkout", {
      state: { product, quantity, source: "buy-now" },
    });
  };

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    setReviewError("");

    if (!comment.trim() || comment.trim().length < 5) {
      setReviewError("Please write at least 5 characters.");
      return;
    }

    try {
      setReviewSubmitting(true);

      await submitReview({
        productId: product._id,
        rating,
        comment: comment.trim(),
      });

      // Hide form and show thank-you message
      setReviewSubmitted(true);
      setComment("");
      setRating(5);

      setReviewEligibility({
        eligible: false,
        alreadyReviewed: true,
      });
    } catch (error) {
      setReviewError(error.message || "Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Format review date
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Loading UI
  if (loading) {
    return (
      <p className="text-center py-20 text-[#746966]">
        Loading product details...
      </p>
    );
  }

  // Error UI
  if (error || !product) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500">
          {error || "Product not found"}
        </p>

        <Link
          to="/collections"
          className="text-[#9F5B69] underline mt-4 inline-block"
        >
          Back to Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="px-10 py-8 max-[600px]:px-4">

      {/* Breadcrumb */}
      <div className="text-sm text-[#746966] mb-8">
        <Link to="/" className="hover:text-[#9F5B69]">
          Home
        </Link>

        <span className="mx-2">›</span>

        <Link to="/collections" className="hover:text-[#9F5B69]">
          Collections
        </Link>

        <span className="mx-2">›</span>

        <span className="text-[#9F5B69]">
          {product.name}
        </span>
      </div>

      {/* Main Product Section */}
      <div className="mx-auto grid grid-cols-3 gap-10 max-[900px]:grid-cols-1">

        {/* Product Image */}
        <div className="bg-[#EDE3DA] rounded-3xl p-5">
          <img
            src={assets[product.image] || product.image}
            alt={product.name}
            className="rounded-2xl w-full object-cover"
          />
        </div>

        {/* Product Information */}
        <div>
          <p className="inline-block px-4 py-2 rounded-full bg-[#F5E3E6] text-[#9F5B69] text-xs font-medium tracking-wider uppercase">
            {product.category}
          </p>

          <h1 className="text-5xl font-[Allura] font-semibold text-[#4A3835] mt-5 leading-tight">
            {product.name}
          </h1>

          <p className="text-3xl font-semibold text-[#C9828F] mt-6">
            ₹{product.price}
          </p>

          <p className="text-sm text-[#746966] mt-2">
            Inclusive of all taxes
          </p>

          {/* Stock Status */}
          <div className="flex items-center gap-2 mt-6">
            <span
              className={`w-2 h-2 rounded-full ${
                product.stock > 0
                  ? "bg-[#8A9A7B]"
                  : "bg-red-500"
              }`}
            />

            <span className="text-[#4A3835]">
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          {/* Description Tabs */}
          <div className="mt-10">

            <div className="flex items-center gap-6 border-b border-[#D8C9BE] overflow-x-auto whitespace-nowrap">

              <button
                type="button"
                onClick={() => setActiveTab("description")}
                className={`pb-3 text-sm transition ${
                  activeTab === "description"
                    ? "text-[#B87583] border-b-2 border-[#B87583] font-semibold"
                    : "text-[#746966] hover:text-[#B87583]"
                }`}
              >
                Description
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("size")}
                className={`pb-3 text-sm transition ${
                  activeTab === "size"
                    ? "text-[#B87583] border-b-2 border-[#B87583] font-semibold"
                    : "text-[#746966] hover:text-[#B87583]"
                }`}
              >
                Size & Notes
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("shipping")}
                className={`pb-3 text-sm transition ${
                  activeTab === "shipping"
                    ? "text-[#B87583] border-b-2 border-[#B87583] font-semibold"
                    : "text-[#746966] hover:text-[#B87583]"
                }`}
              >
                Shipping & Returns
              </button>
            </div>

            {/* Description */}
            {activeTab === "description" && (
              <p className="text-[#746966] text-sm leading-7 mt-5">
                {product.description || "No description available."}
              </p>
            )}

            {/* Size and Notes */}
            {activeTab === "size" && (
              <div className="mt-5 text-sm text-[#746966] leading-7">
                <p>
                  <span className="font-semibold text-[#4A3835]">
                    Size:
                  </span>{" "}
                  {product.size || "Please contact us for size details."}
                </p>

                <div className="mt-4">
                  <p className="font-semibold text-[#4A3835] mb-2">
                    Care Instructions
                  </p>

                  <ul className="list-disc pl-5 space-y-1">
                    <li>Each piece is individually handcrafted.</li>
                    <li>Minor variations in shape and colour are natural.</li>
                    <li>Avoid prolonged exposure to water and direct sunlight.</li>
                    <li>Clean gently with a soft, dry cloth.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Shipping and Returns */}
            {activeTab === "shipping" && (
              <div className="mt-5 text-sm text-[#746966] leading-7">
                <p>Ships within 3–7 business days.</p>
                <p>Cash on Delivery availability is shown at checkout.</p>
                <p className="text-[#C95C5C]">
                  Returns are not accepted.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Purchase Section */}
        <div>
          <div className="bg-[#FFFDFC] rounded-3xl p-7 shadow-sm">

            <p className="text-3xl font-semibold text-[#C9828F]">
              ₹{product.price}
            </p>

            <p className="text-sm text-[#746966] mt-2">
              Inclusive of all taxes
            </p>

            {/* Quantity */}
            <div className="flex items-center justify-between mt-8">
              <span className="font-medium text-[#4A3835]">
                QUANTITY
              </span>

              <div className="flex items-center border border-[#E3D8D0] rounded-full overflow-hidden">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  className="px-4 py-2 text-[#9F5B69]"
                >
                  -
                </button>

                <span className="px-4 text-[#4A3835]">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= product.stock}
                  className="px-4 py-2 text-[#9F5B69] disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Basket and Wishlist */}
            <div className="flex gap-3 mt-7">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 py-3 rounded-full text-white font-medium hover:opacity-90 disabled:opacity-50"
                style={{
                  backgroundColor:
                    product.stock === 0 ? "#999" : "#B84F70",
                  cursor:
                    product.stock === 0 ? "not-allowed" : "pointer",
                }}
              >
                {product.stock === 0
                  ? "Out of Stock"
                  : "🛒 Add to Basket"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={
                  isWishlisted
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                className="w-12 rounded-full border border-[#E3D8D0] flex items-center justify-center text-[#9F5B69] hover:bg-[#F5E3E6]"
              >
                {isWishlisted ? (
                  <FaHeart className="text-[#B84F70]" />
                ) : (
                  <FaRegHeart />
                )}
              </button>
            </div>

            {/* Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="w-full mt-5 py-3 rounded-full bg-[#B0886A] text-white font-semibold hover:bg-[#9F5B69] disabled:opacity-50"
            >
              Buy Now
            </button>

            {/* Features */}
            <div className="mt-8 space-y-5 text-sm text-[#746966]">

              <div className="flex gap-2 items-center">
                <GrSecure />
                <p>Secure Checkout</p>
              </div>

              <div className="flex gap-2 items-center">
                <FaRegHeart />
                <p>Made with Love</p>
              </div>

              <div className="flex gap-2 items-center">
                <MdOutlineEco />
                <p>Eco-Friendly Yarn</p>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-20 border-t border-[#EADDD6] pt-12 pb-10">

        <div className="max-w-5xl mx-auto px-4">

          {/* Reviews Heading and Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">

            <div>
              <h2 className="text-3xl font-serif text-[#654B45]">
                Customer Reviews
              </h2>

              <p className="text-sm text-[#967E73] mt-2">
                Reviews from customers who purchased this product.
              </p>
            </div>

            {reviewSummary.totalReviews > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-3xl font-semibold text-[#654B45]">
                  {Number(reviewSummary.averageRating).toFixed(1)}
                </span>

                <div>
                  <p className="text-[#C49A55] text-lg">
                    {"★".repeat(
                      Math.round(reviewSummary.averageRating)
                    )}
                    {"☆".repeat(
                      5 - Math.round(reviewSummary.averageRating)
                    )}
                  </p>

                  <p className="text-xs text-[#967E73]">
                    {reviewSummary.totalReviews} reviews
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Approved Reviews */}
          {reviews.length === 0 ? (
            <div className="border border-[#EEE5DF] rounded-xl p-8 text-center">
              <p className="text-sm text-[#967E73]">
                No approved reviews for this product yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {reviews.map((review) => (
                <div
                  key={review._id}
                  className="bg-white border border-[#EEE5DF] rounded-xl p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[#C49A55] tracking-wider">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </span>

                    <span className="text-xs text-[#A18D83]">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm text-[#746966] leading-6">
                    {review.comment}
                  </p>

                  <p className="text-sm font-medium text-[#654B45] mt-4">
                    {review.user?.name || "Customer"}
                  </p>
                </div>
              ))}

            </div>
          )}

          {/* Write a Review */}
          <div className="max-w-2xl mx-auto mt-12 border border-[#EEE5DF] rounded-xl bg-white p-6 md:p-8">

            {!isAuthenticated ? (
              <>
                <h3 className="text-xl font-serif text-[#654B45] mb-2">
                  Write a Review
                </h3>

                <p className="text-sm text-[#967E73] mb-6">
                  Share your experience with this product.
                </p>

                <button
                  type="button"
                  onClick={() => openLoginPopup(() => {})}
                  className="px-6 py-2.5 rounded-lg bg-[#B87583] text-white text-sm hover:bg-[#A76473]"
                >
                  Login to Review
                </button>
              </>
            ) : reviewSubmitted || reviewEligibility?.alreadyReviewed ? (
              <div className="text-center py-5">
                <h3 className="text-xl font-serif text-[#654B45]">
                  Thank You!
                </h3>

                <p className="text-sm text-[#967E73] mt-2">
                  Thank you for sharing your experience with this product.
                </p>
              </div>
            ) : eligibilityLoading ? (
              <p className="text-sm text-[#967E73] text-center py-4">
                Checking review eligibility...
              </p>
            ) : reviewEligibility?.eligible ? (
              <>
                <h3 className="text-xl font-serif text-[#654B45] mb-2">
                  Write a Review
                </h3>

                <p className="text-sm text-[#967E73] mb-6">
                  Share your experience with this product.
                </p>

                <form onSubmit={handleSubmitReview}>

                  {/* Rating */}
                  <label className="block text-sm text-[#654B45] mb-3">
                    Your Rating
                  </label>

                  <div className="flex gap-2 mb-6">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} out of 5`}
                        aria-pressed={rating === star}
                        onClick={() => setRating(star)}
                        className={`text-2xl ${
                          star <= rating
                            ? "text-[#C49A55]"
                            : "text-[#D9CEC7]"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  {/* Review Comment */}
                  <label className="block text-sm text-[#654B45] mb-2">
                    Your Review
                  </label>

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    maxLength={1000}
                    placeholder="Write your experience..."
                    className="w-full border border-[#E5D8D0] rounded-lg p-3 text-sm outline-none focus:border-[#B87583] resize-none"
                    required
                  />

                  <p className="text-xs text-right text-[#A18D83] mt-1">
                    {comment.length}/1000
                  </p>

                  {/* Error */}
                  {reviewError && (
                    <p className="text-sm text-red-500 mt-3">
                      {reviewError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="mt-5 px-7 py-3 rounded-lg bg-[#B87583] text-white text-sm hover:bg-[#A76473] disabled:opacity-50"
                  >
                    {reviewSubmitting
                      ? "Submitting..."
                      : "Submit Review"}
                  </button>
                </form>
              </>
            ) : null}

          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;