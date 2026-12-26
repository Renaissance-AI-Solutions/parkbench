export default function (kit) {
  // Solstice Launch: Dual-LSM multi-inversion coaster in South-East stadium (world x: 310..490, z: 266..346)
  // Upgraded to 50 m solar crest & 34 m/s (122 km/h) launch! Placed at [310, 286], turn 0
  const t = kit.pen({ at: [0, 3.0, 0], heading: 0 });
  t.as('station', 1.8, t => t.straight(16))
   .as('launch', 33.8, t => t.straight(40))
   .to(48.5, 48, 25)
   .turn(-180, 11.5)
   .to(11.5, 56, 26)
   .loop(12.5, 8.0)
   .to(24.0, 32, 22)
   .turn(-180, 11.5)
   .to(10.5, 32, 18)
   .as('launch', 24.8, t => t.straight(10))
   .corkscrew(6.5, 47)
   .to(19.0, 28, 19)
   .turn(-180, 11.5)
   .to(3.0, 22, 18)
   .as('brake', 4.5, t => t.straight(44));
  const w1 = t.where();
  const rem = Math.max(4, w1.at[0] - 10);
  t.straight(rem);
  const w2 = t.where();
  const rTurn = Math.max(8, Math.min(18, Math.abs(w2.at[2]) / 2.8));
  t.turn(-180, rTurn)
   .as('brake', 2.4, t => t.close(0.5));

  const props = [
    { id: 'st_canopy', shape: 'box', size: [18, 0.45, 7.5], at: [8, 6.8, 0], material: 'fabric', color: '#1b365d' }
  ];
  for (let i = 0; i < 7; i++) {
    props.push(
      { id: 'lring' + i, shape: 'ring', size: [3.8, 0.22], at: [19 + i * 6.5, 4.4, 0], rot: [0, kit.PI / 2, 0], material: 'fiberglass', color: i % 2 === 0 ? '#d4a024' : '#e85d3f' },
      { id: 'llgt' + i, shape: 'sphere', size: [0.32], at: [19 + i * 6.5, 8.3, 0], material: 'light', color: '#ffd43b' }
    );
  }

  return {
    kind: 'track',
    type: 'launch',
    name: 'Solstice Launch',
    blurb: 'A 122 km/h dual-LSM solar accelerator hurling riders into a 50-metre crest, giant loop, and corkscrew.',
    ...t.done(),
    train: { cars: 8, rows: 1, seats: 4, length: 1.55, count: 3 },
    colors: { rail: '#e85d3f', support: '#1b365d', car: '#d4a024', trim: '#f4ede1' },
    props
  };
}
