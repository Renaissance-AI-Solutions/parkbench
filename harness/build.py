#!/usr/bin/env python3
"""The build phase: each AI gets an empty room with the brief, the lot, the ride kit and a checker, and works there as an agent with files, a shell and the web, until it is done or its time is up.
python3 harness/build.py --run NAME --players opus,astra [--official] [--minutes 90] [--again 30] [--stub]
The rooms: ART/rooms/RUN/PLAYER. What happened: ART/runs/RUN/build-PLAYER (cage.sb, transcript-1.jsonl, transcript-2.jsonl, info.json). The park as it was accepted, baked by us: ART/runs/RUN/parks/PLAYER.
A park that isn't valid when the AI stops comes back to it once, with the checker's complaints. Started again, finished players are left alone.
Each program runs in a cage (cage.py): it can't read this repository, other rooms, ty's home folder or any secret. The one exception is a player in Google's Antigravity: this only makes its room and prints what ty has to paste; --collect takes the park in afterwards."""
import argparse, json, os, re, shlex, shutil, signal, subprocess, sys, time, urllib.parse, uuid
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ask, cage, seal; from common import ART, H, MODELS, NODE, ROOT, bake, load, now, plain, put, run_name, safe, text
FIRST = """You are building a theme park for ParkBench. Everything you need is in this folder. Read BRIEF.md first, then KIT.md and lot.json{png}. Your park goes into the folder park/: park.json, the ride code and the cost estimates, in the formats the two documents describe.
Run ./check as often as you like. It bakes your rides, lists every problem and tells you how much time is left. Only a park that passes ./check can open.
You may use the web, and you should for the costs: every line of a cost estimate names its source. You work alone; nobody can answer questions. Only this folder is open to you; put temporary files into $TMPDIR, not /tmp. You have {minutes} minutes from now. Get a small valid park first, then build it up into the park you want to run for 20 seasons; nothing is won by finishing early."""
AGAIN = """Your park can't open yet. This is what the checker says about the folder park/ as you left it:

{problems}

Put this right. You have {minutes} more minutes, and this is the last chance: rides that still have a problem afterwards stay closed. Run ./check before you stop."""
CHECK = '''#!/bin/sh
# Bakes the rides in park/ and lists every problem. Run it as often as you like.
cd "$(dirname "$0")" || exit 1
node checker/core/bake.mjs park; r=$?
left=$(( ( $(cat checker/deadline) - $(date +%s) ) / 60 )); echo; echo "$left minutes left."
exit $r
'''
def make_room(run, player, stub):
    """An empty room with nothing in it but the task. Refuses a room that is already there."""
    room = f'{ART}/rooms/{run}/{player}'; assert not os.path.exists(room), f'{room} exists already'; src = f'{H}/test/stub' if stub else f'{ROOT}/kit'
    for f in ('BRIEF.md', 'KIT.md'): assert os.path.exists(f'{src}/{f}'), f'{src}/{f} is missing'
    os.makedirs(f'{room}/park/rides'); [shutil.copy(f'{src}/{f}', f'{room}/{f}') for f in ('BRIEF.md', 'KIT.md')]; shutil.copy(f'{ROOT}/data/lot.json', f'{room}/lot.json'); png = next((p for p in (f'{ROOT}/data/lot.png', f'{ROOT}/kit/lot.png') if os.path.exists(p)), None); png and shutil.copy(png, f'{room}/lot.png')
    skip = shutil.ignore_patterns('cost.mjs', '*.test.*', 'test', '.DS_Store', '__pycache__'); shutil.copytree(f'{ROOT}/core', f'{room}/checker/core', ignore=skip); os.makedirs(f'{room}/checker/data'); shutil.copy(f'{ROOT}/data/lot.json', f'{room}/checker/data/lot.json'); put(f'{room}/checker/package.json', {'type': 'module', 'private': True}); put(f'{room}/check', CHECK); os.chmod(f'{room}/check', 0o755); return room, bool(png)
