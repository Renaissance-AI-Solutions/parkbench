#!/usr/bin/env python3
"""One question to one AI in the operating phase: text in, its words out. Every call is a fresh conversation with the same content for everybody: no tools, no web, no notes of ty's, the same effort setting.
from ask import ask; reply, info = ask('claude-opus-5-6', [rules, diary, report], raw-log path without ending)
Claude, GPT and Grok run on ty's subscriptions through their own command-line programs. Qwen (Alibaba) costs money: it answers only while its purse, folder/../purse-MODEL.json = {"ceiling": dollars, "spent": 0}, allows it, and a purse exists only after ty's yes. Nothing in this harness ever makes one.
A model whose name ends in "antigravity" sits in Google's own app, where ty starts it by hand: see seat(). Taken over from the Midnight Farm contest (158), without the pictures."""
import json, os, re, shutil, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import ART, plain, parsed, put
EFFORT = 'high'; PRICE = {'qwen4-max': (1.5, 4.5, .15)}; LIMIT = 3600          # the same for all · dollars for a million tokens: in, out, in from memory · seconds for one answer
def room(n): return tempfile.mkdtemp(prefix='game-room-')          # an empty folder to stand in, with a neutral name
def claude(model, texts, log, limit):
    body = [dict(type='text', text=t) for t in texts]; cwd = room('c')
    try: r = subprocess.run(['claude', '-p', '--model', model, '--effort', EFFORT, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--safe-mode', '--disable-slash-commands', '--no-session-persistence', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], input=json.dumps(dict(type='user', message=dict(role='user', content=body))) + '\n', capture_output=True, text=True, cwd=cwd, env=plain(), timeout=limit)
    finally: shutil.rmtree(cwd, True)
    L = [json.loads(x) for x in r.stdout.splitlines() if x.startswith('{')]; last = next((x for x in L[::-1] if x.get('type') == 'result'), {}); u = last.get('usage') or {}
    if r.returncode or last.get('is_error'): put(log + '.err', r.stderr)
    if last.get('is_error') or not last.get('result'): raise RuntimeError(f'claude: {str(last.get("result"))[:300]} {r.stderr[:300]}')
    return last['result'], dict(by=sorted({x['message'].get('model') for x in L if x.get('type') == 'assistant'} - {None}), tokens_in=sum(u.get(k) or 0 for k in ('input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens')), cached=u.get('cache_read_input_tokens') or 0, tokens_out=u.get('output_tokens'), tools=next((x.get('tools') for x in L if x.get('type') == 'system' and 'tools' in x), None))
OFF = 'shell_tool unified_exec unified_exec_tty apps browser_use browser_use_external computer_use in_app_browser image_generation multi_agent plugins remote_plugin goals sleep_tool tool_suggest hooks view_image code_mode_host shell_snapshot skill_mcp_dependency_install multi_agent_v2 code_mode code_mode_only model_catalog_lookup model_catalog_in_context defer_async_user_messaging send_message_to_user_async deferred_tool_world_state'.split()
def codex(model, texts, log, limit, _card={}):
    home = os.path.expanduser('~/.codex-contest'); env = plain(CODEX_HOME=home); cwd = room('x')
    if model not in _card:
        c = next(m for m in json.loads(subprocess.run(['codex', 'debug', 'models'], capture_output=True, text=True, env=env, cwd=cwd).stdout)['models'] if m['slug'] == model); c.update(tool_mode='direct', experimental_supported_tools=[], multi_agent_version=None, shell_type='disabled', apply_patch_tool_type=None, supports_search_tool=False); f = os.path.join(os.path.dirname(log), 'model-card.json'); put(f, {'models': [c]}); _card[model] = f
    cmd = ['codex', 'exec', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '-m', model, '--json', '-o', log + '.last', '-c', 'web_search="disabled"', '-c', 'project_doc_max_bytes=0', '-c', 'include_permissions_instructions=false', '-c', 'include_apps_instructions=false', '-c', 'include_environment_context=false', '-c', 'skills.include_instructions=false', '-c', 'include_collaboration_mode_instructions=false', '-c', 'agents.enabled=false', '-c', f'model_catalog_json="{_card[model]}"', '-c', f'model_reasoning_effort="{EFFORT}"'] + [x for f in OFF for x in ('--disable', f)] + ['-C', cwd, '-s', 'read-only', '-']
    try: r = subprocess.run(cmd, input='\n\n'.join(texts), capture_output=True, text=True, cwd=cwd, env=env, timeout=limit)
    finally: shutil.rmtree(cwd, True)
    L = [json.loads(x) for x in r.stdout.splitlines() if x.startswith('{')]; u = next((x.get('usage') for x in L[::-1] if x.get('usage')), None) or {}; reply = open(log + '.last').read() if os.path.exists(log + '.last') else ''; os.path.exists(log + '.last') and os.remove(log + '.last')
    if not reply.strip(): raise RuntimeError(f'codex: exit {r.returncode} {r.stdout[-300:]} {r.stderr[-300:]}')
    return reply, dict(by=[model], tokens_in=u.get('input_tokens'), cached=u.get('cached_input_tokens'), tokens_out=u.get('output_tokens'), items=sorted({x['item'].get('type') for x in L if x.get('type') == 'item.completed' and isinstance(x.get('item'), dict)}))
NOT = 'run_terminal_cmd read_file search_replace list_dir grep write kill_task get_task_output wait_tasks task Agent todo_write scheduler_create scheduler_delete scheduler_list monitor search_tool use_tool workflow enter_plan_mode exit_plan_mode ask_user_question send_feedback image_gen image_edit image_to_video reference_to_video x_user_search x_semantic_search x_keyword_search x_thread_fetch web_search web_fetch'.split()
def grok(model, texts, log, limit):
    env = plain(HOME=os.path.expanduser('~/.grok-contest')); cwd = room('g'); more = []; body = lambda t: json.dumps([dict(type='text', text=q) for q in t])
    if len(body(texts)) > 960000: put(f'{cwd}/first.md', '\n\n'.join(texts[:-2])); more = ['--system-prompt-file', f'{cwd}/first.md']; texts = texts[-2:]          # macOS lets no more than a megabyte into a command line: the first texts go in as a file, word for word
    try: r = subprocess.run([os.path.expanduser('~/.grok/bin/grok'), '--session-id', str(uuid.uuid4()), '-m', model, '--prompt-json', body(texts), *more, '--verbatim', '--output-format', 'json', '--tools', 'todo_write', '--disallowed-tools', ','.join(NOT), '--effort', EFFORT, '--disable-web-search', '--no-memory', '--no-subagents', '--no-plan', '--permission-mode', 'dontAsk', '--no-auto-update', '--max-turns', '1'], capture_output=True, text=True, cwd=cwd, env=env, timeout=limit)
    finally: shutil.rmtree(cwd, True)
    try: d = json.loads(r.stdout)
    except ValueError: raise RuntimeError(f'grok: exit {r.returncode} {r.stdout[-300:]} {r.stderr[-300:]}')
    reply = d.get('result') or d.get('text') or d.get('response') or ''; u = d.get('usage') or {}
    if not reply.strip(): raise RuntimeError(f'grok: empty answer {r.stdout[:300]}')
    return reply, dict(by=[model], tokens_in=u.get('input_tokens') or u.get('prompt_tokens'), cached=u.get('cache_read_input_tokens') or u.get('cached_input_tokens'), tokens_out=u.get('output_tokens') or u.get('completion_tokens'))
_PURSE = threading.Lock(); QWEN = os.environ.get('PARKBENCH_QWEN_URL', 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions'); MOST_OUT, SEARCH = 262144, .01          # tokens one answer may have at most, thinking included (Alibaba's own limit) · dollars for one web search
class Broke(Exception): """The purse can't pay for another call."""
def purse_of(model, log): return os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(log))), f'purse-{model.split("/")[-1]}.json')
def paid(model, log, url, body, most, take, limit):
    """One paid call to Alibaba. It is only made if the purse could pay for the dearest answer possible, so the limit can't be passed; and it is charged whatever happens after the first word, also when the line breaks. take(event) eats the stream and returns (usage or None, True at the end); the words it has seen are in take.seen."""
    purse = purse_of(model, log); a, b, c = PRICE[model]; data = json.dumps(body).encode(); guess = len(data) // 3
    if not os.path.exists(purse): raise SystemExit(f'{model} costs money and has no purse ({purse}). It is made by hand, after ty has said yes to an amount.')
    B = json.load(open(purse)); need = (guess * a + most * b) / 1e6
    if B['spent'] + need > B['ceiling']: raise Broke(f'{model}: the purse is empty: ${B["spent"]:.2f} of ${B["ceiling"]:.2f} spent, and the next answer could cost up to ${need:.2f}')
    key = 'test' if url.startswith('http://127.0.0.1') else next((m[1].strip().strip('"\'') for l in open(os.path.expanduser('~/.hermes/profiles/qwen/.env')) if (m := re.match(r'\s*DASHSCOPE_API_KEY=(.+)', l))), ''); assert key, 'no key'
    t0 = time.time(); use, end, trouble, began, extra = {}, None, None, False, 0.
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json', 'Authorization': f'Bearer {key}'}), timeout=300) as r:
            began = True
            for l in r:
                l = l.decode().strip()
                if not l.startswith('data:') or l[5:].strip() == '[DONE]': continue
                d = json.loads(l[5:]); u, e = take(d); use = u or use; end = e or end
                if d.get('error') or d.get('type') in ('error', 'response.failed'): trouble = f'{model}: {json.dumps(d.get("error") or (d.get("response") or {}).get("error") or d)[:300]}'; break
                if time.time() - t0 > limit: end = 'time is up'; break
    except urllib.error.HTTPError as e: raise RuntimeError(f'{model}: {e.code} {e.read().decode()[:300]}')
    except Exception as e: trouble = f'{model}: {type(e).__name__} {str(e)[:200]}'
    if not began: raise RuntimeError(trouble)
    if not trouble and not end: trouble = f'{model}: the answer broke off'
    hit = use.get('hit') or 0; n_in, n_out = use.get('in') or guess, use.get('out') or take.seen[0] // 3 + 1          # no usage because the stream broke off: a careful guess, never nothing
    usd = ((n_in - hit) * a + hit * c + n_out * b) / 1e6 + SEARCH * (use.get('searches') or take.seen[1])
    with _PURSE: A = json.load(open(purse)); A['spent'] = round(A['spent'] + usd, 5); A['calls'] = A.get('calls', 0) + 1; put(purse, A)
    if trouble: raise RuntimeError(trouble)
    return dict(finish=end, tokens_in=n_in, cached=hit, tokens_out=n_out, usd=round(usd, 5))
