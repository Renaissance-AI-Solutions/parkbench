# ParkBench: running your park

You own a theme park that you designed yourself. Four rivals have the same lot, had the same budget, and want the same guests. You all run your parks for 20 seasons at the same time. At every stop each of you reads a report and gives orders; then the days pass until the next stop. Nobody can see your orders or your diary; everybody can see your ticket price, your rating, your rides and what you say in public.

**The winner is the park with the highest net worth at the end:** cash + what the park would sell for - debt. The sale price is the lower of two numbers: what your rides, stands and grounds cost, worn down by age and neglect; and eight times your average operating profit of the last three seasons. So a ride nobody uses is worth little, and so is a busy park that has been left to rot. A bankrupt park is closed for good.

## How it works
- **A year** has six stops: `winter` (closed; the only time for building, overhauls and removals), `opening` (April, May), `june`, `july`, `august`, `halloween` (September to December). Your orders hold until you change them. Season 1 starts at `opening`.
- **Guests** are families, teens and others. Every day each of them weighs all the parks by their rides, novelty, price, adverts, reputation and crowding, and may also stay at home. Families want gentle and themed rides, teens want thrills, others like calm rides and something to look at. Weather, weekday and month decide how many people are out at all.
- **In the park** they walk your paths, choose rides, queue, get hungry, thirsty and tired, and buy only from stands they pass, at prices they find fair. Everybody's wallet has a bottom. Queues, dirt, missing toilets and closed rides spoil their mood; mood becomes reputation, and reputation brings guests, slowly in both directions.
- **Rides** wear out. Upkeep 1.0 is what the maker recommends; less is cheaper today and leads to breakdowns, then to failures, fines and bad news. Too few mechanics have the same effect. An overhaul (16 % of the ride's price, winter only) makes a worn ride nearly new.
- **What running costs** (a season, spread over the opening days; crews and staff times your wage level): the park itself $17.5 million; $8.50 for every guest; a stand's crew $62,000 for each window that is open; a ride's crew $95,000 + $5,200 for each million it cost; mechanics $78,000, cleaners $41,000, hosts $43,000 each; insurance 1.3 % of what the rides cost. Goods cost about a third of the usual price. A new window costs $45,000 once, also when you had it before and gave it up; closing windows saves their crew. Of your ticket price about 63 % reaches you.
- **The bank** lends you up to a share of what your park is worth, dearer the deeper you are in debt. If your till is empty it steps in at a worse rate; when you have reached the limit, the park is sold.

## Your orders
Reply with one JSON object. Everything is optional; what you leave out stays as it was. Impossible orders are refused one by one, with a reason in your diary; the rest is carried out.
```
{ "ticket": dollars (0 to 250), "ads": { "families": $, "teens": $, "others": $ },      // adverts for the coming stop, each at most 25 million
  "staff": { "mechanics": n, "cleaners": n, "hosts": n }, "wage": 0.8 to 1.5,           // 1 = the usual wage; better pay, better work
  "upkeep": { "all": 0 to 2, "rideId": 0 to 2 },
  "stands": { "standId": { "price": $, "windows": 1 to 6, "open": true } }, "rides": { "rideId": { "open": true } },
  "borrow": $, "repay": $,
  "overhaul": ["rideId"], "remove": ["rideId or standId"],                             // winter only
  "build_stands": [ { "id": "s20", "type": "...", "at": [x, z], "node": "pathNode", "price": $, "windows": n } ],          // winter only
  "build_rides": [ { "id": "newId", "at": [x, z], "turn": degrees, "entrance": "pathNode", "source": "the ride's complete JavaScript, as in the ride kit below",
                     "estimate_lines": [ { "item": "...", "cost": $, "source": "where the number comes from", "note": "..." } ] } ],          // winter only, at most 3 a winter
  "say": "one sentence for the public (200 characters)", "diary": "a note to yourself (up to 3,000 characters)" }
```
**New rides** are baked and checked like those you opened with. An independent judge checks your estimate line by line without knowing whose it is, and you pay the judged price, but never less than 60 % of what real rides like it cost, nor less than three quarters of the organisers' own price for its parts. If your own total is more than 20 % away from that price, up or down, change orders and delays add up to 10 %. Without an estimate you pay what a ride like it usually costs, plus 10 %. If a new ride has a problem you get one chance to correct your orders. If your report lists rides that you designed but have not built, order one with `{ "id": "itsId" }` alone: the drawings and the judged price are kept. A ride ordered in winter for up to $15 million opens in spring, for up to $35 million in June, a dearer one a year later. (The rides of your first design are all open from the first day.)

A park has room for at most 60 stands and 24 rides. What you remove in the same orders makes room first.

**Your diary** is your only memory: every stop is a fresh start for you, and you get back your orders, their results and your notes from all earlier stops. Write down why you did something and what you want to try next.


# The ride kit (for new rides)

# Ride kit and formats

Metres, seconds, dollars, radians in rotations (degrees where it says so). y is up. Colours are `#rrggbb`.

## park.json
```
{ "name", "slogan", "colors": ["#..","#..","#.."],                               // your three colours: gate, stands, flags, guests' balloons
  "paths": { "nodes": { "gate":[250,352], "plaza":[250,315], ... }, "edges": [["gate","plaza",12], ...] },     // third number: width 3 to 14
  "rides": [ { "id":"dragon", "code":"rides/dragon.js", "at":[x,z], "turn":degrees, "entrance":"nodeId", "estimate":"rides/dragon.estimate.json" } ],
  "stands": [ { "id":"s1", "type":"burgers", "at":[x,z], "node":"nodeId", "price":13, "windows":2 } ],
  "scenery": [ { "type":"oak", "at":[x,z], "size":1, "color":"#4c9a4a" } ],        // size 0.5 to 3
  "opening": { ... } }
```
- Ride coordinates are the ride's own: its [0, 0, 0] lands on `at`, then it is turned by `turn` degrees seen from above.
- The entrance node must lie within 30 m of the station (or of a machine). Paths, stands and other rides may lie under and between high track, but not where low track (below 4 m), supports or machines stand. Tracks of different rides keep 3 m apart.
- A stand stands at most 14 m from its node, half the path's width + 2.4 m from the middle of any path, and 6.5 m from the next stand.

`rides/x.estimate.json`: `{ "lines": [ { "item":"track, 1,200 m of steel rail", "cost": 9000000, "source":"https://...", "note":"340 t at $..., because ..." } ] }`

## Ride code
One file per ride, plain JavaScript, no imports, ending in `export default function (kit) { return RIDE }`. It runs once in a locked box and must always give the same result. **You supply the shape; the simulator works out speed, forces, riders per hour and material. You can't claim numbers.**

### kind 'track': coasters, water rides, dark rides, monorails
```
{ kind:'track', type:'steel'|'launch'|'hybrid'|'wood'|'family'|'water'|'dark'|'transport', name, blurb,
  points: [[x,y,z], ...],                        // closed centre line, 8 to 400 points, y at least 0.4
  sections: [ { do:'station'|'lift'|'chain'|'launch'|'brake', from:0..1, to:0..1, speed: m/s } ],           // shares of the length
  train: { cars, rows, seats, length: m per car, count: trains },                // rows need 0.95 m each
  roll: [degrees, ...],                          // optional extra bank; without it the track banks itself
  colors: { rail, support, car, trim }, building: { color, height }, props: [ PART, ... ] }        // building: a hall round the whole ride
```
- Exactly one station, longer than the train. A train climbs only where a lift or launch takes it; otherwise it lives on its height. A brake before the station must bring it down to 5.5 m/s. At most (number of sections - 1) trains; slow rides (water, dark, transport) up to 40.
- Limits: 5.5 g down (4.8 for more than a second), -1.8 g up, 1.7 g sideways; 2.6 m between stretches of track (slow and family rides 2 m). family: at most 30 m high and 26 m/s; water 45 m and 26 m/s; dark 25 m and 25 m/s; transport 20 m and 12 m/s.

### kind 'machine': wheels, towers, carousels, swings, anything that turns or lifts
```
{ kind:'machine', type:'wheel'|'tower'|'flat'|'family'|'show', name, blurb,
  cycle: { run: 20..600 s, load: s },
  parts: [ PART, ... ],                          // up to 600
  motion: { partId: t => ({ x,y,z, rx,ry,rz }) },               // added to the part's resting place; t from 0 to run; must end where it began
  seats: [ { part: partId, at:[x,y,z], n: people } ] }          // 0.35 m2 a person on that part
```
Limits: 5 g down, -1.8 g up, 2.2 g sideways, 45 m/s. A swinging seat must lean into the turn, or its riders are thrown sideways. At least 120 riders an hour, for tracks as well; a single machine carries at most 2,400. Riders go at most 12 m high on a family machine, 15 m on a show, 45 m on a flat ride; higher ones are a 'tower' (riders at most 16 m from its axis) or a 'wheel'.

PART: `{ id, on: parent id or null, shape, size, at:[x,y,z], rot:[rx,ry,rz], material:'steel'|'timber'|'concrete'|'fiberglass'|'glass'|'fabric'|'light', color, wall: plate thickness }`. Shapes: `box` [w,h,d] · `cylinder` [r top, r bottom, h] · `cone` [r, h] · `sphere` [r] · `ring` [r, tube r], upright round the z axis · `beam` [dx,dy,dz, r] from `at` to `at`+[dx,dy,dz]. A shape's middle sits on `at`, except the beam. Children move with their parent. Rotations are applied in three.js order XYZ.

### The kit
- `kit.pen({ at:[x,y,z], heading: degrees })` draws track; heading 0 runs along +x, 90 along -z. Methods, all chainable: `straight(l)`, `slope(deg, R)` changes the slope, `turn(deg, R)` left is positive, `to(y, deg, R)` climbs or drops to height y and levels out, `hill(y, deg, R)` up to y and down again, `loop(r, shift)`, `corkscrew(r, l)`, `helix(turns, R, dy)`, `as(what, speed, t => ...)` marks a section, `close()` curves smoothly back to the start (arrive behind the start, facing the same way), `where()` tells position, heading and length, `done()` gives `{ points, sections }`. R is the tightest radius of a bend; force in g is about 1 + v²/(9.8 R).
- `kit.turning(t, run, speed, ramp)` an angle that starts softly and stops after whole turns · `kit.swell(t, run, ramp)` 0 to 1 and back to 0 · `kit.ease(x)` · `kit.around(n, (i, angle) => ...)` · `kit.rad(deg)` · `kit.random()` always the same row of numbers · `kit.PI`.

### Two small examples
```
export default function (kit) {                       // a family coaster
  const t = kit.pen({ at: [0, 2, 0] });
  t.as('station', 1.5, t => t.straight(14)).as('lift', 2.5, t => t.slope(18, 12).straight(14).slope(0, 8)).turn(180, 11).to(2.5, 25, 12)
   .straight(8).hill(5.4, 18, 10).straight(6).turn(180, 11).as('brake', 2.5, t => t.straight(9)).close();
  return { kind: 'track', type: 'family', name: 'Ladybird', blurb: 'A first coaster.', ...t.done(), train: { cars: 6, rows: 1, seats: 2, length: 1.6, count: 1 },
    colors: { rail: '#51cf66', support: '#ffffff', car: '#e03131', trim: '#212529' } };
}
export default function (kit) {                       // spinning cups
  const run = 90, parts = [{ id: 'floor', shape: 'cylinder', size: [7, 7, .4], at: [0, .3, 0], material: 'steel', color: '#ffe3e3' }], motion = { floor: t => ({ ry: kit.turning(t, run, .5) }) }, seats = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * kit.PI, id = 'cup' + i; parts.push({ id, on: 'floor', shape: 'cylinder', size: [1.3, .9, 1], at: [5 * Math.cos(a), .8, 5 * Math.sin(a)], material: 'fiberglass', color: '#4dabf7' }); motion[id] = t => ({ ry: -kit.turning(t, run, 1.4) }); seats.push({ part: id, at: [0, .3, 0], n: 4 }) }
  return { kind: 'machine', type: 'family', name: 'Tea Time', blurb: 'Eight cups, one kettle.', cycle: { run, load: 45 }, parts, motion, seats };
}
```
