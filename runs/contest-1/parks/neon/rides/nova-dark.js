export default function (kit) {
  // Nova Vault: Thrilling indoor dark ride in North-West expansion pad (world x: 16..58, z: 102..148)
  // Placed at [38, 126], turn 0 -> compact ~38 x 44 m hall (~1,700 m2)
  const cleanPts = [
    [17, 1.6, -17], [17, 1.6, -7], [17, 1.6, 3], [17, 1.8, 13], [14, 2.2, 19],
    [8, 3.0, 20], [4, 4.2, 14], [4, 5.4, 4], [4, 6.4, -6], [4, 6.8, -14],
    [0, 6.6, -19], [-6, 5.8, -17], [-7, 4.6, -8], [-7, 3.6, 2], [-7, 3.4, 12],
    [-10, 3.8, 19], [-16, 4.2, 18], [-18, 3.8, 9], [-18, 3.0, -1], [-18, 2.4, -11],
    [-16, 2.0, -18], [-9, 1.8, -20], [0, 1.7, -20], [10, 1.6, -20]
  ];

  const sections = [
    { do: 'station', from: 0.0, to: 0.09, speed: 1.6 },
    { do: 'chain', from: 0.09, to: 0.42, speed: 4.5 },
    { do: 'chain', from: 0.42, to: 0.93, speed: 5.5 },
    { do: 'brake', from: 0.93, to: 1.0, speed: 2.2 }
  ];

  // Cosmic monoliths, wormhole rings, glowing comets & crystal vault scenes
  const props = [];
  for (let i = 0; i < 6; i++) {
    const px = -12 + (i % 3) * 12;
    const pz = -9 + Math.floor(i / 3) * 18;
    props.push(
      { id: 'portal' + i, shape: 'ring', size: [3.2, 0.22], at: [px, 7.6, pz], rot: [0.3, i * 0.6, 0], material: 'fiberglass', color: i % 2 === 0 ? '#9775fa' : '#d4a024' },
      { id: 'core' + i, shape: 'sphere', size: [1.1], at: [px, 7.6, pz], material: 'light', color: i % 2 === 0 ? '#a5d8ff' : '#ffd43b' }
    );
  }
  for (let i = 0; i < 8; i++) {
    props.push(
      { id: 'mon' + i, shape: 'box', size: [1.4, 7.5, 2.2], at: [-15 + i * 4.2, 4.0, (i % 2 === 0 ? -19 : 19)], material: 'fiberglass', color: '#1b365d' },
      { id: 'veil' + i, shape: 'box', size: [0.2, 8.2, 4.5], at: [-14 + i * 4.0, 6.2, (i % 2 === 0 ? 18 : -18)], material: 'fabric', color: '#2c5aa0' },
      { id: 'glow' + i, shape: 'sphere', size: [0.4], at: [-14 + i * 4.0, 11.4, -10 + (i % 3) * 10], material: 'light', color: '#63e6be' }
    );
  }
  for (let i = 0; i < 4; i++) {
    props.push(
      { id: 'prism' + i, shape: 'cone', size: [1.5, 5.2], at: [-11 + i * 7.5, 2.6, 0], material: 'glass', color: '#d0bfff' }
    );
  }

  return {
    kind: 'track',
    type: 'dark',
    name: 'Nova Vault',
    blurb: 'An indoor cosmic dark ride diving past illuminated wormhole rings and crystal monoliths.',
    points: cleanPts,
    sections,
    train: { cars: 2, rows: 2, seats: 3, length: 2.0, count: 14 },
    colors: { rail: '#9775fa', support: '#1b365d', car: '#d4a024', trim: '#63e6be' },
    building: { color: '#142744', height: 14.0 },
    props
  };
}
