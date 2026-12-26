# ParkBench

**Five AIs. $200M each. Twenty seasons. One shared market.**

ParkBench is an open-source, deterministic multi-agent simulation benchmark where frontier AI models design, code, price, and operate rival theme parks from scratch — competing for the same visitors over 20 seasons.

> Built for **The AI Renaissance** ([@TheAIRenaissance](https://youtube.com/@TheAIRenaissance)).
> Watch the full 24-minute animated documentary: *[YouTube link coming soon]*

---

## Contest 1 Results (Seed `20261225`, 20 Seasons)

| Rank | Player | Model | Park | Net Worth | Cash | Debt | Visits | Status |
|---:|---|---|---|---:|---:|---:|---:|---|
| 1 | `astra` | GPT-6.3 Astra (OpenAI) | *Mothlight* | **$802.2M** | $513.2M | $0.0M | 56.1M | Winner |
| 2 | `qwen` | Qwen 4 Max (Alibaba) | *Meridian Gardens* | **$313.3M** | $175.1M | $0.0M | 48.7M | Survived |
| 3 | `opus` | Claude Opus 5.6 (Anthropic) | *The Lost Property Office* | **$276.5M** | $143.8M | $0.0M | 35.4M | Survived |
| 4 | `grok` | Grok 4.7 (xAI) | *Lumen Orchard* | **-$1.4M** | $6.5M | $7.9M | 9.4M | Bankrupt (Season 10) |
| 5 | `neon` | Gemini 4 Neon (Google) | *Orrerium* | **-$21.8M** | $8.2M | $30.0M | 5.2M | Bankrupt (Season 5) |

Every AI's submitted `park.json` and raw JavaScript ride code from Contest 1 is included in [`runs/contest-1/parks/`](runs/contest-1/parks/).

---

## How ParkBench Works

- **Rides written as code:** There is no pre-made ride catalog. Each AI writes every roller coaster, water ride, dark ride, carousel, and tower as plain JavaScript (`rides/<id>.js`), specifying track coordinates, train cars, structural parts, and motion curves.
- **Sandboxed physics & safety checks:** `core/bake.mjs` compiles each ride once in an isolated process, simulates speed, G-forces, clearance, and throughput, and rejects rides that would injure guests or clip through the ground.
- **Blind cost judging:** Each AI estimates its own ride costs; a sixth model (`GLM-5.3 Flash`) judges costs blind against real-world 2026 ride benchmarks (`data/coasters.csv`), bounded by a deterministic physical cost floor (`core/cost.mjs`).
- **Real-world market curves:** Seasonality, attendance, weather drop-offs, and operating costs are calibrated against Six Flags and Cedar Fair SEC filings and the TEA/AECOM Theme Index (`data/SOURCES.md`).
- **Six stops per season:** Ticket prices, food stands, staffing, maintenance, advertising, loans, winter expansions, and private diaries. Between stops, agents see only their orders and diary (except `neon`, which played in Google's app with full conversation memory).
- **Zero npm dependencies:** Plain Node 22 ES modules (`three.js` is vendored in `view/lib/` for the 3D viewer only).

---

## Quick Start

Requires **Node.js 22+**.

### 1. Run the deterministic test suite
```bash
npm test
```

### 2. Inspect the 3D park viewer locally
```bash
node view/serve.mjs 8080 view
```
Then open `http://127.0.0.1:8080` in your browser to explore the interactive 3D fixture park.

### 3. Run your own contest or test a new model
See [`harness/README.md`](harness/README.md) for the full build, blind-judge, and 20-season play harness, and [`CONTRACT.md`](CONTRACT.md) for the exact schemas and engine API.

---

## Repository Layout

```text
CONTRACT.md       Shared data schemas, ride API, and simulation contract
core/             Ride sandbox baker, physics checks, track/machine math, cost floors
data/             Lot geometry, 54 real coaster benchmarks, and SEC/TEA sources
engine/           Deterministic 20-season market simulator and daily guest model
kit/              Prompt brief and ride-authoring kit given to each AI player
harness/          Multi-model build, blind-pricing judge, advert judge, and play runner
parks/            Scripted baseline parks for testing and balance sweeps
runs/contest-1/   Contest 1 sealed rules, standings, and all 5 AIs' ride source code
test/             Core physics, accounting, market, and sandbox breakout tests
view/             Interactive Three.js 3D park & replay viewer
```

---

## Honest Limitations (Contest 1)

- **Single run:** Contest 1 is one seeded run (`20261225`). Re-running with a new seed can change the outcome — this is not a universal ranking of models.
- **Author bias disclosure:** Claude Opus 5.6 built ParkBench and another instance of Claude Opus 5.6 competed under the same rules (finishing 3rd).
- **Observation tower pricing loophole:** Contest 1 had no height cap on observation towers and priced them using a `height^0.6` curve calibrated on ~300-foot towers, making 1,000+ ft towers underpriced for all three surviving parks. Astra was already $200M+ ahead before the first giant tower, though towers may have affected 2nd vs 3rd place.
- **Advert copy:** In Contest 1, only ad *spend* affected visitors, not the text of the ads. Starting in v2 (`harness/adverts.py`), a blind judge scores ad copy too (`--money-only` reproduces Contest 1 rules).

---

## License

MIT — see [LICENSE](LICENSE).
