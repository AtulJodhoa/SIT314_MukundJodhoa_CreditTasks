const axios = require('axios');
const { BASE_URL } = require('./config');

async function run() {
  const payload = {
    sensorId: 'sensor-' + Math.floor(Math.random() * 1000),
    temperature: 20 + Math.random() * 10,
    humidity: 40 + Math.random() * 20,
    location: {
      lat: -37.85,
      lng: 145.1,
      label: 'Burwood'
    },
    takenAt: new Date().toISOString()
  };

  try {
    const res = await axios.post(`${BASE_URL}/readings`, payload);
    console.log(`POST /readings  ${res.data._id} via ${res.headers['x-instance']}`);
  } catch (e) {
    console.error('POST /readings ', e.response?.data || e.message);
  }
}

run();
