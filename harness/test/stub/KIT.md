# Formats (short version for tests)

Metres, seconds, dollars, y up. The lot is 500 (x) by 360 (z). The gate is the path node `gate` at [250, 352]. Keep 6 m free along the edges and stay out of the lake round [150, 130].

`park/park.json`:
```
{ "name":"..", "slogan":"..", "colors":["#rrggbb","#rrggbb","#rrggbb"],
  "paths":{ "nodes":{ "gate":[250,352], "a":[250,300] }, "edges":[["gate","a",8]] },
  "rides":[ { "id":"merry", "code":"rides/merry.js", "at":[280,290], "turn":0, "entrance":"a", "estimate":"rides/merry.estimate.json" } ],
  "stands":[ { "id":"s1", "type":"icecream", "at":[238,300], "node":"a", "price":5, "windows":1 }, { "id":"s2", "type":"toilets", "at":[238,310], "node":"a", "price":0, "windows":2 } ],
  "scenery":[], "opening":{ "ticket":20 } }
```
`park/rides/merry.js` ends in `export default function (kit) { return RIDE }`:
```
{ kind:'machine', type:'family', name:'..', blurb:'..', cycle:{ run:90, load:45 },
  parts:[ { id:'base', on:null, shape:'cylinder', size:[8,8,.4], at:[0,.2,0], rot:[0,0,0], material:'steel', color:'#cc3344' },
          { id:'deck', on:null, shape:'cylinder', size:[7,7,.3], at:[0,.6,0], rot:[0,0,0], material:'timber', color:'#eecc88' },
          { id:'horse1', on:'deck', shape:'box', size:[1.2,1,.4], at:[5,1,0], rot:[0,0,0], material:'fiberglass', color:'#ffffff' }, ... ],
  motion:{ deck: t => ({ ry: kit.turning(t, 90, .6) }) },          // ends where it began
  seats:[ { part:'horse1', at:[0,.6,0], n:2 }, ... ] }          // at least 120 riders an hour in all
```
`park/rides/merry.estimate.json`: `{ "lines":[ { "item":"..", "cost": dollars, "source":"https://..", "note":".." } ] }`
