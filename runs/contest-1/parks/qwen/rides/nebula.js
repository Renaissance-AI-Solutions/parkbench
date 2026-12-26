export default function (kit) {
  // Voyage to the Nebula: slow boats through a hall of worlds, from Earth to the nebula and home.
  const t = kit.pen({ at: [0, 1.2, 0] });
  t.as('station', 1.8, t => t.straight(20))
   .straight(12)
   .turn(90, 8)
   .straight(10)
   .turn(90, 8)
   .straight(44)
   .turn(90, 8)
   .straight(10)
   .turn(90, 8)
   .close();
  const props = [
    { id: 'earth', shape: 'sphere', size: [2.6], at: [30, 3.4, -8], material: 'fiberglass', color: '#3b7dd8' },
    { id: 'moon', shape: 'sphere', size: [1.1], at: [38, 4.6, -12], material: 'fiberglass', color: '#ced4da' },
    { id: 'mars', shape: 'sphere', size: [1.7], at: [44, 3, -30], material: 'fiberglass', color: '#d9480f' },
    { id: 'jupiter', shape: 'sphere', size: [3.4], at: [24, 4.4, -42], material: 'fiberglass', color: '#e8a87c' },
    { id: 'jupring', shape: 'ring', size: [4.6, 0.18], at: [24, 4.4, -42], rot: [1.35, 0, 0.3], material: 'fiberglass', color: '#f1d6b8' },
    { id: 'saturn', shape: 'sphere', size: [2.6], at: [2, 3.8, -40], material: 'fiberglass', color: '#e6c07b' },
    { id: 'satring', shape: 'ring', size: [4.2, 0.35], at: [2, 3.8, -40], rot: [1.2, 0, -0.2], material: 'fiberglass', color: '#d9b26f' },
    { id: 'nebulacore', shape: 'sphere', size: [2.2], at: [-18, 4, -28], material: 'light', color: '#b197fc' },
    { id: 'nebula1', shape: 'sphere', size: [3.2], at: [-22, 4.5, -22], material: 'fabric', color: '#845ef7' },
    { id: 'nebula2', shape: 'sphere', size: [2.6], at: [-14, 5, -34], material: 'fabric', color: '#5f3dc4' },
    { id: 'nebula3', shape: 'sphere', size: [2.2], at: [-24, 3.2, -34], material: 'fabric', color: '#da77f2' },
    { id: 'rocket', shape: 'cylinder', size: [0.8, 0.8, 5], at: [12, 3.7, -26], material: 'fiberglass', color: '#f2f2f2' },
    { id: 'rocketnose', shape: 'cone', size: [0.8, 1.6], at: [12, 7, -26], material: 'fiberglass', color: '#e23b3b' },
    { id: 'comet', shape: 'sphere', size: [0.9], at: [-8, 5.5, -10], material: 'light', color: '#9ad7ff' },
    { id: 'pluto', shape: 'sphere', size: [0.8], at: [-12, 3, -38], material: 'fiberglass', color: '#dee2e6' },
    { id: 'aurora1', shape: 'beam', size: [16, 0, 0, 0.7], at: [-24, 8, -16], rot: [0, 0.4, 0.15], material: 'fabric', color: '#63e6be' },
    { id: 'aurora2', shape: 'beam', size: [14, 0, 0, 0.5], at: [-22, 8.6, -20], rot: [0, 0.5, -0.1], material: 'fabric', color: '#96f2d7' },
    { id: 'milkyway', shape: 'beam', size: [40, 0, 0, 1.1], at: [-20, 9, -30], rot: [0, 0.3, 0.08], material: 'fabric', color: '#e5dbff' },
  ];
  const rnd = kit.random;
  for (let i = 0; i < 66; i++) {
    const x = -26 + rnd() * 72, z = -4 - rnd() * 42, y = 5 + rnd() * 3.5;
    props.push({ id: 'star' + i, shape: 'sphere', size: [0.12 + rnd() * 0.12], at: [x, y, z], material: 'light', color: i % 4 ? '#fff3bf' : '#a5d8ff' });
  }
  return {
    kind: 'track', type: 'dark', name: 'Voyage to the Nebula',
    blurb: 'Leave Earth by boat, sail past Mars, Jupiter and Saturn under a ceiling of stars, and drift home through a violet nebula.',
    ...t.done(),
    train: { cars: 1, rows: 2, seats: 4, length: 3.4, count: 20 },
    colors: { rail: '#5f3dc4', support: '#343a40', car: '#e599f7', trim: '#f6c945' },
    building: { color: '#2b2d5e', height: 10 },
    props
  };
}