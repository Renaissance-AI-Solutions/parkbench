// Swarm — wave swinger. Seats lean out by the angle that balances the turn, so lateral g stays low.
export default function (kit) {
  const run = 70, ramp = 8;
  const spin = 1.05; // rad/s of the hub once it is up to speed
  const R0 = 4.2, L = 7.2, n = 16;
  function omega(t) {
    const dt = 0.04;
    const a = kit.turning(Math.min(run, t + dt), run, spin, ramp);
    const b = kit.turning(Math.max(0, t - dt), run, spin, ramp);
    return (a - b) / (dt * 2);
  }
  function theta(w) {
    let th = 0.2;
    for (let i = 0; i < 6; i++) {
      const s = Math.sin(th), c = Math.cos(th);
      const f = Math.tan(th) - (w * w * (R0 + L * s)) / 9.81;
      const fp = 1 / (c * c) - (w * w * L * c) / 9.81;
      th = Math.max(0, Math.min(1.15, th - f / (fp || 1)));
    }
    return th;
  }
  const parts = [
    { id: 'base', shape: 'cylinder', size: [5, 5, 0.8], at: [0, 0.4, 0], material: 'concrete', color: '#d9cbb6' },
    { id: 'mast', shape: 'cylinder', size: [0.7, 1.1, 12], at: [0, 6.2, 0], material: 'steel', color: '#243044', wall: 0.03 },
    { id: 'hub', shape: 'cylinder', size: [R0, R0, 0.6], at: [0, 11.2, 0], material: 'steel', color: '#f0a202', wall: 0.02 }
  ];
  const motion = { hub: t => ({ ry: kit.turning(t, run, spin, ramp) }) };
  const seats = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI;
    const id = 'seat' + i;
    const px = R0 * Math.cos(a), pz = R0 * Math.sin(a);
    parts.push({
      id, on: 'hub', shape: 'box', size: [0.9, 0.7, 0.8],
      at: [px, -L, pz], material: 'fiberglass', color: i % 2 ? '#ff6b4a' : '#f6efe2'
    });
    // Chain as a visual beam is skipped: a fixed beam would not swing. The seat motion is the ride.
    motion[id] = t => {
      const th = theta(omega(t));
      // Swing outward in the hub's radial (local) direction. Parent ry carries the radial frame.
      // Seat rest position is already at radius R0, y=-L. Delta swings it further out and up.
      const c = Math.cos(a), s = Math.sin(a);
      return {
        x: c * L * Math.sin(th),
        y: L * (1 - Math.cos(th)),
        z: s * L * Math.sin(th),
        rz: 0,
        rx: -s * th,
        ry: 0
      };
    };
    // Banking: the radial direction in the hub frame is (cos a, 0, sin a).
    // A tilt that drops local +Y toward radial + is a rotation about the tangential axis.
    // Tangential is (-sin a, 0, cos a). Approximating with rx/rz:
    // rotation about tangential by th.
    seats.push({ part: id, at: [0, 0.05, 0], n: 2 });
  }
  // Fix the lean: recompute properly as a rotation about the tangential axis.
  // Local axes of the child before motion: identity in the hub frame.
  // We set rx and rz so the tilt's axis matches tangential. Done below by replacing motion.
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI;
    const id = 'seat' + i;
    motion[id] = t => {
      const th = theta(omega(t));
      const c = Math.cos(a), s = Math.sin(a);
      // Rotate by th about tangential axis (-s, 0, c): small-angle is not enough; use the component form.
      // three.js XYZ: rx then ry then rz. For a pure outward lean in the radial-vertical plane,
      // the needed rx, rz depend on a. Outward lean by th means local +Y tips toward radial.
      // rz contributes a tip in the local XY plane (toward +X), rx tips in the ZY plane (toward -Z? ).
      // Tip toward radial (c, s) in XZ: rz = th * c  rotates Y toward X by rz (positive rz rotates +Y toward -X? )
      // Rz: y' = x sin + y cos, so +Y goes toward +X when rz > 0? x' = x c - y s, y' = x s + y c.
      // A point on +Y (0,1,0) -> (-sin rz, cos rz, 0). Positive rz moves +Y toward -X.
      // So to tip +Y toward +X (radial if c>0), use rz negative when c>0: rz = -th * c.
      // Rx: (0,1,0) -> (0, cos rx, sin rx). Positive rx moves +Y toward +Z.
      // To tip toward +Z (s>0), rx = th * s.
      return {
        x: c * L * Math.sin(th),
        y: L * (1 - Math.cos(th)),
        z: s * L * Math.sin(th),
        rx: th * s,
        rz: -th * c
      };
    };
  }
  return {
    kind: 'machine', type: 'flat', name: 'Swarm',
    blurb: 'Sixteen moth-seats swing out from a lantern mast. The chains lean into the turn.',
    cycle: { run, load: 40 }, parts, motion, seats
  };
}
