const path = require("path");

require("dotenv").config({
    //__dirname represents the current script directory.
    path: path.resolve(__dirname, "../.env")
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await User.findOne({
            email: "admin@petalandpurl.com"
        });

        if (existingAdmin) {
            console.log("Admin already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await User.create({
            name: "Store Admin",
            email: "admin@petalandpurl.com",
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin created successfully!");

    } catch (error) {
        console.log(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();