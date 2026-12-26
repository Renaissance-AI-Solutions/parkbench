export default function (kit) {
  const t = kit.pen({ at: [205, 3, 0] });
  t.as('station', 2, t => t.straight(34)).turn(180, 14).as('lift', 7, t => t.slope(45, 26).straight(68).slope(0, 16));
  t.to(6, 70, 47).hill(42, 48, 41).turn(-180, 33).hill(33, 42, 36).hill(25, 36, 32).turn(-100, 28).hill(16, 30, 26).turn(-80, 28).as('brake', 4, t => t.straight(60)).close();
  return { kind: 'track', type: 'steel', name: 'Titan', blurb: 'One huge drop and a long chain of hills.', ...t.done(), train: { cars: 9, rows: 2, seats: 2, length: 2.6, count: 2 }, colors: { rail: '#3b5bdb', support: '#dfe7f5', car: '#ffd43b', trim: '#ff6b6b' } };
}