def qwen(model, log, limit, **body):
    """One answer from Qwen, straight from Alibaba. Returns what the stream said, put together."""
    say, think, calls = [], [], {}
    def take(d):
        end = None; u = d.get('usage')
        for c in d.get('choices') or []:
            q = c.get('delta') or {}; think.append(q.get('reasoning_content') or q.get('reasoning') or ''); say.append(q.get('content') or ''); end = c.get('finish_reason') or end; take.seen[0] += len(think[-1]) + len(say[-1])
            for t in q.get('tool_calls') or []: k = calls.setdefault(t.get('index', 0), dict(id='', name='', arguments='')); f = t.get('function') or {}; k['id'] = t.get('id') or k['id']; k['name'] += f.get('name') or ''; k['arguments'] += f.get('arguments') or ''; take.seen[0] += len(f.get('arguments') or '')
        return u and {'in': u.get('prompt_tokens'), 'out': u.get('completion_tokens'), 'hit': (u.get('prompt_tokens_details') or {}).get('cached_tokens')}, end
    take.seen = [0, 0]; r = paid(model, log, QWEN, dict(body, model=model, stream=True, stream_options=dict(include_usage=True), enable_thinking=True, reasoning_effort=EFFORT), MOST_OUT, take, limit)
    return dict(r, text=''.join(say), thinking=''.join(think), calls=[calls[k] for k in sorted(calls)])
