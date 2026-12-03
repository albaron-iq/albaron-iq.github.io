import json, os, glob, subprocess, urllib.request
os.makedirs('audio/v', exist_ok=True)
man = json.load(open('data/voice.json')) if os.path.exists('data/voice.json') else {}
ok = fail = 0
for f in sorted(glob.glob('voice/urls/*.json')):
    keep = []
    for it in json.load(open(f)):
        k, h, u = it['k'], it['h'], it['u']
        out = f'audio/v/{k}_{h}.mp3'
        if os.path.exists(out): man[k] = h; continue
        try:
            raw = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}), timeout=30).read()
            open('/tmp/x.mp3', 'wb').write(raw)
            try: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/x.mp3', '-ac', '1', '-b:a', '48k', out], check=True)
            except Exception: open(out, 'wb').write(raw)
            old = man.get(k)
            if old and old != h and os.path.exists(f'audio/v/{k}_{old}.mp3'): os.remove(f'audio/v/{k}_{old}.mp3')
            man[k] = h; ok += 1
        except Exception as e:
            print('fail', k, e); fail += 1; keep.append(it)
    if keep: json.dump(keep, open(f, 'w'))
    else: os.remove(f)
json.dump(man, open('data/voice.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', ok, 'fail', fail, 'total', len(man))
