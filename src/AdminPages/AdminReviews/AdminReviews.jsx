import { useEffect, useState } from "react";

import {
  getAllAdminReviews,
  updateAdminReviewStatus,
  deleteAdminReview,
} from "../../api";

import {
  MdRateReview,
  MdPendingActions,
  MdCheckCircle,
  MdCancel,
  MdRefresh,
} from "react-icons/md";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [actionId, setActionId] = useState(null);

  // Fetch reviews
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

  // Update review status
  const handleStatusChange = async (id, status) => {
    try {
      setActionId(id);

      await updateAdminReviewStatus(id, status);

      setReviews((previous) =>
        previous.map((review) =>
          review._id === id
            ? { ...review, status }
            : review
        )
      );
    } catch (err) {
      alert(err.message || "Unable to update review.");
    } finally {
      setActionId(null);
    }
  };

  // Delete review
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

  // Filter reviews
  const filteredReviews =
    filter === "ALL"
      ? reviews
      : reviews.filter((review) => review.status === filter);

  // Count reviews by status
  const countByStatus = (status) =>
    reviews.filter((review) => review.status === status).length;

  // Format date
  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";

  // Safely calculate rating
  const getRating = (rating) =>
    Math.max(
      0,
      Math.min(5, Math.floor(Number(rating) || 0))
    );

  // Status styles
  const statusStyle = {
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    APPROVED: "bg-green-50 text-green-700 border-green-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
  };

  // Summary cards
  const statCards = [
    {
      label: "Total Reviews",
      value: reviews.length,
      icon: <MdRateReview />,
      color: "bg-[#FCE8EF] text-[#C9828F]",
    },
    {
      label: "Pending",
      value: countByStatus("PENDING"),
      icon: <MdPendingActions />,
      color: "bg-amber-100 text-amber-600",
    },
    {
      label: "Approved",
      value: countByStatus("APPROVED"),
      icon: <MdCheckCircle />,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Rejected",
      value: countByStatus("REJECTED"),
      icon: <MdCancel />,
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div
      className="
        min-h-screen
        ml-64 px-10 py-10
        max-lg:ml-20 max-lg:px-6
        max-sm:ml-[68px] max-sm:px-3 max-sm:py-6
      "
    >
      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#4A3835] max-sm:text-2xl">
            Customer Reviews
          </h1>

          <p className="mt-1 text-sm text-[#746966]">
            Manage and moderate customer feedback.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          disabled={loading}
          className="
            flex items-center justify-center gap-2
            rounded-lg border border-[#EFCBD4]
            bg-white px-4 py-2.5
            text-sm font-medium text-[#A85F70]
            transition hover:bg-[#FFF3F6]
            disabled:opacity-50
            max-sm:w-full
          "
        >
          <MdRefresh size={20} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => (
          <div
            key={item.label}
            className="
              flex items-center gap-4
              rounded-xl border border-[#F1E1DB]
              bg-white p-5 shadow-sm
            "
          >
            <div
              className={`
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl text-2xl
                ${item.color}
              `}
            >
              {item.icon}
            </div>

            <div>
              <p className="text-sm text-[#746966]">
                {item.label}
              </p>

              <p className="mt-1 text-2xl font-bold text-[#4A3835]">
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Review Filters */}
      <div className="mb-6 rounded-xl border border-[#F1E1DB] bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm font-semibold text-[#4A3835]">
          Filter Reviews
        </p>

        <div className="flex flex-wrap gap-2">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`
                  rounded-full px-4 py-2 text-sm font-medium
                  transition
                  ${
                    filter === status
                      ? "bg-[#C9828F] text-white shadow-sm"
                      : "border border-[#F1E1DB] bg-white text-[#746966] hover:bg-[#FFF3F6]"
                  }
                `}
              >
                {status === "ALL" ? "All Reviews" : status}

                <span className="ml-1.5 opacity-80">
                  (
                  {status === "ALL"
                    ? reviews.length
                    : countByStatus(status)}
                  )
                </span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Review List Heading */}
      <div className="mb-4">
        <h2 className="font-semibold text-[#4A3835]">
          Review Management
        </h2>

        <p className="mt-1 text-xs text-[#8B7770]">
          {filteredReviews.length} review(s) found
        </p>
      </div>

      {/* Review List */}
      {loading ? (
        <div className="rounded-xl border border-[#F1E1DB] bg-white py-16 text-center text-[#8B7770]">
          Loading reviews...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#F1E1DB] bg-white px-4 py-12 text-center">
          <p className="mb-4 text-sm text-red-500">
            {error}
          </p>

          <button
            onClick={fetchReviews}
            className="rounded-lg bg-[#C9828F] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#B87583]"
          >
            Try Again
          </button>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-xl border border-[#F1E1DB] bg-white p-10 text-center">
          <MdRateReview className="mx-auto mb-3 text-4xl text-[#D8B6BC]" />

          <p className="font-medium text-[#4A3835]">
            No {filter === "ALL" ? "" : filter.toLowerCase()} reviews found.
          </p>

          <p className="mt-1 text-sm text-[#8B7770]">
            Reviews will appear here when customers submit feedback.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const rating = getRating(review.rating);

            return (
              <div
                key={review._id}
                className="
                  rounded-xl border border-[#F1E1DB]
                  bg-white p-5 shadow-sm
                  transition hover:shadow-md
                  md:p-6
                "
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">

                  {/* Review Information */}
                  <div className="min-w-0 flex-1">

                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold text-[#4A3835]">
                        {review.user?.name || "Customer"}
                      </h3>

                      <span
                        className={`
                          rounded-full border px-3 py-1
                          text-xs font-semibold
                          ${
                            statusStyle[review.status] ||
                            "border-gray-200 bg-gray-100 text-gray-600"
                          }
                        `}
                      >
                        {review.status}
                      </span>
                    </div>

                    {/* Rating */}
                    <div
                      className="mb-3 tracking-wider text-[#C49A55]"
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {"★".repeat(rating)}
                      {"☆".repeat(5 - rating)}
                    </div>

                    {/* Comment */}
                    <p className="break-words text-sm leading-6 text-[#746966]">
                      {review.comment}
                    </p>

                    {/* Product and Date */}
                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#F1E1DB] pt-4 text-xs text-[#8B7770]">
                      <span>
                        <strong className="text-[#654B45]">
                          Product:
                        </strong>{" "}
                        {review.product?.name || "Product unavailable"}
                      </span>

                      <span>
                        <strong className="text-[#654B45]">
                          Date:
                        </strong>{" "}
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Review Actions */}
                  <div className="flex flex-wrap gap-2 xl:max-w-[280px] xl:justify-end">

                    {review.status !== "APPROVED" && (
                      <button
                        disabled={actionId === review._id}
                        onClick={() =>
                          handleStatusChange(
                            review._id,
                            "APPROVED"
                          )
                        }
                        className="
                          rounded-lg bg-green-50 px-4 py-2
                          text-sm font-medium text-green-700
                          transition hover:bg-green-100
                          disabled:cursor-not-allowed disabled:opacity-50
                        "
                      >
                        {actionId === review._id
                          ? "Updating..."
                          : "Approve"}
                      </button>
                    )}

                    {review.status !== "REJECTED" && (
                      <button
                        disabled={actionId === review._id}
                        onClick={() =>
                          handleStatusChange(
                            review._id,
                            "REJECTED"
                          )
                        }
                        className="
                          rounded-lg bg-red-50 px-4 py-2
                          text-sm font-medium text-red-600
                          transition hover:bg-red-100
                          disabled:cursor-not-allowed disabled:opacity-50
                        "
                      >
                        Reject
                      </button>
                    )}

                    <button
                      disabled={actionId === review._id}
                      onClick={() => handleDelete(review._id)}
                      className="
                        rounded-lg border border-[#E8DDD7]
                        px-4 py-2 text-sm font-medium text-[#746966]
                        transition hover:bg-[#FFF3F6]
                        disabled:cursor-not-allowed disabled:opacity-50
                      "
                    >
                      Delete
                    </button>

                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;