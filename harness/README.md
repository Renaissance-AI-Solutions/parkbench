# ParkBench harness: how to run each step

All output goes to `./runs` (or `$PARKBENCH_ART`) (ART). Run from the repository root. Without `--official` a run is practice, and its name, files and tables say so.

| Step | Command |
|---|---|
| 0. Seal the rules, once, before an official run | `python3 harness/seal.py write` (later: `check`) |
| 1. Build, 90 minutes, all at once. Qwen's tool and web search are tried first, for a few cents; if they fail, nobody's clock starts | `python3 harness/build.py --run NAME --players opus,astra,grok,qwen --official` |
| 1b. Neon, at any time, manually | `NEON.md`, part 1 |
| 2. Judge the costs (GLM by the Nous proxy) | `python3 harness/judge.py --run NAME --official` |
| 3. Play 20 seasons (begins with every AI choosing its rides at the judged prices) | `python3 harness/play.py --run NAME --players opus,astra,grok,qwen,neon --seed N --official` |
| 3b. Neon | `NEON.md`, part 2 |

Practice: drop `--official`; players can also be `name=claude-haiku-5-5`, `name=scripted:steady`, `name=scripted:neglect:steady` (policy:park) or `name=model@PARK_FOLDER`. `--stub` uses the tiny task in `test/stub`.

**Stopping and going on.** `play.py` with the same words goes on at the last stop; answers that have arrived are kept. `judge.py` never asks twice for the same thing. `build.py` leaves finished players alone; a room without a finished build has to be looked at and removed by hand.

**Adverts (since 12-26, v2 rule).** The words count: `adverts.py` lets GLM score every park's `say` at every stop, blind, and `engine/rules.mjs` WORDS turns the score into reach. `--money-only` plays as in contest 1. The next official contest needs a new seal; contest 1's rules and seal are kept in `ART/runs/contest-1/rules-as-sealed`.

**Money.** Qwen answers only while `ART/runs/NAME/purse-qwen4-max.json` = `{"ceiling": dollars, "spent": 0}` allows it, for building and playing together. Nothing here makes that file: it is written by hand before an official run, and only for official runs (ty, 12-24: up to $60, "save qwen usage for official rounds"). The $60 is for all official rounds together: a second round gets what the first has left. A call is only made if the purse could pay for the dearest answer possible, so the limit can't be passed. Searches cost 1 cent each, repeated text is charged at twice the price that public lists give ($0.15 instead of $0.075 a million), and an answer that breaks off is charged too. `play.py` says after every stop where Qwen's spending leads. If the purse runs out, the whole game pauses and is saved; it goes on when you raise the ceiling. The judge stops at $5 for all runs together (`ART/judge/spend.jsonl`). If it is out of money or can't be reached, `play.py` saves and stops instead of letting anybody build at an unjudged price.

**What is where in `ART/runs/NAME`:** `build-PLAYER/` (cage.sb, transcripts, info.json: tokens, minutes, searches, pages) · `parks/PLAYER/` (the park as accepted, baked by us, prices.json) · `judge/` (every question and answer) · `play-PLAYER/` (report, reply and orders of every stop) · `game.json` · `replay.json` · `result.txt`.

**Prices.** price = the judge's median line by line, never below the higher of 75 % of our own price for the parts and 60 % of what real rides like it cost; a player's own total more than 20 % off adds up to 10 % (change orders). The judge sees quantities, not our prices. Then `play.py` shows every AI its prices once and lets it choose what to build (`play-PLAYER/S00-choice/final.json`); the rest stays as drawings (`not_built.json`) that can be ordered in any winter. A choice that is too dear is sent back once, then taken in the order named, skipping what doesn't fit.

**Before showing raw transcripts:** Claude Code tells Claude players the account's e-mail address, so search for it first.

**Tests:** `test/adverts_test.py` (the advert judge against a pretend one; asks nobody), `test/cage_test.py` (tries to break out), `test/fakes_test.py` (Qwen's loop, search and purse against a pretend Alibaba, Antigravity seat, unreadable replies; asks nobody), `test/resume_test.py` (killed and resumed = same game; seal), `test/room_test.py` (a room works and holds no prices), `test/budget_test.py` (choosing rides at the judged prices), `test/lowball_test.py` (does it pay to ask for too little? live, about ten cents the first time), `test/judge_test.py` (`--offline`, or live for about four cents).
