// Lost Temper: a launched coaster that boils over twice.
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
  const t = draw(kit, 192, 3, 340, 180);
  t.as('station', 2.5, t => t.straight(18)).straight(3)
   .as('launch', 32, t => t.straight(56))
   .go(44, 70, 32, 16).turn(-90, 11).turn(-90, 11).go(9, 70, 14, 30)
   .loop(11.5, -7).go(17, 28, 30, 32).till('x', 150).turn(90, 14).till('z', 266).turn(90, 14).go(4, 30, 24, 28)
   .as('launch', 29, t => t.straight(28))
   .go(24, 45, 38, 32).turn(90, 14).turn(90, 14).go(5, 42, 20, 28)
   .straight(3).corkscrew(5, 50).go(10, 20, 24, 18)
   .as('brake', 9, t => t.straight(18)).go(4, 18, 14, 14).till('x', 194).turn(-90, 12).till('z', 316)
   .as('brake', 4, t => t.turn(-90, 10)).close();
  const track = t.done(), s = shelf(track.points), { P, on, H } = s;
  // the kettle, on full boil
  const k = P('sphere', [8.6], [88, 11.5, 267], '#e4572e'); on(k, 'cylinder', [4.6, 5.6, 1.4], [0, 7.6, 0], '#c1121f'); on(k, 'sphere', [1.2], [0, 9.2, 0], '#212529'); on(k, 'beam', [6.4, 6.6, 0, 1.3], [6.6, .5, 0], '#c1121f'); on(k, 'ring', [7.2, .55], [0, 6.4, 0], '#212529', 'steel');
  P('cylinder', [7, 7.6, 1.2], [88, .8, 267], '#212529', 'steel', { wall: .01 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI; P('cone', [1, 3.2], [88 + 6 * Math.cos(a), 2.9, 267 + 6 * Math.sin(a)], i % 2 ? '#ffb703' : '#4dabf7', 'light') }
  for (const [x, y, r] of [[103, 21, 1.7], [106, 25, 2.4], [104, 30.5, 3], [108, 36.5, 3.7]]) P('sphere', [r], [x, y, 267], '#ffffff', 'fabric');
  // the thermometer, past its last mark
  P('box', [5, 34, 1], [126, 18, 267], '#fbf7ee'); P('cylinder', [.8, .8, 29], [126, 20, 268], '#ff3b30', 'light'); P('sphere', [2.6], [126, 4.4, 268], '#ff3b30', 'light'); for (let i = 0; i < 9; i++) P('box', [i % 2 ? 1 : 1.7, .3, .3], [127.7, 9 + i * 3, 267.6], '#212529');
  return { kind: 'track', type: 'launch', name: 'Lost Temper', blurb: 'Reported missing in traffic. A kettle on full boil, a thermometer without a top, two launches, two inversions. Please count to ten first.',
    ...track, train: { cars: 5, rows: 2, seats: 4, length: 2.4, count: 2 }, colors: { rail: '#c1121f', support: '#fbe3c0', car: '#ffb703', trim: '#212529' }, props: s.props };
}
