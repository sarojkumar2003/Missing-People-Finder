
const mongoose = require("mongoose");
const Case = require("./models/Case");
require("dotenv").config();

async function checkCases() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/people");
    const count = await Case.countDocuments();
    console.log(`Total Cases in DB: ${count}`);
    const cases = await Case.find().limit(5);
    console.log("Sample Case Data:");
    console.log(JSON.stringify(cases, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkCases();
