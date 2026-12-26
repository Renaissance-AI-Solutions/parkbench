// Glowworm — kiddie coaster under 8 m/s (91 cm).
export default function (kit) {
  const t = kit.pen({ at: [0, 1.6, 0] });
  t.as('station', 1.4, p => p.straight(22));
  t.as('lift', 2.0, p => { p.slope(8, 16); p.straight(10); p.slope(0, 14); });
  t.turn(180, 10);
  t.to(1.7, 10, 18);
  t.straight(36);
  t.turn(180, 10);
  t.as('brake', 2.4, p => p.straight(18));
  t.close();
  const built = t.done();
  built.points = spread(built.points);
  return {
    kind: 'track', type: 'family', name: 'Glowworm',
    blurb: 'A fence-high coaster for small children, lit like a jar of glowworms.',
    ...built,
    train: { cars: 6, rows: 2, seats: 2, length: 2.2, count: 2 },
    colors: { rail: '#ffe08a', support: '#efe6d4', car: '#8ce99a', trim: '#245c3a' },
    props: [
      { id: 'jar0', shape: 'sphere', size: [0.7], at: [6, 5.6, 2.6], material: 'light', color: '#b2f2bb' },
      { id: 'jar1', shape: 'sphere', size: [0.7], at: [14, 5.6, 2.6], material: 'light', color: '#ffd43b' },
      { id: 'jar2', shape: 'sphere', size: [0.7], at: [22, 5.6, 2.6], material: 'light', color: '#b2f2bb' },
      { id: 'moth', shape: 'sphere', size: [1.1], at: [16, 6.8, -5], material: 'fiberglass', color: '#f8f1e3' }
    ]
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
