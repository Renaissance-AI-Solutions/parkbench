export default function (kit) {
  // Zephyr Airships: 12 brass-and-coral hydraulic flying dirigibles rising up to 9.5 m on the SW lakefront!
  const run = 70;
  const parts = [];
  const motion = {};
  const seats = [];

  // Base basin & central lighthouse spire
  parts.push(
    { id: 'base', shape: 'cylinder', size: [9.5, 9.8, 0.3], at: [0, 0.15, 0], material: 'concrete', color: '#e6dfd3' },
    { id: 'hub', shape: 'cylinder', size: [1.6, 2.1, 7.2], at: [0, 3.8, 0], material: 'steel', color: '#1b365d', wall: 0.012 },
    { id: 'hub_cap', shape: 'cone', size: [2.2, 2.4], at: [0, 8.6, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'beacon', shape: 'sphere', size: [0.85], at: [0, 10.3, 0], material: 'light', color: '#ffd43b' }
  );

  // Rotating central turret carrying 12 swooping airship arms (48 seats, 0 cm height limit!)
  parts.push(
    { id: 'turret', shape: 'cylinder', size: [2.3, 2.3, 1.4], at: [0, 4.4, 0], material: 'fiberglass', color: '#d4a024' }
  );
  motion.turret = t => ({ ry: kit.turning(t, run, 0.45, 9) });

  const nShips = 12;
  const armL = 6.2;
  for (let i = 0; i < nShips; i++) {
    const a = (i / nShips) * 2 * kit.PI;
    const armId = 'arm' + i;
    const shipId = 'ship' + i;
    // Hinge placed on turret at angle a, local +X points radially outward (rot ry = -a)
    // Pitching arm UP around local Z (+rz lifts +X end upward!)
    parts.push(
      { id: armId, on: 'turret', shape: 'sphere', size: [0.22], at: [2.0 * Math.cos(a), 0, 2.0 * Math.sin(a)], rot: [0, -a, 0], material: 'steel', color: '#d4a024', wall: 0.008 },
      { id: 'bm' + i, on: armId, shape: 'beam', size: [armL, 0, 0, 0.14], at: [0, 0, 0], material: 'steel', color: '#d4a024', wall: 0.008 },
      { id: shipId, on: armId, shape: 'box', size: [1.4, 0.9, 1.8], at: [armL, 0, 0], material: 'fiberglass', color: i % 2 === 0 ? '#e85d3f' : '#2c5aa0' },
      { id: 'bal' + i, on: shipId, shape: 'sphere', size: [1.1], at: [0, 1.55, 0], material: 'fabric', color: i % 3 === 0 ? '#d4a024' : i % 3 === 1 ? '#f4ede1' : '#e85d3f' },
      { id: 'sl' + i, on: shipId, shape: 'sphere', size: [0.2], at: [0, 0.55, 0.9], material: 'light', color: '#fff3bf' }
    );
    const phase = (i % 3) * (2 * kit.PI / 3);
    const pitchAt = t => {
      const s = kit.swell(t, run, 10);
      return s * (0.28 + 0.34 * Math.sin((2 * kit.PI * 3 * t) / run + phase));
    };
    motion[armId] = t => ({ rz: pitchAt(t) });
    // Counter-rotate ship so gondola stays perfectly level!
    motion[shipId] = t => ({ rz: -pitchAt(t) });
    seats.push({ part: shipId, at: [0, 0.2, 0], n: 4 });
  }

  return {
    kind: 'machine',
    type: 'family',
    name: 'Zephyr Airships',
    blurb: 'Twelve brass-and-silk celestial dirigibles rise and dip beside the Meridian Mirror.',
    cycle: { run, load: 44 },
    parts,
    motion,
    seats
  };
}
