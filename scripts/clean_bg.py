# توحيد خلفية صور القطع: يشيل الخلفية والملصقات العائمة ويحط القطعة على خلفية فاتحة موحدة
# الناتج: clean/<pid>.jpg (مربعة) و thumb/<pid>.jpg (مصغرة من النظيفة)
import glob, json, os, sys, time
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from rembg import new_session, remove

BUDGET = float(os.environ.get('CLEAN_BUDGET_SEC', '1500'))
S = 1000
T0 = time.time()
os.makedirs('clean', exist_ok=True)
os.makedirs('thumb', exist_ok=True)
skip = set(json.load(open('data/bg_skip.json'))) if os.path.exists('data/bg_skip.json') else set()
VERSION = 2
failed_path = 'data/bg_failed.json'
done_path = 'data/bg_done.json'
failed = set(json.load(open(failed_path))) if os.path.exists(failed_path) else set()
donev = json.load(open(done_path)) if os.path.exists(done_path) else {}


def canvas():
    y, x = np.mgrid[0:S, 0:S]
    r = np.sqrt((x - S / 2) ** 2 + (y - S * 0.42) ** 2) / (S * 0.75)
    c0 = np.array([250, 249, 247]); c1 = np.array([232, 230, 225])
    t = np.clip(r, 0, 1)[..., None]
    return Image.fromarray((c0 * (1 - t) + c1 * t).astype('uint8'), 'RGB')


BG = canvas()


def is_label(rgb, mask, sl, H):
    ys, xs = sl; h = ys.stop - ys.start; w = xs.stop - xs.start
    if w / max(h, 1) < 1.7 or h > 0.28 * H:
        return False
    px = rgb[ys, xs][mask[ys, xs]]
    if len(px) == 0:
        return False
    mx = px.max(1); mn = px.min(1)
    white = ((mn > 200) & ((mx - mn) < 30)).mean(); black = (mx < 60).mean()
    return white > 0.55 or black > 0.55 or (white + black) > 0.75


def clean_alpha(cut):
    arr = np.asarray(cut).astype(np.uint8); rgb = arr[..., :3].astype(int); a = arr[..., 3]
    m = ndimage.binary_closing(a > 40, iterations=3)
    lab, n = ndimage.label(m)
    if n == 0:
        return None, 0
    areas = ndimage.sum(m, lab, range(1, n + 1)); sls = ndimage.find_objects(lab); H = a.shape[0]
    cand = [i for i in range(n) if not is_label(rgb, lab == i + 1, sls[i], H)]
    if not cand:
        return None, 0
    big = max(areas[i] for i in cand); keep = np.zeros(n + 1, bool)
    for i in cand:
        ar = areas[i]; h = sls[i][0].stop - sls[i][0].start; w = sls[i][1].stop - sls[i][1].start
        if ar == big:
            keep[i + 1] = True; continue
        if ar < 0.06 * big:
            continue
        if w / max(h, 1) > 2.2 and ar < 0.5 * big:
            continue
        keep[i + 1] = True
    a2 = np.where(keep[lab], a, 0).astype(np.uint8)
    out = cut.copy(); out.putalpha(Image.fromarray(a2))
    return out, (a2 > 40).sum() / a2.size


def compose(cut, fill=0.80):
    a = cut.getchannel('A'); bb = a.getbbox()
    p = cut.crop(bb); k = min(S * fill / p.width, S * fill / p.height)
    p = p.resize((max(1, int(p.width * k)), max(1, int(p.height * k))), Image.LANCZOS)
    bg = BG.convert('RGBA'); x = (S - p.width) // 2; y = (S - p.height) // 2
    sh = Image.new('L', (S, S), 0); w = int(p.width * 0.8)
    ImageDraw.Draw(sh).ellipse(((S - w) // 2, y + p.height - 16, (S + w) // 2, y + p.height + 24), fill=70)
    sh = sh.filter(ImageFilter.GaussianBlur(20)); shadow = Image.new('RGBA', (S, S), (40, 34, 24, 0)); shadow.putalpha(sh)
    bg.alpha_composite(shadow); bg.alpha_composite(p, (x, y))
    return bg.convert('RGB')


sessions = {}
def sess(name):
    if name not in sessions:
        sessions[name] = new_session(name)
    return sessions[name]


def process(src):
    im = Image.open(src).convert('RGB')
    best = (None, 0)
    for model in ('u2net', 'isnet-general-use'):
        cut, cover = clean_alpha(remove(im, session=sess(model)).convert('RGBA'))
        if cut is not None and cover > best[1]:
            best = (cut, cover)
        if best[1] >= 0.15:
            break
    if best[0] is None or best[1] < 0.05:
        return None
    return compose(best[0])


done = 0
todo = [f for f in sorted(glob.glob('img/*.jpg'), reverse=True)
        if os.path.basename(f)[:-4] not in skip and donev.get(os.path.basename(f)[:-4], 0) < VERSION]
print('todo', len(todo))
for f in todo:
    if time.time() - T0 > BUDGET:
        break
    pid = os.path.basename(f)[:-4]
    try:
        out = process(f)
    except Exception as e:
        print('error', pid, e); out = None
    donev[pid] = VERSION
    if out is None:
        failed.add(pid)
        if os.path.exists(f'clean/{pid}.jpg'):
            os.remove(f'clean/{pid}.jpg')
        out = Image.open(f).convert('RGB')
    else:
        failed.discard(pid)
        out.save(f'clean/{pid}.jpg', 'JPEG', quality=86, optimize=True, progressive=True)
    t = out.copy(); t.thumbnail((640, 640), Image.LANCZOS)
    t.save(f'thumb/{pid}.jpg', 'JPEG', quality=82, optimize=True, progressive=True)
    done += 1
json.dump(sorted(failed), open(failed_path, 'w'))
json.dump(donev, open(done_path, 'w'))
print('processed', done, 'failed', len(failed), 'left', len(todo) - done)
