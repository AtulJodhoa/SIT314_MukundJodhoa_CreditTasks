const weather = require('weather-js');

function lookupWeather(search, degreeType = 'C') {
  return new Promise((resolve, reject) => {
    weather.find({ search, degreeType }, (err, result) => {
      if (err) return reject(err);
      resolve(result || []);
    });
  });
}

module.exports = { lookupWeather };
