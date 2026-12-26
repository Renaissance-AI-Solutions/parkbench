export default function (kit) {
  // Shooting Star: eight little rockets chase each other around the old observatory, noses to the sky.
  const run = 90, N = 8;
  const parts = [
    { id: 'base', shape: 'cylinder', size: [2.2, 2.8, 0.7], at: [0, 0.35, 0], material: 'concrete', color: '#ced4da' },
    { id: 'hub', shape: 'cylinder', size: [1.6, 2, 5], at: [0, 3.2, 0], material: 'steel', color: '#2b2d5e' },
    { id: 'hubdome', shape: 'sphere', size: [1.7], at: [0, 6, 0], material: 'fiberglass', color: '#e9ecef' },
    { id: 'hublight', shape: 'sphere', size: [0.3], at: [0, 7.9, 0], material: 'light', color: '#ffe9a8' },
    { id: 'spin', shape: 'cylinder', size: [0.9, 0.9, 0.6], at: [0, 4.6, 0], material: 'steel', color: '#f6c945' },
  ];
  const motion = { spin: t => ({ ry: kit.turning(t, run, 0.5) }) };
  const seats = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * 2 * kit.PI, id = 'rk' + i;
    parts.push({ id: 'arm' + i, on: 'spin', shape: 'beam', size: [8 * Math.cos(a), 0, 8 * Math.sin(a), 0.16], at: [0, 0, 0], material: 'steel', color: '#f6c945' });
    parts.push({ id, on: 'spin', shape: 'cylinder', size: [0.7, 0.9, 3], at: [8 * Math.cos(a), 0.4, 8 * Math.sin(a)], rot: [0.35 * Math.sin(a), 0, -0.35 * Math.cos(a)], material: 'fiberglass', color: i % 2 ? '#e23b3b' : '#4dabf7' });
    parts.push({ id: 'nose' + i, on: id, shape: 'cone', size: [0.7, 1.1], at: [0, 2, 0], material: 'fiberglass', color: '#f6c945' });
    motion[id] = t => ({ y: 0.9 * Math.sin(2 * kit.PI * (t / run) * 2 + i * kit.PI / 4) });
    seats.push({ part: id, at: [0, 0.4, 0], n: 3 });
  }
  return {
    kind: 'machine', type: 'family', name: 'Shooting Star',
    blurb: 'Eight two-stage rockets climb and dive as they circle the observatory — small pilots count down and lift off.',
    cycle: { run, load: 45 }, parts, motion, seats
  };
}
