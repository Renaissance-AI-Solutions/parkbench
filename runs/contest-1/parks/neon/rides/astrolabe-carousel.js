export default function (kit) {
  const run = 75;
  const parts = [];
  const motion = {};
  const seats = [];

  // Stepped base plinth and central brass astrolabe column
  parts.push(
    { id: 'plinth', shape: 'cylinder', size: [10.0, 10.3, 0.25], at: [0, 0.125, 0], material: 'concrete', color: '#e6dfd3' },
    { id: 'core_col', shape: 'cylinder', size: [1.3, 1.5, 7.6], at: [0, 4.0, 0], material: 'steel', color: '#1b365d', wall: 0.01 },
    { id: 'core_band', shape: 'cylinder', size: [1.65, 1.65, 0.7], at: [0, 3.6, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'crown_hub', shape: 'sphere', size: [0.95], at: [0, 8.7, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'crown_ring_a', shape: 'ring', size: [1.9, 0.12], at: [0, 8.7, 0], rot: [0.4, 0, 0], material: 'steel', color: '#d4a024', wall: 0.008 },
    { id: 'crown_ring_b', shape: 'ring', size: [1.45, 0.1], at: [0, 8.7, 0], rot: [0, 1.57, 0.45], material: 'steel', color: '#e85d3f', wall: 0.008 }
  );

  // Rotating carousel deck & scalloped canopy
  parts.push(
    { id: 'deck', shape: 'cylinder', size: [9.4, 9.4, 0.22], at: [0, 0.45, 0], material: 'timber', color: '#b5844c' },
    { id: 'canopy_roof', on: 'deck', shape: 'cone', size: [9.8, 2.7], at: [0, 6.75, 0], material: 'fabric', color: '#1b365d' },
    { id: 'canopy_finial', on: 'deck', shape: 'cone', size: [3.6, 1.2], at: [0, 7.6, 0], material: 'fiberglass', color: '#d4a024' }
  );

  // 8 perimeter brass columns + fascia beams + warm lanterns
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * kit.PI;
    const b = ((i + 1) / 8) * 2 * kit.PI;
    const r = 9.1;
    const x1 = r * Math.cos(a), z1 = r * Math.sin(a);
    const x2 = r * Math.cos(b), z2 = r * Math.sin(b);
    parts.push(
      { id: 'col' + i, on: 'deck', shape: 'cylinder', size: [0.12, 0.14, 4.8], at: [x1, 2.55, z1], material: 'steel', color: '#d4a024', wall: 0.006 },
      { id: 'fascia' + i, on: 'deck', shape: 'beam', size: [x2 - x1, 0, z2 - z1, 0.34], at: [x1, 5.15, z1], material: 'fiberglass', color: i % 2 === 0 ? '#d4a024' : '#e85d3f' },
      { id: 'lamp' + i, on: 'deck', shape: 'sphere', size: [0.24], at: [x1 * 1.03, 4.75, z1 * 1.03], material: 'light', color: '#fff3bf' }
    );
  }

  // 16 celestial carriages in two concentric rings (8 outer, 8 inner) -> 64 seats
  const totalCarriages = 16;
  for (let i = 0; i < totalCarriages; i++) {
    const outer = i % 2 === 0;
    const r = outer ? 7.5 : 4.8;
    const a = (i / totalCarriages) * 2 * kit.PI;
    const cx = r * Math.cos(a), cz = r * Math.sin(a);
    const id = 'car' + i;
    const col = i % 3 === 0 ? '#e85d3f' : i % 3 === 1 ? '#f4ede1' : '#2c5aa0';
    parts.push(
      { id, on: 'deck', shape: 'box', size: [1.5, 0.85, 1.75], at: [cx, 0.9, cz], rot: [0, -a, 0], material: 'fiberglass', color: col },
      { id: 'pole' + i, on: id, shape: 'cylinder', size: [0.05, 0.05, 3.9], at: [0, 2.0, 0], material: 'steel', color: '#d4a024', wall: 0.005 },
      { id: 'crest' + i, on: id, shape: 'sphere', size: [0.2], at: [0, 0.7, 0.72], material: 'light', color: '#ffd43b' }
    );
    const phase = outer ? 0 : kit.PI;
    motion[id] = t => {
      const s = kit.swell(t, run, 8);
      return { y: 0.35 * s * Math.sin((2 * kit.PI * 5 * t) / run + phase) };
    };
    seats.push({ part: id, at: [0, 0.45, 0], n: 4 });
  }

  motion.deck = t => ({ ry: kit.turning(t, run, 0.44, 8) });
  motion.crown_ring_a = t => ({ ry: kit.turning(t, run, -0.8, 6) });
  motion.crown_ring_b = t => ({ ry: kit.turning(t, run, 1.1, 6) });

  return {
    kind: 'machine',
    type: 'family',
    name: 'Astrolabe Carousel',
    blurb: 'Sixteen gilded celestial chariots glide beneath an astronomical canopy.',
    cycle: { run, load: 52 },
    parts,
    motion,
    seats
  };
}
