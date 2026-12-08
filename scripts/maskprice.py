import sys, re, subprocess, csv, io, json, glob
from PIL import Image, ImageFilter, ImageOps

AR = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')
CUR = re.compile(r'(دينار|دينا|ينار|الف|ألف|د\.?ع|IQD|السعر)')


def ocr(im):
    W, H = im.size
    res = []
    G = ImageOps.grayscale(im)
    for g, lang in ((G, 'ara+eng'), (ImageOps.invert(G), 'ara+eng'), (G.point(lambda v: 255 if v > 140 else 0), 'eng'), (G.point(lambda v: 0 if v > 140 else 255), 'eng')):
        b = io.BytesIO()
        g.resize((W * 2, H * 2)).save(b, 'PNG')
        out = subprocess.run(['tesseract', '-', '-', '-l', lang, '--psm', '11', 'tsv'],
                             input=b.getvalue(), capture_output=True).stdout.decode('utf8', 'ignore')
        for r in csv.DictReader(io.StringIO(out), delimiter='\t', quoting=csv.QUOTE_NONE):
            t = (r.get('text') or '').strip()
            if t:
                res.append(dict(t=t.translate(AR), x=int(r['left']) // 2, y=int(r['top']) // 2,
                                w=int(r['width']) // 2, h=int(r['height']) // 2))
    return res


def targets(price):
    p = re.sub(r'\D', '', str(price or ''))
    s = set()
    if len(p) >= 3:
        s.add(p)
    return s


def mask(src, out, prices):
    """Blur only the item's own price (and a «دينار» word next to it). Returns matched tokens."""
    im = Image.open(src).convert('RGB')
    ws = ocr(im)
    tg = set()
    for p in prices:
        tg |= targets(p)
    def near_cur(w):
        cy = w['y'] + w['h'] / 2
        return any(CUR.search(v['t']) and abs((v['y'] + v['h'] / 2) - cy) < w['h'] * 1.6 and abs(v['x'] - w['x']) < w['h'] * 8 for v in ws)
    def fuzzy(d):
        return any(len(d) == len(t) and sum(a != b for a, b in zip(d, t)) <= 1 for t in tg)
    hits = []
    for w in ws:
        d = re.sub(r'\D', '', w['t'])
        loose = any(len(t) >= 3 and len(d) - len(t) in (1, 2) and t in d for t in tg)
        if len(d) >= 3 and (d in tg or loose or (fuzzy(d) and near_cur(w))):
            hits.append(w)
    boxes = []
    for h in hits:
        cy = h['y'] + h['h'] / 2
        bx = [h] + [w for w in ws if CUR.search(w['t']) and abs((w['y'] + w['h'] / 2) - cy) < h['h'] * 0.9
                    and abs(w['x'] - h['x']) < h['h'] * 8]
        boxes.append((min(w['x'] for w in bx), min(w['y'] for w in bx),
                      max(w['x'] + w['w'] for w in bx), max(w['y'] + w['h'] for w in bx), h['h']))
    for x0, y0, x1, y1, hh in boxes:
        p = int(hh * 0.45) + 3
        x0, y0, x1, y1 = max(0, x0 - p), max(0, y0 - p), min(im.width, x1 + p), min(im.height, y1 + p)
        reg = im.crop((x0, y0, x1, y1))
        reg = reg.resize((max(1, (x1 - x0) // 12), max(1, (y1 - y0) // 12))).resize((x1 - x0, y1 - y0), Image.NEAREST)
        im.paste(reg.filter(ImageFilter.GaussianBlur(3)), (x0, y0))
    if boxes:
        im.save(out, 'JPEG', quality=82)
    return [h['t'] for h in hits]
