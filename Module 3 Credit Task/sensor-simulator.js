const axios = require('axios');
require('dotenv').config();

const EDGE_BASE_URL = process.env.EDGE_BASE_URL || 'http://localhost:4000';

const sensors = [
  { sensorId: 'S-A1', area: 'Seminar-A' },
  { sensorId: 'S-A2', area: 'Seminar-A' },
  { sensorId: 'S-B1', area: 'Seminar-B' },
  { sensorId: 'S-C1', area: 'Seminar-C' }
];

function randomReading(area) {
  // vary by area to feel realistic
  const baseT = area.endsWith('A') ? 25 : area.endsWith('B') ? 27 : 23;
  const temperature = +(baseT + (Math.random() * 6 - 3)).toFixed(1);
  const humidity = Math.min(90, Math.max(35, Math.round(55 + (Math.random() * 30 - 15))));
  const chairsUsed = Math.max(0, Math.round((Math.random() < 0.6 ? Math.random()*10 : Math.random()*30)));
  return { temperature, humidity, chairsUsed };
}

async function tick(sensor) {
  const reading = randomReading(sensor.area);
  try {
    const { data } = await axios.post(`${EDGE_BASE_URL}/sensor-data`, {
      sensorId: sensor.sensorId,
      area: sensor.area,
      ...reading
    }, { timeout: 3000 });
    console.log(`[${sensor.sensorId}] ->`, reading, '| decision:', data.decision);
  } catch (e) {
    console.log(`[${sensor.sensorId}] post failed:`, e.message);
  }
}

function start(intervalMs = 5000) {
  setInterval(() => sensors.forEach(tick), intervalMs);
  console.log(`Sensor simulator running every ${intervalMs}ms -> ${EDGE_BASE_URL}/sensor-data`);
}

start(5000);
