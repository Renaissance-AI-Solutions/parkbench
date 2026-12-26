export default function (kit) {
  // Solar Splash: a flume voyage around the sun — climb the solar tower, plunge through the corona.
  const t = kit.pen({ at: [0, 2.5, 0] });
  t.as('station', 1.5, t => t.straight(24))
   .as('lift', 4, t => t.slope(30, 12).straight(34).slope(0, 10))
   .to(0.6, 35, 20)
   .to(2.5, 12, 18)
   .turn(180, 16)
   .straight(40)
   .as('chain', 3, t => t.straight(100))
   .straight(30)
   .turn(180, 14)
   .straight(12)
   .close();
  const props = [
    { id: 'sun', shape: 'sphere', size: [2.4], at: [78, 25, 0], material: 'fiberglass', color: '#f6c945' },
    { id: 'sunlight', shape: 'sphere', size: [0.5], at: [78, 28, 0], material: 'light', color: '#fff3bf' },
    { id: 'corona', shape: 'ring', size: [4, 0.3], at: [118, 5, 0], rot: [0, 1.5708, 0], material: 'fiberglass', color: '#ffd8a8' },
    { id: 'flare1', shape: 'beam', size: [6, 3, 0, 0.4], at: [80, 26, 0], material: 'fabric', color: '#ffd8a8' },
    { id: 'flare2', shape: 'beam', size: [-5, 4, 0, 0.35], at: [76, 26, 0], material: 'fabric', color: '#ffe9a8' },
    { id: 'prominence', shape: 'ring', size: [3, 0.2], at: [78, 25, 0], rot: [0.4, 0.3, 0], material: 'fabric', color: '#ffc078' },
  ];
  for (let i = 0; i < 6; i++) props.push({ id: 'buoy' + i, shape: 'sphere', size: [0.35], at: [20 + i * 22, 3.4, i % 2 ? 5 : -5], material: 'light', color: '#ffe9a8' });
  return {
    kind: 'track', type: 'water', name: 'Solar Splash',
    blurb: 'A boat ride around the sun: up the solar tower, then a 21-metre plunge through the corona. You will get wet.',
    ...t.done(),
    train: { cars: 1, rows: 3, seats: 2, length: 3.2, count: 20 },
    colors: { rail: '#4dabf7', support: '#e9ecef', car: '#f76707', trim: '#212529' },
    props
  };
}