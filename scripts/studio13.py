# صور المتجر - نسخة ١٣: خلفية موحدة لكل الصور بدون أي تشويه للقطعة، والملصق الجديد فوق القديم بنفس حجمه ومكانه.
# إذا شيل الخلفية مو مضمون (ممكن يگص من القطعة) تبقى الخلفية الأصلية للصورة.
import inspect, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
import studio as S0
S0.VER = 13
_src = inspect.getsource(S0.text_boxes).replace('pn = any(v >= 250 and v % 250 == 0 for v in num)', 'pn = any(250 <= v <= 900000 and v % 50 == 0 for v in num)')
exec(_src, S0.__dict__)
from studio import sticker_mask, merge_boxes, tag, backdrop, font, ard, NAVY, seg
text_boxes = S0.text_boxes

S = 900; F = S - 72; fx = fy = 36; TAGH = 150


def cluster(seed, extra, H):
    """الملصق القديم كامل: نضم له أي كتابة أو ملصق ملاصق إله (اسم فوك السعر مثلاً)"""
    bs = merge_boxes(seed, int(0.03 * H))
    g = int(0.05 * H); changed = True
    while changed:
        changed = False
        for e in extra:
            for i, b in enumerate(bs):
                if e[0] >= b[0] and e[1] >= b[1] and e[2] <= b[2] and e[3] <= b[3]:
                    break
                if e[0] - g < b[2] and b[0] - g < e[2] and e[1] - g < b[3] and b[1] - g < e[3] and (e[2] - e[0]) * (e[3] - e[1]) < 2 * (b[2] - b[0]) * (b[3] - b[1]):
                    bs[i] = (min(b[0], e[0]), min(b[1], e[1]), max(b[2], e[2]), max(b[3], e[3])); changed = True; break
            if changed:
                break
        bs = merge_boxes(bs, int(0.02 * H))
    return bs


def safe_cut(rgb, a, stick):
    """يرجع (alpha, سبب). alpha=None يعني القص مو مضمون، فنخلي الخلفية الأصلية حتى ما تتشوه القطعة"""
    H, W = a.shape
    m = a > 128
    cover = m.mean()
    if not 0.04 < cover < 0.9:
        return None, f'cover={cover:.2f}'
    # الملصقات القديمة ما تدخل بالحساب لأن راح ينغطّون
    ign = np.zeros_like(m)
    for b in stick:
        ign[max(0, b[1] - 8):b[3] + 8, max(0, b[0] - 8):b[2] + 8] = True
    # ١) القطعة لازم تكون كتلة وحدة تقريباً (مو مقطعة)
    lab, n = ndimage.label(m & ~ign)
    if n == 0:
        return None, 'empty'
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    main = sizes.max()
    frag = sizes[sizes < 0.02 * main].sum() / max(1, sizes.sum())
    if frag > 0.04:
        return None, f'frag={frag:.2f}'
    # ٢) الخلفية اللي انشالت حوالين القطعة لازم تكون هادئة (مو بيها حواف وتفاصيل = جزء من القطعة انقص)
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    ed = cv2.Canny(cv2.GaussianBlur(g, (3, 3), 0), 60, 160) > 0
    r = max(6, int(0.02 * max(H, W)))
    k = np.ones((3, 3), bool)
    ring = ndimage.binary_dilation(m, k, iterations=r) & ~ndimage.binary_dilation(m, k, iterations=3) & ~ign
    if ring.sum() > 50:
        busy = ed[ring].mean()
        if busy > 0.06:
            return None, f'ring={busy:.3f}'
    # ٣) الخلفية كلها ما بيها أجسام واضحة انشالت
    bgm = ~ndimage.binary_dilation(m, k, iterations=3) & ~ign
    if bgm.sum() > 50:
        lab2, n2 = ndimage.label(ndimage.binary_closing(ed & bgm, k, iterations=4))
        if n2:
            s2 = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
            if s2.max() > 0.004 * H * W:
                return None, f'bgobj={s2.max() / (H * W):.3f}'
    # ٤) اللي انشال لازم يشبه لون الخلفية: إذا انشال شي لونه يختلف عن الخلفية (جزء من القطعة) نرفض القص
    lab_ = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    bw_ = max(4, int(0.03 * min(H, W)))
    border = np.zeros_like(m); border[:bw_] = border[-bw_:] = True; border[:, :bw_] = True; border[:, -bw_:] = True
    border &= ~ndimage.binary_dilation(m, k, iterations=3) & ~ign
    if border.sum() > 100:
        bp = lab_[border.ravel()]
        if len(bp) > 4000:
            bp = bp[np.random.default_rng(0).choice(len(bp), 4000, replace=False)]
        _, _, cen = cv2.kmeans(bp, 4, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0), 2, cv2.KMEANS_PP_CENTERS)
        wgt = np.array([0.35, 1, 1], np.float32)
        removed = (~ndimage.binary_dilation(m, k, iterations=3) & ~ign).ravel()
        idx = np.nonzero(removed)[0]
        if len(idx):
            d = np.min(np.stack([np.sqrt((((lab_[idx] - c) * wgt) ** 2).sum(1)) for c in cen]), 0)
            odd = np.zeros(H * W, bool); odd[idx[d > 22]] = True; odd = odd.reshape(H, W)
            odd = ndimage.binary_opening(odd, k, iterations=2)
            lab3, n3 = ndimage.label(odd)
            if n3:
                s3 = ndimage.sum(np.ones_like(lab3), lab3, range(1, n3 + 1))
                if s3.max() > 0.002 * H * W:
                    return None, f'lost={s3.max() / (H * W):.3f}'
    # ثقوب داخل القطعة (بلاستك شفاف، علبة) تنملي حتى ما يبين منها شي
    filled = ndimage.binary_fill_holes(m)
    al = np.maximum(a, (filled * 255).astype(np.uint8))
    return al, 'ok'


