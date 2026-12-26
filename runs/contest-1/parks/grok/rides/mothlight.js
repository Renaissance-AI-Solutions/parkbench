// Mothlight — a calm flying theatre. The bench lifts and turns once, slowly, under 4 m/s.
export default function (kit) {
  const run = 160, ramp = 12;
  const parts = [
    { id: 'hall', shape: 'box', size: [22, 8, 16], at: [0, 4.2, 0], material: 'steel', color: '#1b2433', wall: 0.02 },
    { id: 'glass', shape: 'box', size: [20, 4.5, 0.15], at: [0, 5, 8], material: 'glass', color: '#d5e6f5' },
    { id: 'stage', shape: 'cylinder', size: [6, 6, 0.4], at: [0, 0.4, -2], material: 'timber', color: '#e7d3a1' },
    { id: 'bench', shape: 'box', size: [14, 0.8, 6], at: [0, 1.2, 2], material: 'steel', color: '#f6efe2', wall: 0.015 },
    { id: 'wingL', on: 'bench', shape: 'box', size: [6, 0.15, 3], at: [-8, 1.2, 0], material: 'fabric', color: '#f0a202' },
    { id: 'wingR', on: 'bench', shape: 'box', size: [6, 0.15, 3], at: [8, 1.2, 0], material: 'fabric', color: '#ff6b4a' }
  ];
  for (let i = 0; i < 10; i++) parts.push({
    id: 'star' + i, shape: 'sphere', size: [0.25],
    at: [-8 + (i % 5) * 4, 7.2, -6 + Math.floor(i / 5) * 4],
    material: 'light', color: '#fff6d8'
  });
  const motion = {
    bench: t => {
      const w = kit.swell(t, run, ramp);
      return { y: 6.5 * w, rx: 0.18 * w, ry: kit.turning(t, run, 0.18, ramp) };
    }
  };
  // 40 seats on a 14 x 6 bench: area 84 m2, plenty.
  const seats = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 8; col++) {
    seats.push({ part: 'bench', at: [-6.2 + col * 1.75, 0.35, -2.2 + row * 1.4], n: 2 });
  }
  return {
    kind: 'machine', type: 'show', name: 'Mothlight',
    blurb: 'A flying bench rises inside a dark hall and turns once above a field of lights.',
    cycle: { run, load: 45 }, parts, motion, seats
  };
}
