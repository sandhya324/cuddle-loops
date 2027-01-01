const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Product = require("../models/Product");

const router = express.Router();
const protect = require("../middleware/authMiddleware");

//Get logged-in customer's orders
router.get("/my-orders", protect, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id,
    })

      .populate("items.product", "name image price")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
});

// DELETE - Delete an order belonging to the logged-in customer
router.delete("/:id", protect, async (req, res) => {
  let session;

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    session = await mongoose.startSession();

    let deletedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: req.params.id,
        user: req.user.id,
      }).session(session);

      if (!order) {
        throw new Error("Order not found");
      }

      if (order.orderStatus !== "PLACED") {
        throw new Error("Only placed orders can be deleted");
      }

      // Restore product stock before deleting the order
      for (const item of order.items) {
        if (item.product) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
        }
      }

      await Order.deleteOne(
        { _id: order._id },
        { session }
      );

      deletedOrder = order._id;
    });

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully",
      orderId: deletedOrder,
    });
  } catch (error) {
    console.error("Delete Order Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to delete order",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

// POST - Place a new order
router.post("/", protect, async (req, res) => {
  let session;

  try {
    const { shippingAddress, items, paymentMethod } = req.body;

    // 1. Validate shipping address
    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.phone ||
      !shippingAddress?.email ||
      !shippingAddress?.house ||
      !shippingAddress?.street ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete shipping details",
      });
    }

    // 2. Validate cart items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    // 3. Validate payment method
    if (paymentMethod && !["COD", "ONLINE"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // 4. Validate product IDs and quantities
    const quantities = new Map();

    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID or quantity",
        });
      }

      const productId = item.productId.toString();

      // Combine duplicate product IDs
      quantities.set(
        productId,
        (quantities.get(productId) || 0) + item.quantity,
      );
    }

    // 5. Start MongoDB session
    session = await mongoose.startSession();

    let createdOrder;

    // 6. Start transaction
    await session.withTransaction(async () => {
      let subtotal = 0;
      const orderItems = [];

      // Find products in MongoDB
      const products = await Product.find({
        _id: {
          $in: [...quantities.keys()],
        },
      }).session(session);

      if (products.length !== quantities.size) {
        throw new Error("One or more products were not found");
      }

      // 7. Check stock and calculate subtotal
      for (const product of products) {
        const quantity = quantities.get(product._id.toString());

        if (product.stock < quantity) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          image: product.image
        });

        subtotal += product.price * quantity;
      }

      // 8. Calculate shipping and total
      const shippingFee = 50;
      const totalAmount = subtotal + shippingFee;

      // 9. Reduce product stock
      for (const item of orderItems) {
        const result = await Product.updateOne(
          {
            _id: item.product,
            stock: {
              $gte: item.quantity,
            },
          },
          {
            $inc: {
              stock: -item.quantity,
            },
          },
          {
            session,
          },
        );

        if (result.modifiedCount !== 1) {
          throw new Error(`Stock changed for ${item.name}. Please try again.`);
        }
      }

      // 10. Format address according to Order schema
      const formattedAddress = {
        fullName: shippingAddress.fullName,
        phone: shippingAddress.phone,
        email: shippingAddress.email,

        address: [
          shippingAddress.house,
          shippingAddress.street,
          shippingAddress.landmark,
        ]
          .filter(Boolean)
          .join(", "),

        city: shippingAddress.city,
        state: shippingAddress.state,
        pincode: shippingAddress.pincode,
        country: "India",
      };

      // 11. Prepare order data
      const orderData = {
        user: req.user.id,

        shippingAddress: formattedAddress,
        items: orderItems,
        subtotal,
        shippingFee,
        totalAmount,
        paymentMethod: paymentMethod || "COD",
        paymentStatus: "PENDING",
        orderStatus: "PLACED",
      };

      // 12. Save order in MongoDB
      const newOrders = await Order.create([orderData], { session });

      createdOrder = newOrders[0];
    });

    // 13. Send successful response
    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Order Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place order",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

module.exports = router;