#!/usr/bin/env python3
"""The judged prices are in and an AI chooses which of its rides to build: a free choice, one that is too dear, a reply nobody can read, a restart in the middle, and rides ordered later from kept drawings. Asks nobody.   python3 harness/test/budget_test.py"""
import json, os, shutil, sys, types
os.environ.setdefault('PARKBENCH_ART', os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'runs', 'test-art'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import judge, play; from common import ART, ROOT, load, put, text
F = f'{ART}/test-budget-park'; shutil.rmtree(F, True); shutil.copytree(f'{ROOT}/parks/scripted/steady', F); J = load(f'{F}/park.json'); rides = [r['id'] for r in J['rides']]; J['opening'] = dict(J.get('opening') or {}, diary='N' * 3500); put(f'{F}/park.json', J); asked = []
def never(*a, **k): raise AssertionError('somebody was asked')
def game(run, answers, fresh=True):
    """Opens a game with one player whose replies are given here, one after the other."""
    if fresh: shutil.rmtree(f'{ART}/runs/practice-budget-{run}', True)
    asked.clear(); A = iter(answers)
    def ask(model, texts, raw): asked.append(texts); return next(A), {}
    play.ask.ask = ask if answers else never; g = play.Game(types.SimpleNamespace(run=f'budget-{run}', players=f'x=claude-haiku-5-5@{F}', seed=1, seasons=2, official=False, stub=False, trace='1')); g.open(); return g
def result(g): c = load(f'{g.dir}/play-x/S00-choice/final.json'); got = [r['id'] for r in load(f'{g.dir}/play-x/park/park.json')['rides']]; assert set(got) == set(c['build']) and got == [k for k in rides if k in got] and set(c['build']) | set(c['kept']) == set(rides) and sum(c['paid'][k] for k in got) <= c['money'], c; assert sorted(load(f'{g.dir}/play-x/park/not_built.json') or {}) == sorted(c['kept']); return c, got
prices = lambda f: put(f'{F}/prices.json', dict(rides={k: dict(paid=f(i), own_total=f(i) * .8) for i, k in enumerate(rides)})); say = lambda **k: json.dumps(k)
# ---------- a free choice, with a note that reaches the diary behind a long older one
prices(lambda i: 1.6e7); g = game('free', [say(build=[rides[6], rides[0], 'nosuch', rides[6]], diary='kept cash on purpose')]); c, got = result(g); assert got == [rides[0], rides[6]] and len(asked) == 1 and not c['asked_again'], c
told = asked[0][-1]; assert all(f'- {k} "' in told and f'${c["paid"][k]:,.0f}' in told for k in rides) and '(your estimate: $12,800,000)' in told and f'${c["money"]:,}' in told and 'N' * 3000 in asked[0][1] and 'running your park' in asked[0][0], told
d = play.diary(load(g.file)['harness']['stops'], 'x'); assert 'kept cash on purpose' in d and 'N' * 3000 in d and 'N' * 3001 not in d; Q = g.plans(g.players[0]); assert set(Q) == set(rides) - set(got); g.engine.p.kill(); print(f'ok   a free choice: {", ".join(got)} are built, {len(Q)} stay as drawings, the note is in the diary')
# ---------- too dear, twice: one more question, then the order in which the rides were named, skipping what doesn't fit
prices(lambda i: 1e8 if i < 2 else 2.5e7 if i < 9 else 1e6); g = game('dear', [say(build=rides), say(build=rides[::-1])]); c, got = result(g); assert len(asked) == 2 and c['asked_again'] and 'more than you have' in asked[1][-1] and c['build'] == play.fits(rides[::-1], c['paid'], c['money']) and rides[0] not in got, c; g.engine.p.kill(); print(f'ok   too dear twice: {len(got)} of {len(rides)} rides in the order they were named')
g = game('dear2', [say(build=rides), say(build=[rides[-1]])]); c, got = result(g); assert got == [rides[-1]]; g.engine.p.kill(); print('ok   too dear once: the second answer counts')
# ---------- a reply nobody can read, twice: the order of the list, and a dear ride doesn't block the cheap ones behind it
g = game('mumble', ['I would like all of them.', '{"ticket": 40}']); c, got = result(g); assert len(asked) == 2 and c['unusable'] and c['build'] == play.fits(rides, c['paid'], c['money']) and rides[0] in got and rides[1] not in got and rides[-1] in got, c; g.engine.p.kill(); print(f'ok   unreadable twice: {len(got)} rides in the order of the list, those that are too dear are skipped')
# ---------- stopped before the first save: the answer that has arrived is used, nobody is asked again
os.remove(g.file); os.remove(f'{g.dir}/meta.json'); g = game('mumble', [], fresh=False); assert result(g)[0]['build'] == c['build']; g.engine.p.kill(); print('ok   stopped in the middle: nobody is asked twice')
prices(lambda i: 5e8); g = game('nothing', [say(build=[])]); assert result(g)[1] == []; g.engine.p.kill(); print('ok   a park can open without a ride')
# ---------- kept drawings: a ride can be ordered later by its id alone, at the judged price, without asking the judge again
judge.judge = never; prices(lambda i: 1.6e7); g = game('plans', [say(build=rides[:8])]); p = g.players[0]; Q = g.plans(p); assert list(Q) == rides[8:], list(Q)
told = play.unbuilt(Q); assert all(k in told for k in Q) and '$' in told; assert play.unbuilt({}) == ''
new, bad = g.rides(p, dict(build_rides=[dict(id=rides[8])]), f'{g.dir}/play-x/try'); assert not bad and [r['entry']['id'] for r in new] == [rides[8]] and new[0]['paid'] == Q[rides[8]]['paid'] and new[0]['entry']['at'] == Q[rides[8]]['at'], (new, bad)
new, bad = g.rides(p, dict(build_rides=[dict(id='nosuch')]), f'{g.dir}/play-x/try2'); assert not new and bad, (new, bad)
g.engine.p.kill(); print(f'ok   kept drawings: {", ".join(Q)} can be ordered later by id alone, at the judged price')
