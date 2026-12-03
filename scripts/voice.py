import json, os, glob, subprocess, urllib.request
os.makedirs('audio/v', exist_ok=True)
man = json.load(open('data/voice.json')) if os.path.exists('data/voice.json') else {}
ok = fail = 0
for f in sorted(glob.glob('voice/urls/*.json')):
    for it in json.load(open(f)):
        k, h, u = it['k'], it['h'], it['u']
        out = f'audio/v/{k}_{h}.mp3'
        if os.path.exists(out): man[k] = h; continue
        try:
            raw = urllib.request.urlopen(u, timeout=30).read()
            open('/tmp/x.mp3', 'wb').write(raw)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/x.mp3', '-ac', '1', '-b:a', '48k', out], check=True)
            old = man.get(k)
            if old and old != h and os.path.exists(f'audio/v/{k}_{old}.mp3'): os.remove(f'audio/v/{k}_{old}.mp3')
            man[k] = h; ok += 1
        except Exception as e:
            print('fail', k, e); fail += 1
    os.remove(f)
json.dump(man, open('data/voice.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok', ok, 'fail', fail, 'total', len(man))
