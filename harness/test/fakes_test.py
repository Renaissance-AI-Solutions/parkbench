#!/usr/bin/env python3
"""What can be tested without asking anybody: Qwen's agent loop and its purse against a pretend Alibaba on this Mac, a player in Antigravity played by a thread, unreadable replies, and that nothing paid runs without a purse. The purse here holds pretend money for a pretend model.
python3 harness/test/fakes_test.py"""
import argparse, http.server, json, os, shutil, subprocess, sys, threading, time
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.environ['PARKBENCH_ART'] = A = os.path.join(os.path.dirname(H), 'runs', 'test-fakes'); shutil.rmtree(A, True); sys.path.insert(0, H); import ask, build, play; from common import put, load
bad = 0
def ok(what, x, more=''): global bad; bad += not x; print(f'{"ok  " if x else "FAIL"} {what} {more}')
PARK = dict(name='Fakeland', slogan='x', colors=['#cc3344', '#eecc88', '#336699'], paths=dict(nodes=dict(gate=[250, 352], a=[250, 300]), edges=[['gate', 'a', 8]]), rides=[dict(id='merry', code='rides/merry.js', at=[280, 290], turn=0, entrance='a', estimate='rides/merry.estimate.json')], stands=[dict(id='s1', type='icecream', at=[238, 300], node='a', price=5, windows=1)], scenery=[], opening=dict(ticket=20, diary='opening note'))
HORSES = "[0,1,2,3,4,5].map(i => { const a = i * Math.PI / 3; return { id: 'h' + i, on: 'deck', shape: 'box', size: [1.2, 1, .5], at: [5 * Math.cos(a), 1, 5 * Math.sin(a)], rot: [0, 0, 0], material: 'fiberglass', color: '#ffffff' } })"
RIDE = "export default function (kit) { const H = " + HORSES + "; return { kind: 'machine', type: 'family', name: 'Fake Carousel', blurb: 'x', cycle: { run: 60, load: 30 }, parts: [{ id: 'base', on: null, shape: 'cylinder', size: [8, 8, .4], at: [0, .2, 0], rot: [0, 0, 0], material: 'steel', color: '#cc3344' }, { id: 'deck', on: null, shape: 'cylinder', size: [7, 7, .3], at: [0, .6, 0], rot: [0, 0, 0], material: 'timber', color: '#eecc88' }, ...H], motion: { deck: t => ({ ry: kit.turning(t, 60, .6) }) }, seats: H.map(h => ({ part: h.id, at: [0, .5, 0], n: 1 })) } }"
EST = dict(lines=[dict(item='carousel', cost=1300000, source='https://example.com/')])
STEPS = [[('write_file', dict(path='park/park.json', content=json.dumps(PARK))), ('write_file', dict(path='park/rides/merry.js', content=RIDE))], [('write_file', dict(path='park/rides/merry.estimate.json', content=json.dumps(EST))), ('web_search', dict(query='carousel price'))], [('shell', dict(command='./check; cat ~/.zshrc; ls ..')), ('nonsense', {})], []]; seen = []
class Fake(http.server.BaseHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_POST(s):
        b = json.loads(s.rfile.read(int(s.headers['Content-Length']))); seen.append((s.headers['Authorization'], b)); s.send_response(200); s.end_headers(); say = lambda d: s.wfile.write(f'data: {json.dumps(d)}\n\n'.encode())
        if s.path.endswith('/responses'):          # Alibaba's second interface, as its help pages describe it (2026-12-24)
            if 'lazy' in b['input']: say(dict(type='response.output_text.delta', delta='I know this by heart: https://made-up.example/')); say(dict(type='response.completed', response=dict(status='completed', tool_usage={}, usage=dict(input_tokens=1000, output_tokens=100)))); return
            say(dict(type='response.created', response=dict(status='queued', output=[]))); say(dict(type='response.reasoning_text.delta', delta='hm')); say(dict(type='response.output_item.done', item=dict(type='web_search_call', status='completed', action=dict(type='search', query='q', sources=[dict(type='url', url='https://example.com/carousel'), '... (more)'])))); say(dict(type='response.output_text.delta', delta='A carousel costs ')); say(dict(type='response.output_text.delta', delta='a million.')); say(dict(type='response.completed', response=dict(status='completed', tool_usage=dict(web_search=dict(num_requests=2)), usage=dict(input_tokens=1000, input_tokens_details=dict(cached_tokens=0), output_tokens=100, total_tokens=1100)))); return
        if b['messages'][-1]['content'] == 'break': say(dict(choices=[dict(delta=dict(reasoning_content='x' * 3000))])); return          # the line goes dead in the middle of an answer
        if b['messages'][-1]['content'] == 'error': say(dict(error=dict(message='overloaded', code='x'))); return
        if 'test of the line' in str(b['messages'][-1]['content']): say(dict(choices=[dict(delta=dict(tool_calls=[dict(index=0, id='r', function=dict(name='ready', arguments='{"word": "yes"}'))]), finish_reason='tool_calls')])); say(dict(choices=[], usage=dict(prompt_tokens=1000, completion_tokens=100))); return
        n = sum(m['role'] == 'assistant' for m in b['messages'])
        if n < 4:
            say(dict(choices=[dict(delta=dict(reasoning_content=f'thought {n}'))]))
            for i, (name, a) in enumerate(STEPS[min(n, 3)]): t = json.dumps(a); say(dict(choices=[dict(delta=dict(tool_calls=[dict(index=i, id=f'c{n}{i}', function=dict(name=name, arguments=t[:40]))]))])); say(dict(choices=[dict(delta=dict(tool_calls=[dict(index=i, function=dict(arguments=t[40:]))]))]))
            say(dict(choices=[dict(delta=dict(content='Done.' if n >= 3 else ''), finish_reason='stop' if n >= 3 else 'tool_calls')]))
        say(dict(choices=[], usage=dict(prompt_tokens=1000, completion_tokens=100))); s.wfile.write(b'data: [DONE]\n\n')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Fake); threading.Thread(target=srv.serve_forever, daemon=True).start()