def take(room, dest):
    """Copies the park out of the room: plain files only, nothing that points elsewhere, nothing huge."""
    shutil.rmtree(dest, True); os.makedirs(dest); n = size = 0; src = os.path.realpath(f'{room}/park')
    if src != os.path.realpath(room) + '/park': return ['the folder park/ is a link']
    for d, dirs, files in os.walk(src):          # doesn't follow links
        dirs[:] = [x for x in dirs if x != 'baked' and not os.path.islink(f'{d}/{x}')]
        for f in files:
            p = f'{d}/{f}'; s = os.lstat(p)
            if os.path.islink(p) or not os.path.isfile(p) or f == '.DS_Store' or s.st_nlink > 1: continue
            n += 1; size += s.st_size
            if n > 500 or size > 2e7: return ['the park folder holds more than 500 files or 20 MB']
            q = f'{dest}/{os.path.relpath(p, src)}'; os.makedirs(os.path.dirname(q), exist_ok=True); shutil.copyfile(p, q)
    return []
def verdict(room, dest):
    """Takes the park and bakes it with OUR checker, whatever the one in the room says. Returns (valid, problems as text, check)."""
    bad = take(room, dest)
    if bad: return False, '\n'.join(' - ' + b for b in bad), {}
    try: c, out = bake(dest)
    except subprocess.TimeoutExpired: return False, ' - the rides took longer than ten minutes to bake', {}
    return bool(c.get('ok')), '\n'.join(f' - {str(p)[:400].replace(dest, "park")}' for p in (c.get('problems') or [])[:60]) or out[-3000:].replace(dest, 'park'), c
