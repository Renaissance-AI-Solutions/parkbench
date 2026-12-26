// Small shared helpers. Everything random in ParkBench comes from rng().
export const G = 9.81;
export function hash32(...a) { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0 }
export function rng(...seed) { let s = hash32(...seed); return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
export const normal = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185307 * R());
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a);
export const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] };
export const rot = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d] };
/** Distance from point p to the segment a-b on the ground, all [x, z]. */
export function segDist(p, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, u = L ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L, 0, 1) : 0; return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dz) }
export function hull(P) { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (P.length < 3) return P; const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = Q => { const h = []; for (const p of Q) { while (h.length > 1 && c(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p) } h.pop(); return h }; return [...half(P), ...half(P.reverse())] }
export const area = H => Math.abs(H.reduce((s, p, i) => { const q = H[(i + 1) % H.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)) / 2;
export const inside = (p, H) => { let r = false; for (let i = 0, j = H.length - 1; i < H.length; j = i++) if ((H[i][1] > p[1]) !== (H[j][1] > p[1]) && p[0] < (H[j][0] - H[i][0]) * (p[1] - H[i][1]) / (H[j][1] - H[i][1]) + H[i][0]) r = !r; return r };
/** Ride coordinates to lot coordinates: turn (degrees, seen from above) and move. */
export const place = (p, at, turn = 0) => { const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return p.length == 2 ? [at[0] + p[0] * c + p[1] * s, at[1] - p[0] * s + p[1] * c] : [at[0] + p[0] * c + p[2] * s, p[1], at[1] - p[0] * s + p[2] * c] };
export const unplace = (p, at, turn = 0) => { const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = p[0] - at[0], z = p[1] - at[1]; return [x * c - z * s, x * s + z * c] };
export const round = (x, d = 2) => { const k = 10 ** d; return Math.round(x * k) / k };
