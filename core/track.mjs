// Track rides: from a centre line to speed, forces, supports. The ride's author supplies only the shape, sections and trains.
import { G, add, sub, mul, dot, cross, len, unit, rot, clamp } from './util.mjs';
export const TRACK = {           // drag: speed lost to air per metre · mu: rolling resistance
  steel: { mu: .012, drag: .00021 }, launch: { mu: .012, drag: .00021 }, hybrid: { mu: .013, drag: .00024 }, wood: { mu: .020, drag: .00030 },
  family: { mu: .016, drag: .00030 }, water: { mu: .045, drag: .0011 }, dark: { mu: .02, drag: .0004 }, transport: { mu: .02, drag: .0004 } };
export const LIMIT = { gPos: 5.5, gPosLong: 4.8, gNeg: -1.8, gLat: 1.7, exit: 5.5 };
const SLOW = ['water', 'dark', 'transport'];

/** Even samples (about 1 m apart) of the closed centripetal curve through the points. */
export function resample(P) {
  const n = P.length, d = (a, b) => Math.max(1e-4, Math.sqrt(len(sub(a, b)))), fine = [];
  for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n], t0 = 0, t1 = d(a, b), t2 = t1 + d(b, c), t3 = t2 + d(c, e), m = Math.max(2, Math.ceil(len(sub(b, c)) * 4));
    for (let k = 0; k < m; k++) { const t = t1 + (t2 - t1) * k / m, L = (p, q, s, u) => add(mul(p, (u - t) / (u - s)), mul(q, (t - s) / (u - s))), A = L(a, b, t0, t1), B = L(b, c, t1, t2), C = L(c, e, t2, t3), D = add(mul(A, (t2 - t) / (t2 - t0)), mul(B, (t - t0) / (t2 - t0))), E = add(mul(B, (t3 - t) / (t3 - t1)), mul(C, (t - t1) / (t3 - t1))); fine.push(add(mul(D, (t2 - t) / (t2 - t1)), mul(E, (t - t1) / (t2 - t1)))) } }
  const S = [0]; for (let i = 0; i < fine.length; i++) S.push(S[i] + len(sub(fine[(i + 1) % fine.length], fine[i])));
  const L = S.at(-1), N = Math.max(12, Math.round(L)), ds = L / N, out = []; let j = 0;
  for (let i = 0; i < N; i++) { const s = i * ds; while (S[j + 1] < s) j++; const u = (s - S[j]) / (S[j + 1] - S[j] || 1); out.push(add(mul(fine[j], 1 - u), mul(fine[(j + 1) % fine.length], u))) }
  return { p: out, ds, length: L, n: N };
}
const smooth = (A, w, k = 1) => { const n = A.length; for (; k > 0; k--) A = A.map((_, i) => { let s = Array.isArray(A[0]) ? [0, 0, 0] : 0; for (let j = -w; j <= w; j++) { const q = A[(i + j + n * 9) % n]; s = Array.isArray(q) ? add(s, q) : s + q } return Array.isArray(s) ? mul(s, 1 / (2 * w + 1)) : s / (2 * w + 1) }); return A };

