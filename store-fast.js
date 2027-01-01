(() => {
  const C = window.ALBARON_CONFIG || {};
  const BASE = 'https://albaron-iq.github.io';
  const PARTS = 20, PAGE = 20;
  const GROUPS = (C.groups && C.groups.length ? C.groups : [{ id: 'u', name: 'المتحدة كروب', whatsapp: '9647760076757', show: '0776 007 6757' }, { id: 's', name: 'السنك كروب', whatsapp: '9647710000852', show: '0771 000 0852' }]);
  const WA = (C.whatsapp || '9647710000852').replace(/\D/g, '');
  const MIN = 50000;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const arD = (s) => String(s).replace(/\d/g, (d) => AR[d]);
  const arN = (n) => arD(Number(n).toLocaleString('en-US')).replace(/,/g, '٬');
  const num = (p) => Number(String(p.price || '').replace(/[^\d]/g, '')) || 0;
  const fmt = (p) => (num(p) ? arN(num(p)) : '');
  const st = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const ico = (d, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12 5 5 9-10"/>',
    wa: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-1.8-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-1.8z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>', cam: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
    car: '<path d="M3 16v-3l2-5h14l2 5v3"/><path d="M3 16h18v2H3z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  };

  // ===== نصوص البحث =====
  const norm = (s) => String(s || '').toLowerCase()
    .replace(/[گک]/g, 'ك').replace(/چ/g, 'ج').replace(/پ/g, 'ب').replace(/ڤ/g, 'ف').replace(/ژ/g, 'ز').replace(/ی/g, 'ي')
    .replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const SYN = [
    ['بولبرن', 'بيرنك', 'بيرنغ', 'بلبرن', 'رولمان', 'bearing'], ['فيتبم', 'فيت بم', 'طرمبه', 'طرمبة', 'مضخه', 'fuel pump'], ['بانزين', 'بنزين', 'بانزينه'], ['هواء', 'هوا', 'air'],
    ['بلك', 'بوجي', 'شمعه', 'شمعة', 'spark'], ['كلوب', 'لمبه', 'لمبة', 'مصباح', 'ضوء'], ['هورن', 'زمور', 'بوري', 'منبه'],
    ['راديتر', 'رادياتير', 'مشع'], ['فلتر', 'فلاتر', 'filter'], ['قبق', 'غطا', 'غطاء'], ['مجول', 'حساس', 'سنسر', 'sensor'],
    ['ماطور', 'موطور', 'محرك', 'motor'], ['فيوز', 'فيوزات', 'fuse'], ['زنون', 'زينون', 'xenon'], ['سلكون', 'سيليكون', 'silicone'],
    ['واير', 'وايرات', 'سلك'], ['كتف', 'كويل', 'coil'],
    ['شريط ستيرن', 'سبايرل', 'سبيرال', 'clock spring', 'ستيرن'], ['سطب', 'ستوب', 'stop', 'جوزه سطب'], ['دبه', 'خزان', 'قربه', 'تانكي'],
    ['فحمات', 'تيل', 'بريك', 'بريكات', 'brake'], ['دسك', 'ديسك', 'قرص', 'اقراص', 'disc'], ['مساعد', 'مساعدات', 'امساعد', 'شوك', 'عفشه'],
    ['سير', 'قايش', 'حزام', 'belt'], ['ثرموستات', 'ترموستات', 'بلف ماء', 'thermostat'], ['كلج', 'كلتش', 'دبرياج', 'clutch'],
    ['دينمو', 'دينامو', 'مولد', 'alternator'], ['سلف', 'مارش', 'سلوف', 'starter'], ['بطاريه', 'باتري', 'battery'],
    ['صونده', 'هوز', 'خرطوم', 'بربيش'], ['مساحه', 'ماسحه', 'wiper'], ['مرايه', 'مراية', 'مرآه', 'mirror'], ['كمبروسر', 'كمبريسر', 'ضاغط'],
    ['مروحه', 'فان', 'fan'], ['كاسكيت', 'جوان', 'gasket'], ['طرمبه ماء', 'واتر بم', 'water pump'], ['ماطور زراكه', 'ماطور مساحه', 'washer'],
    ['زيت', 'دهن', 'oil'], ['جوزه', 'حساس', 'سويج'], ['كوع', 'وصله'], ['ليت', 'اضويه', 'ضوء', 'لايت', 'led']
  ].map((g) => g.map(norm));
  const MAKES = [
    ['هيونداي', ['هيونداي', 'هونداي', 'سوناتا', 'النترا', 'النتره', 'اكسنت', 'توسان', 'سنتافي', 'سنتافيا', 'ازيرا', 'فيرنا', 'i10', 'i20', 'h1', 'جينسس']],
    ['كيا', ['كيا', 'سبورتج', 'سبورتاج', 'اوبتما', 'ريو', 'سيراتو', 'بيكانتو', 'سورينتو', 'سورنتو', 'كادينزا', 'موهافي', 'كارنفال']],
    ['سايبا', ['سايبا', 'برايد', 'تيبا']], ['سمند', ['سمند']],
    ['تويوتا', ['تويوتا', 'كامري', 'كورولا', 'كورلا', 'لاندكروز', 'هايلكس', 'هايلوكس', 'يارس', 'افالون', 'برادو', 'راف فور', 'فورتشنر', 'كراون']],
    ['نيسان', ['نيسان', 'صني', 'سني', 'التيما', 'باترول', 'ماكسيما', 'تيدا', 'نافارا']],
    ['شيفروليت', ['شيفروليت', 'شفرليت', 'شوفرليت', 'شفر', 'كروز', 'ماليبو', 'كابتيفا', 'افيو', 'اوبترا', 'سلفرادو', 'تاهو', 'ترافيرس']],
    ['ميتسوبيشي', ['ميتسوبيشي', 'متسوبيشي', 'باجيرو', 'لانسر', 'اوتلاندر']], ['فورد', ['فورد', 'توروس', 'اكسبلورر', 'فيوجن', 'رينجر']],
    ['هوندا', ['هوندا', 'اكورد', 'سيفيك']], ['صينية', ['شيري', 'جيلي', 'byd', 'بي واي دي', 'جانجان', 'شانجان', 'جاك', 'هافال', 'jac', 'ام جي']],
    ['بيجو ورينو', ['بيجو', 'رينو', 'لوكان']], ['أمريكية', ['دوج', 'دودج', 'جيب', 'شيروكي', 'كرايسلر', 'gmc', 'جمس', 'يوكن']],
    ['لوريات', ['لوري', 'لوريات', 'مرسيدس', 'فولفو', 'هينو', 'شاحنه', 'قلاب']]
  ].map(([m, ks]) => [m, ks.map(norm)]);
  const makesOf = (name) => { const t = ' ' + norm(name) + ' '; const w = t.trim().split(' '); return MAKES.filter(([, ks]) => ks.some((k) => (k.includes(' ') ? t.includes(' ' + k) : w.some((x) => x.startsWith(k))))).map(([m]) => m); };
  const IC = {
    'الكل': '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    'عروض': '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    'بولبرن': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="5.5" r="1.2"/><circle cx="12" cy="18.5" r="1.2"/><circle cx="5.5" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
    'فلاتر': '<ellipse cx="12" cy="5" rx="7" ry="2.5"/><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5"/><path d="M8 9v8M12 9.5v8M16 9v8"/>',
    'بريكات': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M16 4.5a9 9 0 0 1 4.5 7"/>',
    'عفشة وتعليق': '<path d="M8 3h8M8 21h8M7 6l10 2-10 2 10 2-10 2 10 2"/>',
    'كهربائيات وحساسات': '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
    'محرك وبنزين': '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M6 8h6"/><path d="M14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
    'تبريد وتكييف': '<path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
    'إضاءة ولمبات': '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    'زيوت وسوائل': '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    'بودي وإكسسوارات': I.car,
    'ناقل حركة وكلج': '<circle cx="6" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v10M12 7v10M18 7v5H6"/>',
    'عدد وأدوات': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z"/>',
    'أخرى': '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
  };
  const SHORT = { 'كهربائيات وحساسات': 'كهربائيات', 'محرك وبنزين': 'محرك', 'تبريد وتكييف': 'تبريد', 'إضاءة ولمبات': 'إضاءة', 'زيوت وسوائل': 'زيوت', 'بودي وإكسسوارات': 'بودي', 'ناقل حركة وكلج': 'كير وكلج', 'عدد وأدوات': 'عدد', 'عفشة وتعليق': 'عفشة' };

  // ===== الصور =====
  let NOP = new Set(), OLDP = new Set();
  const masked = (x) => OLDP.has(String(x)) && NOP.has(String(x));
  let STUDIO = new Set(), STUDIO_N = new Set(), QOLD = new Set();
  const IMG0 = (x, size) => { const m = masked(x); return (size === 'big' ? (m ? 'nop/' : 'img/') : size === 'mid' ? (m ? 'nopt/' : 'thumb/') : (m ? 'tinyn/' : 'tiny/')) + x + '.jpg'; };
  // القطعة القديمة: صورتها بلا سعر («اسأل عن السعر»)، وما نعرض أبداً الصورة الموحدة اللي بيها السعر
  // QOLD = صور بقى بيها الملصق القديم ظاهر (من الفحص)؛ للقطعة القديمة نرجع لصورتها المخفي سعرها
  const nOk = (x) => STUDIO_N.has(x) && !QOLD.has(x);
  const isSt = (x) => { x = String(x); return OLDP.has(x) ? nOk(x) : STUDIO.has(x); };
  const IMG = (x, size) => { x = String(x); if (OLDP.has(x)) return nOk(x) ? (size === 'big' ? 'studio_n/' : 'studio_nt/') + x + '.jpg' : IMG0(x, size);
    return STUDIO.has(x) ? (size === 'big' ? 'studio/' : 'studio_t/') + x + '.jpg' : IMG0(x, size); };
  const img = (x, size, w, h) => `<img src="${IMG(x, size)}" alt="" loading="lazy" decoding="async"${w ? ` width="${w}" height="${h}"` : ''} onerror="var s=this.dataset.s|0;this.dataset.s=s+1;if(s==0)this.src='${IMG0(x, 'tiny')}';else if(s==1)this.src='${IMG0(x, 'mid')}';else this.style.visibility='hidden'">`;

  // ===== البيانات =====
  const ASOF = Date.UTC(2026, 11, 5, 5, 48), AID = 122186213, APD = 130, OLD_DAYS = 60;
  const postAge = (pid) => { const k = Number(String(pid || '').slice(0, 9)); return k ? (Date.now() - ASOF) / 864e5 + (AID - k) / APD : 0; };
  const yes = (v) => /^(نعم|اي|ايه|1|yes|true|✓|✔)$/i.test(String(v || '').trim());
  const no = (v) => /^(لا|كلا|0|no|false|نفد|نافد|غير متوفر)$/i.test(String(v || '').trim());
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const head = (rows.shift() || []).map((h) => h.trim());
    return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  }

  let products = [], byId = new Map(), dups = {}, VOICE = {};
  const S = { cat: 'الكل', car: st('albaron_car') || 'الكل', q: '', sort: 'new', shown: PAGE, list: [], ai: null, sel: null, qty: 1 };
  let cart = st('albaron_cart') || {};
  let extras = st('albaron_extra') || [];
  const saveCart = () => st('albaron_cart', cart);
  const saveExtras = () => st('albaron_extra', extras);

  // السرعة: كل الملفات تنطلب سوا، وجدول الشيت ما يأخر الفتح (نستعمل آخر نسخة محفوظة ونحدث بالخلفية)
  const SW_URL = window.ALBARON_SW || 'sw.js', SW_OPT = window.ALBARON_SW_SCOPE ? { scope: window.ALBARON_SW_SCOPE } : undefined;
  const SHEET_K = 'albaron_sheet_csv';
  let RAW = null, usedSheet = '';
  const sheetNet = C.sheetCsvUrl ? fetch(C.sheetCsvUrl + (C.sheetCsvUrl.includes('?') ? '&' : '?') + 't=' + Date.now()).then((r) => (r.ok ? r.text() : '')).catch(() => '') : Promise.resolve('');
  let sheetCache = ''; try { sheetCache = localStorage.getItem(SHEET_K) || ''; } catch (e) { /* */ }
  const firstSheet = sheetCache ? Promise.resolve(sheetCache) : Promise.race([sheetNet, new Promise((r) => setTimeout(() => r(''), 2500))]);
  async function load(sheetOverride) {
    if (!RAW) {
      const v = C.dataVersion || 1, tq = Math.floor(Date.now() / 6e5);
      const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
      const get = (u) => j(u + '?v=' + v);
      const [items, edits, dj, nop, sj, qa, ...parts] = await Promise.all([get('data/items.json'), get('data/edits.json').catch(() => ({})), get('data/dups.json').catch(() => ({})), get('data/nop.json').catch(() => []),
        j('data/studio.json?t=' + tq).catch(() => ({})), j('data/qa.json?t=' + tq).catch(() => ({})),
        ...Array.from({ length: PARTS }, (_, i) => get(`data/parts/part_${String(i + 1).padStart(2, '0')}.json`).catch(() => []))]);
      RAW = { items, edits, dj, nop, sj, qa, parts };
      fetch('data/voice.json?t=' + Date.now()).then((r) => r.json()).then((j) => { VOICE = j || {}; }).catch(() => {});
    }
    const sheet = sheetOverride != null ? sheetOverride : await firstSheet;
    usedSheet = sheet || '';
    const { items, sj, qa, parts } = RAW; const edits = JSON.parse(JSON.stringify(RAW.edits));
    dups = RAW.dj; NOP = new Set(RAW.nop.map(String));
    STUDIO = new Set(Object.keys(sj)); STUDIO_N = new Set(Object.keys(sj).filter((k) => String(sj[k]).endsWith('n')));
    QOLD = new Set(Object.entries((qa && qa.bad) || {}).filter(([, v]) => (v.flags || []).includes('old')).map(([k]) => k));
    const pid = {}; items.forEach((it) => { pid[it.n] = it.pid; });
    if (sheet) {
      try {
        parseCSV(sheet).forEach((r) => {
          const n = String(r['رقم'] || '').replace(/[٠-٩]/g, (d) => AR.indexOf(d)).trim(); if (!n) return;
          const e = edits[n] = edits[n] || {};
          if (r['الاسم']) e.name = r['الاسم'];
          if (r['السعر'] !== undefined && r['السعر'] !== '') e.price = r['السعر'].replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/[^\d]/g, '');
          if (r['التصنيف']) e.category = r['التصنيف'];
          if (r['متوفر'] !== undefined && r['متوفر'] !== '') e.available = !no(r['متوفر']);
          if (yes(r['مخفي'])) e.hidden = true;
          if (yes(r['عرض'])) e.offer = true;
          if (yes(r['تم التأكد'])) { e.review = false; e.confirmed = true; }
        });
      } catch (e) { /* نكمل بالبيانات الأصلية */ }
    }
    products = parts.flat().filter((r) => r && r.kind !== 'promo' && pid[r.n]).map((r) => {
      const e = edits[String(r.n)] || {};
      const name = e.name || r.name || 'قطعة';
      const category = e.category || r.category || 'أخرى';
      const p = { id: String(r.n), pid: String(pid[r.n]), name, price: e.price !== undefined ? e.price : r.price, category, review: e.review !== undefined ? e.review : !!r.review,
        offer: !!e.offer, available: e.available !== false, hidden: !!e.hidden, old: !e.confirmed && postAge(pid[r.n]) > OLD_DAYS, cars: makesOf(name), key: norm(name + ' ' + category + ' ' + r.n) };
      return p;
    }).filter((p) => !p.hidden).sort((a, b) => (a.pid === b.pid ? 0 : (BigInt(b.pid) > BigInt(a.pid) ? 1 : -1)));
    OLDP = new Set();
    products.forEach((p) => { if (p.old) { p.price = ''; OLDP.add(p.pid); (dups[p.id] || []).forEach((x) => OLDP.add(String(x))); } });
    byId = new Map(products.map((p) => [p.id, p]));
    for (const k of Object.keys(cart)) if (!byId.has(k)) delete cart[k];
    if (S.car !== 'الكل' && !products.some((p) => p.cars.includes(S.car))) S.car = 'الكل';
  }

  // ===== البحث الذكي =====
  const STOP = new Set(['اريد', 'اريده', 'ابي', 'ابغي', 'احتاج', 'محتاج', 'عندكم', 'عدكم', 'اكو', 'يوجد', 'هل', 'متوفر', 'متوفره', 'موجود', 'سعر', 'بكم', 'شكد', 'كم', 'شي', 'قطعه', 'مال', 'تبع', 'حق', 'السلام', 'عليكم', 'لو', 'سمحت', 'رجاء', 'من', 'على', 'الى', 'في', 'و', 'يا', 'اخي', 'حجي', 'عيني', 'ابو', 'نوع', 'خاص', 'الخاص', 'اللي', 'هذا', 'هاي'].map(norm));
  const stripAl = (w) => (w.length > 4 && w.startsWith('ال') ? w.slice(2) : w);
  const lev = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let k = 1; k <= b.length; k++) { cur[k] = Math.min(prev[k] + 1, cur[k - 1] + 1, prev[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); if (cur[k] < best) best = cur[k]; }
      if (best > max) return max + 1; prev = cur;
    }
    return prev[b.length];
  };
  let VOC = [], vocFor = null;
  const buildVoc = () => { const s = new Set(); products.forEach((p) => { p.words = [...new Set(p.key.split(' ').filter(Boolean).map(stripAl))]; p.words.forEach((w) => s.add(w)); }); VOC = [...s]; vocFor = products; };
  const tokScores = (t) => {
    const isNum = /^\d+$/.test(t);
    const syn = isNum ? [] : SYN.filter((g) => g.some((w) => w === t || (t.length >= 3 && (w.startsWith(t) || t.startsWith(w))))).flat().filter((x) => !x.includes(' ')).map(stripAl).filter((x) => x.length >= 2);
    const k = isNum ? 0 : t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
    const pre = (w) => w.startsWith(t) && (t.length >= 4 || w.length - t.length <= 2);
    const m = new Map();
    for (const w of VOC) {
      let s = 0;
      if (w === t) s = 3; else if (pre(w)) s = 2.6;
      else if (syn.some((x) => w === x || (w.startsWith(x) && (x.length >= 4 || (x.length === 3 && w.length - x.length <= 2))))) s = 2.5;
      else if (t.length >= 4 && w.includes(t)) s = 2;
      else if (k && lev(w, t, k) <= k) s = 1.5;
      else if (k && w.length > t.length && lev(w.slice(0, t.length), t, k) <= k) s = 1.2;
      if (s) m.set(w, s);
    }
    return m;
  };
  const MK = new Set(MAKES.flatMap(([, ks]) => ks.flatMap((k) => k.split(' '))).map(stripAl));
  const PHR = [['طرمبه بانزين', 'فيتبم'], ['طرمبه بنزين', 'فيتبم'], ['مضخه بانزين', 'فيتبم'], ['مضخه بنزين', 'فيتبم'], ['فيت بم', 'فيتبم'], ['طرمبه وقود', 'فيتبم']].map(([a, b]) => [norm(a), b]);
  const rankQuery = (q) => {
    if (vocFor !== products) buildVoc();
    let qn = norm(q); PHR.forEach(([a, b]) => { qn = qn.replace(a, b); });
    const toks = [...new Set(qn.split(' ').filter((t) => t && !STOP.has(t)).map(stripAl))];
    if (!toks.length) return null;
    const maps = toks.map(tokScores); const res = new Map(); const rows = [], df = toks.map(() => 0);
    products.forEach((p) => {
      const bs = toks.map((t, i) => { let b = 0; for (const w of p.words) { const v = maps[i].get(w); if (v > b) b = v; } if (!b && /\d/.test(t) && p.key.includes(t)) b = 3; if (b) df[i]++; return b; });
      if (bs.some(Boolean)) rows.push([p, bs]);
    });
    const idf = df.map((d) => Math.log(1 + products.length / (d || 1)));
    rows.forEach(([p, bs]) => { let hit = 0, sc = 0, core = 0; bs.forEach((b, i) => { if (!b) return; const wt = MK.has(toks[i]) ? 0.6 : 1; hit++; sc += b * wt * idf[i]; if (wt === 1) core++; }); res.set(p.id, { hit, sc, core }); });
    return { res, need: toks.length <= 2 ? toks.length : Math.ceil(toks.length * 0.6), core: toks.filter((t) => !MK.has(t)).length };
  };

  // ===== العرض =====
  const priceTag = (p) => fmt(p) ? `<span class="pr">${fmt(p)} <small>د.ع</small></span>` : '<span class="pr ask">السعر عند الاستفسار</span>';
  const ctrl = (p) => !p.available ? `<a class="addb ask" href="https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، متى ترجع ' + p.name + ' (رقم ' + p.id + ')؟')}" target="_blank" rel="noopener">اسأل عنها</a>`
    : cart[p.id] ? `<span class="step"><button data-inc="${p.id}" aria-label="زيد">${ico(I.plus, 2)}</button><span>${arD(cart[p.id])} بالسلة</span><button data-dec="${p.id}" aria-label="نقّص">${ico(I.minus, 2)}</button></span>`
    : `<button class="addb" data-add="${p.id}">${ico(I.plus, 2.2)}أضف للسلة</button>`;
  const card = (p) => `<article class="card${p.available ? '' : ' oos'}${isSt(p.pid) ? ' st' : ''}" data-card="${p.id}">
    <button class="ph" data-open="${p.id}" aria-label="${esc(p.name)}">${img(p.pid, 'tiny', 360, 360)}${p.available ? (p.offer ? '<span class="tag off">عرض</span>' : '') : '<span class="tag out">نفد</span>'}</button>
    <div class="tx"><span class="ct">${esc(SHORT[p.category] || p.category)} · رقم ${arD(p.id)}</span><button class="nm" data-open="${p.id}">${esc(p.name)}</button>${priceTag(p)}<div class="bot">${ctrl(p)}</div></div></article>`;

  function renderNav() {
    const counts = {}; products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    const offers = products.filter((p) => p.offer && p.available).length;
    const cats = [['الكل'], ...(offers ? [['عروض']] : []), ...Object.keys(counts).sort((a, b) => counts[b] - counts[a]).map((c) => [c])];
    const rep = (c) => products.find((p) => p.category === c && p.available && !p.review && !masked(p.pid)) || products.find((p) => p.category === c);
    $('catsRow').innerHTML = cats.map(([c], i) => { const r = c === 'الكل' || c === 'عروض' ? null : rep(c);
      return `<button class="cat" data-cat="${esc(c)}" aria-pressed="${c === S.cat}"><i class="c${i % 7}">${r ? img(r.pid, 'tiny', 80, 80) : ico(IC[c] || IC['أخرى'], 1.5)}</i>${esc(c === 'الكل' ? 'كل القطع' : SHORT[c] || c)}</button>`; }).join('');
    const cc = {}; products.forEach((p) => p.cars.forEach((c) => { cc[c] = (cc[c] || 0) + 1; }));
    const cars = MAKES.map(([m]) => m).filter((m) => (cc[m] || 0) >= 3);
    $('cars').innerHTML = ['الكل', ...cars].map((m) => `<button class="car" data-car="${esc(m)}" aria-pressed="${m === S.car}">${m === 'الكل' ? ico(I.car, 1.6) + 'كل السيارات' : esc(m)}</button>`).join('');
  }

  function compute() {
    let list = products.filter((p) => (S.cat === 'الكل' || (S.cat === 'عروض' ? p.offer : p.category === S.cat)) && (S.car === 'الكل' || p.cars.includes(S.car)));
    let near = false;
    const q = S.q.trim(); const rq = q ? rankQuery(q) : null;
    if (rq) {
      let L = list.filter((p) => { const r = rq.res.get(p.id); return r && r.hit >= rq.need; });
      if (!L.length) { L = list.filter((p) => rq.res.has(p.id)); near = L.length > 0; }
      L.sort((a, b) => { const x = rq.res.get(a.id), y = rq.res.get(b.id); return (y.hit - x.hit) || (y.sc - x.sc); });
      list = L;
    }
    const ai = rq && S.ai && S.ai.q === q ? S.ai : null;
    if (ai && ai.ids && ai.ids.length) { list = ai.ids.map((i) => byId.get(i)).filter(Boolean); near = false; }
    if (S.sort !== 'new') list = list.slice().sort((a, b) => { const x = num(a), y = num(b); if (!x || !y) return (!x) - (!y); return S.sort === 'lo' ? x - y : y - x; });
    return { list, near, rq, ai, q };
  }

  function render() {
    const { list, near, rq, ai, q } = compute();
    S.list = list;
    const plain = S.cat === 'الكل' && S.car === 'الكل' && !q;
    const offs = products.filter((p) => p.offer && p.available);
    $('offers').hidden = !(plain && offs.length);
    if (plain && offs.length) $('offersRow').innerHTML = offs.slice(0, 12).map(card).join('');
    $('listTitle').textContent = q ? `«${q}»` : S.cat === 'الكل' ? (S.car === 'الكل' ? 'أحدث القطع' : 'قطع ' + S.car) : S.cat === 'عروض' ? 'العروض' : S.cat;
    $('listKicker').textContent = q ? 'نتائج البحث' : plain ? 'وصلت جديد' : S.car !== 'الكل' && S.cat !== 'الكل' ? 'قطع ' + S.car : 'القسم';
    $('count').textContent = list.length ? (near ? `ما لگينا نفس الاسم، هذني أقرب ${arN(list.length)} قطعة` : `${arN(list.length)} قطعة`) : '';
    let top = '';
    if (rq && C.agentUrl) {
      top = ai && ai.loading ? `<div class="aibox"><span class="spin"></span><span>المساعد دا يدوّر على طلبك…</span></div>`
        : ai ? `<div class="aibox">${ico(I.chat, 1.6)}<span>${esc(ai.reply || (ai.ids && ai.ids.length ? 'هذني القطع اللي تطابق طلبك.' : 'ما لگيناها بالموقع، اسألنا على الواتساب.'))}</span></div>` : '';
    }
    const miss = rq && (near || !list.length) && !(ai && ai.ids && ai.ids.length);
    const inX = extras.includes(q);
    const missBox = miss ? `<div class="miss"><p>ما لگينا <b>«${esc(q)}»</b> بالضبط. نگدر نوفرها لك:</p><div class="row">
      <button class="pill ${inX ? 'done' : 'gold'}" data-xadd="1">${ico(inX ? I.check : I.plus, 2)}${inX ? 'انضافت لطلبك' : 'أضفها لطلبي'}</button>
      ${C.agentUrl && !ai ? `<button class="pill" data-ai="1">${ico(I.chat, 1.6)}اسأل المساعد</button>` : ''}
      <a class="pill wa" href="https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، رح ادزلكم صورة القطعة اللي احتاجها' + (q ? ': ' + q : ''))}" target="_blank" rel="noopener">${ico(I.cam, 1.6)}دز صورتها واتساب</a></div></div>` : '';
    const notMine = rq && !miss && C.agentUrl && !ai ? `<div class="miss" style="padding:12px 16px"><div class="row"><button class="pill" data-ai="1">${ico(I.chat, 1.6)}مو هذا اللي تريده؟ اسأل المساعد</button></div></div>` : '';
    $('grid').innerHTML = top + missBox + list.slice(0, S.shown).map(card).join('') + (list.length > S.shown ? '' : notMine) + (!list.length && !miss ? '<div class="empty">ماكو قطع بهذا القسم هسه</div>' : '');
    if (rq && (near || !list.length)) logMiss(q);
    sugg(list);
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { if (es[0].isIntersecting && S.list.length > S.shown) { S.shown += PAGE; render(); } }, { rootMargin: '600px' }) : null;

  function sugg(list) {
    const box = $('sugg');
    if (document.activeElement !== $('q') || S.q.trim().length < 2) { box.hidden = true; return; }
    box.innerHTML = (C.agentUrl ? `<button class="sg ai" data-ai="1">${ico(I.chat, 1.6)}ما لگيت اللي تريده؟ اسأل المساعد</button>` : '')
      + (list.length ? list.slice(0, 6).map((p) => `<button class="sg" data-open="${p.id}">${img(p.pid, 'tiny', 48, 48)}<span><b>${esc(p.name)}</b><small>${fmt(p) ? fmt(p) + ' د.ع' : 'السعر عند الاستفسار'}</small></span></button>`).join('')
        + (list.length > 6 ? `<button class="sg all" data-all="1">عرض كل النتائج (${arN(list.length)})</button>` : '')
        : '<div class="sg none">ما لگينا شي قريب. جرّب اسم ثاني أو دز صورتها واتساب.</div>');
    box.hidden = false;
  }

  // ===== السلة =====
  const orderCode = () => { const d = new Date(); const pad = (x) => String(x).padStart(2, '0'); return `BR-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`; };
  let code = orderCode(), lastOrder = null;
  const CF = ['custName', 'custPhone', 'custCity', 'custAddr'];
  const cust = () => ({ name: $('custName').value.trim(), phone: $('custPhone').value.trim(), city: $('custCity').value, addr: $('custAddr').value.trim() });
  const totals = () => { const ids = Object.keys(cart); let total = 0, unknown = 0, count = 0; ids.forEach((k) => { const p = byId.get(k); count += cart[k]; const n = p ? num(p) : 0; if (n) total += n * cart[k]; else unknown++; }); return { ids, total, unknown, count }; };

  function renderBar() {
    const { total, count } = totals(); const n = count + extras.length;
    $('cartbar').classList.toggle('on', n > 0);
    $('badge').textContent = arN(n); $('badgeTop').textContent = arN(n); $('badgeTop').hidden = !n;
    $('barSum').textContent = total ? arN(total) + ' د.ع' : '';
    $('barMin').textContent = !count ? (extras.length ? 'قطع من قائمتك' : '') : total >= MIN ? 'وصلت الحد الأدنى للجملة' : total ? `باقي ${arN(MIN - total)} د.ع للحد الأدنى` : `${arN(count)} قطعة`;
    $('barProg').style.width = Math.min(100, Math.round(total / MIN * 100)) + '%';
  }

  function renderCart() {
    const { ids, total, unknown, count } = totals();
    const xs = extras.length ? `<p class="note" style="margin:12px 0 8px">من قائمتك وما لگيناها بالموقع (تنرسل كنص):</p>` + extras.map((x, i) => `<div class="xi"><span>${esc(x)}</span><button data-xdel="${i}" aria-label="حذف">${ico(I.x, 2)}</button></div>`).join('<div style="height:8px"></div>') : '';
    $('cList').innerHTML = ids.length || extras.length ? ids.map((k) => { const p = byId.get(k); if (!p) return '';
      return `<div class="ci">${img(p.pid, 'tiny', 56, 56)}<div class="t"><b>${esc(p.name)}</b><small>رقم ${arD(p.id)} · ${fmt(p) ? fmt(p) + ' د.ع للقطعة' : 'السعر عند الاستفسار'}</small></div><span class="step"><button data-inc="${k}" aria-label="زيد">${ico(I.plus, 2)}</button><span>${arD(cart[k])}</span><button data-dec="${k}" aria-label="نقّص">${ico(I.minus, 2)}</button></span></div>`; }).join('') + xs
      : `<div class="empty2">سلتك فارغة. اختار القطع اللي تحتاجها.</div>${getHist().length ? '<div style="text-align:center"><button class="pill gold" data-reorder="0">أعد نفس طلبي السابق</button></div>' : ''}`;
    $('cSum').hidden = !count;
    $('cSum').innerHTML = count ? `<div class="r"><span>المجموع التقريبي</span><b>${arN(total)} د.ع</b></div>${unknown ? `<small>+ ${arN(unknown)} قطعة سعرها عند الاستفسار</small>` : ''}
      <div class="bar"><i style="width:${Math.min(100, Math.round(total / MIN * 100))}%"></i></div>
      <small class="${total >= MIN ? 'ok' : ''}">${total >= MIN ? 'وصلت الحد الأدنى للجملة (٥٠٬٠٠٠ د.ع)' : `أقل قائمة للجملة ٥٠٬٠٠٠ د.ع · باقيلك ${arN(MIN - total)}`}</small>
      <small>التوصيل من ٥٬٠٠٠ إلى ١٠٬٠٠٠ د.ع حسب المحافظة · الأسعار تتأكد عند الطلب · رقم الطلب ${arD(code)}</small>` : '';
    $('cForm').hidden = $('cSend').hidden = !(count || extras.length);
    // روابط الإرسال (نفس صيغة الموقع القديم)
    const c = cust();
    const plain = ids.map((k) => { const p = byId.get(k); if (!p) return ''; const n = num(p); return `${p.name} - ${cart[k]} - ${n ? n.toLocaleString('en-US') : 'استفسار'}`; }).filter(Boolean).join('\n');
    const d = new Date(); const ds = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const ck = { n: c.name, p: c.phone, c: c.city, a: c.addr }; Object.keys(ck).forEach((x) => { if (!ck[x]) delete ck[x]; });
    let k64 = ''; try { k64 = Object.keys(ck).length ? btoa(unescape(encodeURIComponent(JSON.stringify(ck)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : ''; } catch (e) {}
    const itemsQ = ids.map((k) => { const p = byId.get(k); const n = p ? num(p) : 0; return `${k}.${cart[k]}.${n || ''}`; }).join('_');
    const xt = extras.length ? '\n\nقطع غير موجودة بالموقع:\n' + extras.map((x) => '- ' + x).join('\n') : '';
    $('sends').innerHTML = GROUPS.map((g) => {
      const link = `${BASE}/o.html#g=${g.id}&c=${code}&d=${ds}&i=${itemsQ}${k64 ? '&k=' + k64 : ''}`;
      const href = `https://wa.me/${g.whatsapp}?text=${encodeURIComponent(plain + xt + (count ? '\n\n' + link : ''))}`;
      return `<a class="send" data-send="1" href="${href}" target="_blank" rel="noopener">${ico(I.wa, 1.6)}<span><b>${esc(g.name)}</b><small dir="ltr">${arD(g.show || '')}</small></span></a>`;
    }).join('');
    lastOrder = { code, cust: c, total, unknown, count, items: ids.map((k) => [k, cart[k]]) };
    renderHist();
  }
  const getHist = () => st('albaron_hist') || [];
  function renderHist() {
    const h = getHist();
    $('hist').innerHTML = h.length && Object.keys(cart).length ? '' : h.length ? '<h4>طلباتي السابقة</h4>' + h.slice(0, 5).map((o, i) => `<div class="hr"><span>${esc(o.date)} · ${arN(o.count)} قطعة${o.total ? ' · ' + arN(o.total) + ' د.ع' : ''}</span><button data-reorder="${i}">أعد الطلب</button></div>`).join('') : '';
  }
  function saveHistory() {
    if (!lastOrder || !lastOrder.count) return;
    const h = getHist().filter((x) => x.code !== lastOrder.code);
    h.unshift({ ...lastOrder, date: new Date().toLocaleDateString('ar-IQ') });
    st('albaron_hist', h.slice(0, 10));
  }

  const refreshCard = (id) => {
    document.querySelectorAll(`[data-card="${id}"] .bot`).forEach((b) => { const p = byId.get(id); if (p) b.innerHTML = ctrl(p); });
  };
  const add = (id, n) => { cart[id] = Math.max(0, (cart[id] || 0) + n); if (!cart[id]) delete cart[id]; saveCart(); refreshCard(id); renderBar(); if ($('cSheet').classList.contains('open')) renderCart(); };

  let actx = null, tt = null;
  function added(id, n) {
    const p = byId.get(id); if (!p) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.15, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.3); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.3); } catch (e) {}
    try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
    $('toast').innerHTML = `${img(p.pid, 'tiny', 40, 40)}<span>انضافت للسلة${n > 1 ? ' (' + arD(n) + ')' : ''}</span>${ico(I.check, 2.2)}`;
    $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 1600);
  }

  // ===== صفحة القطعة =====
  function openProduct(id, push = true) {
    const p = byId.get(id); if (!p) return;
    S.sel = id; S.qty = 1;
    const pics = [p.pid, ...(dups[p.id] || []).map(String)];
    $('pImg').src = IMG(p.pid, 'big'); $('pImg').alt = p.name;
    $('pThumbs').innerHTML = pics.length > 1 ? pics.map((x, i) => `<button data-pic="${x}" aria-pressed="${!i}">${img(x, 'tiny', 56, 56)}</button>`).join('') : '';
    $('pName').textContent = p.name;
    $('pMeta').innerHTML = `<span class="chip ${p.available ? 'ok' : 'no'}">${p.available ? 'متوفر' : 'نافد'}</span><span class="chip">${esc(p.category)}</span><span class="chip">رقم ${arD(p.id)}</span>${p.cars.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}`;
    $('pPrice').textContent = fmt(p) ? fmt(p) + ' د.ع' : 'السعر عند الاستفسار'; $('pPrice').className = fmt(p) ? '' : 'ask';
    const sc = S.car !== 'الكل' ? S.car : null; const f = $('pFit');
    f.hidden = !sc; if (sc) { const ok = p.cars.includes(sc); f.className = 'fit ' + (ok ? 'ok' : 'no'); f.textContent = ok ? `تركب على ${sc}` : p.cars.length ? `هذي القطعة مكتوبة لـ ${p.cars.join('، ')}. تأكد ويانا قبل الطلب.` : `نوع السيارة مو مذكور، اسألنا إذا تركب على ${sc}.`; }
    $('pNote').textContent = !p.available ? 'هذي القطعة نافدة هسه. اسألنا عليها بالواتساب.' : p.review ? 'اسم أو سعر هذي القطعة يحتاج تأكيد من الوكالة.' : (C.priceNote || '');
    $('pQty').textContent = arD(1);
    $('pAdd').disabled = !p.available; $('pAdd').textContent = p.available ? 'أضف للسلة' : 'نافدة';
    const rel = products.filter((x) => x.id !== p.id && x.category === p.category && x.available).slice(0, 10);
    $('pRelW').hidden = !rel.length; $('pRel').innerHTML = rel.map(card).join('');
    $('pBody').scrollTop = 0;
    openSheet('pSheet');
    if (push && location.hash !== '#p-' + id) history.pushState(null, '', '#p-' + id);
  }
  const openSheet = (id) => { $(id).classList.add('open'); document.body.style.overflow = 'hidden'; };
  function closeSheets() {
    document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open')); document.body.style.overflow = '';
    if (location.hash.startsWith('#p-')) history.pushState(null, '', location.pathname + location.search);
  }
  function route() {
    const cm = location.hash.match(/^#c-([\d._]+)$/);
    if (cm) { cart = {}; cm[1].split('_').forEach((x) => { const [k, q] = x.split('.'); if (byId.has(k)) cart[k] = Math.max(1, +q || 1); }); saveCart(); history.replaceState(null, '', location.pathname); renderBar(); openCart(); return; }
    const m = location.hash.match(/^#p-(\d+)$/);
    if (m) openProduct(m[1], false); else if ($('pSheet').classList.contains('open')) { $('pSheet').classList.remove('open'); document.body.style.overflow = ''; }
  }
  const openCart = () => { renderCart(); openSheet('cSheet'); };

  // ===== الصوت =====
  let ttsAudio = null;
  function speak() {
    const p = byId.get(S.sel); if (!p) return;
    const text = String(p.name).slice(0, 150) + '. ' + (fmt(p) ? 'السعر ' + num(p) + ' دينار' : 'السعر عند الاستفسار');
    if (ttsAudio) { ttsAudio.pause(); ttsAudio = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const fallback = () => { if (!('speechSynthesis' in window)) { say('ما گدرنا نشغل الصوت بهذا المتصفح'); return; } const vs = speechSynthesis.getVoices(); const v = vs.find((x) => /^ar([-_]|$)/i.test(x.lang)); if (!v && vs.length) { say('جهازك ما بيه صوت عربي للقراءة'); return; } const u = new SpeechSynthesisUtterance(text); u.lang = v ? v.lang : 'ar-SA'; if (v) u.voice = v; u.rate = 0.9; speechSynthesis.speak(u); };
    const play = (src, next) => { const a = new Audio(src); ttsAudio = a; let f = false; const fail = () => { if (f) return; f = true; next(); }; a.onerror = fail; const pl = a.play(); if (pl && pl.catch) pl.catch(fail); };
    const live = () => play('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' + encodeURIComponent(text), fallback);
    const old = () => { if (window.crypto && crypto.subtle) crypto.subtle.digest('SHA-1', new TextEncoder().encode(text)).then((b) => { const h = [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16); play('audio/' + h + '.mp3', live); }).catch(live); else live(); };
    $('speak').classList.add('busy'); setTimeout(() => $('speak').classList.remove('busy'), 4000);
    if (VOICE[p.id] && !p.old) play('audio/v/' + p.id + '_' + VOICE[p.id] + '.mp3', old); else old();
  }
  // رسالة قصيرة أسفل الشاشة (للمايك والسماعة)
  let mt = null;
  function say(msg, link) {
    const t = $('toast'); t.innerHTML = `<span>${msg}</span>` + (link ? `<a href="${link[1]}" target="_blank" rel="noopener" style="margin-inline-start:auto;color:var(--y);font-weight:700;white-space:nowrap;text-decoration:none">${link[0]}</a>` : '');
    t.classList.add('on'); clearTimeout(mt); clearTimeout(tt); mt = setTimeout(() => t.classList.remove('on'), link ? 5000 : 3000);
  }
  const WA_VOICE = () => ['دز فويس', `https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، رح ادزلكم فويس بطلبي')}`];
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const INAPP = /FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|; wv\)/i.test(navigator.userAgent);
  let rec = null, recTimer = null, heard = '';
  function micOff() { clearTimeout(recTimer); $('mic').classList.remove('rec'); $('mic').setAttribute('aria-pressed', 'false'); $('q').placeholder = 'دوّر على قطعة… أو اضغط المايك'; }
  function listen(lang) {
    if (rec) { try { rec.stop(); } catch (e) { /* */ } return; }
    if (!SR || INAPP) { say(INAPP ? 'البحث بالصوت ما يشتغل داخل هذا التطبيق. افتح الموقع بكروم، أو' : 'متصفحك ما يدعم البحث بالصوت، تگدر', WA_VOICE()); return; }
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') { say('البحث بالصوت يحتاج رابط الموقع الآمن https'); return; }
    const r = new SR(); rec = r; heard = '';
    r.lang = typeof lang === 'string' ? lang : 'ar-IQ'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    $('mic').classList.add('rec'); $('mic').setAttribute('aria-pressed', 'true'); $('q').value = ''; $('q').placeholder = 'احجي هسه… مثلاً طرمبة بنزين سوناتا';
    r.onresult = (ev) => { let t = ''; for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; t = t.replace(/\s+/g, ' ').trim(); if (!t) return; heard = t; $('q').value = t; setQ(t); };
    r.onerror = (ev) => {
      const er = ev && ev.error;
      if (er === 'language-not-supported' && r.lang !== 'ar-SA') { rec = null; micOff(); setTimeout(() => listen('ar-SA'), 50); r.onend = null; return; }
      if (er === 'not-allowed' || er === 'service-not-allowed') say('لازم تسمح للمايك: من إعدادات المتصفح ← الموقع ← المايكروفون. أو', WA_VOICE());
      else if (er === 'no-speech') say('ما سمعنا صوت، اضغط المايك واحجي مرة ثانية');
      else if (er === 'network') say('البحث بالصوت يحتاج نت، جرب مرة ثانية');
      else if (er === 'audio-capture') say('ما لگينا مايك بجهازك. تگدر', WA_VOICE());
      else if (er && er !== 'aborted') say('ما اشتغل المايك هسه، جرب مرة ثانية');
    };
    r.onend = () => { rec = null; micOff(); if (heard) { $('q').blur(); $('sugg').hidden = true; toList(); } };
    recTimer = setTimeout(() => { try { r.stop(); } catch (e) { /* */ } }, 9000);
    try { r.start(); } catch (e) { rec = null; micOff(); say('ما اشتغل المايك هسه، جرب مرة ثانية'); }
  }

  // ===== المساعد =====
  async function askAI(q) {
    if (!C.agentUrl || !q) return;
    S.ai = { q, loading: true }; $('q').blur(); $('sugg').hidden = true; render(); toList();
    try {
      const r = await fetch(C.agentUrl.replace(/\/$/, '') + '/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q }) });
      const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error || r.status);
      S.ai = { q, ids: (j.ids || []).map(String), reply: j.reply || '' };
    } catch (e) { S.ai = { q, ids: null, reply: 'المساعد مشغول هسه، جرّب بعد شوية أو اسألنا على الواتساب.' }; }
    if (S.q.trim() === q) render();
  }
  const missSent = new Set(); let missT = null;
  function logMiss(q) {
    if (!C.searchLogUrl || !C.searchLogEntry) return;
    clearTimeout(missT);
    missT = setTimeout(() => { if (q.length < 3 || missSent.has(q) || q !== S.q.trim()) return; missSent.add(q); try { const fd = new FormData(); fd.append(C.searchLogEntry, q); fetch(C.searchLogUrl, { method: 'POST', mode: 'no-cors', body: fd }); } catch (e) {} }, 2500);
  }

  // ===== الصق قائمتك =====
  const toW = (s) => String(s).replace(/[٠-٩]/g, (d) => AR.indexOf(d));
  const parseLine = (raw, numbered) => {
    let s = toW(raw).replace(/^[\s•·*▪●\-–]+/, '').trim(); if (numbered) s = s.replace(/^\d{1,3}\s*[.)\-–]\s*/, '');
    let q = 1, m;
    if ((m = s.match(/^(.*?)[\s]*(?:[×xX*]|عدد|العدد)\s*:?\s*(\d{1,3})\s*(?:حبه|حبة|حبات|قطعه|قطعة|قطع)?\s*$/))) { s = m[1]; q = +m[2]; }
    else if ((m = s.match(/^(.*?)\s+(\d{1,3})\s*(?:حبه|حبة|حبات|قطعه|قطعة|قطع)\s*$/))) { s = m[1]; q = +m[2]; }
    else if ((m = s.match(/^(.*\D)\s*[-–]\s*(\d{1,3})\s*$/))) { s = m[1]; q = +m[2]; }
    else if ((m = s.match(/^(\d{1,3})\s*(?:[×xX*\-–]|حبه|حبة|قطعه|قطعة)?\s+(.*\S.*)$/)) && /\p{L}/u.test(m[2])) { q = +m[1]; s = m[2]; }
    return { text: s.replace(/[\s\-–:،,]+$/, '').trim(), q: Math.max(1, Math.min(999, q || 1)) };
  };
  const bestMatch = (text) => { const r = rankQuery(text); if (!r) return null; let best = null, bh = 0, bs = 0; products.forEach((p) => { const v = r.res.get(p.id); if (v && v.hit >= r.need && v.core >= r.core && (v.hit > bh || (v.hit === bh && v.sc > bs))) { best = p; bh = v.hit; bs = v.sc; } }); return best; };
  let pasteRows = [];
  function matchPaste() {
    const lines = $('lTxt').value.split(/\n+/).map((x) => x.trim()).filter((x) => /\p{L}/u.test(x));
    const numbered = lines.length > 1 && lines.slice(0, 3).every((x, i) => new RegExp('^\\s*' + (i + 1) + '\\s*[.)\\-–]').test(toW(x)));
    pasteRows = lines.map((raw) => { const { text, q } = parseLine(raw, numbered); return { raw: text || raw, q, p: text ? bestMatch(text) : null }; });
    if (!pasteRows.length) { $('lRes').innerHTML = '<p class="note">الصق القائمة أول.</p>'; return; }
    const ok = pasteRows.filter((r) => r.p).length;
    $('lRes').innerHTML = `<p class="note" style="margin-bottom:8px">لگينا ${arN(ok)} من ${arN(pasteRows.length)}. شيل الصح من أي سطر ما تريده.</p>` + pasteRows.map((r, i) => r.p
      ? `<label class="prow"><input type="checkbox" data-pi="${i}" checked>${img(r.p.pid, 'tiny', 44, 44)}<span class="t"><b>${esc(r.p.name)}</b><small>كتبت: ${esc(r.raw)} · ${fmt(r.p) ? fmt(r.p) + ' د.ع' : 'السعر عند الاستفسار'}</small></span><b class="num">× ${arN(r.q)}</b></label>`
      : `<label class="prow miss"><input type="checkbox" data-pi="${i}" checked><span class="t"><b>${esc(r.raw)}</b><small>ما لگيناها، تنرسل كنص ويا الطلب</small></span><b class="num">× ${arN(r.q)}</b></label>`).join('');
    $('lGo').textContent = 'أضف للسلة'; $('lGo').dataset.ready = '1';
  }
  function addPaste() {
    document.querySelectorAll('#lRes [data-pi]').forEach((c) => { const r = pasteRows[+c.dataset.pi]; if (!c.checked) return; if (r.p) cart[r.p.id] = (cart[r.p.id] || 0) + r.q; else extras.push(r.q > 1 ? `${r.raw} × ${r.q}` : r.raw); });
    saveCart(); saveExtras(); $('lTxt').value = ''; $('lRes').innerHTML = ''; $('lGo').textContent = 'طابق القائمة'; delete $('lGo').dataset.ready;
    closeSheets(); render(); renderBar(); openCart();
  }

  // ===== الأحداث =====
  const toList = () => { const y = $('listHead').getBoundingClientRect().top + scrollY - $('q').closest('.head').offsetHeight - 8; if (scrollY > y + 40 || scrollY < y - 40) scrollTo({ top: y, behavior: 'smooth' }); };
  let qt = null;
  const setQ = (v) => { S.q = v; S.shown = PAGE; S.ai = null; $('clr').hidden = !v; clearTimeout(qt); qt = setTimeout(render, 120); };
  $('q').addEventListener('input', (e) => setQ(e.target.value));
  $('q').addEventListener('focus', () => { if (S.q.trim()) render(); });
  $('q').addEventListener('blur', () => setTimeout(() => { $('sugg').hidden = true; }, 180));
  $('q').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('q').blur(); $('sugg').hidden = true; toList(); } });
  $('sugg').addEventListener('pointerdown', (e) => e.preventDefault());
  $('clr').onclick = () => { $('q').value = ''; setQ(''); $('q').focus(); };
  $('mic').onclick = () => listen();
  $('sort').onchange = (e) => { S.sort = e.target.value; S.shown = PAGE; render(); };
  const VIEW_I = { grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h16"/></svg>', list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></svg>' };
  const setView = (v) => { $('grid').classList.toggle('list', v === 'list'); $('view').innerHTML = VIEW_I[v]; $('view').setAttribute('aria-label', v === 'list' ? 'عرض بالصور' : 'عرض كقائمة'); st('albaron_view', v); };
  setView(st('albaron_view') === 'list' ? 'list' : 'grid');
  $('view').onclick = () => setView($('grid').classList.contains('list') ? 'grid' : 'list');
  $('cartbar').onclick = openCart; $('cartTop').onclick = openCart;
  addEventListener('scroll', () => { $('head').classList.toggle('sc', scrollY > 8); }, { passive: true });
  $('waPhoto').href = `https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، رح ادزلكم صورة القطعة اللي احتاجها')}`;
  $('waVoice').href = `https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، رح ادزلكم فويس بطلبي')}`;
  $('pasteOpen').onclick = () => { openSheet('lSheet'); setTimeout(() => $('lTxt').focus(), 250); };
  $('lGo').onclick = () => ($('lGo').dataset.ready ? addPaste() : matchPaste());
  $('lTxt').oninput = () => { if ($('lGo').dataset.ready) { delete $('lGo').dataset.ready; $('lGo').textContent = 'طابق القائمة'; } };
  $('pInc').onclick = () => { S.qty++; $('pQty').textContent = arD(S.qty); };
  $('pDec').onclick = () => { S.qty = Math.max(1, S.qty - 1); $('pQty').textContent = arD(S.qty); };
  $('pAdd').onclick = () => { const id = S.sel; add(id, S.qty); added(id, S.qty); closeSheets(); };
  $('speak').onclick = speak;
  $('shareP').onclick = async () => {
    const p = byId.get(S.sel); if (!p) return; const url = `${BASE}/p/${p.id}.html`; const text = `${p.name}${fmt(p) ? ' — ' + fmt(p) + ' د.ع' : ''} | وكالة البارون`;
    try { if (navigator.share) { await navigator.share({ title: p.name, text, url }); return; } } catch (e) { return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank');
  };
  $('pImg').onclick = () => { const z = document.createElement('div'); z.className = 'zoom'; z.innerHTML = `<img src="${$('pImg').src}" alt=""><button aria-label="سد">${ico(I.x, 2)}</button>`; z.onclick = () => z.remove(); document.body.appendChild(z); };
  CF.forEach((k) => $(k).addEventListener(k === 'custCity' ? 'change' : 'input', () => { st('albaron_cust', Object.fromEntries(CF.map((x) => [x, $(x).value.trim()]))); renderCart(); }));
  { const c = st('albaron_cust') || {}; CF.forEach((k) => { if (c[k]) $(k).value = c[k]; }); }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button,a,.sheet'); if (!t) return;
    if (t.classList.contains('sheet')) { if (e.target === t) closeSheets(); return; }
    const d = t.dataset;
    if (d.close != null) return closeSheets();
    if (d.cat) { S.cat = d.cat; S.shown = PAGE; renderNav(); render(); toList(); return; }
    if (d.car) { S.car = d.car; S.shown = PAGE; st('albaron_car', S.car); renderNav(); render(); return; }
    if (d.open) { $('sugg').hidden = true; openProduct(d.open); return; }
    if (d.all) { $('q').blur(); $('sugg').hidden = true; toList(); return; }
    if (d.add) { add(d.add, 1); added(d.add, 1); return; }
    if (d.inc) { add(d.inc, 1); return; }
    if (d.dec) { add(d.dec, -1); return; }
    if (d.pic) { $('pImg').src = IMG(d.pic, 'big'); document.querySelectorAll('#pThumbs button').forEach((b) => b.setAttribute('aria-pressed', b === t)); return; }
    if (d.ai) { askAI(S.q.trim()); return; }
    if (d.xadd) { const v = S.q.trim(); if (v && !extras.includes(v)) { extras.push(v); saveExtras(); renderBar(); render(); } return; }
    if (d.xdel != null) { extras.splice(+d.xdel, 1); saveExtras(); renderBar(); renderCart(); return; }
    if (d.reorder != null) { const o = getHist()[+d.reorder]; if (!o) return; cart = {}; o.items.forEach(([k, q]) => { if (byId.has(k)) cart[k] = q; }); saveCart(); renderBar(); renderCart(); render(); return; }
    if (d.send) { saveHistory(); setTimeout(() => { code = orderCode(); renderCart(); }, 1500); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheets(); });
  window.addEventListener('popstate', route);
  $('callTop').href = 'tel:+' + WA;
  const regSW = () => { if ('serviceWorker' in navigator) navigator.serviceWorker.register(SW_URL, SW_OPT).catch(() => {}); };

  function renderHero() {
    const want = ['77', '228', '10'];
    let ps = want.map((k) => byId.get(k)).filter((p) => p && !masked(p.pid));
    if (ps.length < 3) ps = ps.concat(products.filter((p) => p.available && !masked(p.pid) && !ps.includes(p)).slice(0, 3 - ps.length));
    $('heroPics').innerHTML = ps.slice(0, 3).map((p, i) => `<img src="${IMG(p.pid, i === 1 ? 'mid' : 'tiny')}" alt="" width="320" height="400"${i === 1 ? ' fetchpriority="high"' : ''}>`).join('');
    $('faces').innerHTML = products.filter((p) => p.available && !masked(p.pid)).slice(3, 7).map((p) => img(p.pid, 'tiny', 32, 32)).join('');
    $('pcount').textContent = '+' + arN(Math.floor(products.length / 100) * 100);
    const b = products.find((p) => p.id === '89') || products.find((p) => p.available && !masked(p.pid));
    if (b) $('bandImg').src = IMG(b.pid, 'mid');
  }
  const drawAll = () => { renderHero(); renderNav(); render(); renderBar(); };
  load().then(() => { drawAll(); if (io) io.observe($('sentinel')); route(); setTimeout(regSW, 1500);
    sheetNet.then((t) => { if (!t || !/^\S/.test(t)) return; try { localStorage.setItem(SHEET_K, t); } catch (e) { /* */ } if (t !== usedSheet) load(t).then(drawAll).catch(() => {}); }); })
    .catch(() => { $('grid').innerHTML = '<div class="empty">ما گدرنا نحمّل القطع. تأكد من النت وحدّث الصفحة.</div>'; });
})();
