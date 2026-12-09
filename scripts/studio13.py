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


def make(row):
    im = Image.open(f"img/{row['pid']}.jpg").convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
    rgb = np.asarray(im); H, W = rgb.shape[:2]
    pills = sticker_mask(rgb); tb = text_boxes(im)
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
