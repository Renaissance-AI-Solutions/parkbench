export default function (kit) {
  // Saturn's Rings: a wave swinger — sixteen chairs fly out from the ringed planet.
  const run = 100, th = 0.873, N = 16, rr = 6.2;
  const parts = [
    { id: 'base', shape: 'cylinder', size: [3, 3.6, 0.8], at: [0, 0.4, 0], material: 'concrete', color: '#ced4da' },
    { id: 'mast', shape: 'cylinder', size: [0.5, 0.7, 13], at: [0, 6.9, 0], material: 'steel', color: '#f2f2f2' },
    { id: 'planet', shape: 'sphere', size: [3.8], at: [0, 13.5, 0], material: 'fiberglass', color: '#e6c07b' },
    { id: 'halo', on: 'planet', shape: 'ring', size: [6, 0.28], at: [0, 0, 0], rot: [1.5708, 0, 0], material: 'fiberglass', color: '#d9b26f' },
    { id: 'toplight', shape: 'sphere', size: [0.35], at: [0, 17.6, 0], material: 'light', color: '#ffe9a8' },
  ];
  const motion = { planet: t => ({ ry: kit.turning(t, run, 1.15) }) };
  const seats = [];
  const sx = 3 * Math.sin(th), sy = -3 * Math.cos(th);
  for (let i = 0; i < N; i++) {
    const a = i / N * 2 * kit.PI, id = 'ch' + i;
    parts.push({ id: 'arm' + i, on: 'planet', shape: 'beam', size: [sx, sy, 0, 0.045], at: [rr * Math.cos(a), -0.5, rr * Math.sin(a)], rot: [0, -a, 0], material: 'steel', color: '#868e96' });
    parts.push({ id, on: 'arm' + i, shape: 'box', size: [1.6, 0.5, 1.6], at: [sx, sy, 0], rot: [0, 0, -th], material: 'fiberglass', color: i % 2 ? '#4dabf7' : '#e599f7' });
    seats.push({ part: id, at: [0, 0.5, 0], n: 2 });
  }
  return {
    kind: 'machine', type: 'flat', name: "Saturn's Rings",
    blurb: 'Hang from the rings of Saturn and swing out over the fair at fifty degrees of lean.',
    cycle: { run, load: 45 }, parts, motion, seats
  };
}