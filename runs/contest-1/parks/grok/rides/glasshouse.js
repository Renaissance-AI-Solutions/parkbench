// The Glasshouse — flat dark ride at 3 m/s, so the smallest children can ride.
export default function (kit) {
  const t = kit.pen({ at: [0, 1.6, 0] });
  t.as('station', 1.2, p => p.straight(16));
  t.as('chain', 3, p => { p.straight(42); p.turn(180, 10); p.straight(68); p.turn(180, 10); p.straight(4); });
  t.as('brake', 1.6, p => p.straight(10));
  t.close();
  const props = [];
  const colors = ['#f0a202', '#ff6b4a', '#b2f2bb', '#e8d5f2', '#fff3bf'];
  for (let i = 0; i < 10; i++) {
    props.push({ id: 'tree' + i, shape: 'cone', size: [1.5, 4.4], at: [10 + (i % 5) * 8, 2.6, -8 - Math.floor(i / 5) * 10], material: 'fiberglass', color: colors[i % colors.length] });
    props.push({ id: 'glow' + i, shape: 'sphere', size: [0.4], at: [10 + (i % 5) * 8, 5.6, -8 - Math.floor(i / 5) * 10], material: 'light', color: '#fff4d6' });
  }
  props.push({ id: 'moon', shape: 'sphere', size: [2.1], at: [28, 8.2, -14], material: 'light', color: '#f8f1e3' });
  props.push({ id: 'glass', shape: 'box', size: [18, 6, 0.2], at: [30, 4, 2], material: 'glass', color: '#d7e6f5' });
  return {
    kind: 'track', type: 'dark', name: 'The Glasshouse',
    blurb: 'A slow night conservatory: paper moths, glass fruit, and one enormous moon.',
    ...t.done(),
    train: { cars: 1, rows: 3, seats: 2, length: 3.2, count: 14 },
    colors: { rail: '#d8e2dc', support: '#1b2433', car: '#f0a202', trim: '#6b2d5b' },
    building: { color: '#c5d5e8', height: 12 },
    props
  };
}
