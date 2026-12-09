# صور موحدة للمتجر: يشيل الملصق القديم والخلفية، يحط القطعة على خلفية فاتحة وحدة،
# ويكتب اسمها وسعرها بملصق جديد موحد. الصور الأصلية تبقى بـ img/ بدون تغيير.
# الناتج: studio/<pid>.jpg (900) و studio_t/<pid>.jpg (450) ، والسجل data/studio.json
import csv, glob, hashlib, io, json, os, re, sys, time, urllib.request
import numpy as np

from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

VER = 5
S = 900
BG = (243, 245, 248)
NAVY = (14, 47, 99); YEL = (255, 196, 0); MUT = (107, 115, 133); LINE = (226, 230, 236)
FONT = os.environ.get('STUDIO_FONT', 'fonts/Cairo.ttf')
BUDGET = float(os.environ.get('STUDIO_MINUTES', '40')) * 60
LIMIT = int(os.environ.get('STUDIO_LIMIT', '100000'))
NOCUT = os.environ.get('STUDIO_NOCUT') == '1'
ONLY = [x for x in os.environ.get('STUDIO_ONLY', '').split(',') if x]
SHEET = 'https://docs.google.com/spreadsheets/d/1K3RmhOw2mrDjjgQuzSx-slGHVxdFxt8kQ2Cnx4IdjXM/export?format=csv&gid=98829136'
ASOF = 1796449680  # 2026-12-05 05:48 UTC
AID, APD, OLD_DAYS = 122186213, 130, 60
AR = '٠١٢٣٤٥٦٧٨٩'


def font(size, w='Bold'):
    f = ImageFont.truetype(FONT, size, layout_engine=ImageFont.Layout.RAQM)
    try:
        f.set_variation_by_name(w)
    except Exception:
        pass
    return f


def ard(s):
    return re.sub(r'\d', lambda m: AR[int(m.group())], s)


def money(p):
    p = re.sub(r'\D', '', str(p or ''))
    if not p:
        return ''
    return ard(f'{int(p):,}'.replace(',', '٬'))


def age(pid):
    return (time.time() - ASOF) / 86400 + (AID - int(str(pid)[:9])) / APD


# ---------- البيانات (نفس منطق المتجر) ----------
def load_rows():
    items = {str(i['n']): str(i['pid']) for i in json.load(open('data/items.json'))}
    edits = json.load(open('data/edits.json')) if os.path.exists('data/edits.json') else {}
    dups = json.load(open('data/dups.json')) if os.path.exists('data/dups.json') else {}
    try:
        txt = urllib.request.urlopen(SHEET, timeout=30).read().decode('utf-8')
        yes = lambda v: str(v).strip() in ('1', 'نعم', 'اي', 'إي', 'ايه', 'yes', 'TRUE', 'true', '✓', '✔')
        no = lambda v: str(v).strip() in ('0', 'لا', 'كلا', 'no', 'FALSE', 'false', '✗')
        for r in csv.DictReader(io.StringIO(txt)):
            n = re.sub(r'[٠-٩]', lambda m: str(AR.index(m.group())), str(r.get('رقم', ''))).strip()
            if not n:
                continue
            e = edits.setdefault(n, {})
            if r.get('الاسم'): e['name'] = r['الاسم'].strip()
            if (r.get('السعر') or '').strip():
                e['price'] = re.sub(r'\D', '', re.sub(r'[٠-٩]', lambda m: str(AR.index(m.group())), r['السعر']))
            if yes(r.get('مخفي', '')): e['hidden'] = True
            if yes(r.get('تم التأكد', '')): e['confirmed'] = True
            if (r.get('متوفر') or '').strip() and no(r['متوفر']): e['available'] = False
        print('sheet ok')
    except Exception as ex:
        print('sheet skipped', ex)
    rows = []
    for f in sorted(glob.glob('data/parts/part_*.json')):
        for r in json.load(open(f)):
            n = str(r.get('n')); e = edits.get(n, {})
            if r.get('kind') == 'promo' or n not in items or e.get('hidden'):
                continue
            name = (e.get('name') or r.get('name') or 'قطعة').strip()
            price = e.get('price') if e.get('price') is not None else r.get('price')
            old = not e.get('confirmed') and age(items[n]) > OLD_DAYS
            for pid in [items[n]] + [str(x) for x in dups.get(n, [])]:
                rows.append({'n': n, 'pid': pid, 'name': name, 'price': money(price)})
    return rows


