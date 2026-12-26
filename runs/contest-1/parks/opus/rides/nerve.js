// Lost Nerve: the headliner, a giga coaster along the east and north edges of the lot.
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
  const t = draw(kit, 487, 3, 343, 90);
  t.as('station', 2.5, t => t.straight(20))
   .as('lift', 8, t => t.go(88, 60, 13, 12))
   .go(5, 82, 12, 47).straight(10)
   .go(52, 52, 42, 33).turn(90, 18).go(4, 50, 26, 42)
   .go(44, 45, 42, 36).go(5, 45, 36, 40)
   .go(38, 45, 40, 26).turn(90, 14).turn(90, 14).go(4.5, 45, 26, 38)
   .go(27, 40, 36, 27).go(5, 40, 27, 34)
   .go(19, 32, 32, 30).go(5, 32, 30, 30)
   .go(12.5, 22, 30, 34).till('x', 430).turn(-90, 16)
   .as('brake', 13, t => t.straight(20)).go(5, 30, 18, 20).go(13, 25, 22, 14)
   .as('brake', 6, t => t.straight(26)).go(5, 20, 14, 14).till('z', 296)
   .as('brake', 2.5, t => t.till('z', 338).turn(90, 5.6).turn(90, 5.6)).close();
  const track = t.done(), s = shelf(track.points), { P, on, H } = s;
  // the claim tag on its string at the top of the lift
  const tag = P('box', [10, 17, .5], [477.6, 60, 262], '#f2a93b'); on(tag, 'box', [7, 1, .7], [0, 1, 0], '#1d4e5a'); on(tag, 'box', [7, 1, .7], [0, -2, 0], '#1d4e5a'); on(tag, 'box', [4.5, 1, .7], [-1.2, -5, 0], '#e4572e');
  on(tag, 'ring', [1.2, .3], [0, 6.4, 0], '#b8862b', 'steel', {}); on(tag, 'beam', [6, 13, 0, .15], [0, 7.6, 0], '#f4ead5', 'steel');
  // somebody's teeth, under the first drop
  for (const [y, tilt, k] of [[1.2, 0, 1], [6.6, -.32, -1]]) { const gum = P('cylinder', [6.4, 6.8, 2], [473, y, 214], '#e58fa0', 'fiberglass', { rot: [0, 0, tilt] }); for (let i = 0; i < 11; i++) { const a = H + (i + .5) / 11 * Math.PI; on(gum, 'box', [1.3, 1.9, 1.5], [5.7 * Math.cos(a), k * 1.7, 5.7 * Math.sin(a)], '#ffffff', 'fiberglass', { rot: [0, -a, 0] }) } }
  // spectacles and a front door key between the two northern straights
  for (const x of [226, 246]) { P('ring', [6.4, .5], [x, 7.4, 39], '#1d4e5a', 'steel'); P('cylinder', [6, 6, .12], [x, 7.4, 39], '#bfe3ea', 'glass', { rot: [H, 0, 0] }) } P('beam', [7.2, 0, 0, .45], [232.4, 9, 39], '#1d4e5a', 'steel'); P('beam', [0, 2, -11, .45], [219.6, 8.4, 39], '#1d4e5a', 'steel'); P('beam', [0, 2, -11, .45], [252.4, 8.4, 39], '#1d4e5a', 'steel');
  P('beam', [0, 20, 0, .9], [345, 1, 39], '#b8862b', 'steel'); P('ring', [4.4, .9], [345, 25, 39], '#b8862b', 'steel'); P('box', [5, 1.6, 1.2], [347.6, 3, 39], '#b8862b', 'steel'); P('box', [3.6, 1.6, 1.2], [347, 6.4, 39], '#b8862b', 'steel');
  return { kind: 'track', type: 'steel', name: 'Lost Nerve', blurb: 'Handed in by a steeplejack, never collected. Eighty-eight metres up, a claim tag the size of a house, and eighty-five metres straight back down.',
    ...track, train: { cars: 6, rows: 2, seats: 4, length: 2.4, count: 3 }, colors: { rail: '#e4572e', support: '#f4ead5', car: '#1d4e5a', trim: '#f2a93b' }, props: s.props };
}
