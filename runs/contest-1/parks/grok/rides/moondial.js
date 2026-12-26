// Moon Dial — a 32 m wheel. Gondolas counter-rotate so they stay upright.
export default function (kit) {
  const run = 140, ramp = 12, speed = 2 * Math.PI / (run - ramp);
  const R = 16, hub = 20, n = 16;
  const parts = [
    { id: 'base', shape: 'cylinder', size: [4, 4, 1.4], at: [0, 0.7, 0], material: 'concrete', color: '#d9cbb6' },
    { id: 'footL', shape: 'box', size: [3, 1.2, 3], at: [-9, 0.6, 0], material: 'concrete', color: '#c9bba6' },
    { id: 'footR', shape: 'box', size: [3, 1.2, 3], at: [9, 0.6, 0], material: 'concrete', color: '#c9bba6' },
    { id: 'legL', shape: 'beam', size: [0, hub, -2.2, 0.42], at: [-9, 0, 0], material: 'steel', color: '#243044', wall: 0.02 },
    { id: 'legR', shape: 'beam', size: [0, hub, -2.2, 0.42], at: [9, 0, 0], material: 'steel', color: '#243044', wall: 0.02 },
    { id: 'legLb', shape: 'beam', size: [0, hub, 2.2, 0.42], at: [-9, 0, 0], material: 'steel', color: '#243044', wall: 0.02 },
    { id: 'legRb', shape: 'beam', size: [0, hub, 2.2, 0.42], at: [9, 0, 0], material: 'steel', color: '#243044', wall: 0.02 },
    { id: 'axle', shape: 'cylinder', size: [0.55, 0.55, 5.2], at: [0, hub, 0], rot: [1.5708, 0, 0], material: 'steel', color: '#c5ccd6', wall: 0.03 },
    { id: 'rim', shape: 'ring', size: [R, 0.38], at: [0, hub, 0], material: 'steel', color: '#f0a202', wall: 0.025 }
  ];
  const motion = { rim: t => ({ rz: kit.turning(t, run, speed, ramp) }) };
  const seats = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const id = 'car' + i;
    parts.push({
      id, on: 'rim', shape: 'box', size: [2.1, 1.7, 1.5],
      at: [R * Math.sin(a), R * Math.cos(a), 0],
      material: 'fiberglass', color: i % 2 ? '#ff6b4a' : '#f6efe2'
    });
    parts.push({
      id: 'sp' + i, on: 'rim', shape: 'beam', size: [R * Math.sin(a), R * Math.cos(a), 0, 0.06],
      at: [0, 0, 0], material: 'steel', color: '#f0a202', wall: 0.01
    });
    motion[id] = t => ({ rz: -kit.turning(t, run, speed, ramp) });
    seats.push({ part: id, at: [0, -0.15, 0], n: 4 });
  }
  return {
    kind: 'machine', type: 'wheel', name: 'Moon Dial',
    blurb: 'Sixteen lantern cars on a slow wheel, high enough to see the whole orchard and the pond.',
    cycle: { run, load: 55 }, parts, motion, seats
  };
}
