#!/usr/bin/env python3
"""python3 next.py: hands in answer.json, lets the season go on, waits until your next decision is due, and prints your report. The same command every time, until the game is over."""
import json, os, sys, time
H = os.path.dirname(os.path.abspath(__file__)); G = f'{H}/.game'; A = f'{H}/answer.json'
load = lambda f: json.load(open(f'{G}/{f}')) if os.path.exists(f'{G}/{f}') else None
def asked():
    """The question that still waits for an answer."""
    q = load('question.json'); return q if q and not any(os.path.exists(f'{G}/answers/{q["key"]}{e}.json') for e in ('', '-read')) else None
if os.path.exists(A):
    t = open(A).read(); q = asked()
    if q:
        try: o = json.loads(t[t.find('{'):t.rfind('}') + 1])
        except ValueError as e: sys.exit(f'answer.json is not one complete JSON object ({e}). Nothing was handed in. Correct the file, then run this again.')
        os.makedirs(f'{G}/answers', exist_ok=True); os.rename(A, f'{G}/answers/{q["key"]}.json'); print('Handed in. The season goes on.\n', flush=True)
    else: os.remove(A)
t = time.time()
while time.time() - t < 540:
    q, end = asked(), load('over.json')
    if q: print(q['text']); break
    if end: print(end['text']); break
    time.sleep(.2)
else: print('The other parks are still deciding. Run python3 next.py once more.')
