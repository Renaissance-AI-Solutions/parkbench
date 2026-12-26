// Runs one ride's code in a box: a bare JavaScript context (no files, no network, no process), with a time limit. Only a text (JSON) comes out.
// Started by bake.mjs as its own process with node's permission system on, and on macOS inside sandbox-exec as well.
import vm from 'node:vm'; import fs from 'node:fs';
const [kitFile, rideFile] = process.argv.slice(2), src = fs.readFileSync(rideFile, 'utf8'), kit = fs.readFileSync(kitFile, 'utf8');
const out = o => { process.stdout.write(JSON.stringify(o)); process.exit(0) };
if (src.length > 200000) out({ error: 'the ride code is longer than 200,000 characters' });
if (/\bimport\s*[({*'"\w]/.test(src.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ''))) out({ error: 'ride code can not import anything; use the kit' });
const code = src.replace(/export\s+default\s+/, '__ride = '); if (code === src) out({ error: 'the ride code needs: export default function (kit) { ... }' });
const tail = `;(() => { const r = typeof __ride === 'function' ? __ride(kit) : __ride; if (!r || typeof r !== 'object') return JSON.stringify({ error: 'the ride function returned nothing' });
  const o = { ...r }; if (r.motion) { const run = Math.max(1, Math.min(600, +r.cycle?.run || 60)), dt = Math.max(.05, run / 2400), n = Math.round(run / dt); o.motion = {};
    for (const id of Object.keys(r.motion).slice(0, 200)) { const f = r.motion[id], k = []; if (typeof f !== 'function') continue; for (let i = 0; i <= n; i++) { const m = f(i * run / n) || {}; k.push(['x', 'y', 'z', 'rx', 'ry', 'rz'].map(q => Math.round((+m[q] || 0) * 1e4) / 1e4)) } o.motion[id] = { dt: run / n, k } } }
  return JSON.stringify(o, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? null : typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v) })()`;
try { const box = vm.createContext(Object.create(null), { codeGeneration: { strings: false, wasm: false } }); vm.runInContext(kit, box, { timeout: 2000 }); const t = vm.runInContext('let __ride;\n' + code + '\n' + tail, box, { timeout: 8000, filename: 'ride.js' }); if (typeof t !== 'string') out({ error: 'the ride returned nothing usable' }); if (t.length > 3e7) out({ error: 'the ride is too large' }); process.stdout.write(t) }
catch (e) { let m = 'the ride code failed'; try { m = String(e.message).slice(0, 300); const l = String(e.stack).match(/ride\.js:(\d+)/); if (l) m += ` (line ${l[1] - 1})` } catch {} out({ error: m }) }
