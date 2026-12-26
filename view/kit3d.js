// Drawing kit of the ParkBench view: one shared look (flat low-poly, lamp light, night glow), and a Batch that turns
// thousands of little shapes into one mesh. Nothing here is random and nothing reads a clock.
import * as T from 'three';
export { T };
export const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) };
export function rng(...seed) { let h = 2166136261; for (const c of seed.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } let s = h >>> 0; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, lerp3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// ---------- colours ----------
const rgbs = new Map(), tmp = new T.Color;
export const hex = c => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c || '') ? c : '#cccccc';
/** linear r,g,b of a hex colour */ export const rgb = c => { c = hex(c); if (!rgbs.has(c)) { tmp.set(c); rgbs.set(c, [tmp.r, tmp.g, tmp.b]) } return rgbs.get(c) };
export const blend = (a, b, k) => '#' + new T.Color(hex(a)).lerp(new T.Color(hex(b)), k).getHexString();
export const lum = c => { const [r, g, b] = rgb(c); return .2126 * r + .7152 * g + .0722 * b };
/** dark or white, whichever reads better on c */ export const ink = c => lum(c) > .3 ? '#1a2350' : '#ffffff';
/** a clearly different shade of the same colour */ export const shade = (c, k) => k < 0 ? blend(c, '#101638', -k) : blend(c, '#ffffff', k);
/** text of colour `a` on `b` is only used if it can be read */ export const readable = (a, b) => { const x = lum(a) + .05, y = lum(b) + .05; return Math.max(x, y) / Math.min(x, y) >= 3 ? a : ink(b) };

// ---------- the look ----------
/** shared by every material: how dark it is, how strongly things glow, the clock for flags and water */
export const shared = { uNight: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 } };
const black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
export function makeLook() {
  const own = { uLight: { value: black }, uOrg: { value: new T.Vector2 }, uExt: { value: new T.Vector2(1, 1) }, uOn: { value: 1 } };
  const patch = (m, person) => {
    if (person) m.defines = { PERSON: 1 };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, shared, own);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute float lv; attribute vec4 gt;          // glow, tint (.5 = takes the instance colour, 1 = skin), flutter, paving
        varying vec3 vW; varying vec2 vG; uniform float uTime;
        #ifdef PERSON
        attribute vec3 iSkin;
        #endif`)
        .replace('#include <color_vertex>', `vColor = color; vG = gt.xw;
        #ifdef USE_INSTANCING_COLOR
        if (gt.y > .25) vColor = color * instanceColor;
        #endif
        #ifdef PERSON
        if (gt.y > .75) vColor = color * iSkin;
        #endif`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (gt.z > 0.) { float ph = uTime * 4.2 - position.x * 1.7;
        #ifdef USE_INSTANCING
        ph += instanceMatrix[3].x * .7;
        #endif
        transformed.z += gt.z * sin(ph) * .55; transformed.y += gt.z * cos(ph * .7) * .16; }`)
        .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 pbW = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
        pbW = instanceMatrix * pbW;
        #endif
        vW = (modelMatrix * pbW).xyz;`)
        .replace('#include <logdepthbuf_vertex>', `#include <logdepthbuf_vertex>
        #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
        float lvl = lv;                                              // see layers()
        #ifdef USE_INSTANCING
        lvl += float(gl_InstanceID % 7) * .5;                        // copies that stand in each other
        #endif
        vFragDepth = vFragDepth * (1. - lvl * 4e-6) - lvl * .0015;
        #endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW; varying vec2 vG; uniform sampler2D uLight; uniform vec2 uOrg, uExt; uniform float uNight, uGlow, uWet, uOn;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if (vG.y > .1) { float fw = max(fwidth(vW.x), fwidth(vW.z)); vec2 c = floor(vW.xz / 2.2); diffuseColor.rgb *= 1. - .05 * mod(c.x + c.y, 2.) * (1. - smoothstep(.25, .9, fw)); diffuseColor.rgb *= 1. - .22 * uWet; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 lamp = texture2D(uLight, (vW.xz - uOrg) / uExt).rgb;
        vec3 lit = lamp * lamp * 2.3; lit /= 1. + .5 * lit; totalEmissiveRadiance += diffuseColor.rgb * uOn * (lit * uNight * exp(-max(vW.y - 1., 0.) / 7.) + vG.x * uGlow);`);
    };
    m.customProgramCacheKey = () => 'pb' + (person ? 'p' : ''); return m };
  const L = o => new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...o });
  return { own, solid: patch(L({})), glass: patch(L({ transparent: true, opacity: .42, depthWrite: false })), water: patch(L({ transparent: true, opacity: .9 })), person: patch(L({}), true),
    /** paints the lamp light of a park, seen from above: [x, z, radius, colour, strength] in lot metres */
    lights(list, org, ext, pad = 20) {
      const k = 1.6, c = document.createElement('canvas'); c.width = Math.round((ext[0] + 2 * pad) * k); c.height = Math.round((ext[1] + 2 * pad) * k); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
      for (const [x, z, r, col, a = 1] of list) { const X = (x + pad) * k, Z = (z + pad) * k, R = r * k, q = g.createRadialGradient(X, Z, 0, X, Z, R); const C = new T.Color(col), s = f => `rgba(${Math.round(C.r ** .4545 * 255)},${Math.round(C.g ** .4545 * 255)},${Math.round(C.b ** .4545 * 255)},${(a * f).toFixed(3)})`; q.addColorStop(0, s(.8)); q.addColorStop(.35, s(.42)); q.addColorStop(.7, s(.12)); q.addColorStop(1, s(0)); g.fillStyle = q; g.fillRect(X - R, Z - R, 2 * R, 2 * R) }
      const t = new T.CanvasTexture(c); t.flipY = false; if (own.uLight.value != black) own.uLight.value.dispose(); own.uLight.value = t; own.uExt.value.set(ext[0] + 2 * pad, ext[1] + 2 * pad); own.pad = pad; this.place(org) },
    place(org) { own.uOrg.value.set(org[0] - (own.pad || 0), org[1] - (own.pad || 0)) } } }