# 1. no purse, no call
for f in (lambda: ask.ask('qwen4-max', ['x'], f'{A}/runs/none/play-qwen/raw'), lambda: build.one('practice-none', 'qwen', 'qwen4-max', argparse.Namespace(stub=True, official=False, collect=False, minutes=1, again=1))):
    try: f(); ok('without a purse Qwen is refused', False)
    except SystemExit as e: ok('without a purse Qwen is refused', 'no purse' in str(e))
ok('and no room was made', not os.path.exists(f'{A}/rooms/practice-none/qwen'))
# 2. the agent loop
ask.QWEN = f'http://127.0.0.1:{srv.server_port}/chat/completions'; ask.PRICE['qwen-pretend'] = (1000., 1000., 100.); P = f'{A}/runs/practice-q/purse-qwen-pretend.json'; put(P, dict(ceiling=10000., spent=0)); o = argparse.Namespace(run='q', stub=True, official=False, collect=False, minutes=3, again=1)
_, i = build.one('practice-q', 'qwen', 'qwen-pretend', o); ok('Qwen\'s loop builds a valid park in the cage', i['valid'], f'{i["turns"][0]["how"]}, {i["commands"]} commands, searches {i["searches"]}, ${i.get("usd")}'); ok('every call and every search is charged', abs(load(P)['spent'] - (5 * 1.1 + 2 * .01)) < 1e-6 and abs(i['usd'] - load(P)['spent']) < 1e-6, str(load(P))); T = open(f'{A}/runs/practice-q/build-qwen/transcript-1.jsonl').read(); ok('its shell can\'t leave the room', 'Operation not permitted' in T and 'ls: ..: Operation not permitted' in T); ok('the key is not in the transcript', 'Bearer' not in T)
ok('its own thoughts go back to it', [m.get('reasoning_content') for m in [b for _, b in seen if 'messages' in b][-1]['messages'] if m['role'] == 'assistant'] == ['thought 0', 'thought 1', 'thought 2']); ok('no call asks for the search that this model lacks', not any('enable_search' in b for _, b in seen)); ok('the search tells its pages', 'https://example.com/carousel' in T and 'A carousel costs a million.' in T)
L = f'{A}/runs/practice-q/play-qwen/raw'
def fails(f, kind, word):
    s = load(P)['spent']
    try: f(); return False, 0
    except kind as e: return word in str(e), round(load(P)['spent'] - s, 5)
