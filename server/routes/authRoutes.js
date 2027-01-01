const express = require("express");
const router = express.Router();

const User = require("../models/User");
const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");


// Admin Login
router.post("/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Find admin and explicitly include password
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Check admin role
    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Admin login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Server error during admin login",
    });
  }
});



//----------- Customer Registration API -----------
router.post("/register", async (req, res) => {
  try {
    //1. Get data from frontend
    const { name, email, password } = req.body;

    //2. Check whether all fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    //3. Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    //4. Check Validation

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    //5. Check password length
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    //6. Check if customer already exists
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    //7. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    //8. Create new customer
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    //9. Send success response
    res.status(201).json({
      success: true,
      message: "Customer registered successfully!",

      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    //Handle duplicate email index errors
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    console.log("Registration Error:", error);

    res.status(500).json({
      message: "Server error during registration",
    });
  }
});

//----------- Customer Login API -----------
router.post("/login", async (req, res) => {
  try {
    //1. Get data from frontend
    const { email, password } = req.body;

    //2. Check whether fields are provided
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and Password are required",
      });
    }

    //3. Find customer in MongoDB
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    //4. Check whether customer exists
    if (!user) {
      return res.status(401).json({
        message: "Invalid email and password",
      });
    }

    //5. Copmpare entered password with hashed password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid Email or password",
      });
    }

    //6. Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      },
    );

    //7. Send success response
    res.status(202).json({
      success: true,
      message: "Login successfully",

      token: token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.log("Login Error:", error);

    res.status(500).json({
      message: "Server error during login",
    });
  }
});

module.exports = router;