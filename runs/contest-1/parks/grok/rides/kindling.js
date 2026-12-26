// Kindling — launch over a single round top hat, then back down the parallel lane.
export default function (kit) {
  const t = kit.pen({ at: [0, 3, 0] });
  t.as('station', 2, p => p.straight(32));
  t.as('launch', 28, p => p.straight(50));
  t.to(24, 40, 70);
  t.turn(180, 22);
  t.to(3.1, 46, 60);
  t.straight(16);
  t.as('brake', 8, p => p.straight(30));
  t.as('brake', 3.2, p => p.straight(44));
  t.close(0.4);
  const props = [];
  for (let i = 0; i < 10; i++) props.push({ id: 'lantern' + i, shape: 'sphere', size: [0.6], at: [12 + i * 14, 8 + (i % 3), -8], material: 'light', color: '#ff6b4a' });
  for (let i = 0; i < 4; i++) props.push({ id: 'moth' + i, shape: 'sphere', size: [1.2], at: [24 + i * 28, 10, 8], material: 'fiberglass', color: '#f0a202' });
  return {
    kind: 'track', type: 'launch', name: 'Kindling',
    blurb: 'A night launch over one round top hat, then a long quiet brake through the orchard.',
    ...t.done(),
    train: { cars: 6, rows: 2, seats: 3, length: 2.2, count: 3 },
    colors: { rail: '#ff6b4a', support: '#1b2433', car: '#f0a202', trim: '#f6efe2' },
    props
  };
}
