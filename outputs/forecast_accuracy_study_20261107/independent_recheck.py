"""Independent recheck: pure stdlib, reads paired_predictions.csv only; checks cutoffs, matched cases, totals."""
import csv, json, sys
rows = list(csv.DictReader(open(sys.argv[1] if len(sys.argv) > 1 else 'paired_predictions.csv')))
res = json.load(open('results.json')); ok = True
for m in sorted({r['model'] for r in rows}):
    rs = [r for r in rows if r['model'] == m]
    a = [float(r['actual']) for r in rs]; f = [float(r['forecast']) for r in rs]; ref = [float(r['reference']) for r in rs]
    d = sum(abs(x) for x in a)
    wc = sum(abs(y - x) for x, y in zip(a, f)) / d if d else None
    wr = sum(abs(y - x) for x, y in zip(a, ref)) / d if d else None
    nb = sum(y - x for x, y in zip(a, f)) / d if d else None
    cut = all(r['origin'] < r['target'] for r in rs); uniq = len({r['target'] for r in rs}) == len(rs) == 57
    match = abs(wc - res[m]['candidate']['wape']) < 1e-9 and abs(wr - res[m]['reference']['wape']) < 1e-9 and abs(nb - res[m]['candidate']['norm_bias']) < 1e-9
    ok &= cut and uniq and match
    print(m, dict(n=len(rs), cand_wape=wc, ref_wape=wr, rel_reduction_pct=100*(wr-wc)/wr, norm_bias=nb, denom_php=d, cutoff_ok=cut, unique_targets=uniq, matches_results=match))
print('ALL_CHECKS_PASS' if ok else 'CHECK_FAILED'); sys.exit(0 if ok else 1)
