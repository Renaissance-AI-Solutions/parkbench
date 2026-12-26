export default function (kit) {
  const t = kit.pen({ at: [0, 2, 0] });
  t.as('station', 1.5, t => t.straight(14)).as('lift', 2.5, t => t.slope(18, 12).straight(14).slope(0, 8)).turn(180, 11).to(2.5, 25, 12).straight(8).hill(5.4, 18, 10).straight(6).turn(180, 11).as('brake', 2.5, t => t.straight(9)).close();
  return { kind: 'track', type: 'family', name: 'Ladybird', blurb: 'First coaster for small children.', ...t.done(), train: { cars: 6, rows: 1, seats: 2, length: 1.6, count: 1 }, colors: { rail: '#51cf66', support: '#ffffff', car: '#e03131', trim: '#212529' } };
}
