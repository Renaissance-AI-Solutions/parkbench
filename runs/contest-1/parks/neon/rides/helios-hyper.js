export default function (kit) {
  // Helios Hypercoaster: 78-metre flagship B&M-style Steel Hyper/Giga Coaster along Far East Spine (world x: 416..488, z: 12..258)
  // Placed at [428, 204], turn 0 -> starts heading north (-z)
  const t = kit.pen({ at: [0, 3.0, 0], heading: 90 });
  t.as('station', 1.8, t => t.straight(18))
   .as('lift', 5.6, t => t.to(74.0, 47, 15))
   .turn(-180, 14.5)
   .to(7.5, 64, 34)
   .to(45.0, 47, 25)
   .turn(-180, 12.0)
   .to(12.0, 46, 24)
   .hill(35.0, 38, 24)
   .to(24.0, 30, 24)
   .turn(-180, 11.5)
   .as('brake', 12.0, t => t.straight(14))
   .to(3.0, 24, 16)
   .as('brake', 3.5, t => t.straight(40));
  const w1 = t.where();
  const rem = Math.max(2, 10 - w1.at[2]);
  if (rem > 2) t.straight(rem);
  const w2 = t.where();
  const rTurn = Math.max(9.0, Math.min(16, Math.abs(w2.at[0]) / 2.8));
  t.turn(-180, rTurn)
   .as('brake', 2.4, t => t.close(0.5));

  const props = [
    { id: 'st_roof', shape: 'box', size: [8.5, 0.45, 20], at: [0, 7.0, -9], material: 'fabric', color: '#1b365d' },
    { id: 'sun_arch', shape: 'ring', size: [4.8, 0.3], at: [0, 6.4, -20], rot: [0, 0, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'sun_light', shape: 'sphere', size: [0.8], at: [0, 11.6, -20], material: 'light', color: '#ffd43b' }
  ];

  return {
    kind: 'track',
    type: 'steel',
    name: 'Helios Hypercoaster',
    blurb: 'A 78-metre sunlit steel hypercoaster soaring at 130 km/h over giant camelback airtime hills.',
    ...t.done(),
    train: { cars: 9, rows: 1, seats: 4, length: 1.6, count: 3 },
    colors: { rail: '#d4a024', support: '#1b365d', car: '#e85d3f', trim: '#ffd43b' },
    props
  };
}
