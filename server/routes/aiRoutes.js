const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");
const { matchFace, scanFace } = require("../controllers/aiController");

// ID Scanner endpoints
router.post("/match", upload.single("image"), matchFace);
router.post("/scan", upload.single("image"), scanFace);

module.exports = router;
