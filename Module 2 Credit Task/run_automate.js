const { spawn } = require('child_process');

const scripts = [
  { name: 'SENSOR', file: 'sensor_simulator.js' },
  { name: 'AGGREGATOR', file: 'aggregator.js' },
  { name: 'HOME', file: 'home_alert.js' },
  { name: 'FIREDEPT', file: 'fire_dept.js' },
  { name: 'NEWS', file: 'new_alert.js' },
  { name: 'SOCIAL', file: 'social_alert.js' }
];

scripts.forEach(({ name, file }) => {
  const proc = spawn('node', [file]);

  proc.stdout.on('data', data => {
    process.stdout.write(`[${name}] ${data}`);
  });

  proc.stderr.on('data', data => {
    process.stderr.write(`[${name} ERROR] ${data}`);
  });

  proc.on('close', code => {
    console.log(`[${name}] exited with code ${code}`);
  });
});
