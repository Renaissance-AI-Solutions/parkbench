export default function (kit) {
  // Pendulum Run: compact family coaster tucked cleanly in SW Lawn (world x: 16..154, z: 274..346)
  // Placed at [96, 276], turn 0 -> station at [79..96, 276], ~24 m from sw_lawn [112, 255]
  const t = kit.pen({ at: [0, 2.5, 0], heading: 180 });
  t.as('station', 1.8, t => t.straight(17))
   .as('lift', 3.5, t => t.to(15.2, 24, 9.5))
   .turn(180, 9.5)
   .to(3.8, 30, 11)
   .hill(10.0, 25, 9.5)
   .as('brake', 9.0, t => t.straight(7))
   .hill(7.2, 22, 9)
   .turn(180, 9.5)
   .to(2.5, 18, 9.5)
   .as('brake', 2.4, t => t.straight(14))
   .close(0.75);

  const props = [
    { id: 'arch1', shape: 'ring', size: [4.0, 0.24], at: [-12, 4.5, 0], rot: [0, kit.PI / 2, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'arch2', shape: 'ring', size: [4.0, 0.24], at: [-48, 7.5, 24], rot: [0, kit.PI / 2, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'tower1', shape: 'cylinder', size: [1.3, 1.7, 10.5], at: [-34, 5.25, 14], material: 'fiberglass', color: '#1b365d' },
    { id: 'orb1', shape: 'sphere', size: [1.5], at: [-34, 11.8, 14], material: 'light', color: '#ffd43b' },
    { id: 'roof', shape: 'box', size: [19, 0.4, 7], at: [-9, 6.0, 0], material: 'fabric', color: '#1b365d' }
  ];

  return {
    kind: 'track',
    type: 'family',
    name: 'Pendulum Run',
    blurb: 'A breezy family coaster weaving through sunlit brass arches and garden hills.',
    ...t.done(),
    train: { cars: 7, rows: 2, seats: 2, length: 2.0, count: 3 },
    colors: { rail: '#d4a024', support: '#1b365d', car: '#e85d3f', trim: '#f4ede1' },
    props
  };
}