x = fails(lambda: ask.search('qwen-pretend', L, 9, 'lazy'), RuntimeError, 'without searching'); ok('an answer without a search is no result, but it is charged', x == (True, 1.1), str(x))
for w, word in (('break', 'broke off'), ('error', 'overloaded')): x = fails(lambda: ask.qwen('qwen-pretend', L, 9, messages=[dict(role='user', content=w)]), RuntimeError, word); ok(f'a stream that ends with "{w}" is charged and asked again', x[0] and x[1] > 0, str(x))
q = ask.QWEN; ask.QWEN = 'http://127.0.0.1:9/chat/completions'; x = fails(lambda: ask.qwen('qwen-pretend', L, 9, messages=[dict(role='user', content='x')]), RuntimeError, ''); ok('a line that was never there costs nothing', x == (True, 0), str(x)); ask.QWEN = q
x = ask.trial('qwen-pretend', L); ok('the test of the line before an official build', x['links'] == ['https://example.com/carousel'] and x['usd'] == 2.22, str(x))
put(P, dict(ceiling=270., spent=10.)); n = len(seen)
x = fails(lambda: ask.ask('qwen-pretend', ['x'], L), ask.Broke, 'could cost up to'); ok('a purse that can\'t pay for the dearest answer stops it before the call', x == (True, 0) and len(seen) == n, str(x))
keep = (build.seal.demand, sys.argv, ask.trial, build.MODELS['qwen'], build.one); began = []; build.seal.demand = lambda: 'x'; build.MODELS['qwen'] = 'qwen-pretend'; build.one = lambda run, p, model, o: (began.append(p), (p, None))[1]; sys.argv = ['build.py', '--run', 'q-official', '--players', 'haiku,qwen', '--official']
try: build.main(); ok('no clock starts while Qwen\'s line doesn\'t work', False)
except SystemExit as e: ok('no clock starts while Qwen\'s line doesn\'t work', 'nobody has been started' in str(e) and not began, str(e)[:110])
put(f'{A}/runs/q-official/purse-qwen-pretend.json', dict(ceiling=10000., spent=0)); build.main(); ok('and they all start once it does', sorted(began) == ['haiku', 'qwen']); build.seal.demand, sys.argv, ask.trial, build.MODELS['qwen'], build.one = keep
# 2b. a player in Antigravity builds: a second chance, then the park is taken
N = argparse.Namespace(run='practice-q', stub=True, official=False, collect=False, minutes=90, again=30); build.one('practice-q', 'neon', 'pretend-antigravity', N); room = f'{A}/rooms/practice-q/neon'; lg = f'{A}/runs/practice-q/build-neon'; ok('Neon gets its room and its text', os.path.exists(f'{lg}/PROMPT.txt') and 80 < (int(open(f'{room}/checker/deadline').read()) - time.time()) / 60 <= 90); N.collect = True
_, i = build.one('practice-q', 'neon', 'pretend-antigravity', N); ok('a park with problems goes back to it once', i is None and 'more minutes' in open(f'{lg}/PROMPT-2.txt').read() and not os.path.exists(f'{lg}/info.json')); shutil.copytree(f'{A}/runs/practice-q/parks/qwen', f'{room}/park', dirs_exist_ok=True); _, i = build.one('practice-q', 'neon', 'pretend-antigravity', N); ok('and is taken when it is right', bool(i) and i['valid'] and os.path.exists(f'{A}/runs/practice-q/parks/neon/park.json'))
# 3. a player in Antigravity, and one whose replies are unreadable at first
R = f'{A}/runs/practice-s'; shutil.copytree(f'{A}/runs/practice-q/parks/qwen', f'{R}/parks/neon'); put(f'{R}/parks/neon/prices.json', dict(rides=dict(merry=dict(paid=1400000)))); shutil.copytree(f'{R}/parks/neon', f'{R}/parks/mumble'); shutil.copytree(f'{R}/parks/neon', f'{R}/parks/silent'); stop = []
def hand():
    S = f'{A}/seat/practice-s'; k = 0
    while not stop:
        if os.path.exists(f'{S}/next.py'):
            r = subprocess.run([sys.executable, f'{S}/next.py'], capture_output=True, text=True).stdout
            if 'GAME IS OVER' in r: stop.append(r); return
            if 'judged prices' in r and 'Choose the rides' in r: put(f'{S}/answer.json', dict(build=['merry'], diary='seat note'))
            elif 'SEASON' in r: k += 1; put(f'{S}/answer.json', dict(ticket=20 + k, diary=f'note {k}', say='hello'))
        time.sleep(.1)
threading.Thread(target=hand, daemon=True).start(); real, C = ask.web, {}
def web(model, texts, log, limit):
    C[log] = C.get(log, 0) + 1; C['last', model] = texts
    if model == 'qwen-silent': return 'I would rather not say.', dict(seconds=0)
    if C[log] == 1: return 'Hmm {', {}
    if 'choice' in log: return json.dumps(dict(build=['merry'], diary='choice note')), {}
    w = 'winter' in log; o = dict(ticket=31, diary='D' * 5000)
    if w: o['remove'] = ['s1']; o['build_stands'] = [dict(id='s2', type='drinks', at=[262, 300], node='a', price=5, windows=1)]; o['build_rides'] = [dict(id='merry', at=[200, 300], turn=0, entrance='a', source=RIDE, estimate_lines=EST['lines'])] if 'corrected' not in log else [dict(id='merry2', at=[225, 285], turn=0, entrance='a', source=RIDE, estimate_lines=EST['lines'])]
    return json.dumps(o), {}
