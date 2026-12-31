import { NavLink, useNavigate } from "react-router-dom";
import { assets } from "../../assets/assets";

import {
  MdDashboard,
  MdOutlineRateReview,
  MdInventory,
} from "react-icons/md";

import {
  FaBoxOpen,
  FaShoppingBasket,
  FaUsers,
} from "react-icons/fa";

import { CgWebsite } from "react-icons/cg";
import { FiLogOut } from "react-icons/fi";

const AdminNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    localStorage.removeItem("adminToken");
    navigate("/admin/login", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl
    transition-all duration-200 whitespace-nowrap
    max-lg:justify-center max-lg:px-2
    ${
      isActive
        ? "bg-[#F8DDE5] text-[#A63D61] font-semibold shadow-sm"
        : "text-[#5D4542] hover:bg-[#FCEBF0] hover:text-[#A63D61]"
    }`;

  return (
    <aside
      style={{
        backgroundImage: `url(${assets.wallpaper_3})`,
      }}
      className="
        fixed left-0 top-3 z-50
        w-64 h-[calc(100vh-24px)]
        flex flex-col p-4
        rounded-r-3xl
        border border-[#EBD5D5]
        shadow-lg
        bg-cover bg-center

        max-lg:top-0
        max-lg:w-20
        max-lg:h-screen
        max-lg:rounded-none
        max-lg:rounded-r-2xl
        max-lg:p-2

        max-sm:w-[68px]
        max-sm:p-1.5
      "
    >
      {/* Admin Profile */}
      <div
        className="
          flex items-center gap-3 pb-4
          border-b border-[#DCC4C0] shrink-0

          max-lg:justify-center
          max-lg:pb-3
          max-lg:flex-col

          max-sm:pb-2
        "
      >
        <div className="
          w-12 h-12 rounded-full overflow-hidden
          shrink-0 border-2 border-[#E8B5C5]
          max-sm:w-10 max-sm:h-10
        ">
          <img
            src={assets.logo}
            alt="CuddleLoops logo"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="max-lg:hidden">
          <h2 className="text-[#4A3835] text-base font-bold">
            Admin Panel
          </h2>

          <p className="text-[#9F5B69] text-sm font-semibold">
            CuddleLoops
          </p>

          <span className="text-xs text-[#705653]">
            Store Administrator
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mt-4 flex-1 overflow-y-auto overflow-x-hidden">
        <p className="
          text-xs font-bold tracking-widest
          text-[#8D6B68] uppercase mb-2 px-3
          max-lg:hidden
        ">
          Main Menu
        </p>

        <nav className="
          flex flex-col gap-2 text-sm
          max-lg:gap-3
          max-sm:gap-2
        ">
          <NavLink
            to="/admin/dashboard"
            end
            title="Dashboard"
            className={navLinkClass}
          >
            <MdDashboard size={21} className="shrink-0" />
            <span className="max-lg:hidden">Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/admin-products"
            title="Products"
            className={navLinkClass}
          >
            <FaBoxOpen size={21} className="shrink-0" />
            <span className="max-lg:hidden">Products</span>
          </NavLink>

          <NavLink
            to="/admin/admin-orders"
            title="Orders"
            className={navLinkClass}
          >
            <FaShoppingBasket size={21} className="shrink-0" />
            <span className="max-lg:hidden">Orders</span>
          </NavLink>

          <NavLink
            to="/admin/admin-customers"
            title="Customers"
            className={navLinkClass}
          >
            <FaUsers size={21} className="shrink-0" />
            <span className="max-lg:hidden">Customers</span>
          </NavLink>

          <NavLink
            to="/admin/admin-inventory"
            title="Inventory"
            className={navLinkClass}
          >
            <MdInventory size={21} className="shrink-0" />
            <span className="max-lg:hidden">Inventory</span>
          </NavLink>

          <NavLink
            to="/admin/admin-reviews"
            title="Reviews"
            className={navLinkClass}
          >
            <MdOutlineRateReview size={21} className="shrink-0" />
            <span className="max-lg:hidden">Reviews</span>
          </NavLink>
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="
        border-t border-[#DCC4C0]
        pt-3 mt-3 flex flex-col gap-2 shrink-0

        max-lg:items-center
        max-lg:pt-2
        max-lg:mt-2
      ">
        <NavLink
          to="/"
          title="View Store"
          className="
            flex items-center gap-3 px-4 py-3
            rounded-xl text-[#5D4542]
            hover:bg-[#FCEBF0]
            hover:text-[#A63D61]
            transition-all text-sm

            max-lg:justify-center
            max-lg:px-2
            max-lg:w-full
          "
        >
          <CgWebsite size={21} className="shrink-0" />
          <span className="max-lg:hidden">View Store</span>
        </NavLink>

        <button
          onClick={handleLogout}
          title="Logout"
          style={{
            backgroundImage: `url(${assets.wallpaper_2})`,
          }}
          className="
            flex items-center justify-center gap-3
            w-full py-3 rounded-xl
            bg-[#F8DDE5] text-[#A63D61]
            text-sm font-semibold
            hover:bg-[#EFC3D0]
            hover:shadow-sm transition-all duration-200

            max-lg:px-2
          "
        >
          <FiLogOut size={21} className="shrink-0" />
          <span className="max-lg:hidden">Logout</span>
        </button>
      </div>

      {/* Brand Tagline */}
      <p className="
        text-center text-xs text-[#9F5B69]
        mt-3 shrink-0
        max-lg:hidden
      ">
        Little loops, lots of love. ♡
      </p>
    </aside>
  );
};

export default AdminNavbar;