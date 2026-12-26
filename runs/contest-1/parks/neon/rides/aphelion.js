export default function (kit) {
  // Aphelion Spire: 104-metre flagship astronomical sundial drop tower (40 seats, ~35 m/s plunge!)
  const run = 58;
  const parts = [];
  const motion = {};
  const seats = [];

  // Octagonal concrete foundation & base plaza
  parts.push(
    { id: 'base', shape: 'cylinder', size: [7.2, 7.6, 0.65], at: [0, 0.325, 0], material: 'concrete', color: '#e6dfd3' },
    { id: 'plinth_ring', shape: 'cylinder', size: [4.4, 5.4, 1.5], at: [0, 1.15, 0], material: 'fiberglass', color: '#1b365d' }
  );

  // Main tapered steel tower column (100 m shaft + 4.5 m finial -> 104.5 m landmark spire!)
  parts.push(
    { id: 'shaft_lo', shape: 'cylinder', size: [1.95, 2.5, 50], at: [0, 25.6, 0], material: 'steel', color: '#1b365d', wall: 0.024 },
    { id: 'shaft_hi', shape: 'cylinder', size: [1.45, 1.95, 49], at: [0, 75.1, 0], material: 'steel', color: '#1b365d', wall: 0.02 },
    { id: 'cap_cone', shape: 'cone', size: [2.3, 4.8], at: [0, 102.0, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'beacon', shape: 'sphere', size: [0.9], at: [0, 104.8, 0], material: 'light', color: '#ffd43b' },
    { id: 'crown_ring1', shape: 'ring', size: [3.6, 0.18], at: [0, 100.0, 0], rot: [0.4, 0, 0], material: 'steel', color: '#d4a024', wall: 0.01 },
    { id: 'crown_ring2', shape: 'ring', size: [2.8, 0.15], at: [0, 100.0, 0], rot: [0, 1.57, 0.4], material: 'steel', color: '#e85d3f', wall: 0.01 }
  );

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 2 * kit.PI;
    parts.push(
      { id: 'fin' + i, shape: 'beam', size: [-4.6 * Math.cos(a), 16, -4.6 * Math.sin(a), 0.42], at: [6.5 * Math.cos(a), 0.65, 6.5 * Math.sin(a)], material: 'steel', color: '#d4a024', wall: 0.016 },
      { id: 'rail' + i, shape: 'cylinder', size: [0.15, 0.15, 96], at: [2.5 * Math.cos(a), 49.5, 2.5 * Math.sin(a)], material: 'steel', color: '#e85d3f', wall: 0.01 }
    );
  }
  for (let h = 20; h <= 92; h += 18) {
    parts.push({ id: 'band' + h, shape: 'cylinder', size: [2.35, 2.35, 0.55], at: [0, h, 0], material: 'fiberglass', color: '#d4a024' });
  }

  // 40-seat circular gyro-gondola carriage (8 pods x 5 seats)
  parts.push(
    { id: 'carriage', shape: 'cylinder', size: [3.9, 3.9, 1.2], at: [0, 2.2, 0], material: 'steel', color: '#d4a024', wall: 0.015 }
  );
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * kit.PI;
    const pid = 'pod' + i;
    parts.push(
      { id: pid, on: 'carriage', shape: 'box', size: [2.4, 1.5, 1.25], at: [4.05 * Math.cos(a), 0, 4.05 * Math.sin(a)], rot: [0, -a + kit.PI / 2, 0], material: 'fiberglass', color: i % 2 === 0 ? '#e85d3f' : '#f4ede1' },
      { id: 'plite' + i, on: 'carriage', shape: 'sphere', size: [0.24], at: [4.4 * Math.cos(a), 0.9, 4.4 * Math.sin(a)], material: 'light', color: '#fff3bf' }
    );
    seats.push({ part: pid, at: [0, 0, 0.3], n: 5 });
  }

  const smoothstep = x => {
    const u = Math.max(0, Math.min(1, x));
    return u * u * u * (u * (u * 6 - 15) + 10);
  };

  // Rise to y = 92 m (riders at 94.2 m!) -> 4 s panoramic hold -> 88 m plunge in 4.8 s (~34.4 m/s, -1.25 g to +3.25 g!) -> bounce -> settle
  const yAt = t => {
    const maxY = 92.0;
    if (t <= 29) return maxY * smoothstep(t / 29);
    if (t <= 33) return maxY;
    if (t <= 37.8) {
      const u = (t - 33) / 4.8;
      return maxY - 88.0 * smoothstep(u);
    }
    if (t <= 45.0) {
      const u = (t - 37.8) / 7.2;
      return 4.0 + 11.0 * Math.sin(kit.PI * u) * Math.sin(kit.PI * u);
    }
    return 4.0 * (1 - smoothstep((t - 45.0) / 13.0));
  };

  motion.carriage = t => ({
    y: yAt(t),
    ry: kit.turning(t, 30, 0.42, 5) * (t < 30 ? 1 : 0)
  });
  motion.crown_ring1 = t => ({ ry: kit.turning(t, run, 0.6, 5) });
  motion.crown_ring2 = t => ({ ry: kit.turning(t, run, -0.85, 5) });

  return {
    kind: 'machine',
    type: 'tower',
    name: 'Aphelion Spire',
    blurb: 'A 105-metre sundial drop tower lifting 40 riders for a rotating vista before a 124 km/h plunge.',
    cycle: { run, load: 40 },
    parts,
    motion,
    seats
  };
}