def search(model, log, limit, query):
    """A web search by Qwen. Alibaba offers it for this model only through its second interface ("Responses"), not through the one above, where the wish to search is not supported (its help page, read 2026-12-24). An answer given without searching is an error, never a result: its sources would be made up."""
    say, links = [], []
    def take(d):
        k = d.get('type'); r = d.get('response') or {}; i = d.get('item') or {}
        if k == 'response.output_text.delta': say.append(d.get('delta') or '')
        if k and k.endswith('.delta'): take.seen[0] += len(str(d.get('delta') or ''))
        if k == 'response.output_item.done' and i.get('type') == 'web_search_call': take.seen[1] += 1; links.extend(s['url'] for s in (i.get('action') or {}).get('sources') or [] if isinstance(s, dict) and s.get('url'))
        if k not in ('response.completed', 'response.incomplete'): return None, None
        u = r.get('usage') or {}; n = ((r.get('tool_usage') or {}).get('web_search') or {}).get('num_requests') or (((u.get('x_tools') or r.get('x_tools') or {}).get('web_search')) or {}).get('count') or take.seen[1]; take.seen[1] = n
        return {'in': u.get('input_tokens'), 'out': u.get('output_tokens'), 'hit': (u.get('input_tokens_details') or {}).get('cached_tokens'), 'searches': n}, k[9:]
    take.seen = [0, 0]; r = paid(model, log, QWEN.replace('/chat/completions', '/responses'), dict(model=model, input=f'Search the web and report what you find, with numbers and the full link of every source: {query[:500]}', tools=[dict(type='web_search')], tool_choice='required', reasoning=dict(effort='low'), max_output_tokens=16000, store=False, stream=True), 60000, take, limit)          # 60,000: the answer and what the search brings in
    if not take.seen[1]: raise RuntimeError(f'{model}: it answered without searching')
    return dict(r, text=''.join(say), links=list(dict.fromkeys(links)), searches=take.seen[1])
