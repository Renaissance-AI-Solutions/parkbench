export default function (kit) {
  const t = kit.pen({ at: [0, 3, 0] });
  t.as('station', 2, t => t.straight(22)).straight(6).as('lift', 3.5, t => t.slope(24, 24).straight(38).slope(0, 14)).turn(-180, 20);
  t.to(4, 44, 26).hill(18, 32, 24).hill(13, 30, 20).turn(-180, 24).hill(10, 24, 18).hill(8, 20, 16).as('brake', 4, t => t.straight(28)).close();
  return { kind: 'track', type: 'wood', name: 'Timber Wolf Run', blurb: 'A wooden coaster with low, fast hills.', ...t.done(), train: { cars: 6, rows: 2, seats: 2, length: 2.6, count: 2 }, colors: { rail: '#b9793f', support: '#e8cfa2', car: '#8c2f2f', trim: '#f2c14e' } };
}
