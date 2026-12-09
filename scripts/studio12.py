# صور المتجر - نسخة ١٢: الصورة الأصلية كاملة بدون قص خلفية (حتى ما تتشوه القطعة).
# الملصق القديم ينشال بالقص من طرف الصورة، أو بالترميم إذا جان بنصها، والملصق الجديد تحت الصورة.
# يستخدم نفس دوال scripts/studio.py (البيانات، كشف الملصقات، الملصق الجديد) ويبدل بس طريقة تركيب الصورة.
import inspect, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
import studio as S0
S0.VER = 12
# أسعار مثل ٦٥٠ أو ١٧٥٠ هم تنحسب سعر
_src = inspect.getsource(S0.text_boxes).replace('pn = any(v >= 250 and v % 250 == 0 for v in num)', 'pn = any(250 <= v <= 900000 and v % 50 == 0 for v in num)')
exec(_src, S0.__dict__)
from studio import sticker_mask, merge_boxes, tag, backdrop, font, ard, NAVY
text_boxes = S0.text_boxes

S = 900; F = S - 72; TAGH = 150; fx = fy = 36

def plan_crop(W, H, boxes):
    """قص من الأطراف حتى تطلع الملصقات برا الصورة، بشرط يبقى أغلب الصورة"""
    best = None
    def rec(i, c):
        nonlocal best
        x0, y0, x1, y1 = c
        if (x1 - x0) * (y1 - y0) < 0.5 * W * H or (x1 - x0) < 0.6 * W or (y1 - y0) < 0.6 * H:
            return
        if i == len(boxes):
            a = (x1 - x0) * (y1 - y0)
            if best is None or a > best[0]: best = (a, c)
            return
        b = boxes[i]
        if b[2] <= x0 or b[0] >= x1 or b[3] <= y0 or b[1] >= y1:
            rec(i + 1, c); return
        p = 4
        rec(i + 1, (x0, max(y0, b[3] + p), x1, y1))
        rec(i + 1, (x0, y0, x1, min(y1, b[1] - p)))
        rec(i + 1, (max(x0, b[2] + p), y0, x1, y1))
        rec(i + 1, (x0, y0, min(x1, b[0] - p), y1))
    rec(0, (0, 0, W, H))
    return best[1] if best else None

def make(row):
    im = Image.open(f"img/{row['pid']}.jpg").convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
    rgb = np.asarray(im); H, W = rgb.shape[:2]
    pills = sticker_mask(rgb); tb = text_boxes(im)
    sure = [b for b, pr in pills if pr] + [b for b, pr in tb if pr]
    soft = [b for b, pr in pills if not pr] + [b for b, pr in tb if not pr and b[3] < 0.35 * H]
    sure = merge_boxes(sure, int(0.02 * H))
    sure = [b for b in sure if (b[2]-b[0])*(b[3]-b[1]) < 0.45*W*H]
    # الملصقات الفاتحة نشيلها بالقص بس إذا قريبة من الطرف
    edge = lambda b: b[1] < 0.2*H or b[3] > 0.8*H
    soft = [b for b in soft if edge(b)]
    allb = merge_boxes(sure + soft, int(0.02 * H))
    cost = lambda b: min(b[3] / H, (H - b[1]) / H, b[2] / W, (W - b[0]) / W)
    sset = set(sure)
    soft = [b for b in soft if not any(b[0] >= s_[0] - 9 and b[1] >= s_[1] - 9 and b[2] <= s_[2] + 9 and b[3] <= s_[3] + 9 for s_ in sure)]
    sub = sorted([b for b in sure + soft if cost(b) <= 0.3], key=lambda b: (b not in sset, cost(b)))
    c = None
    while sub:
        c = plan_crop(W, H, sub)
        if c and (c[2]-c[0])*(c[3]-c[1]) >= 0.7*W*H: break
        c = None; sub = sub[:-1]
    c = c or (0, 0, W, H)
    x0, y0, x1, y1 = c
    rest = [b for b in sure if not (b[2] <= x0 or b[0] >= x1 or b[3] <= y0 or b[1] >= y1)]
    if rest:  # ملصق بنص الصورة: نمسحه بالترميم
        mask = np.zeros((H, W), np.uint8)
        for b in rest:
            d = 6; mask[max(0,b[1]-d):b[3]+d, max(0,b[0]-d):b[2]+d] = 255
        fixed = cv2.inpaint(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), mask, 9, cv2.INPAINT_TELEA)
        fixed = Image.fromarray(cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB))
        bl = fixed.filter(ImageFilter.GaussianBlur(6))
        fixed.paste(bl, mask=Image.fromarray(mask).filter(ImageFilter.GaussianBlur(4)))
        im = fixed
    ph = im.crop(c)
    row['mode'] = f"crop={tuple(int(v) for v in c)!r} full={W}x{H} sure={len(sure)} soft={len(soft)} inpaint={len(rest)}"
    canvas = Image.new('RGB', (S, S), (243, 245, 248))
    frame = backdrop(F, F)
    aw, ah = F - 48, F - TAGH - 72
    k = min(aw / ph.width, ah / ph.height)
    ph = ph.resize((int(ph.width * k), int(ph.height * k)), Image.LANCZOS)
    px = (F - ph.width) // 2; py = 24 + (ah - ph.height) // 2
    sh = Image.new('L', (F, F), 0); ImageDraw.Draw(sh).rounded_rectangle((px, py + 8, px + ph.width, py + ph.height + 8), 26, fill=60)
    frame.paste((40, 50, 80), mask=sh.filter(ImageFilter.GaussianBlur(14)))
    mk = Image.new('L', ph.size, 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, ph.width - 1, ph.height - 1), 26, fill=255)
    frame.paste(ph, (px, py), mk)
    shf = Image.new('L', (S, S), 0); ImageDraw.Draw(shf).rounded_rectangle((fx, fy + 6, fx + F, fy + F + 6), 30, fill=45)
    canvas.paste((30, 40, 70), mask=shf.filter(ImageFilter.GaussianBlur(12)))
    mk2 = Image.new('L', (F, F), 0); ImageDraw.Draw(mk2).rounded_rectangle((0, 0, F - 1, F - 1), 30, fill=255)
    canvas.paste(frame, (fx, fy), mk2)
    tag(canvas, (fx + 24, fy + F - 24 - TAGH + 12, fx + F - 24, fy + F - 24), row['name'], row['price'])
    d = ImageDraw.Draw(canvas); fr = font(24, 'SemiBold'); t = 'رقم ' + ard(row['n'])
    w = d.textlength(t, font=fr, direction='rtl') + 28
    bx = (fx + F - 16 - w, fy + 16, fx + F - 16, fy + 58)
    d.rounded_rectangle(bx, 21, fill=NAVY)
    d.text(((bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2), t, font=fr, fill=(255, 255, 255), anchor='mm', direction='rtl')
    return canvas


S0.make = make

if __name__ == '__main__':
    S0.main()
