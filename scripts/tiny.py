# صور صغيرة للمتجر الجديد (عرض ٣٦٠ بكسل): tiny/ من thumb/ و tinyn/ من nopt/ (الصور اللي سعرها مغطّى)
import os, glob
from PIL import Image

for src, dst in (('thumb', 'tiny'), ('nopt', 'tinyn')):
    os.makedirs(dst, exist_ok=True)
    made = 0
    for f in glob.glob(f'{src}/*.jpg'):
        out = f'{dst}/{os.path.basename(f)}'
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(f):
            continue
        try:
            im = Image.open(f).convert('RGB')
            im.thumbnail((360, 450), Image.LANCZOS)
            im.save(out, 'JPEG', quality=72, optimize=True, progressive=True)
            made += 1
        except Exception as e:
            print('skip', f, e)
    print(dst, made)
