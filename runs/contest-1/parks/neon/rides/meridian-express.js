export default function (kit) {
  // Meridian Express: Elevated Scenic Monorail circling the Meridian Mirror lake on dry land!
  // Placed at [150, 130], turn 0 -> rx = 64, rz = 42 (outside lake rx=58, rz=36 -> ZERO wet footings!)
  const N = 64;
  const rx = 64;
  const rz = 42;
  const points = [];
  for (let i = 0; i < N; i++) {
    // Start just north of east shore (a = -0.25 rad) so station spans [0.00..0.08] right at east shore (x=+64, z~0)!
    const a = -0.25 + (i / N) * 2 * kit.PI;
    const x = rx * Math.cos(a);
    const z = rz * Math.sin(a);
    // Smooth level panoramic deck at y = 7.8 m -> steady 3.8 m/s (0 cm height limit!)
    const y = 7.8 + 0.5 * Math.sin(a) * Math.sin(a);
    points.push([x, y, z]);
  }

  const sections = [
    { do: 'station', from: 0.0, to: 0.08, speed: 1.5 },
    { do: 'chain', from: 0.08, to: 0.94, speed: 3.8 },
    { do: 'brake', from: 0.94, to: 0.99, speed: 1.6 }
  ];

  // Glass-and-brass lakefront station canopy + scenic milepost beacons
  const props = [
    { id: 'st_roof', shape: 'box', size: [5.5, 0.35, 22], at: [64, 11.2, 0], material: 'glass', color: '#cfe8f3' },
    { id: 'st_trim', shape: 'box', size: [5.8, 0.4, 22.4], at: [64, 10.8, 0], material: 'fiberglass', color: '#d4a024' }
  ];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * kit.PI;
    props.push({
      id: 'beacon' + i,
      shape: 'sphere',
      size: [0.5],
      at: [(rx + 2.5) * Math.cos(a), 10.0, (rz + 2.5) * Math.sin(a)],
      material: 'light',
      color: '#ffe066'
    });
  }

  return {
    kind: 'track',
    type: 'transport',
    name: 'Meridian Express',
    blurb: 'An elevated panoramic sky-train gliding smoothly around the rim of the Meridian Mirror.',
    points,
    sections,
    train: { cars: 3, rows: 2, seats: 4, length: 2.4, count: 3 },
    colors: { rail: '#d4a024', support: '#e6dfd3', car: '#1b365d', trim: '#e85d3f' },
    props
  };
}
