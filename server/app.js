// app.js

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

const errorMiddleware = require("./middlewares/errorMiddleware");

const app = express();


// ===============================
// GLOBAL MIDDLEWARES
// ===============================

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }, // allow images to load from :5000 on frontend :5173
  contentSecurityPolicy: false,                          // no CSP in development
}));

// Enable CORS for frontend
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    credentials: true
  })
);

// Logger
app.use(morgan("dev"));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// ===============================
// STATIC FOLDER (Uploads)
// ===============================
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);


// ===============================
// ROUTES
// ===============================
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const policeRoutes = require("./routes/policeRoutes");
const familyRoutes = require("./routes/familyRoutes");
const caseRoutes = require("./routes/caseRoutes");
const aiRoutes = require("./routes/aiRoutes");
const trackingRoutes = require("./routes/trackingRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/police", policeRoutes);
app.use("/api/family", familyRoutes);
app.use("/api/cases", caseRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/tracking", trackingRoutes);


// ===============================
// HEALTH CHECK ROUTE
// ===============================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "People Finder API Running 🚀"
  });
});


// ===============================
// 404 ROUTE HANDLER
// ===============================
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});


// ===============================
// GLOBAL ERROR HANDLER
// ===============================
app.use(errorMiddleware);


module.exports = app;