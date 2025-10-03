const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config();

const HvacLog = require('./schema/hvaclog');

const app = express();
app.use(cors());
app.use(express.json());

const EDGE_PORT = process.env.EDGE_PORT || 4000;
const HVAC_BASE_URL = process.env.HVAC_BASE_URL || 'http://localhost:5000';

mongoose.connect(process.env.MONGO_URI, { })
  .then(() => console.log('Edge node connected to MongoDB'))
  .catch(err => console.error('MongoDB error:', err.message));

/**
 * Simple policy:
 * - If chairsUsed > 0 (occupied):
 *   - Aim ~22°C. If temp > 24 -> COOL 22; if temp < 20 -> HEAT 22
 * - If unoccupied (chairsUsed === 0):
 *   - Relax to 26°C. If temp > 28 -> COOL 26; if temp < 18 -> HEAT 20; else OFF
 * - Humidity > 70 nudges fan to MED/HIGH when cooling.
 */
function decideHvac({ temperature, humidity, chairsUsed }) {
  const occupied = chairsUsed > 0;
  let mode = 'OFF';
  let targetTemp = null;
  let fanSpeed = 'AUTO';
  let reason = '';

  if (occupied) {
    if (temperature > 24) {
      mode = 'COOL'; targetTemp = 22; reason = 'Occupied: temp high';
    } else if (temperature < 20) {
      mode = 'HEAT'; targetTemp = 22; reason = 'Occupied: temp low';
    } else {
      mode = 'FAN'; targetTemp = 22; reason = 'Occupied: within band, circulate';
    }
  } else {
    if (temperature > 28) {
      mode = 'COOL'; targetTemp = 26; reason = 'Unoccupied: temp high, protect assets';
    } else if (temperature < 18) {
      mode = 'HEAT'; targetTemp = 20; reason = 'Unoccupied: temp low, protect assets';
    } else {
      mode = 'OFF'; targetTemp = null; reason = 'Unoccupied: within relaxed band';
    }
  }

  if (humidity > 70 && mode === 'COOL') fanSpeed = 'HIGH';
  else if (humidity > 60 && mode !== 'OFF') fanSpeed = 'MED';

  return { mode, targetTemp, fanSpeed, reason };
}

/**
 * Sensor ingress endpoint
 * Body: { sensorId, area, temperature, humidity, chairsUsed }
 */
app.post('/sensor-data', async (req, res) => {
  const { sensorId, area, temperature, humidity, chairsUsed } = req.body || {};
  if (typeof temperature !== 'number' || typeof humidity !== 'number' || typeof chairsUsed !== 'number') {
    return res.status(400).json({ error: 'temperature, humidity, chairsUsed are required numbers' });
  }

  const decision = decideHvac({ temperature, humidity, chairsUsed });
  const desired = { mode: decision.mode, targetTemp: decision.targetTemp, fanSpeed: decision.fanSpeed };

  let hvacResponse = null;
  let sent = false;

  try {
    const { data } = await axios.post(`${HVAC_BASE_URL}/hvac/config`, desired, { timeout: 4000 });
    hvacResponse = data;
    sent = true;
  } catch (err) {
    hvacResponse = { error: err.message };
  }

  // Log to MongoDB
  try {
    await HvacLog.create({
      sensor: { sensorId, temperature, humidity, chairsUsed, area },
      decision: { reason: decision.reason, desired },
      command: { sent, hvacResponse }
    });
  } catch (err) {
    // still reply; logging failure shouldn’t block control loop
    console.error('Log failure:', err.message);
  }

  return res.json({
    received: { sensorId, area, temperature, humidity, chairsUsed },
    decision: { reason: decision.reason, ...desired },
    commandResult: hvacResponse
  });
});

// quick inspection endpoints
app.get('/logs', async (req, res) => {
  const items = await HvacLog.find().sort({ timestamp: -1 }).limit(50);
  res.json(items);
});

app.get('/health', async (_req, res) => {
  const hvac = await axios.get(`${HVAC_BASE_URL}/hvac/status`).then(r => r.data).catch(() => null);
  res.json({ ok: true, mongo: mongoose.connection.readyState === 1, hvac });
});

app.listen(EDGE_PORT, () => console.log(`Edge node listening on ${EDGE_PORT}`));
