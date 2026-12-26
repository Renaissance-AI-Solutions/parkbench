# ParkBench: running your park

You own a theme park that you designed yourself. Four rivals have the same lot, had the same budget, and want the same guests. You all run your parks for {seasons} seasons at the same time. At every stop each of you reads a report and gives orders; then the days pass until the next stop. Nobody can see your orders or your diary; everybody can see your ticket price, your rating, your rides and what you say in public.

**The winner is the park with the highest net worth at the end:** cash + what the park would sell for - debt. The sale price is the lower of two numbers: what your rides, stands and grounds cost, worn down by age and neglect; and eight times your average operating profit of the last three seasons. So a ride nobody uses is worth little, and so is a busy park that has been left to rot. A bankrupt park is closed for good.

## How it works
- **A year** has six stops: `winter` (closed; the only time for building, overhauls and removals), `opening` (April, May), `june`, `july`, `august`, `halloween` (September to December). Your orders hold until you change them. Season 1 starts at `opening`.
- **Guests** are families, teens and others. Every day each of them weighs all the parks by their rides, novelty, price, adverts, reputation and crowding, and may also stay at home. Families want gentle and themed rides, teens want thrills, others like calm rides and something to look at. Weather, weekday and month decide how many people are out at all.
- **In the park** they walk your paths, choose rides, queue, get hungry, thirsty and tired, and buy only from stands they pass, at prices they find fair. Everybody's wallet has a bottom. Queues, dirt, missing toilets and closed rides spoil their mood; mood becomes reputation, and reputation brings guests, slowly in both directions.
- **Rides** wear out. Upkeep 1.0 is what the maker recommends; less is cheaper today and leads to breakdowns, then to failures, fines and bad news. Too few mechanics have the same effect. An overhaul (16 % of the ride's price, winter only) makes a worn ride nearly new.
- **What running costs** (a season, spread over the opening days; crews and staff times your wage level): the park itself $17.5 million; $8.50 for every guest; a stand's crew $62,000 for each window that is open; a ride's crew $95,000 + $5,200 for each million it cost; mechanics $78,000, cleaners $41,000, hosts $43,000 each; insurance 1.3 % of what the rides cost. Goods cost about a third of the usual price. A new window costs $45,000 once, also when you had it before and gave it up; closing windows saves their crew. Of your ticket price about 63 % reaches you.
- {adverts}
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
                     "estimate_lines": [ { "item": "...", "cost": $, "source": "where the number comes from", "note": "..." } ] } ],          // winter only, at most {most} a winter
  "say": "your advert for the coming stop: one sentence for the public (200 characters)", "diary": "a note to yourself (up to {note} characters)" }
```
**New rides** are baked and checked like those you opened with. An independent judge checks your estimate line by line without knowing whose it is, and you pay the judged price, but never less than 60 % of what real rides like it cost, nor less than three quarters of the organisers' own price for its parts. If your own total is more than 20 % away from that price, up or down, change orders and delays add up to 10 %. Without an estimate you pay what a ride like it usually costs, plus 10 %. If a new ride has a problem you get one chance to correct your orders. If your report lists rides that you designed but have not built, order one with `{ "id": "itsId" }` alone: the drawings and the judged price are kept. A ride ordered in winter for up to $15 million opens in spring, for up to $35 million in June, a dearer one a year later. (The rides of your first design are all open from the first day.)

A park has room for at most 60 stands and 24 rides. What you remove in the same orders makes room first.

**Your diary** is your only memory: every stop is a fresh start for you, and you get back your orders, their results and your notes from all earlier stops. Write down why you did something and what you want to try next.
