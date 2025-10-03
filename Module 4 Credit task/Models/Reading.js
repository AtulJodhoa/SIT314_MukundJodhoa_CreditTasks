const mongoose = require('mongoose');

const ReadingSchema = new mongoose.Schema(
  {
    sensorId: { type: String, default: null },
    temperature: { type: Number, required: true },
    humidity: { type: Number, default: null },
    location: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      label: { type: String, default: null },
    },
    takenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reading', ReadingSchema);
