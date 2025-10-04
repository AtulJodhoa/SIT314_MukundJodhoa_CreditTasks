const axios = require('axios');
const { BASE_URL } = require('./config');

async function run() {
  try {
    const res = await axios.get(`${BASE_URL}/latest-temperature`);
    console.log(`GET /latest-temperature temp=${res.data.temperature} via ${res.headers['x-instance']}`);
  } catch (e) {
    console.error('GET /latest-temperature', e.response?.data || e.message);
  }
}

run();
