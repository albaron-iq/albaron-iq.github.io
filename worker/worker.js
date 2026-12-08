// وكيل البحث الذكي لموقع وكالة البارون
// POST /ask  {q}  →  {ids:[...], reply:"..."}
const SITE = 'https://albaron-iq.github.io';
const SHEET = 'https://docs.google.com/spreadsheets/d/1K3RmhOw2mrDjjgQuzSx-slGHVxdFxt8kQ2Cnx4IdjXM/export?format=csv&gid=98829136';
const ORIGINS = ['https://albaron-iq.github.io'];
const MODELS = ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
let CACHE = { at: 0, text: '', ids: new Set() };

const cors = (origin) => ({
  'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
});
const json = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ...h } });

function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const h = rows.shift() || [];
  return rows.map((r) => Object.fromEntries(h.map((k, i) => [k.trim(), (r[i] || '').trim()])));
}
const yes = (v) => /^(نعم|اي|ايه|1|yes|true|✓|✔)$/i.test(String(v || '').trim());

async function catalog() {
  if (CACHE.text && Date.now() - CACHE.at < 30 * 60e3) return CACHE;
  const get = (p) => fetch(SITE + '/' + p + '?t=' + Date.now()).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [items, edits, ...parts] = await Promise.all([get('data/items.json'), get('data/edits.json'),
    ...Array.from({ length: 20 }, (_, i) => get(`data/parts/part_${String(i + 1).padStart(2, '0')}.json`))]);
  const ed = edits || {};
  try {
    const rows = parseCSV(await (await fetch(SHEET)).text());
    for (const r of rows) {
      const n = r['رقم']; if (!n) continue; const e = ed[n] = ed[n] || {};
      if (r['الاسم']) e.name = r['الاسم']; if (r['التصنيف']) e.category = r['التصنيف'];
      if (yes(r['مخفي'])) e.hidden = true;
    }
  } catch (e) {}
  const has = new Set((items || []).map((i) => String(i.n)));
  const lines = []; const ids = new Set();
  for (const r of parts.flat().filter(Boolean)) {
    const n = String(r.n); const e = ed[n] || {};
    if (r.kind === 'promo' || !has.has(n) || e.hidden) continue;
    const name = e.name || r.name; if (!name) continue;
    lines.push(`${n}|${name}|${e.category || r.category || ''}${r.codes ? '|' + r.codes : ''}`); ids.add(Number(n));
  }
  CACHE = { at: Date.now(), text: lines.join('\n'), ids };
  return CACHE;
}

const PROMPT = (cat, q) => `أنت مساعد بحث بموقع «وكالة البارون» لبيع قطع غيار السيارات بالجملة في بغداد. الزبائن عراقيين ويكتبون باللهجة العراقية وبأغلاط إملائية وأحياناً يكتبون كود القطعة.
عندك قائمة القطع (رقم|الاسم|القسم|أكواد). مهمتك تلگى القطع اللي تطابق طلب الزبون من هالقائمة بس.
- رجّع أرقام القطع المطابقة (أكثر شي 12) مرتبة من الأقرب. لا تخترع رقم مو موجود.
- انتبه للمرادفات: بيرنك=بولبرن، سنترلوك=سنتر لوك=بطل سنتر، ستيرن=سترن=شريط ستيرن، كلوب=لمبة، فيتبم=طرمبة بنزين، وأسماء السيارات (النترا، سوناتا، اوبتما، سنتافيا…).
- إذا الزبون ذكر سيارة أو موديل، فضّل القطع اللي تخصها. إذا ماكو مطابق بالضبط، رجّع الأقرب ووضّح بالرد.
- reply: جملة أو جملتين باللهجة العراقية، قصيرة وبسيطة (أغلب الزبائن ما يقرون زين). لا تذكر أسعار. إذا ماكو شي، گول «ما لگيناها بالموقع، اضغط زر الواتساب واسألنا عنها».
القائمة:
${cat}

طلب الزبون: ${q}`;

async function ask(env, q) {
  const { text, ids } = await catalog();
  const body = {
    contents: [{ role: 'user', parts: [{ text: PROMPT(text, q) }] }],
    generationConfig: { temperature: 0.1, responseMimeType: 'application/json',
      responseSchema: { type: 'OBJECT', properties: { ids: { type: 'ARRAY', items: { type: 'INTEGER' } }, reply: { type: 'STRING' } }, required: ['ids', 'reply'] } },
  };
  let last = '';
  for (const m of (env.MODEL ? [env.MODEL] : []).concat(MODELS)) {
    const call = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY }, body: JSON.stringify(body) });
    let r = await call();
    if (r.status === 503 || r.status === 500) { await new Promise((ok) => setTimeout(ok, 700)); r = await call(); }
    if (!r.ok) { last = r.status + ' ' + (await r.text()).slice(0, 200); continue; }
    const j = await r.json();
    const t = j?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '{}';
    let o; try { o = JSON.parse(t); } catch (e) { o = { ids: [], reply: '' }; }
    return { ids: (o.ids || []).map(Number).filter((n) => ids.has(n)).slice(0, 12), reply: String(o.reply || '').slice(0, 400), model: m };
  }
  throw new Error(last || 'no model');
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const h = cors(origin);
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    const url = new URL(req.url);
    if (url.pathname === '/' && req.method === 'GET') return json({ ok: true, ready: !!env.GEMINI_KEY }, 200, h);
    if (url.pathname !== '/ask' || req.method !== 'POST') return json({ error: 'not found' }, 404, h);
    if (origin && !ORIGINS.includes(origin)) return json({ error: 'forbidden' }, 403, h);
    if (!env.GEMINI_KEY) return json({ error: 'no key' }, 503, h);
    let q = '';
    try { q = String((await req.json()).q || '').trim().slice(0, 300); } catch (e) {}
    if (q.length < 2) return json({ error: 'empty' }, 400, h);
    try { return json(await ask(env, q), 200, h); }
    catch (e) { return json({ error: 'busy', detail: String(e.message || e).slice(0, 200) }, 503, h); }
  },
};
