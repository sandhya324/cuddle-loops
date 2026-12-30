import { useEffect, useState } from "react";
import {
  getAllAdminReviews,
  updateAdminReviewStatus,
  deleteAdminReview,
} from "../../api";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [actionId, setActionId] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllAdminReviews();
      setReviews(data.reviews || []);
    } catch (err) {
      console.error("Fetch admin reviews error:", err);
      setError(err.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      setActionId(id);

      await updateAdminReviewStatus(id, status);

      setReviews((previous) =>
        previous.map((review) =>
          review._id === id ? { ...review, status } : review
        )
      );
    } catch (err) {
      alert(err.message || "Unable to update review.");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setActionId(id);

      await deleteAdminReview(id);

      setReviews((previous) =>
        previous.filter((review) => review._id !== id)
      );
    } catch (err) {
      alert(err.message || "Unable to delete review.");
    } finally {
      setActionId(null);
    }
  };

  const filteredReviews =
    filter === "ALL"
      ? reviews
      : reviews.filter((review) => review.status === filter);

  const countByStatus = (status) =>
    reviews.filter((review) => review.status === status).length;

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";

  const statusStyle = {
    PENDING: "bg-amber-50 text-amber-700",
    APPROVED: "bg-green-50 text-green-700",
    REJECTED: "bg-red-50 text-red-700",
  };

  return (
    <div className="min-h-screen p-6 md:p-8 ml-64">

      {/* Heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-serif text-[#4A3835]">
          Customer Reviews
        </h1>

        <p className="text-sm text-[#8B7770] mt-2">
          Manage and moderate customer feedback.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">

        {[
          { label: "Total Reviews", value: reviews.length },
          { label: "Pending", value: countByStatus("PENDING") },
          { label: "Approved", value: countByStatus("APPROVED") },
          { label: "Rejected", value: countByStatus("REJECTED") },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white border border-[#EEE5DF] rounded-xl p-5"
          >
            <p className="text-sm text-[#8B7770]">{item.label}</p>
            <p className="text-2xl font-semibold text-[#654B45] mt-2">
              {item.value}
            </p>
          </div>
        ))}

      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-5 py-2 rounded-full text-sm transition ${
              filter === status
                ? "bg-[#B87583] text-white"
                : "bg-white border border-[#E8DDD7] text-[#746966] hover:bg-[#F5E9E9]"
            }`}
          >
            {status === "ALL" ? "All Reviews" : status}
          </button>
        ))}
      </div>

      {/* Review List */}
      {loading ? (
        <p className="text-center py-16 text-[#8B7770]">
          Loading reviews...
        </p>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchReviews}
            className="px-5 py-2 rounded-full bg-[#B87583] text-white"
          >
            Try Again
          </button>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#EEE5DF] text-center p-12">
          <p className="text-[#746966]">
            No {filter === "ALL" ? "" : filter.toLowerCase()} reviews found.
          </p>
        </div>
      ) : (
        <div className="space-y-4">

          {filteredReviews.map((review) => (
            <div
              key={review._id}
              className="bg-white border border-[#EEE5DF] rounded-xl p-5 md:p-6"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">

                {/* Review Information */}
                <div className="flex-1">

                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <h3 className="font-semibold text-[#4A3835]">
                      {review.user?.name || "Customer"}
                    </h3>

                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        statusStyle[review.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {review.status}
                    </span>
                  </div>

                  <div className="text-[#C49A55] mb-3 tracking-wider">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </div>

                  <p className="text-sm text-[#746966] leading-6">
                    {review.comment}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[#F0E7E1] flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#967E73]">
                    <span>
                      Product: {review.product?.name || "Product unavailable"}
                    </span>

                    <span>
                      Date: {formatDate(review.createdAt)}
                    </span>
                  </div>

                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">

                  {review.status !== "APPROVED" && (
                    <button
                      disabled={actionId === review._id}
                      onClick={() =>
                        handleStatusChange(review._id, "APPROVED")
                      }
                      className="px-4 py-2 rounded-lg bg-green-50 text-green-700 text-sm hover:bg-green-100 disabled:opacity-50"
                    >
                      Approve
                    </button>
                  )}

                  {review.status !== "REJECTED" && (
                    <button
                      disabled={actionId === review._id}
                      onClick={() =>
                        handleStatusChange(review._id, "REJECTED")
                      }
                      className="px-4 py-2 rounded-lg bg-red-50 text-red-600 text-sm hover:bg-red-100 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}

                  <button
                    disabled={actionId === review._id}
                    onClick={() => handleDelete(review._id)}
                    className="px-4 py-2 rounded-lg border border-[#E8DDD7] text-[#746966] text-sm hover:bg-[#FAF3F1] disabled:opacity-50"
                  >
                    Delete
                  </button>

                </div>
              </div>
            </div>
          ))}

        </div>
      )}
    </div>
  );
};

export default AdminReviews;