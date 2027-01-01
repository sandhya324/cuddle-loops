const Order = require("../models/Order");
const Product = require("../models/Product");

// Place Order
const placeOrder = async (req, res) => {
    try {
        const { items, shippingAddress, paymentMethod } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        const orderItems = [];

        // Get original product details from database
        for (const item of items) {
            const productId = item.product || item.productId;

            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: Number(item.quantity),
                image: product.image
            });
        }

        const subtotal = orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const shippingFee = 50;
        const totalAmount = subtotal + shippingFee;

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            shippingAddress,
            subtotal,
            shippingFee,
            totalAmount,
            paymentMethod: paymentMethod || "COD"
        });

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        console.error("Place Order Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to place order"
        });
    }
};

module.exports = { placeOrder };