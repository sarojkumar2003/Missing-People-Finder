require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

async function testAuth() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/people_test");
  
  // Clear users
  await User.deleteMany({});
  
  // Create user
  console.log("Creating user...");
  const user = await User.create({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
    role: "user"
  });
  
  console.log("User created! Password hash:", user.password);
  
  // Try to find and compare
  const foundUser = await User.findOne({ email: "test@example.com" }).select("+password");
  console.log("Found user password hash:", foundUser.password);
  
  const isMatch = await foundUser.comparePassword("password123");
  console.log("Password match:", isMatch);
  
  await mongoose.disconnect();
}

testAuth().catch(console.error);
