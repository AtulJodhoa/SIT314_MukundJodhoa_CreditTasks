// services/readingService.js
const Reading = require('../Models/Reading');
const Meta = require('../Models/Meta');

async function recomputeLatestTemperature() {
  const latest = await Reading.findOne().sort({ takenAt: -1, createdAt: -1 }).lean();
  if (!latest) {
    await Meta.findOneAndDelete({ key: 'latestTemperature' }).catch(() => {});
    return null;
  }
  const payload = {
    readingId: latest._id,
    temperature: latest.temperature,
    takenAt: latest.takenAt,
    location: latest.location || null,
    sensorId: latest.sensorId || null,
  };
  await Meta.findOneAndUpdate(
    { key: 'latestTemperature' },
    { $set: { data: payload } },
    { upsert: true, new: true }
  );
  return payload;
}

async function getLatestTemperature() {
  const rec = await Meta.findOne({ key: 'latestTemperature' }).lean();
  return rec?.data || null;
}

async function createReading(payload) {
  if (typeof payload.temperature !== 'number') {
    const err = new Error('temperature (Number) is required');
    err.status = 400;
    throw err;
  }
  const reading = await Reading.create({
    sensorId: payload.sensorId || null,
    temperature: payload.temperature,
    humidity: typeof payload.humidity === 'number' ? payload.humidity : null,
    location: payload.location || null,
    takenAt: payload.takenAt ? new Date(payload.takenAt) : new Date(),
  });
  await recomputeLatestTemperature();
  return reading;
}

async function listReadings(query = {}) {
  const { sensorId, minTemp, maxTemp, limit = 50, page = 1 } = query;
  const q = {};
  if (sensorId) q.sensorId = sensorId;
  if (minTemp || maxTemp) {
    q.temperature = {};
    if (minTemp) q.temperature.$gte = Number(minTemp);
    if (maxTemp) q.temperature.$lte = Number(maxTemp);
  }
  const lim = Math.min(200, Math.max(1, Number(limit)));
  const skip = (Math.max(1, Number(page)) - 1) * lim;

  const [items, total] = await Promise.all([
    Reading.find(q).sort({ takenAt: -1, createdAt: -1 }).skip(skip).limit(lim),
    Reading.countDocuments(q),
  ]);

  return { items, page: Number(page), limit: lim, total, pages: Math.ceil(total / lim) };
}

async function getReadingById(id) {
  const doc = await Reading.findById(id);
  if (!doc) {
    const err = new Error('Reading not found');
    err.status = 404;
    throw err;
  }
  return doc;
}

async function updateReading(id, update) {
  const allowed = ['sensorId', 'temperature', 'humidity', 'location', 'takenAt'];
  const patch = {};
  for (const f of allowed) {
    if (update[f] !== undefined) patch[f] = f === 'takenAt' ? new Date(update[f]) : update[f];
  }
  const doc = await Reading.findByIdAndUpdate(id, { $set: patch }, { new: true });
  if (!doc) {
    const err = new Error('Reading not found');
    err.status = 404;
    throw err;
  }
  await recomputeLatestTemperature();
  return doc;
}

async function deleteReading(id) {
  const doc = await Reading.findByIdAndDelete(id);
  if (!doc) {
    const err = new Error('Reading not found');
    err.status = 404;
    throw err;
  }
  await recomputeLatestTemperature();
  return { ok: true, deletedId: doc._id };
}

module.exports = {
  createReading,
  listReadings,
  getReadingById,
  updateReading,
  deleteReading,
  getLatestTemperature,
};
