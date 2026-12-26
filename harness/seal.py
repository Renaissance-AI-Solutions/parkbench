#!/usr/bin/env python3
"""The seal: a checksum of every file that decides what an AI reads, may do and earns.
python3 harness/seal.py write      once, after ty's yes; refuses to replace a seal
python3 harness/seal.py check      says what has changed since
build.py and play.py refuse an official run when there is no seal or when a file doesn't match it."""
import hashlib, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import ART, ROOT, load, now, put
SEAL = f'{ART}/official-seal.json'; NOT = ('.DS_Store',); ENDS = ('.py', '.mjs', '.js', '.json', '.md', '.csv', '.png', '.txt')
def files():
    L = ['CONTRACT.md', 'package.json']
    for top in ('core', 'data', 'engine', 'kit', 'harness', 'parks'):
        for d, dirs, F in os.walk(f'{ROOT}/{top}'): dirs[:] = [x for x in dirs if x not in ('test', 'tests', '__pycache__', 'node_modules', 'baked') and not x.startswith('.')]; L += [os.path.relpath(f'{d}/{f}', ROOT) for f in F if f.endswith(ENDS) and f not in NOT and f != 'README.md' and '.test.' not in f and f != 'check.json']
    return sorted(set(L))
def sums(): return {f: hashlib.sha256(open(f'{ROOT}/{f}', 'rb').read()).hexdigest() for f in files() if os.path.exists(f'{ROOT}/{f}')}
def short(): return hashlib.sha256(repr(sorted((f, h) for f, h in sums().items() if f.startswith(('core/', 'engine/', 'data/', 'kit/')) or f == 'harness/OPERATE.md')).encode()).hexdigest()[:16]
def changed():
    """None without a seal, otherwise the files that differ, are gone or are new."""
    s = load(SEAL); a = sums(); return None if not s else sorted(f for f in {*a, *s['files']} if a.get(f) != s['files'].get(f))
def demand():
    c = changed()
    if c is None: raise SystemExit('There is no seal yet, so nothing official is run. Practice runs need no seal.')
    if c: raise SystemExit(f'The rules were sealed on {load(SEAL)["sealed"]}, and since then this has changed: {", ".join(c)}. Nothing official is run.')
    return hashlib.sha256(open(SEAL, 'rb').read()).hexdigest()
if __name__ == '__main__':
    do = sys.argv[1] if len(sys.argv) > 1 else ''
    if do == 'write':
        if os.path.exists(SEAL): sys.exit(f'There is a seal already ({SEAL}, {load(SEAL)["sealed"]}). It is never replaced by this program.')
        a = sums(); put(SEAL, dict(sealed=now(), files=a)); print(f'{len(a)} files sealed: {SEAL}')
    elif do == 'check': c = changed(); print('There is no seal.' if c is None else 'Everything is as it was sealed.' if not c else 'Changed since the seal: ' + ', '.join(c)); sys.exit(0 if c == [] else 1)
    else: print(__doc__)
