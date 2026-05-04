const mongoose = require('mongoose');

const trackingSessionSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: true,
    unique: true
  },
  targetPhone: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'CAPTURED'],
    default: 'PENDING'
  },
  locationData: {
    lat: { type: Number },
    lng: { type: Number },
    accuracy: { type: Number },
    ip: { type: String },
    userAgent: { type: String },
    capturedAt: { type: Date }
  }
}, { timestamps: true });

module.exports = mongoose.model('TrackingSession', trackingSessionSchema);
