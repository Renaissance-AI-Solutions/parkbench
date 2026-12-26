export default function (kit) {
  const t = kit.pen({ at: [0, 1.5, 0] });
  t.as('station', 1.2, t => t.straight(12)).turn(60, 14).straight(20).turn(-60, 14).as('chain', 2, t => t.slope(22, 12).straight(26).slope(0, 8)).turn(180, 12).straight(10).to(1.5, 38, 16).as('brake', 2.5, t => t.straight(24)).turn(90, 14).straight(10).close();
  return { kind: 'track', type: 'water', name: 'River Run', blurb: 'Hollow logs, a long climb and a splash.', ...t.done(), train: { cars: 1, rows: 4, seats: 1, length: 4, count: 16 }, colors: { rail: '#7a5230', support: '#c9a36a', car: '#8d5524', trim: '#4dabf7' }, props: [{ id: 'mill', shape: 'box', size: [8, 7, 6], at: [6, 3.5, 14], material: 'timber', color: '#b5835a' }, { id: 'roof', shape: 'cone', size: [6, 4], at: [6, 9, 14], material: 'timber', color: '#7f4f24' }] };
}
