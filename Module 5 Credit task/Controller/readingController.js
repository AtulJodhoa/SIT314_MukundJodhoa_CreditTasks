const readingService = require('../Service/readingService');

async function create(req, res, next) {
  try {
    const reading = await readingService.createReading(req.body);
    res.status(201).json(reading);
  } catch (e) { next(e); }
}

async function list(req, res, next) {
  try {
    const data = await readingService.listReadings(req.query);
    res.json(data);
  } catch (e) { next(e); }
}

async function getById(req, res, next) {
  try {
    const doc = await readingService.getReadingById(req.params.id);
    res.json(doc);
  } catch (e) { next(e); }
}

async function update(req, res, next) {
  try {
    const doc = await readingService.updateReading(req.params.id, req.body);
    res.json(doc);
  } catch (e) { next(e); }
}

async function remove(req, res, next) {
  try {
    const result = await readingService.deleteReading(req.params.id);
    res.json(result);
  } catch (e) { next(e); }
}

async function latestTemperature(_req, res, next) {
  try {
    const latest = await readingService.getLatestTemperature();
    if (!latest) return res.status(404).json({ error: 'No readings yet' });
    res.json(latest);
  } catch (e) { next(e); }
}

module.exports = {
  create,
  list,
  getById,
  update,
  remove,
  latestTemperature,
};
