// middlewares/errorMiddleware.js

const errorMiddleware = (err, req, res, next) => {
  console.error("🔥 Error:", err.message);

  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Server Error";

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorMiddleware;