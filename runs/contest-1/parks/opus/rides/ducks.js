// The Lost Ducks: bathtub boats on a double drop, out over the lake and home again.
// Drawing helpers: lot metres in, ride metres out (the ride's origin is lot point [250, 180]).
const D = Math.PI / 180, bow = q => q - Math.sin(2 * Math.PI * q) / (2 * Math.PI);
const rise = (a, b, R) => { let h = 0; const l = Math.max(2, Math.abs(b - a) * D * R * 2); for (let i = 0; i < 100; i++) h += Math.sin((a + (b - a) * bow((i + .5) / 100)) * D) * l / 100; return h };   // height won in a bend from slope a to slope b
const reach = (deg, R) => { let h = 0; const l = Math.max(2, deg * D * R * 2); for (let i = 0; i < 100; i++) h += Math.cos(deg * D * bow((i + .5) / 100)) * l / 100; return h };                              // how far a level turn runs on in its old direction
const lot = (x, y, z) => [x - 250, y, z - 180];
const draw = (kit, x, y, z, heading) => {
  const t = kit.pen({ at: lot(x, y, z), heading });
  t.pos = () => { const w = t.where().at; return [w[0] + 250, w[1], w[2] + 180] };
  t.go = (y, deg, R1, R2) => { const h = y - t.pos()[1], a = Math.abs(deg) * Math.sign(h); let k = 1; while (Math.abs(rise(0, a, R1 * k) + rise(a, 0, R2 * k)) > Math.abs(h) && k > .1) k *= .97; const s = (h - rise(0, a, R1 * k) - rise(a, 0, R2 * k)) / Math.sin(a * D); t.slope(a, R1 * k); if (s > .3) t.straight(s); return t.slope(0, R2 * k) };   // to height y: radius R1 where it leaves the level, R2 where it finds it again
  t.till = (axis, v) => { const p = t.pos(), w = t.where().heading * D, d = axis == 'x' ? Math.cos(w) : -Math.sin(w), s = (v - p[axis == 'x' ? 0 : 2]) / d; if (s > .3) t.straight(s); return t };                                   // straight on until x or z is v
  return t };
// The shelves of the Lost Property Office: props in lot metres. `free(p, r)` tells whether a ball of radius r at p stays clear of the track.
const shelf = points => {
  // a piece on another piece is worked out here, so that every prop stands on its own feet
  const { sin, cos, asin, atan2 } = Math, turned = ([a, b, c]) => [[cos(b) * cos(c), -cos(b) * sin(c), sin(b)], [cos(a) * sin(c) + sin(a) * sin(b) * cos(c), cos(a) * cos(c) - sin(a) * sin(b) * sin(c), -sin(a) * cos(b)], [sin(a) * sin(c) - cos(a) * sin(b) * cos(c), sin(a) * cos(c) + cos(a) * sin(b) * sin(c), cos(a) * cos(b)]];
  const props = [], P = (shape, size, at, color, material = 'fiberglass', { on = null, rot = [0, 0, 0], ...more } = {}) => {
    let M = turned(rot), q = on ? at : lot(...at);
    if (on) { const m = on.M; q = m.map((r, i) => r[0] * at[0] + r[1] * at[1] + r[2] * at[2] + on.q[i]); M = m.map(r => [0, 1, 2].map(j => r[0] * M[0][j] + r[1] * M[1][j] + r[2] * M[2][j])) }
    if (shape == 'beam') { const [x, y, z, w] = size; size = [...M.map(r => r[0] * x + r[1] * y + r[2] * z), w]; rot = [0, 0, 0] } else rot = [atan2(-M[1][2], M[2][2]), asin(Math.max(-1, Math.min(1, M[0][2]))), atan2(-M[0][1], M[0][0])];
    props.push({ id: 'prop' + props.length, on: null, shape, size, at: q, rot, material, color, ...more }); return { q, M } };
  const free = ([x, y, z], r) => points.every(p => Math.hypot(p[0] + 250 - x, p[1] - y, p[2] + 180 - z) > r);
  const on = (id, shape, size, at, color, material, more) => P(shape, size, at, color, material, { ...more, on: id }), H = Math.PI / 2;
  return { props, P, on, free, H,
    suitcase(x, y, z, s, turn, color) { const b = P('box', [1.9 * s, 1.25 * s, .6 * s], [x, y + .62 * s, z], color, 'fiberglass', { rot: [0, turn, 0] }); on(b, 'box', [.16 * s, 1.3 * s, .66 * s], [-.5 * s, 0, 0], '#b8862b'); on(b, 'box', [.16 * s, 1.3 * s, .66 * s], [.5 * s, 0, 0], '#b8862b'); return b },
    duck(x, y, z, r, turn, color = '#ffd43b') { const b = P('sphere', [r], [x, y + r * .72, z], color, 'fiberglass', { rot: [0, turn, 0] }); on(b, 'cone', [r * .55, r * 1.1], [-r * .95, r * .45, 0], color, 'fiberglass', { rot: [0, 0, .9] }); const h = on(b, 'sphere', [r * .6], [r * .5, r * 1.25, 0], color); on(h, 'cone', [r * .3, r * .6], [r * .72, -r * .08, 0], '#e4572e', 'fiberglass', { rot: [0, 0, -H] }); for (const k of [-1, 1]) on(h, 'sphere', [r * .1], [r * .45, r * .2, k * r * .33], '#212529'); return b },
    pencil(x, y, z, h, r, color) { P('cylinder', [r, r, h * .8], [x, y + h * .4, z], color, 'timber'); P('cone', [r, h * .17], [x, y + h * .885, z], '#f0d9b5', 'timber'); P('cone', [r * .35, h * .06], [x, y + h * .95, z], '#212529') },
    book(x, y, z, w, h, d, turn, color) { const b = P('box', [w, h, d], [x, y + h / 2, z], color, 'fiberglass', { rot: [0, turn, 0] }); on(b, 'box', [w * .97, h * .7, d * .97], [w * .03, 0, d * .03], '#f4ead5'); return b },
    bulb(x, y, z, r) { const b = P('sphere', [r], [x, y, z], '#ffe9a8', 'glass'); on(b, 'sphere', [r * .45], [0, 0, 0], '#ffc93c', 'light'); on(b, 'cylinder', [r * .55, r * .42, r * .9], [0, -r * 1.25, 0], '#b8862b'); return b } } };