def trial(model, log):
    """Before an official build, while nobody's clock is running: does everything Qwen needs work? One tool call and one search, a few cents. Raises if not."""
    r = qwen(model, log, 300, messages=[dict(role='user', content='This is a test of the line. Call the tool "ready" once, with the word "yes".')], tools=[dict(type='function', function=dict(name='ready', description='Says that you are ready.', parameters=dict(type='object', properties=dict(word=dict(type='string')), required=['word'])))]); assert r['calls'] and r['calls'][0]['name'] == 'ready' and 'yes' in r['calls'][0]['arguments'], f'{model} did not use its tool: {r["text"][:200]}'
    s = search(model, log, 300, 'What does a new wooden roller coaster cost to build?'); assert s['text'].strip() and s['links'], f'{model}: the search brought no sources'; return dict(usd=round(r['usd'] + s['usd'], 4), links=s['links'][:5])
def money(folder):
    """What the purses of a run hold: {model: (spent, ceiling)}."""
    return {f[6:-5]: (B['spent'], B['ceiling']) for f in sorted(os.listdir(folder)) if f.startswith('purse-') and f.endswith('.json') for B in [json.load(open(f'{folder}/{f}'))]} if os.path.isdir(folder) else {}
def web(model, texts, log, limit):
    r = qwen(model, log, limit, messages=[dict(role='user', content=[dict(type='text', text=t) for t in texts])])
    if not r['text'].strip(): raise RuntimeError(f'{model}: empty answer, {r["finish"]}')
    return r['text'], dict(by=[model], **{k: r[k] for k in ('tokens_in', 'cached', 'tokens_out', 'usd', 'finish', 'thinking')})
hands = lambda model: model.endswith('antigravity')
def seat(model, texts, log, limit):
    """An AI in an app of its own. Its folder (SEAT, or ART/seat/<run>) gets the rulebook, the diary and the report; next.py, its only tool, shows them and hands its answer back. The same words as for everybody else, only in files."""
    run = os.path.basename(os.path.dirname(os.path.dirname(os.path.abspath(log)))); S = os.environ.get('SEAT') or f'{ART}/seat/{run}'; g = f'{S}/.game'; os.makedirs(f'{g}/answers', exist_ok=True); key = os.path.basename(log); shutil.copy(f'{os.path.dirname(os.path.abspath(__file__))}/next.py', f'{S}/next.py')
    put(f'{S}/RULES.md', texts[0]); put(f'{S}/DIARY.md', '\n\n'.join(texts[1:-1]) or 'Your diary is still empty.\n'); a = f'{g}/answers/{key}.json'; read = a[:-5] + '-read.json'; os.path.exists(read) and os.remove(read)          # asked again, because the first answer couldn't be used: the question is open once more
    put(f'{g}/question.json', dict(key=key, text=texts[-1] + '\n\nThe rules are in RULES.md, your diary is in DIARY.md. Write your orders into answer.json and run: python3 next.py')); t = time.time()
    while not os.path.exists(a):
        if time.time() - t > limit: raise RuntimeError(f'nobody has answered in {limit} s')
        time.sleep(.2)
    reply = open(a).read(); os.rename(a, read); return reply, dict(by=[model], tokens_in=None, cached=None, tokens_out=None)
def over(model, run, words):
    """Tells an AI in a seat that the game is over."""
    if hands(model): put(f'{os.environ.get("SEAT") or f"{ART}/seat/{run}"}/.game/over.json', dict(text=f'THE GAME IS OVER. {words} Thank you for playing. You are done.'))
ALONE = "\n\nYou have no tools: you can't look anything up or try anything out. Reply with the JSON object right away."
def ask(model, texts, log, limit=None):
    limit = limit or (172800 if hands(model) else LIMIT); t = time.time(); os.makedirs(os.path.dirname(os.path.abspath(log)), exist_ok=True); f = seat if hands(model) else claude if model.startswith('claude') else codex if model.startswith('gpt') else grok if model.startswith('grok') else web if model.startswith('qwen') else None; assert f, f'nobody knows how to reach {model}'
    reply, info = f(model, texts if hands(model) else texts[:-1] + [texts[-1] + ALONE], log, limit); return reply, dict(info, effort=EFFORT, seconds=round(time.time() - t, 1))
