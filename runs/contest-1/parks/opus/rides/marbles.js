// Lost Marbles: a family coaster that rolls downhill like a marble run.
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
  const t = draw(kit, 421, 2.5, 344, 180);
  t.as('station', 2, t => t.straight(20)).straight(2)
   .as('lift', 4, t => t.go(21, 28, 10, 9)).turn(-90, 8).turn(-90, 8)
   .go(5, 32, 10, 16).go(12, 27, 16, 11).turn(90, 9).turn(90, 9)
   .go(4, 27, 12, 15).go(10.5, 25, 15, 12).go(4.5, 24, 12, 14).go(8, 20, 14, 12).as('brake', 8, t => t.straight(6)).helix(1.5, 10.5, -4.6).turn(-40, 14).turn(40, 14)
   .as('brake', 6, t => t.straight(10)).go(2.5, 10, 14, 14).till('x', 392).as('brake', 3, t => t.till('x', 418)).as('brake', 2.5, t => t.turn(-90, 4).turn(-90, 4)).close();
  const track = t.done(), s = shelf(track.points), { P, on, H } = s;
  const C = ['#4dabf7', '#e4572e', '#7fb7a4', '#b04a6b', '#f2a93b', '#1d4e5a'];
  [[346, 298, 5], [359, 296, 3.4], [368, 300, 4.4], [381, 297, 5.4], [394, 300, 3.2], [404, 297, 4.6], [416, 299, 3.6], [426, 296, 2.4]].forEach(([x, z, r], i) => { const g = P('sphere', [r], [x, r, z], C[i % 6], i % 3 ? 'fiberglass' : 'glass'); on(g, 'ring', [r * 1.005, r * .07], [0, 0, 0], '#ffffff', 'fiberglass', { rot: [i, i * .7, 0] }); on(g, 'ring', [r * 1.005, r * .07], [0, 0, 0], C[(i + 2) % 6], 'fiberglass', { rot: [i + .8, i * .7 + .5, 0] }) });
  // the sofa they rolled under
  P('box', [17, 3.4, 7], [362, 2.9, 330], '#b04a6b', 'fabric'); P('box', [17, 6, 2.2], [362, 6.4, 334], '#b04a6b', 'fabric'); for (const k of [-1, 1]) P('box', [2.4, 5.4, 8], [362 + k * 9.4, 3.6, 330], '#8f3553', 'fabric'); for (const k of [-1, 1]) P('box', [7.6, 1.3, 5.6], [362 + k * 4, 5, 329.6], '#c96a8a', 'fabric');
  for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * Math.PI, p = [318 + 5 * Math.cos(a), 1.2 + (i % 4) * .9, 293 + 5 * Math.sin(a)]; P('sphere', [.75], p, C[i % 6], i % 2 ? 'light' : 'fiberglass') }
  return { kind: 'track', type: 'family', name: 'Lost Marbles', blurb: 'Every marble ever lost under a sofa, and the run that lets them out again. For everyone from one metre twenty-two, and for those who have lost a few themselves.',
    ...track, train: { cars: 12, rows: 1, seats: 2, length: 1.6, count: 3 }, colors: { rail: '#7fb7a4', support: '#f4ead5', car: '#e4572e', trim: '#f2a93b' }, props: s.props };
}
