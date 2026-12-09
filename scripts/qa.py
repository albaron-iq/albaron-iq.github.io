# فحص جودة صور المتجر (studio/) مقارنة بالصور الأصلية (img/)
# يطلع data/qa.json بالصور اللي بيها خلل، وتنعرض بصفحة qa.html
# الفحوصات:
#   cut      : انشال جزء من القطعة ويه الخلفية (تشويه)
#   old      : سعر قديم بعده ظاهر برا الملصق الجديد
#   small    : الملصق الجديد صغير ما ينقرا
#   notag    : ما لگينا الملصق الجديد بالصورة
import json, os, re, subprocess, sys, tempfile
from multiprocessing import Pool
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

S = 900; F = S - 72; FX = 36
YEL = np.array([255, 196, 0])
AR = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')


def tag_box(out):
    """مكان الملصق الجديد: صندوق سعر أصفر بيه كتابة كحلية، وحواليه إطار أصفر رفيع"""
    o = out.astype(int)
    yel = np.abs(o - YEL).sum(2) < 140
    navy = np.abs(o - np.array([14, 47, 99])).sum(2) < 120
    yel[:FX + 64, FX + F - 200:] = False
    lab, n = ndimage.label(yel)
    if not n:
        return None
    pills, lines = [], []
    for i, (ys, xs) in enumerate(ndimage.find_objects(lab)):
        h, w = ys.stop - ys.start, xs.stop - xs.start
        b = (xs.start, ys.start, xs.stop, ys.stop)
        fill = (lab[ys, xs] == i + 1).mean()
        if h >= 6 and w >= 10 and fill > 0.55 and navy[ys, xs].mean() > 0.02:
            pills.append(b)
        elif fill < 0.4 or min(h, w) <= 6:
            if max(h, w) >= 15:
                lines.append(b)
    if not pills:
        return None
    p = max(pills, key=lambda b: (b[2] - b[0]) * (b[3] - b[1]))
    ph = p[3] - p[1]
    box = list(p)
    for l in lines:  # خطوط الإطار القريبة من صندوق السعر
        if l[1] > p[3] + 2.5 * ph or l[3] < p[1] - 2.5 * ph:
            continue
        if l[2] < p[0] - 12 * ph or l[0] > p[2] + 12 * ph:
            continue
        box = [min(box[0], l[0]), min(box[1], l[1]), max(box[2], l[2]), max(box[3], l[3])]
    return tuple(box)


def geom(W, H):
    k = min(F / W, F / H); w2, h2 = int(W * k), int(H * k)
    return k, w2, h2, FX + (F - w2) // 2, FX + (F - h2) // 2


def check(pid):
    flags = []
    try:
        src = Image.open(f'img/{pid}.jpg').convert('RGB'); src.thumbnail((1100, 1100), Image.LANCZOS)
        out = np.asarray(Image.open(f'studio/{pid}.jpg').convert('RGB'))
    except Exception as e:
        return pid, ['missing']
    W, H = src.size
    k, w2, h2, ox, oy = geom(W, H)
    ref = np.asarray(src.resize((w2, h2), Image.LANCZOS)).astype(int)
    reg = out[oy:oy + h2, ox:ox + w2].astype(int)
    tb = tag_box(out)
    ign = np.zeros((h2, w2), bool)
    if tb is None:
        flags.append('notag')
    else:
        x0, y0, x1, y1 = tb
        if y1 - y0 < 30 or x1 - x0 < 70:
            flags.append('small')
        ign[max(0, y0 - oy - 10):max(0, y1 - oy + 10), max(0, x0 - ox - 10):max(0, x1 - ox + 10)] = True
    ign[:max(0, FX + 64 - oy), max(0, FX + F - 200 - ox):] = True  # شارة الرقم
    # ١) تشويه: بكسلات انشالت (مو مثل الأصل) ولونها مو لون الخلفية الأصلية
    kept = np.abs(reg - ref).sum(2) < 40
    removed = ~kept & ~ign
    if removed.mean() > 0.02 and kept.mean() < 0.97:
        lab = cv2.cvtColor(ref.astype(np.uint8), cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
        bw = max(4, int(0.03 * min(w2, h2)))
        border = np.zeros((h2, w2), bool); border[:bw] = border[-bw:] = True; border[:, :bw] = True; border[:, -bw:] = True
        border &= removed
        if border.sum() > 100:
            bp = lab[border.ravel()]
            if len(bp) > 4000:
                bp = bp[np.random.default_rng(0).choice(len(bp), 4000, replace=False)]
            _, _, cen = cv2.kmeans(bp, 4, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0), 2, cv2.KMEANS_PP_CENTERS)
            wgt = np.array([0.35, 1, 1], np.float32)
            idx = np.nonzero(removed.ravel())[0]
            dd = np.min(np.stack([np.sqrt((((lab[idx] - c) * wgt) ** 2).sum(1)) for c in cen]), 0)
            odd = np.zeros(h2 * w2, bool); odd[idx[dd > 22]] = True
            odd = ndimage.binary_opening(odd.reshape(h2, w2), np.ones((3, 3)), iterations=4)  # الكتابة القديمة الرفيعة ما تنحسب
            l3, n3 = ndimage.label(odd)
            if n3 and ndimage.sum(np.ones_like(l3), l3, range(1, n3 + 1)).max() > 0.002 * w2 * h2:
                flags.append('cut')
    # ٢) سعر قديم ظاهر برا الملصق الجديد
    o = out.copy()
    if tb is not None:
        x0, y0, x1, y1 = tb
        o[max(0, y0 - 12):y1 + 12, max(0, x0 - 12):x1 + 12] = 255
    o[:FX + 64, FX + F - 200:] = 255
    with tempfile.NamedTemporaryFile(suffix='.png') as tf:
        Image.fromarray(o).save(tf.name)
        try:
            txt = subprocess.run(['tesseract', tf.name, '-', '-l', 'ara+eng', '--psm', '11'], capture_output=True, text=True, timeout=60).stdout
        except Exception:
            txt = ''
    t = txt.translate(AR)
    nums = [int(v) for v in re.findall(r'(?<![A-Za-z0-9.-])\d{3,6}(?![A-Za-z0-9.-])', t)]
    if re.search(r'دينار|السعر|د\.ع', t) or any(250 <= v <= 500000 and v % 250 == 0 for v in nums):
        flags.append('old')
    return pid, flags


def main():
    man = json.load(open('data/studio.json'))
    items = {str(i['pid']): str(i['n']) for i in json.load(open('data/items.json'))}
    dups = json.load(open('data/dups.json')) if os.path.exists('data/dups.json') else {}
    for n, ps in dups.items():
        for p in ps:
            items[str(p)] = str(n)
    pids = [p for p in man if os.path.exists(f'studio/{p}.jpg')]
    only = [x for x in os.environ.get('QA_ONLY', '').split(',') if x]
    if only:
        pids = [p for p in pids if p in only or items.get(p) in only]
    with Pool(int(os.environ.get('QA_PROCS', os.cpu_count() or 2))) as pool:
        res = pool.map(check, pids, chunksize=4)
    bad = {p: {'n': items.get(p, ''), 'flags': f} for p, f in res if f}
    json.dump({'checked': len(pids), 'version': man and list(man.values())[0], 'bad': bad}, open('data/qa.json', 'w'), ensure_ascii=False)
    cnt = {}
    for v in bad.values():
        for f in v['flags']:
            cnt[f] = cnt.get(f, 0) + 1
    print('checked', len(pids), 'bad', len(bad), cnt)


if __name__ == '__main__':
    main()