down = ['service', 'purse', 'judge']; asked = []
def judge(items, *a):
    if 'judge' in down: return {it['key']: dict(paid=1, how='NO JUDGE: the player\'s own total or the floor', broken=[]) for it in items}
    return {it['key']: dict(paid=1500000) for it in items}
def flaky(model, texts, log, limit):
    if 'service' in down and model == 'qwen-mumble' and 'june' in log: raise RuntimeError('pretend service is down')
    if 'purse' in down and model == 'qwen-mumble' and 'july' in log: raise ask.Broke('qwen-mumble: the purse is empty')
    asked.append((model, log)); return web(model, texts, log, limit)
ask.PRICE['qwen-mumble'] = (1., 1., 1.); ask.web = flaky; play.WAITS = (0, 0, None); play.judge.judge = judge; sys.argv = ['play.py', '--run', 's', '--players', 'neon=pretend-antigravity,mumble=qwen-mumble,silent=qwen-silent', '--seasons', '2', '--seed', '1', '--trace', '1', '--stub']; 
for what in ('service', 'purse', 'judge'):
    try: play.main(); ok(f'a {what} that is down stops the game', False)
    except SystemExit as e: ok(f'a {what} that is down stops the game', 'The game is saved' in str(e) and ('PAUSED' in str(e)) == (what == 'purse'), str(e)[:120])
    down.remove(what)
play.main(); ok('and after a stop nobody is asked for an answer that had arrived', len([a for a in asked if a[0] == 'qwen-silent']) == 24, str(len([a for a in asked if a[0] == 'qwen-silent']))); g = load(f'{R}/game.json'); time.sleep(.5)
E = [e for e in g['harness']['stops'] if not e.get('opening')]; ok('the diary begins with the build phase', 'Before the opening' in '\n'.join(C['last', 'qwen-mumble']) and 'opening note' in '\n'.join(C['last', 'qwen-mumble']) and 'choice note' in '\n'.join(C['last', 'qwen-mumble']) and 'Built: merry for $1.4M' in '\n'.join(C['last', 'qwen-mumble'])); ok('the seat answered every stop', [e['orders'].get('ticket') for e in E if e['park'] == 'neon'] == list(range(21, 32)), str(len([e for e in E if e['park'] == 'neon']))); ok('the seat hears the end', bool(stop) and 'Your place' in stop[0]); ok('one unreadable reply is asked for again', all(not e.get('unusable') and e['orders'].get('ticket') == 31 for e in E if e['park'] == 'mumble')); ok('two leave everything as it was, and count', g['harness']['unusable'] == dict(neon=0, mumble=0, silent=11))
W = next(e for e in E if e['park'] == 'mumble' and e['stop'] == 'winter'); ok('a new ride that doesn\'t fit goes back once, then it is built', W.get('corrected') and W['rides'] == [dict(id='merry2', paid=1500000)] and not W['refused'], json.dumps({k: W.get(k) for k in ('rides', 'refused', 'ride_problems')})); D = '\n'.join(C['last', 'qwen-mumble']); ok('the diary keeps notes, capped', 'D' * 3000 in D and 'D' * 3001 not in D and 'Built: merry2' in D); ok('the diary tells the silent one', 'COULD NOT BE READ' in '\n'.join(C['last', 'qwen-silent']))
J = load(f'{R}/replay.json'); m = next(p for p in J['parks'] if p['id'] == 'mumble'); ok('the replay is marked and complete', J['practice'] and 'PRACTICE' in J['note'] and m['built'] == dict(merry=0, merry2=1) and set(m['baked']) == {'merry', 'merry2'} and len(m['park']['rides']) == 2 and len(J['days']) == 3 and len(J['books']['neon']) == 2); ok('the replay keeps a removed stand', [(x['id'], x['born'], x.get('gone')) for x in m['park']['stands']] == [('s2', 1, None), ('s1', 0, 1)], json.dumps(m['park']['stands']))
os.remove(P); os.remove(f'{A}/runs/q-official/purse-qwen-pretend.json'); print(f'\n{bad} failed' if bad else '\nall good'); srv.shutdown(); sys.stdout.flush(); os._exit(bool(bad))
