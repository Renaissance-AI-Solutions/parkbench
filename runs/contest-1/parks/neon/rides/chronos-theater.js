export default function (kit) {
  const run = 180;
  const parts = [];
  const motion = {};
  const seats = [];

  // Octagonal observatory pavilion base, glazed colonnade & domed roof (height ~14.4 m)
  parts.push(
    { id: 'base', shape: 'cylinder', size: [12.5, 12.8, 0.3], at: [0, 0.15, 0], material: 'concrete', color: '#e6dfd3' },
    { id: 'dome_lower', shape: 'cylinder', size: [12.0, 12.2, 2.2], at: [0, 8.8, 0], material: 'fiberglass', color: '#1b365d' },
    { id: 'dome_roof', shape: 'cone', size: [12.2, 4.2], at: [0, 12.0, 0], material: 'fabric', color: '#1b365d' },
    { id: 'dome_crown', shape: 'sphere', size: [1.4], at: [0, 14.0, 0], material: 'fiberglass', color: '#d4a024' }
  );

  // 12 perimeter columns, glazed window panels, and warm interior lights
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * kit.PI;
    const x = 12.0 * Math.cos(a), z = 12.0 * Math.sin(a);
    parts.push(
      { id: 'pcol' + i, shape: 'cylinder', size: [0.22, 0.25, 7.6], at: [x, 4.1, z], material: 'steel', color: '#d4a024', wall: 0.008 },
      { id: 'pglz' + i, shape: 'box', size: [0.12, 5.8, 5.2], at: [11.85 * Math.cos(a + kit.PI / 12), 4.4, 11.85 * Math.sin(a + kit.PI / 12)], rot: [0, -(a + kit.PI / 12), 0], material: 'glass', color: '#c5e2f0' },
      { id: 'plgt' + i, shape: 'sphere', size: [0.28], at: [11.2 * Math.cos(a), 7.8, 11.2 * Math.sin(a)], material: 'light', color: '#ffe066' }
    );
  }

  // Rotating 216-seat panoramic amphitheater ring
  parts.push(
    { id: 'turntable', shape: 'cylinder', size: [10.4, 10.4, 0.3], at: [0, 0.55, 0], material: 'timber', color: '#9c6f44' }
  );
  motion.turntable = t => ({ ry: kit.turning(t, run, 0.14, 14) });

  // 6 curved theater seating tiers (36 seats each = 216 seats)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * kit.PI;
    const sid = 'tier' + i;
    parts.push(
      { id: sid, on: 'turntable', shape: 'box', size: [6.8, 0.9, 2.9], at: [7.6 * Math.cos(a), 0.75, 7.6 * Math.sin(a)], rot: [0, -a + kit.PI / 2, 0], material: 'fiberglass', color: i % 2 === 0 ? '#e85d3f' : '#2c5aa0' }
    );
    seats.push({ part: sid, at: [0, 0.65, 0], n: 36 });
  }

  // Central animated kinetic solar orrery stage (rises and orbits during the show!)
  parts.push(
    { id: 'stage_lift', shape: 'cylinder', size: [3.2, 3.5, 0.8], at: [0, 1.0, 0], material: 'steel', color: '#d4a024', wall: 0.01 },
    { id: 'sun_core', on: 'stage_lift', shape: 'sphere', size: [1.5], at: [0, 3.6, 0], material: 'light', color: '#ffd43b' },
    { id: 'orrery_arm', on: 'stage_lift', shape: 'cylinder', size: [0.4, 0.4, 3.2], at: [0, 2.2, 0], material: 'steel', color: '#d4a024', wall: 0.01 },
    { id: 'halo_a', on: 'stage_lift', shape: 'ring', size: [3.2, 0.12], at: [0, 3.6, 0], rot: [0.5, 0, 0], material: 'steel', color: '#d4a024', wall: 0.008 },
    { id: 'halo_b', on: 'stage_lift', shape: 'ring', size: [4.2, 0.12], at: [0, 3.6, 0], rot: [-0.4, 0.8, 0], material: 'steel', color: '#e85d3f', wall: 0.008 }
  );

  // 6 orbiting sculpted planets on brass arms
  const pCols = ['#e85d3f', '#f4ede1', '#4dabf7', '#ffd43b', '#9775fa', '#63e6be'];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * kit.PI;
    const rad = 2.6 + (i % 3) * 0.9;
    const py = 2.8 + (i % 2) * 1.4;
    parts.push(
      { id: 'parm' + i, on: 'orrery_arm', shape: 'beam', size: [rad * Math.cos(a), py - 2.2, rad * Math.sin(a), 0.08], at: [0, 0.8, 0], material: 'steel', color: '#d4a024', wall: 0.006 },
      { id: 'plan' + i, on: 'orrery_arm', shape: 'sphere', size: [0.45 + (i % 3) * 0.14], at: [rad * Math.cos(a), py, rad * Math.sin(a)], material: 'fiberglass', color: pCols[i] },
      { id: 'plmp' + i, on: 'orrery_arm', shape: 'sphere', size: [0.2], at: [rad * Math.cos(a), py + 0.65, rad * Math.sin(a)], material: 'light', color: '#fff3bf' }
    );
  }

  motion.stage_lift = t => ({ y: 1.6 * kit.swell(t, run, 20) });
  motion.orrery_arm = t => ({ ry: kit.turning(t, run, -0.55, 12) });
  motion.halo_a = t => ({ ry: kit.turning(t, run, 0.7, 10) });
  motion.halo_b = t => ({ ry: kit.turning(t, run, -0.9, 10) });

  return {
    kind: 'machine',
    type: 'show',
    name: 'Chronos Planetarium Theater',
    blurb: 'A revolving 216-seat observatory dome where a giant brass orrery rises and orbits.',
    cycle: { run, load: 128 },
    parts,
    motion,
    seats
  };
}
