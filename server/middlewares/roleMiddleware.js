// middlewares/roleMiddleware.js

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    // user comes from authMiddleware
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    // check role
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied: insufficient permissions",
      });
    }

    next();
  };
};

module.exports = roleMiddleware;