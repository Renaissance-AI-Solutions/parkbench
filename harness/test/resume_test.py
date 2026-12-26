#!/usr/bin/env python3
"""A game that is killed in the middle and started again must end exactly like one that wasn't. Works on a snapshot of the code, because others may be changing it. Scripted players only. python3 harness/test/resume_test.py [seasons]"""
import json, os, re, shutil, signal, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from common import ART, ROOT
S = f'{ART}/test/snapshot'; T = f'{ART}/test/resume'; n = sys.argv[1] if len(sys.argv) > 1 else '4'; [shutil.rmtree(x, True) for x in (S, T)]
for d in ('core', 'engine', 'data', 'parks', 'harness', 'kit'): shutil.copytree(f'{ROOT}/{d}', f'{S}/{d}', ignore=shutil.ignore_patterns('__pycache__', 'test'))
[shutil.copy(f'{ROOT}/{f}', S) for f in ('CONTRACT.md', 'package.json')]; env = dict(os.environ, PARKBENCH_ART=T); go = lambda run: [sys.executable, f'{S}/harness/play.py', '--run', run, '--players', 'steady=scripted:steady,giant=scripted:giant,many=scripted:many,thrifty=scripted:thrifty,neglect=scripted:neglect:steady', '--seasons', n, '--seed', '5', '--trace', '1']
subprocess.run(go('whole'), env=env, check=True, capture_output=True); kills = 0; log = f'{T}/runs/practice-broken/log.txt'
for upto in ('S01 august', 'S02 winter', 'S03 june'):
    p = subprocess.Popen(go('broken'), env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    while p.poll() is None and not (os.path.exists(log) and upto in open(log).read()): time.sleep(.02)
    if p.poll() is None: p.send_signal(signal.SIGKILL); p.wait(); kills += 1
subprocess.run(go('broken'), env=env, check=True, capture_output=True); a, b = [json.load(open(f'{T}/runs/practice-{x}/game.json')) for x in ('whole', 'broken')]; [e.pop('seconds', None) for g in (a, b) for e in g['harness']['stops']]
ok = a == b; print(f'killed {kills} times, {len(a["log"])} log lines, {len(a["harness"]["stops"])} stops: {"exactly the same game" if ok else "DIFFERENT"}'); 
subprocess.run([sys.executable, f'{S}/harness/seal.py', 'write'], env=env, check=True); r = [subprocess.run([sys.executable, f'{S}/harness/seal.py', 'check'], env=env, capture_output=True, text=True).stdout.strip()]; open(f'{S}/engine/rules.mjs', 'a').write('// changed\n'); r += [subprocess.run([sys.executable, f'{S}/harness/seal.py', 'check'], env=env, capture_output=True, text=True).stdout.strip(), subprocess.run([*go('off'), '--official', '--seasons', '20'], env=env, capture_output=True, text=True).stderr.strip()[-200:]]; print('\n'.join(r)); sys.exit(not ok)