# ---------- شيل الملصق القديم ----------
def sticker_mask(rgb):
    """يرجع مربعات الملصقات: صندوق غامق بيه كتابة فاتحة (الأولوية)، أو العكس"""
    H, W = rgb.shape[:2]
    mx = rgb.max(2).astype(int); mn = rgb.min(2).astype(int)
    dark = mx < 70
    light = (mn > 170)
    found = []
    for base, ink, pri in ((dark, light | ((mx > 150) & (mx - mn > 80)), 0), (light & (mx - mn < 40), dark, 1)):
        m = ndimage.binary_closing(base, structure=np.ones((3, 3)))
        m = ndimage.binary_fill_holes(m)
        m = ndimage.binary_opening(m, structure=np.ones((5, 5)))
        lab, n = ndimage.label(m)
        for i, sl in enumerate(ndimage.find_objects(lab)):
            ys, xs = sl; h = ys.stop - ys.start; w = xs.stop - xs.start
            if h < 0.035 * H or h > 0.3 * H or w < 0.15 * W or w > 0.98 * W or w / h < 1.2:
                continue
            comp = lab[ys, xs] == i + 1
            if comp.mean() < (0.7 if pri == 0 else 0.58):
                continue
            t = ink[ys, xs][comp].mean()
            if 0.06 < t < 0.5:
                found.append((pri, -w * h, (xs.start, ys.start, xs.stop, ys.stop)))
    found.sort()
    return [f[2] for f in found if f[0] == found[0][0]] if found else []


def boxes(mask):
    lab, n = ndimage.label(mask)
    return [(sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab)]


def fit_lines(d, text, maxw, maxh, top=48, low=28):
    for size in range(top, low - 1, -2):
        f = font(size)
        for nl in (1, 2):
            ls = wrap(d, text, f, maxw, nl)
            if not ls[-1].endswith('…') and int(size * 1.35) * len(ls) <= maxh:
                return f, size, ls
    f = font(low); return f, low, wrap(d, text, f, maxw, 2)


def wrap(draw, text, f, maxw, lines=2):
    words = text.split(); out = []; cur = ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=f, direction='rtl') <= maxw or not cur:
            cur = t
        else:
            out.append(cur); cur = w
    out.append(cur)
    if len(out) > lines:
        out = out[:lines]; last = out[-1]
        while last and draw.textlength(last + '…', font=f, direction='rtl') > maxw:
            last = last[:-1]
        out[-1] = last.rstrip() + '…'
    return out


