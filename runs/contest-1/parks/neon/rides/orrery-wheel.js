export default function (kit) {
  const run = 210;
  const hubY = 34.5;
  const R = 29.5;
  const rInner = 21.5;
  const parts = [];
  const motion = {};
  const seats = [];

  // Four foundation piers & loading deck
  parts.push(
    { id: 'pier_fl', shape: 'box', size: [3.6, 1.6, 3.6], at: [-13, 0.8, 5.5], material: 'concrete', color: '#d8d1c5' },
    { id: 'pier_fr', shape: 'box', size: [3.6, 1.6, 3.6], at: [13, 0.8, 5.5], material: 'concrete', color: '#d8d1c5' },
    { id: 'pier_bl', shape: 'box', size: [3.6, 1.6, 3.6], at: [-13, 0.8, -5.5], material: 'concrete', color: '#d8d1c5' },
    { id: 'pier_br', shape: 'box', size: [3.6, 1.6, 3.6], at: [13, 0.8, -5.5], material: 'concrete', color: '#d8d1c5' },
    { id: 'deck', shape: 'box', size: [15, 0.8, 7.5], at: [0, 0.4, 0], material: 'concrete', color: '#e6dfd3' },
    { id: 'canopy', shape: 'box', size: [13, 0.25, 4.5], at: [0, 3.5, 5.5], material: 'fabric', color: '#1b365d' }
  );

  // Twin A-frame steel legs supporting the central axle
  parts.push(
    { id: 'leg_fl', shape: 'beam', size: [13, hubY - 1.2, -2.5, 0.6], at: [-13, 1.2, 5.5], material: 'steel', color: '#1b365d', wall: 0.016 },
    { id: 'leg_fr', shape: 'beam', size: [-13, hubY - 1.2, -2.5, 0.6], at: [13, 1.2, 5.5], material: 'steel', color: '#1b365d', wall: 0.016 },
    { id: 'leg_bl', shape: 'beam', size: [13, hubY - 1.2, 2.5, 0.6], at: [-13, 1.2, -5.5], material: 'steel', color: '#1b365d', wall: 0.016 },
    { id: 'leg_br', shape: 'beam', size: [-13, hubY - 1.2, 2.5, 0.6], at: [13, 1.2, -5.5], material: 'steel', color: '#1b365d', wall: 0.016 },
    { id: 'tie_f', shape: 'beam', size: [14, 0, 0, 0.3], at: [-7, 16.5, 4.2], material: 'steel', color: '#d4a024', wall: 0.012 },
    { id: 'tie_b', shape: 'beam', size: [14, 0, 0, 0.3], at: [-7, 16.5, -4.2], material: 'steel', color: '#d4a024', wall: 0.012 },
    { id: 'axle', shape: 'cylinder', size: [1.1, 1.1, 7.2], at: [0, hubY, 0], rot: [kit.PI / 2, 0, 0], material: 'steel', color: '#d4a024', wall: 0.022 }
  );

  // Clean unrotated rotor parent at hubY for pure Z-axis rotation
  parts.push(
    { id: 'rotor', shape: 'sphere', size: [0.8], at: [0, hubY, 0], material: 'steel', color: '#d4a024', wall: 0.015 },
    { id: 'wheel_hub', on: 'rotor', shape: 'cylinder', size: [2.8, 2.8, 3.0], at: [0, 0, 0], rot: [kit.PI / 2, 0, 0], material: 'steel', color: '#d4a024', wall: 0.014 },
    { id: 'sun_front', on: 'rotor', shape: 'sphere', size: [1.6], at: [0, 0, 1.9], material: 'light', color: '#ffd43b' },
    { id: 'sun_back', on: 'rotor', shape: 'sphere', size: [1.6], at: [0, 0, -1.9], material: 'light', color: '#ffd43b' }
  );

  // 24 spokes, 24-segment polygonal front/back rims, and 24 glazed 8-seat gondolas (192 seats)
  const nGondolas = 24;
  for (let i = 0; i < nGondolas; i++) {
    const a = (i / nGondolas) * 2 * kit.PI;
    const b = ((i + 1) / nGondolas) * 2 * kit.PI;
    const gx = R * Math.cos(a), gy = R * Math.sin(a);
    const nx = R * Math.cos(b), ny = R * Math.sin(b);
    const ix = rInner * Math.cos(a), iy = rInner * Math.sin(a);
    const inx = rInner * Math.cos(b), iny = rInner * Math.sin(b);

    // Outer & inner rim segments (exact polygonal bounds -> no corner overhang)
    parts.push(
      { id: 'rf' + i, on: 'rotor', shape: 'beam', size: [nx - gx, ny - gy, 0, 0.36], at: [gx, gy, 1.35], material: 'steel', color: '#d4a024', wall: 0.014 },
      { id: 'rb' + i, on: 'rotor', shape: 'beam', size: [nx - gx, ny - gy, 0, 0.36], at: [gx, gy, -1.35], material: 'steel', color: '#d4a024', wall: 0.014 },
      { id: 'irf' + i, on: 'rotor', shape: 'beam', size: [inx - ix, iny - iy, 0, 0.24], at: [ix, iy, 1.1], material: 'steel', color: '#1b365d', wall: 0.01 },
      { id: 'irb' + i, on: 'rotor', shape: 'beam', size: [inx - ix, iny - iy, 0, 0.24], at: [ix, iy, -1.1], material: 'steel', color: '#1b365d', wall: 0.01 },
      { id: 'spkf' + i, on: 'rotor', shape: 'beam', size: [gx, gy, 0.3, 0.12], at: [0, 0, 1.05], material: 'steel', color: '#f1ebe1', wall: 0.008 },
      { id: 'spkb' + i, on: 'rotor', shape: 'beam', size: [gx, gy, -0.3, 0.12], at: [0, 0, -1.05], material: 'steel', color: '#f1ebe1', wall: 0.008 }
    );

    if (i % 2 === 0) {
      parts.push({ id: 'rl' + i, on: 'rotor', shape: 'sphere', size: [0.35], at: [gx * 0.96, gy * 0.96, 1.7], material: 'light', color: '#ffe066' });
    }

    const gid = 'gon' + i;
    const accent = i % 3 === 0 ? '#e85d3f' : i % 3 === 1 ? '#1b365d' : '#d4a024';
    parts.push(
      { id: gid, on: 'rotor', shape: 'box', size: [2.05, 2.2, 2.05], at: [gx, gy, 0], material: 'glass', color: '#cfe8f3' },
      { id: 'gcap' + i, on: gid, shape: 'box', size: [2.2, 0.32, 2.2], at: [0, 1.15, 0], material: 'fiberglass', color: accent },
      { id: 'gflr' + i, on: gid, shape: 'box', size: [2.15, 0.28, 2.15], at: [0, -1.1, 0], material: 'fiberglass', color: '#1b365d' }
    );
    motion[gid] = t => ({ rz: -kit.turning(t, run, 0.032, 16) });
    seats.push({ part: gid, at: [0, -0.5, 0], n: 8 });
  }

  motion.rotor = t => ({ rz: kit.turning(t, run, 0.032, 16) });

  return {
    kind: 'machine',
    type: 'wheel',
    name: 'Celestial Orrery Wheel',
    blurb: 'A 65-metre brass observation wheel mirrored in the Meridian basin.',
    cycle: { run, load: 116 },
    parts,
    motion,
    seats
  };
}
