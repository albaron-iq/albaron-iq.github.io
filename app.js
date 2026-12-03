(() => {
  const C = window.ALBARON_CONFIG || {};
  const R = 'تحتاج مراجعة';
  const PARTS = 10;
  const $ = (id) => document.getElementById(id);
  const GEAR = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#0E1A2B" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();

  let products = [];
  const state = { cat: 'الكل', q: '', sel: null, qty: 1, limit: 40 };
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('albaron_cart') || '{}') || {}; } catch (e) { cart = {}; }
  const saveCart = () => { try { localStorage.setItem('albaron_cart', JSON.stringify(cart)); } catch (e) {} };
  const fmt = (p) => { const n = Number(String(p.price || '').replace(/[^\d]/g, '')); return n ? n.toLocaleString('en-US') + ' د.ع' : ''; };
  const priceHtml = (p) => fmt(p) ? `<span class="price">${fmt(p)}</span>` : '<span class="price ask">السعر عند الاستفسار</span>';
  const img = (p, cls) => p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''} onerror="this.style.display='none'">` : GEAR;

  async function load() {
    try {
      const get = (u) => fetch(u + '?v=' + (C.dataVersion || 1)).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
      const [items, ...parts] = await Promise.all([get('data/items.json'), ...Array.from({ length: PARTS }, (_, i) => get(`data/parts/part_${String(i + 1).padStart(2, '0')}.json`).catch(() => []))]);
      const pid = {}; items.forEach((it) => { pid[it.n] = it.pid; });
      const edits = await get('data/edits.json').catch(() => ({}));
      products = parts.flat().filter((r) => r && r.kind !== 'promo' && pid[r.n]).map((r) => {
        const e = edits[String(r.n)] || {};
        const review = e.review !== undefined ? e.review : !!r.review;
        const name = e.name || r.name || 'قطعة بدون اسم';
        return { id: String(r.n), name, price: e.price !== undefined ? e.price : r.price, category: review ? R : (e.category || r.category || 'أخرى'),
          review, available: e.available !== false, image: `img/${pid[r.n]}.jpg` };
      }).filter((p) => !(edits[p.id] && edits[p.id].hidden)).sort((a, b) => Number(a.id) - Number(b.id));
    } catch (err) {
      $('grid').innerHTML = '<div class="empty">ما كدرنا نحمّل المنتجات. تأكد من النت وحدّث الصفحة.</div>';
      return;
    }
    for (const k of Object.keys(cart)) if (!products.find((p) => p.id === k)) delete cart[k];
    render(); renderCart();
  }

  function render() {
    const counts = {}; products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    const cats = Object.keys(counts).filter((c) => c !== R).sort((a, b) => counts[b] - counts[a]);
    const all = ['الكل', ...cats, ...(counts[R] ? [R] : [])];
    $('chips').innerHTML = all.map((c) => `<button class="chip${c === state.cat ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)} <small>${c === 'الكل' ? products.length : counts[c]}</small></button>`).join('');
    const q = norm(state.q);
    const list = products.filter((p) => (state.cat === 'الكل' || p.category === state.cat) && (!q || norm(p.name + ' ' + p.category + ' ' + p.id).includes(q)));
    const shown = list.slice(0, state.limit);
    $('grid').innerHTML = list.length ? shown.map((p) => `
      <article class="card">
        <button class="thumb" data-open="${esc(p.id)}" aria-label="${esc(p.name)}">${img(p)}${p.available ? '' : '<span class="out">نفد</span>'}</button>
        <div class="info">
          <div class="cat">${esc(p.category)} · رقم ${esc(p.id)}</div>
          <div class="name">${esc(p.name)}</div>
          <div class="row">${priceHtml(p)}<button class="add" data-add="${esc(p.id)}" aria-label="أضف ${esc(p.name)} للقائمة">+</button></div>
        </div>
      </article>`).join('') + (list.length > shown.length ? `<button class="more" data-more="1">عرض المزيد (${list.length - shown.length})</button>` : '')
      : '<div class="empty">ما لكينا قطعة بهذا الاسم. دز اسمها على الواتساب ونتأكدلك.</div>';
  }

  function renderCart() {
    const ids = Object.keys(cart); const count = ids.reduce((a, k) => a + cart[k], 0);
    $('badge').hidden = !count; $('badge').textContent = count;
    $('bar').style.display = count ? 'flex' : 'none'; $('barCount').textContent = `${count} قطعة`;
    $('cartList').innerHTML = ids.length ? ids.map((k) => {
      const p = products.find((x) => x.id === k); if (!p) return '';
      return `<div class="citem"><div class="ci">${img(p)}</div>
        <div class="cn"><b>${esc(p.name)}</b><small>${fmt(p) ? fmt(p) + ' للقطعة' : 'السعر عند الاستفسار'}</small></div>
        <div class="mini"><button data-dec="${esc(k)}" aria-label="أقل">−</button><span>${cart[k]}</span><button data-inc="${esc(k)}" aria-label="أكثر">+</button></div></div>`;
    }).join('') : '<div class="empty">القائمة فارغة. اختار القطع اللي تحتاجها.</div>';
    const lines = ids.map((k, i) => { const p = products.find((x) => x.id === k); return p ? `${i + 1}- ${p.name} (رقم ${p.id}) × ${cart[k]}` : ''; }).filter(Boolean);
    const who = [$('custName').value.trim(), $('custCity').value.trim()].filter(Boolean).join(' — ');
    const msg = `السلام عليكم، طلب من تطبيق البارون:\n${who ? who + '\n' : ''}\n${lines.join('\n')}\n\nعدد القطع: ${count}`;
    $('sendWa').href = `https://wa.me/${(C.whatsapp || '9647710000852').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
    $('sendWa').style.opacity = count ? 1 : 0.5; $('sendWa').style.pointerEvents = count ? 'auto' : 'none';
  }

  const add = (id, n) => { cart[id] = Math.max(0, (cart[id] || 0) + n); if (!cart[id]) delete cart[id]; saveCart(); renderCart(); };

  function openProduct(id) {
    const p = products.find((x) => x.id === id); if (!p) return;
    state.sel = id; state.qty = 1;
    $('pImg').innerHTML = img(p);
    $('pCat').textContent = `${p.category} · رقم ${p.id}`; $('pName').textContent = p.name;
    $('pPrice').textContent = fmt(p) || 'السعر عند الاستفسار';
    $('pUpdated').textContent = '';
    $('pNote').textContent = p.available ? C.priceNote : 'هذه القطعة نافدة حالياً. اسأل عنها على الواتساب.';
    $('pDesc').textContent = p.review ? 'اسم أو سعر هذه القطعة يحتاج تأكيد من الوكالة.' : '';
    $('pQty').textContent = 1;
    $('productSheet').classList.add('open');
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button,.sheet'); if (!t) return;
    if (t.classList.contains('sheet') && e.target === t) { t.classList.remove('open'); return; }
    if (t.dataset.close != null) { t.closest('.sheet').classList.remove('open'); return; }
    if (t.dataset.cat) { state.cat = t.dataset.cat; state.limit = 40; render(); return; }
    if (t.dataset.more) { state.limit += 40; render(); return; }
    if (t.dataset.open) { openProduct(t.dataset.open); return; }
    if (t.dataset.add) { add(t.dataset.add, 1); t.textContent = '✓'; setTimeout(() => (t.textContent = '+'), 700); return; }
    if (t.dataset.inc) { add(t.dataset.inc, 1); return; }
    if (t.dataset.dec) { add(t.dataset.dec, -1); return; }
  });
  $('q').addEventListener('input', (e) => { state.q = e.target.value; state.limit = 40; render(); });
  $('pInc').onclick = () => { state.qty++; $('pQty').textContent = state.qty; };
  $('pDec').onclick = () => { state.qty = Math.max(1, state.qty - 1); $('pQty').textContent = state.qty; };
  $('pAdd').onclick = () => { add(state.sel, state.qty); $('productSheet').classList.remove('open'); };
  const openCart = () => { renderCart(); $('cartSheet').classList.add('open'); };
  $('cartBtn').onclick = openCart; $('bar').onclick = openCart;
  $('custName').addEventListener('input', renderCart); $('custCity').addEventListener('input', renderCart);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open')); });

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
