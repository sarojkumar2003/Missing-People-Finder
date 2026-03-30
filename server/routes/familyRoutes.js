// routes/familyRoutes.js

const express = require("express");
const router = express.Router();

const familyController = require("../controllers/familyController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const ROLES = require("../config/roles");


// Family protected routes
router.get(
  "/cases",
  authMiddleware,
  roleMiddleware(ROLES.FAMILY),
  familyController.getAllCases
);

router.get(
  "/cases/:id",
  authMiddleware,
  roleMiddleware(ROLES.FAMILY),
  familyController.getCaseById
);

router.get(
  "/search",
  authMiddleware,
  roleMiddleware(ROLES.FAMILY),
  familyController.searchCase
);

module.exports = router;