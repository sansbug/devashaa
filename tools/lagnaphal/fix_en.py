"""fix_en.py <sign> <fixes.json> — apply exact English replacements {"old": "new", ...} to <sign>_b*.jsonl here.
Reports how many were used, so a typo in an "old" string shows up."""
import json, glob, os, sys
here = os.path.dirname(os.path.abspath(__file__))
sign, fx = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8'))
used = set()
for f in glob.glob(os.path.join(here, f'{sign}_b*.jsonl')):
    rows = [json.loads(l) for l in open(f, encoding='utf-8') if l.strip()]
    for r in rows:
        for a, b in fx.items():
            if a in r['en']:
                r['en'] = r['en'].replace(a, b); used.add(a)
    open(f, 'w', encoding='utf-8', newline='\n').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n')
print('used', len(used), 'of', len(fx), *[k[:60] for k in fx if k not in used], sep='\n  ')
