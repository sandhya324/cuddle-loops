import { useEffect, useState } from "react";
import { FaStar, FaRegStar, FaQuoteLeft } from "react-icons/fa";
import { getAllApprovedReviews } from "../../api";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllApprovedReviews();

      setReviews(data.reviews || []);
      setAverageRating(data.averageRating || 0);
      setTotalReviews(data.totalReviews || 0);
    } catch (err) {
      console.error("Fetch reviews error:", err);
      setError("Unable to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, index) =>
      index < rating ? (
        <FaStar key={index} />
      ) : (
        <FaRegStar key={index} />
      )
    );

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen">

      {/* Page Heading */}
      <section className="max-w-6xl mx-auto px-5 pt-16 pb-10">
        <div className="text-center">

          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#9F5B69] mb-4">
            Words From Our Customers
          </p>

          <h1 className="text-3xl md:text-5xl font-serif text-[#493139]">
            Customer Reviews
          </h1>

          <div className="w-16 h-[2px] bg-[#B0886A] mx-auto mt-5 mb-5" />

          <p className="text-[#746966] text-sm md:text-base max-w-xl mx-auto leading-7">
            Every handmade creation has a story. Discover the lovely
            experiences shared by our customers.
          </p>

        </div>
      </section>

      {/* Rating Summary */}
      {!loading && !error && totalReviews > 0 && (
        <section className="max-w-6xl mx-auto px-5 pb-12">

          <div className="max-w-2xl mx-auto bg-white border border-[#E7D8CE] rounded-2xl px-6 py-7">

            <div className="flex flex-col sm:flex-row justify-center items-center gap-5 sm:gap-10">

              {/* Average Rating */}
              <div className="text-center">
                <p className="text-5xl font-serif text-[#493139]">
                  {Number(averageRating).toFixed(1)}
                </p>

                <div className="flex justify-center gap-1 text-[#C49A55] text-base mt-2">
                  {renderStars(Math.round(averageRating))}
                </div>

                <p className="text-xs text-[#9B8D86] mt-2">
                  Average Rating
                </p>
              </div>

              <div className="hidden sm:block w-px h-16 bg-[#E7D8CE]" />

              {/* Total Reviews */}
              <div className="text-center">
                <p className="text-5xl font-serif text-[#493139]">
                  {totalReviews}
                </p>

                <p className="text-sm font-medium text-[#493139] mt-3">
                  Happy Experiences
                </p>

                <p className="text-xs text-[#9B8D86] mt-1">
                  Published customer reviews
                </p>
              </div>

            </div>

          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section className="max-w-6xl mx-auto px-5 pb-20">

        {/* Section Heading */}
        {!loading && !error && reviews.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-serif text-[#493139]">
              What Our Customers Say
            </h2>

            <p className="text-sm text-[#9B8D86] mt-2">
              Genuine feedback from our handmade-loving community.
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-[#E7D8CE] border-t-[#9F5B69] rounded-full animate-spin mx-auto mb-4" />

            <p className="text-sm text-[#746966]">
              Loading customer reviews...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="max-w-md mx-auto text-center bg-white border border-[#E7D8CE] rounded-2xl px-6 py-12">

            <p className="text-sm text-red-600 mb-5">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchReviews}
              className="px-7 py-3 bg-[#B0886A] text-white text-sm rounded-full hover:bg-[#8F654F] transition"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Empty State */}
        {!loading && !error && reviews.length === 0 && (
          <div className="max-w-lg mx-auto text-center bg-white border border-[#E7D8CE] rounded-2xl px-6 py-16">

            <div className="flex justify-center gap-1 text-[#C49A55] text-xl mb-5">
              {renderStars(5)}
            </div>

            <h2 className="text-2xl font-serif text-[#493139]">
              A Little Love Is on Its Way
            </h2>

            <p className="text-sm text-[#746966] mt-3 leading-7">
              We haven't received any approved reviews yet.
              Customer experiences will be shared here soon.
            </p>

          </div>
        )}

        {/* Review Cards */}
        {!loading && !error && reviews.length > 0 && (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {reviews.map((review) => (
              <article
                key={review._id}
                className="group bg-white border border-[#E7D8CE] rounded-2xl p-6 hover:shadow-md hover:border-[#D8C0B5] transition-all duration-300 flex flex-col"
              >

                {/* Quote Icon */}
                <div className="flex justify-between items-start mb-5">

                  <div className="w-10 h-10 rounded-full bg-[#F8F0ED] flex items-center justify-center text-[#B0886A]">
                    <FaQuoteLeft size={14} />
                  </div>

                  <span className="text-xs text-[#9B8D86]">
                    {formatDate(review.createdAt)}
                  </span>

                </div>

                {/* Stars */}
                <div className="flex gap-1 text-[#C49A55] text-sm mb-4">
                  {renderStars(review.rating)}
                </div>

                {/* Comment */}
                <p className="text-sm text-[#746966] leading-7 flex-grow">
                  "{review.comment}"
                </p>

                {/* Customer Details */}
                <div className="border-t border-[#F0E7E1] mt-6 pt-5">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-[#F5E3E6] text-[#9F5B69] flex items-center justify-center font-serif text-lg">
                      {(review.user?.name || "C")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#493139] truncate">
                        {review.user?.name || "Happy Customer"}
                      </h3>

                      <p className="text-xs text-[#9B8D86] mt-1">
                        {review.product?.name || "Petal & Purl Product"}
                      </p>
                    </div>

                  </div>

                  {review.isVerifiedPurchase && (
                    <span className="inline-flex items-center mt-4 text-[11px] font-medium text-[#55745C] bg-[#EEF4ED] px-3 py-1.5 rounded-full">
                      ✓ Verified Purchase
                    </span>
                  )}

                </div>

              </article>
            ))}

          </div>
        )}

      </section>
    </div>
  );
};

export default Reviews;