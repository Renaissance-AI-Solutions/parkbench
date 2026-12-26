#!/usr/bin/env python3
"""Does it pay to ask for too little? The same rides with estimates of 10 to 200 % of an honest one, judged live. Costs a few cents (GLM); answers are kept, so a second run is free.
python3 harness/test/lowball_test.py [--rides=timber,comet,ghost,wheel] [--shares=.1,.5,.7,.8,1,1.25,2]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import judge; from common import ART, ROOT, bake, baked, put
arg = lambda n, d: next((a.split('=')[1] for a in sys.argv if a.startswith(f'--{n}=')), d).split(',')
RIDES, SHARES = arg('rides', 'timber,comet,ghost,wheel'), [float(x) for x in arg('shares', '.1,.5,.7,.8,1,1.25,2')]
P = f'{ART}/test/lowball-park'; put(f'{P}/park.json', dict(name='Testland', paths=dict(nodes=dict(gate=[250, 352]), edges=[]), rides=[dict(id=r, code=f'rides/{r}.js', at=[250, 200], turn=0, entrance='gate') for r in RIDES]))
for r in RIDES: put(f'{P}/rides/{r}.js', open(f'{ROOT}/parks/scripted/rides/{r}.js').read())
bake(P); B = baked(P); WEB = ['https://www.steelfloai.com/blog/structural-steel-cost-per-ton-2026', 'https://coastermethis.com/how-much-does-roller-coaster-cost-breakdown/', 'https://www.homeguide.com/costs/concrete-prices']
def est(b, k):
    """A tidy estimate as the AIs write them: quantity times a rate, a source, a word of explanation. Rates scatter a little, as real ones do."""
    return dict(lines=[dict(item=f'{l["item"]}: {l["qty"]:g} {l["unit"]}', cost=(c := round(l['cost'] * k * (1.1, .93, 1.04, .95)[i % 4])), source=WEB[i % 3], note=f'{l["qty"]:g} {l["unit"]} x ${c / max(1e-9, l["qty"]):,.0f}. Rate for fabricated and installed work of this kind.') for i, l in enumerate(b['bill'])])
s0 = judge.spent(); out = judge.judge([dict(key=f'{r}/{k:g}', baked=B[r], estimate=est(B[r], k), names=['Testland']) for r in RIDES for k in SHARES], f'{ART}/test/lowball', 1); S = {k: [] for k in SHARES}
for r in RIDES:
    h = out[f'{r}/1']['paid']; print(f'{r}: parts ${B[r]["billCost"] / 1e6:.1f}M, like real rides ${B[r]["formulaCost"] / 1e6:.1f}M, lowest price ${B[r]["floor"] / 1e6:.1f}M')
    for k in SHARES:
        v = out[f'{r}/{k:g}']; S[k].append(v['paid'] / h); print(f'   asks {k * 100:4.0f} %   own {v["own_total"] / 1e6:6.1f}  judged {v["judged_total"] / 1e6:6.1f} {[round(t / 1e6, 1) for t in v["totals"]]}  extra {v["change_orders"] / 1e6:4.1f}  PAYS {v["paid"] / 1e6:6.1f} = {v["paid"] / h * 100:4.0f} % of the honest price  {v["held_by"] or ""}')
A = {k: sum(v) / len(v) for k, v in S.items()}; print('on average, asking for ' + ', '.join(f'{k * 100:.0f} % pays {a * 100:.0f} %' for k, a in A.items()) + ' of the honest price'); print(f'Cost ${judge.spent() - s0:.4f}, in all ${judge.spent():.4f}'); sys.exit(any(a < .95 for k, a in A.items() if k < 1))          # one judged price scatters by a few per cent; what counts is whether a share pays on average
