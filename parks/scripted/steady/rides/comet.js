export default function (kit) {
  const t = kit.pen({ at: [150, 3, 0] });
  t.as('station', 2, t => t.straight(30)).straight(12).turn(180, 18).as('lift', 5, t => t.slope(28, 30).straight(75).slope(0, 16)).turn(-28, 24);
  t.to(5, 55, 30).hill(34, 42, 30).turn(170, 32).hill(24, 38, 24).hill(17, 34, 20).turn(180, 24).hill(12, 28, 18).as('brake', 4, t => t.straight(45)).close();
  return { kind: 'track', type: 'steel', name: 'Comet', blurb: 'A classic out-and-back with four hills.', ...t.done(), train: { cars: 7, rows: 2, seats: 2, length: 2.6, count: 2 }, colors: { rail: '#e8413c', support: '#f4efe6', car: '#2d6cdf', trim: '#f6c945' } };
}
