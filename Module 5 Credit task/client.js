const request = require('request');

const BASE = 'http://localhost:3000';

function req(method, path, { qs, body } = {}) {
  return new Promise((resolve, reject) => {
    request({
      method,
      url: `${BASE}${path}`,
      qs,
      json: true,
      body,
      headers: { 'Content-Type': 'application/json' }
    }, (err, res, data) => {
      if (err) return reject(err);
      if (res.statusCode >= 400) {
        const msg = typeof data === 'object' ? JSON.stringify(data) : String(data);
        return reject(new Error(`${method} ${path} -> ${res.statusCode} ${msg}`));
      }
      resolve({ res, data });
    });
  });
}

(async () => {
  const createdIds = [];
  const log = (step, ok, extra='') =>
    console.log(`${ok ? 'PASS' : 'FAIL'} - ${step}${extra ? ` -> ${extra}` : ''}`);

  try {

    // Create readings
    const samples = [
      { sensorId: 'alpha', temperature: 21.2, humidity: 41, location: { label: 'Burwood, VIC', lat: -37.848, lng: 145.114 } },
      { sensorId: 'alpha', temperature: 22.9, humidity: 39, location: { label: 'Burwood, VIC' } },
      { sensorId: 'bravo', temperature: 19.7, humidity: 55, location: { label: 'Docklands, VIC' } },
    ];
    for (const s of samples) {
      const r = await req('POST', '/readings', { body: s });
      createdIds.push(r.data._id);
    }
    log('POST /readings x3', createdIds.length === samples.length, createdIds.join(','));

    // List + pagination
    const list1 = await req('GET', '/readings', { qs: { limit: 2, page: 1 } });
    log('GET /readings?limit=2&page=1', list1.data?.items?.length === 2, `total=${list1.data.total}`);

    // Filter
    const listAlpha = await req('GET', '/readings', { qs: { sensorId: 'alpha' } });
    const onlyAlpha = listAlpha.data.items.every(r => r.sensorId === 'alpha');
    log('GET /readings?sensorId=alpha', onlyAlpha, `count=${listAlpha.data.items.length}`);

    // By id
    const firstId = createdIds[0];
    const byId = await req('GET', `/readings/${firstId}`);
    log('GET /readings/:id', byId.data?._id === firstId);

    // Update
    const updated = await req('PUT', `/readings/${firstId}`, { body: { temperature: 24.3 } });
    log('PUT /readings/:id temp=24.3', updated.data?.temperature === 24.3);

    // Latest temperature
    const latest = await req('GET', '/latest-temperature');
    log('GET /latest-temperature', typeof latest.data?.temperature === 'number', `temp=${latest.data?.temperature}`);

    // Weather
    const wx = await req('GET', '/weather', { qs: { search: 'Melbourne, AU', degreeType: 'C' } });
    const wxOk = Array.isArray(wx.data) && wx.data.length > 0;
    log('GET /weather?search=Melbourne, AU', wxOk,
        wxOk ? `${wx.data[0]?.location?.name} ${wx.data[0]?.current?.temperature ?? 'n/a'}C` : '');

    // Cleanup
    for (const id of createdIds) {
      await req('DELETE', `/readings/${id}`);
    }
    log('DELETE /readings/:id (cleanup)', true, `deleted=${createdIds.length}`);

    // Latest after delete (may 404 if DB empty)
    try {
      const latestAfter = await req('GET', '/latest-temperature');
      log('GET /latest-temperature post-delete', true, `temp=${latestAfter.data?.temperature}`);
    } catch (e) {
      log('GET /latest-temperature post-delete (expect 404 if empty)', true, 'no readings');
    }

  } catch (e) {
    log('Client run', false, e.message);
    process.exit(1);
  }
})();