export function solveTrack(R) {
  const bad = [], T = TRACK[R.type], { p: raw, ds, length, n } = resample(R.points), p = smooth(raw, 1, 2), at = i => p[(i % n + n) % n], tr = R.train, slow = SLOW.includes(R.type), trainL = tr.cars * tr.length;
  const tan = p.map((_, i) => unit(sub(at(i + 1), at(i - 1)))), kap = smooth(p.map((_, i) => mul(add(sub(at(i + 1), at(i)), sub(at(i - 1), at(i))), 1 / ds / ds)), slow ? 2 : 1, 2);
  const secAt = new Array(n).fill(null); for (const s of R.sections) { const a = Math.round(s.from * n), b = Math.round(s.to * n); for (let i = a; i <= (b < a ? b + n : b); i++) secAt[i % n] = s }
  const st = R.sections.filter(s => s.do == 'station'); if (st.length != 1) { bad.push(`a track needs exactly one 'station' section, this one has ${st.length}`); if (!st.length) return { bad } }
  const start = Math.round(st[0].from * n) % n, half = Math.max(1, Math.round(trainL / 2 / ds)), v = new Array(n).fill(0); let u = clamp(st[0].speed || 2, .5, 4), stalled = null;
  const slope = i => (at(i + half)[1] - at(i - half)[1]) / (2 * half * ds);            // the whole train climbs or falls, not one point
  for (let k = 0; k < n; k++) { const i = (start + k) % n, s = secAt[i], y = slope(i), curve = Math.hypot(u * u * len(kap[i]), G); v[i] = u; let e = u * u - 2 * ds * (G * y + T.mu * curve + T.drag * u * u); const w = s ? clamp(+s.speed || 0, .3, 75) : 0;
    if (s?.do == 'station') e = Math.max(e > w * w ? Math.max(w * w, e - 2 * ds * 2.5) : w * w, .25);
    else if (s?.do == 'lift' || s?.do == 'chain') { const c = Math.min(w, s.do == 'lift' ? 9 : 6); e = Math.max(e, c * c); }
    else if (s?.do == 'launch') e = Math.max(e, Math.min(w * w, u * u + 2 * ds * 13));
    else if (s?.do == 'brake') e = Math.max(Math.min(e, Math.max(w * w, u * u - 2 * ds * 7)), w * w * .25);
    else if (slow) e = Math.max(e, 1.2 ** 2);                                          // water and small motors keep slow rides going
    if (!s && !slow && Math.abs(y) < .09 && e < 9) e = Math.max(e, Math.min(9, u * u + 2 * ds * .8));      // drive tyres push slow trains along level track, 3 m/s at most
    if (e < .8 ** 2) { stalled ??= { m: Math.round(k * ds), at: p[i].map(x => Math.round(x)) }; e = .8 ** 2 } u = Math.sqrt(e) }
  if (stalled) bad.push(`the train stops by itself after ${stalled.m} m, near ${JSON.stringify(stalled.at)}: too high or too slow there (friction and air eat height)`);
  if (u > LIMIT.exit) bad.push(`the train comes back into the station at ${u.toFixed(1)} m/s; it needs a longer 'brake' section before it (limit ${LIMIT.exit})`);
  // Banking: the seat turns towards the force, as far as the track can twist. Riders keep their heads up over hills.
  const want = p.map((_, i) => { const f = add(mul(kap[i], v[i] ** 2), [0, G, 0]); return sub(f, mul(tan[i], dot(f, tan[i]))) }), wantS = smooth(want, 3, 1); let up = new Array(n), q = unit(sub([0, 1, 0], mul(tan[start], tan[start][1])));
  for (let k = 0; k < 2 * n; k++) { const i = (start + k) % n; q = unit(sub(q, mul(tan[i], dot(q, tan[i])))); let w = wantS[i], l = len(w); if (dot(w, q) < 0) w = mul(w, -1); if (l > .05) { const a = Math.atan2(dot(cross(q, unit(w)), tan[i]), dot(q, unit(w))); q = rot(q, tan[i], clamp(a, -1, 1) * Math.min(1, l / G) * .35) } up[i] = q }
  up = smooth(up, 2, 2).map((a, i) => { let r = unit(sub(a, mul(tan[i], dot(a, tan[i])))); if (R.roll?.length) { const x = i / n * R.roll.length, j = Math.floor(x), f = x - j; r = rot(r, tan[i], ((+R.roll[j] || 0) * (1 - f) + (+R.roll[(j + 1) % R.roll.length] || 0) * f) * Math.PI / 180) } return r });
  // What riders feel, in g, averaged over about a fifth of a second.
  let z = [], x = []; for (let i = 0; i < n; i++) { const f = add(mul(kap[i], v[i] ** 2), [0, G, 0]); z.push(dot(f, up[i]) / G); x.push(dot(f, cross(tan[i], up[i])) / G) }
  const felt = (A, sec) => A.map((_, i) => { const w = Math.max(1, Math.round(v[i] * sec / 2 / ds)); let s = 0; for (let j = -w; j <= w; j++) s += A[(i + j + n * 9) % n]; return s / (2 * w + 1) }), z2 = felt(z, .2), zl = felt(z, 1.5), x2 = felt(x, .2), big = (A, f) => A.reduce((b, a, i) => f(a) > f(A[b]) ? i : b, 0);
  const iP = big(z2, a => a), iN = big(z2, a => -a), iL = big(x2, Math.abs), iS = big(zl, a => a), spot = i => `${Math.round(i * ds)} m along the track, near ${JSON.stringify(p[i].map(a => Math.round(a)))}, at ${v[i].toFixed(0)} m/s`;
  if (z2[iP] > LIMIT.gPos) bad.push(`riders are pressed down with ${z2[iP].toFixed(1)} g (limit ${LIMIT.gPos}): ${spot(iP)}. Use a wider radius or less speed`); else if (zl[iS] > LIMIT.gPosLong) bad.push(`${zl[iS].toFixed(1)} g for more than a second (limit ${LIMIT.gPosLong}): ${spot(iS)}`);
  if (z2[iN] < LIMIT.gNeg) bad.push(`riders are lifted with ${z2[iN].toFixed(1)} g (limit ${LIMIT.gNeg}): ${spot(iN)}. Make the hill top rounder`);
  if (Math.abs(x2[iL]) > LIMIT.gLat) bad.push(`${Math.abs(x2[iL]).toFixed(1)} g sideways (limit ${LIMIT.gLat}): ${spot(iL)}`);
  const lowest = big(p, a => -a[1]); if (p[lowest][1] < .4) bad.push(`the track runs into the ground (y ${p[lowest][1].toFixed(1)}, lowest allowed 0.4): ${spot(lowest)}`);
  // Room for the train: 2.6 m between different stretches of track.
  const room = slow || R.type == 'family' ? 2 : 2.6, cell = new Map(), key = (a, b, c) => a * 73856093 ^ b * 19349663 ^ c * 83492791; let hit = null; p.forEach((a, i) => { const c = a.map(q => Math.floor(q / 3)); (cell.get(key(...c)) ?? cell.set(key(...c), []).get(key(...c))).push(i) });
  for (let i = 0; i < n && !hit; i++) { const c = p[i].map(q => Math.floor(q / 3)); for (let a = -1; a < 2 && !hit; a++) for (let b = -1; b < 2 && !hit; b++) for (let e = -1; e < 2 && !hit; e++) for (const j of cell.get(key(c[0] + a, c[1] + b, c[2] + e)) || []) { const g = Math.abs(i - j), apart = Math.min(g, n - g) * ds; if (apart > 14 && len(sub(p[i], p[j])) < room) { hit = [i, j]; break } } }
  if (hit) bad.push(`two stretches of track are only ${len(sub(p[hit[0]], p[hit[1]])).toFixed(1)} m apart (${room} needed): ${spot(hit[0])}`);
  let inv = 0, was = false, air = 0, dur = 0, climb = 0, best = 0, lowY = Infinity; for (let i = 0; i < n; i++) { const now = up[i][1] < -.2; if (now && !was) inv++; was = now ? true : up[i][1] > .3 ? false : was; dur += ds / v[i]; if (z2[i] < .15) air += ds / v[i] }
  for (let k = 0, top = p[start][1]; k < 2 * n; k++) { const y = at(start + k)[1]; if (y > top) top = y; best = Math.max(best, top - y); if (!secAt[(start + k) % n] || secAt[(start + k) % n].do == 'brake') continue; top = Math.max(y, 0) }
  const seats = tr.cars * tr.rows * tr.seats, blocks = R.sections.length, most = slow ? 40 : Math.max(1, blocks - 1), load = (slow ? 12 : 28) + seats * .55, ride = dur, trains = Math.min(tr.count, most); if (tr.count > most) bad.push(`${tr.count} trains need more block sections; with ${blocks} sections at most ${most}`);
  const sl = ds * [...Array(n).keys()].filter(i => secAt[i]?.do == 'station').length; if (sl < trainL) bad.push(`the station is ${sl.toFixed(0)} m long, the train ${trainL.toFixed(0)} m`);
  const interval = Math.max((ride + load) / trains, slow ? Math.max(8, trainL / 1.2) : load + 12); if (slow && trains * (trainL + 3) > length * .8) bad.push(`${trains} trains of ${trainL.toFixed(0)} m do not fit on ${length.toFixed(0)} m of track`);
  return { bad, n, ds, length, p, up, v, tan, secAt, facts: { height: Math.max(...p.map(a => a[1])), riders: Math.max(...p.map(a => a[1])), drop: best, length, speed: Math.max(...v), inversions: inv, airtime: air, gPos: z2[iP], gNeg: z2[iN], gLat: Math.abs(x2[iL]), duration: dur, interval, seats: seats * trains, perHour: Math.min(2800, seats * 3600 / interval * .92) } };
}

