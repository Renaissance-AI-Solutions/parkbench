// Moon Pond — family flume kept under 15 m/s (107 cm).
export default function (kit) {
  const t = kit.pen({ at: [0, 1.6, 0] });
  t.as('station', 1.3, p => p.straight(24));
  t.as('lift', 2, p => { p.slope(18, 18); p.straight(26); p.slope(0, 16); });
  t.turn(180, 12);
  t.to(1.5, 26, 28);
  t.straight(40);
  t.turn(180, 12);
  t.as('brake', 1.6, p => p.straight(24));
  t.close();
  const built = t.done();
  built.points = spread(built.points);
  return {
    kind: 'track', type: 'water', name: 'Moon Pond',
    blurb: 'Boats climb a lantern lift and splash down on a channel beside the pond.',
    ...built,
    train: { cars: 1, rows: 4, seats: 2, length: 4.2, count: 16 },
    colors: { rail: '#8ecae6', support: '#f4efe4', car: '#1b4b6e', trim: '#f0a202' }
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
