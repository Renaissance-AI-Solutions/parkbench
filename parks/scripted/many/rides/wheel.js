export default function (kit) {
  const r = 19, y = 23, n = 16, run = 240, turn = t => kit.turning(t, run, -.105, 12);
  const parts = [{ id: 'hub', shape: 'cylinder', size: [1.4, 1.4, 5], at: [0, y, 0], rot: [kit.PI / 2, 0, 0], material: 'steel', color: '#f1f3f5' }, { id: 'wheel', shape: 'sphere', size: [1.5], at: [0, y, 0], material: 'steel', color: '#f06595' }];
  for (const z of [-3.4, 3.4]) { for (const x of [-10, 10]) parts.push({ id: `leg${x}${z}`, shape: 'beam', size: [-x, y, -z * .3, .55], at: [x, 0, z * 1.3], material: 'steel', color: '#f1f3f5' }); parts.push({ id: 'rim' + z, on: 'wheel', shape: 'ring', size: [r, .28], at: [0, 0, z * .5], material: 'steel', color: '#f06595' }) }
  const motion = { wheel: t => ({ rz: turn(t) }) }, seats = [];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * kit.PI, c = Math.cos(a) * r, s = Math.sin(a) * r; parts.push({ id: 'spoke' + i, on: 'wheel', shape: 'beam', size: [c, s, 0, .16], at: [0, 0, 0], material: 'steel', color: '#ffffff' }, { id: 'cab' + i, on: 'wheel', shape: 'box', size: [2.4, 2.4, 2.4], at: [c, s, 0], material: 'glass', color: i % 2 ? '#74c0fc' : '#ffd43b' }, { id: 'lamp' + i, on: 'wheel', shape: 'sphere', size: [.35], at: [c, s, 2.1], material: 'light', color: '#fff3bf' }); motion['cab' + i] = t => ({ rz: -turn(t) }); seats.push({ part: 'cab' + i, at: [0, 0, 0], n: 6 }) }
  return { kind: 'machine', type: 'wheel', name: 'Sky Wheel', blurb: 'Sixteen glass cabins above the trees.', cycle: { run, load: 80 }, parts, motion, seats };
}