def is_poster(rgb):
    """بوستر البارون: خلفية مارونية مصممة بيها الاسم والسعر بخط كبير"""
    im = np.asarray(Image.fromarray(rgb).resize((120, 120))).astype(int)
    b = np.concatenate([im[:8].reshape(-1, 3), im[-8:].reshape(-1, 3), im[:, :8].reshape(-1, 3), im[:, -8:].reshape(-1, 3)])
    r, g, bb = b[:, 0], b[:, 1], b[:, 2]
    return ((r > 70) & (r < 200) & (g < 70) & (bb < 80) & (r > 1.8 * g)).mean() > 0.5


def price_text_left(img):
    """هل بعده سعر مكتوب؟ (كلمة السعر/دينار/د ع، أو رقم سعر بسطر عربي بدون رموز قطعة لاتينية)"""
    import re, subprocess, tempfile
    with tempfile.NamedTemporaryFile(suffix='.png') as tf:
        img.save(tf.name)
        try:
            t = subprocess.run(['tesseract', tf.name, '-', '-l', 'ara+eng', '--psm', '6'], capture_output=True, text=True, timeout=90).stdout
            t11 = subprocess.run(['tesseract', tf.name, '-', '-l', 'ara+eng', '--psm', '11'], capture_output=True, text=True, timeout=90).stdout
        except Exception:
            return False
    if re.search(r'السعر|دينار|(?<![\w])د\s?\.?\s?ع(?![\w])', t11):
        return True
    t = t.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))
    for line in t.splitlines():
        if re.search(r'السعر|دينار|(?<![\w])د\s?\.?\s?ع(?![\w])', line):
            return True
        if re.search(r'[A-Za-z]', line):
            continue  # رقم قطعة (25500 2B000) مو سعر
        for v in re.findall(r'(?<![\d.,])\d{3,6}(?![\d.,])', line):
            if 250 <= int(v) <= 900000 and int(v) % 250 == 0 and re.search(r'[؀-ۿ]', line):
                return True
    return False


