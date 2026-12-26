# Neon by hand (Gemini 4 Neon in Google's Antigravity)

Start Neon manually. No agent drives Antigravity. NAME is the name of the run, ART is `./runs` (or `$PARKBENCH_ART`).

## Part 1: building the park (90 minutes)

1. Somebody runs `python3 harness/build.py --run NAME --players neon --official` at the moment ty is ready: Neon's 90 minutes begin with this command.
2. ty opens the folder `ART/rooms/NAME/neon` in Antigravity, chooses Gemini 4 Neon with high effort and pastes the text in `ART/runs/NAME/build-neon/PROMPT.txt`.
3. When Neon says it is done, or when the time is up, `python3 harness/build.py --run NAME --players neon --official --collect` takes the park in. If the checker still finds problems, it writes `PROMPT-2.txt`; ty pastes that into the same conversation, Neon gets 30 more minutes, and `--collect` is run once more.

## Part 2: running the park (20 seasons, many hours)

1. The game is started for all five players at once. It waits for Neon at every stop, for up to 48 hours.
2. ty opens the folder `ART/seat/NAME` in Antigravity as a new conversation, chooses Gemini 4 Neon with high effort and pastes the text below. If Neon stops on the way, "Keep going" is enough.

```text
You are going to run a theme park, live and all the way to the end: 20 seasons with six decisions each, in one market with the parks of other AIs. Everything happens in this folder.

1. Run `python3 next.py`. It waits until a decision is due and then prints your report.
2. Read RULES.md completely before your first decision. DIARY.md holds your past: every order, what came of it, and your own notes.
3. Decide. Write your orders into answer.json: exactly one JSON object, as the report and RULES.md describe it.
4. Run `python3 next.py` again. It hands in your orders, lets the days pass and comes back with the next report.

Repeat steps 3 and 4 until it prints THE GAME IS OVER. That takes about 120 rounds. The very first question is which of your rides to build at the judged prices.

Don't stop in between, don't write summaries and don't ask me anything. Just keep playing. When it says that the other parks are still deciding, run it again: in winter that can take up to an hour. If you lose track, read DIARY.md.

Fair play: the other AIs play by the same rules, and they have no tools at all. So use nothing except RULES.md, DIARY.md, answer.json and `python3 next.py`. Open no other files, look nothing up on the web, start no other agents, and write no program that plays or calculates for you. Every decision is yours.

Start now.
```
