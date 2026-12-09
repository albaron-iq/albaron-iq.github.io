# صور موحدة للمتجر: يشيل الملصق القديم والخلفية، يحط القطعة على خلفية فاتحة وحدة،
# ويكتب اسمها وسعرها بملصق جديد موحد. الصور الأصلية تبقى بـ img/ بدون تغيير.
# الناتج: studio/<pid>.jpg (900) و studio_t/<pid>.jpg (450) ، والسجل data/studio.json
import csv, glob, hashlib, io, json, os, re, sys, time, urllib.request
import numpy as np

from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

VER = 11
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
    ko = max(7, int(0.012 * H))
    passes = ((dark, light | ((mx > 150) & (mx - mn > 80)), 0, 5), (light & (mx - mn < 40), dark, 1, 5),
              ((mn > 225) & (mx - mn < 30), mx < 90, 1, ko))  # ملصق أبيض نظيف فوك صورة مزدحمة
    for base, ink, pri, op in passes:
        m = ndimage.binary_closing(base, structure=np.ones((3, 3)))
        m = ndimage.binary_fill_holes(m)
        m = ndimage.binary_opening(m, structure=np.ones((op, op)))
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
    found.sort()
    return [(f[2], f[0] == 0) for f in found]


def boxes(mask):
    lab, n = ndimage.label(mask)
    return [(sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab)]


def fit_lines(d, text, maxw, maxh, top=48, low=28):
    for size in range(top, low - 1, -1):
        f = font(size)
        for nl in (1, 2):
            ls = wrap(d, text, f, maxw, nl)
            if not ls[-1].endswith('…') and int(size * 1.3) * len(ls) <= maxh:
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


