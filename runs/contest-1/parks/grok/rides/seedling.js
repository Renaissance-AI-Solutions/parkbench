// The Seedling — family coaster under 15 m/s and 2.8 g (107 cm).
export default function (kit) {
  const t = kit.pen({ at: [0, 2.2, 0] });
  t.as('station', 1.6, p => p.straight(28));
  t.as('lift', 3, p => { p.slope(16, 18); p.straight(28); p.slope(0, 14); });
  t.turn(180, 12);
  t.to(2.3, 20, 18);
  t.straight(8);
  t.hill(5, 16, 16);
  t.straight(6);
  t.turn(180, 12);
  t.as('brake', 2, p => p.straight(24));
  t.close();
  const built = t.done();
  built.points = spread(built.points);
  const props = [];
  for (let i = 0; i < 7; i++) props.push({ id: 'lamp' + i, shape: 'sphere', size: [0.5], at: [8 + i * 4, 6.4, 3.4], material: 'light', color: '#f0a202' });
  for (let i = 0; i < 4; i++) props.push({ id: 'bloom' + i, shape: 'sphere', size: [1.2], at: [18 + i * 10, 7.2, -7], material: 'fiberglass', color: '#ff8fa3' });
  return {
    kind: 'track', type: 'family', name: 'The Seedling',
    blurb: 'A first coaster through the low branches: one soft hill, a chain that never hurries.',
    ...built,
    train: { cars: 6, rows: 2, seats: 3, length: 2.2, count: 2 },
    colors: { rail: '#7dce7a', support: '#f4efe4', car: '#f0a202', trim: '#2c3a2e' },
    props
  };
  function spread(P) {
    const Q = P.map(p => p.slice()), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (let pass = 0; pass < 4; pass++) for (let i = 0; i < Q.length; i++) {
      const j = (i + 1) % Q.length;
      if (dist(Q[i], Q[j]) < 0.36) {
        const k = (j + 1) % Q.length, dir = Q[k].map((v, c) => v - Q[i][c]), L = Math.hypot(...dir) || 1;
        Q[j] = Q[i].map((v, c) => v + dir[c] / L * Math.min(0.45, L * 0.4));
      }
    }
    return Q;
  }
}
