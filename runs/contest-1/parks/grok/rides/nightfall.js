// Nightfall — a drop tower. Rise, hang, a near-freefall, then a long pullout under 5 g.
export default function (kit) {
  const run = 52, H = 48;
  const rise = 16, hold = 2.5;
  // Freefall, then a pullout near 4 g. Times are chosen so the car finishes at rest on the ground.
  const g = 9.81, aPull = 3.15 * g;
  const d2 = (g * H) / (g + aPull), d1 = H - d2;
  const vTop = Math.sqrt(2 * g * d1);
  const t1 = vTop / g, t2 = vTop / aPull;
  function yOf(t) {
    if (t <= 0 || t >= run) return 0;
    if (t < rise) return H * kit.ease(t / rise);
    if (t < rise + hold) return H;
    const u = t - rise - hold;
    if (u < t1) return H - 0.5 * g * u * u;
    if (u < t1 + t2) {
      const s = u - t1;
      return d2 - vTop * s + 0.5 * aPull * s * s;
    }
    return 0;
  }
  const parts = [
    { id: 'found', shape: 'cylinder', size: [5, 5, 1.6], at: [0, 0.8, 0], material: 'concrete', color: '#c9bba6' },
    { id: 'mast', shape: 'cylinder', size: [1.15, 1.7, 58], at: [0, 29, 0], material: 'steel', color: '#243044', wall: 0.028 },
    { id: 'crown', shape: 'cone', size: [2.2, 3.2], at: [0, 59.2, 0], material: 'steel', color: '#f0a202', wall: 0.012 },
    { id: 'lamp', shape: 'sphere', size: [0.8], at: [0, 62.2, 0], material: 'light', color: '#fff1c9' },
    { id: 'car', shape: 'box', size: [7.4, 2.6, 2.8], at: [3.5, 2.8, 0], material: 'steel', color: '#ff6b4a', wall: 0.016 },
    { id: 'fin', on: 'car', shape: 'box', size: [1.2, 1.4, 2.2], at: [-3.2, 0.4, 0], material: 'fiberglass', color: '#f0a202' }
  ];
  const motion = { car: t => ({ y: yOf(t) }) };
  const seats = [{ part: 'car', at: [0, 0.15, 0], n: 36 }];
  return {
    kind: 'machine', type: 'tower', name: 'Nightfall',
    blurb: 'A lantern tower: a slow rise, a held breath, and a fall back into the orchard.',
    cycle: { run, load: 40 }, parts, motion, seats
  };
}
