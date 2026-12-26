export default function (kit) {
  // Starlight Voyage: Compact, richly themed indoor dark ride (~1,700 m2 hall), gentle 0 cm height limit (<= 3.9 m/s!)
  // Placed at [38, 196], turn 0 -> world x in [16, 60], z in [172, 220]
  const cleanPts = [
    [17, 1.6, -18], [17, 1.6, -8], [17, 1.6, 2], [17, 1.6, 12], [15, 1.7, 20],
    [9, 1.8, 22], [4, 1.9, 17], [4, 2.0, 7], [4, 2.1, -3], [4, 2.2, -13],
    [0, 2.3, -19], [-6, 2.4, -17], [-7, 2.4, -8], [-7, 2.4, 2], [-7, 2.3, 12],
    [-10, 2.2, 20], [-16, 2.1, 19], [-18, 2.0, 10], [-18, 1.9, 0], [-18, 1.8, -10],
    [-17, 1.7, -19], [-10, 1.6, -22], [0, 1.6, -22], [10, 1.6, -22]
  ];

  const sections = [
    { do: 'station', from: 0.0, to: 0.09, speed: 1.6 },
    { do: 'chain', from: 0.09, to: 0.93, speed: 3.6 },
    { do: 'brake', from: 0.93, to: 1.0, speed: 2.2 }
  ];

  const props = [];
  const planetColors = ['#ffd43b', '#e85d3f', '#4dabf7', '#9775fa', '#63e6be', '#f783ac'];
  for (let i = 0; i < 6; i++) {
    const px = -12 + (i % 3) * 12;
    const pz = -10 + Math.floor(i / 3) * 20;
    const py = 6.2 + (i % 2) * 2.2;
    props.push(
      { id: 'pl' + i, shape: 'sphere', size: [1.7 + (i % 3) * 0.4], at: [px, py, pz], material: 'fiberglass', color: planetColors[i] },
      { id: 'rg' + i, shape: 'ring', size: [2.8 + (i % 2) * 0.5, 0.14], at: [px, py, pz], rot: [0.55, i * 0.5, 0], material: 'fiberglass', color: '#d4a024' },
      { id: 'lt' + i, shape: 'sphere', size: [0.5], at: [px, py + 2.4, pz], material: 'light', color: '#fff3bf' }
    );
  }
  for (let i = 0; i < 8; i++) {
    props.push(
      { id: 'star' + i, shape: 'sphere', size: [0.38], at: [-14 + i * 4, 10.8 - (i % 3) * 0.9, -14 + (i % 4) * 9], material: 'light', color: '#ffe066' },
      { id: 'drape' + i, shape: 'box', size: [0.22, 8.0, 4.8], at: [-16 + i * 4.5, 6.2, (i % 2 === 0 ? -21 : 21)], material: 'fabric', color: i % 2 === 0 ? '#1b365d' : '#2c5aa0' }
    );
  }
  for (let i = 0; i < 4; i++) {
    props.push(
      { id: 'crystal' + i, shape: 'cone', size: [1.5, 4.5], at: [-12 + i * 8, 2.3, 0], material: 'glass', color: '#a5d8ff' }
    );
  }

  return {
    kind: 'track',
    type: 'dark',
    name: 'Starlight Voyage',
    blurb: 'An all-ages indoor dark ride gliding beneath glowing planets, glass nebulae, and brass constellations.',
    points: cleanPts,
    sections,
    train: { cars: 2, rows: 2, seats: 3, length: 2.0, count: 14 },
    colors: { rail: '#d4a024', support: '#1b365d', car: '#4dabf7', trim: '#ffd43b' },
    building: { color: '#1b365d', height: 13.5 },
    props
  };
}
