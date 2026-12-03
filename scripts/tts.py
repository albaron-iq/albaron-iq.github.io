import json, os, glob, csv, io, re, time, hashlib, urllib.request, urllib.parse
os.makedirs('audio', exist_ok=True)
items = {i['n'] for i in json.load(open('data/items.json'))}
recs = []
for f in sorted(glob.glob('data/parts/part_*.json')): recs += json.load(open(f))
edits = json.load(open('data/edits.json')) if os.path.exists('data/edits.json') else {}
cfg = open('config.js', encoding='utf-8').read()
m = re.search(r'sheetCsvUrl:\s*"([^"]+)"', cfg)
if m:
    try:
        txt = urllib.request.urlopen(m.group(1), timeout=30).read().decode('utf-8-sig')
        for r in csv.DictReader(io.StringIO(txt)):
            r = {(k or '').strip(): (v or '').strip() for k, v in r.items()}
            n = r.get('رقم', '')
            if not n: continue
            e = edits.setdefault(n, {})
            if r.get('الاسم'): e['name'] = r['الاسم']
            if r.get('السعر'): e['price'] = re.sub(r'[^\d]', '', r['السعر'])
    except Exception as ex: print('sheet', ex)
def text(r):
    e = edits.get(str(r['n']), {})
    name = e.get('name') or r.get('name') or 'قطعة بدون اسم'
    pr = re.sub(r'[^\d]', '', str(e['price'] if 'price' in e else (r.get('price') or '')))
    p = ('السعر ' + str(int(pr)) + ' دينار') if pr and int(pr) else 'السعر عند الاستفسار'
    return name[:150] + '. ' + p
todo = {}
for r in recs:
    if r.get('kind') == 'promo' or r.get('n') not in items: continue
    t = text(r); h = hashlib.sha1(t.encode()).hexdigest()[:16]
    if not os.path.exists(f'audio/{h}.mp3'): todo[h] = t

UI = {
 'guide1': 'هلا بيك بوكالة البارون. حتى تطلب، دوّر على القطعة بالصورة، أو اضغط زر المايك واحجي اسم القطعة.',
 'guide2': 'بعدين اضغط الزر الأصفر، علامة الزائد، حتى تنضاف القطعة لقائمتك.',
 'guide3': 'من تخلص، اضغط زر عرض القائمة الأزرق جوة، وبعدين اضغط الزر الأخضر، وبالواتساب اضغط إرسال.',
 'guide4': 'إذا ما عرفت، اضغط دز صورة القطعة، أو اطلب بفويس، أو اتصل بينا، واحنا نساعدك.',
 'added': 'انضافت للقائمة',
 'sent': 'هسه راح ينفتح الواتساب. لا تنسى تضغط زر الإرسال، حتى يوصلنا طلبك.',
}
for k, t in UI.items():
    if not os.path.exists(f'audio/ui_{k}.mp3'): todo['ui_' + k] = t
print('todo', len(todo))
t0 = time.time(); ok = 0
for h, t in todo.items():
    if time.time() - t0 > 1500: break
    u = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' + urllib.parse.quote(t)
    for k in range(3):
        try:
            req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
            b = urllib.request.urlopen(req, timeout=20).read()
            if len(b) > 1000: open(f'audio/{h}.mp3', 'wb').write(b); ok += 1
            break
        except Exception as ex:
            time.sleep(5 * (k + 1))
    time.sleep(0.4)
print('made', ok)
