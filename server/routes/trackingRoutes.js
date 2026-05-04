const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const TrackingSession = require('../models/TrackingSession');

// POST /api/tracking/generate
// Generate a new tracking session and return the unique link
router.post('/generate', async (req, res) => {
  try {
    const { targetPhone } = req.body;
    if (!targetPhone) return res.status(400).json({ success: false, message: 'Phone number required' });

    const trackingId = uuidv4();

    await TrackingSession.create({ trackingId, targetPhone });

    res.json({
      success: true,
      trackingId,
      trackingUrl: `/alert/verify/${trackingId}`
    });
  } catch (err) {
    console.error('Tracking generate error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/tracking/capture/:id
// Called by the trap page to store GPS + IP data
router.post('/capture/:id', async (req, res) => {
  try {
    const { lat, lng, accuracy } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const session = await TrackingSession.findOneAndUpdate(
      { trackingId: req.params.id },
      {
        status: 'CAPTURED',
        locationData: { lat, lng, accuracy, ip, userAgent, capturedAt: new Date() }
      },
      { new: true }
    );

    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    res.json({ success: true, message: 'Location captured' });
  } catch (err) {
    console.error('Tracking capture error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/tracking/status/:id
// Admin dashboard polls this to see if the target clicked the link
router.get('/status/:id', async (req, res) => {
  try {
    const session = await TrackingSession.findOne({ trackingId: req.params.id });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    res.json({ success: true, session });
  } catch (err) {
    console.error('Tracking status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/tracking/report-location
// Voluntary location submission from CitizenLocationFinder
router.post('/report-location', async (req, res) => {
  try {
    const { lat, lng, name, phone } = req.body;
    
    // For now we just log it, or we could save to a specific CitizenLocation model
    // In this app context, let's just log it as a system log if phone matches a case
    console.log(`[CITIZEN REPORT] Phone: ${phone}, Loc: ${lat}, ${lng} (${name})`);
    
    res.json({ success: true, message: 'Location reported successfully' });
  } catch (err) {
    console.error('Report location error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
