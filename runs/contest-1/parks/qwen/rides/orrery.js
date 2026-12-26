export default function (kit) {
  // The Orrery: four planets carry passengers around a golden sun, each at its own pace.
  const run = 120;
  const parts = [
    { id: 'base', shape: 'cylinder', size: [2.4, 3, 0.8], at: [0, 0.4, 0], material: 'concrete', color: '#ced4da' },
    { id: 'column', shape: 'cylinder', size: [0.7, 0.9, 7], at: [0, 4.3, 0], material: 'steel', color: '#2b2d5e' },
    { id: 'sun', shape: 'sphere', size: [2.6], at: [0, 9, 0], material: 'fiberglass', color: '#f6c945' },
    { id: 'sunlight', shape: 'sphere', size: [0.5], at: [0, 11.8, 0], material: 'light', color: '#fff3bf' },
  ];
  const motion = {}, seats = [];
  const R = [8, 11, 14, 17], W = [0.5, 0.4, 0.33, 0.27], PR = [1.5, 1.7, 1.9, 2.1];
  const COL = ['#4dabf7', '#e8590c', '#94d82d', '#b197fc'];
  for (let i = 0; i < 4; i++) {
    const y = 5.5 + i * 1.1;
    parts.push({ id: 'orbit' + i, shape: 'ring', size: [R[i], 0.1], at: [0, y, 0], rot: [1.5708, 0, 0], material: 'steel', color: '#868e96' });
    parts.push({ id: 'arm' + i, shape: 'beam', size: [R[i], 0, 0, 0.22], at: [0, y, 0], material: 'steel', color: '#f6c945' });
    parts.push({ id: 'planet' + i, on: 'arm' + i, shape: 'sphere', size: [PR[i]], at: [R[i], 0, 0], material: 'fiberglass', color: COL[i] });
    motion['arm' + i] = t => ({ ry: kit.turning(t, run, W[i]) });
    motion['planet' + i] = t => ({ ry: -kit.turning(t, run, W[i]) });
    seats.push({ part: 'planet' + i, at: [0, -0.2, 0], n: 8 });
  }
  return {
    kind: 'machine', type: 'family', name: 'The Orrery',
    blurb: 'The clockwork solar system, big enough to sit in: four planets, four speeds, one golden sun.',
    cycle: { run, load: 40 }, parts, motion, seats
  };
}