export default function (kit) {
  const t = draw(kit, 48, 1.4, 224, 0);
  t.as('station', 1.5, t => t.straight(14)).straight(6).turn(90, 5)
   .as('lift', 3, t => t.go(14, 32, 8, 8)).till('z', 160).turn(-90, 5).go(3.4, 40, 9, 16).till('x', 136)
   .turn(90, 11).turn(90, 11).till('x', 80)
   .as('lift', 3.5, t => t.go(28, 38, 9, 9)).till('x', 30).turn(90, 7).go(1.4, 48, 9, 28).as('brake', 7, t => t.straight(10)).till('z', 192).as('brake', 3, t => t.till('z', 200).turn(90, 12).till('x', 43)).close();
  const track = t.done(), s = shelf(track.points), { P, on, H } = s;
  s.duck(178, 0, 126, 6.4, 2.6); [[163, 118, 2], [160, 108, 1.7], [142, 124, 1.5], [146, 131, 2.1], [128, 120, 1.8], [118, 133, 1.4], [172, 146, 1.6], [189, 143, 1.9]].forEach(([x, z, r], i) => s.duck(x, 0, z, r, 2.6 + (i % 3 - 1) * .5));
  P('beam', [0, 25.6, 0, .8], [48, 0, 126], '#b9c4c9', 'steel'); P('cylinder', [2.6, 1, 1.4], [48, 24.9, 126], '#b9c4c9', 'steel'); s.duck(48, 25.5, 126, 2.6, .4);
  // the bathroom they left: a tap over the second drop, a plug on its chain, soap, a flock on the bank
  P('beam', [0, 24, 0, 1.1], [34, 0, 176], '#b9c4c9', 'steel'); P('beam', [-13, 0, 0, 1.1], [34, 24, 176], '#b9c4c9', 'steel'); P('beam', [0, -3.6, 0, 1.2], [21, 24, 176], '#b9c4c9', 'steel'); P('sphere', [1.5], [34, 24, 176], '#e4572e');
  P('cylinder', [4.4, 5, 2], [56, 1, 168], '#e4572e'); P('ring', [1.1, .3], [56, 3, 168], '#b8862b', 'steel'); P('box', [9, 3, 6], [58, 1.6, 140], '#f3b7c6', 'fiberglass', { rot: [0, .4, 0] }); [[56, 141, 1.5], [61, 137, 1.1], [52, 136, 1.9]].forEach(([x, z, r]) => P('sphere', [r], [x, 3.4 + r, z], '#ffffff', 'glass'));
  for (let i = 0; i < 10; i++) { const x = 40 + (i * 23) % 64, z = 150 + (i * 31) % 62; if (s.free([x, 2, z], 5)) s.duck(x, 0, z, 1.1 + i % 3 * .3, i) }
  return { kind: 'track', type: 'water', name: 'The Lost Ducks', blurb: 'In 1992 a container of bath ducks fell off a ship. They have been adrift ever since. Climb into a tub, drop off twice and help them home.',
    ...track, train: { cars: 1, rows: 4, seats: 2, length: 4.6, count: 20 }, colors: { rail: '#5fc3d9', support: '#f4ead5', car: '#fdfdfb', trim: '#f2a93b' }, props: s.props };
}
