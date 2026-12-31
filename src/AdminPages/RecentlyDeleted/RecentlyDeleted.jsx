import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getRecentlyDeleted,
  restoreProduct,
  permanentlyDeleteProduct,
} from "../../api";

import {
  Undo2,
  Trash2,
  PackageOpen,
  ArrowLeft,
} from "lucide-react";

const RecentlyDeleted = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDeletedProducts = async () => {
    try {
      const result = await getRecentlyDeleted();
      setProducts(result || []);
    } catch (error) {
      console.error("Fetch deleted products error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeletedProducts();
  }, []);

  // Restore deleted product
  const handleRestore = async (id) => {
    try {
      await restoreProduct(id);

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );

      alert("Product restored successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // Permanently delete product
  const handlePermanentDelete = async (id) => {
    if (!window.confirm("Delete permanently? This cannot be undone.")) {
      return;
    }

    try {
      await permanentlyDeleteProduct(id);

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );

      alert("Product permanently deleted!");
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return (
      <div className="
        min-h-screen ml-64 flex items-center justify-center
        max-lg:ml-20
        max-sm:ml-[68px]
      ">
        <p className="text-[#9F5B69] font-medium">
          Loading deleted products...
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

      {/* Go Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="
          flex items-center gap-2
          text-[#9F5B69] font-medium text-sm
          hover:text-[#75414D]
          transition mb-6
        "
      >
        <ArrowLeft size={18} />
        Go Back
      </button>

      {/* Header */}
      <div className="mb-8">
        <h1 className="
          text-3xl font-semibold text-[#9F5B69]
          max-sm:text-2xl
        ">
          Recently Deleted
        </h1>

        <p className="text-sm text-[#746966] mt-2">
          Manage and restore your deleted products.
        </p>
      </div>

      {/* Product Count */}
      <div className="
        bg-white rounded-xl border border-[#F1E1DB]
        p-5 mb-8 flex items-center gap-4
        shadow-sm
      ">
        <div className="
          w-12 h-12 rounded-xl bg-[#F5E3E6]
          flex items-center justify-center
        ">
          <Trash2 size={22} className="text-[#9F5B69]" />
        </div>

        <div>
          <p className="text-sm text-[#746966]">
            Deleted Products
          </p>

          <h2 className="text-2xl font-semibold text-[#4A3835]">
            {products.length}
          </h2>
        </div>
      </div>

      {/* Empty State */}
      {products.length === 0 ? (
        <div className="
          bg-white border border-[#F1E1DB]
          rounded-2xl p-12 text-center
          shadow-sm
        ">
          <div className="
            w-16 h-16 mx-auto rounded-full
            bg-[#F5E3E6] flex items-center justify-center
          ">
            <PackageOpen size={30} className="text-[#9F5B69]" />
          </div>

          <h2 className="text-lg font-semibold text-[#4A3835] mt-4">
            No deleted products
          </h2>

          <p className="text-sm text-[#746966] mt-2">
            Products you delete will appear here.
          </p>
        </div>
      ) : (

        /* Deleted Products Table */
        <div className="
          bg-white rounded-2xl shadow-sm
          border border-[#F1E1DB]
          overflow-hidden
        ">

          <div className="p-5 border-b border-[#F1E1DB]">
            <h2 className="font-semibold text-[#4A3835]">
              Deleted Products List
            </h2>

            <p className="text-xs text-[#746966] mt-1">
              Restore products or permanently remove them.
            </p>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[700px] text-left">

              <thead className="bg-[#FFF9F6] text-[#9F5B69]">
                <tr>
                  <th className="p-4 font-semibold text-sm">Product</th>
                  <th className="p-4 font-semibold text-sm">Price</th>
                  <th className="p-4 font-semibold text-sm">Deleted At</th>
                  <th className="p-4 font-semibold text-sm">Actions</th>
                </tr>
              </thead>

              <tbody className="text-[#4A3835]">
                {products.map((product) => (
                  <tr
                    key={product._id}
                    className="
                      border-t border-[#F1E1DB]
                      hover:bg-[#FFF9F6] transition
                    "
                  >
                    <td className="p-4 font-medium">
                      {product.name}
                    </td>

                    <td className="p-4 text-[#746966]">
                      ₹{product.price}
                    </td>

                    <td className="p-4 text-[#746966]">
                      {product.deletedAt
                        ? new Date(product.deletedAt).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3 flex-wrap">

                        <button
                          onClick={() => handleRestore(product._id)}
                          className="
                            flex items-center gap-2
                            bg-green-50 text-green-700
                            px-4 py-2 rounded-lg
                            hover:bg-green-100
                            transition text-sm font-medium
                          "
                        >
                          <Undo2 size={16} />
                          Undo
                        </button>

                        <button
                          onClick={() => handlePermanentDelete(product._id)}
                          className="
                            flex items-center gap-2
                            bg-red-50 text-red-600
                            px-4 py-2 rounded-lg
                            hover:bg-red-100
                            transition text-sm font-medium
                          "
                        >
                          <Trash2 size={16} />
                          Delete Permanently
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentlyDeleted;