import { useEffect, useMemo, useState } from "react";
import {
  getInventory,
  updateProductStock,
} from "../../api";
import { assets } from "../../assets/assets";

import {
  MdInventory,
  MdSearch,
  MdRefresh,
  MdAdd,
  MdRemove,
  MdWarning,
  MdCheckCircle,
  MdError,
} from "react-icons/md";

const LOW_STOCK_THRESHOLD = 5;

const getStockStatus = (stock) => {
  if (stock === 0) return "Out of Stock";
  if (stock <= LOW_STOCK_THRESHOLD) return "Low Stock";
  return "In Stock";
};

const getSummary = (products) => ({
  totalProducts: products.length,
  inStock: products.filter(
    (product) => Number(product.stock || 0) > LOW_STOCK_THRESHOLD
  ).length,
  lowStock: products.filter((product) => {
    const stock = Number(product.stock || 0);
    return stock > 0 && stock <= LOW_STOCK_THRESHOLD;
  }).length,
  outOfStock: products.filter(
    (product) => Number(product.stock || 0) === 0
  ).length,
});

const StockStatusBadge = ({ stock }) => {
  const status = getStockStatus(stock);

  const styles = {
    "In Stock": {
      wrapper: "bg-green-50 border-green-200 text-green-700",
      dot: "bg-green-500",
    },
    "Low Stock": {
      wrapper: "bg-amber-50 border-amber-200 text-amber-700",
      dot: "bg-amber-500",
    },
    "Out of Stock": {
      wrapper: "bg-red-50 border-red-200 text-red-700",
      dot: "bg-red-500",
    },
  };

  const currentStyle = styles[status];

  return (
    <span
      className={`inline-flex min-w-[108px] items-center justify-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold leading-none ${currentStyle.wrapper}`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${currentStyle.dot}`}
      />
      {status}
    </span>
  );
};

const AdminInventory = () => {
  const [products, setProducts] = useState([]);

  const [summary, setSummary] = useState({
    totalProducts: 0,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");

  const [quantities, setQuantities] = useState({});

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch inventory from backend
  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const result = await getInventory();
      const inventoryProducts = result.data || [];

      setProducts(inventoryProducts);
      setSummary(
        result.summary || getSummary(inventoryProducts)
      );
    } catch (err) {
      setError(err.message || "Unable to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Get unique product categories
  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ],
    [products]
  );

  // Search and filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      const status = getStockStatus(
        Number(product.stock || 0)
      );

      const matchesStock =
        stockFilter === "All" || status === stockFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock
      );
    });
  }, [products, search, category, stockFilter]);

  // Handle quantity input
  const handleQuantityChange = (productId, value) => {
    setQuantities((previous) => ({
      ...previous,
      [productId]: value,
    }));
  };

  // Add or reduce product stock
  const handleStockUpdate = async (productId, direction) => {
    const quantity = Number(quantities[productId] ?? 1);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Please enter a valid quantity greater than zero.");
      setMessage("");
      return;
    }

    const product = products.find(
      (item) => item._id === productId
    );

    if (!product) return;

    const currentStock = Number(product.stock || 0);

    if (direction === -1 && quantity > currentStock) {
      setError("You cannot reduce stock below zero.");
      setMessage("");
      return;
    }

    try {
      setUpdatingId(productId);
      setError("");
      setMessage("");

      const result = await updateProductStock(
        productId,
        direction * quantity
      );

      const updatedProduct = result.data;

      const updatedProducts = products.map((item) =>
        item._id === productId ? updatedProduct : item
      );

      setProducts(updatedProducts);
      setSummary(getSummary(updatedProducts));

      setMessage(
        `${updatedProduct.name} stock updated successfully.`
      );

      setQuantities((previous) => ({
        ...previous,
        [productId]: 1,
      }));
    } catch (err) {
      setError(err.message || "Failed to update stock.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Dashboard summary cards
  const statCards = [
    {
      title: "Total Products",
      value: summary.totalProducts,
      icon: <MdInventory />,
      color: "bg-[#FCE8EF] text-[#C9828F]",
    },
    {
      title: "In Stock",
      value: summary.inStock,
      icon: <MdCheckCircle />,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Low Stock",
      value: summary.lowStock,
      icon: <MdWarning />,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Out of Stock",
      value: summary.outOfStock,
      icon: <MdError />,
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
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#4A3835] max-sm:text-2xl">
            Inventory Management
          </h1>

          <p className="mt-1 text-sm text-[#746966]">
            Monitor product stock and manage inventory.
          </p>
        </div>

        <button
          onClick={fetchInventory}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#EFCBD4] bg-white px-4 py-2.5 text-sm font-medium text-[#A85F70] transition hover:bg-[#FFF3F6] disabled:opacity-50 max-sm:w-full"
        >
          <MdRefresh size={20} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="flex items-center gap-4 rounded-xl border border-[#F1E1DB] bg-white p-5 shadow-sm"
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${card.color}`}
            >
              {card.icon}
            </div>

            <div className="min-w-0">
              <p className="text-sm text-[#746966]">
                {card.title}
              </p>

              <h2 className="text-2xl font-bold text-[#4A3835]">
                {card.value}
              </h2>
            </div>
          </div>
        ))}
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={() => setError("")}
            className="shrink-0 font-semibold hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      {message && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{message}</span>

          <button
            onClick={() => setMessage("")}
            className="shrink-0 font-semibold hover:text-green-900"
          >
            ×
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#F1E1DB] bg-white p-4 shadow-sm lg:flex-row">
        <div className="relative min-w-0 flex-1">
          <MdSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={21}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#C9828F] focus:ring-2 focus:ring-[#FCE8EF]"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#C9828F] lg:w-auto lg:min-w-[170px]"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === "All" ? "All Categories" : item}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#C9828F] lg:w-auto lg:min-w-[170px]"
        >
          <option value="All">All Stock Status</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-[#F1E1DB] bg-white shadow-sm">
        <div className="border-b border-[#F1E1DB] px-5 py-4">
          <h2 className="font-semibold text-[#4A3835]">
            Product Inventory
          </h2>

          <p className="mt-1 text-xs text-[#746966]">
            {filteredProducts.length} product(s) found
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-[#746966]">
            Loading inventory...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-[#746966]">
            No products found.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#FFF3F6] text-xs uppercase text-[#746966]">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Available Stock</th>
                  <th className="whitespace-nowrap px-5 py-4">
                    Status
                  </th>
                  <th className="whitespace-nowrap px-5 py-4">
                    Adjust Stock
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F1E1DB]">
                {filteredProducts.map((product) => {
                  const stock = Number(product.stock || 0);

                  const image =
                    assets?.[product.image] || product.image;

                  return (
                    <tr
                      key={product._id}
                      className="transition hover:bg-[#FFF9F6]"
                    >
                      {/* Product */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={image}
                            alt={product.name}
                            className="h-12 w-12 shrink-0 rounded-lg border border-[#F1E1DB] object-cover"
                          />

                          <span className="font-medium text-[#4A3835]">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-4 text-sm text-[#746966]">
                        {product.category}
                      </td>

                      {/* Price */}
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#4A3835]">
                        ₹{product.price}
                      </td>

                      {/* Available Stock */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-semibold text-[#4A3835]">
                          {stock}
                        </span>

                        <span className="ml-1 text-xs text-gray-400">
                          units
                        </span>
                      </td>

                      {/* Stock Status */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <StockStatusBadge stock={stock} />
                      </td>

                      {/* Adjust Stock */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            value={quantities[product._id] ?? 1}
                            onChange={(e) =>
                              handleQuantityChange(
                                product._id,
                                e.target.value
                              )
                            }
                            className="w-16 rounded-lg border border-gray-200 px-2 py-2 text-center text-sm outline-none transition focus:border-[#C9828F] focus:ring-2 focus:ring-[#FCE8EF]"
                          />

                          {/* Add Stock */}
                          <button
                            onClick={() =>
                              handleStockUpdate(product._id, 1)
                            }
                            disabled={updatingId === product._id}
                            title="Add stock"
                            className="rounded-lg bg-green-50 p-2.5 text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <MdAdd size={19} />
                          </button>

                          {/* Reduce Stock */}
                          <button
                            onClick={() =>
                              handleStockUpdate(product._id, -1)
                            }
                            disabled={
                              updatingId === product._id ||
                              stock === 0
                            }
                            title="Reduce stock"
                            className="rounded-lg bg-red-50 p-2.5 text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <MdRemove size={19} />
                          </button>
                        </div>

                        {updatingId === product._id && (
                          <p className="mt-1 text-xs text-gray-400">
                            Updating stock...
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminInventory;