const { lookupWeather } = require('../Service/weatherService');

async function getWeather(req, res, next) {
  try {
    const search = req.query.search;
    const degreeType = (req.query.degreeType || 'C').toUpperCase() === 'F' ? 'F' : 'C';
    if (!search) return res.status(400).json({ error: 'Query param "search" is required.' });

    const result = await lookupWeather(search, degreeType);
    if (!result.length) return res.status(404).json({ error: 'No weather data found' });
    res.json(result);
  } catch (e) { next(e); }
}

module.exports = { getWeather };
