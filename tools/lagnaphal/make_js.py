import json, glob, os, sys
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
KEY = {'surya': 'sun', 'chandra': 'moon', 'mangal': 'mars', 'budh': 'mercury', 'guru': 'jupiter',
       'shukr': 'venus', 'shani': 'saturn', 'rahu': 'rahu', 'ketu': 'ketu'}
rows = []
for f in sorted(glob.glob(os.path.join(here, 'mesh_b*.jsonl'))):
    for line in open(f, encoding='utf-8'):
        if line.strip():
            rows.append(json.loads(line))
assert len(rows) == 105, len(rows)
data = {}
for r in rows:
    k = KEY[r['g']]
    e = {'en': r['en'].strip(), 'hi': r['hi'].strip()}
    if r.get('care'):
        e['care'] = r['care']
    assert r['h'] not in data.setdefault(k, {})
    data[k][r['h']] = e
lines = [
    '/**',
    ' * Readings by Lagn, planet and house (owner, 2026-12-08). Read from a modern Hindi book of the Bhrigu tradition,',
    ' * chart by chart, and written in OUR words, English and Hindi. Owner\'s rules: the book is not cited (it is a',
    ' * modern rendering, not a classical text); fear is regulated, never removed: an illness becomes a caution for',
    ' * health or accidents (`care: "health"`), a short life becomes a caution with the Mahamrityunjay mantra as the',
    ' * traditional support (`care: "life"`). Nothing is sold. Generated from the reading notes; edit the notes, not this.',
    ' * Mesh Lagn only so far (the pilot). Guru in the 8th, 9th and 10th are missing: that page is missing from the scan.',
    ' */',
    '// Lagn sign index (0 = Mesh) -> graha key -> house -> { en, hi, care? }',
    'export const LAGNA_PHAL = {',
    '  0: ' + json.dumps(data, ensure_ascii=False, indent=2).replace('\n', '\n  ') + ',',
    '}',
    '',
]
open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
print('wrote', out, sum(len(v) for v in data.values()))
