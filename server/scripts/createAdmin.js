require("dotenv").config({ path: __dirname + '/../.env' });
const mongoose = require("mongoose");
const User = require("../models/User");

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/people");

async function createAdmin() {
  try {
    const adminExists = await User.findOne({ role: "admin" });

    if (adminExists) {
      console.log("Admin already exists. You can log in with their credentials.");
      
      // We can also update the password to ensure it matches what we expect for the demo.
      adminExists.password = "123456";
      adminExists.email = "admin@peoplefinder.com";
      adminExists.policeSecretCode = "ADMIN-123";
      await adminExists.save();
      console.log("Admin credentials updated: admin@peoplefinder.com / 123456 / Code: ADMIN-123");

      process.exit();
    }

    const admin = new User({
      name: "System Admin",
      email: "admin@peoplefinder.com",
      password: "123456", // will be hashed automatically
      role: "admin",
      phone: "9999999999",
      isVerified: true,
      policeSecretCode: "ADMIN-123"
    });

    await admin.save();

    console.log("Admin created successfully");

    process.exit();

  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

createAdmin();
