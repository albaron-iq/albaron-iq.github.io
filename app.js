(() => {
  const C = window.ALBARON_CONFIG || {};
  const R = 'تحتاج مراجعة';
  const PARTS = 20;
  const BASE = 'https://albaron-iq.github.io';
  const $ = (id) => document.getElementById(id);
  const GEAR = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#0E1A2B" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase()
    .replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  // أسماء مختلفة لنفس القطعة
  const SYN = [
    ['بولبرن', 'بيرنك', 'بيرنغ', 'بلبرن', 'رولمان', 'bearing'], ['فيتبم', 'فيت بم', 'طرمبه', 'طرمبة', 'مضخه بنزين', 'مضخة بنزين', 'fuel pump', 'قاعده'],
    ['بلك', 'بوجي', 'شمعه', 'شمعة', 'spark'], ['كلوب', 'لمبه', 'لمبة', 'مصباح', 'ضوء'], ['هورن', 'زمور', 'بوري', 'منبه'],
    ['راديتر', 'رادياتير', 'مشع'], ['فلتر', 'فلاتر', 'filter'], ['قبق', 'غطا', 'غطاء'], ['مجول', 'حساس', 'سنسر', 'sensor'],
    ['ماطور', 'موطور', 'محرك', 'motor'], ['فيوز', 'فيوزات', 'fuse'], ['زنون', 'زينون', 'xenon'], ['سلكون', 'سيليكون', 'silicone'],
    ['واير', 'وايرات', 'سلك'], ['كتف', 'كويل', 'coil']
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

  let products = [];
  let dups = {};
  const state = { cat: 'الكل', car: 'الكل', q: '', sel: null, qty: 1, limit: 40 };
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('albaron_cart') || '{}') || {}; } catch (e) { cart = {}; }
  const saveCart = () => { try { localStorage.setItem('albaron_cart', JSON.stringify(cart)); } catch (e) {} };
  const fmt = (p) => { const n = Number(String(p.price || '').replace(/[^\d]/g, '')); return n ? n.toLocaleString('en-US') + ' د.ع' : ''; };
  const priceHtml = (p) => fmt(p) ? `<span class="price">${fmt(p)}</span>` : '<span class="price ask">السعر عند الاستفسار</span>';
  const thumb = (p) => `<img src="thumb/${p.pid}.jpg" alt="" loading="lazy" decoding="async" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='img/${p.pid}.jpg'}else{this.style.display='none'}">`;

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
            if (r['تم التأكد'] !== undefined && yes(r['تم التأكد'])) e.review = false;
          });
        } catch (err) { /* إذا الجدول ما اشتغل نكمل بالبيانات الأصلية */ }
      }
      products = parts.flat().filter((r) => r && r.kind !== 'promo' && pid[r.n]).map((r) => {
        const e = edits[String(r.n)] || {};
        const review = e.review !== undefined ? e.review : !!r.review;
        const name = e.name || r.name || 'قطعة بدون اسم';
        const category = e.category || r.category || 'أخرى';
        return { id: String(r.n), pid: pid[r.n], name, price: e.price !== undefined ? e.price : r.price, category, review, offer: !!e.offer,
          available: e.available !== false, hidden: !!e.hidden, cars: makesOf(name), key: norm(name + ' ' + category + ' ' + r.n) };
      }).filter((p) => !p.hidden).sort((a, b) => (a.pid === b.pid ? 0 : (BigInt(b.pid) > BigInt(a.pid) ? 1 : -1)));
    } catch (err) {
      $('grid').innerHTML = '<div class="empty">ما كدرنا نحمّل المنتجات. تأكد من النت وحدّث الصفحة.</div>';
      return;
    }
    for (const k of Object.keys(cart)) if (!products.find((p) => p.id === k)) delete cart[k];
    render(); renderCart(); route();
  }

  const matches = (p) => {
    if (state.cat === R ? !p.review : (state.cat === 'عروض' ? !p.offer : (state.cat !== 'الكل' && p.category !== state.cat))) return false;
    if (state.car !== 'الكل' && !p.cars.includes(state.car)) return false;
    const toks = norm(state.q).split(' ').filter(Boolean);
    return toks.every((t) => expand(t).some((w) => p.key.includes(w)));
  };

  const card = (p) => `
      <article class="card">
        <button class="thumb" data-open="${esc(p.id)}" aria-label="${esc(p.name)}">${thumb(p)}${p.available ? '' : '<span class="out">نفد</span>'}${p.offer ? '<span class="off">عرض</span>' : ''}</button>
        <div class="info">
          <div class="cat">${esc(p.category)} · رقم ${esc(p.id)}</div>
          <div class="name">${esc(p.name)}</div>
          <div class="row">${priceHtml(p)}<button class="add" data-add="${esc(p.id)}" aria-label="أضف ${esc(p.name)} للقائمة">+</button></div>
        </div>
      </article>`;

  function render() {
    const counts = {}; let rev = 0, off = 0;
    products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; if (p.review) rev++; if (p.offer) off++; });
    const cats = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    const all = [['الكل', products.length], ...(off ? [['عروض', off]] : []), ...cats.map((c) => [c, counts[c]]), ...(rev ? [[R, rev]] : [])];
    $('chips').innerHTML = all.map(([c, n]) => `<button class="chip${c === state.cat ? ' on' : ''}${c === 'عروض' ? ' hot' : ''}" data-cat="${esc(c)}">${esc(c)} <small>${n}</small></button>`).join('');
    const carCount = {}; products.forEach((p) => p.cars.forEach((c) => { carCount[c] = (carCount[c] || 0) + 1; }));
    const cars = MAKES.map(([m]) => m).filter((m) => carCount[m]);
    $('cars').innerHTML = `<option value="الكل">كل السيارات</option>` + cars.map((m) => `<option value="${esc(m)}"${m === state.car ? ' selected' : ''}>${esc(m)} (${carCount[m]})</option>`).join('');
    $('cars').value = state.car;
    const plain = state.cat === 'الكل' && state.car === 'الكل' && !state.q.trim();
    $('fresh').hidden = !plain;
    if (plain) $('freshRow').innerHTML = products.filter((p) => !p.review).slice(0, 12).map((p) => `<button class="fcard" data-open="${esc(p.id)}">${thumb(p)}<span>${esc(p.name)}</span><b>${fmt(p) || 'استفسر'}</b></button>`).join('');
    const list = products.filter(matches);
    const shown = list.slice(0, state.limit);
    $('count').textContent = plain ? '' : `${list.length} قطعة`;
    $('grid').innerHTML = list.length ? shown.map(card).join('') + (list.length > shown.length ? `<button class="more" data-more="1">عرض المزيد (${list.length - shown.length})</button>` : '')
      : '<div class="empty">ما لكينا قطعة بهذا الاسم. دز اسمها على الواتساب ونتأكدلك.</div>';
  }

  function orderCode() {
    const d = new Date(); const pad = (x) => String(x).padStart(2, '0');
    return `BR-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  let code = orderCode();

  function renderCart() {
    const ids = Object.keys(cart); const count = ids.reduce((a, k) => a + cart[k], 0);
    $('badge').hidden = !count; $('badge').textContent = count;
    $('bar').style.display = count ? 'flex' : 'none'; $('barCount').textContent = `${count} قطعة`;
    $('cartList').innerHTML = ids.length ? ids.map((k) => {
      const p = products.find((x) => x.id === k); if (!p) return '';
      return `<div class="citem"><div class="ci">${thumb(p)}</div>
        <div class="cn"><b>${esc(p.name)}</b><small>رقم ${esc(p.id)} · ${fmt(p) ? fmt(p) + ' للقطعة' : 'السعر عند الاستفسار'}</small></div>
        <div class="mini"><button data-dec="${esc(k)}" aria-label="أقل">−</button><span>${cart[k]}</span><button data-inc="${esc(k)}" aria-label="أكثر">+</button></div></div>`;
    }).join('') : '<div class="empty">القائمة فارغة. اختار القطع اللي تحتاجها.</div>';
    let total = 0, unknown = 0;
    ids.forEach((k) => { const p = products.find((x) => x.id === k); const n = p && Number(String(p.price || '').replace(/[^\d]/g, '')); if (n) total += n * cart[k]; else unknown++; });
    $('total').textContent = count ? `المجموع التقريبي: ${total.toLocaleString('en-US')} د.ع${unknown ? ` + ${unknown} قطعة سعرها عند الاستفسار` : ''}` : '';
    $('code').textContent = count ? `رقم الطلب: ${code}` : '';
    const lines = ids.map((k, i) => { const p = products.find((x) => x.id === k); return p ? `${i + 1}- ${p.name} (رقم ${p.id}) × ${cart[k]}` : ''; }).filter(Boolean);
    const who = [$('custName').value.trim(), $('custCity').value.trim()].filter(Boolean).join(' — ');
    const msg = `السلام عليكم، طلب من موقع البارون\nرقم الطلب: ${code}\n${who ? who + '\n' : ''}\n${lines.join('\n')}\n\nعدد القطع: ${count}${total ? `\nالمجموع التقريبي: ${total.toLocaleString('en-US')} د.ع` : ''}`;
    $('sendWa').href = `https://wa.me/${(C.whatsapp || '9647710000852').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
    $('sendWa').style.opacity = count ? 1 : 0.5; $('sendWa').style.pointerEvents = count ? 'auto' : 'none';
  }

  const add = (id, n) => { cart[id] = Math.max(0, (cart[id] || 0) + n); if (!cart[id]) delete cart[id]; saveCart(); renderCart(); };

  function openProduct(id, push = true) {
    const p = products.find((x) => x.id === id); if (!p) return;
    state.sel = id; state.qty = 1;
    const pics = [p.pid, ...(dups[p.id] || [])];
    $('pImg').innerHTML = `<img src="img/${p.pid}.jpg" alt="${esc(p.name)}" onerror="this.style.display='none'">`;
    $('pThumbs').innerHTML = pics.length > 1 ? pics.map((x, i) => `<button class="pt${i ? '' : ' on'}" data-pic="${x}" aria-label="صورة ${i + 1}"><img src="thumb/${x}.jpg" alt="" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='img/${x}.jpg'}"></button>`).join('') : '';
    $('pCat').textContent = `${p.category} · رقم ${p.id}${p.cars.length ? ' · ' + p.cars.join('، ') : ''}`; $('pName').textContent = p.name;
    $('pPrice').textContent = fmt(p) || 'السعر عند الاستفسار';
    $('pNote').textContent = p.available ? C.priceNote : 'هذه القطعة نافدة حالياً. اسأل عنها على الواتساب.';
    $('pDesc').textContent = p.review ? 'اسم أو سعر هذه القطعة يحتاج تأكيد من الوكالة.' : '';
    $('pQty').textContent = 1;
    $('productSheet').classList.add('open');
    if (push && location.hash !== '#p-' + id) history.pushState(null, '', '#p-' + id);
  }
  function closeSheets() {
    document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open'));
    if (location.hash.startsWith('#p-')) history.pushState(null, '', location.pathname + location.search);
  }
  function route() {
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
    if (t.dataset.cat) { state.cat = t.dataset.cat; state.limit = 40; render(); return; }
    if (t.dataset.more) { state.limit += 40; render(); return; }
    if (t.dataset.open) { openProduct(t.dataset.open); return; }
    if (t.dataset.pic) { $('pImg').innerHTML = `<img src="img/${t.dataset.pic}.jpg" alt="">`; document.querySelectorAll('.pt').forEach((x) => x.classList.toggle('on', x === t)); return; }
    if (t.dataset.add) { add(t.dataset.add, 1); t.textContent = '✓'; setTimeout(() => (t.textContent = '+'), 700); return; }
    if (t.dataset.inc) { add(t.dataset.inc, 1); return; }
    if (t.dataset.dec) { add(t.dataset.dec, -1); return; }
  });
  $('q').addEventListener('input', (e) => { state.q = e.target.value; state.limit = 40; render(); });
  $('cars').addEventListener('change', (e) => { state.car = e.target.value; state.limit = 40; render(); });
  $('pInc').onclick = () => { state.qty++; $('pQty').textContent = state.qty; };
  $('pDec').onclick = () => { state.qty = Math.max(1, state.qty - 1); $('pQty').textContent = state.qty; };
  $('pAdd').onclick = () => { add(state.sel, state.qty); closeSheets(); };
  $('shareBtn').onclick = share;
  const openCart = () => { renderCart(); $('cartSheet').classList.add('open'); };
  $('cartBtn').onclick = openCart; $('bar').onclick = openCart;
  $('custName').addEventListener('input', renderCart); $('custCity').addEventListener('input', renderCart);
  $('sendWa').addEventListener('click', () => { setTimeout(() => { code = orderCode(); renderCart(); }, 1500); });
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

  load();
})();
