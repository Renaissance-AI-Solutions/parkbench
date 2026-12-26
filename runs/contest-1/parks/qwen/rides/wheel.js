export default function (kit) {
  // The Meridian Wheel: a 65 m observation wheel, twenty glass-sided gondolas.
  const run = 240, R = 30, hub = 34, N = 20, A = 24;
  const parts = [
    { id: 'pad1', shape: 'box', size: [3, 0.6, 3], at: [-10, 0.3, -5], material: 'concrete', color: '#adb5bd' },
    { id: 'pad2', shape: 'box', size: [3, 0.6, 3], at: [10, 0.3, -5], material: 'concrete', color: '#adb5bd' },
    { id: 'pad3', shape: 'box', size: [3, 0.6, 3], at: [-10, 0.3, 5], material: 'concrete', color: '#adb5bd' },
    { id: 'pad4', shape: 'box', size: [3, 0.6, 3], at: [10, 0.3, 5], material: 'concrete', color: '#adb5bd' },
    { id: 'leg1', shape: 'beam', size: [10, hub, 5, 0.55], at: [-10, 0.6, -5], material: 'steel', color: '#f2f2f2' },
    { id: 'leg2', shape: 'beam', size: [-10, hub, 5, 0.55], at: [10, 0.6, -5], material: 'steel', color: '#f2f2f2' },
    { id: 'leg3', shape: 'beam', size: [10, hub, -5, 0.55], at: [-10, 0.6, 5], material: 'steel', color: '#f2f2f2' },
    { id: 'leg4', shape: 'beam', size: [-10, hub, -5, 0.55], at: [10, 0.6, 5], material: 'steel', color: '#f2f2f2' },
    { id: 'axle', shape: 'cylinder', size: [0.6, 0.6, 12], at: [0, hub, 0], rot: [1.5708, 0, 0], material: 'steel', color: '#2b2d5e' },
    { id: 'rim', shape: 'sphere', size: [1.4], at: [0, hub, 0], material: 'steel', color: '#f6c945' },
    { id: 'hublight', shape: 'sphere', size: [1.1], at: [0, hub, 0], material: 'light', color: '#fff3bf' },
  ];
  const motion = { rim: t => ({ rz: kit.turning(t, run, 0.13) }) };
  const seats = [];
  const seg = 2 * kit.PI * R / A + 0.3;
  for (let i = 0; i < A; i++) {
    const a = i / A * 2 * kit.PI;
    parts.push({ id: 'arc' + i, on: 'rim', shape: 'box', size: [seg, 0.8, 0.8], at: [R * Math.cos(a), R * Math.sin(a), 0], rot: [0, 0, a + kit.PI / 2], material: 'steel', color: '#f6c945' });
  }
  for (let i = 0; i < N; i++) {
    const a = i / N * 2 * kit.PI, x = R * Math.cos(a), y = R * Math.sin(a);
    parts.push({ id: 'spoke' + i, on: 'rim', shape: 'beam', size: [x, y, 0, 0.09], at: [0, 0, 0], material: 'steel', color: '#e9ecef' });
    parts.push({ id: 'gond' + i, on: 'rim', shape: 'box', size: [2.4, 2, 2.4], at: [x, y, 0], material: 'glass', color: '#a5d8ff' });
    motion['gond' + i] = t => ({ rz: -kit.turning(t, run, 0.13) });
    seats.push({ part: 'gond' + i, at: [0, -0.4, 0], n: 6 });
  }
  return {
    kind: 'machine', type: 'wheel', name: 'The Meridian Wheel',
    blurb: 'Sixty-five metres of slow sky: the lake, the fair and the whole horizon turn beneath your glass gondola.',
    cycle: { run, load: 80 }, parts, motion, seats
  };
}