def tag(img, box, name, price):
    """ملصق جديد موحّد فوك مكان الملصق القديم (يغطيه كامل)"""
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = box
    r = min(24, (y1 - y0) // 3)
    sh = Image.new('L', img.size, 0); ImageDraw.Draw(sh).rounded_rectangle((x0, y0 + 5, x1, y1 + 5), r, fill=60)
    img.paste((20, 30, 60), mask=sh.filter(ImageFilter.GaussianBlur(8)))
    d.rounded_rectangle(box, r, fill=(255, 255, 255), outline=YEL, width=3)
    pad = max(10, (y1 - y0) // 8); H = y1 - y0; W = x1 - x0
    stacked = W < 2.6 * H  # ملصق ضيق: الاسم فوك والسعر جوة
    ptxt = price or 'اسأل عن السعر'
    if stacked:
        ph = int(H * 0.40); nb = (x0 + pad, y0 + pad, x1 - pad, y1 - pad - ph - 4)
        fp = font(max(22, min(44, int(ph * (0.62 if price else 0.42)))), 'Bold' if price else 'SemiBold')
        pw = d.textlength(ptxt, font=fp, direction='rtl') + (d.textlength(' د.ع', font=fp) if price else 0) + 28
        pw = min(pw, W - 2 * pad)
        cx = (x0 + x1) / 2; pb = (cx - pw / 2, y1 - pad - ph, cx + pw / 2, y1 - pad)
    else:
        ph = H - 2 * pad
        fp = font(max(22, min(46, int(ph * (0.5 if price else 0.34)))), 'Bold' if price else 'SemiBold')
        pw = d.textlength(ptxt, font=fp, direction='rtl') + (d.textlength(' د.ع', font=fp) if price else 0) + 30
        pw = min(pw, 0.42 * W)
        pb = (x0 + pad, y0 + pad, x0 + pad + pw, y1 - pad); nb = (pb[2] + pad, y0 + pad, x1 - pad, y1 - pad)
    if price:
        d.rounded_rectangle(pb, min(18, int((pb[3] - pb[1]) / 2)), fill=YEL)
        d.text(((pb[0] + pb[2]) / 2, (pb[1] + pb[3]) / 2 + 1), price + ' د.ع', font=fp, fill=NAVY, anchor='mm', direction='rtl')
    else:
        d.rounded_rectangle(pb, min(18, int((pb[3] - pb[1]) / 2)), outline=NAVY, width=2)
        d.text(((pb[0] + pb[2]) / 2, (pb[1] + pb[3]) / 2 + 1), ptxt, font=fp, fill=NAVY, anchor='mm', direction='rtl')
    f, size, ls = fit_lines(d, name, nb[2] - nb[0], nb[3] - nb[1], top=max(30, min(52, int((nb[3] - nb[1]) * 0.8))))
    lh = int(size * 1.35); cy = (nb[1] + nb[3]) / 2; top = cy - lh * (len(ls) - 1) / 2
    ax = (nb[0] + nb[2]) / 2 if stacked else nb[2]
    for i, l in enumerate(ls):
        d.text((ax, top + i * lh), l, font=f, fill=NAVY, anchor='mm' if stacked else 'rm', direction='rtl')


_sess = {}
def masks(im):
    """قناعين من موديلين مختلفين — نستخدمهن بس إذا اتفقوا (حتى ما تتشوه القطعة)"""
    from rembg import new_session, remove
    small = im.copy(); small.thumbnail((640, 640))
    out = []
    for model in ('isnet-general-use', 'u2net'):
        if model not in _sess:
            _sess[model] = new_session(model)
        out.append(np.asarray(remove(small, session=_sess[model], only_mask=True)).astype(np.uint8))
    return out, small.size


def safe_alpha(im, stickers):
    (a1, a2), (w, h) = masks(im)
    m1, m2 = a1 > 128, a2 > 128
    keep = np.ones_like(m1)
    sx = w / im.width
    for b in stickers:  # الملصق راح يتغطى، فما نحسبه
        keep[int(b[1] * sx):int(b[3] * sx) + 1, int(b[0] * sx):int(b[2] * sx) + 1] = False
    u = (m1 | m2) & keep; i = (m1 & m2) & keep
    if u.sum() == 0:
        return None, 'empty'
    iou = i.sum() / u.sum(); cover = u.mean()
    if iou < 0.9:
        return None, f'disagree {iou:.2f}'
    if cover < 0.05 or cover > 0.78:
        return None, f'cover {cover:.2f}'
    m = m1 | m2
    edges = sum(x.mean() > 0.3 for x in (m[0], m[-1], m[:, 0], m[:, -1]))
    if edges >= 2:
        return None, 'edges'
    lab, n = ndimage.label(m)
    if n:
        ar = ndimage.sum(m, lab, range(1, n + 1))
        if (ar > 0.01 * m.size).sum() > 5:
            return None, 'pieces'
    a = np.maximum(a1, a2)
    a = np.asarray(Image.fromarray(a).resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6)))
    return a, 'ok'


def backdrop(w, h):
    y, x = np.mgrid[0:h, 0:w]
    r = np.sqrt((x - w / 2) ** 2 + (y - h * 0.42) ** 2) / (max(w, h) * 0.72)
    c0 = np.array([255, 255, 255]); c1 = np.array([233, 237, 243])
    t = np.clip(r, 0, 1)[..., None] ** 1.4
    return Image.fromarray((c0 * (1 - t) + c1 * t).astype('uint8'), 'RGB')


F = S - 72  # الإطار المربع الموحد


