export default function (kit) {
  const run = 75;
  const pivotY = 23.0;
  const armL = 19.2;
  const parts = [];
  const motion = {};
  const seats = [];

  // Heavy foundation pads and loading platform
  parts.push(
    { id: 'pad_fl', shape: 'box', size: [3.2, 1.4, 3.2], at: [-9.5, 0.7, 7.0], material: 'concrete', color: '#d8d1c5' },
    { id: 'pad_fr', shape: 'box', size: [3.2, 1.4, 3.2], at: [9.5, 0.7, 7.0], material: 'concrete', color: '#d8d1c5' },
    { id: 'pad_bl', shape: 'box', size: [3.2, 1.4, 3.2], at: [-9.5, 0.7, -7.0], material: 'concrete', color: '#d8d1c5' },
    { id: 'pad_br', shape: 'box', size: [3.2, 1.4, 3.2], at: [9.5, 0.7, -7.0], material: 'concrete', color: '#d8d1c5' },
    { id: 'deck', shape: 'cylinder', size: [6.2, 6.5, 0.4], at: [0, 0.2, 0], material: 'concrete', color: '#e6dfd3' }
  );

  // Quad steel A-frame legs supporting the high pivot gantry
  parts.push(
    { id: 'leg_fl', shape: 'beam', size: [8.5, pivotY - 1.0, -5.0, 0.58], at: [-9.5, 1.0, 7.0], material: 'steel', color: '#1b365d', wall: 0.018 },
    { id: 'leg_fr', shape: 'beam', size: [-8.5, pivotY - 1.0, -5.0, 0.58], at: [9.5, 1.0, 7.0], material: 'steel', color: '#1b365d', wall: 0.018 },
    { id: 'leg_bl', shape: 'beam', size: [8.5, pivotY - 1.0, 5.0, 0.58], at: [-9.5, 1.0, -7.0], material: 'steel', color: '#1b365d', wall: 0.018 },
    { id: 'leg_br', shape: 'beam', size: [-8.5, pivotY - 1.0, 5.0, 0.58], at: [9.5, 1.0, -7.0], material: 'steel', color: '#1b365d', wall: 0.018 },
    { id: 'hub_box', shape: 'cylinder', size: [1.6, 1.6, 5.4], at: [0, pivotY, 0], rot: [kit.PI / 2, 0, 0], material: 'steel', color: '#d4a024', wall: 0.018 },
    { id: 'hub_lamp_f', shape: 'sphere', size: [0.65], at: [0, pivotY, 3.1], material: 'light', color: '#ffd43b' },
    { id: 'hub_lamp_b', shape: 'sphere', size: [0.65], at: [0, pivotY, -3.1], material: 'light', color: '#ffd43b' }
  );

  // Swinging pendulum arm + counterweight + rotating 40-seat astrolabe gondola ring
  parts.push(
    { id: 'arm', shape: 'cylinder', size: [0.7, 0.9, 1.0], at: [0, pivotY, 0], material: 'steel', color: '#d4a024', wall: 0.016 },
    { id: 'shaft', on: 'arm', shape: 'beam', size: [0, -armL, 0, 0.55], at: [0, 0, 0], material: 'steel', color: '#e85d3f', wall: 0.016 },
    { id: 'counter', on: 'arm', shape: 'box', size: [2.2, 2.8, 2.2], at: [0, 5.2, 0], material: 'fiberglass', color: '#1b365d' },
    { id: 'cbeam', on: 'arm', shape: 'beam', size: [0, 4.2, 0, 0.45], at: [0, 0, 0], material: 'steel', color: '#d4a024', wall: 0.014 },
    { id: 'gondola', on: 'arm', shape: 'cylinder', size: [4.5, 4.3, 0.7], at: [0, -armL, 0], material: 'steel', color: '#1b365d', wall: 0.014 },
    { id: 'g_rim', on: 'gondola', shape: 'cylinder', size: [4.8, 4.6, 0.45], at: [0, 0.2, 0], material: 'fiberglass', color: '#d4a024' }
  );

  // 8 radial seating pods around the gondola (5 seats each = 40 seats)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * kit.PI;
    const pid = 'seat' + i;
    parts.push(
      { id: pid, on: 'gondola', shape: 'box', size: [2.6, 1.3, 1.3], at: [4.2 * Math.cos(a), 0.75, 4.2 * Math.sin(a)], rot: [0, -a + kit.PI / 2, 0], material: 'fiberglass', color: i % 2 === 0 ? '#e85d3f' : '#f4ede1' },
      { id: 'gl' + i, on: 'gondola', shape: 'sphere', size: [0.22], at: [4.8 * Math.cos(a), 0.1, 4.8 * Math.sin(a)], material: 'light', color: '#ffe066' }
    );
    seats.push({ part: pid, at: [0, 0.2, 0.2], n: 5 });
  }

  // Smooth swinging up to 108 deg (1.88 rad) at ~0.62 rad/s (7 full oscillations in 75 s -> ends cleanly at 0!)
  motion.arm = t => {
    const env = kit.swell(t, run, 16);
    const omega = (2 * kit.PI * 7) / run; // 0.586 rad/s
    return { rz: 1.88 * env * Math.sin(omega * t) };
  };
  motion.gondola = t => ({ ry: kit.turning(t, run, 0.72, 12) });

  return {
    kind: 'machine',
    type: 'flat',
    name: 'Perihelion Pendulum',
    blurb: 'A giant clockwork gyro-swing arcs 40 riders over 33 metres skyward.',
    cycle: { run, load: 40 },
    parts,
    motion,
    seats
  };
}
