export default function (kit) {
  // The Star Line: an elevated monorail circuit around the lake, 7 m up, views of everything.
  const t = kit.pen({ at: [75, 7, 0], heading: 90 });
  t.turn(90, 25)
   .as('lift', 9, t => t.straight(50))
   .turn(90, 25)
   .turn(90, 25)
   .as('station', 2, t => t.straight(26))
   .as('lift', 9, t => t.straight(24))
   .turn(90, 25)
   .close();
  const props = [];
  for (let i = 0; i < 6; i++) props.push({ id: 'lamp' + i, shape: 'sphere', size: [0.3], at: [-30 + i * 12, 9.2, 50], material: 'light', color: '#ffe9a8' });
  return {
    kind: 'track', type: 'transport', name: 'The Star Line',
    blurb: 'A quiet monorail seven metres above the water: the whole fair of the heavens slides past your window.',
    ...t.done(),
    train: { cars: 3, rows: 2, seats: 2, length: 2.4, count: 8 },
    colors: { rail: '#e9ecef', support: '#868e96', car: '#2b2d5e', trim: '#f6c945' },
    props
  };
}