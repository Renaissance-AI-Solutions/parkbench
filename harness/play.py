#!/usr/bin/env python3
"""The operating phase: {seasons} seasons, six stops each. Before the first one every AI sees the judged prices of its rides and chooses which of them to build. At every stop all players think at the same time, the park world stands still, then the orders are carried out in a fixed order and the days pass.
python3 harness/play.py --run NAME --players opus,astra,grok,qwen,neon [--seasons 20] [--seed 1] [--official] [--trace 1,2,3,5,10,15,20]
    a player is a name (its park is ART/runs/NAME/parks/PLAYER, from build.py and judge.py), name=model, name=scripted:POLICY or name=scripted:POLICY:PARK (a park from parks/scripted), or name=model@PARK_FOLDER (practice only)
Everything lands in ART/runs/NAME. The game is saved after every stop: started again with the same words it goes on where it stopped, and an answer that has arrived is never asked for twice. At the end: replay.json for the viewer, result.json and result.txt."""
import argparse, json, os, re, shutil, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import adverts, ask, judge, seal; from common import ART, COLORS, H, MODELS, NODE, ROOT, STOPS, bake, baked, load, now, parsed, plain, put, run_name, safe, text
MOST, NOTE, WAITS = 3, 3000, (5, 20, 60, 180, None); KEYS = {'ticket', 'ads', 'staff', 'wage', 'upkeep', 'stands', 'rides', 'overhaul', 'remove', 'build_stands', 'build_rides', 'borrow', 'repay', 'say', 'diary'}
SPARE = ['#e8590c', '#0ca678', '#7048e8', '#f59f00', '#1c7ed6', '#c2255c']
class Engine:
    """The node process that holds the game."""
    def __init__(s): s.p = subprocess.Popen([NODE, '--max-old-space-size=4096', f'{H}/bridge.mjs'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env=plain()); s.lock = threading.Lock()
    def __call__(s, op, **k):
        with s.lock: s.p.stdin.write(json.dumps(dict(k, op=op)) + '\n'); s.p.stdin.flush(); l = s.p.stdout.readline()
        if not l: raise SystemExit('the engine has died; start me again')
        o = json.loads(l)
        if 'error' in o: raise RuntimeError(f'engine, {op}: {o["error"]} {o.get("stack", "")}')
        return o['ok']
def usable(o): return isinstance(o, dict) and (not o or bool(KEYS & set(o)))
def chosen(o): return isinstance(o, dict) and isinstance(o.get('build'), list)
def fits(ids, paid, room):
    """The rides of a list that the money reaches for, taken in order; one that is too dear is skipped."""
    out = []
    for k in ids: out += [k] if k not in out and sum(paid[q] for q in out) + paid[k] <= room else []
    return out
def usd(x): return ('-' if x < 0 else '') + f'${abs(x) / 1e6:.1f}M'
SAY = dict(on='''**Your adverts.** Money decides how many people see them, and fades: about 3.5 % is forgotten every opening day. The words decide what they do. At every stop an independent judge reads all parks' `say` sentences, without knowing who wrote them, and scores each for families, teens and others from 0 to 10. A dollar spent on a group works like $0.40 at a score of 0, like $1 at 5 (ordinary) and like $1.60 at 10. A false promise (a wrong price, a ride you don't have) gets at most 2, a sentence people have read before at most 3. Your report tells you how the last one went down.''', off='''**Your adverts.** The money you spend on them counts; the words of `say` are read by your rivals only.''')
def rules(seasons, stub=False, words=True): kit = f'{H}/test/stub/KIT.md' if stub else f'{ROOT}/kit/KIT.md'; return text(f'{H}/OPERATE.md').replace('{adverts}', SAY['on' if words else 'off']).replace('{seasons}', str(seasons)).replace('{most}', str(MOST)).replace('{note}', f'{NOTE:,}') + (f'\n\n# The ride kit (for new rides)\n\n{text(kit)}' if os.path.exists(kit) else '')
def diary(stops, id):
    """What an AI is told about its own past: every stop with its orders, what came of them and its note."""
    out = []
    for e in stops:
        if e['park'] != id: continue
        o = {k: v for k, v in (e['orders'] or {}).items() if k not in ('diary', 'say')}; r = e.get('result') or {}; out.append(('## Before the opening: you designed and built your park' if e.get('opening') else f'## Season {e["season"] + 1}, {e["stop"]}') + f'\nYour orders: {json.dumps(o, ensure_ascii=False)}' + ('' if not e.get('unusable') else '\nYOUR REPLY COULD NOT BE READ, TWICE, SO EVERYTHING STAYED AS IT WAS.') + (f'\nBuilt: {", ".join(q["id"] + " for " + usd(q["paid"]) for q in e["rides"])}' if e.get('rides') else '') + (f'\nRefused: {"; ".join(e["refused"])}' if e.get('refused') else '') + (f'\nYou said in public: "{e["orders"]["say"][:200]}"' if isinstance((e['orders'] or {}).get('say'), str) else '') + (f'\nHow that went down, 0 to 10: ' + ', '.join(f'{k} {e["advert"][k]:g}' for k in adverts.GROUPS) + (' (not true)' if e['advert']['false'] else '') + (' (heard before)' if e['advert']['stale'] else '') if e.get('advert') else '') + (f'\nResult: {r["guests"]:,} guests, cash {"+" if r["change"] >= 0 else ""}{usd(r["change"])}, net worth {usd(r["worth"])}' if r else '') + (f'\nYour note: {e["orders"]["diary"][:2 * NOTE + 100 if e.get("opening") else NOTE]}' if isinstance((e['orders'] or {}).get('diary'), str) else ''))
    return '# Your diary\n\n' + ('\n\n'.join(out) or 'Your diary is still empty.')
class Player:
    def __init__(s, name, model, folder=None, policy=None): s.id, s.model, s.folder, s.policy = name, model, folder, policy
def unbuilt(Q):
    return ('\n\nDESIGNED BUT NOT BUILT. The drawings are kept: in any winter you can order one with {"id": "..."} alone in build_rides, at this price and in its old place (or give a new "at", "turn", "entrance").\n' + '\n'.join(f'- {k} ({v.get("type")}): ${v["paid"]:,}' for k, v in Q.items())) if Q else ''
class Game:
    def __init__(s, o):
        s.o = o; s.run = run_name(o.run, o.official); s.dir = f'{ART}/runs/{s.run}'; s.players = [s.who(p) for p in o.players.split(',')]; s.file = f'{s.dir}/game.json'; s.engine = Engine(); s.words = not o.money_only; s.rules = rules(o.seasons, o.stub, s.words); os.makedirs(s.dir, exist_ok=True); assert len({p.id for p in s.players}) == len(s.players), 'two players with the same name'
        s.mark = '' if o.official else 'PRACTICE '; s.seal = seal.demand() if o.official else None; s.plan = dict(practice=not o.official, run=s.run, seed=o.seed, seasons=o.seasons, effort=ask.EFFORT, players={p.id: p.model or f'script: {p.policy}' for p in s.players}, parks={p.id: p.folder for p in s.players}, seal=s.seal, **(dict(words=True) if s.words else {}))
    def who(s, w):
        name, _, m = w.partition('='); safe(name)
        if m.startswith('scripted:'): _, pol, *park = m.split(':'); return Player(name, None, f'{ROOT}/parks/scripted/{(park or [pol])[0]}', pol)
        m, _, folder = (m or MODELS.get(name, '')).partition('@'); assert m, f'{name}: which model?'; assert not (folder and s.o.official), 'in an official run every park comes from its build phase'; return Player(name, m, folder or f'{s.dir}/parks/{name}')
    def say(s, *a): t = ' '.join(map(str, a)); print(t, flush=True); open(f'{s.dir}/log.txt', 'a').write(f'{now()} {t}\n')
    def park(s, p): return f'{s.dir}/play-{p.id}/park'
    def open(s):
        """The game from its last stop, or a new one."""
        meta = load(f'{s.dir}/meta.json')
        if meta: bad = [k for k in s.plan if meta.get(k) != s.plan[k]]; assert not bad, f'this run was started with other settings ({", ".join(bad)}): choose another run name'; code = seal.short()
        if meta and meta.get('code') != code: s.say('WARNING: engine, core or rules have changed since this practice run was started. Its later seasons follow other rules.'); put(f'{s.dir}/meta.json', dict(meta, mixed_rules=True))
        P = [dict(id=p.id, dir=s.park(p)) for p in s.players]
        if os.path.exists(s.file): st = s.engine('load', file=s.file, parks=P); s.say(f'{s.mark}goes on at season {st["season"] + 1}, {st["stop"]}' if not st['over'] else 'the game is over already'); return st
        T = {}
        for p, q in zip(s.players, P):
            assert os.path.exists(f'{p.folder}/park.json'), f'{p.id}: no park in {p.folder}'; shutil.rmtree(q['dir'], True); shutil.copytree(p.folder, q['dir'], ignore=shutil.ignore_patterns('.DS_Store')); c, _ = bake(q['dir']); B = baked(q['dir']); J = load(f'{q["dir"]}/park.json'); shut = [k for k, b in B.items() if not b.get('ok')]
            if shut: s.say(f'{p.id}: does not open: {", ".join(shut)}'); [os.remove(f'{q["dir"]}/baked/{k}.json') for k in shut]
            J['rides'] = [r for r in J.get('rides') or [] if r.get('id') in B and r['id'] not in shut]; put(f'{q["dir"]}/park.json', J); prices = (load(f'{p.folder}/prices.json') or {}).get('rides') or {}
            if p.policy or p.folder.startswith(f'{ROOT}/parks/scripted'): prices = {k: dict(paid=max(b['floor'], b['formulaCost'])) for k, b in B.items()}
            miss = [r['id'] for r in J['rides'] if r['id'] not in prices]; assert not miss, f'{p.id}: no judged price for {", ".join(miss)}; run judge.py first'; q['paid'] = {k: max(v['paid'], B[k]['floor']) for k, v in prices.items() if k in B}; z = c['costs']; T[p.id] = (J, B, prices, z['budget'] - z['site'] - z['paths'] - z['stands'] - z['scenery'])
            if c.get('problems'): s.say(f'{p.id}: opens with problems: ' + '; '.join(map(str, c['problems']))[:600])
        with ThreadPoolExecutor(len(P)) as ex: C = {p.id: ex.submit(s.choose, p, *T[p.id], q['paid']) for p, q in zip(s.players, P)}
        for p, q in zip(s.players, P):
            J, B, _, room = T[p.id]; build, note = C[p.id].result(); first = J['rides']; cut = [r['id'] for r in first if r['id'] not in build]; J['rides'] = [r for r in first if r['id'] in build]; J['opening'] = J['opening'] if isinstance(J.get('opening'), dict) else {}
            if note: J['opening']['diary'] = f'{str(J["opening"].get("diary") or "")[:NOTE]}\nWhen you saw the judged prices and chose your rides you noted: {note[:NOTE]}'.strip()
            put(f'{q["dir"]}/park.json', J); [os.remove(f'{q["dir"]}/baked/{k}.json') for k in cut]
            if cut: put(f'{q["dir"]}/not_built.json', {r['id']: dict(r, paid=q['paid'][r['id']], type=B[r['id']].get('type')) for r in first if r['id'] in cut})
            if p.model or cut: s.say(f'{p.id}: opens with {len(build)} of {len(first)} rides for {usd(sum(q["paid"][k] for k in build))} of {usd(room)}' + (f'; kept as drawings: {", ".join(cut)}' if cut else ''))
        try: st = s.engine('new', seed=s.o.seed, seasons=s.o.seasons, parks=P, words=s.words)
        except RuntimeError as e: raise SystemExit(f'the game can\'t start: {e}')
        put(f'{s.dir}/meta.json', dict(s.plan, started=now(), code=seal.short())); s.engine('save', file=s.file); s.say(f'{s.mark}new game: {s.o.seasons} seasons, seed {s.o.seed}, ' + ', '.join(f'{k} ({v})' for k, v in s.plan['players'].items())); return st
    # ---------- before the opening
    def choose(s, p, J, B, prices, room, paid):
        """The judged prices are in: which of its rides does a player build? Returns (their ids, its note). Scripts, and players whose reply can't be used, build in the order of their list and skip what the money no longer reaches for."""
        ids = [r['id'] for r in J['rides']]; at = f'{s.dir}/play-{p.id}/S00-choice'
        if p.policy or not p.model or not ids: return fits(ids, paid, room), ''
        def line(k):
            f, v = B[k].get('facts') or {}, prices[k]; own = v.get('own_total'); return f'- {k} "{str(B[k].get("name") or k)[:60]}" ({B[k].get("type")}, {f.get("height") or 0:.0f} m high, {f.get("perHour") or 0:,.0f} riders an hour): ${paid[k]:,.0f}' + (f' (your estimate: ${own:,.0f})' if own else '')
        told = f"""# The judged prices

Your park is designed, and the judge has priced your rides. After ground works, paths, stands and scenery you have ${round(room):,} left. Your rides are paid from it now, and what remains is your cash for the start: the park itself costs about $17.5 million a season, and crews, staff, goods, insurance and adverts come on top, before the guests bring money.

""" + '\n'.join(map(line, ids)) + f"""

All together: ${sum(paid[k] for k in ids):,.0f}.

Choose the rides your park opens with. Everything you build now is open on the first day of season 1, however dear it is; the building times in the rules are for rides ordered in later winters. The drawings of the others are kept: in any later winter you can order them at the price given here. Paths, stands and scenery stay as they are."""; ask_ = '\n\nReply with one JSON object: { "build": ["rideId", ...], "diary": "a note to yourself: what you chose, what you plan next" }'
        base = [s.rules, '# Your diary\n\n' + (str((J.get('opening') or {}).get('diary') or '')[:NOTE] or 'Your diary is still empty.')]; put(f'{at}/report.txt', told); o, info = s.get(p, base + [told + ask_], at, chosen); again = False
        pick = lambda o: list(dict.fromkeys(k for k in ((x.get('id') if isinstance(x, dict) else x) for x in o['build']) if isinstance(k, str) and k in paid and k in ids))
        if o and sum(paid[k] for k in pick(o)) > room:
            again = True; n = sum(paid[k] for k in pick(o)); s.say(f'  {p.id}: chose rides for {usd(n)}, has {usd(room)}; asked once more'); o2, _ = s.get(p, base + [told + f'\n\nYou chose {", ".join(pick(o))}. Together they cost ${n:,.0f}, which is ${n - room:,.0f} more than you have. Choose again. This is the last chance: if it is still too much, your rides are built in the order you name them, and those the money no longer reaches for are left out.' + ask_], at + '-corrected', chosen); o = o2 or o
        build = fits(pick(o) if o else ids, paid, room); note = str((o or {}).get('diary') or ''); put(f'{at}/final.json', dict(money=round(room), paid={k: paid[k] for k in ids}, build=build, kept=[k for k in ids if k not in build], asked_again=again, unusable=o is None, diary=note, seconds=info.get('seconds'))); return build, note
    # ---------- one player at one stop
    def get(s, p, texts, raw, good=usable):
        """One readable reply. A service that fails is asked five times and then the whole game waits; an unreadable reply is asked for once more and then given up."""
        spoiled = 0; w = iter(WAITS)
        while True:
            n = '-again' if spoiled else ''; kept = f'{raw}-reply{n}.txt'          # an answer from before a stop is used, not asked for again
            try: reply, info = (text(kept), load(f'{raw}-info{n}.json')) if os.path.exists(f'{raw}-info{n}.json') and os.path.exists(kept) else ask.ask(p.model, texts, raw)
            except ask.Broke as e: raise SystemExit(f'PAUSED, nobody loses anything: {e}. The game is saved. ty decides: raise the ceiling in that purse and start me again with the same words, or leave it.')
            except Exception as e:
                t = next(w); s.say(f'  {p.id}: {type(e).__name__} {str(e)[:200]}')
                if t is None: raise SystemExit(f'{p.id} gives no answer after five tries. The game is saved; start me again later.')
                time.sleep(t); continue
            o = parsed(reply); put(f'{raw}-reply{"-again" if spoiled else ""}.txt', reply); put(f'{raw}-info{"-again" if spoiled else ""}.json', info)
            if good(o): return o, info
            spoiled += 1
            if spoiled == 2: return None, info
            texts = texts[:-1] + [texts[-1] + '\n\nYour last reply was not one JSON object ' + ('with orders' if good is usable else 'with a "build" list') + ', so nobody could read it. Reply with the JSON object only.']
    def plans(s, p):
        """Rides of the first design that the money did not reach for and that have not been built since."""
        have = {r['id'] for e in load(s.file)['harness']['stops'] if e['park'] == p.id for r in e.get('rides') or []}
        return {k: v for k, v in (load(f'{s.park(p)}/not_built.json') or {}).items() if k not in have}
    def rides(s, p, o, at):
        """Bakes and prices the new rides of some orders. Returns ([{entry, file, paid}], complaints)."""
        new, bad = [], []; plans = s.plans(p); known = {}; L = o.get('build_rides'); L = L if isinstance(L, list) else []
        if len(L) > MOST: bad.append(f'only {MOST} new rides a winter; the rest was left out')
        P = load(f'{s.park(p)}/park.json'); d = f'{at}/new'; shutil.rmtree(d, True); E = []
        for r in L[:MOST]:
            id = r.get('id') if isinstance(r, dict) else None
            if isinstance(id, str) and id in plans and not r.get('source') and id not in [e['id'] for e, _ in E]:          # a ride of the first design that there was no money for: same drawings, same judged price
                q = plans[id]; put(f'{d}/rides/{id}.js', text(f'{p.folder}/{q["code"]}')); known[id] = dict(paid=q['paid'], how='judged before the opening'); turn = r.get('turn')
                E.append((dict(id=id, code=f'rides/{id}.js', at=r.get('at') or q['at'], turn=(q.get('turn') or 0) if turn is None else turn, entrance=r.get('entrance') or q['entrance']), None)); continue
            if not isinstance(id, str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,40}', id) or not isinstance(r.get('source'), str) or id in [e['id'] for e, _ in E]: bad.append(f'new ride {str(id)[:40]!r}: it needs an "id" of its own and its code in "source"'); continue
            put(f'{d}/rides/{id}.js', r['source']); E.append((dict(id=id, code=f'rides/{id}.js', at=r.get('at'), turn=r.get('turn') or 0, entrance=r.get('entrance')), r.get('estimate_lines')))
        if not E: return new, bad
        put(f'{d}/park.json', dict(name='new rides', paths=P['paths'], rides=[e for e, _ in E], stands=[], scenery=[]))
        try: bake(d); B = baked(d)
        except subprocess.TimeoutExpired: return new, bad + ['the new rides took too long to bake']
        good = [(e, l) for e, l in E if B.get(e['id'], {}).get('ok')]; bad += [f'new ride "{e["id"]}": {"; ".join(B.get(e["id"], {}).get("problems") or ["could not be baked"])[:900]}' for e, _ in E if not B.get(e['id'], {}).get('ok')]
        prices = judge.judge([dict(key=e['id'], baked=B[e['id']], estimate=l, names=[p.id, P.get('name')]) for e, l in good if e['id'] not in known], f'{s.dir}/judge', s.o.seed, lambda t: s.say(f'  {p.id}: {t}')) if any(e['id'] not in known for e, _ in good) else {}; out = [k for k, v in prices.items() if v.get('how', 'judged').startswith(('NO JUDGE', 'only')) and not (v['broken'] and all(b.startswith('ValueError') for b in v['broken']))]
        if out: raise SystemExit(f'{p.id}: the judge can\'t be reached or has spent its money ({", ".join(out)}). The game is saved; start me again when it is back.')          # nobody builds at an unjudged price
        prices = {**prices, **{e['id']: known[e['id']] for e, _ in good if e['id'] in known}}; put(f'{at}/prices.json', prices)
        return [dict(entry=e, file=f'{d}/baked/{e["id"]}.json', paid=prices[e['id']]['paid']) for e, _ in good], bad
    def turn(s, p, st, stops):
        """Everything one player does at one stop. Saved when it is complete, so it never happens twice."""
        at = f'{s.dir}/play-{p.id}/S{st["season"] + 1:02d}-{STOPS.index(st["stop"])}-{st["stop"]}'; f = f'{at}/final.json'; done = load(f)
        if done: return done
        os.makedirs(at, exist_ok=True); rep = s.engine('report', id=p.id)
        if rep.get('dead'): return dict(dead=True)
        if p.policy: done = dict(orders=s.engine('policy', id=p.id, name=p.policy), rides=[]); put(f, done); return done
        winter = st['stop'] == 'winter'; told = '# Now\n\n' + rep['text'] + unbuilt(s.plans(p)) + ('\n\n' + s.engine('map', id=p.id)['text'] if winter else ''); put(f'{at}/report.txt', told); base = [s.rules, diary(stops, p.id)]; raw = f'{s.dir}/play-{p.id}/{os.path.basename(at)}'
        o, info = s.get(p, base + [told + '\n\nGive your orders now: one JSON object.'], raw); note = {}; new = []; secs = info.get('seconds') or 0
        if o is None: note['unusable'] = True; o = {}
        elif winter and o.get('build_rides'):
            new, bad = s.rides(p, o, at); R = s.engine('rehearse', id=p.id, orders={k: v for k, v in o.items() if k != 'build_rides'}, rides=new); bad += [f'new ride "{r["id"]}": {r["why"]}' for r in R['rides'] if r['why']]
            if bad:          # the one correction round
                fine = [f'"{r["id"]}" can be built for ${r["paid"]:,}' for r in R['rides'] if not r['why']]; s.say(f'  {p.id}: correction round: {"; ".join(bad)[:200]}'); put(f'{at}/first-orders.json', o)
                o2, info2 = s.get(p, base + [told + '\n\nYou gave these orders:\n' + json.dumps(o, ensure_ascii=False) + '\n\nNothing has been carried out yet, because there is a problem with your new rides:\n- ' + '\n- '.join(bad) + ('\nNo problem: ' + '; '.join(fine) if fine else '') + '\n\nSend your complete orders once more, corrected, as one JSON object. This is the last chance: a ride that still has a problem is left out.'], raw + '-corrected'); secs += info2.get('seconds') or 0; note['corrected'] = True
                if o2 is not None: o = o2; new, bad = s.rides(p, o, f'{at}/second') if o.get('build_rides') else ([], [])
                note['ride_problems'] = bad
        elif o.get('build_rides'): note['ride_problems'] = ['rides are ordered in winter']
        o = dict(o); [o.pop(k) for k in list(o) if k not in KEYS]; o['build_rides'] = [dict(id=r.get('id')) for r in o['build_rides'] if isinstance(r, dict)][:MOST] if isinstance(o.get('build_rides'), list) else []; o['build_rides'] or o.pop('build_rides')
        done = dict(orders=o, rides=new, note=note, seconds=secs, tokens=[info.get('tokens_in'), info.get('tokens_out')]); put(f, done); return done
    # ---------- the whole game
    def play(s):
        st = s.open(); trace = {int(x) for x in s.o.trace.split(',') if x}
        if any(not p.policy for p in s.players): put(f'{s.dir}/RULES.md', s.rules)
        while not st['over']:
            t0 = time.time(); stops = load(s.file)['harness']['stops']; alive = [p for p in s.players if not next(q for q in st['parks'] if q['id'] == p.id)['dead']]; T = {}
            with ThreadPoolExecutor(max(1, len(alive))) as ex: F = {p.id: ex.submit(s.turn, p, st, stops) for p in alive}
            for k, f in F.items(): T[k] = f.result()          # raises only after everybody's finished answers are saved
            for p in alive:          # always in the same order
                t = T[p.id]
                if t.get('dead'): continue
                e = s.engine('apply', id=p.id, orders=t['orders'], rides=t['rides'], note=dict(t.get('note') or {}, seconds=t.get('seconds')))
                if t['orders'].get('wish'): w = s.engine('wish', id=p.id, ride=t['orders']['wish']); s.say(f'  {p.id}: wish {t["orders"]["wish"]}: {w.get("why") or "built for " + usd(w["paid"])}')
                if p.model: s.say(f'  {p.id}: {json.dumps({k: v for k, v in t["orders"].items() if k not in ("diary", "say")}, ensure_ascii=False)[:260]} | {str(t["orders"].get("say") or "")[:120]}' + (f' | refused: {"; ".join(e["refused"])[:200]}' if e['refused'] else '') + (' | UNUSABLE REPLY, everything stays' if (t.get('note') or {}).get('unusable') else ''))
            if st['stop'] == 'july' and st['season'] + 1 in trace: [s.engine('trace', id=p.id, file=f'{s.dir}/days/{p.id}-{st["season"]}.json', day=None) for p in alive]
            if s.words and st['stop'] != 'winter':
                A = adverts.score(s.engine('adverts'), f'{s.dir}/adverts/S{st["season"] + 1:02d}-{STOPS.index(st["stop"])}-{st["stop"]}.json', s.o.seed, s.say); s.engine('landed', scores=A); s.say('  adverts: ' + '  '.join(f'{k} {v["families"]:g}/{v["teens"]:g}/{v["others"]:g}' + (' FALSE' if v['false'] else '') + (' stale' if v['stale'] else '') for k, v in A.items()))
            d = s.engine('advance'); s.engine('save', file=s.file); s.say(f'S{st["season"] + 1:02d} {st["stop"]:9} ' + '  '.join(f'{x["id"]} {usd(x["worth"])}' for x in d['parks']) + f'  ({time.time() - t0:.0f} s)'); [s.say(f'  ! {x["id"]}: {e}') for x in d['parks'] for e in x['events']]; st = s.engine('status'); s.purses(st)
        return s.finish(st)
    def purses(s, st):
        """After each stop: what a paid player has used and where that leads. Its answers stay about as long as they are, its diary grows by the same amount at every stop."""
        M = ask.money(s.dir); n = len({(e['season'], e['stop']) for e in load(s.file)['harness']['stops'] if not e.get('opening')}); left = 6 * st['seasons'] - 1 - n
        for p in s.players:
            if p.model not in M or p.model not in ask.PRICE: continue
            d = f'{s.dir}/play-{p.id}'; I = [load(f'{d}/{f}') for f in sorted(os.listdir(d)) if f.endswith('-info.json') and 'choice' not in f]; I = [i for i in I if i.get('usd') is not None]; spent, top = M[p.model]
            if len(I) < 4: continue
            out = sum(i['tokens_out'] for i in I) * ask.PRICE[p.model][1] / 1e6; per = (sum(i['usd'] for i in I) - out) / sum(i['tokens_in'] for i in I); grow = (I[-1]['tokens_in'] - I[0]['tokens_in']) / (len(I) - 1); end = spent + left * (out / len(I) + per * (I[-1]['tokens_in'] + grow * left / 2)); s.say(f'  {p.id}: ${spent:.2f} of ${top:.0f} used, about ${end:.0f} at the end' + ('  WARNING: that is more than it has' if end > top else ''))
    def finish(s, st):
        g = load(s.file); k = s.engine('julyday')['day']; days = {f'{p.id}|{q}|{k}': f for p in s.players for q in range(st['seasons']) if os.path.exists(f := f'{s.dir}/days/{p.id}-{q}.json')}
        col = {p.id: COLORS.get(p.id) or SPARE[i % len(SPARE)] for i, p in enumerate(s.players)}; r = s.engine('replay', file=f'{s.dir}/replay.json', meta=dict(practice=s.plan['practice'], note='' if s.o.official else 'PRACTICE RUN. Not a result.', run=s.run, effort=ask.EFFORT, players=s.plan['players']), days=days, colors=col); hist = {q['id']: q for q in g['parks']}; H_ = g['harness']
        R = sorted([dict(player=q['id'], model=s.plan['players'][q['id']], park=q['name'], worth=q['worth'], cash=q['cash'], debt=q['debt'], bankrupt=hist[q['id']]['dead'], guests=q['visits'], rides=q['rides'], built_later=sum(v > 0 for v in H_['built'][q['id']].values()), unusable=H_['unusable'][q['id']], refused=sum(len(e['refused']) for e in H_['stops'] if e['park'] == q['id']), minutes=round(sum(e.get('seconds') or 0 for e in H_['stops'] if e['park'] == q['id']) / 60, 1)) for q in st['parks']], key=lambda x: -x['worth']); put(f'{s.dir}/result.json', dict(s.plan, finished=now(), table=R))
        T = [f'{s.mark}{s.run}: {st["seasons"]} seasons, seed {s.o.seed}' + ('' if s.o.official else '. A PRACTICE RUN, NOT A RESULT.'), '', f'{"":3}{"player":10} {"model":28} {"net worth":>10} {"cash":>9} {"debt":>8} {"guests":>8} {"rides":>5} {"unusable":>8} {"refused":>7} {"minutes":>7}'] + [f'{i + 1:2} {x["player"]:10} {x["model"]:28} {usd(x["worth"]):>10} {usd(x["cash"]):>9} {usd(x["debt"]):>8} {x["guests"] / 1e6:7.1f}M {x["rides"]:5} {x["unusable"]:8} {x["refused"]:7} {x["minutes"]:7}' + (f'  bankrupt in season {x["bankrupt"]["s"] + 1}' if x['bankrupt'] else '') for i, x in enumerate(R)]; put(f'{s.dir}/result.txt', '\n'.join(T) + '\n'); print('\n'.join(T)); print(f'\nreplay: {s.dir}/replay.json ({r["bytes"] / 1e6:.1f} MB)')
        for p in s.players: p.model and ask.over(p.model, s.run, f'Your place: {[x["player"] for x in R].index(p.id) + 1} of {len(R)}.')
        return R
def main():
    a = argparse.ArgumentParser(description=__doc__.replace('{seasons}', '20'), formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('--run', required=True); a.add_argument('--players', required=True); a.add_argument('--seasons', type=int, default=20); a.add_argument('--seed', type=int, default=1); a.add_argument('--official', action='store_true'); a.add_argument('--stub', action='store_true', help='practice only: the short ride kit in harness/test/stub'); a.add_argument('--money-only', action='store_true', help='as in contest 1: the words of the adverts don\'t count'); a.add_argument('--trace', default='1,2,3,5,10,15,20'); o = a.parse_args()
    if o.official: assert o.seasons == 20 and not o.stub, 'an official run has 20 seasons'
    Game(o).play()
if __name__ == '__main__': main()
