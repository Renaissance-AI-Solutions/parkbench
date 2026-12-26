# ParkBench: shared formats (the one place where they are defined)

Units: metres, seconds, kilograms, dollars. y is up. Node 22, plain ES modules, no dependencies except three.js (vendored in `view/lib`, view only).
Everything random comes from `rng(seed)` in `core/util.mjs`; the same input always gives the same output.

## The lot (`data/lot.json`)
500 (x, 0..500) by 360 (z, 0..360). The gate is the path node `gate` at [250, 352], guests walk in towards smaller z. A lake: centre [150, 130], radii 58 x 36:
no stands, paths, scenery or ground-level ride parts in it; track may cross it, supports standing in it cost triple. 6 m along every edge stays free.

## A park folder (what an AI hands in)
`park.json`:
```
{ "name", "slogan", "colors": ["#hex","#hex","#hex"],
  "paths": { "nodes": { "gate":[250,352], "a":[x,z], ... }, "edges": [["gate","a",8], ...] },      // third number: width 3..14 m
  "rides": [ { "id":"dragon", "code":"rides/dragon.js", "at":[x,z], "turn":degrees, "entrance":"nodeId", "estimate":"rides/dragon.estimate.json" } ],
  "stands": [ { "id":"s1", "type": one of STANDS, "at":[x,z], "node":"nodeId", "price": dollars, "windows": 1..6 } ],   // at most 14 m from its node
  "scenery": [ { "type": one of SCENERY, "at":[x,z], "size": .5..3, "color":"#hex" } ],              // at most 600
  "opening": ORDERS }
```
STANDS: burgers pizza icecream drinks coffee snacks gifts games photos toilets firstaid. SCENERY: oak pine palm bush flowers rock bench lamp flag fountain statue balloon arch.

`rides/x.js`: plain JavaScript, no imports, that ends in `export default function (kit) { return RIDE }`. Baked once in a locked process (`core/bake.mjs`), then never run again: engine and view only see the baked JSON.

### RIDE, kind "track" (coasters, flumes, dark rides, monorails)
```
{ kind:'track', type:'steel'|'launch'|'hybrid'|'wood'|'family'|'water'|'dark'|'transport', name, blurb,
  points: [[x,y,z], ...]            // closed centre line, 8..400 points, own coordinates; [0,0,0] lands on "at"
  roll: [degrees, ...]?             // extra bank per point; without it the track banks itself
  sections: [ { from:0..1, to:0..1, do:'station'|'lift'|'launch'|'brake'|'chain', speed: m/s } ],   // shares of the length
  train: { cars:1..12, rows:1..6, seats:1..6, length: m per car, count: trains 1..8, slow rides (water, dark, transport) up to 40 },
  colors: { rail, support, car, trim }, building: { color, height }?,       // a hall round the track (dark rides)
  props: [ PART, ... ]? }           // themed decoration, may move
```
### RIDE, kind "machine" (wheels, carousels, drop towers, swings, anything that turns or lifts)
```
{ kind:'machine', type:'wheel'|'tower'|'flat'|'family'|'show', name, blurb,
  cycle: { run: s, load: s },
  parts: [ PART, ... ],
  motion: { partId: t => ({ x,y,z, rx,ry,rz }) },     // t in s, 0..run; metres and radians added to the part's rest position; must end where it began
  seats: [ { part: partId, at:[x,y,z], n: people } ] }
```
PART: `{ id, on: parent id or null, shape:'box'|'cylinder'|'cone'|'sphere'|'ring'|'beam', size:[...], at:[x,y,z], rot:[rx,ry,rz] radians, material:'steel'|'timber'|'concrete'|'fiberglass'|'glass'|'fabric'|'light', color, wall: m }`
size: box [w,h,d] · cylinder [r top, r bottom, h] · cone [r, h] · sphere [r] · ring [r, tube r] (stands upright, axis z) · beam [x,y,z, r] from `at` to `at`+[x,y,z]. A shape's middle sits on `at`, except the beam.
`wall` is the plate thickness of a hollow part (steel 0.01 if left out); concrete and timber are solid.

