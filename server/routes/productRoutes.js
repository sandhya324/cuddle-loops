
const express = require("express");
const router = express.Router();

const Product = require("../models/Product");

// ========================================
// GET ALL PRODUCTS
// ========================================
router.get("/", async (req, res) => {
  try {
    const products = await Product.find({
      isDeleted: { $ne: true },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
});

// ========================================
// INVENTORY OVERVIEW
// ========================================
router.get("/inventory", async (req, res) => {
  try {
    const products = await Product.find({
      isDeleted: { $ne: true },
    })
      .select("name category price stock image")
      .sort({ stock: 1 });

    const totalProducts = products.length;

    const inStock = products.filter(
      (product) => product.stock > 5
    ).length;

    const lowStock = products.filter(
      (product) => product.stock > 0 && product.stock <= 5
    ).length;

    const outOfStock = products.filter(
      (product) => product.stock === 0
    ).length;

    res.status(200).json({
      success: true,
      summary: {
        totalProducts,
        inStock,
        lowStock,
        outOfStock,
      },
      data: products,
    });
  } catch (error) {
    console.error("INVENTORY ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
      error: error.message,
    });
  }
});

// ========================================
// GET LOW STOCK PRODUCTS
// ========================================
router.get("/inventory/low-stock", async (req, res) => {
  try {
    const products = await Product.find({
      isDeleted: { $ne: true },
      stock: {
        $gt: 0,
        $lte: 5,
      },
    }).sort({ stock: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("LOW STOCK ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch low-stock products",
      error: error.message,
    });
  }
});

// ========================================
// ADJUST PRODUCT STOCK
// ========================================
router.patch("/:id/stock", async (req, res) => {
  try {
    const { adjustment } = req.body;

    if (
      !Number.isInteger(adjustment) ||
      adjustment === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Adjustment must be a non-zero integer",
      });
    }

    const filter = {
      _id: req.params.id,
      isDeleted: { $ne: true },
    };

    if (adjustment < 0) {
      filter.stock = {
        $gte: Math.abs(adjustment),
      };
    }

    const product = await Product.findOneAndUpdate(
      filter,
      {
        $inc: {
          stock: adjustment,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(400).json({
        success: false,
        message: "Product not found or insufficient stock",
      });
    }

    res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      data: product,
    });
  } catch (error) {
    console.error("STOCK UPDATE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update stock",
      error: error.message,
    });
  }
});

// ========================================
// GET RECENTLY DELETED PRODUCTS
// ========================================
router.get("/recently-deleted", async (req, res) => {
  try {
    const products = await Product.find({
      isDeleted: true,
    }).sort({ deletedAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("RECENTLY DELETED ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch recently deleted products",
      error: error.message,
    });
  }
});

// ========================================
// ADD NEW PRODUCT
// ========================================
router.post("/", async (req, res) => {
  try {
    const {
      name,
      price,
      stock,
      category,
      description,
      image,
      material,
      size,
    } = req.body;

    if (
      !name?.trim() ||
      price === undefined ||
      price === "" ||
      !category?.trim() ||
      !image?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, price, category and image are required",
      });
    }

    const newProduct = await Product.create({
      name,
      price,
      stock,
      category,
      description,
      image,
      material,
      size,
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully!",
      product: newProduct,
    });
  } catch (error) {
    console.error("ADD PRODUCT ERROR:", error);

    res.status(400).json({
      success: false,
      message: "Failed to add product",
      error: error.message,
    });
  }
});

// ========================================
// GET SINGLE PRODUCT
// ========================================
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("GET SINGLE PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
});

// ========================================
// UPDATE PRODUCT
// ========================================
router.put("/:id", async (req, res) => {
  try {
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        isDeleted: { $ne: true },
      },
      {
        $set: req.body,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        message: "Active product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully!",
      data: updatedProduct,
    });
  } catch (error) {
    console.error("UPDATE PRODUCT ERROR:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ========================================
// SOFT DELETE PRODUCT
// ========================================
router.patch("/:id/delete", async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        isDeleted: { $ne: true },
      },
      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      },
      {
        new: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Active product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product moved to Recently Deleted",
      product,
    });
  } catch (error) {
    console.error("SOFT DELETE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ========================================
// RESTORE PRODUCT
// ========================================
router.patch("/:id/restore", async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        isDeleted: true,
      },
      {
        $set: {
          isDeleted: false,
          deletedAt: null,
        },
      },
      {
        new: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Deleted product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product restored successfully",
      product,
    });
  } catch (error) {
    console.error("RESTORE PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ========================================
// PERMANENT DELETE PRODUCT
// ========================================
router.delete("/:id/permanent", async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      isDeleted: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Deleted product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product permanently deleted",
    });
  } catch (error) {
    console.error("PERMANENT DELETE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;