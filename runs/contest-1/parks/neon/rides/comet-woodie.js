export default function (kit) {
  // Comet Timber: Classic GCI wooden twister strictly inside North-Central box (world x: 222..304, z: 14..108)
  // Placed at [288, 104], turn 0 -> heading 90 (-z), stays north of ne_lake-north_hub path!
  const t = kit.pen({ at: [0, 2.5, 0], heading: 90 });
  t.as('station', 1.8, t => t.straight(16))
   .as('lift', 4.5, t => t.to(30.0, 44, 11))
   .turn(180, 10.0)
   .to(4.5, 50, 16)
   .to(19.0, 42, 13)
   .turn(-180, 11.5)
   .to(6.0, 42, 13)
   .to(14.5, 34, 12)
   .turn(-180, 9.0)
   .as('brake', 9.0, t => t.straight(8))
   .to(2.5, 24, 12)
   .as('brake', 4.2, t => t.straight(10));
  const w1 = t.where();
  const rem = Math.max(2, 6 - w1.at[2]);
  if (rem > 2) t.straight(rem);
  const w2 = t.where();
  const rTurn = Math.max(7.5, Math.min(14, Math.abs(w2.at[0]) / 2.8));
  t.turn(180, rTurn)
   .as('brake', 2.4, t => t.close(0.5));

  const props = [
    { id: 'st_roof', shape: 'box', size: [7.5, 0.4, 18], at: [0, 6.2, -8], material: 'timber', color: '#9c6f44' },
    { id: 'banner', shape: 'box', size: [7.8, 1.1, 0.4], at: [0, 5.8, 1.0], material: 'fiberglass', color: '#d4a024' }
  ];

  return {
    kind: 'track',
    type: 'wood',
    name: 'Comet Timber',
    blurb: 'A roaring classic wooden twister packed with rolling airtime hills.',
    ...t.done(),
    train: { cars: 7, rows: 2, seats: 2, length: 2.0, count: 3 },
    colors: { rail: '#b5844c', support: '#8c6239', car: '#e85d3f', trim: '#f4ede1' },
    props
  };
}
