const { exec } = require('child_process');
require('events').defaultMaxListeners = 0;

const scripts = [
  'postReading.js',
  'getLatest.js',
  'listReadings.js'
];

const REQUESTS_PER_SCRIPT = 1000;
const BATCH_DELAY_MS = 5; // 5ms between launches

scripts.forEach(script => {
  for (let i = 0; i < REQUESTS_PER_SCRIPT; i++) {
    setTimeout(() => {
      const child = exec(`node ${script}`);
      child.stdout.pipe(process.stdout);
      child.stderr.pipe(process.stderr);
    }, i * BATCH_DELAY_MS); // stagger launch time
  }
});
