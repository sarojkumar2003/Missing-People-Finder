const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const MONGODB_URI = "mongodb://127.0.0.1:27017/people";

async function seedPolice() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB.");

    await User.deleteOne({ email: "officer@police.gov" });
    console.log("Cleared old police officer.");

    const policeUser = new User({
      name: "Officer Vikram",
      email: "officer@police.gov",
      password: "Police@123",
      role: "police",
    });

    await policeUser.save();
    console.log("Successfully created Police Officer!");
    console.log("Email: officer@police.gov");
    console.log("Password: Police@123");
    
    process.exit(0);
  } catch (error) {
    console.error("Error creating police user:", error);
    process.exit(1);
  }
}

seedPolice();
