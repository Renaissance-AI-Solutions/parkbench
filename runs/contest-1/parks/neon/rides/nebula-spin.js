export default function (kit) {
  const run = 70;
  const parts = [];
  const motion = {};
  const seats = [];

  // Base plinth and planetary turntable
  parts.push(
    { id: 'base', shape: 'cylinder', size: [9.0, 9.3, 0.25], at: [0, 0.125, 0], material: 'concrete', color: '#e6dfd3' },
    { id: 'deck', shape: 'cylinder', size: [8.5, 8.5, 0.3], at: [0, 0.45, 0], material: 'steel', color: '#1b365d', wall: 0.01 },
    { id: 'sun_ped', on: 'deck', shape: 'cylinder', size: [1.1, 1.4, 3.6], at: [0, 1.9, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'sun_orb', on: 'deck', shape: 'sphere', size: [1.3], at: [0, 4.3, 0], material: 'light', color: '#ffd43b' },
    { id: 'sun_ring', on: 'deck', shape: 'ring', size: [2.1, 0.12], at: [0, 4.3, 0], rot: [0.5, 0, 0], material: 'steel', color: '#e85d3f', wall: 0.008 }
  );

  // 3 orbital sub-discs, each carrying 4 spinning nebula capsules (12 capsules x 4 seats = 48 seats)
  const podCols = ['#e85d3f', '#4dabf7', '#d4a024', '#f4ede1'];
  for (let s = 0; s < 3; s++) {
    const sa = (s / 3) * 2 * kit.PI;
    const subId = 'sub' + s;
    parts.push(
      { id: subId, on: 'deck', shape: 'cylinder', size: [3.2, 3.2, 0.22], at: [4.8 * Math.cos(sa), 0.28, 4.8 * Math.sin(sa)], material: 'fiberglass', color: '#2c5aa0' },
      { id: 'scol' + s, on: subId, shape: 'cylinder', size: [0.35, 0.45, 1.6], at: [0, 0.85, 0], material: 'fiberglass', color: '#d4a024' },
      { id: 'slgt' + s, on: subId, shape: 'sphere', size: [0.35], at: [0, 1.85, 0], material: 'light', color: '#fff3bf' }
    );
    motion[subId] = t => ({ ry: kit.turning(t, run, -0.75, 10) });

    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * 2 * kit.PI;
      const cid = `pod_${s}_${c}`;
      parts.push(
        { id: cid, on: subId, shape: 'cylinder', size: [1.15, 0.85, 1.05], at: [2.05 * Math.cos(ca), 0.65, 2.05 * Math.sin(ca)], material: 'fiberglass', color: podCols[c] },
        { id: `rim_${s}_${c}`, on: cid, shape: 'ring', size: [1.18, 0.08], at: [0, 0.45, 0], rot: [kit.PI / 2, 0, 0], material: 'steel', color: '#d4a024', wall: 0.005 }
      );
      motion[cid] = t => ({ ry: kit.turning(t, run, 1.1, 8) });
      seats.push({ part: cid, at: [0, 0.15, 0], n: 4 });
    }
  }

  motion.deck = t => ({ ry: kit.turning(t, run, 0.42, 10) });
  motion.sun_ring = t => ({ ry: kit.turning(t, run, -1.0, 8) });

  return {
    kind: 'machine',
    type: 'family',
    name: 'Nebula Spinners',
    blurb: 'Twelve orbital capsules dance across three counter-rotating planetary discs.',
    cycle: { run, load: 44 },
    parts,
    motion,
    seats
  };
}
