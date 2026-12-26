// Dewdrops — spinning cups, kept gentle enough for riders from 91 cm.
export default function (kit) {
  const run = 70;
  const parts = [{ id: 'floor', shape: 'cylinder', size: [8, 8, 0.5], at: [0, 0.35, 0], material: 'steel', color: '#d7f5e3', wall: 0.02 }];
  const motion = { floor: t => ({ ry: kit.turning(t, run, 0.45, 8) }) };
  const seats = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 2 * Math.PI, id = 'cup' + i;
    parts.push({ id, on: 'floor', shape: 'cylinder', size: [1.45, 1.15, 1.05], at: [5.4 * Math.cos(a), 0.9, 5.4 * Math.sin(a)], material: 'fiberglass', color: i % 2 ? '#8ecae6' : '#f0a202' });
    motion[id] = t => ({ ry: -kit.turning(t, run, 0.9, 8) });
    seats.push({ part: id, at: [0, 0.15, 0], n: 4 });
  }
  return {
    kind: 'machine', type: 'family', name: 'Dewdrops',
    blurb: 'Eight dewdrop cups on a slow turntable. Small children fit.',
    cycle: { run, load: 40 }, parts, motion, seats
  };
}
