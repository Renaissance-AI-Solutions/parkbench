// Lost Time: a pocket watch 78 m tall. The wheel carries the guests, the hands run backwards.
export default function (kit) {
  const run = 380, n = 36, R = 36, hub = 40.5, parts = [], motion = {}, seats = [], P = (id, on, shape, size, at, material, color, more) => parts.push({ id, on, shape, size, at, material, color, ...more });
  for (const x of [-1, 1]) for (const z of [-1, 1]) { P(`leg${x}${z}`, null, 'beam', [-15 * x, hub, -4.5 * z, .75], [17 * x, 0, 9.5 * z], 'steel', '#f4ead5', { wall: .02 }); P(`shoe${x}${z}`, null, 'box', [4, 1.6, 4], [17 * x, .6, 9.5 * z], 'concrete', '#c9b99a') }
  for (const z of [-1, 1]) P('brace' + z, null, 'beam', [24, 0, 0, .35], [-12, 12, 8 * z], 'steel', '#f4ead5');
  P('axle', null, 'cylinder', [1.5, 1.5, 11], [0, hub, 0], 'steel', '#b8862b', { rot: [kit.PI / 2, 0, 0], wall: .05 });
  P('rimMain', null, 'ring', [R, .42], [0, hub, 0], 'steel', '#f2a93b', { wall: .012 });
  P('wheel', null, 'cylinder', [2.4, 2.4, 1.2], [0, hub, 0], 'steel', '#b8862b', { wall: .03 });      // the hub turns; the rims are round, so they need not
  for (const z of [-2.6, 2.6]) { P('rim' + z, null, 'ring', [R - 1.6, .3], [0, hub, z], 'steel', '#f2a93b'); P('inner' + z, null, 'ring', [R * .56, .2], [0, hub, z], 'steel', '#f4ead5') }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * kit.PI, z = i % 2 ? 2.6 : -2.6; P('spoke' + i, 'wheel', 'beam', [(R - 1.6) * Math.cos(a), (R - 1.6) * Math.sin(a), z, .09], [0, 0, z / 3], 'steel', '#dfe7ea') }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * kit.PI; P('hour' + i, 'wheel', 'box', [i % 3 ? 3 : 5, i % 3 ? .8 : 1.6, .5], [(R - 7) * Math.cos(a), (R - 7) * Math.sin(a), 3.2], 'light', '#ffe9a8', { rot: [0, 0, a] }) }
  P('dial', null, 'ring', [7.5, .5], [0, hub, 5.4], 'steel', '#1d4e5a');
  P('hands', null, 'cylinder', [1.6, 1.6, .5], [0, hub, 6.2], 'fiberglass', '#1d4e5a', { rot: [kit.PI / 2, 0, 0] });
  P('minute', null, 'box', [1, 27, .4], [0, hub, 6.8], 'fiberglass', '#e4572e'); P('minuteTip', 'minute', 'cone', [1.5, 5], [0, 15, 0], 'light', '#ff8a5c');
  P('second', null, 'box', [1.4, 17, .4], [0, hub, 7.5], 'fiberglass', '#1d4e5a'); P('secondTip', 'second', 'sphere', [1.4], [0, 9, 0], 'light', '#ffe9a8');
  for (let i = 0; i < n; i++) { const a = i / n * 2 * kit.PI, id = 'cab' + i, c = ['#1d4e5a', '#e4572e', '#f4ead5'][i % 3]; P(id, 'wheel', 'cylinder', [1.5, 1.35, 2.2], [R * Math.cos(a), R * Math.sin(a), 0], 'glass', '#bfe3ea'); P(id + 'roof', id, 'cone', [1.7, .9], [0, 1.5, 0], 'fiberglass', c); P(id + 'floor', id, 'cylinder', [1.45, 1.1, .5], [0, -1.3, 0], 'fiberglass', c); motion[id] = t => ({ rz: -kit.turning(t, run, .0165, 14) }); seats.push({ part: id, at: [0, -.6, 0], n: 8 }) }
  P('deck', null, 'box', [26, .9, 13], [0, .45, 0], 'concrete', '#d9c9a8');
  motion.wheel = t => ({ rz: kit.turning(t, run, .0165, 14) }); motion.minute = t => ({ rz: kit.turning(t, run, .4, 14) }); motion.second = t => ({ rz: kit.turning(t, run, .035, 14) });
  return { kind: 'machine', type: 'wheel', name: 'Lost Time', blurb: 'A pocket watch as tall as a cathedral. One turn gives you back six minutes you once wasted; the hands run the wrong way round.', cycle: { run, load: 60 }, parts, motion, seats };
}
