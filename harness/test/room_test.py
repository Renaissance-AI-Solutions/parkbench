#!/usr/bin/env python3
"""An AI's room works, and holds no prices, no formula and no guests' taste. Asks nobody.   python3 harness/test/room_test.py"""
import os, re, shutil, subprocess, sys
os.environ.setdefault('PARKBENCH_ART', os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'runs', 'test-art'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import build; from common import ART, ROOT, load
shutil.rmtree(f'{ART}/rooms/practice-roomtest', True)
room = build.make_room('practice-roomtest', 'x', False)[0]; shutil.rmtree(f'{room}/park'); shutil.copytree(f'{ROOT}/parks/scripted/steady', f'{room}/park', ignore=shutil.ignore_patterns('baked', 'check.json')); open(f'{room}/checker/deadline', 'w').write('9999999999')
r = subprocess.run(['./check'], cwd=room, capture_output=True, text=True); t = r.stdout + r.stderr; print(t[:900]); c = load(f'{room}/park/check.json'); ALL = '\n'.join(open(os.path.join(d, f), errors='replace').read() for d, _, F in os.walk(room) for f in F if f.endswith(('.mjs', '.js', '.md', '.json')) and '/park' not in d)
assert r.returncode == 0 and 'The park can open' in t, f'./check ended with {r.returncode} and said {t[-600:]!r}'; assert all(x.get('floor') is None and x.get('bill') is None and x.get('appeal') is None and x['parts'] for x in c['rides']); assert 'rides_at_least' not in c['costs']
for secret in (r'formulaCost = 2', r'PRICE = \{', r'\b6200\b', r'\b9500\b', r'trainCar', r'sat\(\.66', r'\bpull\(', r'unitCost: '): assert not re.search(secret, ALL), secret
print('ok   the room works and holds no price list')
