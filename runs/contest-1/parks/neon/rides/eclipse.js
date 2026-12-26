export default function (kit) {
  // Eclipse Hybrid: 46 m RMC-style steel-on-timber airtime & corkscrew coaster in NE (world x: 325..406, z: 12..145)
  // Placed at [344, 126], turn 0 -> heading 90 (-z)
  const t = kit.pen({ at: [0, 2.8, 0], heading: 90 });
  t.as('station', 1.8, t => t.straight(16))
   .as('lift', 5.2, t => t.to(44.5, 52, 11))
   .turn(-180, 9.5)
   .to(5.5, 64, 20)
   .to(24.0, 48, 16)
   .turn(180, 9.5)
   .to(8.0, 46, 17)
   .corkscrew(6.5, 50)
   .to(19.0, 34, 15)
   .turn(180, 9.5)
   .as('brake', 9.0, t => t.straight(10))
   .to(2.8, 28, 12)
   .as('brake', 3.5, t => t.straight(18));
  const w1 = t.where();
  const rem = Math.max(2, 6 - w1.at[2]);
  if (rem > 2) t.straight(rem);
  const w2 = t.where();
  const rTurn = Math.max(7.5, Math.min(14, Math.abs(w2.at[0]) / 2.8));
  t.turn(-180, rTurn)
   .as('brake', 2.4, t => t.close(0.5));

  const props = [
    { id: 'st_roof', shape: 'box', size: [7.5, 0.4, 18], at: [0, 6.6, -8], material: 'fabric', color: '#1b365d' },
    { id: 'crest_ring', shape: 'ring', size: [4.2, 0.25], at: [0, 5.2, -18], rot: [0, 0, 0], material: 'fiberglass', color: '#d4a024' }
  ];

  return {
    kind: 'track',
    type: 'hybrid',
    name: 'Eclipse Hybrid',
    blurb: 'A 46-metre steel-on-timber airtime machine with a 64-degree plunge and zero-gravity corkscrew.',
    ...t.done(),
    train: { cars: 7, rows: 2, seats: 2, length: 2.0, count: 3 },
    colors: { rail: '#e85d3f', support: '#8c6239', car: '#1b365d', trim: '#d4a024' },
    props
  };
}
