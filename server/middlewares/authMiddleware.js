// middlewares/authMiddleware.js

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {

  try {

    let token;

    // ===============================
    // GET TOKEN FROM HEADER
    // ===============================
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // ===============================
    // TOKEN NOT PROVIDED
    // ===============================
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token missing",
      });
    }

    // ===============================
    // VERIFY TOKEN
    // ===============================
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ===============================
    // FIND USER
    // ===============================
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // attach user to request
    req.user = user;

    next();

  } catch (error) {

    return res.status(401).json({
      success: false,
      message: "Token invalid or expired",
    });

  }

};

module.exports = authMiddleware;