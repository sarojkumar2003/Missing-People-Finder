const mongoose = require("mongoose");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

async function runTests() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/people_finder");
    console.log("Connected to MongoDB...");

    const testCases = [
      { name: "JohnDoe123", email: "valid1@test.com", password: "password123", expected: true },
      { name: "John Doe", email: "valid2@test.com", password: "password123", expected: true },
      { name: "John_Doe", email: "invalid1@test.com", password: "password123", expected: false, reason: "Contains underscore" },
      { name: "John@Doe", email: "invalid2@test.com", password: "password123", expected: false, reason: "Contains @" },
      { name: "Jo", email: "invalid3@test.com", password: "password123", expected: false, reason: "Too short" },
    ];

    for (const test of testCases) {
      try {
        const user = new User(test);
        await user.validate();
        if (test.expected) {
          console.log(`✅ SUCCESS: "${test.name}" is valid as expected.`);
        } else {
          console.warn(`❌ FAILURE: "${test.name}" was expected to be INVALID but passed validation. Reason: ${test.reason}`);
        }
      } catch (error) {
        if (!test.expected) {
          console.log(`✅ SUCCESS: "${test.name}" failed validation as expected. Error: ${error.errors.name?.message || error.message}`);
        } else {
          console.error(`❌ FAILURE: "${test.name}" was expected to be VALID but failed. Error: ${error.message}`);
        }
      }
    }

  } catch (err) {
    console.error("Test execution error:", err);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

runTests();