def poster_cut(im, rgb, a, tb):
    """نشيل الخلفية المارونية ويه كل الكتابة اللي عليها؛ القطعة لازم تبقى كاملة وإلا نرجع None"""
    H, W = a.shape
    m = a > 128
    k = np.ones((3, 3), bool)
    r, g, b = rgb[..., 0].astype(int), rgb[..., 1].astype(int), rgb[..., 2].astype(int)
    # الكتابة: كلمات OCR (عربي/أرقام) + الخط المزخرف (أسود أو أبيض) الملاصق إلها
    txt = np.zeros_like(m)
    for bx, _ in tb:
        x0, y0, x1, y1 = bx; ph = int(0.6 * (y1 - y0)) + 6
        txt[max(0, y0 - ph):y1 + ph, max(0, x0 - ph):x1 + ph] = True
    dt = ndimage.distance_transform_edt(m)
    lab, n = ndimage.label(m)
    if n == 0:
        return None, 'empty'
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    big = int(np.argmax(sizes)) + 1
    thick = max(8, 0.018 * min(H, W))
    sat = rgb.max(2).astype(int) - rgb.min(2).astype(int)
    keep = np.zeros(n + 1, bool); keep[big] = True
    texty = np.zeros_like(m)  # مكونات انشالت لأنها كتابة البوستر (ما تدخل بفحص الأمان)
    sl = ndimage.find_objects(lab)
    for i in range(n):
        if i + 1 == big:
            continue
        comp = lab[sl[i]] == i + 1
        area = comp.sum()
        if area < 0.0008 * H * W:
            continue  # نقط صغيرة
        ys, xs = sl[i]
        ontxt = txt[sl[i]][comp].mean()
        cdt = dt[sl[i]][comp].max()
        band = ys.stop < 0.34 * H or ys.start > 0.72 * H  # مكان العنوان أو السعر بالبوستر
        gray = sat[sl[i]][comp].mean() < 45  # الخط المزخرف أسود أو أبيض
        fill = comp.mean()  # الكتابة خطوط متفرقة؛ القطعة كتلة مليانة
        strokes = gray and cdt < 2.2 * thick and area < 0.25 * sizes[big - 1] and (fill < 0.5 or area < 0.04 * sizes[big - 1])
        tiny = gray and area < 0.004 * H * W and cdt < 2.2 * thick  # حرف منفرد بقى من الخط المزخرف
        hh, ww = ys.stop - ys.start, xs.stop - xs.start
        line = gray and ((hh < 0.03 * H and ww > 0.2 * W) or (ww < 0.03 * W and hh > 0.2 * H))  # خط إطار/تزيين
        if (strokes and (ontxt > 0.4 or band)) or tiny or line:
            texty[sl[i]] |= comp
            continue
        keep[i + 1] = True
    pm = keep[lab]
    if pm.mean() < 0.03:
        return None, 'small'
    # الأجزاء اللي فاتت أداة القص (لونها مو ماروني وملاصقة للقطعة) نرجعها للقطعة
    redish0 = ((r > 1.25 * g) & (r > 1.2 * b) & (r > 50)) | ((np.maximum(np.maximum(r, g), b) < 90) & (r >= g + 6) & (r >= b))
    cand = ~redish0 & ~ndimage.binary_dilation(txt | texty, k, iterations=6)
    cand = ndimage.binary_opening(cand, k, iterations=1)
    l4, n4 = ndimage.label(cand)
    if n4:
        touch = np.unique(l4[ndimage.binary_dilation(pm, k, iterations=3) & (l4 > 0)])
        sl4 = ndimage.find_objects(l4)
        strip = [i for i in range(1, n4 + 1) if (sl4[i - 1][0].stop - sl4[i - 1][0].start < 0.03 * H and sl4[i - 1][1].stop - sl4[i - 1][1].start > 0.2 * W) or (sl4[i - 1][1].stop - sl4[i - 1][1].start < 0.03 * W and sl4[i - 1][0].stop - sl4[i - 1][0].start > 0.2 * H)]
        touch = np.setdiff1d(touch, strip)  # خط طويل رفيع (ظل أو إطار) مو جزء من القطعة
        pm = pm | np.isin(l4, touch)
        a = np.maximum(a, (pm * 255).astype(np.uint8))
    # فحص الأمان: كل شي انشال (برا الكتابة) لازم يكون لون الخلفية المارونية أو شعارها الفاتح
    gone = ~ndimage.binary_dilation(pm, k, iterations=3) & ~ndimage.binary_dilation(txt | texty, k, iterations=4)
    # الشعار المائي فاتح شوية من الماروني: نعتبر أي لون أحمر غامق خلفية
    # الظل على الماروني غامق بس لونه مايل للأحمر؛ البلاستك الأسود محايد (ما ينحسب خلفية)
    redish = ((r > 1.25 * g) & (r > 1.2 * b) & (r > 50)) | ((np.maximum(np.maximum(r, g), b) < 90) & (r >= g + 6) & (r >= b))
    odd = gone & ~redish
    odd = ndimage.binary_opening(odd, k, iterations=3)
    l3, n3 = ndimage.label(odd)
    if n3:
        s3 = ndimage.sum(np.ones_like(l3), l3, range(1, n3 + 1))
        if s3.max() > 0.002 * H * W:
            return None, f'lost={s3.max() / (H * W):.3f}'
    # إطار أسود على حافة الصورة (شريط كامل العرض) مو جزء من القطعة
    dk = rgb.max(2) < 60
    for rows in (range(H), range(H - 1, -1, -1)):
        for y in rows:
            if dk[y].mean() < 0.8:
                break
            pm[y] = False
    for cols in (range(W), range(W - 1, -1, -1)):
        for x in cols:
            if dk[:, x].mean() < 0.8:
                break
            pm[:, x] = False
    al = np.where(pm, np.maximum(a, (ndimage.binary_fill_holes(pm) * 255).astype(np.uint8)), 0).astype(np.uint8)
    # تأكيد أخير: نقرا القطعة بعد القص؛ إذا بعده بيها سعر مكتوب (الكتابة لازگة بالقطعة) نرجع للطريقة العادية
    chk = Image.new('RGB', im.size, (255, 255, 255)); chk.paste(im, (0, 0), Image.fromarray(al))
    if price_text_left(chk):
        return None, 'price-left'
    return al, 'ok'


