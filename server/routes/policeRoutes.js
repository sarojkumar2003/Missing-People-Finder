// routes/policeRoutes.js

const express = require("express");
const router = express.Router();

const policeController = require("../controllers/policeController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const ROLES = require("../config/roles");


// ======================================
// APPLY POLICE SECURITY TO ALL ROUTES
// ======================================
router.use(authMiddleware);
router.use(roleMiddleware(ROLES.POLICE, ROLES.ADMIN));


// ======================================
// CASE ROUTES
// ======================================

// GET /api/police/cases
router.get("/cases", policeController.getAllCases);

// GET /api/police/alerts
router.get("/alerts", policeController.getAlerts);

// GET /api/police/cases/:id
router.get("/cases/:id", policeController.getCaseById);

// PUT /api/police/cases/:id/assign
router.put("/cases/:id/assign", policeController.assignCase);

// PUT /api/police/cases/:id/verify
router.put("/cases/:id/verify", policeController.verifyCase);

// POST /api/police/report-missing
router.post("/report-missing", upload.single("photo"), policeController.createReport);

// POST /api/police/found-entry
router.post("/found-entry", policeController.createFoundEntry);

// PUT /api/police/cases/:id/status
router.put("/cases/:id/status", policeController.updateCaseStatus);

// POST /api/police/update-location
router.post("/update-location", policeController.updateLocation);


// ======================================
// FINGERPRINT VERIFICATION
// ======================================

// IMPORTANT:
// only add route if function exists
if (policeController.verifyFingerprint) {
  router.post(
    "/fingerprint-verify",
    upload.single("biometric"),
    policeController.verifyFingerprint
  );
}


module.exports = router;