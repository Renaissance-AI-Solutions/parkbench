export default function (kit) {
  // Star Twist: a scrambler — three arms of cars whirl one way while the whole constellation whirls the other.
  const run = 90;
  const parts = [
    { id: 'base', shape: 'cylinder', size: [6.5, 7, 0.5], at: [0, 0.25, 0], material: 'concrete', color: '#ced4da' },
    { id: 'hub', shape: 'cylinder', size: [1.2, 1.6, 1.6], at: [0, 1.1, 0], material: 'steel', color: '#2b2d5e' },
    { id: 'hublight', shape: 'sphere', size: [0.35], at: [0, 2.2, 0], material: 'light', color: '#ffe9a8' },
  ];
  const motion = { hub: t => ({ ry: kit.turning(t, run, 0.55) }) };
  const seats = [];
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * 2 * kit.PI, aid = 'arm' + i;
    parts.push({ id: aid, on: 'hub', shape: 'beam', size: [2.5 * Math.cos(a), 0, 2.5 * Math.sin(a), 0.18], at: [0, 0.4, 0], material: 'steel', color: '#f6c945' });
    parts.push({ id: 'pivot' + i, on: 'hub', shape: 'cylinder', size: [0.3, 0.3, 0.5], at: [2.5 * Math.cos(a), 0.4, 2.5 * Math.sin(a)], material: 'steel', color: '#868e96' });
    motion['pivot' + i] = t => ({ ry: -kit.turning(t, run, 1.1) });
    for (let j = 0; j < 3; j++) {
      const b = j / 3 * 2 * kit.PI, cid = 'car' + i + '_' + j;
      parts.push({ id: cid, on: 'pivot' + i, shape: 'cylinder', size: [0.85, 0.95, 1.1], at: [2 * Math.cos(b), 0.3, 2 * Math.sin(b)], material: 'fiberglass', color: ['#e23b3b', '#4dabf7', '#94d82d'][j] });
      seats.push({ part: cid, at: [0, 0.4, 0], n: 3 });
    }
  }
  return {
    kind: 'machine', type: 'flat', name: 'Star Twist',
    blurb: 'Nine cars on three whirling arms: the constellation spins one way, the cars the other, and nobody rides a straight line.',
    cycle: { run, load: 45 }, parts, motion, seats
  };
}
