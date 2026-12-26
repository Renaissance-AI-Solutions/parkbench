export default function (kit) {
  // Comet Halley: LSM launch out along +x, 50 m top hat, U-turn, airtime hill, corkscrew, home.
  const t = kit.pen({ at: [0, 3, 0] });
  t.as('station', 2, t => t.straight(32))
   .as('launch', 34, t => t.straight(48))
   .to(50, 50, 30)
   .to(3, 55, 26)
   .as('brake', 24, t => t.straight(32))
   .turn(180, 21)
   .hill(15, 35, 10)
   .straight(10)
   .corkscrew(5, 38)
   .straight(14)
   .corkscrew(5, 36)
   .as('brake', 15, t => t.straight(20))
   .straight(135)
   .turn(180, 14)
   .as('brake', 5, t => t.straight(26))
   .close();
  const props = [
    { id: 'nucleus', shape: 'sphere', size: [2.2], at: [185, 56, 0], material: 'fiberglass', color: '#f6c945' },
    { id: 'dome', shape: 'sphere', size: [3.5], at: [55, 3.5, 14], material: 'fiberglass', color: '#e9ecef' },
    { id: 'scope', shape: 'cylinder', size: [0.5, 0.5, 6], at: [55, 8, 14], rot: [0, 0, 0.5], material: 'steel', color: '#2b2d5e' },
    { id: 'orbitring', shape: 'ring', size: [5, 0.25], at: [55, 9, 14], rot: [1.2, 0, 0], material: 'steel', color: '#f6c945' },
    { id: 'tail1', shape: 'beam', size: [-14, 6, 0, 0.9], at: [187, 57, 0], material: 'fabric', color: '#9ad7ff' },
    { id: 'tail2', shape: 'beam', size: [-20, 9, 0, 0.5], at: [188, 58, 0], material: 'fabric', color: '#c9e9ff' },
    { id: 'gatearch', shape: 'ring', size: [6, 0.5], at: [20, 6, 0], rot: [0, 1.5708, 0], material: 'steel', color: '#2b2d5e' },
  ];
  for (let i = 0; i < 8; i++) props.push({ id: 'beacon' + i, shape: 'sphere', size: [0.35], at: [10 + i * 30, 1.2, i % 2 ? 7 : -7], material: 'light', color: '#ffe9a8' });
  return {
    kind: 'track', type: 'launch', name: 'Comet Halley',
    blurb: 'A green-gold comet on a 122 km/h magnetic launch: 50 m top hat, a weightless hill and a double corkscrew tail.',
    ...t.done(),
    train: { cars: 5, rows: 3, seats: 2, length: 3.0, count: 4 },
    colors: { rail: '#f6c945', support: '#2b2d5e', car: '#37b24d', trim: '#f2f2f2' },
    props
  };
}