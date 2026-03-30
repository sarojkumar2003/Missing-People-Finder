const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const MONGODB_URI = "mongodb://127.0.0.1:27017/people"; // Changed to match .env

async function seedAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB.");

    await User.deleteOne({ email: "admin@familyconnect.com" });
    console.log("Cleared old admin user.");

    const adminUser = new User({
      name: "Super Admin",
      email: "admin@familyconnect.com",
      password: "Admin@123",
      role: "admin",
      isSuperAdmin: true,
    });

    await adminUser.save();
    console.log("Successfully created Admin user!");
    console.log("Email: admin@familyconnect.com");
    console.log("Password: Admin@123");
    
    process.exit(0);
  } catch (error) {
    console.error("Error creating admin user:", error);
    process.exit(1);
  }
}

seedAdmin();
