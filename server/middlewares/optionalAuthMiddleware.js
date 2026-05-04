// middlewares/optionalAuthMiddleware.js

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const optionalAuthMiddleware = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // If no token exists, just move to the next middleware (anonymous mode)
    if (!token) {
      req.user = null;
      return next();
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user
    const user = await User.findById(decoded.id).select("-password");

    // Attach user to request if found, regardless we proceed
    req.user = user || null;
    next();
  } catch (error) {
    // If token is invalid or expired, we can either throw or proceed anonymously
    // For safety, let's proceed anonymously if token is somehow messed up 
    // but typically we'd reject. Let's reject an invalid token, but allow NO token.
    return res.status(401).json({
      success: false,
      message: "Token invalid or expired",
    });
  }
};

module.exports = optionalAuthMiddleware;
