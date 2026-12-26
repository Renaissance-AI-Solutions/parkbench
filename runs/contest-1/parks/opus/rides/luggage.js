// Lost Luggage: a dark ride through the back rooms of the Lost Property Office.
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
  const t = draw(kit, 322, .8, 242, 180);
  t.as('station', 1.2, t => t.straight(14)).till('x', 283).turn(-90, 3).straight(3).as('lift', 1.6, t => t.go(7, 28, 5, 5)).till('z', 212.5).turn(-90, 3).till('x', 296)
   .go(.8, 32, 7, 10).as('brake', 3, t => t.till('x', 326)).turn(-90, 3).turn(-90, 2.6).till('x', 291).turn(90, 2.6).turn(90, 2.6).till('x', 326).turn(-90, 3).till('z', 236.5).turn(-90, 3).close();
  const track = t.done(), s = shelf(track.points), { P, on, H } = s;
  const C = ['#e4572e', '#8a5a3b', '#7fb7a4', '#b04a6b', '#5d8aa8', '#f2a93b', '#6b4226'];
  // the hall is a suitcase itself: straps, corners, a handle and the stickers of a long journey
  for (const x of [286, 323]) { P('box', [2.4, .6, 42], [x, 12.4, 224.5], '#b8862b'); for (const z of [244.5, 204.5]) P('box', [2.4, 12.7, 2], [x, 6.35, z], '#b8862b'); P('box', [3.6, 2.8, 2.4], [x, 7, 244.9], '#f4ead5') }
  for (const x of [298, 311]) P('beam', [0, 0, 5, .7], [x, 7.4, 243.4], '#8a5a3b'); P('beam', [13, 0, 0, .9], [298, 7.4, 248.4], '#8a5a3b');
  P('box', [6, 3.6, 1.6], [293.5, 3.4, 244.4], '#e4572e', 'fiberglass', { rot: [0, 0, .14] }); P('cylinder', [2.1, 2.1, 1.6], [304.5, 3.4, 244.4], '#7fb7a4', 'fiberglass', { rot: [H, 0, 0] }); P('box', [5.4, 3.2, 1.6], [315.5, 3.2, 244.4], '#f4ead5', 'fiberglass', { rot: [0, 0, -.1] });
  P('box', [8, 4.4, .4], [312, 12.4, 214], '#b04a6b', 'fiberglass', { rot: [H, 0, .2] }); P('cylinder', [3, 3, .4], [313, 12.4, 234], '#f2a93b');
  // the teddy bear nobody came back for, in an open trunk on the roof
  const trunk = P('box', [15, 5, 9], [300, 14.6, 226], '#8a5a3b'); on(trunk, 'box', [15, 9, 1], [0, 6.4, -4.6], '#6b4226', 'fiberglass', { rot: [-.25, 0, 0] }); for (const k of [-1, 1]) on(trunk, 'box', [1, 5.2, 9.2], [5 * k, 0, 0], '#b8862b');
  const bear = P('sphere', [3.9], [300, 18.4, 226.6], '#c08552'); const head = on(bear, 'sphere', [2.8], [0, 5.4, .3], '#c08552'); for (const k of [-1, 1]) { on(head, 'sphere', [1], [2 * k, 2.2, 0], '#a06a3f'); on(bear, 'sphere', [1.5], [3.9 * k, .8, 1.4], '#c08552'); on(bear, 'sphere', [1.4], [2.3 * k, -.6, 3.9], '#c08552') } on(head, 'sphere', [1.15], [0, -.6, 2.3], '#f0d9b5'); on(head, 'sphere', [.42], [0, -.2, 3.4], '#212529'); on(head, 'sphere', [.36], [-1, .7, 2.55], '#212529'); on(head, 'box', [.9, .18, .2], [1, .7, 2.6], '#212529'); on(bear, 'box', [2.6, 1.7, .2], [0, 1.4, 3.95], '#f4ead5');
  // shelves full of suitcases wherever the carts leave room
  let n = 0; for (let x = 280; x < 331; x += 2.7) for (let z = 209.5; z < 241; z += 2.7) { const i = Math.round(x * 3 + z * 7); if (n < 58 && s.free([x, 1.5, z], 2.9) && i % 5) { const top = i % 3; for (let k = 0; k <= top && k * 1.2 < 3; k++) if (s.free([x, 1 + k * 1.1, z], 2.9) && n < 58) { s.suitcase(x, k * 1.1, z, .85, i + k * .4, C[(i + k) % 7]); n++ } } }
  // scenes: lamps, a carousel, a wardrobe with someone in it
  for (let i = 0; i < 40; i++) { const p = [280 + (i * 13.3) % 50, 9 + i % 3 * .6, 210 + (i * 7.7) % 30]; if (s.free(p, 2.6)) P('sphere', [.35], p, i % 3 ? '#ffe9a8' : '#ff8a5c', 'light') }
  return { kind: 'track', type: 'dark', name: 'Lost Luggage', blurb: 'Your suitcase went to Lima, you did not. Ride a baggage cart through the back rooms, past forty thousand unclaimed cases, one of which is snoring.',
    ...track, train: { cars: 1, rows: 2, seats: 3, length: 2.6, count: 20 }, colors: { rail: '#b8862b', support: '#1d4e5a', car: '#e4572e', trim: '#f2a93b' }, building: { color: '#1d4e5a', height: 12 }, props: s.props };
}
