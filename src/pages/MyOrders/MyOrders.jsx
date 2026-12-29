
import { useEffect, useState } from "react";
import { getMyOrders } from "../../api";
import { useNavigate } from "react-router-dom";

const formatStatus = (status) => {
  if (!status) return "Pending";

  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load orders
  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login to view your orders");
      }

      const data = await getMyOrders(token);

      // Get locally removed order IDs
      const removedOrders = JSON.parse(
        localStorage.getItem("removedOrders") || "[]"
      );

      // Hide locally removed orders
      const visibleOrders = data.filter(
        (order) => !removedOrders.includes(order._id)
      );

      setOrders(visibleOrders);
    } catch (err) {
      setError(err.message || "Unable to load orders");
    } finally {
      setLoading(false);
    }
  };

  // Remove order without backend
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

  useEffect(() => {
    loadOrders();
  }, []);

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#B76E79] text-lg font-medium">
          Loading your orders...
        </p>
      </div>
    );
  }

  // Error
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
    <div className="min-h-screen px-4 sm:px-6 lg:px-10 py-12">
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

              {/* Order Details */}
              <div className="px-6 py-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Items
                    </p>

                    <p className="font-medium text-[#7B3F4A]">
                      {order.items?.reduce(
                        (total, item) => total + item.quantity,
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
