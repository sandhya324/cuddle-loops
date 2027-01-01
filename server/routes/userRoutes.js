const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

//Get logged-in Customer's profile
router.get("/profile", authMiddleware, async(req, res) =>{
    try{
        const user = await User.findById(req.user.id).select("-password"); //It excludes the password field from the returned customer data.

        if(!user){
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user: user
        });
    }
    
    catch(error){
        res.status(500).json({
            message: "Unable to fetch user profile"
        });
    }
});

module.exports = router;