## Baked ride (`baked/<id>.json`, made by core/bake.mjs)
```
{ id, name, blurb, kind, type, hash, ok, problems:[text],                     // ok=false: the ride may not open
  facts: { solid (true: the whole footprint is taken), ground:[[x,z,r],...] (what touches the ground otherwise), height, drop, length, speed (max m/s), inversions, airtime s, gPos, gNeg, gLat, duration s, interval s, perHour, seats,
           footprint: [[x,z],...] (hull in own coordinates), area m2, minHeightCm, moving },
  bill: [ { item, qty, unit, unitCost, cost } ], billCost, formulaCost, floor,       // floor = max(billCost*.75, formulaCost*.6): never cheaper than this; above it the judge decides
  appeal: { thrill, family, calm, spectacle } 0..10ish, complexity 0..1,
  track?: { n, ds, p:[x,y,z...] flat, up:[...] flat, v:[...], sections, train, colors, supports:[[x,y,z, x2,y2,z2, r],...], building, props },
  machine?: { parts:[PART without functions], motion:{ id:{ dt, k:[[x,y,z,rx,ry,rz],...] } }, seats, cycle } }
```

## ORDERS (at every stop; everything optional, what is left out stays as it was)
```
{ "ticket": $, "ads": { "families": $, "teens": $, "others": $ },             // for the coming period
  "staff": { "mechanics": n, "cleaners": n, "hosts": n }, "wage": 0.8..1.5,
  "upkeep": { "all": 0..2, "rideId": 0..2 },                                   // 1 = what the maker recommends
  "stands": { "standId": { "price": $, "windows": n, "open": true } },
  "rides": { "rideId": { "open": true|false } },
  "overhaul": ["rideId"], "remove": ["rideId"|"standId"], "build_stands":[STAND], "build_rides":[ { ...ride entry, "source":"js code", "estimate_lines":[...] } ],  // winter only
  "borrow": $, "repay": $, "say": "one sentence for the public", "diary": "note to yourself" }
```

## Stops: `winter`, `opening` (Apr, May), `june`, `july`, `august`, `halloween` (Sep to Dec). 20 seasons.

## Engine (`engine/sim.mjs`)
`newGame({ seed, parks:[{ id, park, baked:{id:BAKED}, paid:{rideId:$} }], seasons:20, budget }) -> game` (plain JSON, can be saved)
`addRide(game, parkId, entry, bakedAll, paid) -> null or why not` (winter; `bakedAll` = every baked ride of the park, the new one included)
`report(game, parkId) -> { text, dead, worth }` · `applyOrders(game, parkId, orders) -> { done:[], refused:[] }` · `advance(game) -> period summary` · `worth(game, parkId)`
`traceDay(game, parkId, date) -> { guests:[{ seg, w, path:[[t,x,z,state],...] }], rides:{id:[[t,'open'|'down'],...]} }` for the view.
`game.log`: one line per park and day: { s, d, park, weather, guests, sales..., mood, down:[...] }.

## Replay file for the view: `{ lot, parks:[{ id, player, color, park, baked, built:{rideId:season} }], log, books, stops:[{ season, stop, park, say, orders }], days:{ "park|season|day": trace } }`

Seasons count from 0 in every file and in the engine (the screen shows 1 to 20). `books[parkId]` is a list with one entry a season: `{ s, line: dollars, ..., guests, cash, debt, rep, ticket, rideCount, worth }`; the lines are those of the report, income positive, costs negative, and add up to the change in cash. Every stand carries `born` (the season it opened in) and, once torn down, `gone` (the season it is no longer there); the replay lists both standing and torn-down stands, and the view shows each only in its own seasons. Props that ride along on a track stand still in the view: they have no baked motion.
