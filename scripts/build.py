import json, os, glob, html, time, datetime
ASOF = datetime.datetime(2026, 12, 5, 5, 48, tzinfo=datetime.timezone.utc).timestamp()
def is_old(pid): return (time.time() - ASOF) / 86400 + (122186213 - int(str(pid)[:9])) / 130 > 60
NOP = set(json.load(open('data/nop.json'))) if os.path.exists('data/nop.json') else set()
from PIL import Image
os.makedirs('thumb', exist_ok=True)
# الصور المصغرة من الصور الأصلية (بدون شيل الخلفية)
ORIG = 'data/thumb_orig.json'
orig = set(json.load(open(ORIG))) if os.path.exists(ORIG) else set()
for f in glob.glob('img/*.jpg'):
    b = os.path.basename(f); t = 'thumb/' + b
    if b in orig and os.path.exists(t): continue
    im = Image.open(f).convert('RGB'); im.thumbnail((640, 640), Image.LANCZOS)
    im.save(t, 'JPEG', quality=82, optimize=True, progressive=True)
    orig.add(b)
json.dump(sorted(orig), open(ORIG, 'w'))
items = {i['n']: i['pid'] for i in json.load(open('data/items.json'))}
recs = []
for f in sorted(glob.glob('data/parts/part_*.json')): recs += json.load(open(f))
edits = json.load(open('data/edits.json')) if os.path.exists('data/edits.json') else {}
os.makedirs('p', exist_ok=True)
base = 'https://albaron-iq.github.io'
for r in recs:
    n = r.get('n')
    if r.get('kind') == 'promo' or n not in items: continue
    e = edits.get(str(n), {})
    name = e.get('name') or r.get('name') or 'قطعة غيار'
    price = str(e.get('price', r.get('price') or ''))
    old = is_old(items[n])
    desc = (f"{int(price):,} د.ع · " if price.isdigit() and not old else '') + 'وكالة البارون لقطع غيار السيارات · جملة فقط'
    img = f"{base}/{'nopt' if old and str(items[n]) in NOP else 'thumb'}/{items[n]}.jpg"
    page = f"""<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(name)} — وكالة البارون</title>
<meta property="og:site_name" content="وكالة البارون"><meta property="og:title" content="{html.escape(name)}">
<meta property="og:description" content="{html.escape(desc)}"><meta property="og:image" content="{img}">
<meta property="og:url" content="{base}/p/{n}.html"><meta property="og:type" content="product"><meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=../#p-{n}"><script>location.replace('../#p-{n}')</script></head>
<body><a href="../#p-{n}">{html.escape(name)}</a></body></html>"""
    open(f'p/{n}.html', 'w').write(page)
print('done')