def make(row):
    im = Image.open(f"img/{row['pid']}.jpg").convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
    rgb = np.asarray(im)
    bs = sticker_mask(rgb)
    if bs:
        b = list(bs[0]); gap = 0.08 * rgb.shape[0]
        for o in bs[1:]:  # ملصق من سطرين = مربعين متلاصقين
            if o[1] - b[3] < gap and b[1] - o[3] < gap and o[0] < b[2] and o[2] > b[0]:
                b = [min(b[0], o[0]), min(b[1], o[1]), max(b[2], o[2]), max(b[3], o[3])]
        bs = [tuple(b)]
    a, why = safe_alpha(im, bs) if not NOCUT else (None, 'off')
    row['mode'] = why
    canvas = Image.new('RGB', (S, S), BG)
    fx = fy = 36
    k = min(F / im.width, F / im.height); pw, ph = int(im.width * k), int(im.height * k)
    ox, oy = fx + (F - pw) // 2, fy + (F - ph) // 2
    p = im.resize((pw, ph), Image.LANCZOS)
    if a is not None:
        # خلفية موحدة فاتحة + القطعة بمكانها الأصلي بالضبط (بدون قص من القطعة)
        frame = backdrop(F, F)
        al = Image.fromarray(a).resize((pw, ph), Image.LANCZOS)
        shm = al.point(lambda v: 110 if v > 100 else 0).filter(ImageFilter.GaussianBlur(14))
        sh = Image.new('L', (F, F), 0); sh.paste(shm, (ox - fx + 6, oy - fy + 12))
        frame.paste((60, 70, 95), mask=sh.point(lambda v: v // 2))
        frame.paste(p, (ox - fx, oy - fy), al)
    else:
        # صورة مشهد: نخليها مثل ما هي، والفراغ حواليها من نفس الصورة مضبب
        frame = im.copy(); kk = max(F / im.width, F / im.height)
        frame = frame.resize((int(im.width * kk) + 1, int(im.height * kk) + 1)).crop((0, 0, F, F)).filter(ImageFilter.GaussianBlur(28))
        frame = Image.blend(frame, Image.new('RGB', (F, F), (235, 238, 243)), 0.45)
        frame.paste(p, (ox - fx, oy - fy))
    shf = Image.new('L', (S, S), 0); ImageDraw.Draw(shf).rounded_rectangle((fx, fy + 6, fx + F, fy + F + 6), 30, fill=50)
    canvas.paste((30, 40, 70), mask=shf.filter(ImageFilter.GaussianBlur(12)))
    mk = Image.new('L', (F, F), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, F - 1, F - 1), 30, fill=255)
    canvas.paste(frame, (fx, fy), mk)
    if bs:
        b = bs[0]
        x0, y0, x1, y1 = ox + b[0] * k, oy + b[1] * k, ox + b[2] * k, oy + b[3] * k
        minw, minh = 0.64 * F, 0.15 * F
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        w = max(x1 - x0 + 16, minw); h = max(y1 - y0 + 12, minh)
        x0 = min(max(cx - w / 2, fx + 12), fx + F - 12 - w); y0 = min(max(cy - h / 2, fy + 12), fy + F - 12 - h)
        box = (int(x0), int(y0), int(x0 + w), int(y0 + h))
    else:
        h = 0.15 * F; box = (fx + 20, int(fy + F - 20 - h), fx + F - 20, fy + F - 20)
    tag(canvas, box, row['name'], row['price'])
    d = ImageDraw.Draw(canvas); fr = font(24, 'SemiBold'); t = 'رقم ' + ard(row['n'])
    w = d.textlength(t, font=fr, direction='rtl') + 28
    bx = (fx + F - 16 - w, fy + 16, fx + F - 16, fy + 58)
    if not (box[1] < bx[3] and box[3] > bx[1] and box[2] > bx[0]):
        d.rounded_rectangle(bx, 21, fill=NAVY)
        d.text(((bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2), t, font=fr, fill=(255, 255, 255), anchor='mm', direction='rtl')
    return canvas


def main():
    os.makedirs('studio', exist_ok=True); os.makedirs('studio_t', exist_ok=True)
    man = json.load(open('data/studio.json')) if os.path.exists('data/studio.json') else {}
    rows = load_rows()
    if ONLY:
        rows = [r for r in rows if r['n'] in ONLY or r['pid'] in ONLY]
    todo = []
    for r in rows:
        h = hashlib.md5(f"{VER}|{r['name']}|{r['price']}|{r['n']}".encode()).hexdigest()[:10]
        if man.get(r['pid']) != h or not os.path.exists(f"studio/{r['pid']}.jpg"):
            if os.path.exists(f"img/{r['pid']}.jpg"):
                todo.append((r, h))
    print('studio todo', len(todo)); t0 = time.time(); done = 0
    for r, h in todo[:LIMIT]:
        if time.time() - t0 > BUDGET:
            print('time budget reached'); break
        try:
            out = make(r)
        except Exception as e:
            print('ERR', r['pid'], e); continue
        out.save(f"studio/{r['pid']}.jpg", 'JPEG', quality=84, optimize=True, progressive=True)
        t = out.resize((450, 450), Image.LANCZOS)
        t.save(f"studio_t/{r['pid']}.jpg", 'JPEG', quality=80, optimize=True, progressive=True)
        man[r['pid']] = h; done += 1
        print(r['n'], r.get('mode'), flush=True)
        if done % 50 == 0:
            print('done', done, int(time.time() - t0), flush=True)
            json.dump(man, open('data/studio.json', 'w'))
    json.dump(man, open('data/studio.json', 'w'))
    print('studio done', done, 'left', len(todo) - done)


if __name__ == '__main__':
    main()
