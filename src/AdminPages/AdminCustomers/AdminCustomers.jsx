import { useEffect, useMemo, useState } from "react";

import {
  Users,
  UserCheck,
  UserX,
  Search,
  Eye,
  Ban,
  CheckCircle,
  X,
  ShoppingBag,
  Mail,
  Phone,
  CalendarDays,
} from "lucide-react";

import {
  getAllCustomers,
  getCustomerDetails,
  updateCustomerStatus,
} from "../../api";

const AdminCustomers = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Format database status
  const formatStatus = (status) =>
    status === "BLOCKED" ? "Blocked" : "Active";

  // Format registration date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllCustomers();

      setCustomers(
        data.map((customer) => ({
          ...customer,
          accountStatus: customer.accountStatus || "ACTIVE",
        }))
      );
    } catch (err) {
      console.error("Fetch customers error:", err);
      setError(err.message || "Failed to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Block or unblock customer
  const toggleStatus = async (customer) => {
    const newStatus =
      customer.accountStatus === "ACTIVE" ? "BLOCKED" : "ACTIVE";

    try {
      setUpdatingId(customer._id);
      setError("");

      const updatedCustomer = await updateCustomerStatus(
        customer._id,
        newStatus
      );

      setCustomers((prev) =>
        prev.map((item) =>
          item._id === customer._id
            ? {
                ...item,
                accountStatus: updatedCustomer.accountStatus,
              }
            : item
        )
      );

      setSelectedCustomer((prev) =>
        prev?._id === customer._id
          ? {
              ...prev,
              accountStatus: updatedCustomer.accountStatus,
            }
          : prev
      );
    } catch (err) {
      console.error("Customer status update error:", err);
      setError(err.message || "Failed to update customer status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Fetch customer details and order history
  const handleViewCustomer = async (customer) => {
    try {
      setSelectedCustomer(customer);
      setCustomerOrders([]);
      setDetailsLoading(true);

      const response = await getCustomerDetails(customer._id);

      setSelectedCustomer({
        ...response.customer,
        accountStatus: response.customer.accountStatus || "ACTIVE",
      });

      setCustomerOrders(response.orders || []);
    } catch (err) {
      console.error("Customer details error:", err);
      setError(err.message || "Failed to load customer details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Search and filter
  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        customer.name?.toLowerCase().includes(searchTerm) ||
        customer.email?.toLowerCase().includes(searchTerm);

      const status = formatStatus(customer.accountStatus);

      const matchesFilter =
        filter === "All" || status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [customers, search, filter]);

  // Statistics
  const totalCustomers = customers.length;

  const activeCustomers = customers.filter(
    (customer) => customer.accountStatus === "ACTIVE"
  ).length;

  const blockedCustomers = customers.filter(
    (customer) => customer.accountStatus === "BLOCKED"
  ).length;

  const totalOrders = customers.reduce(
    (sum, customer) => sum + (customer.orderCount || 0),
    0
  );

  const stats = [
    {
      title: "Total Customers",
      value: totalCustomers,
      icon: Users,
      color: "bg-[#F5E3E6] text-[#9F5B69]",
    },
    {
      title: "Active Customers",
      value: activeCustomers,
      icon: UserCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Blocked Customers",
      value: blockedCustomers,
      icon: UserX,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  // Loading state
  if (loading) {
    return (
      <div className="
        min-h-screen ml-64
        flex items-center justify-center
        max-lg:ml-20
        max-sm:ml-[68px]
      ">
        <p className="text-[#9F5B69] font-medium">
          Loading customers...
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
          Customers
        </h1>

        <p className="mt-2 text-sm text-[#746966]">
          Manage and monitor your CuddleLoops customers.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="
          mb-5 flex items-start justify-between
          gap-3 rounded-lg bg-red-50
          p-3 text-sm text-red-600
        ">
          <span>{error}</span>

          <button
            onClick={() => setError("")}
            className="font-semibold shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="
        mb-8 grid
        grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4
        gap-5
      ">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={index}
              className="
                rounded-xl border border-[#F1E1DB]
                bg-white p-5 shadow-sm
                max-sm:p-4
              "
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[#746966]">
                    {stat.title}
                  </p>

                  <h2 className="
                    mt-2 text-2xl font-bold text-[#4A3835]
                    max-sm:text-xl
                  ">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Table */}
      <div className="
        overflow-hidden rounded-xl
        border border-[#F1E1DB]
        bg-white shadow-sm
      ">

        {/* Search and Filters */}
        <div className="
          flex flex-col justify-between gap-4
          border-b border-[#F1E1DB] p-5
          lg:flex-row lg:items-center
          max-sm:p-4
        ">
          <div>
            <h2 className="text-lg font-semibold text-[#4A3835]">
              All Customers
            </h2>

            <p className="mt-1 text-sm text-[#746966]">
              {filteredCustomers.length} customers found
            </p>
          </div>

          <div className="
            flex flex-col gap-3
            sm:flex-row
            w-full lg:w-auto
          ">
            <div className="relative w-full sm:flex-1 lg:w-64">
              <Search
                size={18}
                className="
                  absolute left-3 top-1/2
                  -translate-y-1/2 text-gray-400
                "
              />

              <input
                type="text"
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="
                  w-full rounded-lg
                  border border-[#F1E1DB]
                  py-2.5 pl-10 pr-4 text-sm
                  outline-none focus:border-[#C9828F]
                "
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="
                w-full sm:w-auto
                rounded-lg border border-[#F1E1DB]
                bg-white px-3 py-2.5 text-sm
                outline-none focus:border-[#C9828F]
              "
            >
              <option value="All">All Customers</option>
              <option value="Active">Active</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-[#FFF9F6] text-xs uppercase text-[#9F5B69]">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Orders</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1E1DB]">
              {filteredCustomers.map((customer) => (
                <tr
                  key={customer._id}
                  className="text-sm hover:bg-[#FFF9F6] transition"
                >
                  <td className="px-6 py-4">
                    <div className="font-medium text-[#4A3835]">
                      {customer.name}
                    </div>

                    <div className="text-xs text-[#746966]">
                      {customer.email}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-[#746966]">
                    {customer.phone || "Not provided"}
                  </td>

                  <td className="px-6 py-4 text-sm font-medium text-[#4A3835]">
                    {customer.orderCount || 0}
                  </td>

                  <td className="px-6 py-4 text-sm text-[#746966]">
                    {formatDate(customer.createdAt)}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`
                        inline-block rounded-full
                        px-3 py-1 text-xs font-medium
                        whitespace-nowrap
                        ${
                          customer.accountStatus === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }
                      `}
                    >
                      {formatStatus(customer.accountStatus)}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => handleViewCustomer(customer)}
                        title="View Customer"
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        onClick={() => toggleStatus(customer)}
                        disabled={updatingId === customer._id}
                        title={
                          customer.accountStatus === "ACTIVE"
                            ? "Block Customer"
                            : "Unblock Customer"
                        }
                        className={`
                          disabled:opacity-40
                          ${
                            customer.accountStatus === "ACTIVE"
                              ? "text-red-500 hover:text-red-700"
                              : "text-green-600 hover:text-green-700"
                          }
                        `}
                      >
                        {customer.accountStatus === "ACTIVE" ? (
                          <Ban size={18} />
                        ) : (
                          <CheckCircle size={18} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-[#746966]"
                  >
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="
          fixed inset-0 z-[60]
          flex items-center justify-center
          bg-black/40 p-4
          max-sm:p-2
        ">
          <div className="
            max-h-[90vh]
            w-full max-w-md
            overflow-y-auto
            rounded-2xl bg-white
            p-6 shadow-xl
            max-sm:p-4
            max-sm:max-h-[94vh]
          ">

            {/* Modal Header */}
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#4A3835]">
                Customer Details
              </h2>

              <button
                onClick={() => {
                  setSelectedCustomer(null);
                  setCustomerOrders([]);
                }}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={22} />
              </button>
            </div>

            {detailsLoading ? (
              <p className="py-8 text-center text-[#746966]">
                Loading customer details...
              </p>
            ) : (
              <>
                {/* Customer Profile */}
                <div className="mb-6 text-center">
                  <div className="
                    mx-auto flex h-16 w-16
                    items-center justify-center
                    rounded-full bg-[#F5E3E6]
                    text-2xl font-bold text-[#9F5B69]
                  ">
                    {selectedCustomer.name?.charAt(0).toUpperCase()}
                  </div>

                  <h3 className="mt-3 font-semibold text-[#4A3835]">
                    {selectedCustomer.name}
                  </h3>

                  <span className="text-sm text-[#746966]">
                    Customer
                  </span>
                </div>

                {/* Customer Information */}
                <div className="space-y-4">

                  <div className="flex items-start gap-3 text-sm text-[#746966] break-all">
                    <Mail
                      size={18}
                      className="shrink-0 text-[#C9828F]"
                    />
                    {selectedCustomer.email}
                  </div>

                  <div className="flex items-center gap-3 text-sm text-[#746966]">
                    <Phone
                      size={18}
                      className="shrink-0 text-[#C9828F]"
                    />
                    {selectedCustomer.phone || "Not provided"}
                  </div>

                  <div className="flex items-center gap-3 text-sm text-[#746966]">
                    <ShoppingBag
                      size={18}
                      className="shrink-0 text-[#C9828F]"
                    />
                    {selectedCustomer.orderCount || 0} Total Orders
                  </div>

                  <div className="flex items-center gap-3 text-sm text-[#746966]">
                    <CalendarDays
                      size={18}
                      className="shrink-0 text-[#C9828F]"
                    />
                    Joined {formatDate(selectedCustomer.createdAt)}
                  </div>

                </div>

                {/* Recent Orders */}
                <div className="mt-6 border-t border-[#F1E1DB] pt-4">
                  <h3 className="mb-3 font-semibold text-[#4A3835]">
                    Order History
                  </h3>

                  {customerOrders.length === 0 ? (
                    <p className="text-sm text-[#746966]">
                      No orders found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {customerOrders.map((order) => (
                        <div
                          key={order._id}
                          className="
                            flex items-center justify-between
                            gap-3 rounded-lg bg-[#FFF9F6]
                            p-3 text-sm
                          "
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-[#4A3835]">
                              #{order._id.slice(-6).toUpperCase()}
                            </p>

                            <p className="text-xs text-[#746966]">
                              {formatDate(order.createdAt)}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-semibold text-[#4A3835]">
                              ₹{order.totalAmount ?? 0}
                            </p>

                            <p className="text-xs text-[#746966]">
                              {order.orderStatus?.replaceAll("_", " ")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status and Action */}
                <div className="
                  mt-6 flex flex-col sm:flex-row
                  items-start sm:items-center
                  justify-between gap-4
                  border-t border-[#F1E1DB] pt-5
                ">
                  <span
                    className={`
                      rounded-full px-3 py-1
                      text-xs font-medium
                      ${
                        selectedCustomer.accountStatus === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }
                    `}
                  >
                    {formatStatus(selectedCustomer.accountStatus)}
                  </span>

                  <button
                    onClick={() => toggleStatus(selectedCustomer)}
                    disabled={updatingId === selectedCustomer._id}
                    className="
                      w-full sm:w-auto
                      rounded-lg bg-[#C9828F]
                      px-4 py-2 text-sm
                      font-medium text-white
                      hover:bg-[#9F5B69]
                      transition disabled:opacity-50
                    "
                  >
                    {updatingId === selectedCustomer._id
                      ? "Updating..."
                      : selectedCustomer.accountStatus === "ACTIVE"
                        ? "Block Customer"
                        : "Unblock Customer"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;