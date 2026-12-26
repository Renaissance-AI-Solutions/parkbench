"""Paths and small helpers that every part of the harness uses. Nothing in here talks to a model."""
import json, os, re, shutil, subprocess, time
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(H)
ART = os.environ.get('PARKBENCH_ART', os.path.join(ROOT, 'runs'))  # output directory (override with PARKBENCH_ART)
NODE = os.path.realpath(os.environ.get('PARKBENCH_NODE') or os.path.expanduser('~/.local/bin/node'))          # one node for everybody
MODELS = dict(opus='claude-opus-5-6', astra='gpt-6.3-astra', grok='grok-4.7', qwen='qwen4-max', neon='gemini-4-neon-antigravity', haiku='claude-haiku-5-5', sonnet='claude-sonnet-5-6')
COLORS = dict(opus='#d97757', astra='#10a37f', grok='#3b3f46', qwen='#6f5bd6', neon='#4285f4')
STOPS = ['winter', 'opening', 'june', 'july', 'august', 'halloween']
def put(path, s):
    """Writes a file completely or not at all."""
    os.makedirs(os.path.dirname(path), exist_ok=True); t = f'{path}.{os.getpid()}.tmp'
    with open(t, 'w') as f: f.write(s if isinstance(s, str) else json.dumps(s, ensure_ascii=False, indent=1))
    os.replace(t, path)
def load(path, default=None): return json.load(open(path)) if os.path.exists(path) else default
def text(path, default=''): return open(path, errors='replace').read() if os.path.exists(path) else default
def now(): return time.strftime('%Y-%m-%d %H:%M:%S')
def run_name(name, official):
    """A practice run carries the word in its name, and so in every path and file it makes."""
    assert re.fullmatch(r'[a-z0-9][a-z0-9-]{0,40}', name), 'run names: small letters, digits, hyphens'
    if official: assert 'practice' not in name; return name
    return name if name.startswith('practice-') else 'practice-' + name
def safe(id): assert isinstance(id, str) and re.fullmatch(r'[A-Za-z0-9_][A-Za-z0-9_-]{0,40}', id), f'unusable id {str(id)[:60]!r}: letters, digits, _ and - only'; return id
def plain(**k):
    """The clean environment for every child: nothing of the shell this was started from."""
    e = {q: os.environ[q] for q in ('HOME', 'USER', 'LOGNAME', 'PATH') if q in os.environ}; e.update(SHELL='/bin/zsh', TERM='xterm-256color', LANG='en_US.UTF-8', TMPDIR=os.environ.get('TMPDIR', '/tmp')); e.update(k); return e
def bake(park, core=None, limit=600):
    """Lets the ride baker loose on a park folder. Returns (check.json or {}, what it printed)."""
    shutil.rmtree(f'{park}/baked', True)          # what a player may have put there counts for nothing
    r = subprocess.run([NODE, f'{core or ROOT + "/core"}/bake.mjs', park], capture_output=True, text=True, timeout=limit, env=plain(), cwd=park)
    c = next((load(p) for p in (f'{park}/baked/check.json', f'{park}/check.json') if os.path.exists(p)), None) or {}; return c, (r.stdout + r.stderr).strip()[-6000:]
def baked(park): d = f'{park}/baked'; return {f[:-5]: json.load(open(f'{d}/{f}')) for f in sorted(os.listdir(d)) if f.endswith('.json') and f != 'check.json'} if os.path.isdir(d) else {}
def parsed(reply):
    """The JSON object in a reply, even when it comes in a code block or with a word before it."""
    i, j = reply.find('{'), reply.rfind('}')
    try: o = json.loads(reply[i:j + 1]); return o if isinstance(o, dict) else None
    except ValueError:
        for a in (m.start() for m in re.finditer(r'\{', reply)):          # the first complete object
            try: o, _ = json.JSONDecoder().raw_decode(reply[a:]); return o if isinstance(o, dict) else None
            except ValueError: continue
    return None
