const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const TrackingSession = require('../models/TrackingSession');

// POST /api/tracking/generate
// Generate a consent-based location request and return the unique link
router.post('/generate', async (req, res) => {
  try {
    const { targetPhone } = req.body;
    if (!targetPhone) return res.status(400).json({ success: false, message: 'Phone number required' });

    const trackingId = uuidv4();

    await TrackingSession.create({ trackingId, targetPhone });

    res.json({
      success: true,
      trackingId,
      trackingUrl: `/alert/verify/${trackingId}`,
      message: 'Location consent link generated'
    });
  } catch (err) {
    console.error('Tracking generate error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/tracking/capture/:id
// Called by the consent page to store browser GPS + IP metadata
router.post('/capture/:id', async (req, res) => {
  try {
    const { lat, lng, accuracy, error, consentMethod } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const hasCoordinates = typeof lat === 'number' && typeof lng === 'number';

    const session = await TrackingSession.findOneAndUpdate(
      { trackingId: req.params.id },
      {
        status: hasCoordinates ? 'CAPTURED' : 'DENIED',
        locationData: {
          lat,
          lng,
          accuracy,
          ip,
          userAgent,
          error,
          consentMethod: consentMethod || 'browser-geolocation',
          capturedAt: new Date()
        }
      },
      { new: true }
    );

    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    res.json({
      success: true,
      message: hasCoordinates ? 'Location captured with consent' : 'Location permission was denied',
      session
    });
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
