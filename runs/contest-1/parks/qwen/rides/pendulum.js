export default function (kit) {
  // Solar Pendulum: a forty-seat gondola swings from darkness up past horizontal, over the fair.
  const run = 120, L = 24, P = 26, A = 1.9, w = 12 * 2 * kit.PI / run;
  const th = t => A * kit.swell(t, run, 25) * Math.sin(w * t);
  const parts = [
    { id: 'pad1', shape: 'box', size: [3, 0.6, 3], at: [-8, 0.3, -5], material: 'concrete', color: '#adb5bd' },
    { id: 'pad2', shape: 'box', size: [3, 0.6, 3], at: [8, 0.3, -5], material: 'concrete', color: '#adb5bd' },
    { id: 'pad3', shape: 'box', size: [3, 0.6, 3], at: [-8, 0.3, 5], material: 'concrete', color: '#adb5bd' },
    { id: 'pad4', shape: 'box', size: [3, 0.6, 3], at: [8, 0.3, 5], material: 'concrete', color: '#adb5bd' },
    { id: 'leg1', shape: 'beam', size: [8, P, 5, 0.45], at: [-8, 0.6, -5], material: 'steel', color: '#f2f2f2' },
    { id: 'leg2', shape: 'beam', size: [-8, P, 5, 0.45], at: [8, 0.6, -5], material: 'steel', color: '#f2f2f2' },
    { id: 'leg3', shape: 'beam', size: [8, P, -5, 0.45], at: [-8, 0.6, 5], material: 'steel', color: '#f2f2f2' },
    { id: 'leg4', shape: 'beam', size: [-8, P, -5, 0.45], at: [8, 0.6, 5], material: 'steel', color: '#f2f2f2' },
    { id: 'axle', shape: 'cylinder', size: [0.5, 0.5, 11], at: [0, P, 0], rot: [1.5708, 0, 0], material: 'steel', color: '#2b2d5e' },
    { id: 'arm', shape: 'beam', size: [0, -L, 0, 0.4], at: [0, P, 0], material: 'steel', color: '#f6c945' },
    { id: 'weight', shape: 'box', size: [2, 2, 2], at: [0, P + 6, 0], material: 'steel', color: '#2b2d5e' },
    { id: 'counter', shape: 'beam', size: [0, 6, 0, 0.5], at: [0, P, 0], material: 'steel', color: '#f6c945' },
    { id: 'disc', on: 'arm', shape: 'cylinder', size: [3.5, 3.5, 0.6], at: [0, -L, 0], material: 'fiberglass', color: '#f76707' },
    { id: 'disclight', on: 'arm', shape: 'sphere', size: [0.4], at: [0, -L, 0], material: 'light', color: '#fff3bf' },
  ];
  const motion = {
    arm: t => ({ rz: th(t) }),
    weight: t => ({ rz: th(t) }),
    counter: t => ({ rz: th(t) }),
  };
  const seats = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * kit.PI; seats.push({ part: 'disc', at: [3 * Math.cos(a), 0.5, 3 * Math.sin(a)], n: 5 }); }
  return {
    kind: 'machine', type: 'flat', name: 'Solar Pendulum',
    blurb: 'Forty riders on a burning disc, swung higher and higher until the fair hangs upside down above you.',
    cycle: { run, load: 60 }, parts, motion, seats
  };
}