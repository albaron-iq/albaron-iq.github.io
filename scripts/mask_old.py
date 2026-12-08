# يغطّي السعر المكتوب على صور القطع اللي سعرها قديم (منشورها أقدم من شهرين).
# الصورة الأصلية تبقى بـ img/ ، والمغطّاة تنحفظ بـ nop/ (كبيرة) و nopt/ (مصغرة).
# الموقع يعرض المغطّاة بس للقطع القديمة اللي ما متأكَّد سعرها بالجدول.
import json, os, re, glob, sys, time, datetime
os.environ['OMP_THREAD_LIMIT'] = '1'  # tesseract: خيط واحد لكل عملية حتى ما يتزاحمون
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import maskprice as M

ASOF = datetime.datetime(2026, 12, 5, 5, 48, tzinfo=datetime.timezone.utc).timestamp()
AID, APD, OLD_DAYS = 122186213, 130, 60
LIMIT = int(os.environ.get('MASK_LIMIT', '1200'))  # أقصى عدد صور بكل تشغيلة


def age(pid):
    return (time.time() - ASOF) / 86400 + (AID - int(str(pid)[:9])) / APD


def job(j):
    pid, prices = j
    try:
        hits = M.mask(f'img/{pid}.jpg', f'nop/{pid}.jpg', prices)
        if hits:
            im = Image.open(f'nop/{pid}.jpg').convert('RGB'); im.thumbnail((640, 640), Image.LANCZOS)
            im.save(f'nopt/{pid}.jpg', 'JPEG', quality=82, optimize=True, progressive=True)
        return pid, bool(hits)
    except Exception as e:
        print('ERR', pid, e)
        return pid, None


def main():
    os.makedirs('nop', exist_ok=True); os.makedirs('nopt', exist_ok=True)
    items = {str(i['n']): str(i['pid']) for i in json.load(open('data/items.json'))}
    edits = json.load(open('data/edits.json')) if os.path.exists('data/edits.json') else {}
    dups = json.load(open('data/dups.json')) if os.path.exists('data/dups.json') else {}
    done = json.load(open('data/nop_done.json')) if os.path.exists('data/nop_done.json') else []
    nop = set(json.load(open('data/nop.json'))) if os.path.exists('data/nop.json') else set()
    seen = set(done)
    jobs = []
    for f in sorted(glob.glob('data/parts/part_*.json')):
        for r in json.load(open(f)):
            n = str(r.get('n')); e = edits.get(n, {})
            if r.get('kind') == 'promo' or n not in items or e.get('hidden'): continue
            if age(items[n]) <= OLD_DAYS: continue
            prices = [p for p in {str(r.get('price') or ''), str(e.get('price') or '')} if re.sub(r'\D', '', p)]
            for x in [items[n]] + list(dups.get(n, [])):
                if x not in seen and os.path.exists(f'img/{x}.jpg'):
                    seen.add(x); jobs.append((x, prices))
    jobs = jobs[:LIMIT]
    print('to mask:', len(jobs))
    t0 = time.time(); budget = float(os.environ.get('MASK_MINUTES', '20')) * 60
    with ProcessPoolExecutor(os.cpu_count() or 2) as ex:
        for i in range(0, len(jobs), 24):
            if time.time() - t0 > budget:
                print('time budget reached, rest next run'); break
            print('batch', i, 'elapsed', int(time.time() - t0), flush=True)
            for pid, ok in ex.map(job, jobs[i:i + 24]):
                if ok is None: continue
                done.append(pid)
                if ok: nop.add(pid)
    json.dump(sorted(set(done)), open('data/nop_done.json', 'w'))
    json.dump(sorted(nop), open('data/nop.json', 'w'))
    print('masked total:', len(nop))


if __name__ == '__main__':
    main()
