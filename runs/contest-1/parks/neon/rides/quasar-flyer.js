export default function (kit) {
  // Quasar Sky-Flyer: 44 m tall astronomical Star Flyer swing tower (40 seats, leans smoothly into the turn!)
  const run = 85;
  const parts = [];
  const motion = {};
  const seats = [];

  // Base pedestal & tall fluted observatory column (44 m)
  parts.push(
    { id: 'base', shape: 'cylinder', size: [5.5, 6.0, 0.45], at: [0, 0.225, 0], material: 'concrete', color: '#e6dfd3' },
    { id: 'tower', shape: 'cylinder', size: [1.15, 1.65, 42.0], at: [0, 21.4, 0], material: 'steel', color: '#1b365d', wall: 0.016 },
    { id: 'finial', shape: 'cone', size: [1.8, 3.8], at: [0, 44.3, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'beacon', shape: 'sphere', size: [0.75], at: [0, 46.5, 0], material: 'light', color: '#ffd43b' },
    { id: 'tband1', shape: 'cylinder', size: [1.8, 1.8, 0.5], at: [0, 14, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'tband2', shape: 'cylinder', size: [1.55, 1.55, 0.5], at: [0, 28, 0], material: 'fiberglass', color: '#d4a024' }
  );

  // Elevating & rotating swing crown (climbs from y=6.5 m up to y=39.5 m!)
  parts.push(
    { id: 'carriage', shape: 'cylinder', size: [2.2, 2.2, 2.0], at: [0, 6.5, 0], material: 'steel', color: '#d4a024', wall: 0.012 },
    { id: 'crown', on: 'carriage', shape: 'cylinder', size: [4.2, 3.4, 1.1], at: [0, 0.6, 0], material: 'fiberglass', color: '#1b365d' },
    { id: 'crown_cap', on: 'crown', shape: 'cone', size: [4.3, 1.6], at: [0, 1.35, 0], material: 'fabric', color: '#e85d3f' }
  );

  // Compute exact angular velocity of crown so chairs lean cleanly into centripetal acceleration!
  const ramp = 14;
  const speed = 1.15; // rad/s -> dynamic ~36 deg outward swing lean, ~1.25 g down, ~0 g lateral!
  const full = Math.max(1, Math.round(speed * (run - ramp) / (2 * kit.PI))) * 2 * kit.PI;
  const wMax = full / (run - ramp);
  const wAt = t => {
    if (t <= 0 || t >= run) return 0;
    if (t < ramp) return wMax * 0.5 * (1 - Math.cos(kit.PI * t / ramp));
    if (t > run - ramp) return wMax * 0.5 * (1 - Math.cos(kit.PI * (run - t) / ramp));
    return wMax;
  };

  motion.carriage = t => ({ y: 33.0 * kit.swell(t, run, 16) });
  motion.crown = t => ({ ry: kit.turning(t, run, speed, ramp) });

  // 20 radial swing arms + leaning dual-seat gondolas (40 seats total!)
  const nArms = 20;
  const armR = 4.2;
  const chainL = 4.6;
  for (let i = 0; i < nArms; i++) {
    const a = (i / nArms) * 2 * kit.PI;
    const hId = 'hinge' + i;
    const chId = 'chair' + i;
    // Hinge placed radially at angle a, oriented so local +X points radially OUTWARD (rot ry = -a)
    // Leaning outward around local Z axis: positive rz swings bottom (-Y) toward +X (outward)!
    // Check three.js rz: (0, -L, 0) rotated by +rz -> (L*sin(rz), -L*cos(rz), 0)! YES, +rz swings bottom outward along +X!
    parts.push(
      { id: hId, on: 'crown', shape: 'sphere', size: [0.16], at: [armR * Math.cos(a), 0.1, armR * Math.sin(a)], rot: [0, -a, 0], material: 'steel', color: '#d4a024', wall: 0.006 },
      { id: 'str' + i, on: hId, shape: 'beam', size: [0, -chainL, 0, 0.045], at: [0, 0, 0], material: 'steel', color: '#f1ebe1', wall: 0.005 },
      { id: chId, on: hId, shape: 'box', size: [1.1, 0.9, 1.35], at: [0, -chainL, 0], material: 'fiberglass', color: i % 2 === 0 ? '#e85d3f' : '#f4ede1' }
    );
    if (i % 2 === 0) {
      parts.push({ id: 'cl' + i, on: 'crown', shape: 'sphere', size: [0.22], at: [4.35 * Math.cos(a), 0.7, 4.35 * Math.sin(a)], material: 'light', color: '#ffe066' });
    }
    motion[hId] = t => {
      const w = wAt(t);
      // Approximate equilibrium lean angle: tan(phi) = w^2 * (armR + chainL * sin(phi)) / g
      let phi = 0;
      for (let k = 0; k < 3; k++) phi = Math.atan2(w * w * (armR + chainL * Math.sin(phi)), 9.81);
      return { rz: phi };
    };
    seats.push({ part: chId, at: [0, 0.1, 0], n: 2 });
  }

  return {
    kind: 'machine',
    type: 'flat',
    name: 'Quasar Sky-Flyer',
    blurb: 'Twenty brass swing chairs ascend 40 metres around an astronomical beacon.',
    cycle: { run, load: 40 },
    parts,
    motion,
    seats
  };
}