// ---------- batch ----------
const prims = new Map(), prim = (k, make) => { if (!prims.has(k)) { let g = make(); if (g.index) g = g.toNonIndexed(); prims.set(k, g.attributes.position.array) } return prims.get(k) };
const PLAIN = {};
export class Batch {
  constructor() { this.n = 0; this.P = new Float32Array(3e4); this.C = new Float32Array(3e4); this.A = new Uint8Array(4e4); this.m = new T.Matrix4; this.stack = []; this.marks = [] }
  need(k) { if ((this.n + k) * 3 <= this.P.length) return; const f = (o, C, w) => { const q = new C(Math.max(o.length * 2, (this.n + k) * w * 1.5 | 0)); q.set(o); return q }; this.P = f(this.P, Float32Array, 3); this.C = f(this.C, Float32Array, 3); this.A = f(this.A, Uint8Array, 4) }
  /** x,y,z in the current local frame */
  v(x, y, z, c, o) { const e = this.m.elements, i = this.n * 3, j = this.n * 4; this.P[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.P[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; this.P[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; this.C[i] = c[0]; this.C[i + 1] = c[1]; this.C[i + 2] = c[2]; this.A[j] = (o.glow || 0) * 255; this.A[j + 1] = (o.tint || 0) * 255; this.A[j + 2] = o.flutter ? clamp((x - (o.x0 || 0)) * o.flutter) * 255 : 0; this.A[j + 3] = o.pave ? 255 : 0; this.n++ }
  tri(a, b, c, col, o = PLAIN) { this.need(3); const k = rgb(col); this.v(...a, k, o); this.v(...b, k, o); this.v(...c, k, o) }
  quad(a, b, c, d, col, o) { this.tri(a, b, c, col, o); this.tri(a, c, d, col, o) }
  /** run fn in a moved, turned (yaw) and scaled frame */
  at(x, y, z, turn, fn, s = 1) { const was = this.m; this.m = was.clone().multiply(new T.Matrix4().makeRotationY(turn || 0).setPosition(x, y, z)); if (s != 1) this.m.scale(new T.Vector3(s, s, s)); fn(this); this.m = was; return this }
  /** run fn in the frame of a full matrix */
  in(M, fn) { const was = this.m; this.m = was.clone().multiply(M); fn(this); this.m = was; return this }
  raw(arr, sx, sy, sz, x, y, z, col, o = PLAIN) { this.need(arr.length / 3); const k = rgb(col), ry = o.ry || 0, c = Math.cos(ry), s = Math.sin(ry), rx = o.rx || 0, cx = Math.cos(rx), sx_ = Math.sin(rx), rz = o.rz || 0, cz = Math.cos(rz), sz_ = Math.sin(rz); for (let i = 0; i < arr.length; i += 3) { let X = arr[i] * sx, Y = arr[i + 1] * sy, Z = arr[i + 2] * sz, t; if (rz) { t = X * cz - Y * sz_; Y = X * sz_ + Y * cz; X = t } if (rx) { t = Y * cx - Z * sx_; Z = Y * sx_ + Z * cx; Y = t } if (ry) { t = X * c + Z * s; Z = -X * s + Z * c; X = t } this.v(X + x, Y + y, Z + z, k, o) } return this }
  /** boxes, cylinders and cones stand on x,y,z; balls and blocks are centred on it */
  box(w, h, d, col, x, y, z, o) { return this.raw(prim('box', () => new T.BoxGeometry(1, 1, 1)), w, h, d, x, y + h / 2, z, col, o) }
  block(w, h, d, col, x, y, z, o) { return this.raw(prim('box', () => new T.BoxGeometry(1, 1, 1)), w, h, d, x, y, z, col, o) }
  cyl(rt, rb, h, n, col, x, y, z, o) { return this.raw(prim(`cyl${(rt / Math.max(rb, rt)).toFixed(3)}|${(rb / Math.max(rb, rt)).toFixed(3)}|${n}`, () => new T.CylinderGeometry(rt / Math.max(rb, rt), rb / Math.max(rb, rt), 1, n)), Math.max(rb, rt), h, Math.max(rb, rt), x, y + h / 2, z, col, o) }
  cone(r, h, n, col, x, y, z, o) { return this.raw(prim('cone' + n, () => new T.ConeGeometry(1, 1, n)), r, h, r, x, y + h / 2, z, col, o) }
  /** four-sided roof over w x d */ roof(w, h, d, col, x, y, z, o) { return this.raw(prim('hip', () => new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4)), w, h, d, x, y + h / 2, z, col, o) }
  ball(r, col, x, y, z, o = PLAIN) { return this.raw(prim('ico' + (o.detail || 0), () => new T.IcosahedronGeometry(1, o.detail || 0)), r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1), x, y, z, col, o) }
  ring(R, r, col, x, y, z, o = PLAIN) { return this.raw(prim(`tor${(r / R).toFixed(4)}|${o.n || 20}`, () => new T.TorusGeometry(1, r / R, 5, o.n || 20)), R, R, R, x, y, z, col, o) }
  disc(r, n, col, x, y, z, o = PLAIN) { this.need(n * 3); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, sx = r * (o.sx || 1), sz = r * (o.sz || 1); this.tri([x, y, z], [x + Math.sin(a) * sx, y, z + Math.cos(a) * sz], [x + Math.sin(b) * sx, y, z + Math.cos(b) * sz], col, o) } return this }
  /** flat convex polygon [[x,z],...] at height y */ poly(H, y, col, o) { let s = 0; H.forEach((p, i) => { const q = H[(i + 1) % H.length]; s += p[0] * q[1] - q[0] * p[1] }); if (s > 0) H = [...H].reverse(); for (let i = 1; i < H.length - 1; i++) this.tri([H[0][0], y, H[0][1]], [H[i][0], y, H[i][1]], [H[i + 1][0], y, H[i + 1][1]], col, o); return this }
  /** round bar from a to b */
  beam(a, b, r, col, o = PLAIN) { const n = o.n || 5, t = unit(sub(b, a)), u = unit(cross(t, Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), s = cross(t, u), P = []; for (let i = 0; i < n; i++) { const q = (i + .5) / n * TAU; P.push([Math.cos(q) * r, Math.sin(q) * r]) } return this.sweep(P, [{ p: a, s, u }, { p: b, s, u, k: o.r2 ? o.r2 / r : 1 }], col, { ...o, closed: false, caps: o.caps }) }
  /** pull a profile [[right, up], ...] (counter-clockwise, seen along the way) through frames {p, s, u} */
  sweep(prof, F, col, o = PLAIN) { const n = F.length, m = prof.length, N = o.closed ? n : n - 1, V = F.map(f => prof.map(([a, b]) => { const k = f.k || 1; return [f.p[0] + (f.s[0] * a + f.u[0] * b) * k, f.p[1] + (f.s[1] * a + f.u[1] * b) * k, f.p[2] + (f.s[2] * a + f.u[2] * b) * k] })); this.need(N * m * 6 + m * 6); const c = rgb(col); for (let i = 0; i < N; i++) { const A = V[i], B = V[(i + 1) % n]; for (let j = 0; j < m; j++) { if (o.open && j == m - 1) continue; const k = (j + 1) % m; this.v(...A[j], c, o); this.v(...B[k], c, o); this.v(...A[k], c, o); this.v(...A[j], c, o); this.v(...B[j], c, o); this.v(...B[k], c, o) } } if (o.caps && !o.closed) { const A = V[0], B = V[n - 1]; for (let j = 1; j < m - 1; j++) { this.tri(A[0], A[j], A[j + 1], col, o); this.tri(B[0], B[j + 1], B[j], col, o) } } return this }
  /** base: lifts the whole shape by so many levels, see layers() */
  geometry(base = 0, check = true) { const g = new T.BufferGeometry, n = this.n, P = this.P.slice(0, n * 3), N = new Int8Array(n * 4); for (let i = 0; i < n; i += 3) { const a = i * 3, e = [P[a + 3] - P[a], P[a + 4] - P[a + 1], P[a + 5] - P[a + 2]], f = [P[a + 6] - P[a], P[a + 7] - P[a + 1], P[a + 8] - P[a + 2]], k = unit(cross(e, f)); for (let j = 0; j < 3; j++) for (let q = 0; q < 3; q++) N[(i + j) * 4 + q] = Math.round(k[q] * 127) } const C = new Uint16Array(n * 4); for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) C[i * 4 + q] = Math.min(1, this.C[i * 3 + q]) * 65535;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); const NB = new T.InterleavedBuffer(N, 4); g.setAttribute('normal', new T.InterleavedBufferAttribute(NB, 3, 0, true)); g.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(C, 4), 3, 0, true)); g.setAttribute('gt', new T.BufferAttribute(this.A.slice(0, n * 4), 4, true)); let lv = check ? layers(P, this.C, n) : null; if (base) { lv ??= new Uint8Array(n * 4); for (let i = 0; i < n; i++) lv[i * 4] += base } if (lv) g.setAttribute('lv', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(lv, 4), 1, 0, false)); return g }
  mesh(m, { cast = true, receive = true } = {}) { const q = new T.Mesh(this.geometry(), m); q.castShadow = cast; q.receiveShadow = receive; return q }
}
/** Two colours in exactly one plane flicker through each other when the camera moves (z-fighting). Finds them, triangle by triangle, and numbers them: what was added later lies on top, by a hair that only the depth test sees. Returns nothing when there is no such place. */
export function layers(P, C, n) { const planes = new Map; let any = false; for (let i = 0; i < n; i += 3) { const a = i * 3, x1 = P[a + 3] - P[a], y1 = P[a + 4] - P[a + 1], z1 = P[a + 5] - P[a + 2], x2 = P[a + 6] - P[a], y2 = P[a + 7] - P[a + 1], z2 = P[a + 8] - P[a + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2, l = Math.hypot(nx, ny, nz); if (l < 1e-7) continue; const d = (nx * P[a] + ny * P[a + 1] + nz * P[a + 2]) / l, k = ((Math.round(nx / l * 60) + 60) * 121 + Math.round(ny / l * 60) + 60) * 121 + Math.round(nz / l * 60) + 60 + (Math.round(d / .006) + 5e5) * 1771561; const L = planes.get(k); L ? L.push(i) : planes.set(k, [i]) }
  let lv = null; const rgbOf = i => Math.round(C[i * 3] * 255) * 65536 + Math.round(C[i * 3 + 1] * 255) * 256 + Math.round(C[i * 3 + 2] * 255), M = Math.min, X_ = Math.max;
  for (const L of planes.values()) { if (L.length < 2) continue; const c0 = rgbOf(L[0]); if (L.every(i => rgbOf(i) == c0)) continue; const done = []; // [box, colour, level] of the triangles so far, newest first within reach
    for (const i of L) { const a = i * 3, b = [0, 1, 2].flatMap(q => [M(P[a + q], P[a + 3 + q], P[a + 6 + q]) + .002, X_(P[a + q], P[a + 3 + q], P[a + 6 + q]) - .002]), c = rgbOf(i); let k = 0; for (let j = done.length - 1, m = 0; j >= 0 && m < 1500; j--, m++) { const [B, col, v] = done[j]; if (col != c && v >= k && [0, 2, 4].every(q => (b[q] < B[q + 1] && B[q] < b[q + 1]) || (b[q + 1] - b[q] < .01 && B[q + 1] - B[q] < .01))) k = v + 1 } k = M(k, 12); done.push([b, c, k]); if (k) { any = true; lv ??= new Uint8Array(n * 4); lv[i * 4] = lv[i * 4 + 4] = lv[i * 4 + 8] = k } } }
  return any ? lv : null }
/** many copies of one geometry: list of {x,y,z,ry,s | sx,sy,sz, color, skin} */
const X = new T.Matrix4, Qt = new T.Quaternion, Pv = new T.Vector3, Sv = new T.Vector3, Ev = new T.Euler, Cc = new T.Color;
export const setInst = (I, i, x, y, z, ry, sx, sy = sx, sz = sx, rx = 0, rz = 0) => { Qt.setFromEuler(Ev.set(rx, ry, rz, 'YXZ')); I.setMatrixAt(i, X.compose(Pv.set(x, y, z), Qt, Sv.set(sx, sy, sz))) };
export function instances(geo, m, list, { cast = true, receive = true, cap = list.length } = {}) {
  const g = list.some(p => p.skin) ? geo.clone() : geo, I = new T.InstancedMesh(g, m, Math.max(1, cap)); I.count = list.length;
  list.forEach((p, i) => { setInst(I, i, p.x, p.y || 0, p.z, p.ry || 0, p.sx || p.s || 1, p.sy || p.s || 1, p.sz || p.s || 1); if (p.color) I.setColorAt(i, Cc.set(hex(p.color))) });
  if (g != geo) { const S = new Float32Array(Math.max(1, cap) * 3); list.forEach((p, i) => S.set(rgb(p.skin), i * 3)); g.setAttribute('iSkin', new T.InstancedBufferAttribute(S, 3)) }
  I.castShadow = cast; I.receiveShadow = receive; I.frustumCulled = false; return I }

// ---------- people ----------
export const SHIRTS = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c2b', '#9b5de5', '#ffffff', '#26325c', '#5ec8e8', '#e85d3d'], SKINS = ['#f2c9a1', '#d9a06b', '#8d5a3b', '#5e3b26', '#e8b48a'];
const hair = '#3a2a22';
/** 1.75 m tall, standing on y=0, looking along +z; the shirt takes the instance colour, hands and head the skin colour */
export function person(ride) { const b = new Batch, S = { tint: .5 }, K = { tint: 1 };
  if (!ride) { b.box(.2, .75, .26, '#2f3b66', -.13, 0, 0); b.box(.2, .75, .26, '#2f3b66', .13, 0, 0); b.box(.6, .66, .36, '#ffffff', 0, .7, 0, S); b.box(.13, .5, .16, '#ffffff', -.36, .74, 0, K); b.box(.13, .5, .16, '#ffffff', .36, .74, 0, K); b.ball(.31, '#ffffff', 0, 1.62, 0, { ...K, detail: 1 }); b.ball(.325, hair, 0, 1.7, -.085, { sy: .92 }); for (const s of [-1, 1]) b.box(.07, .1, .05, '#1a2350', s * .12, 1.55, .27) }
  else { b.box(.52, .22, .5, '#2f3b66', 0, 0, .1); b.box(.56, .62, .34, '#ffffff', 0, .1, -.05, S); b.ball(.31, '#ffffff', 0, .98, 0, K); b.ball(.325, hair, 0, 1.06, -.085, { sy: .92 }); for (const s of [-1, 1]) b.box(.07, .1, .05, '#1a2350', s * .12, .91, .27); if (ride == 'up') { b.box(.13, .72, .14, '#ffffff', -.34, .56, .06, { ...K, rz: .22 }); b.box(.13, .72, .14, '#ffffff', .34, .56, .06, { ...K, rz: -.22 }) } else { b.box(.12, .14, .5, '#ffffff', -.3, .4, .2, K); b.box(.12, .14, .5, '#ffffff', .3, .4, .2, K) } }
  return b.geometry() }

// ---------- lettering ----------
/** all signs of a park on one sheet, so they cost one draw call */
export class Signs {
  constructor(w = 2048, h = 2048) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.x = this.y = this.row = 0; this.sets = {}; this.cells = {}; this.of = '' }
  /** a sign of w x h metres in frame M: middle on 0,0,0, facing +z */
  add(text, w, h, M, { bg = '#ffffff', fg = '#1a2350', px = 72, glyph, lines = 1 } = {}) {
    const g = this.g, H = px, W = Math.min(this.c.width - 4, Math.round(px * w / h)), key = glyph ? null : [text, W, H, bg, fg].join('|'); let X0, Y0; if (key && this.cells[key]) [X0, Y0] = this.cells[key]; else { if (this.x + W + 4 > this.c.width) { this.x = 0; this.y += this.row + 4; this.row = 0 } if (this.y + H > this.c.height) return; X0 = this.x; Y0 = this.y; if (key) this.cells[key] = [X0, Y0]; this.x += W + 4; this.row = Math.max(this.row, H);
    g.save(); g.beginPath(); g.rect(X0, Y0, W, H); g.clip(); g.fillStyle = bg; g.fillRect(X0, Y0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (glyph) glyph(g, X0, Y0, W, H); else { let f = H * .66; const F = () => g.font = `800 ${f}px "Avenir Next","Nunito Sans",system-ui,sans-serif`; F(); let T_ = [text]; const wide = () => Math.max(...T_.map(t => g.measureText(t).width)); if (lines > 1 && wide() > W * 1.25 && text.includes(' ')) { const q = text.split(' '); let best = Infinity; for (let i = 1; i < q.length; i++) { const two = [q.slice(0, i).join(' '), q.slice(i).join(' ')], m = Math.max(...two.map(t => g.measureText(t).width)); if (m < best) { best = m; T_ = two } } f = H * .42; F() } const tw = wide(); if (tw > W * .9) { f *= W * .9 / tw; F() } T_.forEach((t, i) => g.fillText(t, X0 + W / 2, Y0 + H * .53 + (i - (T_.length - 1) / 2) * f * 1.04)) } g.restore() }
    const u0 = (X0 + 1) / this.c.width, u1 = (X0 + W - 1) / this.c.width, v0 = 1 - (Y0 + 1) / this.c.height, v1 = 1 - (Y0 + H - 1) / this.c.height, v = new T.Vector3, n = new T.Vector3(0, 0, 1).transformDirection(M), Z = this.sets[this.of] ??= { V: [], U: [], N: [] };
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(a * w / 2, b * h / 2, 0).applyMatrix4(M); Z.V.push(v.x, v.y, v.z); Z.N.push(n.x, n.y, n.z); Z.U.push(a < 0 ? u0 : u1, b < 0 ? v1 : v0) } }
  /** the signs that were added while this.of was `of` (one ride's, or the park's own) */
  mesh(of = '') { const Z = this.sets[of]; if (!Z) return new T.Group; const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(Z.V, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Z.N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Z.U, 2)); if (!this.m) { const t = new T.CanvasTexture(this.c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; this.m = new T.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .12 }) } const q = new T.Mesh(g, this.m); q.receiveShadow = true; return q }
}
/** where a sign stands: position and the way it faces (yaw) */ export const face = (x, y, z, yaw, tilt = 0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt, yaw, 0, 'YXZ')).setPosition(x, y, z);
/** a round canopy with coloured panels and a wavy edge; its rim is at y */
export function canopy(b, R, h, cols, x, y, z, { n = 8, rows = 5, wave = .07, per = 4, knob = '#fff4dc', o } = {}) { const seg = n * per, p = (i, j) => { const a = i / seg * TAU, k = j / rows, r = R * Math.sin(k * Math.PI / 2), q = (i % per) / per, rib = 1 - .035 * k * Math.sin(q * Math.PI); return [x + Math.cos(a) * r * rib, y + h * Math.cos(k * Math.PI / 2) + (j == rows ? wave * R * Math.sin(q * Math.PI) * .6 : 0), z + Math.sin(a) * r * rib] };
  for (let i = 0; i < seg; i++) { const c = cols[Math.floor(i / per) % cols.length]; for (let j = 0; j < rows; j++) { const a = p(i, j), d = p(i + 1, j), e = p(i, j + 1), f = p(i + 1, j + 1); if (j) { b.tri(a, d, f, c, o); b.tri(a, f, d, c, o) } b.tri(a, f, e, c, o); b.tri(a, e, f, c, o) } } b.ball(R * .035, knob, x, y + h + R * .02, z, { detail: 1 }) }
