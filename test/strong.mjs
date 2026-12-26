// Five copies of a good park (Sonnet's practice park) against each other; one of them changes one thing. Shows what pays among equals.
// Usage: node test/strong.mjs [seasons=2] [filter]
import fs from 'node:fs'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { newGame, advance, worth, over, applyOrders } from '../engine/sim.mjs'; import { GOODS } from '../engine/rules.mjs'; import { make } from '../engine/scripted.mjs';
const [years = '2', filter = '', job] = process.argv.slice(2), d = new URL('./parks/saltmarrow/', import.meta.url), J = f => JSON.parse(fs.readFileSync(new URL(f, d)));
const load = () => { const park = J('park.json'), P = J('prices.json').rides; return { park, baked: Object.fromEntries(park.rides.map(r => [r.id, J(`baked/${r.id}.json`)])), paid: Object.fromEntries(park.rides.map(r => [r.id, P[r.id].paid])) } };
const N = { ticket: 66, price: 1.1, windows: 3, ads: 5e6 };
const V = { base: {}, ...Object.fromEntries([.8, 1.25, 1.5, 1.9, 2.5].map(x => [`stand prices x${x}`, { price: x }])), ...Object.fromEntries([1, 2, 6].map(x => [`${x} windows`, { windows: x }])), 'prices x1.9, 6 windows': { price: 1.9, windows: 6 },
  ...Object.fromEntries([45, 55, 80, 95, 120].map(x => [`ticket ${x}`, { ticket: x }])), ...Object.fromEntries([0, 2e6, 1e7].map(x => [`adverts ${x / 1e6}M`, { ads: x }])) };
if (job) {
  const parks = ['me', 'b', 'c', 'd', 'e'].map(id => { const q = load(), o = { ...N, ...(id == 'me' ? V[job] : {}) }; for (const s of q.park.stands) { s.price = Math.round(GOODS[s.type].ref * o.price * 100) / 100; s.windows = o.windows } delete q.park.opening; return { id, ...q, o } });
  const g = newGame({ seed: 11, seasons: +years, parks: parks.map(({ o, ...q }) => q) }), P = Object.fromEntries(parks.map(p => [p.id, make({ ticket: p.o.ticket, ads: p.o.ads })]));
  while (!over(g)) { for (const p of g.parks) applyOrders(g, p.id, P[p.id](g, p.id)); advance(g, { groups: 60 }) }
  const L = p => { const b = p.seasonBooks.at(-1); return { worth: worth(g, p.id) / 1e6, guests: b.guests / 1e6, shop: b['stands and shops'] / b.guests, gate: b.tickets / b.guests, profit: p.hist.at(-1) / 1e6, margin: p.hist.at(-1) / (b.tickets + b['stands and shops']), rep: p.rep } };
  console.log(JSON.stringify({ job, me: L(g.parks[0]), b: L(g.parks[1]) }));
} else {
  const Q = Object.keys(V).filter(k => k == 'base' || k.includes(filter)), out = [], me = fileURLToPath(import.meta.url);
  const run = async () => { while (Q.length) { const j = Q.shift(); await new Promise(ok => { let t = ''; const c = spawn(process.execPath, [me, years, '-', j]); c.stdout.on('data', x => t += x); c.stderr.on('data', x => t += x); c.on('close', () => { try { out.push(JSON.parse(t)) } catch { console.log('FAILED', j, t.slice(0, 400)) } ok() }) }) } };
  await Promise.all(Array.from({ length: Math.min(7, os.cpus().length - 3) }, run)); const f = (x, n = 1) => x.toFixed(n).padStart(6);
  for (const o of out.sort((a, b) => b.me.worth - a.me.worth)) console.log(o.job.padEnd(24), `worth ${f(o.me.worth, 0)} (rival ${f(o.b.worth, 0)})  guests ${f(o.me.guests, 2)}M  stands $${f(o.me.shop)} a head  gate $${f(o.me.gate)}  profit ${f(o.me.profit)}M  margin ${(o.me.margin * 100).toFixed(0)} %  rating ${f(Math.min(5, o.me.rep * 4))}`);
}
