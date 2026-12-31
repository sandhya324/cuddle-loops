import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Package,
  Clock,
  Truck,
  CheckCircle,
} from "lucide-react";

import { getAllOrders, updateOrderStatus } from "../../api";

// Must match the Order.js schema enum
const statuses = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

// Convert database status into readable text
const formatStatus = (status = "") => {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllOrders();

      const data = Array.isArray(response)
        ? response
        : response.data || [];

      const validOrders = data.filter(
        (order) => order && order._id
      );

      setOrders(validOrders);
    } catch (err) {
      setError(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Search and filter
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customerName =
        order.user?.name ||
        order.shippingAddress?.fullName ||
        "";

      const customerEmail =
        order.user?.email ||
        order.shippingAddress?.email ||
        "";

      const searchTerm = search.toLowerCase();

      const matchesSearch =
        order._id?.toLowerCase().includes(searchTerm) ||
        customerName.toLowerCase().includes(searchTerm) ||
        customerEmail.toLowerCase().includes(searchTerm);

      const matchesStatus =
        filter === "All" || order.orderStatus === filter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, filter]);

  // Summary counts
  const counts = useMemo(
    () => ({
      total: orders.length,

      pending: orders.filter(
        (order) => order.orderStatus === "PLACED"
      ).length,

      processing: orders.filter(
        (order) => order.orderStatus === "PROCESSING"
      ).length,

      delivered: orders.filter(
        (order) => order.orderStatus === "DELIVERED"
      ).length,
    }),
    [orders]
  );

  // Update order status
  const handleStatusChange = async (orderId, status) => {
    try {
      setUpdatingId(orderId);

      const response = await updateOrderStatus(orderId, status);

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: response.order.orderStatus,
              }
            : order
        )
      );
    } catch (error) {
      console.error("Status update error:", error.message);
      setError(error.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Status badge colors
  const statusStyle = (status) => {
    const styles = {
      PLACED: "bg-yellow-100 text-yellow-700",
      CONFIRMED: "bg-indigo-100 text-indigo-700",
      PROCESSING: "bg-blue-100 text-blue-700",
      SHIPPED: "bg-purple-100 text-purple-700",
      OUT_FOR_DELIVERY: "bg-orange-100 text-orange-700",
      DELIVERED: "bg-green-100 text-green-700",
      CANCELLED: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="
        min-h-screen ml-64
        flex items-center justify-center
        max-lg:ml-20
        max-sm:ml-[68px]
      ">
        <p className="text-[#9F5B69] font-medium">
          Loading orders...
        </p>
      </div>
    );
  }

  return (
    <div className="
      min-h-screen
      ml-64 px-10 py-10
      max-lg:ml-20 max-lg:px-6
      max-sm:ml-[68px] max-sm:px-3 max-sm:py-6
    ">

      {/* Header */}
      <div className="mb-8">
        <h1 className="
          text-3xl font-semibold text-[#9F5B69]
          max-sm:text-2xl
        ">
          All Orders
        </h1>

        <p className="mt-2 text-sm text-[#746966]">
          Manage and track all your customer orders.
        </p>
      </div>

      <div className="
        bg-[#FFF9F6]
        p-8 rounded-2xl
        max-md:p-5
        max-sm:p-3
      ">

        {/* Error */}
        {error && (
          <div className="
            mb-5 rounded-lg bg-red-50
            p-3 text-sm text-red-600
          ">
            {error}

            <button
              onClick={fetchOrders}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="
          mb-8 grid
          grid-cols-1 sm:grid-cols-2
          xl:grid-cols-4
          gap-5
        ">
          <SummaryCard
            title="Total Orders"
            count={counts.total}
            icon={<Package />}
          />

          <SummaryCard
            title="Placed Orders"
            count={counts.pending}
            icon={<Clock />}
          />

          <SummaryCard
            title="Processing"
            count={counts.processing}
            icon={<Truck />}
          />

          <SummaryCard
            title="Delivered"
            count={counts.delivered}
            icon={<CheckCircle />}
          />
        </div>

        {/* Search and Filter */}
        <div className="
          mb-6 flex flex-col gap-4
          rounded-xl bg-white p-5 shadow-sm
          md:flex-row md:items-center md:justify-between
          max-sm:p-3
        ">

          <div className="relative w-full md:max-w-md">
            <Search
              size={19}
              className="
                absolute left-3 top-1/2
                -translate-y-1/2 text-gray-400
              "
            />

            <input
              type="text"
              placeholder="Search order ID or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="
                w-full rounded-lg
                border border-[#F1E1DB]
                py-2.5 pl-10 pr-4
                outline-none text-sm
                focus:border-[#C9828F]
              "
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="
              w-full md:w-auto
              rounded-lg border border-[#F1E1DB]
              bg-white px-4 py-2.5
              outline-none text-sm
              focus:border-[#C9828F]
            "
          >
            <option value="All">All Orders</option>

            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {/* Orders Table */}
        <div className="
          overflow-x-auto w-full
          rounded-xl bg-white shadow-sm
        ">
          <table className="
            w-full min-w-[950px]
            text-left
          ">
            <thead className="
              bg-[#F5E3E6]
              text-sm text-[#9F5B69]
            ">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Items</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4">Update Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr
                  key={order._id}
                  className="
                    border-b border-[#F1E1DB]
                    text-sm hover:bg-[#FFF9F6]
                    transition
                  "
                >
                  {/* Order ID */}
                  <td className="p-4 font-medium text-gray-700">
                    #{order._id.slice(-6).toUpperCase()}
                  </td>

                  {/* Customer */}
                  <td className="p-4">
                    <p className="font-semibold text-gray-800">
                      {order.user?.name ||
                        order.shippingAddress?.fullName ||
                        "Customer"}
                    </p>

                    <p className="text-xs text-gray-400">
                      {order.user?.email ||
                        order.shippingAddress?.email ||
                        ""}
                    </p>
                  </td>

                  {/* Date */}
                  <td className="p-4 text-gray-500">
                    {formatDate(order.createdAt)}
                  </td>

                  {/* Items */}
                  <td className="p-4 text-gray-600">
                    {order.items?.reduce(
                      (total, item) =>
                        total + (item.quantity || 0),
                      0
                    ) || 0}
                  </td>

                  {/* Amount */}
                  <td className="p-4 font-semibold text-gray-800">
                    ₹{order.totalAmount ?? 0}
                  </td>

                  {/* Payment */}
                  <td className="p-4">
                    <p>{order.paymentMethod || "N/A"}</p>

                    <span className="text-xs text-gray-400">
                      {order.paymentStatus || "N/A"}
                    </span>
                  </td>

                  {/* Current Status */}
                  <td className="p-4">
                    <span
                      className={`
                        inline-block rounded-full
                        px-3 py-1 text-xs font-semibold
                        whitespace-nowrap
                        ${statusStyle(order.orderStatus)}
                      `}
                    >
                      {formatStatus(order.orderStatus)}
                    </span>
                  </td>

                  {/* Update Status */}
                  <td className="p-4">
                    <select
                      value={order.orderStatus}
                      disabled={
                        updatingId === order._id ||
                        ["DELIVERED", "CANCELLED"].includes(
                          order.orderStatus
                        )
                      }
                      onChange={(e) =>
                        handleStatusChange(
                          order._id,
                          e.target.value
                        )
                      }
                      className="
                        rounded-lg border border-[#F1E1DB]
                        bg-white px-3 py-2 text-sm
                        outline-none focus:border-[#C9828F]
                        disabled:cursor-not-allowed
                        disabled:bg-gray-100
                      "
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>

                    {updatingId === order._id && (
                      <p className="mt-1 text-xs text-[#C9828F]">
                        Updating...
                      </p>
                    )}
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="p-10 text-center text-gray-400"
                  >
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <p className="mt-4 text-sm text-[#746966]">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </div>
    </div>
  );
};

// Summary Card Component
const SummaryCard = ({ title, count, icon }) => (
  <div className="
    flex items-center justify-between
    rounded-xl bg-white p-5
    shadow-sm border border-[#F1E1DB]
    max-sm:p-4
  ">
    <div>
      <p className="text-sm text-[#746966]">
        {title}
      </p>

      <h2 className="
        mt-2 text-2xl font-bold text-[#9F5B69]
        max-sm:text-xl
      ">
        {count}
      </h2>
    </div>

    <div className="
      rounded-xl bg-[#F5E3E6]
      p-3 text-[#9F5B69]
      max-sm:p-2.5
    ">
      {icon}
    </div>
  </div>
);

export default AdminOrders;