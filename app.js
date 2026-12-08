(() => {
  const C = window.ALBARON_CONFIG || {};
  const R = 'تحتاج مراجعة';
  const PARTS = 20;
  const BASE = 'https://albaron-iq.github.io';
  const GROUPS = (C.groups && C.groups.length ? C.groups : [{ id: 'u', name: 'المتحدة كروب', whatsapp: '9647760076757', show: '0776 007 6757' }, { id: 's', name: 'السنك كروب', whatsapp: '9647710000852', show: '0771 000 0852' }]);
  const $ = (id) => document.getElementById(id);
  const GEAR = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#8E6D2E" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase()
    .replace(/[گک]/g, 'ك').replace(/چ/g, 'ج').replace(/پ/g, 'ب').replace(/ڤ/g, 'ف').replace(/ژ/g, 'ز').replace(/ی/g, 'ي')
    .replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  // أسماء مختلفة لنفس القطعة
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
  const expand = (tok) => { const g = SYN.find((x) => x.some((w) => w.startsWith(tok) || tok.startsWith(w))); return g ? [tok, ...g] : [tok]; };

  // نوع السيارة من اسم القطعة
  const MAKES = [
    ['هيونداي', ['هيونداي', 'هونداي', 'سوناتا', 'النترا', 'النتره', 'اكسنت', 'توسان', 'سنتافي', 'سنتافيا', 'ازيرا', 'فيرنا', 'i10', 'i20', 'h1', 'جينسس']],
    ['كيا', ['كيا', 'سبورتج', 'سبورتاج', 'اوبتما', 'ريو', 'سيراتو', 'بيكانتو', 'سورينتو', 'سورنتو', 'كادينزا', 'موهافي', 'كارنفال']],
    ['سايبا', ['سايبا', 'برايد', 'تيبا']], ['سمند وإيران خودرو', ['سمند']],
    ['تويوتا', ['تويوتا', 'كامري', 'كورولا', 'كورلا', 'لاندكروز', 'هايلكس', 'هايلوكس', 'يارس', 'افالون', 'برادو', 'راف فور', 'فورتشنر', 'كراون']],
    ['نيسان', ['نيسان', 'صني', 'سني', 'التيما', 'باترول', 'ماكسيما', 'تيدا', 'نافارا']],
    ['شيفروليت', ['شيفروليت', 'شفرليت', 'شوفرليت', 'شفر', 'كروز', 'ماليبو', 'كابتيفا', 'افيو', 'اوبترا', 'سلفرادو', 'تاهو', 'ترافيرس']],
    ['ميتسوبيشي', ['ميتسوبيشي', 'متسوبيشي', 'باجيرو', 'لانسر', 'اوتلاندر']], ['فورد', ['فورد', 'توروس', 'اكسبلورر', 'فيوجن', 'رينجر']],
    ['هوندا', ['هوندا', 'اكورد', 'سيفيك']], ['صينية (شيري، جيلي، BYD…)', ['شيري', 'جيلي', 'byd', 'بي واي دي', 'جانجان', 'شانجان', 'جاك', 'هافال', 'jac', 'ام جي']],
    ['بيجو ورينو', ['بيجو', 'رينو', 'لوكان']], ['دوج وجيب وكرايسلر', ['دوج', 'دودج', 'جيب', 'شيروكي', 'كرايسلر', 'gmc', 'جمس', 'يوكن']],
    ['لوريات وشاحنات', ['لوري', 'لوريات', 'مرسيدس', 'فولفو', 'هينو', 'شاحنه', 'قلاب']]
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
    'بودي وإكسسوارات': '<path d="M3 16v-3l2-5h14l2 5v3"/><path d="M3 16h18v2H3z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
    'ناقل حركة وكلج': '<circle cx="6" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v10M12 7v10M18 7v5H6"/>',
    'عدد وأدوات': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z"/>',
    'أخرى': '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
    'تحتاج مراجعة': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7v.5M12 17h.01"/>'
  };
  const CAR = '<path d="M3 16v-3l2-5h14l2 5v3"/><path d="M3 16h18v2H3z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>';
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  let products = [];
  let dups = {};
  const state = { cat: 'الكل', car: 'الكل', brand: 'الكل', q: '', sel: null, qty: 1, limit: 40, sort: 'new', ai: null };
  // ===== المساعد الذكي (وكيل Cloudflare + Gemini) =====
  async function askAI(q) {
    if (!C.agentUrl || !q) return;
    state.ai = { q, loading: true }; try { $('q').blur(); $('sugg').hidden = true; } catch (e) {} render(); $('count').scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const r = await fetch(C.agentUrl.replace(/\/$/, '') + '/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q }) });
      const j = await r.json();
      if (!r.ok || j.error) throw new Error(j.error || r.status);
      state.ai = { q, ids: (j.ids || []).map(String), reply: j.reply || '' };
    } catch (e) { state.ai = { q, ids: null, reply: 'المساعد مشغول هسه، جرّب بعد شوية أو اسألنا على الواتساب.' }; }
    if (state.q.trim() === q) { render(); $('count').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  let extras = []; try { extras = JSON.parse(localStorage.getItem('albaron_extra') || '[]'); } catch (e) { extras = []; }
  const saveExtras = () => { try { localStorage.setItem('albaron_extra', JSON.stringify(extras)); } catch (e) {} };
  const BRANDS = [['NGK', ['ngk']], ['Champion', ['champion', 'شامبيون']], ['DIMA', ['dima', 'ديما']], ['Mobis', ['mobis', 'موبيس']], ['ACDelco', ['acdelco', 'ديلكو']], ['Niles', ['niles', 'نلز']], ['Hi-Q', ['hi q', 'hiq', 'هايكيو']], ['Denso', ['denso', 'دنسو']], ['Bosch', ['bosch', 'بوش']], ['Valeo', ['valeo', 'فاليو']], ['Osram', ['osram', 'اوسرام']], ['Philips', ['philips', 'فيليبس']], ['Mann', ['mann']], ['Varta', ['varta', 'فارتا']], ['Baron', ['baron']], ['Mando', ['mando', 'ماندو']], ['KYB', ['kyb']], ['Gates', ['gates']], ['Sankei', ['sankei', 'سانكي']], ['Koyo', ['koyo', 'كويو']], ['NTN', ['ntn']], ['Lochan', ['lochan']], ['Tungsram', ['tungsram']], ['Hyundai/Kia أصلي', ['hyundai kia', 'اصلي hyundai']]];
  const brandsOf = (name) => { const t = ' ' + norm(name) + ' '; return BRANDS.filter(([, ks]) => ks.some((k) => t.includes(' ' + norm(k) + ' ') || t.includes(' ' + norm(k)))).map(([b]) => b); };
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('albaron_cart') || '{}') || {}; } catch (e) { cart = {}; }
  const saveCart = () => { try { localStorage.setItem('albaron_cart', JSON.stringify(cart)); } catch (e) {} };
  const arN = (n) => Number(n).toLocaleString('en-US').replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/,/g, '٬');
  const arS = (s) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/(\S),(\S)/g, '$1٬$2');
  const arD = (s) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const fmt = (p) => { const n = Number(String(p.price || '').replace(/[^\d]/g, '')); return n ? arN(n) + ' د.ع' : ''; };
  // عمر المنشور تقريباً من رقم صورة الفيسبوك (مرجع: منشور 5/12/2026)
  const ASOF = Date.UTC(2026, 11, 5, 5, 48), AID = 122186213, APD = 130, OLD_DAYS = 60;
  const postAge = (pid) => { const k = Number(String(pid || '').slice(0, 9)); return k ? (Date.now() - ASOF) / 864e5 + (AID - k) / APD : 0; };
  const priceHtml = (p) => fmt(p) ? `<span class="price">${fmt(p)}${p.old ? '<small class="oldp">سعر قديم</small>' : ''}</span>` : '<span class="price ask">السعر عند الاستفسار</span>';
  let NOP = new Set(), OLDP = new Set();
  const IM = (x, big) => (OLDP.has(String(x)) && NOP.has(String(x)) ? (big ? 'nop/' : 'nopt/') : (big ? 'img/' : 'thumb/')) + x + '.jpg';
  const thumb = (p) => `<img src="${IM(p.pid, 0)}" alt="" loading="lazy" decoding="async" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${IM(p.pid, 1)}'}else{this.style.display='none'}">`;

  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const head = (rows.shift() || []).map((h) => h.trim());
    return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  }
  const yes = (v) => /^(نعم|اي|ايه|1|yes|true|✓|✔)$/i.test(String(v || '').trim());
  const no = (v) => /^(لا|كلا|0|no|false|نفد|نافد|غير متوفر)$/i.test(String(v || '').trim());

  async function load() {
    try {
      const v = C.dataVersion || 1;
      const get = (u) => fetch(u + '?v=' + v).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
      const [items, ...parts] = await Promise.all([get('data/items.json'), ...Array.from({ length: PARTS }, (_, i) => get(`data/parts/part_${String(i + 1).padStart(2, '0')}.json`).catch(() => []))]);
      const pid = {}; items.forEach((it) => { pid[it.n] = it.pid; });
      const edits = await get('data/edits.json').catch(() => ({}));
      dups = await get('data/dups.json').catch(() => ({}));
      NOP = new Set(await get('data/nop.json').catch(() => []));
      fetch('data/voice.json?t=' + Date.now()).then((r) => r.json()).then((j) => { VOICE = j || {}; }).catch(() => {});
      // تعديلات الموظفين من جدول Google
      if (C.sheetCsvUrl) {
        try {
          const rows = parseCSV(await (await fetch(C.sheetCsvUrl + (C.sheetCsvUrl.includes('?') ? '&' : '?') + 't=' + Date.now())).text());
          rows.forEach((r) => {
            const n = String(r['رقم'] || '').trim(); if (!n) return;
            const e = edits[n] = edits[n] || {};
            if (r['الاسم']) e.name = r['الاسم'];
            if (r['السعر'] !== undefined && r['السعر'] !== '') e.price = r['السعر'].replace(/[^\d]/g, '');
            if (r['التصنيف']) e.category = r['التصنيف'];
            if (r['متوفر'] !== undefined && r['متوفر'] !== '') e.available = !no(r['متوفر']);
            if (yes(r['مخفي'])) e.hidden = true;
            if (yes(r['عرض'])) e.offer = true;
            if (r['تم التأكد'] !== undefined && yes(r['تم التأكد'])) { e.review = false; e.confirmed = true; }
          });
        } catch (err) { /* إذا الجدول ما اشتغل نكمل بالبيانات الأصلية */ }
      }
      products = parts.flat().filter((r) => r && r.kind !== 'promo' && pid[r.n]).map((r) => {
        const e = edits[String(r.n)] || {};
        const review = e.review !== undefined ? e.review : !!r.review;
        const name = e.name || r.name || 'قطعة بدون اسم';
        const category = e.category || r.category || 'أخرى';
        return { id: String(r.n), pid: pid[r.n], name, price: e.price !== undefined ? e.price : r.price, category, review, offer: !!e.offer, old: !e.confirmed && postAge(pid[r.n]) > OLD_DAYS,
          available: e.available !== false, hidden: !!e.hidden, cars: makesOf(name), key: norm(name + ' ' + category + ' ' + r.n) };
      }).filter((p) => !p.hidden).sort((a, b) => (a.pid === b.pid ? 0 : (BigInt(b.pid) > BigInt(a.pid) ? 1 : -1)));
    } catch (err) {
      $('grid').innerHTML = '<div class="empty">ما كدرنا نحمّل المنتجات. تأكد من النت وحدّث الصفحة.</div>';
      return;
    }
    for (const k of Object.keys(cart)) if (!products.find((p) => p.id === k)) delete cart[k];
    products.forEach((p) => { p.brands = brandsOf(p.name); });
    OLDP = new Set();
    products.forEach((p) => { if (p.old) { p.oldPrice = p.price; p.price = ''; OLDP.add(String(p.pid)); (dups[p.id] || []).forEach((x) => OLDP.add(String(x))); } });
    try { const sc = localStorage.getItem('albaron_car'); if (sc && products.some((p) => p.cars.includes(sc))) state.car = sc; } catch (e) {}
    render(); renderCart(); route();
  }

  const matches = (p) => {
    if (state.cat === R ? !p.review : (state.cat === 'عروض' ? !p.offer : (state.cat !== 'الكل' && p.category !== state.cat))) return false;
    if (state.car !== 'الكل' && !p.cars.includes(state.car)) return false;
    if (state.brand !== 'الكل' && !(p.brands || []).includes(state.brand)) return false;
    return true;
  };

  // ===== بحث ذكي: يتحمل الأغلاط والكلمات الزايدة ويرتب بالأقرب =====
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
    const num = /^\d+$/.test(t);
    const syn = num ? [] : SYN.filter((g) => g.some((w) => w === t || (t.length >= 3 && (w.startsWith(t) || t.startsWith(w))))).flat().filter((x) => !x.includes(' ')).map(stripAl).filter((x) => x.length >= 2);
    const k = num ? 0 : t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
    const pre = (w) => w.startsWith(t) && (t.length >= 4 || w.length - t.length <= 2);
    const m = new Map();
    for (const w of VOC) {
      let s = 0;
      if (w === t) s = 3;
      else if (pre(w)) s = 2.6;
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
    const maps = toks.map(tokScores); const res = new Map();
    const rows = [], df = toks.map(() => 0);
    products.forEach((p) => {
      const bs = toks.map((t, i) => { let b = 0; for (const w of p.words) { const v = maps[i].get(w); if (v > b) b = v; } if (!b && /\d/.test(t) && p.key.includes(t)) b = 3; if (b) df[i]++; return b; });
      if (bs.some(Boolean)) rows.push([p, bs]);
    });
    const idf = df.map((d) => Math.log(1 + products.length / (d || 1)));
    rows.forEach(([p, bs]) => {
      let hit = 0, sc = 0, core = 0;
      bs.forEach((b, i) => { if (!b) return; const wt = MK.has(toks[i]) ? 0.6 : 1; hit++; sc += b * wt * idf[i]; if (wt === 1) core++; });
      res.set(p.id, { hit, sc, core });
    });
    return { res, need: toks.length <= 2 ? toks.length : Math.ceil(toks.length * 0.6), core: toks.filter((t) => !MK.has(t)).length };
  };

  const card = (p) => `
      <article class="card${p.available ? '' : ' oos'}">
        <button class="thumb" data-open="${esc(p.id)}" aria-label="${esc(p.name)}">${thumb(p)}${p.available ? '' : '<span class="out">نفد</span>'}${p.offer ? '<span class="off">عرض</span>' : ''}${state.car !== 'الكل' && p.cars.includes(state.car) ? `<span class="fit">✓ يركب على ${esc(state.car)}</span>` : ''}</button>
        <div class="info">
          <div class="cat"><span>${esc(p.category)}</span><span class="pn">رقم ${arD(esc(p.id))}</span></div>
          <div class="name">${esc(p.name)}</div>
          <div class="row">${priceHtml(p)}${cart[p.id] ? `<div class="cstep"><button data-dec="${esc(p.id)}" aria-label="أقل">−</button><span>${cart[p.id]}</span><button data-inc="${esc(p.id)}" aria-label="أكثر">+</button></div>` : `<button class="add" data-add="${esc(p.id)}" aria-label="أضف ${esc(p.name)} للقائمة">+</button>`}</div>
        </div>
      </article>`;

  function render() {
    const counts = {}; let rev = 0, off = 0;
    products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; if (p.review) rev++; if (p.offer) off++; });
    const cats = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    const all = [['الكل', products.length], ...(off ? [['عروض', off]] : []), ...cats.map((c) => [c, counts[c]])];
    const repOf = (c) => products.find((p) => p.category === c && p.available && !p.review) || products.find((p) => p.category === c);
    $('chips').innerHTML = all.map(([c]) => { const r = (c === 'الكل' || c === 'عروض') ? null : repOf(c); return `<button class="ctile${c === state.cat ? ' on' : ''}" data-cat="${esc(c)}"><span class="cimg${r ? '' : ' ic'}">${r ? thumb(r) : svg(IC[c] || IC['أخرى'])}</span><b>${esc(c === 'الكل' ? 'كل الأقسام' : c)}</b></button>`; }).join('');
    const carCount = {}; products.forEach((p) => p.cars.forEach((c) => { carCount[c] = (carCount[c] || 0) + 1; }));
    const cars = MAKES.map(([m]) => m).filter((m) => carCount[m]);
    $('cars').innerHTML = [['الكل', 'كل السيارات', products.length], ...cars.map((m) => [m, m, carCount[m]])].map(([v, l, n]) => `<button class="tile${v === state.car ? ' on' : ''}" data-car="${esc(v)}">${svg(v === 'الكل' ? IC['الكل'] : CAR)}${esc(l)}<small>${n}</small></button>`).join('');
    const bc = {}; products.forEach((p) => (p.brands || []).forEach((b) => { bc[b] = (bc[b] || 0) + 1; }));
    const brs = BRANDS.map(([b]) => b).filter((b) => (bc[b] || 0) >= 3);
    $('brandsSec').hidden = brs.length < 2;
    $('brands').innerHTML = ['الكل', ...brs].map((b) => `<button class="tile${b === state.brand ? ' on' : ''}" data-brand="${esc(b)}">${esc(b === 'الكل' ? 'كل الماركات' : b)}</button>`).join('');
    $('fCar').innerHTML = [['الكل', 'الكل'], ...cars.map((m) => [m, m])].map(([v, l]) => `<option value="${esc(v)}"${v === state.car ? ' selected' : ''}>${esc(l)}</option>`).join('');
    $('fBrand').innerHTML = ['الكل', ...brs].map((b) => `<option value="${esc(b)}"${b === state.brand ? ' selected' : ''}>${esc(b)}</option>`).join('');
    const plain = state.cat === 'الكل' && state.car === 'الكل' && state.brand === 'الكل' && !state.q.trim();
    const offs = products.filter((p) => p.offer && p.available);
    $('offersSec').hidden = !(plain && offs.length);
    if (plain && offs.length) $('offersRow').innerHTML = offs.slice(0, 16).map((p) => `<button class="fcard" data-open="${esc(p.id)}">${thumb(p)}<span>${esc(p.name)}</span><b>${fmt(p) || 'استفسر'}</b></button>`).join('');
    $('fresh').hidden = !plain;
    if (plain) $('freshRow').innerHTML = products.filter((p) => !p.review).slice(0, 12).map((p) => `<button class="fcard" data-open="${esc(p.id)}">${thumb(p)}<span>${esc(p.name)}</span><b>${fmt(p) || 'استفسر'}</b></button>`).join('');
    const pv = (p) => Number(String(p.price || '').replace(/[^\d]/g, '')) || 0;
    let list = products.filter(matches); let near = false;
    const rq = state.q.trim() ? rankQuery(state.q) : null;
    if (rq) {
      let L = list.filter((p) => { const r = rq.res.get(p.id); return r && r.hit >= rq.need; });
      if (!L.length) { L = list.filter((p) => rq.res.has(p.id)); near = L.length > 0; }
      L.sort((a, b) => { const x = rq.res.get(a.id), y = rq.res.get(b.id); return (y.hit - x.hit) || (y.sc - x.sc); });
      list = L;
    }
    const ai = rq && state.ai && state.ai.q === state.q.trim() ? state.ai : null;
    if (ai && ai.ids && ai.ids.length) { const byId = new Map(products.map((p) => [p.id, p])); list = ai.ids.map((i) => byId.get(i)).filter(Boolean); near = false; }
    if (state.sort !== 'new') list = list.slice().sort((a, b) => { const x = pv(a), y = pv(b); if (!x || !y) return (!x) - (!y); return state.sort === 'lo' ? x - y : y - x; });
    const shown = list.slice(0, state.limit);
    $('count').textContent = plain ? 'كل القطع' : (near ? `قطع قريبة من بحثك (${arN(list.length)})` : (list.length ? `${arN(list.length)} قطعة` : 'ما لگينا نتيجة'));
    if (rq && (near || !list.length)) logMiss(state.q);
    showSugg(list);
    const qx = state.q.trim(); const inX = extras.includes(qx);
    const aiHtml = !rq || !C.agentUrl ? '' : (ai && ai.loading ? '<div class="aibox"><span class="aispin"></span> المساعد دا يدوّر على طلبك…</div>'
      : ai ? `<div class="aibox"><b><svg class="aiic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>المساعد:</b> ${esc(ai.reply || (ai.ids && ai.ids.length ? 'هذني القطع اللي تطابق طلبك.' : 'ما لگيناها بالموقع، اسألنا على الواتساب.'))}</div>`
      : `<button type="button" class="aibtn" data-ai="1"><svg class="aiic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>${near || !list.length ? 'ما لگيتها؟' : 'مو هذا اللي تريده؟'} اسأل المساعد</button>`);
    const miss = rq && (near || !list.length) && !(ai && ai.ids && ai.ids.length) ? `<div class="missbox"><span>ما لگينا <b>«${esc(qx)}»</b> بالضبط بالموقع.${list.length ? ' هذني أقرب القطع إلها.' : ''} نگدر نوفرها لك: أضفها لطلبك وتوصلنا وية القائمة.</span><button type="button" data-xadd="1" class="${inX ? 'done' : ''}">${inX ? '✓ انضافت لطلبك' : 'أضف «' + esc(qx) + '» لطلبي'}</button></div>` : '';
    $('grid').innerHTML = aiHtml + miss + (list.length ? shown.map(card).join('') + (list.length > shown.length ? `<button class="more" data-more="1">عرض المزيد (${list.length - shown.length})</button>` : '')
      : '');
  }

  function showSugg(list) {
    const box = $('sugg'); if (!box) return;
    if (document.activeElement !== $('q') || state.q.trim().length < 2) { box.hidden = true; return; }
    box.innerHTML = list.length ? list.slice(0, 6).map((p) => `<button class="sg" data-open="${esc(p.id)}">${thumb(p)}<span><b>${esc(p.name)}</b><small>${fmt(p) || 'السعر عند الاستفسار'}</small></span></button>`).join('')
      + (list.length > 6 ? `<button class="sg all" data-all="1">عرض كل النتائج (${list.length})</button>` : '')
      : '<div class="sg none">ما لگينا شي قريب. جرّب اسم ثاني أو دز اسمها على الواتساب.</div>';
    if (C.agentUrl) box.innerHTML = '<button class="sg aisg" data-ai="1"><svg class="aiic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>ما لگيت اللي تريده؟ اسأل المساعد</button>' + box.innerHTML;
    box.hidden = false;
  }

  function orderCode() {
    const d = new Date(); const pad = (x) => String(x).padStart(2, '0');
    return `BR-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  let code = orderCode();
  let lastOrder = null;

  function renderCart() {
    const ids = Object.keys(cart); const count = ids.reduce((a, k) => a + cart[k], 0);
    $('badge').hidden = !(count + extras.length); $('badge').textContent = arN(count + extras.length);
    $('bar').style.display = (count || extras.length) ? 'flex' : 'none';
    $('cartList').innerHTML = ids.length ? ids.map((k) => {
      const p = products.find((x) => x.id === k); if (!p) return '';
      return `<div class="citem"><div class="ci">${thumb(p)}</div>
        <div class="cn"><b>${esc(p.name)}</b><small>رقم ${arD(esc(p.id))} · ${fmt(p) ? fmt(p) + ' للقطعة' : 'السعر عند الاستفسار'}</small></div>
        <div class="mini"><button data-dec="${esc(k)}" aria-label="أقل">−</button><span>${arD(cart[k])}</span><button data-inc="${esc(k)}" aria-label="أكثر">+</button></div></div>`;
    }).join('') + (extras.length ? '<div class="xhead">من قائمتك وما لگيناها بالموقع (تنرسل كنص وية الطلب):</div>' + extras.map((x, i) => `<div class="xitem"><span>${esc(x)}</span><button data-xdel="${i}" aria-label="حذف">✕</button></div>`).join('') : '')
      : (extras.length ? '<div class="xhead">من قائمتك وما لگيناها بالموقع (تنرسل كنص وية الطلب):</div>' + extras.map((x, i) => `<div class="xitem"><span>${esc(x)}</span><button data-xdel="${i}" aria-label="حذف">✕</button></div>`).join('') : '<div class="empty">القائمة فارغة. اختار القطع اللي تحتاجها.</div>' + (getHist().length ? '<button class="bigbtn y reo" data-reorder="0">أعد نفس طلبي السابق</button>' : ''));
    let total = 0, unknown = 0;
    ids.forEach((k) => { const p = products.find((x) => x.id === k); const n = p && Number(String(p.price || '').replace(/[^\d]/g, '')); if (n) total += n * cart[k]; else unknown++; });
    $('barCount').textContent = total ? `${arN(total)} د.ع` : `${arN(count)} قطعة`;
    $('barProg').style.width = Math.min(100, Math.round(total / 500)) + '%';
    $('barMin').textContent = !count ? '' : (total >= 50000 ? `${arN(count)} قطعة · وصلت الحد الأدنى للجملة` : `${arN(count)} قطعة · باقي ${arN(50000 - total)} للحد الأدنى`);
    $('barMin').classList.toggle('ok', total >= 50000);
    $('total').textContent = count ? `المجموع التقريبي: ${arN(total)} د.ع${unknown ? ` + ${arD(unknown)} قطعة سعرها عند الاستفسار` : ''}` : '';
    $('code').textContent = count ? `رقم الطلب: ${arD(code)}` : '';
    const lines = ids.map((k, i) => { const p = products.find((x) => x.id === k); return p ? `${i + 1}- ${p.name} (رقم ${p.id}) × ${cart[k]}` : ''; }).filter(Boolean);
    const cust = { name: $('custName').value.trim(), phone: $('custPhone').value.trim(), city: $('custCity').value, addr: $('custAddr').value.trim() };
    const info = [cust.name && `الاسم: ${cust.name}`, cust.phone && `الهاتف: ${cust.phone}`, cust.city && `المحافظة: ${cust.city}`, cust.addr && `العنوان: ${cust.addr}`].filter(Boolean).join('\n');
    $('minWarn').textContent = count && total && !unknown && total < 50000 ? `أقل قائمة للجملة ${arN(50000)} دينار. باقيلك ${arN(50000 - total)} د.ع` : '';
    $('deliv').textContent = count ? `أجرة التوصيل${cust.city ? ' إلى ' + cust.city : ''}: من ${arN(5000)} إلى ${arN(10000)} د.ع حسب المحافظة` : '';
    const msg = `السلام عليكم، طلب من موقع البارون\nرقم الطلب: ${code}\n${info ? info + '\n' : ''}\n${lines.join('\n')}\n\nعدد القطع: ${count}${total ? `\nالمجموع التقريبي: ${total.toLocaleString('en-US')} د.ع` : ''}`;
    lastOrder = { code, cust, total, unknown, count, items: ids.map((k) => [k, cart[k]]) };
    // رسالة الطلب: اسم وعدد وسعر بس، وبآخرها رابط الطلب على قالب الصفحة
    const plain = ids.map((k) => { const p = products.find((x) => x.id === k); if (!p) return ''; const n = Number(String(p.price || '').replace(/[^\d]/g, '')); return `${p.name} - ${cart[k]} - ${n ? n.toLocaleString('en-US') : 'استفسار'}`; }).filter(Boolean).join('\n');
    const d = new Date(); const ds = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const ck = { n: cust.name, p: cust.phone, c: cust.city, a: cust.addr }; Object.keys(ck).forEach((x) => { if (!ck[x]) delete ck[x]; });
    let k64 = ''; try { k64 = Object.keys(ck).length ? btoa(unescape(encodeURIComponent(JSON.stringify(ck)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : ''; } catch (e) {}
    const itemsQ = ids.map((k) => { const p = products.find((x) => x.id === k); const n = p ? Number(String(p.price || '').replace(/[^\d]/g, '')) : 0; return `${k}.${cart[k]}.${n || ''}`; }).join('_');
    GROUPS.forEach((g) => {
      const link = `${BASE}/o.html#g=${g.id}&c=${code}&d=${ds}&i=${itemsQ}${k64 ? '&k=' + k64 : ''}`;
      const a = $('send_' + g.id); if (!a) return;
      const xt = extras.length ? '\n\nقطع غير موجودة بالموقع:\n' + extras.map((x) => '- ' + x).join('\n') : '';
      a.href = `https://wa.me/${g.whatsapp}?text=${encodeURIComponent(plain + xt + (count ? '\n\n' + link : ''))}`;
      const on = count || extras.length; a.style.opacity = on ? 1 : 0.5; a.style.pointerEvents = on ? 'auto' : 'none';
    });
  }

  const add = (id, n) => { cart[id] = Math.max(0, (cart[id] || 0) + n); if (!cart[id]) delete cart[id]; saveCart(); renderCart(); render(); };

  function openProduct(id, push = true) {
    const p = products.find((x) => x.id === id); if (!p) return;
    state.sel = id; state.qty = 1;
    const pics = [p.pid, ...(dups[p.id] || [])];
    $('pImg').innerHTML = `<img src="${IM(p.pid, 1)}" alt="${esc(p.name)}" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${IM(p.pid, 1)}'}else{this.style.display='none'}">`;
    $('pThumbs').innerHTML = pics.length > 1 ? pics.map((x, i) => `<button class="pt${i ? '' : ' on'}" data-pic="${x}" aria-label="صورة ${i + 1}"><img src="${IM(x, 0)}" alt="" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${IM(x, 1)}'}"></button>`).join('') : '';
    $('pCat').innerHTML = `<span class="pc ${p.available ? 'ok' : 'no'}">${p.available ? 'متوفر' : 'نافد'}</span><span class="pc">${esc(p.category)}</span><span class="pc">رقم ${arD(esc(p.id))}</span>${p.cars.map((c) => `<span class="pc">${esc(c)}</span>`).join('')}`; $('pName').textContent = p.name;
    { let sc = state.car; if (sc === 'الكل') { try { sc = localStorage.getItem('albaron_car') || 'الكل'; } catch (e) { sc = 'الكل'; } }
      const f = $('pFit'); f.className = 'fitline'; f.hidden = sc === 'الكل';
      if (sc !== 'الكل') { if (p.cars.includes(sc)) { f.classList.add('ok'); f.textContent = `✓ تركب على سيارتك (${sc})`; } else if (p.cars.length) { f.classList.add('no'); f.textContent = `هذي القطعة مكتوبة لـ ${p.cars.join('، ')}. تأكد ويانا قبل الطلب إذا سيارتك ${sc}.`; } else { f.classList.add('no'); f.textContent = `نوع السيارة مو مذكور، اسألنا إذا تركب على ${sc}.`; } } }
    $('pPrice').textContent = fmt(p) || 'السعر عند الاستفسار';
    $('pNote').textContent = p.available ? (p.old && fmt(p) ? 'هذا السعر من منشور قديم (أكثر من شهرين)، يتأكد السعر عند الطلب.' : C.priceNote) : 'هذه القطعة نافدة حالياً. اسأل عنها على الواتساب.';
    $('pDesc').textContent = p.review ? 'اسم أو سعر هذه القطعة يحتاج تأكيد من الوكالة.' : '';
    $('pQty').textContent = arD(1);
    const rel = products.filter((x) => x.id !== p.id && x.category === p.category && x.available && !x.review).slice(0, 10);
    $('pRelW').hidden = !rel.length;
    $('pRel').innerHTML = rel.map((x) => `<button class="fcard" data-open="${esc(x.id)}">${thumb(x)}<span>${esc(x.name)}</span><b>${fmt(x) || 'استفسر'}</b></button>`).join('');
    const pnl = $('productSheet').querySelector('.panel'); if (pnl) pnl.scrollTop = 0;
    $('productSheet').classList.add('open');
    if (push && location.hash !== '#p-' + id) history.pushState(null, '', '#p-' + id);
  }
  // ===== الصق قائمتك =====
  const toW = (s) => String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const parseLine = (raw, numbered) => {
    let s = toW(raw).replace(/^[\s•·*▪●\-–]+/, '').trim();
    if (numbered) s = s.replace(/^\d{1,3}\s*[.)\-–]\s*/, '');
    let q = 1, m;
    if ((m = s.match(/^(.*?)[\s]*(?:[×xX*]|عدد|العدد)\s*:?\s*(\d{1,3})\s*(?:حبه|حبة|حبات|قطعه|قطعة|قطع)?\s*$/))) { s = m[1]; q = +m[2]; }
    else if ((m = s.match(/^(.*?)\s+(\d{1,3})\s*(?:حبه|حبة|حبات|قطعه|قطعة|قطع)\s*$/))) { s = m[1]; q = +m[2]; }
    else if ((m = s.match(/^(.*\D)\s*[-–]\s*(\d{1,3})\s*$/))) { s = m[1]; q = +m[2]; }
    else if ((m = s.match(/^(\d{1,3})\s*(?:[×xX*\-–]|حبه|حبة|قطعه|قطعة)?\s+(.*\S.*)$/)) && /\p{L}/u.test(m[2])) { q = +m[1]; s = m[2]; }
    return { text: s.replace(/[\s\-–:،,]+$/, '').trim(), q: Math.max(1, Math.min(999, q || 1)) };
  };
  const bestMatch = (text) => {
    const r = rankQuery(text); if (!r) return null;
    let best = null, bh = 0, bs = 0;
    products.forEach((p) => { const v = r.res.get(p.id); if (v && v.hit >= r.need && v.core >= r.core && (v.hit > bh || (v.hit === bh && v.sc > bs))) { best = p; bh = v.hit; bs = v.sc; } });
    return best;
  };
  let pasteRows = [];
  const openPaste = () => { $('pasteRes').innerHTML = ''; $('pasteSheet').classList.add('open'); setTimeout(() => $('pasteTxt').focus(), 250); };
  $('qPaste').onclick = openPaste;
  $('pasteGo').onclick = () => {
    const lines = $('pasteTxt').value.split(/\n+/).map((x) => x.trim()).filter((x) => /\p{L}/u.test(x));
    const numbered = lines.length > 1 && lines.slice(0, 3).every((x, i) => new RegExp('^\\s*' + (i + 1) + '\\s*[.)\\-–]').test(toW(x)));
    pasteRows = lines.map((raw) => { const { text, q } = parseLine(raw, numbered); const p = text ? bestMatch(text) : null; return { raw: text || raw, q, p, on: true }; });
    if (!pasteRows.length) { $('pasteRes').innerHTML = '<div class="empty">الصق القائمة أول.</div>'; return; }
    const ok = pasteRows.filter((r) => r.p).length;
    $('pasteRes').innerHTML = `<div class="xhead">لگينا ${arN(ok)} من ${arN(pasteRows.length)}. شيل الصح من أي سطر ما تريده.</div>` + pasteRows.map((r, i) => r.p
      ? `<label class="pr"><input type="checkbox" data-pi="${i}" checked><span class="ci">${thumb(r.p)}</span><span class="t"><b>${esc(r.p.name)}</b><small>كتبت: ${esc(r.raw)} · ${fmt(r.p) || 'السعر عند الاستفسار'}</small></span><span class="q">× ${arN(r.q)}</span></label>`
      : `<label class="pr miss"><input type="checkbox" data-pi="${i}" checked><span class="t"><b>${esc(r.raw)}</b><small>ما لگيناها بالموقع، تنرسل كنص وية الطلب</small></span><span class="q">× ${arN(r.q)}</span></label>`).join('')
      + '<button class="primary" id="pasteAdd" type="button">أضف للقائمة</button>';
    $('pasteAdd').onclick = () => {
      document.querySelectorAll('#pasteRes [data-pi]').forEach((c) => { pasteRows[+c.dataset.pi].on = c.checked; });
      pasteRows.filter((r) => r.on).forEach((r) => { if (r.p) cart[r.p.id] = (cart[r.p.id] || 0) + r.q; else extras.push(r.q > 1 ? `${r.raw} × ${r.q}` : r.raw); });
      saveCart(); saveExtras(); $('pasteTxt').value = ''; closeSheets(); render(); openCart();
    };
  };

  // ===== تسجيل البحث اللي ما لگى نتيجة =====
  const missSent = new Set(); let missT = null;
  function logMiss(q) {
    if (!C.searchLogUrl || !C.searchLogEntry) return;
    clearTimeout(missT);
    missT = setTimeout(() => { const t = q.trim(); if (t.length < 3 || missSent.has(t) || t !== state.q.trim()) return; missSent.add(t);
      try { const fd = new FormData(); fd.append(C.searchLogEntry, t); fetch(C.searchLogUrl, { method: 'POST', mode: 'no-cors', body: fd }); } catch (e) {} }, 2500);
  }

  function closeSheets() {
    document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open'));
    if (location.hash.startsWith('#p-')) history.pushState(null, '', location.pathname + location.search);
  }
  function route() {
    const cm = location.hash.match(/^#c-([\d._]+)$/);
    if (cm) {
      cart = {}; cm[1].split('_').forEach((x) => { const [k, q] = x.split('.'); if (products.find((p) => p.id === k)) cart[k] = Math.max(1, +q || 1); });
      saveCart(); history.replaceState(null, '', location.pathname); openCart(); return;
    }
    const m = location.hash.match(/^#p-(\d+)$/);
    if (m) openProduct(m[1], false); else $('productSheet').classList.remove('open');
  }
  window.addEventListener('popstate', route);

  async function share() {
    const p = products.find((x) => x.id === state.sel); if (!p) return;
    const url = `${BASE}/p/${p.id}.html`;
    const text = `${p.name}${fmt(p) ? ' — ' + fmt(p) : ''} | وكالة البارون`;
    try { if (navigator.share) { await navigator.share({ title: p.name, text, url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(url); $('shareBtn').textContent = 'انسخ الرابط ✓'; setTimeout(() => ($('shareBtn').textContent = 'مشاركة'), 1500); }
    catch (e) { window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank'); }
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button,.sheet'); if (!t) return;
    if (t.classList.contains('sheet') && e.target === t) { closeSheets(); return; }
    if (t.dataset.close != null) { closeSheets(); return; }
    if (t.dataset.cat) { state.cat = t.dataset.cat; state.limit = 40; render(); $('count').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.dataset.car) { state.car = t.dataset.car; state.limit = 40; try { localStorage.setItem('albaron_car', state.car); } catch (e) {} render(); return; }
    if (t.dataset.reorder) { window.__reorder(+t.dataset.reorder); return; }
    if (t.dataset.brand) { state.brand = t.dataset.brand; state.limit = 40; render(); $('count').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.dataset.xadd) { const v = state.q.trim(); if (v && !extras.includes(v)) { extras.push(v); saveExtras(); renderCart(); render(); } return; }
    if (t.dataset.xdel != null) { extras.splice(+t.dataset.xdel, 1); saveExtras(); renderCart(); return; }
    if (t.dataset.ai) { askAI(state.q.trim()); return; }
    if (t.dataset.more) { state.limit += 40; render(); return; }
    if (t.dataset.open) { openProduct(t.dataset.open); return; }
    if (t.dataset.pic) { $('pImg').innerHTML = `<img src="${IM(t.dataset.pic, 1)}" alt="" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${IM(t.dataset.pic, 1)}'}">`; document.querySelectorAll('.pt').forEach((x) => x.classList.toggle('on', x === t)); return; }
    if (t.dataset.add) { add(t.dataset.add, 1); added(t.dataset.add, 1); t.textContent = '✓'; setTimeout(() => (t.textContent = '+'), 700); return; }
    if (t.dataset.inc) { add(t.dataset.inc, 1); return; }
    if (t.dataset.dec) { add(t.dataset.dec, -1); return; }
  });
  $('q').addEventListener('input', (e) => { state.q = e.target.value; state.limit = 40; render(); });
  $('q').addEventListener('focus', () => { if (state.q.trim()) render(); });
  $('q').addEventListener('blur', () => setTimeout(() => { $('sugg').hidden = true; }, 180));
  $('q').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('sugg').hidden = true; $('q').blur(); $('count').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  $('sugg').addEventListener('pointerdown', (e) => e.preventDefault());
  $('sugg').addEventListener('click', (e) => { $('sugg').hidden = true; if (e.target.closest('[data-all]')) { $('q').blur(); $('count').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  $('sort').addEventListener('change', (e) => { state.sort = e.target.value; state.limit = 40; render(); });
  $('fCar').addEventListener('change', (e) => { state.car = e.target.value; state.limit = 40; try { localStorage.setItem('albaron_car', state.car); } catch (er) {} render(); });
  $('fBrand').addEventListener('change', (e) => { state.brand = e.target.value; state.limit = 40; render(); });
  $('aPaste').onclick = () => $('qPaste').click();
  $('aHelp').onclick = () => $('guideBtn').click();
  { const ov = document.querySelector('#guideOv .ovp'); const q = document.querySelector('.quick'); const sz = $('sizeBtn'); if (ov && q) { const last = ov.lastElementChild; ov.insertBefore(q, last); if (sz) { sz.classList.add('qb'); sz.textContent = 'كبّر الكتابة أ+'; q.appendChild(sz); } } }
  $('pInc').onclick = () => { state.qty++; $('pQty').textContent = arD(state.qty); };
  $('pDec').onclick = () => { state.qty = Math.max(1, state.qty - 1); $('pQty').textContent = arD(state.qty); };
  $('pAdd').onclick = () => { add(state.sel, state.qty); added(state.sel, state.qty); closeSheets(); };
  $('shareBtn').onclick = share;
  const openCart = () => { renderCart(); renderHistory(); $('cartSheet').classList.add('open'); };
  $('cartBtn').onclick = openCart; $('bar').onclick = openCart;
  let lastSend = '';
  GROUPS.forEach((g) => $('send_' + g.id).addEventListener('click', () => { lastSend = $('send_' + g.id).href; setTimeout(() => { $('sentOv').classList.add('open'); ui('sent'); }, 400); saveHistory(); setTimeout(() => { code = orderCode(); renderCart(); }, 1500); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheets(); });

  $('shopName').textContent = C.shopName || 'وكالة البارون';
  $('tagline').textContent = C.tagline || '';
  $('priceNote').textContent = C.priceNote || '';
  $('terms').textContent = C.terms || '';

  let deferred = null;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (!standalone) $('install').style.display = 'flex'; });
  $('installBtn').onclick = async () => {
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $('install').style.display = 'none'; }
    else $('installText').textContent = 'من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية»';
  };
  if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) {
    $('installText').textContent = 'للتثبيت: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»';
    $('install').style.display = 'flex'; $('installBtn').style.display = 'none';
  }
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

  // ===== سهولة الاستعمال: صوت وواتساب =====
  const WA = (C.whatsapp || '9647710000852').replace(/\D/g, '');
  $('qPhoto').href = `https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، رح ادزلكم صورة القطعة اللي احتاجها')}`;
  $('qNote').href = `https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، رح ادزلكم فويس بطلبي')}`;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function listen() {
    if (!SR) { window.open($('qNote').href, '_blank'); return; }
    if (rec) { try { rec.stop(); } catch (e) {} return; }
    rec = new SR(); rec.lang = 'ar-IQ'; rec.interimResults = true; rec.maxAlternatives = 1;
    $('micBtn').classList.add('rec'); $('q').placeholder = 'احجي هسه… مثلاً طرمبة بنزين سوناتا';
    rec.onresult = (ev) => { const t = Array.from(ev.results).map((r) => r[0].transcript).join(' '); $('q').value = t; state.q = t; state.limit = 40; render(); };
    rec.onend = () => { rec = null; $('micBtn').classList.remove('rec'); $('q').placeholder = 'اكتب أو اضغط المايك واحجي'; if (state.q) $('count').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    rec.onerror = () => { try { rec.stop(); } catch (e) {} };
    try { rec.start(); } catch (e) { rec = null; $('micBtn').classList.remove('rec'); }
  }
  $('micBtn').onclick = listen; $('qVoice').onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); listen(); };
  let ttsAudio = null;
  let VOICE = {};
  function speak() {
    const p = products.find((x) => x.id === state.sel); if (!p) return;
    const pr = fmt(p) ? 'السعر ' + Number(String(p.price).replace(/[^\d]/g, '')) + ' دينار' : 'السعر عند الاستفسار';
    const text = (String(p.name).slice(0, 150) + '. ' + pr);
    const note = (m) => { $('pDesc').textContent = m; };
    const btn = $('speakBtn');
    if (ttsAudio) { ttsAudio.pause(); ttsAudio = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const fallback = () => {
      if (!('speechSynthesis' in window)) { note('ما اشتغل الصوت. تأكد من الإنترنت وإن صوت الموبايل مو صامت.'); return; }
      const vs = speechSynthesis.getVoices();
      const v = vs.find((x) => /^ar([-_]|$)/i.test(x.lang)) || vs.find((x) => /arab/i.test(x.name));
      const u = new SpeechSynthesisUtterance(text); u.lang = v ? v.lang : 'ar-SA'; if (v) u.voice = v; u.rate = 0.9;
      u.onerror = () => note('ما اشتغل الصوت. تأكد من الإنترنت وإن صوت الموبايل مو صامت.');
      speechSynthesis.speak(u);
    };
    const play = (src, next) => {
      const a = new Audio(src); ttsAudio = a; btn.style.opacity = '.6';
      let failed = false; const fail = () => { if (failed) return; failed = true; btn.style.opacity = ''; next(); };
      a.onended = () => { btn.style.opacity = ''; };
      a.onerror = fail;
      const pl = a.play(); if (pl && pl.catch) pl.catch(fail);
    };
    const live = () => play('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' + encodeURIComponent(text), fallback);
    if (VOICE[p.id] && !p.old) { play('audio/v/' + p.id + '_' + VOICE[p.id] + '.mp3', old); return; }
    old();
    function old() {
    if (window.crypto && crypto.subtle) {
      crypto.subtle.digest('SHA-1', new TextEncoder().encode(text)).then((b) => {
        const h = [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
        play('audio/' + h + '.mp3', live);
      }).catch(live);
    } else live();
    }
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  $('speakBtn').onclick = speak;


  // ===== مساعدة البسطاء: صوت الشرح، اتصال، تأكيد الإضافة =====
  const TEL = 'tel:+' + WA;
  $('qCall').href = TEL; $('callCart').href = TEL;
  let uiAudio = null;
  const ui = (k) => new Promise((res) => {
    try { if (uiAudio) uiAudio.pause(); uiAudio = new Audio(VOICE['ui_' + k] ? 'audio/v/ui_' + k + '_' + VOICE['ui_' + k] + '.mp3' : 'audio/ui_' + k + '.mp3'); uiAudio.onended = res; uiAudio.onerror = res; const p = uiAudio.play(); if (p && p.catch) p.catch(res); } catch (e) { res(); }
  });
  let guideRun = 0;
  async function playGuide() {
    const id = ++guideRun;
    for (const k of ['guide1', 'guide2', 'guide3', 'guide4']) { if (id !== guideRun) return; await ui(k); }
  }
  const openGuide = () => { $('guideOv').classList.add('open'); };
  const closeGuide = () => { guideRun++; if (uiAudio) uiAudio.pause(); $('guideOv').classList.remove('open'); try { localStorage.setItem('albaron_seen', '1'); } catch (e) {} };
  $('guideBtn').onclick = () => { openGuide(); playGuide(); };
  $('guidePlay').onclick = playGuide;
  $('guideOk').onclick = closeGuide;
  $('guideOv').addEventListener('click', (e) => { if (e.target === $('guideOv')) closeGuide(); });
  try { if (!localStorage.getItem('albaron_seen')) { $('guideBtn').classList.add('pulse'); localStorage.setItem('albaron_seen', '1'); } } catch (e) {}
  $('pImg').addEventListener('click', (e) => { const im = e.target.closest('img'); if (!im) return; const z = document.createElement('div'); z.className = 'zoomv'; z.innerHTML = `<img src="${im.src}" alt=""><button aria-label="إغلاق">✕</button>`; z.onclick = () => z.remove(); document.body.appendChild(z); });
  $('sentOk').onclick = () => $('sentOv').classList.remove('open');
  $('sentAgain').onclick = () => { if (lastSend) window.open(lastSend, '_blank'); };
  // تكبير الكتابة
  const setBig = (on) => { document.body.classList.toggle('big', on); try { localStorage.setItem('albaron_big', on ? '1' : ''); } catch (e) {} };
  try { if (localStorage.getItem('albaron_big')) document.body.classList.add('big'); } catch (e) {}
  $('sizeBtn').onclick = () => setBig(!document.body.classList.contains('big'));
  // تأكيد الإضافة: صوت + اهتزاز + صورة
  let actx = null, addN = 0, tt = null;
  function ding() {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = 880; o.type = 'sine'; g.gain.setValueAtTime(0.2, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.35);
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.35); } catch (e) {}
  }
  function added(id, n) {
    const p = products.find((x) => x.id === id); if (!p) return;
    ding(); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
    if (++addN <= 2) setTimeout(() => ui('added'), 350);
    $('toast').innerHTML = `${thumb(p)}<span>انضافت للقائمة${n > 1 ? ' (' + n + ')' : ''}</span><span class="ok">✓</span>`;
    $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), 1800);
    $('bar').classList.remove('bump'); void $('bar').offsetWidth; $('bar').classList.add('bump');
  }
  // ===== معلومات الزبون =====
  const CF = ['custName', 'custPhone', 'custCity', 'custAddr'];
  try { const c = JSON.parse(localStorage.getItem('albaron_cust') || '{}'); CF.forEach((k) => { if (c[k]) $(k).value = c[k]; }); } catch (e) {}
  CF.forEach((k) => $(k).addEventListener(k === 'custCity' ? 'change' : 'input', () => {
    try { localStorage.setItem('albaron_cust', JSON.stringify(Object.fromEntries(CF.map((x) => [x, $(x).value.trim()])))); } catch (e) {}
    renderCart();
  }));

  // ===== رابط القائمة =====
  $('shareCart').onclick = async () => {
    const ids = Object.keys(cart); if (!ids.length) return;
    const url = `${BASE}/#c-${ids.map((k) => k + '.' + cart[k]).join('_')}`;
    try { if (navigator.share) { await navigator.share({ title: 'قائمة من وكالة البارون', url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(url); $('shareCart').textContent = 'انسخ ✓'; setTimeout(() => ($('shareCart').textContent = 'رابط القائمة'), 1500); }
    catch (e) { window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, '_blank'); }
  };

  // ===== قائمة PDF للطباعة =====
  $('printBtn').onclick = () => {
    renderCart(); const o = lastOrder; if (!o || !o.count) return;
    const rows = o.items.map(([k, q], i) => {
      const p = products.find((x) => x.id === k); if (!p) return '';
      const n = Number(String(p.price || '').replace(/[^\d]/g, ''));
      return `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td>${esc(k)}</td><td>${q}</td><td>${n ? arN(n) : '—'}</td><td>${n ? arN(n * q) : '—'}</td></tr>`;
    }).join('');
    const c = o.cust;
    $('printArea').innerHTML = `<h1>وكالة البارون</h1><div>قطع غيار السيارات · جملة فقط · واتساب 07710000852</div>
      <div class="meta"><div>رقم الطلب: <b>${esc(o.code)}</b></div><div>التاريخ: ${new Date().toLocaleDateString('ar-IQ')}</div>
      <div>الاسم: ${esc(c.name)}</div><div>الهاتف: ${esc(c.phone)}</div><div>المحافظة: ${esc(c.city)}</div><div>العنوان: ${esc(c.addr)}</div></div>
      <table><thead><tr><th>ت</th><th>اسم القطعة</th><th>رقم</th><th>العدد</th><th>سعر المفرد</th><th>المجموع</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="tot">عدد القطع: ${o.count} · المجموع التقريبي: ${arN(o.total)} د.ع${o.unknown ? ` (+ ${o.unknown} قطعة سعرها عند الاستفسار)` : ''}</div>
      <div class="small">الأسعار غير ثابتة وقابلة للتغيير، يتأكد السعر عند تجهيز الطلب. أجرة التوصيل من ٥٬٠٠٠ إلى ١٠٬٠٠٠ دينار حسب المحافظة.</div>`;
    setTimeout(() => window.print(), 150);
  };

  // ===== طلباتي السابقة =====
  function getHist() { try { return JSON.parse(localStorage.getItem('albaron_hist') || '[]'); } catch (e) { return []; } }
  function saveHistory() {
    if (!lastOrder || !lastOrder.count) return;
    const h = getHist().filter((x) => x.code !== lastOrder.code);
    h.unshift({ ...lastOrder, date: new Date().toLocaleDateString('ar-IQ') });
    try { localStorage.setItem('albaron_hist', JSON.stringify(h.slice(0, 10))); } catch (e) {}
    renderHistory();
  }
  function renderHistory() {
    const h = getHist();
    $('history').innerHTML = h.length ? '<h4>طلباتي السابقة</h4>' + h.map((o, i) => `<div class="hrow"><span>${esc(o.date)} · ${arN(o.count)} قطعة${o.total ? ' · ' + arN(o.total) + ' د.ع' : ''}</span><button data-reorder="${i}">أعد الطلب</button></div>`).join('') : '';
  }
  window.__reorder = (i) => {
    const o = getHist()[i]; if (!o) return;
    cart = {}; o.items.forEach(([k, q]) => { if (products.find((p) => p.id === k)) cart[k] = q; });
    saveCart(); renderCart(); render();
  };

  // ===== ما لكيت القطعة؟ =====
  const setLost = () => { $('lostBtn').href = `https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، أريد قطعة' + (state.q.trim() ? ': ' + state.q.trim() : '') + ' — هل متوفرة عندكم؟')}`; };
  setLost(); $('lostBtn').addEventListener('click', setLost);

  load();
})();
