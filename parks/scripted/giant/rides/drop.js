export default function (kit) {
  const H = 58, run = 60, y = t => t < 24 ? kit.ease(t / 24) * (H - 8) : t < 27 ? H - 8 : t < 29.2 ? H - 8 - 4.6 * (t - 27) ** 2 : t < 31.72 ? 27.736 - 20.24 * (t - 29.2) + 4.0159 * (t - 29.2) ** 2 + (t - 29.2) ** 2 * (31.72 - t) * 0 : kit.ease((run - t) / 20) * 2.23;
  const parts = [{ id: 'mast', shape: 'box', size: [2.2, H, 2.2], at: [0, H / 2, 0], material: 'steel', color: '#fa5252', wall: .02 }, { id: 'cap', shape: 'cone', size: [2.6, 4], at: [0, H + 2, 0], material: 'fiberglass', color: '#ffd43b' }, { id: 'ring', shape: 'cylinder', size: [4, 4, 1], at: [0, 1.6, 0], material: 'steel', color: '#343a40' }], seats = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * kit.PI; parts.push({ id: 'bench' + i, on: 'ring', shape: 'box', size: [3.4, 1.8, .8], at: [Math.sin(a) * 4.2, .6, Math.cos(a) * 4.2], rot: [0, a, 0], material: 'fiberglass', color: '#fab005' }); seats.push({ part: 'bench' + i, at: [0, 0, .5], n: 4 }) }
  return { kind: 'machine', type: 'tower', name: 'Lightning Rod', blurb: 'Up slowly. Down not so slowly.', cycle: { run, load: 40 }, parts, motion: { ring: t => ({ y: y(t) }) }, seats };
}
