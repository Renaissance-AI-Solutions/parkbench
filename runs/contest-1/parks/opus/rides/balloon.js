// The Lost Balloon: a hundred metres up on a child's balloon, until the string slips.
export default function (kit) {
  const run = 84, top = 95, low = 2.4, parts = [], seats = [], P = (id, on, shape, size, at, material, color, more) => parts.push({ id, on, shape, size, at, material, color, ...more }), H = 102;
  kit.around(3, (i, a) => { const x = 1.7 * Math.cos(a), z = 1.7 * Math.sin(a); P('post' + i, null, 'beam', [0, H, 0, .42], [x, 0, z], 'steel', '#f4ead5', { wall: .025 }); return [] });
  for (let k = 0; k < 34; k++) for (let i = 0; i < 3; i++) { const a = (i + (k % 2)) / 3 * 2 * kit.PI, b = (i + (k % 2 ? 0 : 1)) / 3 * 2 * kit.PI; P(`lace${k}-${i}`, null, 'beam', [1.7 * (Math.cos(b) - Math.cos(a)), 3, 1.7 * (Math.sin(b) - Math.sin(a)), .11], [1.7 * Math.cos(a), k * 3, 1.7 * Math.sin(a)], 'steel', k % 4 < 2 ? '#e4572e' : '#f4ead5') }
  P('foot', null, 'cylinder', [7.6, 8, .7], [0, .35, 0], 'concrete', '#d9c9a8'); P('fence', null, 'ring', [7.8, .12], [0, 1.2, 0], 'steel', '#1d4e5a', { rot: [kit.PI / 2, 0, 0] });
  P('neck', null, 'cone', [1.6, 2.6], [0, H + 1.3, 0], 'fiberglass', '#c73e1d'); P('balloon', null, 'sphere', [7.5], [0, H + 9.5, 0], 'fiberglass', '#e4572e'); P('shine', null, 'sphere', [1.7], [3.6, H + 13.6, 4.2], 'light', '#ffd9cc');
  P('car', null, 'ring', [4.1, .45], [0, low, 0], 'steel', '#1d4e5a', { rot: [kit.PI / 2, 0, 0], wall: .02 }); P('collar', null, 'cylinder', [2.9, 2.9, 2.6], [0, low + .6, 0], 'steel', '#f2a93b', { wall: .015 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * kit.PI, id = 'bench' + i; P(id, 'collar', 'box', [1.2, .35, 1.75], [4.9 * Math.cos(a), -.6, 4.9 * Math.sin(a)], 'fiberglass', i % 2 ? '#e4572e' : '#f2a93b', { rot: [0, -a, 0] }); P(id + 'back', id, 'box', [.25, 1.5, 1.7], [-.5, .8, 0], 'fiberglass', '#1d4e5a'); seats.push({ part: id, at: [0, .5, 0], n: 3 }) }
  for (let i = 0; i < 12; i++) P('lamp' + i, null, 'sphere', [.35], [2.6 * Math.cos(i * 2.1), 8 + i * 8, 2.6 * Math.sin(i * 2.1)], 'light', '#ffe9a8');
  // up to 66 m, a slip of 16 m to frighten everybody, up to the top, a pause, and then it is gone
  const y = t => {
    const go = (a, b, t0, t1) => a + (b - a) * kit.ease((t - t0) / (t1 - t0));
    if (t < 20) return go(0, 64, 2, 20); if (t < 22) return 64; const d = t - 22; if (d < 1.6) return 64 - 9.2 * d * d / 2; if (d < 2.4) { const e = d - 1.6; return 64 - 11.78 - 14.72 * e + 18.4 * e * e / 2 } const s = 64 - 11.78 - 11.776 + 5.888;
    if (t < 25.4) return s; if (t < 45) return go(s, top - low, 25.4, 45); if (t < 50) return top - low; const f = t - 50, F = 3.6, v = 9.6 * F, A = 26, B = (v - 2) / A, h1 = top - low - 9.6 * F * F / 2; if (f < F) return top - low - 9.6 * f * f / 2; if (f < F + B) { const e = f - F; return h1 - v * e + A * e * e / 2 }
    const h2 = h1 - v * B + A * B * B / 2, e = f - F - B, C = h2; const T = 2 * C / 2; return e < T ? C - 2 * e + 2 * e * e / 2 / T : 0 };
  const motion = { car: t => ({ y: y(t) }), collar: t => ({ y: y(t) }) };
  return { kind: 'machine', type: 'tower', name: 'The Lost Balloon', blurb: 'Somebody let go of it at a fair in 1962. Hold on to the string: it slips once at sixty metres, and then for good at ninety-five.', cycle: { run, load: 44 }, parts, motion, seats };
}