def tag(img, box, name, price, shadow=True):
    """ملصق جديد موحّد بنفس حجم ومكان الملصق القديم بالضبط"""
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = [int(v) for v in box]; H = y1 - y0; W = x1 - x0
    r = max(4, min(24, H // 3))
    if shadow:
        sh = Image.new('L', img.size, 0); ImageDraw.Draw(sh).rounded_rectangle((x0, y0 + 5, x1, y1 + 5), r, fill=60)
        img.paste((20, 30, 60), mask=sh.filter(ImageFilter.GaussianBlur(8)))
    bw = 3 if H > 60 else 2
    d.rounded_rectangle((x0, y0, x1, y1), r, fill=(255, 255, 255), outline=YEL, width=bw)
    pad = max(3, int(min(H, W) * 0.09))
    stacked = W < 2.6 * H  # ملصق ضيق: الاسم فوك والسعر جوة
    ptxt = (price + ' د.ع') if price else 'اسأل عن السعر'
    def fitfont(txt, maxw, maxh, wgt):
        for sz in range(int(maxh), 7, -1):
            f = font(sz, wgt)
            if d.textlength(txt, font=f, direction='rtl') <= maxw:
                return f
        return font(8, wgt)
    if stacked:
        ph = int((H - 2 * pad) * 0.42); nb = (x0 + pad, y0 + pad, x1 - pad, y1 - pad - ph - max(2, pad // 2))
        fp = fitfont(ptxt, W - 2 * pad - 16, ph * 0.66, 'Bold' if price else 'SemiBold')
        pw = min(W - 2 * pad, d.textlength(ptxt, font=fp, direction='rtl') + 16)
        cx = (x0 + x1) / 2; pb = (cx - pw / 2, y1 - pad - ph, cx + pw / 2, y1 - pad)
    else:
        ph = H - 2 * pad
        fp = fitfont(ptxt, 0.42 * W - 16, ph * (0.5 if price else 0.36), 'Bold' if price else 'SemiBold')
        pw = min(0.42 * W, d.textlength(ptxt, font=fp, direction='rtl') + 16)
        pb = (x0 + pad, y0 + pad, x0 + pad + pw, y1 - pad); nb = (pb[2] + pad, y0 + pad, x1 - pad, y1 - pad)
    pr_ = max(3, min(18, int((pb[3] - pb[1]) / 2)))
    if price:
        d.rounded_rectangle(pb, pr_, fill=YEL)
    else:
        d.rounded_rectangle(pb, pr_, outline=NAVY, width=2)
    d.text(((pb[0] + pb[2]) / 2, (pb[1] + pb[3]) / 2 + 1), ptxt, font=fp, fill=NAVY, anchor='mm', direction='rtl')
    nh = nb[3] - nb[1]
    f, size, ls = fit_lines(d, name, nb[2] - nb[0], nh, top=max(10, min(52, int(nh * 0.8))), low=9)
    lh = int(size * 1.3); cy = (nb[1] + nb[3]) / 2; top = cy - lh * (len(ls) - 1) / 2
    ax = (nb[0] + nb[2]) / 2 if stacked else nb[2]
    for i, l in enumerate(ls):
        d.text((ax, top + i * lh), l, font=f, fill=NAVY, anchor='mm' if stacked else 'rm', direction='rtl')


SEG = os.environ.get('STUDIO_SEG', 'birefnet-general-lite')
AR_RE = re.compile('[؀-ۿ]')


def text_boxes(im):
    """أماكن الكتابة العربية والأسعار المضافة على الصورة (الملصقات القديمة) عن طريق OCR"""
    import subprocess, tempfile
    from PIL import ImageOps
    small = im.copy(); small.thumbnail((1000, 1000)); sx = im.width / small.width
    g = small.convert('L')
    sat = Image.fromarray((np.asarray(small).max(2).astype(int) - np.asarray(small).min(2)).clip(0, 255).astype('uint8'))
    variants = [small, ImageOps.invert(g), ImageOps.autocontrast(sat), ImageOps.invert(ImageOps.autocontrast(sat))]
    out = ''
    for v in variants:
        with tempfile.NamedTemporaryFile(suffix='.png') as tf:
            v.save(tf.name)
            try:
                o = subprocess.run(['tesseract', tf.name, '-', '-l', 'ara+eng', '--psm', '11', 'tsv'], capture_output=True, text=True, timeout=60).stdout
                out += '\n'.join(o.splitlines()[1:]) + '\n'
            except Exception:
                pass
    words = []
    for ln in out.splitlines():
        p = ln.split('\t')
        if len(p) < 12 or not p[11].strip():
            continue
        try:
            conf = float(p[10])
        except ValueError:
            continue
        t = p[11].strip(); x, y, w, h = map(int, p[6:10])
        ar = len(AR_RE.findall(t)); dg = len(re.findall(r'[0-9٠-٩]', t))
        if conf < 35 or h < 0.012 * small.height or h > 0.2 * small.height:
            continue
        if ar >= 2 or dg >= 3:
            pw = bool(re.search(r'دينار|السعر|سعر|الف|ألف|د\.ع', t))
            num = [int(v) for v in re.findall(r'\d{3,7}', t.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')))]
            pn = any(v >= 250 and v % 250 == 0 for v in num)
            big = pn and h > 0.045 * small.height  # رقم سعر كبير بإعلان مصمم
            words.append([x, y, x + w, y + h, (pw or big, ar >= 2, pn)])
    # دمج الكلمات القريبة إلى كتل
    H = small.height; merged = True
    bx = [list(w) for w in words]
    while merged:
        merged = False
        for i in range(len(bx)):
            for j in range(i + 1, len(bx)):
                A, B = bx[i], bx[j]
                gx = max(0, max(A[0], B[0]) - min(A[2], B[2])); gy = max(0, max(A[1], B[1]) - min(A[3], B[3]))
                yov = min(A[3], B[3]) - max(A[1], B[1])
                same_line = yov > 0.5 * min(A[3] - A[1], B[3] - B[1])
                if (gx < 0.06 * H and gy < 0.035 * H) or (same_line and gx < 0.35 * small.width):
                    bx[i] = [min(A[0], B[0]), min(A[1], B[1]), max(A[2], B[2]), max(A[3], B[3]), tuple(p or q for p, q in zip(A[4], B[4]))]; bx.pop(j); merged = True; break
            if merged:
                break
    bx = [b for b in bx if (b[2] - b[0]) > 0.08 * small.width and (b[3] - b[1]) > 0.022 * small.height]  # نشيل التشويش الصغير
    return [((int(b[0] * sx), int(b[1] * sx), int(b[2] * sx), int(b[3] * sx)), b[4][0] or (b[4][1] and b[4][2])) for b in bx]


def merge_boxes(bs, pad):
    bs = [list(b) for b in bs]; merged = True
    while merged:
        merged = False
        for i in range(len(bs)):
            for j in range(i + 1, len(bs)):
                A, B = bs[i], bs[j]
                if A[0] - pad < B[2] and B[0] - pad < A[2] and A[1] - pad < B[3] and B[1] - pad < A[3]:
                    bs[i] = [min(A[0], B[0]), min(A[1], B[1]), max(A[2], B[2]), max(A[3], B[3])]; bs.pop(j); merged = True; break
            if merged:
                break
    return [tuple(b) for b in bs]


_sess = {}
def seg(im):
    from rembg import new_session, remove
    global SEG
    if SEG not in _sess:
        try:
            _sess[SEG] = new_session(SEG)
        except Exception as e:
            print('seg model failed, fallback isnet', e); SEG = 'isnet-general-use'; _sess[SEG] = new_session(SEG)
    return np.asarray(remove(im, session=_sess[SEG], only_mask=True)).astype(np.uint8)


def backdrop(w, h):
    y, x = np.mgrid[0:h, 0:w]
    r = np.sqrt((x - w / 2) ** 2 + (y - h * 0.4) ** 2) / (max(w, h) * 0.75)
    c0 = np.array([255, 255, 255]); c1 = np.array([232, 236, 242])
    t = np.clip(r, 0, 1)[..., None] ** 1.3
    return Image.fromarray((c0 * (1 - t) + c1 * t).astype('uint8'), 'RGB')


F = S - 72
TAGH = 150  # ارتفاع الملصق الجديد الموحد


def make(row):
    im = Image.open(f"img/{row['pid']}.jpg").convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
    rgb = np.asarray(im); H, W = rgb.shape[:2]
    pills = sticker_mask(rgb); tb = text_boxes(im)
    # ملصق = صندوق ملصق، أو كتابة بيها سعر/دينار، أو كتابة عربية برا القطعة
    cand = list(pills) + tb
    old_all = [b for b, _ in cand]
    sure = [b for b, pr in cand if pr]
    old = merge_boxes(old_all, int(0.03 * H))
    old = [b for b in old if (b[2] - b[0]) * (b[3] - b[1]) < 0.5 * W * H]
    sure = merge_boxes(sure, int(0.03 * H))
    a = seg(im) if not NOCUT else None
    mode = 'scene'
    if a is not None:
        a = np.asarray(Image.fromarray(a).resize((W, H)))
        m = a > 128; cover = m.mean()
        edges = sum(x.mean() > 0.45 for x in (m[0], m[-1], m[:, 0], m[:, -1]))
        # إذا اللي انقص هو شريط الإعلان نفسه مو القطعة، نخليها صورة كاملة
        txt = np.zeros_like(m)
        for b in sure:
            bw_, bh_ = b[2] - b[0], b[3] - b[1]
            txt[max(0, b[1] - bh_ // 4):b[3] + bh_ // 4, max(0, b[0] - bw_ // 10):b[2] + bw_ // 10] = True
        textish = (m & txt).sum() / max(1, m.sum())
        if 0.02 < cover < 0.88 and edges < 3 and textish < 0.6:
            mode = 'cut'
    canvas = Image.new('RGB', (S, S), BG); fx = fy = 36
    frame = backdrop(F, F); holes = []
    if mode == 'cut':
        a = a.copy(); dil = int(0.012 * H) + 4
        for b in old:
            x0, y0, x1, y1 = max(0, b[0] - dil), max(0, b[1] - dil), min(W, b[2] + dil), min(H, b[3] + dil)
            inside = (a[y0:y1, x0:x1] > 128).mean()
            r = 14; X0, Y0, X1, Y1 = max(0, x0 - r), max(0, y0 - r), min(W, x1 + r), min(H, y1 + r)
            ring = (a[Y0:Y1, X0:X1] > 128).sum() - (a[y0:y1, x0:x1] > 128).sum()
            ringn = (Y1 - Y0) * (X1 - X0) - (y1 - y0) * (x1 - x0)
            surrounded = ring / max(1, ringn) > 0.55
            if inside < 0.5 or not surrounded:
                a[y0:y1, x0:x1] = 0  # ملصق على الخلفية: يروح وية الخلفية
                if any(not (s_[2] < x0 or s_[0] > x1 or s_[3] < y0 or s_[1] > y1) for s_ in sure):
                    # شريط إعلان (شكل ملون حوالين السعر): ينشال كله إذا هو قطعة منفصلة عن القطعة
                    lab, n = ndimage.label(a > 128)
                    if n > 1:
                        ar_ = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); big_i = int(np.argmax(ar_)) + 1
                        ids = set(np.unique(lab[max(0, y0 - r):y1 + r, max(0, x0 - r):x1 + r])) - {0, big_i}
                        for i_ in ids:
                            if ar_[i_ - 1] < 0.35 * ar_.sum():
                                a[lab == i_] = 0
            elif any(not (s_[2] < x0 or s_[0] > x1 or s_[3] < y0 or s_[1] > y1) for s_ in sure):
                x0, y0, x1, y1 = b  # حدود الملصق نفسه بدون التوسيع
                ex, ey = int((x1 - x0) * 0.03) + 2, int((y1 - y0) * 0.08) + 2
                hb = [max(0, x0 - ex), max(0, y0 - ey), min(W, x1 + ex), min(H, y1 + ey)]
                # إذا الكتابة على شريط إعلان ملوّن قوي (أحمر/أصفر...)، نغطي الشريط كله
                bw, bh = x1 - x0, y1 - y0
                X0, Y0, X1, Y1 = max(0, x0 - bw), max(0, y0 - bh), min(W, x1 + bw), min(H, y1 + bh)
                sub = rgb[Y0:Y1, X0:X1].astype(int); satm = (sub.max(2) - sub.min(2)) > 110
                inner = satm[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0].mean()
                if inner > 0.25:
                    lab, n = ndimage.label(ndimage.binary_closing(satm, iterations=3))
                    ids = set(np.unique(lab[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0])) - {0}
                    reg = np.isin(lab, list(ids)); ys_, xs_ = np.nonzero(reg)
                    if len(xs_):
                        gx0, gy0, gx1, gy1 = X0 + xs_.min(), Y0 + ys_.min(), X0 + xs_.max() + 1, Y0 + ys_.max() + 1
                        if (gx1 - gx0) < 2.6 * bw and (gy1 - gy0) < 3.2 * bh:
                            hb = [min(hb[0], gx0 - 6), min(hb[1], gy0 - 6), max(hb[2], gx1 + 6), max(hb[3], gy1 + 6)]
                holes.append(tuple(hb))  # ملصق سعر فوك القطعة: ينغطى بالملصق الجديد
            # غير هيچ = كتابة مطبوعة على العلبة، تبقى
        # نشيل القطع الصغيرة المتبقية من الملصقات
        lab, n = ndimage.label(a > 128)
        if n > 1:
            ar = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = np.zeros(n + 1, bool)
            near = np.zeros_like(a, dtype=bool)
            for b in old:  # بقايا حروف قريبة من الملصق القديم
                bw_, bh_ = b[2] - b[0], b[3] - b[1]
                near[max(0, b[1] - 2 * bh_):b[3] + 2 * bh_, max(0, b[0] - bw_ // 2):b[2] + bw_ // 2] = True
            for i, v in enumerate(ar):
                comp_near = near[lab == i + 1].mean() > 0.6
                keep[i + 1] = v >= (0.12 if comp_near else 0.03) * ar.max()
            a = np.where(keep[lab] | (lab == 0), a, 0).astype(np.uint8)
        al = Image.fromarray(a); bb = al.point(lambda v: 255 if v > 128 else 0).getbbox()
        if bb is None or (a > 128).mean() < 0.03:
            mode = 'scene'
    if mode == 'cut':
        cut = im.convert('RGBA'); cut.putalpha(al.filter(ImageFilter.GaussianBlur(0.6)))
        p = cut.crop(bb)
        areaw, areah = F - 110, F - TAGH - 110  # القطعة فوك، والملصق الجديد تحت
        if holes:
            areah = F - 110
        k = min(areaw / p.width, areah / p.height)
        p = p.resize((max(1, int(p.width * k)), max(1, int(p.height * k))), Image.LANCZOS)
        px = (F - p.width) // 2; py = 55 + (areah - p.height) // 2
        sh = Image.new('L', (F, F), 0); w = int(p.width * 0.8)
        ImageDraw.Draw(sh).ellipse(((F - w) // 2, py + p.height - 14, (F + w) // 2, py + p.height + 18), fill=80)
        frame.paste((60, 70, 95), mask=sh.filter(ImageFilter.GaussianBlur(16)))
        frame.paste(p, (px, py), p)
        mapb = lambda b: (fx + px + (b[0] - bb[0]) * k, fy + py + (b[1] - bb[1]) * k, fx + px + (b[2] - bb[0]) * k, fy + py + (b[3] - bb[1]) * k)
        cover_boxes = [mapb(h) for h in holes]
    else:
        # صورة كومة: نختار مربع من الصورة بعيد عن الملصقات القديمة ونعرضه كنافذة أنيقة على نفس الخلفية
        side = int(min(W, H) * 0.7); best = None
        for yy in np.linspace(0, H - side, 11).astype(int):
            for xx in np.linspace(0, W - side, 11).astype(int):
                ov = sum(max(0, min(xx + side, b[2] + 20) - max(xx, b[0] - 20)) * max(0, min(yy + side, b[3] + 20) - max(yy, b[1] - 20)) for b in old)
                cc = abs((xx + side / 2) - W / 2) + abs((yy + side / 2) - H / 2)
                sc = ov * 10 + cc
                if best is None or sc < best[0]:
                    best = (sc, xx, yy, ov)
        _, xx, yy, ov = best
        win = im.crop((xx, yy, xx + side, yy + side))
        T = F - TAGH - 150; win = win.resize((T, T), Image.LANCZOS)
        px = (F - T) // 2; py = 60
        sh = Image.new('L', (F, F), 0); ImageDraw.Draw(sh).rounded_rectangle((px, py + 10, px + T, py + T + 10), 36, fill=70)
        frame.paste((50, 60, 90), mask=sh.filter(ImageFilter.GaussianBlur(16)))
        mk2 = Image.new('L', (T, T), 0); ImageDraw.Draw(mk2).rounded_rectangle((0, 0, T - 1, T - 1), 36, fill=255)
        ImageDraw.Draw(frame).rounded_rectangle((px - 8, py - 8, px + T + 8, py + T + 8), 42, fill=(255, 255, 255))
        frame.paste(win, (px, py), mk2)
        kw = T / side
        cover_boxes = []
        for b in old:  # أي ملصق باقي داخل النافذة ينغطى
            bx0, by0, bx1, by1 = max(b[0], xx), max(b[1], yy), min(b[2], xx + side), min(b[3], yy + side)
            ia = max(0, bx1 - bx0) * max(0, by1 - by0); ba = (b[2] - b[0]) * (b[3] - b[1])
            if bx1 > bx0 and by1 > by0 and (ia > 0.3 * ba or ia > 0.015 * side * side):
                cover_boxes.append((fx + px + (bx0 - xx) * kw, fy + py + (by0 - yy) * kw, fx + px + (bx1 - xx) * kw, fy + py + (by1 - yy) * kw))
    row['mode'] = f"{mode} old={len(old)} holes={len(holes) if mode == 'cut' else '-'}"
    shf = Image.new('L', (S, S), 0); ImageDraw.Draw(shf).rounded_rectangle((fx, fy + 6, fx + F, fy + F + 6), 30, fill=45)
    canvas.paste((30, 40, 70), mask=shf.filter(ImageFilter.GaussianBlur(12)))
    mk = Image.new('L', (F, F), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, F - 1, F - 1), 30, fill=255)
    canvas.paste(frame, (fx, fy), mk)
    def fitbox(b):
        # نفس حجم ومكان الملصق القديم بالضبط (هامش ٢ بكسل حتى ما يبين طرفه)
        x0, y0, x1, y1 = b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2
        x0 = max(x0, fx + 2); y0 = max(y0, fy + 2); x1 = min(x1, fx + F - 2); y1 = min(y1, fy + F - 2)
        return (int(x0), int(y0), int(x1), int(y1))
    if cover_boxes:
        cover_boxes = sorted(cover_boxes, key=lambda b: -(b[2] - b[0]) * (b[3] - b[1]))
        tag(canvas, fitbox(cover_boxes[0]), row['name'], row['price'], shadow=False)
        for b in cover_boxes[1:]:  # أي ملصق قديم ثاني: زجاج مضبب ناعم فوكه
            x0, y0, x1, y1 = [int(v) for v in (b[0] - 12, b[1] - 10, b[2] + 12, b[3] + 10)]
            reg = canvas.crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(14))
            reg = Image.blend(reg, Image.new('RGB', reg.size, (246, 248, 251)), 0.35)
            mk3 = Image.new('L', reg.size, 0); ImageDraw.Draw(mk3).rounded_rectangle((0, 0, reg.width - 1, reg.height - 1), 16, fill=255)
            canvas.paste(reg, (x0, y0), mk3.filter(ImageFilter.GaussianBlur(3)))
    else:
        tag(canvas, (fx + 24, fy + F - 24 - TAGH, fx + F - 24, fy + F - 24), row['name'], row['price'])
    d = ImageDraw.Draw(canvas); fr = font(24, 'SemiBold'); t = 'رقم ' + ard(row['n'])
    w = d.textlength(t, font=fr, direction='rtl') + 28
    bx = (fx + F - 16 - w, fy + 16, fx + F - 16, fy + 58)
    d.rounded_rectangle(bx, 21, fill=NAVY)
    d.text(((bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2), t, font=fr, fill=(255, 255, 255), anchor='mm', direction='rtl')
    return canvas


def main():
    os.makedirs('studio', exist_ok=True); os.makedirs('studio_t', exist_ok=True)
    if os.environ.get('STUDIO_MERGE'):  # دمج نتائج العمّال المتوازين
        man = json.load(open('data/studio.json')) if os.path.exists('data/studio.json') else {}
        for f in glob.glob('data/studio_shard_*.json'):
            man.update(json.load(open(f))); os.remove(f)
        json.dump(man, open('data/studio.json', 'w')); print('merged', len(man)); return
    shard, shards = int(os.environ.get('SHARD', '0')), int(os.environ.get('SHARDS', '1'))
    man = json.load(open('data/studio.json')) if os.path.exists('data/studio.json') else {}
    rows = load_rows()
    if ONLY:
        rows = [r for r in rows if r['n'] in ONLY or r['pid'] in ONLY]
    todo = []; seen = set()
    for r in rows:
        h = hashlib.md5(f"{VER}|{r['name']}|{r['price']}|{r['n']}".encode()).hexdigest()[:10]
        if r['pid'] in seen:
            continue
        seen.add(r['pid'])
        if man.get(r['pid']) != h or not os.path.exists(f"studio/{r['pid']}.jpg"):
            if os.path.exists(f"img/{r['pid']}.jpg"):
                todo.append((r, h))
    todo = todo[shard::shards]
    mine = {}; out_man = f'data/studio_shard_{shard}.json' if shards > 1 else 'data/studio.json'
    def save():
        if shards > 1:
            json.dump(mine, open(out_man, 'w'))
        else:
            man.update(mine); json.dump(man, open(out_man, 'w'))
    print('studio todo', len(todo), 'shard', shard, '/', shards); t0 = time.time(); done = 0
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
        mine[r['pid']] = h; done += 1
        print(r['n'], r.get('mode'), flush=True)
        if done % 25 == 0:
            print('done', done, int(time.time() - t0), flush=True); save()
    save()
    print('studio done', done, 'left', len(todo) - done)
    if len(todo) - done > 0:
        open('studio_left.txt', 'w').write(str(len(todo) - done))


if __name__ == '__main__':
    main()
