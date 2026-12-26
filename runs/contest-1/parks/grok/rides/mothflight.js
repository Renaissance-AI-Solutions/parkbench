// Mothflight — out-and-back steel hyper along local +x.
// Both 180° turns use R=16 so the brake comes back onto the station line.
export default function (kit) {
  const t = kit.pen({ at: [0, 3.2, 0], heading: 0 });
  t.as('station', 2.2, t => t.straight(36));
  t.as('lift', 4.5, t => {
    t.to(52, 38, 38);
    t.turn(180, 16);
  });
  t.to(3.6, 50, 64);
  t.straight(16);
  t.hill(22, 32, 72);
  t.straight(28);
  t.turn(180, 16);
  t.as('brake', 9, t => t.straight(34));
  t.as('brake', 3.2, t => t.straight(46));
  t.close(0.35);
  const props = [];
  for (let i = 0; i < 14; i++) props.push({ id: 'lantern' + i, shape: 'sphere', size: [0.65], at: [16 + i * 12, 8.5 + (i % 4) * 1.2, -7.5], material: 'light', color: '#f0a202' });
  for (let i = 0; i < 6; i++) props.push({ id: 'moth' + i, shape: 'sphere', size: [1.35], at: [28 + i * 24, 11, 7], material: 'fiberglass', color: '#ff6b4a' });
  return {
    kind: 'track', type: 'steel', name: 'Mothflight',
    blurb: 'An amber hyper coaster over the east orchard: a 52 m crest and a long weightless hill.',
    ...t.done(),
    train: { cars: 6, rows: 2, seats: 4, length: 2.5, count: 3 },
    colors: { rail: '#f0a202', support: '#243044', car: '#ff6b4a', trim: '#f6efe2' },
    props
  };
}
