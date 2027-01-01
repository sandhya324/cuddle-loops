
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const User = require("../models/User");
const Order = require("../models/Order");
const Products = require("../models/Product");
const verifyAdmin = require("../middleware/adminMiddleware");

// ---------------- ADMIN DASHBOARD ----------------
// GET /api/admin/dashboard


 // ---------------- ADMIN DASHBOARD ----------------
 // GET /api/admin/dashboard

router.get("/dashboard", verifyAdmin, async (req, res) => {
  try {
    const [
      totalOrders,
      totalProducts,
      totalCustomers,
      revenueResult,
      recentOrders,
    ] = await Promise.all([
      // All orders, including cancelled orders
      Order.countDocuments(),

      // Only active products
      Products.countDocuments({
        isDeleted: { $ne: true },
      }),

      // Registered customers only
      User.countDocuments({
        role: "user",
      }),

      // Order value excluding cancelled orders
      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: "CANCELLED" },
          },
        },
        {
          $group: {
            _id: null,
            totalOrderValue: {
              $sum: "$totalAmount",
            },
          },
        },
      ]),

      // Latest 5 orders
      Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .select("user totalAmount orderStatus paymentStatus createdAt"),
    ]);

    const totalOrderValue =
      revenueResult.length > 0
        ? revenueResult[0].totalOrderValue
        : 0;

    return res.status(200).json({
      success: true,
      message: "Welcome to CuddleLoops Admin Dashboard",

      stats: {
        totalOrderValue,
        totalOrders,
        totalProducts,
        totalCustomers,
      },

      recentOrders,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics",
    });
  }
});



// ---------------- GET ALL ORDERS ----------------
// GET /api/admin/admin-orders

router.get("/admin-orders", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "name image")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
});


// ---------------- GET ALL CUSTOMERS ----------------
// GET /api/admin/customers

router.get("/customers", verifyAdmin, async (req, res) => {
  try {
    const customers = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: "$user",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$totalAmount" },
        },
      },
    ]);

    const statsMap = new Map(
      orderStats.map((item) => [String(item._id), item])
    );

    const customersWithStats = customers.map((customer) => {
      const stats = statsMap.get(String(customer._id));

      return {
        ...customer,
        accountStatus: customer.accountStatus || "ACTIVE",
        orderCount: stats?.orderCount || 0,
        totalSpent: stats?.totalSpent || 0,
      };
    });

    return res.status(200).json({
      success: true,
      count: customersWithStats.length,
      data: customersWithStats,
    });
  } catch (error) {
    console.error("Get customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
      error: error.message,
    });
  }
});


// ---------------- GET CUSTOMER DETAILS ----------------
// GET /api/admin/customers/:id

router.get("/customers/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const customer = await User.findOne({
      _id: id,
      role: "user",
    })
      .select("-password")
      .lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const orders = await Order.find({ user: id })
      .populate("items.product", "name image")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        customer: {
          ...customer,
          accountStatus: customer.accountStatus || "ACTIVE",
        },
        orders,
      },
    });
  } catch (error) {
    console.error("Get customer details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer details",
      error: error.message,
    });
  }
});


// ---------------- BLOCK / UNBLOCK CUSTOMER ----------------
// PATCH /api/admin/customers/:id/status

router.patch("/customers/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { accountStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    if (!["ACTIVE", "BLOCKED"].includes(accountStatus)) {
      return res.status(400).json({
        success: false,
        message: "Account status must be ACTIVE or BLOCKED",
      });
    }

    const customer = await User.findOneAndUpdate(
      {
        _id: id,
        role: "user",
      },
      {
        $set: { accountStatus },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Customer ${accountStatus.toLowerCase()} successfully`,
      data: customer,
    });
  } catch (error) {
    console.error("Update customer status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update customer status",
      error: error.message,
    });
  }
});


// Export admin router
module.exports = router;