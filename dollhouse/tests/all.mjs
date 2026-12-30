// Runs the independent browser parts side by side, a few at a time, and prints each step as it passes.
import { spawn } from 'node:child_process';
const queue = process.argv.length > 2 ? process.argv.slice(2) : ['room', 'training', 'lab', 'family', 'update', 'tall', 'help', 'cafe', 'market', 'studio', 'library', 'shop', 'stadium'];
const start = Date.now();
let bad = 0;
const run = (p) => new Promise((ok) => {
  const c = spawn(process.execPath, ['tests/browser.mjs', p]);
  for (const s of [c.stdout, c.stderr]) s.on('data', (d) => process.stdout.write(String(d).replace(/^(?=.)/gm, `${String(Math.round((Date.now() - start) / 1000)).padStart(3)}s ${p}: `)));
  c.on('close', (code) => { if (code) { bad++; console.log(`${p}: FAILED`); } ok(); });
});
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await run(queue.shift()); }));
console.log(bad ? 'some parts failed' : 'all parts passed');
process.exit(bad ? 1 : 0);