def make_poster(row, im, al):
    """القطعة بس، بنص الصورة على الخلفية الموحدة، والملصق الموحد بالأسفل"""
    cut = im.convert('RGBA'); cut.putalpha(Image.fromarray(al))
    bb = Image.fromarray(al).point(lambda v: 255 if v > 128 else 0).getbbox()
    p = cut.crop(bb)
    areaw, areah = F - 110, F - TAGH - 110
    k = min(areaw / p.width, areah / p.height, 1.6)
    p = p.resize((max(1, int(p.width * k)), max(1, int(p.height * k))), Image.LANCZOS)
    frame = backdrop(F, F)
    px = (F - p.width) // 2; py = 55 + (areah - p.height) // 2
    sh = Image.new('L', (F, F), 0); sh.paste(p.getchannel('A').point(lambda v: 70 if v > 128 else 0), (px + 6, py + 12))
    frame.paste((40, 50, 80), mask=sh.filter(ImageFilter.GaussianBlur(14)))
    frame.paste(p, (px, py), p)
    canvas = Image.new('RGB', (S, S), (243, 245, 248))
    shf = Image.new('L', (S, S), 0); ImageDraw.Draw(shf).rounded_rectangle((fx, fy + 6, fx + F, fy + F + 6), 30, fill=45)
    canvas.paste((30, 40, 70), mask=shf.filter(ImageFilter.GaussianBlur(12)))
    mk2 = Image.new('L', (F, F), 0); ImageDraw.Draw(mk2).rounded_rectangle((0, 0, F - 1, F - 1), 30, fill=255)
    canvas.paste(frame, (fx, fy), mk2)
    tag(canvas, (fx + 24, fy + F - 24 - TAGH, fx + F - 24, fy + F - 24), row['name'], row['price'])
    d = ImageDraw.Draw(canvas); fr = font(24, 'SemiBold'); t = 'رقم ' + ard(row['n'])
    w = d.textlength(t, font=fr, direction='rtl') + 28
    bx = (fx + F - 16 - w, fy + 16, fx + F - 16, fy + 58)
    d.rounded_rectangle(bx, 21, fill=NAVY)
    d.text(((bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2), t, font=fr, fill=(255, 255, 255), anchor='mm', direction='rtl')
    return canvas


def make(row):
    im = Image.open(f"img/{row['pid']}.jpg").convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
    rgb = np.asarray(im); H, W = rgb.shape[:2]
    pills = sticker_mask(rgb); tb = text_boxes(im)
    if is_poster(rgb):
        a0 = np.asarray(Image.fromarray(seg(im)).resize((W, H)))
        alp, whyp = poster_cut(im, rgb, a0, tb)
        if alp is not None:
            row['mode'] = 'poster (ok)'
            return make_poster(row, im, alp)
        row['poster_fail'] = whyp
    # ملصق المحل الغامق أسود/رمادي؛ الصندوق الغامق الملوّن (علبة زرگة مثلاً) مو ملصق
    def neutral(b):
        reg = rgb[b[1]:b[3], b[0]:b[2]].astype(int); mx = reg.max(2); mn = reg.min(2); dk = mx < 90
        return dk.sum() == 0 or (mx - mn)[dk].mean() < 28
    pills = [(b, pr) for b, pr in pills if not pr or neutral(b)]
    sure = [b for b, pr in pills if pr] + [b for b, pr in tb if pr]
    # الملصقات الفاتحة بأعلى أو أسفل الصورة هم ملصقات
    sure += [b for b, pr in pills if not pr and (b[3] < 0.32 * H or b[1] > 0.8 * H)]
    sure = cluster(sure, [b for b, _ in pills] + [b for b, _ in tb], H)
    sure = [b for b in sure if (b[2] - b[0]) * (b[3] - b[1]) < 0.5 * W * H]
    if len(sure) > 1:  # ملصق المحل واحد بكل صورة: ناخذ الأشبه بملصق، والباقي كتابة على العلبة نفسها
        inside = lambda e, b: e[0] >= b[0] - 4 and e[1] >= b[1] - 4 and e[2] <= b[2] + 4 and e[3] <= b[3] + 4
        def score(b):
            dark = any(pr and inside(e, b) for e, pr in pills)
            pill = any(inside(e, b) for e, _ in pills)
            word = any(pr and inside(e, b) for e, pr in tb)
            edge_ = b[3] < 0.35 * H or b[1] > 0.8 * H
            return (3 * dark + 2 * pill + word + edge_, (b[2] - b[0]) * (b[3] - b[1]))
        sure = [max(sure, key=score)]
    # إذا الملصق القديم إله شكل صندوق واضح، ناخذ حدود الصندوق نفسه بالضبط (مو الكتابة حواليه)
    def snap(b):
        ov = [e for e, _ in pills if max(0, min(b[2], e[2]) - max(b[0], e[0])) * max(0, min(b[3], e[3]) - max(b[1], e[1])) > 0.5 * (e[2] - e[0]) * (e[3] - e[1])]
        if ov:
            return (min(e[0] for e in ov), min(e[1] for e in ov), max(e[2] for e in ov), max(e[3] for e in ov))
        return b
    sure = [snap(b) for b in sure]
    a = np.asarray(Image.fromarray(seg(im)).resize((W, H)))
    pillin = lambda b: any(e[0] >= b[0] - 4 and e[1] >= b[1] - 4 and e[2] <= b[2] + 4 and e[3] <= b[3] + 4 for e, _ in pills)
    # كتابة بنص القطعة (مو ملصق) = مطبوعة على العلبة، ما نغطيها
    sure = [b for b in sure if pillin(b) or (a[b[1]:b[3], b[0]:b[2]] > 128).mean() < 0.6]
    al, why = safe_cut(rgb, a, sure)
    # نفس هندسة الصورة الأصلية بالضبط (لا قص ولا تمديد)، حتى الملصق الجديد ينطبق على مكان القديم
    k = min(F / W, F / H)
    w2, h2 = int(W * k), int(H * k); ox, oy = (F - w2) // 2, (F - h2) // 2
    frame = backdrop(F, F)
    ph = im.resize((w2, h2), Image.LANCZOS)
    if al is not None:
        A = Image.fromarray(al).resize((w2, h2), Image.LANCZOS)
        # ظل ناعم تحت القطعة
        sh = Image.new('L', (F, F), 0); sh.paste(A.point(lambda v: 70 if v > 128 else 0), (ox + 6, oy + 12))
        frame.paste((40, 50, 80), mask=sh.filter(ImageFilter.GaussianBlur(14)))
        frame.paste(ph, (ox, oy), A)
        mode = 'cut'
    else:
        mk = Image.new('L', (w2, h2), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, w2 - 1, h2 - 1), 22, fill=255)
        sh = Image.new('L', (F, F), 0); ImageDraw.Draw(sh).rounded_rectangle((ox, oy + 8, ox + w2, oy + h2 + 8), 22, fill=55)
        frame.paste((40, 50, 80), mask=sh.filter(ImageFilter.GaussianBlur(14)))
        frame.paste(ph, (ox, oy), mk)
        mode = 'keep'
    canvas = Image.new('RGB', (S, S), (243, 245, 248))
    shf = Image.new('L', (S, S), 0); ImageDraw.Draw(shf).rounded_rectangle((fx, fy + 6, fx + F, fy + F + 6), 30, fill=45)
    canvas.paste((30, 40, 70), mask=shf.filter(ImageFilter.GaussianBlur(12)))
    mk2 = Image.new('L', (F, F), 0); ImageDraw.Draw(mk2).rounded_rectangle((0, 0, F - 1, F - 1), 30, fill=255)
    canvas.paste(frame, (fx, fy), mk2)
    mp = lambda b: (fx + ox + b[0] * k, fy + oy + b[1] * k, fx + ox + b[2] * k, fy + oy + b[3] * k)
    boxes = sorted([mp(b) for b in sure], key=lambda b: -(b[2] - b[0]) * (b[3] - b[1]))
    if boxes:
        for b in boxes:  # كل ملصق قديم ينغطى بملصق جديد بنفس حجمه ومكانه بالضبط
            tag(canvas, tuple(int(round(v)) for v in b), row['name'], row['price'], shadow=False)
    else:  # ماكو ملصق قديم: الملصق الموحد بأسفل الصورة
        tag(canvas, (fx + 24, fy + F - 24 - TAGH, fx + F - 24, fy + F - 24), row['name'], row['price'])
    row['mode'] = f'{mode} ({why}) stickers={len(boxes)}'
    d = ImageDraw.Draw(canvas); fr = font(24, 'SemiBold'); t = 'رقم ' + ard(row['n'])
    w = d.textlength(t, font=fr, direction='rtl') + 28
    bx = (fx + F - 16 - w, fy + 16, fx + F - 16, fy + 58)
    d.rounded_rectangle(bx, 21, fill=NAVY)
    d.text(((bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2), t, font=fr, fill=(255, 255, 255), anchor='mm', direction='rtl')
    return canvas


S0.make = make

if __name__ == '__main__':
    S0.main()
