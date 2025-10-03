const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

let hvacState = {
  mode: 'OFF',          // OFF | COOL | HEAT | FAN
  targetTemp: null,     // number | null
  fanSpeed: 'AUTO',     // AUTO | LOW | MED | HIGH
  lastUpdated: new Date().toISOString()
};

app.get('/hvac/status', (req, res) => {
  return res.json(hvacState);
});

app.post('/hvac/config', (req, res) => {
  const { mode, targetTemp, fanSpeed } = req.body || {};
  if (!mode) return res.status(400).json({ error: 'mode is required' });

  hvacState = {
    mode,
    targetTemp: targetTemp ?? hvacState.targetTemp,
    fanSpeed: fanSpeed ?? hvacState.fanSpeed,
    lastUpdated: new Date().toISOString()
  };
  return res.json({ ok: true, hvacState });
});

const port = process.env.HVAC_PORT;
app.listen(port, () => console.log(`HVAC node listening on ${port}`));
