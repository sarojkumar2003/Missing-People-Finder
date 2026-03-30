// server.js

// Load environment variables FIRST
require("dotenv").config();

const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");


// ======================================
// CONNECT DATABASE
// ======================================
connectDB();


// ======================================
// CREATE SERVER
// ======================================
const server = http.createServer(app);


// ======================================
// SERVER CONFIG
// ======================================
const PORT = process.env.PORT || 5000;

// simple active user counter (basic demo)
let activeUsers = 0;


// ======================================
// SERVER START
// ======================================
server.listen(PORT, () => {
  console.log("=================================");
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV}`);
  console.log(`⏱️  Server started at: ${new Date().toLocaleString()}`);
  console.log("=================================");
});


// ======================================
// SERVER STATUS LOG (every 30 seconds)
// ======================================
setInterval(() => {
  const uptime = process.uptime();

  console.log("📊 SERVER STATUS UPDATE");
  console.log(`🟢 Active Users: ${activeUsers}`);
  console.log(`⏱️ Uptime: ${Math.floor(uptime)} seconds`);
  console.log("---------------------------------");
}, 30000);



// ======================================
// OPTIONAL: Track active connections
// ======================================
server.on("connection", (socket) => {
  activeUsers++;

  socket.on("close", () => {
    activeUsers--;
  });
});


// ======================================
// HANDLE ERRORS
// ======================================

// Unhandled Promise Rejections
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err.message);
  server.close(() => process.exit(1));
});

// Uncaught Exceptions
process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err.message);
  process.exit(1);
});