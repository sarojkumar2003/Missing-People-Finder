const mongoose = require("mongoose");
const Case = require("../models/Case");
const dotenv = require("dotenv");

dotenv.config();

async function runTests() {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/people_finder";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB for Case validation tests...");

    const testCases = [
      {
        description: "Invalid Age (500)",
        data: {
          fullName: "Test Subject",
          age: 500,
          gender: "male",
          photo: "dummy.jpg",
          createdBy: new mongoose.Types.ObjectId(),
        },
        expectedValid: false
      },
      {
        description: "Invalid Age (-5)",
        data: {
          fullName: "Test Subject",
          age: -5,
          gender: "male",
          photo: "dummy.jpg",
          createdBy: new mongoose.Types.ObjectId(),
        },
        expectedValid: false
      },
      {
        description: "Invalid Name (Numeric only)",
        data: {
          fullName: "12334",
          age: 25,
          gender: "male",
          photo: "dummy.jpg",
          createdBy: new mongoose.Types.ObjectId(),
        },
        expectedValid: false
      },
      {
        description: "Valid Case",
        data: {
          fullName: "John Doe",
          age: 30,
          gender: "male",
          photo: "dummy.jpg",
          createdBy: new mongoose.Types.ObjectId(),
        },
        expectedValid: true
      }
    ];

    for (const test of testCases) {
      const c = new Case(test.data);
      try {
        await c.validate();
        if (test.expectedValid) {
          console.log(`✅ PASS: "${test.description}" validated successfully.`);
        } else {
          console.error(`❌ FAIL: "${test.description}" should have FAILED validation but PASSED.`);
        }
      } catch (error) {
        if (!test.expectedValid) {
          console.log(`✅ PASS: "${test.description}" failed as expected. Error: ${error.message}`);
        } else {
          console.error(`❌ FAIL: "${test.description}" should have PASSED but FAILED. Error: ${error.message}`);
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
