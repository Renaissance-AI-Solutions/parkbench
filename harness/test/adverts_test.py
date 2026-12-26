#!/usr/bin/env python3
"""The advert judge against a pretend GLM on this Mac: asks nobody, costs nothing. python3 harness/test/adverts_test.py"""
import http.server, json, os, re, shutil, sys, threading
N = [0]; SEEN = []; MODE = ['good']
class Fake(http.server.BaseHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_POST(s):
        b = json.loads(s.rfile.read(int(s.headers['Content-Length']))); t = b['messages'][1]['content']; SEEN.append(t); N[0] += 1; o = {}
        for l, ad in re.findall(r'PARK ([A-J])\nAdvert: "(.*?)"\n', t): o[l] = dict(families=9 if 'duck' in ad else 5, teens=4, others=6, false='free' in ad, stale='again' in ad, why='because')
        if MODE[0] == 'half' and N[0] % 2: o.pop('A', None)          # every other answer forgets a park
        if MODE[0] == 'wild': o = {k: dict(v, families=99, teens=-5) for k, v in o.items()}
        r = json.dumps(dict(model='fake', choices=[dict(message=dict(content='nonsense' if MODE[0] == 'broken' else 'Here:\n```json\n' + json.dumps(o) + '\n```'))], usage=dict(prompt_tokens=10, completion_tokens=10))).encode(); s.send_response(200); s.send_header('Content-Length', str(len(r))); s.end_headers(); s.wfile.write(r)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Fake); threading.Thread(target=srv.serve_forever, daemon=True).start(); os.environ['PARKBENCH_JUDGE_URL'] = f'http://127.0.0.1:{srv.server_port}/'
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import adverts, judge, play; from common import ART
judge.LEDGER = f'{ART}/test/fake-adverts.jsonl'; os.path.exists(judge.LEDGER) and os.remove(judge.LEDGER); D = f'{ART}/test/adverts'; shutil.rmtree(D, True)
it = lambda id, say, **k: dict(dict(id=id, say=say, ticket=60, rating=4.1, rides=['Lost Nerve'], before=['Hello.']), **k); A = [it('opus', 'The ducks are home.'), it('astra', 'Everything is free <today>.'), it('grok', 'Sixty dollars again.'), it('qwen', ''), it('neon', 'Come in.')]
r = adverts.score(A, f'{D}/one.json', 1); assert r['opus']['families'] == 9 and r['opus']['why'] == 'because'; assert r['astra']['false'] and max(r['astra'][g] for g in adverts.GROUPS) == 2; assert r['grok']['stale'] and r['grok']['others'] == 3 and r['grok']['teens'] == 3; assert r['qwen']['teens'] == 3 and N[0] == 3; print('scores, false promises, repeats, silence: ok')
assert not re.search(r'(?i)\b(opus|astra|grok|qwen|neon)\b', '\n'.join(SEEN)) and '<' not in SEEN[0]; assert len({s.split('\n')[1] for s in SEEN}) > 1; print('the judge doesn\'t see whose advert it is, and the order changes: ok')
assert adverts.score(A, f'{D}/one.json', 1) == r and N[0] == 3; print('nothing is asked twice: ok')
MODE[0] = 'half'; assert adverts.score(A, f'{D}/two.json', 2) == r; MODE[0] = 'wild'; w = adverts.score(A[:1], f'{D}/three.json', 1)['opus']; assert w['families'] == 10 and w['teens'] == 0; print('forgotten parks are asked for again, wild scores are held: ok')
MODE[0] = 'broken'
try: adverts.score(A, f'{D}/four.json', 1); assert False
except SystemExit as e: assert 'saved' in str(e) and not os.path.exists(f'{D}/four.json'); print('an unreadable judge stops the game instead of guessing: ok')
on, off = play.rules(20), play.rules(20, words=False); assert '{adverts}' not in on + off and '$1.60' in on and '$1.60' not in off and 'rivals only' in off; print('the players are told what counts: ok')
