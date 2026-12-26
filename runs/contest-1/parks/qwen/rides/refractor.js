export default function (kit) {
  // The Grand Refractor: a drop tower dressed as the fair's great telescope.
  const run = 50, top = 70;
  const parts = [
    { id: 'base', shape: 'cylinder', size: [4, 5, 1], at: [0, 0.5, 0], material: 'concrete', color: '#ced4da' },
    { id: 'mast', shape: 'cylinder', size: [1.1, 1.5, 78], at: [0, 39.5, 0], material: 'steel', color: '#f2f2f2' },
    { id: 'tube', shape: 'cylinder', size: [1.5, 1.5, 12], at: [3.4, 62, 0], rot: [0, 0, 0.35], material: 'steel', color: '#2b2d5e' },
    { id: 'dome', shape: 'sphere', size: [3.2], at: [0, 80, 0], material: 'fiberglass', color: '#e9ecef' },
    { id: 'domeLight', shape: 'sphere', size: [0.4], at: [0, 83.4, 0], material: 'light', color: '#ffe9a8' },
    { id: 'girdle', shape: 'cylinder', size: [3.6, 3.6, 1.2], at: [0, 2.5, 0], material: 'steel', color: '#f6c945' },
  ];
  const y = t => t < 28 ? top * kit.ease(t / 28) : t < 38 ? top : t < 44 ? top * (1 - kit.ease((t - 38) / 6)) : 0;
  const motion = { girdle: t => ({ y: y(t) }) };
  const seats = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * kit.PI; seats.push({ part: 'girdle', at: [3 * Math.cos(a), 0.8, 3 * Math.sin(a)], n: 3 }); }
  return {
    kind: 'machine', type: 'tower', name: 'The Grand Refractor',
    blurb: 'Ride the eyepiece of the great telescope: a slow climb to 73 metres, the whole fair below, then the sky lets go.',
    cycle: { run, load: 45 }, parts, motion, seats
  };
}