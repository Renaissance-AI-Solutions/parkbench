// Lost in the Woods: a wooden out-and-back through the pines at the far end of the lot.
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
  const t = draw(kit, 286, 3, 54, 180);
  t.as('station', 2.5, t => t.straight(20)).straight(4)
   .as('lift', 5, t => t.go(38, 30, 14, 11))
   .go(4, 53, 13, 27).go(19, 38, 28, 18).till('x', 112).turn(-90, 9).turn(-90, 9)
   .go(4, 42, 14, 25).go(20, 38, 26, 13).go(4, 40, 13, 24).go(17, 36, 24, 12).go(4, 38, 12, 22).go(14, 32, 22, 11).go(4, 34, 11, 20).go(11, 28, 20, 10).go(4.5, 28, 10, 18).go(9.5, 24, 18, 12).till('x', 424).turn(-90, 9).turn(-90, 9)
   .go(4, 24, 11, 18).go(7.5, 20, 18, 9).go(4, 20, 9, 16)
   .as('brake', 7, t => t.straight(14)).go(3, 6, 16, 16).till('x', 320).as('brake', 3, t => t.till('x', 300)).close();
  const track = t.done(), s = shelf(track.points), { P, on, H } = s;
  // signposts that disagree, a compass that does not help, and a trail of crumbs
  for (const [x, h] of [[110, 13], [196, 10], [300, 12], [392, 11]]) { const p = P('cylinder', [.45, .6, h], [x, h / 2, 37], '#8a5a3b', 'timber'); for (let i = 0; i < 5; i++) { const b = on(p, 'box', [6, 1.1, .3], [(i % 2 ? 1.4 : -1.4), h / 2 - .8 - i * 1.5, 0], ['#e4572e', '#f2a93b', '#f4ead5', '#7fb7a4', '#b04a6b'][(i + x) % 5], 'timber', { rot: [0, i * 1.9 + x, (i % 3 - 1) * .12] }); on(b, 'cone', [.9, 1.4], [i % 2 ? 3.5 : -3.5, 0, 0], '#e4572e', 'timber', { rot: [0, 0, i % 2 ? -H : H] }) } }
  P('cylinder', [5, 5, 1.2], [155, 7, 37], '#b8862b', 'fiberglass', { rot: [H * .8, 0, 0] }); P('cylinder', [4.4, 4.4, .3], [155, 7.3, 37.8], '#fbf7ee', 'fiberglass', { rot: [H * .8, 0, 0] }); P('beam', [2.6, 3, 1, .35], [155, 7.4, 38.2], '#e4572e', 'fiberglass'); P('beam', [-2.6, -3, -.4, .35], [155, 7.4, 38.4], '#1d4e5a', 'fiberglass');
  for (let i = 0; i < 26; i++) if (Math.abs(130 + i * 11 - 346) > 8) P('sphere', [.5], [130 + i * 11, .5, 37 + 5 * Math.sin(i * 1.3)], '#f0d9b5');
  return { kind: 'track', type: 'wood', name: 'Lost in the Woods', blurb: 'Eleven hundred cubic metres of timber, seven hills and four signposts, none of which agree. Follow the crumbs; the last party is still in there.',
    ...track, train: { cars: 6, rows: 2, seats: 2, length: 2.2, count: 3 }, colors: { rail: '#6b4226', support: '#c9a27a', car: '#2f6f4f', trim: '#f2a93b' }, props: s.props };
}
