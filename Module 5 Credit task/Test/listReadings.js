const axios = require('axios');
const { BASE_URL } = require('./config');

async function run() {
  try {
    const res = await axios.get(`${BASE_URL}/readings`);
    console.log(`GET /readings  total=${res.data.total} via ${res.headers['x-instance']}`);
  } catch (e) {
    console.error('GET /readings ', e.response?.data || e.message);
  }
}

run();
