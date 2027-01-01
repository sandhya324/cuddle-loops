const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

// Routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

// Database and middleware
const connectDB = require("./config/db");
const authMiddleware = require("./middleware/authMiddleware");
const adminMiddleware = require("./middleware/adminMiddleware");

// Models
const Order = require("./models/Order");

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);

app.use(express.json());

// Connect to MongoDB before handling API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});


// Default route
app.get("/", (req, res) => {
  res.send("Cuddle loops is running");
});

// Protected profile route
app.get("/api/profile", authMiddleware, (req, res) => {
  res.json({
    message: "This is a protected route!",
    user: req.user,
  });
});

// ---------------- API ROUTES ----------------

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);




// ---------------- UPDATE ORDER STATUS (ADMIN) ----------------

const allowedStatuses = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

app.patch(
  "/api/admin/admin-orders/:id/status",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { status, message } = req.body;

      // Validate status
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
        });
      }

      // Find order
      const order = await Order.findById(req.params.id);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      // Debug order data
      console.log("========== ORDER DEBUG ==========");
      console.log("Order ID:", order._id);
      console.log("User ID:", order.user);
      console.log("Current status:", order.orderStatus);
      console.log("User modified:", order.isModified("user"));
      console.log("=================================");

      // Check user reference
      if (!order.user) {
        return res.status(400).json({
          success: false,
          message: "This order has no user reference in MongoDB.",
        });
      }

      // Prevent updating completed or cancelled orders
      if (
        order.orderStatus === "DELIVERED" ||
        order.orderStatus === "CANCELLED"
      ) {
        return res.status(400).json({
          success: false,
          message: "This order cannot be updated",
        });
      }

      // Update order status
      order.orderStatus = status;

      // Add tracking history
      order.trackingHistory.push({
        status,
        message:
          message ||
          `Order ${status.replaceAll("_", " ").toLowerCase()}`,
        updatedAt: new Date(),
      });

      // Save updated order
      await order.save();

      console.log("Order status updated:", status);

      return res.status(200).json({
        success: true,
        message: "Order status updated successfully",
        order,
      });
    } catch (error) {
      console.error("Admin status update error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// ---------------- TRACK ORDER (CUSTOMER) ----------------

app.get("/api/orders/:id", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate("items.product", "name image");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Track order error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ---------------- SERVER START & VERCEL EXPORT ----------------

// Start the server locally only
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Export Express app for Vercel
module.exports = app;