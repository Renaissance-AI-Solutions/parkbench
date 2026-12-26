export default function (kit) {
  // Luna Carousel: twelve little moons bob around a telescope under a night-blue canopy.
  const run = 90, N = 12;
  const parts = [
    { id: 'floor', shape: 'cylinder', size: [7, 7, 0.4], at: [0, 0.6, 0], material: 'steel', color: '#2b2d5e' },
    { id: 'column', shape: 'cylinder', size: [0.5, 0.6, 5], at: [0, 3.3, 0], material: 'steel', color: '#f6c945' },
    { id: 'bigmoon', shape: 'sphere', size: [1.6], at: [0, 6.6, 0], material: 'fiberglass', color: '#f1f3f5' },
    { id: 'canopy', shape: 'cone', size: [7.6, 1.8], at: [0, 7.9, 0], material: 'fabric', color: '#364fc7' },
  ];
  const motion = { floor: t => ({ ry: kit.turning(t, run, 0.45) }) };
  const seats = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * 2 * kit.PI, id = 'pod' + i;
    parts.push({ id, on: 'floor', shape: 'sphere', size: [1.05], at: [5 * Math.cos(a), 1.6, 5 * Math.sin(a)], material: 'fiberglass', color: i % 3 ? '#dee2e6' : '#a5d8ff' });
    motion[id] = t => ({ y: 0.7 * Math.sin(2 * kit.PI * (t / run) * 3 + i * kit.PI / 3) });
    seats.push({ part: id, at: [0, 0, 0], n: 3 });
    if (i % 2 == 0) parts.push({ id: 'lamp' + i, on: 'floor', shape: 'sphere', size: [0.18], at: [6.7 * Math.cos(a), 1.1, 6.7 * Math.sin(a)], material: 'light', color: '#fff3bf' });
  }
  return {
    kind: 'machine', type: 'family', name: 'Luna Carousel',
    blurb: 'Twelve pocket moons rise and fall around the old telescope while the night canopy turns.',
    cycle: { run, load: 45 }, parts, motion, seats
  };
}