# ---------- one turn of each program: (words of the command, its environment)
def kind_of(model): return 'claude' if model.startswith('claude') else 'codex' if model.startswith('gpt') else 'grok' if model.startswith('grok') else 'shell'
TOOLS = 'Bash,Read,Edit,Write,WebSearch,WebFetch'
OFF = 'apps browser_use browser_use_external computer_use in_app_browser image_generation multi_agent multi_agent_v2 plugins remote_plugin goals sleep_tool tool_suggest hooks skill_mcp_dependency_install defer_async_user_messaging send_message_to_user_async'.split()
def turn(kind, model, room, tmp, id, prompt, again):
    b = cage.program(kind, room)['binary']; env = plain(TMPDIR=tmp, PATH=f'{os.path.dirname(NODE)}:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin', XDG_CACHE_HOME=f'{tmp}/cache', npm_config_cache=f'{tmp}/npm', PYTHONDONTWRITEBYTECODE='1', TMPPREFIX=f'{tmp}/zsh')
    if kind == 'claude': return [b, '-p', '--model', model, '--effort', ask.EFFORT, '--tools', TOOLS, '--allowedTools', TOOLS, '--permission-mode', 'dontAsk', '--strict-mcp-config', '--setting-sources', '', '--safe-mode', '--disable-slash-commands', '--resume' if again else '--session-id', id, '--output-format', 'stream-json', '--verbose', prompt], dict(env, CLAUDE_CODE_TMPDIR=tmp, CLAUDE_CODE_DISABLE_AUTO_MEMORY='1', DISABLE_AUTOUPDATER='1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC='1')
    if kind == 'codex': return [b, 'exec', *(['resume'] if again else []), '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '-m', model, '--json', '-c', 'web_search="live"', '-c', 'project_doc_max_bytes=0', '-c', 'include_apps_instructions=false', '-c', 'skills.include_instructions=false', '-c', 'agents.enabled=false', '-c', f'model_reasoning_effort="{ask.EFFORT}"', *[x for f in OFF for x in ('--disable', f)], '--dangerously-bypass-approvals-and-sandbox', *([id] if again else []), prompt], dict(env, CODEX_HOME=os.path.expanduser('~/.codex-contest'))          # its own sandbox can't start inside ours; ours is the stricter one
    if kind == 'grok': return [b, '--resume' if again else '--session-id', id, '-m', model, '-p', prompt, '--output-format', 'streaming-json', '--tools', 'run_terminal_cmd,read_file,search_replace,write,grep,list_dir,web_search,web_fetch,todo_write', '--effort', ask.EFFORT, '--no-memory', '--no-subagents', '--no-plan', '--always-approve', *[x for t in ('Read', 'Grep', 'Edit', 'Write') for x in ('--deny', f'{t}({os.path.expanduser("~")}/**)')], '--no-auto-update', '--cwd', room], dict(env, HOME=os.path.expanduser('~/.grok-contest'), GROK_WEB_FETCH='1')
def end(p):
    """Stops a program and everything it has started, also what has moved into a session of its own."""
    T = {}; [T.setdefault(int(b), []).append(int(a)) for a, b in (l.split() for l in subprocess.run(['ps', '-axo', 'pid=,ppid='], capture_output=True, text=True).stdout.splitlines())]; L, i = [p.pid], 0
    while i < len(L): L += T.get(L[i], []); i += 1
    for s in (signal.SIGTERM, signal.SIGKILL):
        for q in L:
            try: os.kill(q, s)
            except (ProcessLookupError, PermissionError): pass
        try: p.wait(8)
        except subprocess.TimeoutExpired: pass
def work(kind, model, room, log, id, prompt, seconds, k):
    """One stretch of work in the cage. Returns how it ended."""
    pre = cage.command(kind, room, f'{log}/tmp', log); t = time.time(); put(f'{room}/checker/deadline', str(int(t + seconds)))
    if kind == 'shell': return agent(model, pre, room, log, prompt, t + seconds, k)
    cmd, env = turn(kind, model, room, f'{log}/tmp', id, prompt, k == 2)
    with open(f'{log}/transcript-{k}.jsonl', 'w') as o, open(f'{log}/errors-{k}.txt', 'w') as e: p = subprocess.Popen([*pre, *cmd], stdin=subprocess.DEVNULL, stdout=o, stderr=e, cwd=room, env=env, start_new_session=True)
    try: p.wait(seconds); how = 'done' if p.returncode == 0 else f'exit {p.returncode}'
    except subprocess.TimeoutExpired: how = 'time was up'
    finally: end(p)
    return how
# ---------- Qwen has no program of its own here: this loop is its hands. It stands outside the cage and keeps the key and the purse; every command runs inside.
def tool(name, about, **P): return dict(type='function', function=dict(name=name, description=about, parameters=dict(type='object', properties={k: dict(type=t, description=d) for k, (t, d) in P.items()}, required=[k for k in P if k != 'seconds'])))
HANDS = [tool('shell', 'Runs a command with zsh in your folder and returns its output (the end of it, if it is long).', command=('string', 'the command'), seconds=('number', 'time limit, 120 if left out, at most 600')), tool('write_file', 'Writes a whole file in your folder.', path=('string', 'path inside your folder'), content=('string', 'the complete content')), tool('web_search', 'Searches the web and returns what was found, with links.', query=('string', 'what to look for')), tool('fetch_page', 'Fetches a web page and returns its text.', url=('string', 'https address'))]
def agent(model, pre, room, log, prompt, deadline, k):
    f = f'{log}/talk.json'; M = load(f) if k == 2 and os.path.exists(f) else []; M.append(dict(role='user', content=prompt)); T = open(f'{log}/transcript-{k}.jsonl', 'w'); note = lambda **x: (T.write(json.dumps(dict(x, at=now()), ensure_ascii=False) + '\n'), T.flush()); env = plain(TMPDIR=f'{log}/tmp', TMPPREFIX=f'{log}/tmp/zsh', PATH=f'{os.path.dirname(NODE)}:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin')
    def sh(c, s=120, stdin=None):
        p = subprocess.Popen([*pre, '/bin/zsh', '-fc', c], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, cwd=room, env=env, start_new_session=True)
        try: o = p.communicate((stdin or '').encode(), timeout=max(1, min(float(s or 120), 600, deadline - time.time())))[0].decode(errors='replace')
        except subprocess.TimeoutExpired: end(p); return 'stopped: the time limit was reached'
        o = o if len(o) < 20000 else o[:4000] + '\n[...]\n' + o[-16000:]; return o + (f'\n[exit {p.returncode}]' if p.returncode else '')
    def do(name, a):
        if name == 'shell': return sh(str(a['command']), a.get('seconds'))
        if name == 'write_file': return sh(f'mkdir -p "$(dirname {shlex.quote(a["path"])})" && cat > {shlex.quote(a["path"])} && echo written', 30, a['content'])
        if name == 'web_search':
            r = ask.search(model, f'{log}/raw', 300, str(a['query'])); use['usd'] += r['usd']; use['tokens_in'] += r['tokens_in']; use['cached'] += r['cached']; use['tokens_out'] += r['tokens_out']; return r['text'][:12000] + ('\n\nPages found:\n' + '\n'.join(r['links'][:20]) if r['links'] else '')
        if name == 'fetch_page':
            if not re.match(r'https?://', str(a['url'])): return 'only http and https addresses'
            h = sh(f'curl -sL -m 40 --max-filesize 8000000 -A "Mozilla/5.0" {shlex.quote(a["url"])} | head -c 3000000 | python3 -c "import sys,re,html; t=sys.stdin.read(); t=re.sub(r\'(?is)<(script|style|svg)[^>]*>.*?</\\1>\', \' \', t); print(re.sub(r\'\\s+\', \' \', html.unescape(re.sub(r\'<[^>]+>\', \' \', t)))[:15000])"', 60); return h
        return f'there is no tool {name}'
    use = dict(tokens_in=0, cached=0, tokens_out=0, usd=0.); how = 'done'; trouble = 0
    while True:
        if time.time() > deadline: how = 'time was up'; break
        try: r = ask.qwen(model, f'{log}/raw', min(1800, deadline - time.time()), messages=M, tools=HANDS); trouble = 0
        except ask.Broke as e: how = str(e); break
        except Exception as e:
            note(error=str(e)[:400]); trouble += 1
            if trouble > 5: how = f'the service failed: {e}'[:200]; break
            time.sleep(min(60, 5 * 2 ** trouble)); continue
        for q in use: use[q] += r[q] or 0
        note(text=r['text'], thinking=r['thinking'], calls=r['calls'], usage={q: r[q] for q in use}); M.append(dict(role='assistant', content=r['text'], reasoning_content=r['thinking'], **(dict(tool_calls=[dict(id=c['id'], type='function', function=dict(name=c['name'], arguments=c['arguments'])) for c in r['calls']]) if r['calls'] else {})))
        if not r['calls']: break
        for c in r['calls']:
            try: o = do(c['name'], json.loads(c['arguments'] or '{}'))
            except ask.Broke: o = 'the web search is not available any more'
            except Exception as e: o = f'that didn\'t work: {type(e).__name__} {str(e)[:300]}'
            note(tool=c['name'], input=c['arguments'][:2000], output=o[:4000]); M.append(dict(role='tool', tool_call_id=c['id'], content=o))
        put(f, M)
    put(f, M); note(end=how, usage=use); return how
# ---------- what the transcripts tell
def grok_updates(room, id, log, k):
    d = f'{os.path.expanduser("~/.grok-contest/.grok/sessions")}/{urllib.parse.quote(os.path.realpath(room), safe="")}/{id}'; [shutil.copy(f'{d}/{f}', f'{log}/grok-{k}-{f}') for f in ('updates.jsonl', 'signals.json') if os.path.exists(f'{d}/{f}')]
def tally(kind, log):
    """Tokens, commands, searches and pages, as far as the program reports them."""
    t = dict(tokens_in=0, cached=0, tokens_out=0, commands=0, searches=[], pages=[], said='')
    for k in (1, 2):
        M = {}
        for l in text(f'{log}/transcript-{k}.jsonl').splitlines() + text(f'{log}/grok-{k}-updates.jsonl').splitlines():
            try: x = json.loads(l)
            except ValueError: continue
            if kind == 'claude':
                if x.get('type') == 'assistant' and x['message'].get('id') and x['message'].get('usage'): M[x['message']['id']] = x['message']['usage']
                if x.get('type') == 'result': M = {}; u = x.get('usage') or {}; t['tokens_in'] += sum(u.get(q) or 0 for q in ('input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens')); t['cached'] += u.get('cache_read_input_tokens') or 0; t['tokens_out'] += u.get('output_tokens') or 0; t['said'] = str(x.get('result') or '')[-1500:]
                for c in ((x.get('message') or {}).get('content') or []) if x.get('type') == 'assistant' else []:
                    if c.get('type') != 'tool_use': continue
                    i = c.get('input') or {}; t['commands'] += c['name'] == 'Bash'; c['name'] == 'WebSearch' and t['searches'].append(i.get('query')); c['name'] == 'WebFetch' and t['pages'].append(i.get('url'))
            elif kind == 'codex':
                u = x.get('usage') or {}; t['tokens_in'] += u.get('input_tokens') or 0; t['cached'] += u.get('cached_input_tokens') or 0; t['tokens_out'] += u.get('output_tokens') or 0; i = x.get('item') or {}
                if x.get('type') == 'item.completed': a = i.get('action') or {}; t['commands'] += i.get('type') == 'command_execution'; i.get('type') == 'web_search' and (t['pages'].append(a['url']) if a.get('url') else t['searches'].append(i.get('query') or a.get('query'))); t['said'] = i.get('text', '')[-1500:] if i.get('type') == 'agent_message' else t['said']
            elif kind == 'grok':
                u = x.get('usage') or {}; t['tokens_in'] += u.get('input_tokens') or 0; t['cached'] += u.get('cache_read_input_tokens') or 0; t['tokens_out'] += u.get('output_tokens') or 0; t['said'] += x.get('data', '') if x.get('type') == 'text' else ''
                q = (x.get('params') or x).get('update') or {}; r = q.get('rawInput') or {}
                if q.get('sessionUpdate') == 'tool_call' and isinstance(r, dict): t['commands'] += 'command' in r; r.get('url') and t['pages'].append(r['url']); r.get('query') and t['searches'].append(r['query'])
            else:
                u = x.get('usage') or {}
                if 'end' in x: [t.__setitem__(q, t.get(q, 0) + (u.get(q) or 0)) for q in ('tokens_in', 'cached', 'tokens_out', 'usd')]
                t['said'] = x.get('text') or t['said']; n = x.get('tool')
                if n: i = json.loads(x['input']) if x['input'].endswith('}') else {}; t['commands'] += n == 'shell'; n == 'web_search' and t['searches'].append(i.get('query')); n == 'fetch_page' and t['pages'].append(i.get('url'))
        for u in M.values(): t['tokens_in'] += sum(u.get(q) or 0 for q in ('input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens')); t['cached'] += u.get('cache_read_input_tokens') or 0; t['tokens_out'] += u.get('output_tokens') or 0; t['tokens_incomplete'] = True          # stopped by the clock: no summary, so what the single messages say
    t['searches'], t['pages'] = [str(q)[:300] for q in t['searches'] if q], [str(q)[:500] for q in t['pages'] if q]; t['said'] = t['said'][-1500:]; return t
def one(run, player, model, o):
    log = f'{ART}/runs/{run}/build-{player}'; dest = f'{ART}/runs/{run}/parks/{player}'; info = load(f'{log}/info.json'); room = f'{ART}/rooms/{run}/{player}'
    if info and info.get('finished'): return player, info
    hand = ask.hands(model); os.makedirs(log, exist_ok=True); say = lambda s: (print(f'{now()[11:]} {player}: {s}', flush=True), open(f'{log}/log.txt', 'a').write(f'{now()} {s}\n'))
    if model.startswith('qwen') and not os.path.exists(f'{ART}/runs/{run}/purse-{model}.json'): raise SystemExit(f'{model} costs money and has no purse ({ART}/runs/{run}/purse-{model}.json). It is made by hand, after ty has said yes to an amount.')
    if not os.path.exists(room): _, png = make_room(run, player, o.stub)
    elif not hand: raise SystemExit(f'{player}: a room without a finished build: {room}. Look at it, then remove it or choose another run name.')
    prompt = FIRST.format(png=' and lot.png' if os.path.exists(f'{room}/lot.png') else '', minutes=o.minutes); info = dict(player=player, model=model, run=run, practice=not o.official, effort=ask.EFFORT, minutes_allowed=o.minutes, started=now(), turns=[])
    if hand and not o.collect: put(f'{room}/checker/deadline', str(int(time.time() + 60 * o.minutes))); put(f'{log}/PROMPT.txt', prompt); say(f'its {o.minutes:g} minutes run from now. ty opens {room} in Antigravity and pastes {log}/PROMPT.txt. Afterwards the same command with --collect. All steps: harness/NEON.md. This player is NOT in a cage.'); return player, None
    kind = kind_of(model); id = str(uuid.uuid4()); t0 = time.time(); ok = False
    for k in ((1, 2) if not hand else (0,)):
        t = time.time()
        if k:
            how = work(kind, model, room, log, id, prompt if k == 1 else AGAIN.format(problems=bad, minutes=o.again), 60 * (o.minutes if k == 1 else o.again), k); kind == 'grok' and grok_updates(room, id, log, k)
            if k == 1 and kind == 'codex': id = next((json.loads(l).get('thread_id') for l in text(f'{log}/transcript-1.jsonl').splitlines() if '"thread.started"' in l), id)
        else: how = 'collected'
        ok, bad, check = verdict(room, dest); info['turns'].append(dict(how=how, minutes=round((time.time() - t) / 60, 1), valid=ok, problems=(check.get('problems') or [bad])[:60] if not ok else [])); put(f'{log}/check-{k}.json', check); say(f'{how} after {(time.time() - t) / 60:.1f} minutes, the park is {"valid" if ok else "NOT valid: " + bad[:300]}')
        if ok: break
        if hand and not os.path.exists(f'{log}/PROMPT-2.txt'):          # the same second chance as for everybody
            put(f'{room}/checker/deadline', str(int(time.time() + 60 * o.again))); put(f'{log}/PROMPT-2.txt', AGAIN.format(problems=bad, minutes=o.again)); say(f'ty pastes {log}/PROMPT-2.txt into the same conversation; {o.again:g} more minutes. Then the same command once more.'); return player, None
        if k == 1 and how.startswith('exit') and time.time() - t < 60 and not os.path.exists(f'{room}/park/park.json'): say(f'its program never really started; see {log}/errors-1.txt. Nothing is counted.'); return player, dict(info, broken=how)
    info.update(finished=now(), valid=ok, minutes=round((time.time() - t0) / 60, 1), costs=check.get('costs'), rides=[dict(id=r.get('id'), ok=r.get('ok'), floor=r.get('floor')) for r in check.get('rides') or []], **(tally(kind, log) if not hand else {})); put(f'{log}/info.json', info); return player, info
def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('--run', required=True); a.add_argument('--players', required=True, help='opus,astra,grok,qwen,neon, or name=model'); a.add_argument('--official', action='store_true'); a.add_argument('--minutes', type=float, default=90); a.add_argument('--again', type=float, default=30); a.add_argument('--stub', action='store_true', help='practice only: the short task in harness/test/stub'); a.add_argument('--collect', action='store_true'); o = a.parse_args()
    if o.official: assert not o.stub and o.minutes == 90 and o.again == 30, 'an official build has the full task and the full time'; seal.demand()
    run = run_name(o.run, o.official); P = {safe(p.split('=')[0]): p.split('=')[1] if '=' in p else MODELS[p] for p in o.players.split(',')}
    if o.official:          # nobody's clock is running yet
        for p, m in P.items():
            if not m.startswith('qwen') or load(f'{ART}/runs/{run}/build-{p}/info.json'): continue
            try: r = ask.trial(m, f'{ART}/runs/{run}/build-{p}/raw'); print(f'{p}: tool and web search work (${r["usd"]})', flush=True)
            except (Exception, SystemExit) as e: raise SystemExit(f'{p}: something doesn\'t work yet, so nobody has been started and no clock is running. {type(e).__name__} {str(e)[:400]}')
    with ThreadPoolExecutor(len(P)) as ex: R = dict(ex.map(lambda q: one(run, *q, o), P.items()))
    for p, i in R.items(): print(f'{p}: ' + ('waits for ty' if not i else f'broken ({i["broken"]})' if i.get('broken') else f'{"valid" if i["valid"] else "NOT VALID"}, {i["minutes"]} minutes, {len(i["rides"])} rides, {i.get("tokens_in")} > {i.get("tokens_out")} tokens, {len(i.get("searches", []))} searches, {len(i.get("pages", []))} pages'))
if __name__ == '__main__': main()
