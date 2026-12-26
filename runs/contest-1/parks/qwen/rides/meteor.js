export default function (kit) {
  // Meteor Shower: a child's first coaster, gentle hills under a string of meteor lights.
  const t = kit.pen({ at: [0, 2.5, 0] });
  t.as('station', 1.5, t => t.straight(20))
   .as('lift', 3, t => t.slope(18, 12).straight(55).slope(0, 8))
   .turn(180, 14)
   .to(2.5, 25, 14)
   .straight(6)
   .hill(12, 25, 14)
   .as('brake', 8, t => t.straight(10))
   .straight(6)
   .turn(180, 14)
   .as('brake', 2.5, t => t.straight(26))
   .close();
  const props = [];
  for (let i = 0; i < 6; i++) props.push({ id: 'meteor' + i, shape: 'sphere', size: [0.3], at: [8 + i * 12, 6 + (i % 3), i % 2 ? 6 : -6], material: 'light', color: '#ffd8a8' });
  props.push({ id: 'crater', shape: 'sphere', size: [1.4], at: [40, 1.4, -20], material: 'fiberglass', color: '#adb5bd' });
  props.push({ id: 'obs', shape: 'sphere', size: [2], at: [40, 2, -14], material: 'fiberglass', color: '#e9ecef' });
  props.push({ id: 'obslight', shape: 'sphere', size: [0.25], at: [40, 4.2, -14], material: 'light', color: '#ffe9a8' });
  return {
    kind: 'track', type: 'family', name: 'Meteor Shower',
    blurb: 'Small stargazers chase a shower of meteors over two soft hills. A first coaster, gentle as moonlight.',
    ...t.done(),
    train: { cars: 6, rows: 1, seats: 2, length: 1.6, count: 3 },
    colors: { rail: '#4dabf7', support: '#e9ecef', car: '#f76707', trim: '#212529' },
    props
  };
}