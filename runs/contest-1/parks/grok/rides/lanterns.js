// The Lanterns — a slow carousel. Rider speed stays under 4 m/s, so there is no height rule.
export default function (kit) {
  const run = 80;
  const parts = [
    { id: 'deck', shape: 'cylinder', size: [7.2, 7.2, 0.45], at: [0, 0.55, 0], material: 'timber', color: '#e7d3a1' },
    { id: 'roof', on: 'deck', shape: 'cone', size: [7.6, 3.2], at: [0, 4.2, 0], material: 'fabric', color: '#f0a202' },
    { id: 'pole', on: 'deck', shape: 'cylinder', size: [0.28, 0.28, 4.2], at: [0, 2.2, 0], material: 'steel', color: '#f6efe2', wall: 0.02 }
  ];
  const motion = { deck: t => ({ ry: kit.turning(t, run, 0.42, 8) }) };
  const seats = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * Math.PI;
    const id = 'bench' + i;
    parts.push({
      id, on: 'deck', shape: 'box', size: [1.8, 0.9, 0.85],
      at: [5.2 * Math.cos(a), 0.7, 5.2 * Math.sin(a)],
      material: 'timber', color: '#ff6b4a'
    });
    seats.push({ part: id, at: [0, 0.25, 0], n: 3 });
  }
  for (let i = 0; i < 8; i++) parts.push({
    id: 'glim' + i, on: 'deck', shape: 'sphere', size: [0.28],
    at: [6.2 * Math.cos(i / 8 * 2 * kit.PI), 3.6, 6.2 * Math.sin(i / 8 * 2 * kit.PI)],
    material: 'light', color: '#fff1c9'
  });
  return {
    kind: 'machine', type: 'family', name: 'The Lanterns',
    blurb: 'A timber carousel under a saffron canopy. Slow enough for the smallest children.',
    cycle: { run, load: 40 }, parts, motion, seats
  };
}
