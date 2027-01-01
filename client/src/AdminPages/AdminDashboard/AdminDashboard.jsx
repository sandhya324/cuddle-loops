
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { IoIosArrowDown } from "react-icons/io";
import { TbMoneybagHeart } from "react-icons/tb";

import {
  Package,
  ShoppingBag,
  User,
  TrendingUp,
  Store,
  CalendarDays,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          navigate("/admin/login", { replace: true });
          return;
        }

        const response = await fetch(
          `${API_URL}/api/admin/dashboard`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminToken");
          navigate("/admin/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load dashboard"
          );
        }

        setDashboard(data);
      } catch (error) {
        console.error("Dashboard error:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const stats = dashboard?.stats;

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Order status styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      case "SHIPPED":
      case "OUT_FOR_DELIVERY":
        return "bg-blue-100 text-blue-700";

      case "PROCESSING":
      case "CONFIRMED":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-pink-100 text-[#9F5B69]";
    }
  };

  // Dashboard statistics
  const sections = [
    {
      icon: TbMoneybagHeart,
      title: "Total Order Value",
      value: formatCurrency(stats?.totalOrderValue),
      description: "Value of non-cancelled orders",
      color: "bg-[#F8E5EF]",
    },
    {
      icon: ShoppingBag,
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      description: "All customer orders",
      color: "bg-[#FCEEDC]",
    },
    {
      icon: Package,
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      description: "Active store products",
      color: "bg-[#F5E9E9]",
    },
    {
      icon: User,
      title: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      description: "Registered customers",
      color: "bg-[#E3F1E8]",
    },
  ];

  return (
    <div
      className="
        min-h-screen
        ml-64
        px-10 py-10

        max-lg:ml-20
        max-lg:px-6

        max-sm:ml-[68px]
        max-sm:px-3
        max-sm:py-6
      "
    >

      {/* HEADER */}
      <div
        className="
          flex items-center justify-between
          gap-5 mb-10 pb-5
          border-b border-[#F1E1DB]

          max-md:flex-col
          max-md:items-start
          max-md:mb-7
          max-md:gap-4
        "
      >
        <div className="min-w-0">

          <div className="flex items-center gap-2 mb-2">
            <Store
              size={20}
              className="text-[#C9828F] shrink-0"
            />

            <span className="
              text-sm font-semibold
              tracking-wide text-[#9F5B69]
            ">
              CUDDLELOOPS STORE
            </span>
          </div>

          <h1 className="
            text-3xl md:text-4xl
            font-bold text-[#4A3835]
            max-sm:text-2xl
          ">
            Welcome back!
          </h1>

          <p className="
            text-sm md:text-base
            text-[#746966] mt-2
          ">
            {loading
              ? "Loading your store information..."
              : dashboard?.message || "Here's your store overview."}
          </p>

        </div>

        {/* ADMIN PROFILE */}
        <button
          onClick={() => navigate("/admin/admin-profile")}
          className="
            bg-white border border-[#F1E1DB]
            p-3 rounded-2xl
            flex items-center gap-3
            shadow-sm hover:shadow-md
            hover:border-[#C9828F]
            transition-all duration-300

            max-md:w-full
          "
        >
          <div className="
            w-12 h-12 rounded-full
            bg-[#F5E3E6]
            flex items-center justify-center
            shrink-0
          ">
            <User
              size={23}
              className="text-[#9F5B69]"
            />
          </div>

          <div className="text-left flex-1">
            <p className="
              text-sm font-semibold
              text-[#4A3835]
            ">
              My Profile
            </p>

            <p className="
              text-xs text-[#746966] mt-1
            ">
              Manage your account
            </p>
          </div>

          <IoIosArrowDown
            className="text-[#9F5B69]"
            size={18}
          />
        </button>

      </div>

      {/* ERROR */}
      {error && (
        <div className="
          bg-red-50 border border-red-200
          text-red-600 rounded-xl
          px-5 py-3 mb-6 text-sm
        ">
          {error}
        </div>
      )}

      {/* STORE OVERVIEW */}
      <div className="mb-5">
        <h2 className="
          text-xl font-bold
          text-[#4A3835]
          max-sm:text-lg
        ">
          Store Overview
        </h2>

        <p className="
          text-sm text-[#746966] mt-1
        ">
          Your store performance using live database information.
        </p>
      </div>

      {/* STATISTICS CARDS */}
      <div className="
        grid
        grid-cols-1
        sm:grid-cols-2
        xl:grid-cols-4
        gap-5 mb-10
        max-sm:gap-4
      ">
        {sections.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={`
                ${item.color}
                rounded-2xl p-6
                border border-[#F1E1DB]
                shadow-sm
                hover:shadow-lg
                hover:-translate-y-1
                transition-all duration-300
                max-sm:p-5
              `}
            >
              <div className="
                flex items-center
                justify-between mb-6
                max-sm:mb-4
              ">
                <div className="
                  bg-white
                  w-14 h-14
                  rounded-2xl
                  flex items-center
                  justify-center
                  shadow-sm
                  max-sm:w-12
                  max-sm:h-12
                ">
                  <Icon
                    size={27}
                    className="text-[#9F5B69]"
                  />
                </div>

                <TrendingUp
                  size={20}
                  className="text-[#9F5B69] opacity-70"
                />
              </div>

              <h3 className="
                text-base font-semibold
                text-[#4A3835] mb-2
                max-sm:text-sm
              ">
                {item.title}
              </h3>

              <p className="
                text-2xl md:text-3xl
                font-bold text-[#4A3835]
                break-words
                max-sm:text-2xl
              ">
                {loading
                  ? "..."
                  : error
                    ? "—"
                    : item.value}
              </p>

              <p className="
                text-xs text-[#746966] mt-2
              ">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* RECENT ORDERS */}
      <div className="
        bg-white
        border border-[#F1E1DB]
        rounded-2xl
        p-5 md:p-7
        shadow-sm
        max-sm:p-4
      ">

        {/* Recent Orders Header */}
        <div className="
          flex items-center
          justify-between
          gap-3 mb-6

          max-sm:flex-col
          max-sm:items-start
        ">
          <div>
            <h2 className="
              text-xl font-bold
              text-[#4A3835]
              max-sm:text-lg
            ">
              Recent Orders
            </h2>

            <p className="
              text-sm text-[#746966] mt-1
            ">
              Latest customer purchases.
            </p>
          </div>

          <button
            onClick={() => navigate("/admin/admin-orders")}
            className="
              px-4 py-2 rounded-xl
              bg-[#F8E5EF]
              text-[#9F5B69]
              text-sm font-semibold
              hover:bg-[#EFC3D0]
              transition-all
              max-sm:w-full
            "
          >
            View All Orders
          </button>
        </div>

        {/* Orders Content */}
        {loading ? (
          <p className="
            text-center py-8
            text-[#9F5B69]
          ">
            Loading recent orders...
          </p>
        ) : error ? (
          <p className="
            text-center py-8
            text-red-500
          ">
            Unable to load recent orders.
          </p>
        ) : dashboard?.recentOrders?.length > 0 ? (
          <div className="overflow-x-auto w-full">
            <table className="
              w-full min-w-[650px]
              text-left
            ">
              <thead>
                <tr className="
                  text-xs uppercase
                  tracking-wider
                  text-[#8D6B68]
                  border-b border-[#F1E1DB]
                ">
                  <th className="py-4 px-3">Customer</th>
                  <th className="py-4 px-3">Order ID</th>
                  <th className="py-4 px-3">Date</th>
                  <th className="py-4 px-3">Amount</th>
                  <th className="py-4 px-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="
                      border-b border-[#F7EEEA]
                      last:border-0
                      hover:bg-[#FFF9F6]
                      transition-colors
                    "
                  >
                    <td className="py-4 px-3">
                      <p className="
                        font-semibold text-sm
                        text-[#4A3835]
                      ">
                        {order.user?.name || "Unknown Customer"}
                      </p>

                      <p className="
                        text-xs text-[#746966] mt-1
                      ">
                        {order.user?.email || ""}
                      </p>
                    </td>

                    <td className="
                      py-4 px-3
                      text-sm text-[#746966]
                    ">
                      #{order._id.slice(-6).toUpperCase()}
                    </td>

                    <td className="
                      py-4 px-3
                      text-sm text-[#746966]
                    ">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDate(order.createdAt)}
                      </div>
                    </td>

                    <td className="
                      py-4 px-3
                      text-sm font-semibold
                      text-[#4A3835]
                    ">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`
                          inline-block px-3 py-1
                          rounded-full
                          text-xs font-semibold
                          whitespace-nowrap
                          ${getStatusStyle(order.orderStatus)}
                        `}
                      >
                        {(order.orderStatus || "PLACED").replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <ShoppingBag
              size={40}
              className="
                mx-auto
                text-[#C9828F]
                mb-3
              "
            />

            <h3 className="
              font-semibold
              text-[#4A3835]
            ">
              No Orders Yet
            </h3>

            <p className="
              text-sm
              text-[#746966]
              mt-2
            ">
              Customer orders will appear here.
            </p>
          </div>
        )}
      </div>

      {/* STORE MESSAGE */}
      <div className="
        mt-8
        bg-[#FFF9F6]
        border border-[#F1E1DB]
        rounded-2xl p-6
        max-sm:p-5
      ">
        <h2 className="
          text-lg font-bold
          text-[#4A3835]
        ">
          CuddleLoops ♡
        </h2>

        <p className="
          text-sm
          text-[#746966]
          leading-7 mt-2
        ">
          Manage your handmade crochet store from one place.
          Keep track of products, orders, customers and inventory
          while creating a lovely shopping experience.
        </p>
      </div>

    </div>
  );
}

export default AdminDashboard;
