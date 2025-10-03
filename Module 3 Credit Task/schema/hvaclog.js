const mongoose = require('mongoose');

const hvacLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  sensor: {
    sensorId: String,
    temperature: Number,
    humidity: Number,
    chairsUsed: Number,
    area: String
  },
  decision: {
    reason: String,               
    desired: {
      mode: String,              
      targetTemp: Number,
      fanSpeed: String
    }
  },
  command: {
    sent: Boolean,
    hvacResponse: mongoose.Schema.Types.Mixed
  }
}, { versionKey: false });

module.exports = mongoose.model('HvacLog', hvacLogSchema);
