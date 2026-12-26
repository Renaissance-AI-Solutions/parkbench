export default function (kit) {
  // The Copernicus Theatre: a domed star chamber whose floor sails like a ship of the sky.
  const run = 240;
  const parts = [
    { id: 'dome', shape: 'sphere', size: [10], at: [0, 6, 0], material: 'fiberglass', color: '#2b2d5e' },
    { id: 'projector', shape: 'cylinder', size: [0.5, 0.7, 2.2], at: [0, 3.6, 0], material: 'steel', color: '#868e96' },
    { id: 'projlight', shape: 'sphere', size: [0.55], at: [0, 4.9, 0], material: 'light', color: '#fff3bf' },
    { id: 'floor', shape: 'box', size: [16, 0.5, 12], at: [0, 2.5, 0], material: 'steel', color: '#343a40' },
  ];
  const motion = { floor: t => ({ y: 2.2 * Math.sin(2 * kit.PI * t / 40), rx: 0.08 * Math.sin(2 * kit.PI * t / 60) }) };
  const seats = [];
  for (let i = 0; i < 4; i++) {
    const id = 'bank' + i;
    parts.push({ id, on: 'floor', shape: 'box', size: [12, 1, 2.5], at: [0, 0.7, -4.5 + i * 3], material: 'fiberglass', color: '#364fc7' });
    seats.push({ part: id, at: [0, 0.8, 0], n: 20 });
  }
  const rnd = kit.random;
  for (let i = 0; i < 30; i++) {
    const a = rnd() * 2 * kit.PI, e = 0.25 + rnd() * 1.2;
    parts.push({ id: 'star' + i, on: 'dome', shape: 'sphere', size: [0.12], at: [9.4 * Math.cos(e) * Math.cos(a), 9.4 * Math.sin(e) - 6, 9.4 * Math.cos(e) * Math.sin(a)], material: 'light', color: i % 5 ? '#fff3bf' : '#a5d8ff' });
  }
  return {
    kind: 'machine', type: 'show', name: 'The Copernicus Theatre',
    blurb: 'Eighty seats under a planetarium dome that gently sails: the constellations wheel overhead while the floor rolls like a calm sea.',
    cycle: { run, load: 60 }, parts, motion, seats
  };
}