export default function (kit) {
  const t = kit.pen({ at: [0, 1, 0] }), props = [];
  t.as('station', 1, t => t.straight(14)).straight(22).turn(180, 5.6).straight(24).turn(-180, 5.6).straight(24).turn(180, 5.6).straight(36).turn(90, 5).straight(26).close();
  for (let i = 0; i < 24; i++) props.push({ id: 'scene' + i, shape: i % 2 ? 'cylinder' : 'box', size: i % 2 ? [.8, 1.2, 3] : [2, 3, 1.4], at: [4 + (i % 8) * 4.6, 1.5, -3.6 - Math.floor(i / 8) * 9], material: 'fiberglass', color: ['#845ef7', '#20c997', '#ff922b'][i % 3] });
  return { kind: 'track', type: 'dark', name: 'Ghost Library', blurb: 'Small cars glide past haunted bookshelves.', ...t.done(), train: { cars: 1, rows: 2, seats: 2, length: 2.4, count: 14 }, colors: { rail: '#444444', support: '#666666', car: '#5f3dc4', trim: '#ffd43b' }, building: { color: '#5c5470', height: 9 }, props };
}
