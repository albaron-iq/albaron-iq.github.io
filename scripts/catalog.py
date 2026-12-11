# كتالوج البارون PDF: كل القطع بالصور الجديدة والاسم والسعر، مرتبة حسب القسم
import json, os, re, sys
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import studio as ST

DPI = 150
PW, PH = 1240, 1754  # A4
M = 60
NAVY = (14, 47, 99); YEL = (255, 196, 0); INK = (20, 33, 61); MUT = (95, 104, 120); LINE = (227, 230, 236); BG = (245, 246, 248)
COLS, ROWS = 4, 5
ORDER = ['كهربائيات وحساسات', 'محرك وبنزين', 'إضاءة ولمبات', 'فلاتر', 'تبريد وتكييف', 'زيوت وسوائل', 'عدد وأدوات',
         'بودي وإكسسوارات', 'بولبرن', 'ناقل حركة وكلج', 'عفشة وتعليق', 'أخرى']
F = ST.font


def crown(d, cx, top, w, col):
    s = w / 120
    pts = [(8, 54), (2, 14), (30, 34), (60, 2), (90, 34), (118, 14), (112, 54)]
    d.polygon([(cx + (x - 60) * s, top + y * s) for x, y in pts], fill=col)
    for x, y, r in ((2, 12, 6), (60, 4, 7), (118, 12, 6)):
        d.ellipse((cx + (x - 60 - r) * s, top + (y - r) * s, cx + (x - 60 + r) * s, top + (y + r) * s), fill=col)
    d.rounded_rectangle((cx - 50 * s, top + 56 * s, cx + 50 * s, top + 64 * s), int(3 * s), fill=col)


def rows():
    items = {str(i['n']): str(i['pid']) for i in json.load(open('data/items.json'))}
    edits = json.load(open('data/edits.json')) if os.path.exists('data/edits.json') else {}
    rs = ST.load_rows()  # فيها آخر الأسماء والأسعار من جدول الموظفين
    cats = {}
    import glob
    for f in sorted(glob.glob('data/parts/part_*.json')):
        for r in json.load(open(f)):
            n = str(r.get('n')); cats[n] = edits.get(n, {}).get('category') or r.get('category') or 'أخرى'
    seen = set(); out = []
    for r in rs:
        if r['n'] in seen or r['pid'] != items.get(r['n']):
            continue
        seen.add(r['n']); r['cat'] = cats.get(r['n'], 'أخرى'); out.append(r)
    out.sort(key=lambda r: (ORDER.index(r['cat']) if r['cat'] in ORDER else 99, int(r['n'])))
    return out


def cover(total):
    # الشعار الكامل (logo-full.webp) فوق خلفية متدرجة بنفس ألوانه حتى يندمج بدون حواف
    import numpy as np
    from PIL import ImageFilter
    L = Image.open('logo-full.webp').convert('RGB'); S = 1060; s = S / L.width; L = L.resize((S, S), Image.LANCZOS)
    ox, oy = (PW - S) // 2, 40
    y, x = np.mgrid[0:PH, 0:PW]; t = np.clip(np.hypot(x - PW / 2, y - (oy + 900 * s)) / (1450 * s), 0, 1) ** 1.4
    nv, dk = np.array(NAVY, float), np.array((6, 22, 51), float)
    im = Image.fromarray((nv * (1 - t[..., None]) + dk * t[..., None]).astype(np.uint8))
    m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).rounded_rectangle((25, 25, S - 25, S - 25), 120, fill=255)
    im.paste(L, (ox, oy), m.filter(ImageFilter.GaussianBlur(22)))
    d = ImageDraw.Draw(im)
    d.text((PW / 2, 1185), 'كتالوج قطع غيار السيارات', font=F(60, 'SemiBold'), fill=(255, 255, 255), anchor='mm', direction='rtl')
    d.rounded_rectangle((PW / 2 - 260, 1265, PW / 2 + 260, 1345), 40, fill=YEL)
    d.text((PW / 2, 1305), 'جملة فقط · السنك، بغداد', font=F(36), fill=NAVY, anchor='mm', direction='rtl')
    d.text((PW / 2, 1560), ST.ard(str(total)) + ' قطعة بالصور والأسعار', font=F(34, 'SemiBold'), fill=(201, 211, 230), anchor='mm', direction='rtl')
    d.text((PW / 2, 1620), 'الأسعار قابلة للتغيير — اسألنا قبل الطلب', font=F(28, 'SemiBold'), fill=(150, 165, 195), anchor='mm', direction='rtl')
    return im


def page_head(d, cat, pno):
    d.rectangle((0, 0, PW, 120), fill=NAVY)
    crown(d, PW - M - 34, 34, 68, YEL)
    d.text((PW - M - 90, 60), 'البارون', font=F(44), fill=(255, 255, 255), anchor='rm', direction='rtl')
    d.text((M, 60), cat, font=F(40), fill=YEL, anchor='lm', direction='rtl')
    d.rectangle((0, PH - 70, PW, PH), fill=BG)
    d.text((PW / 2, PH - 35), 'وكالة البارون · قطع غيار جملة · صفحة ' + ST.ard(str(pno)), font=F(24, 'SemiBold'), fill=MUT, anchor='mm', direction='rtl')


def card(im, d, x, y, w, h, r):
    # الصورة الموحدة بيها رقم القطعة واسمها وسعرها بالملصق الجديد
    p = f"studio_t/{r['pid']}.jpg"
    if not os.path.exists(p):
        p = f"thumb/{r['pid']}.jpg" if os.path.exists(f"thumb/{r['pid']}.jpg") else f"img/{r['pid']}.jpg"
    s = min(w, h)
    try:
        ph = Image.open(p).convert('RGB').resize((s, s), Image.LANCZOS)
        mk = Image.new('L', (s, s), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, s - 1, s - 1), 16, fill=255)
        im.paste(ph, (x + (w - s) // 2, y + (h - s) // 2), mk)
    except Exception:
        d.rounded_rectangle((x, y, x + w, y + h), 14, outline=LINE, width=2)


def main(out='catalog.pdf', limit=None):
    rs = rows()
    if limit:
        rs = rs[:limit]
    pages = [cover(len(rs))]
    gw = (PW - 2 * M - (COLS - 1) * 18) // COLS; gh = (PH - 120 - 70 - 50 - (ROWS - 1) * 18) // ROWS
    i = 0; pno = 1
    while i < len(rs):
        cat = rs[i]['cat']
        im = Image.new('RGB', (PW, PH), (255, 255, 255)); d = ImageDraw.Draw(im); page_head(d, cat, pno)
        k = 0
        while i < len(rs) and rs[i]['cat'] == cat and k < COLS * ROWS:
            c, rw = k % COLS, k // COLS
            x = PW - M - (c + 1) * gw - c * 18; y = 120 + 30 + rw * (gh + 18)
            card(im, d, x, y, gw, gh, rs[i]); i += 1; k += 1
        pages.append(im); pno += 1
    pages[0].save(out, 'PDF', resolution=DPI, save_all=True, append_images=pages[1:], quality=72)
    print('catalog pages', len(pages), 'items', len(rs), os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    main(limit=int(os.environ['CAT_LIMIT']) if os.environ.get('CAT_LIMIT') else None)
