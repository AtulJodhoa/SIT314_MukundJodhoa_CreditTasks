const { spawn } = require('child_process');

function spawnWithPrefix(cmd, args, prefix) {
  const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });

  const pipe = (stream, label) => {
    let buffer = '';
    stream.on('data', (chunk) => {
      buffer += chunk.toString();
      let lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (line.trim().length) console.log(`[${label}] ${line}`);
      }
    });
    stream.on('end', () => {
      if (buffer.trim().length) console.log(`[${label}] ${buffer}`);
    });
  };

  pipe(child.stdout, prefix);
  pipe(child.stderr, `${prefix}:ERR`);

  child.on('exit', (code, signal) => {
    console.log(`[${prefix}] exited ${signal ? `with signal ${signal}` : `with code ${code}`}`);
  });

  return child;
}

const procs = [
  spawnWithPrefix('node', ['hvac.js'], 'HVAC'),
  spawnWithPrefix('node', ['server.js'], 'EDGE'),
  spawnWithPrefix('node', ['sensor-simulator.js'], 'SENSORS'),
];

function shutdown() {
  console.log('[RUNNER] shutting down...');
  for (const p of procs) {
    if (p && !p.killed) {
      // Try graceful first, then hard kill after a delay (Windows-safe)
      p.kill('SIGINT');
      setTimeout(() => { try { p.kill('SIGTERM'); } catch (_) {} }, 500);
    }
  }
  // Small delay so logs flush
  setTimeout(() => process.exit(0), 700);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('exit', shutdown);