/** Supports: steel columns, or a timber trestle. Each is [x, y foot, z, x2, y2, z2, radius]; a trestle is drawn from the track itself. */
export function supports(R, S) {
  const out = [], step = R.type == 'wood' ? 5 : 9, clear = (x, z, y, i) => !S.p.some((a, j) => { const g = Math.abs(i - j); return Math.min(g, S.n - g) * S.ds > 8 && a[1] < y - 1 && Math.hypot(a[0] - x, a[2] - z) < 2.3 });
  for (let s = 0; s < S.length; s += step) { const i = Math.min(S.n - 1, Math.round(s / S.ds)), a = S.p[i], h = a[1]; if (h < 1.2) continue; const side = unit([-S.tan[i][2], 0, S.tan[i][0]]), under = S.up[i][1] > .1 ? 0 : 3; let done = false;
    for (const off of [under, 3, -3, 5.5, -5.5, 8, -8]) { const x = a[0] + side[0] * off, z = a[2] + side[2] * off; if (clear(x, z, h, i)) { const r = .16 + h * .0045; out.push([x, 0, z, a[0], h - .3, a[2], r]); if (h > 22) { const l = h * .22, x2 = x + side[0] * l * (off < 0 ? -1 : 1), z2 = z + side[2] * l * (off < 0 ? -1 : 1); if (clear(x2, z2, h * .8, i)) out.push([x2, 0, z2, a[0], h * .82, a[2], r * .8]) } done = true; break } }
    if (!done) S.unheld = (S.unheld || 0) + 1 }
  return out;
}
