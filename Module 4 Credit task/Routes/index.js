const express = require('express');
const readingCtrl = require('../Controller/readingController');
const weatherCtrl = require('../Controller/weatherController');

const router = express.Router();

// Health check
router.get('/', (_req, res) => res.send('Local Weather Web-Service is running'));

// Reading CRUD
router.post('/readings', readingCtrl.create);
router.get('/readings', readingCtrl.list);
router.get('/readings/:id', readingCtrl.getById);
router.put('/readings/:id', readingCtrl.update);
router.delete('/readings/:id', readingCtrl.remove);

// Latest temperature
router.get('/latest-temperature', readingCtrl.latestTemperature);

// Weather lookup
router.get('/weather', weatherCtrl.getWeather);

module.exports = router;
