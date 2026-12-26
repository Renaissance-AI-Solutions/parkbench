export default function (kit) {
  // Aether Aqueduct: Two-drop solar aqueduct flume on the north shore above the lake
  // Placed at [190, 62], turn 0 -> world x in [24, 212], z in [12, 66]
  const t = kit.pen({ at: [0, 2.2, 0], heading: 180 });
  t.as('station', 1.4, t => t.straight(16))
   .as('lift', 3.4, t => t.to(13.5, 22, 10))
   .straight(8)
   .turn(-180, 7.5)
   .to(3.8, 30, 12)
   .straight(14)
   .turn(180, 8.5)
   .as('lift', 3.6, t => t.to(26.5, 24, 12))
   .straight(6)
   .turn(180, 9.5)
   .to(2.4, 40, 16)
   .straight(12)
   .as('brake', 2.2, t => t.straight(26))
   .close(0.75);

  const props = [
    { id: 'aqueduct_a', shape: 'box', size: [5.5, 11, 3.2], at: [-25, 5.5, -24], material: 'fiberglass', color: '#e6dfd3' },
    { id: 'aqueduct_b', shape: 'box', size: [5.5, 17, 3.2], at: [-72, 8.5, -36], material: 'fiberglass', color: '#e6dfd3' },
    { id: 'waterwheel', shape: 'ring', size: [4.2, 0.32], at: [-14, 4.8, -12], rot: [0, 0, 0], material: 'timber', color: '#9c6f44' },
    { id: 'splash_arch', shape: 'ring', size: [4.4, 0.28], at: [-20, 5.2, -1], rot: [0, kit.PI / 2, 0], material: 'fiberglass', color: '#d4a024' },
    { id: 'lantern1', shape: 'sphere', size: [0.85], at: [-25, 11.8, -24], material: 'light', color: '#63e6be' },
    { id: 'lantern2', shape: 'sphere', size: [0.85], at: [-72, 17.8, -36], material: 'light', color: '#ffd43b' },
    { id: 'station_canopy', shape: 'box', size: [18, 0.35, 7.0], at: [-8, 5.6, 0], material: 'fabric', color: '#1b365d' }
  ];

  return {
    kind: 'track',
    type: 'water',
    name: 'Aether Aqueduct',
    blurb: 'A two-drop solar aqueduct flume plunging 26 metres into a shimmering splashdown.',
    ...t.done(),
    train: { cars: 1, rows: 3, seats: 4, length: 3.4, count: 16 },
    colors: { rail: '#339af0', support: '#d8d1c5', car: '#e85d3f', trim: '#d4a024' },
    props
  };
}
