// عرض ثلاثي الأبعاد مفكك لبلك (شمعة احتراق): القطع تتفكك ويه السحب أو المؤشر، وكل قطعة عليها اسمها
// مبني بطريقة مهارة exploded-view: كل قطعة مجموعة وحدة، تتحرك بمراحل، والأسماء بعمودين على الجوانب ويه خطوط تأشير
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

export function mountPlug(root) {
  const stage = root.querySelector('.xv-stage');
  const canvas = root.querySelector('canvas');
  const labelsEl = root.querySelector('.xv-labels');
  const svg = root.querySelector('.xv-lines');
  const range = root.querySelector('input[type=range]');
  const cap = root.querySelector('.xv-cap');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.6, 11);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899bb, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd27a, 1.4); rim.position.set(-5, 2, -4); scene.add(rim);

  const steel = () => new THREE.MeshStandardMaterial({ color: 0xd3d8e0, metalness: 0.45, roughness: 0.38 });
  const nickel = () => new THREE.MeshStandardMaterial({ color: 0xc4c8d0, metalness: 0.5, roughness: 0.3 });
  const ceramic = () => new THREE.MeshStandardMaterial({ color: 0xf6f4ee, metalness: 0, roughness: 0.35 });
  const copper = () => new THREE.MeshStandardMaterial({ color: 0xd08a4c, metalness: 0.55, roughness: 0.32 });

  const asm = new THREE.Group(); scene.add(asm);
  const parts = [];
  const part = (name, note, explode, stage, anchor, build) => {
    const g = new THREE.Group(); build(g); g.userData = { name, note, explode: new THREE.Vector3(...explode), stage, anchor: new THREE.Vector3(...anchor), base: g.position.clone() };
    asm.add(g); parts.push(g); return g;
  };
  const cyl = (rt, rb, h, mat, seg = 48) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

  // رأس التوصيل (الطرف العلوي)
  part('رأس التوصيل', 'يركب بيه واير البلك', [0, 1.5, 0], 0, [0.3, 3.05, 0], (g) => {
    const m = nickel(); const a = cyl(0.3, 0.3, 0.42, m); a.position.y = 3.05; g.add(a);
    const b = cyl(0.16, 0.16, 0.4, m); b.position.y = 2.7; g.add(b);
  });
  // العازل السيراميك بحلقاته
  part('العازل السيراميك', 'يمنع الكهرباء تطلع لجسم المحرك', [0, 0.85, 0], 1, [0.5, 1.6, 0], (g) => {
    const m = ceramic(); const body = cyl(0.42, 0.5, 2.0, m); body.position.y = 1.5; g.add(body);
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.47 - i * 0.01, 0.05, 12, 48), m); r.rotation.x = Math.PI / 2; r.position.y = 1.0 + i * 0.28; g.add(r); }
    const core = cyl(0.22, 0.22, 1.9, m); core.position.y = -0.45; g.add(core);
    const nose = cyl(0.14, 0.2, 0.5, m); nose.position.y = -1.45; g.add(nose);
  });
  // الصامولة السداسية
  part('السداسي', 'مكان المفتاح حتى تفتح وتشد البلك', [0, 0.22, 0], 2, [0.62, 0.2, 0], (g) => {
    const h = cyl(0.66, 0.66, 0.6, steel(), 6); h.position.y = 0.2; g.add(h);
  });
  // الجوان
  part('الجوان', 'حلقة تمنع تسريب الضغط', [0, -0.25, 0], 2, [0.55, -0.18, 0], (g) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 16, 64), copper()); t.rotation.x = Math.PI / 2; t.position.y = -0.18; g.add(t);
  });
  // السن (القلاووظ)
  part('السن', 'ينلف بالمحرك، قياسه ١٤ أو ١٦', [0, -0.75, 0], 1, [0.4, -0.8, 0], (g) => {
    const m = steel(); const c = cyl(0.36, 0.36, 1.1, m); c.position.y = -0.85; g.add(c);
    for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 8, 40), m); r.rotation.x = Math.PI / 2; r.position.y = -0.4 - i * 0.14; g.add(r); }
  });
  // القطب
  part('القطب والكتف', 'هنا تطلع الشرارة', [0, -1.3, 0], 0, [0.3, -1.6, 0], (g) => {
    const m = nickel(); const c = cyl(0.05, 0.05, 0.35, m); c.position.y = -1.6; g.add(c);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.1), m); arm.position.set(0.3, -1.55, 0); g.add(arm);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.1), m); tip.position.set(0.14, -1.82, 0); g.add(tip);
  });
  asm.position.y = -0.55;

  // الأسماء
  const nodes = parts.map((p, i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'xv-label ' + (i % 2 ? 'r' : 'l');
    el.innerHTML = `<b>${p.userData.name}</b><span>${p.userData.note}</span>`;
    el.addEventListener('click', () => pick(i)); labelsEl.appendChild(el);
    const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); svg.appendChild(ln);
    return { el, ln };
  });
  let focus = -1;
  const pick = (i) => { focus = focus === i ? -1 : i; nodes.forEach((n, j) => { n.el.classList.toggle('focus', j === focus); n.ln.classList.toggle('focus', j === focus); }); cap.textContent = focus < 0 ? 'اضغط على أي قطعة حتى تشوف اسمها' : parts[focus].userData.name + ' · ' + parts[focus].userData.note; };

  // التفكيك
  let target = 0, t = 0;
  const stages = Math.max(...parts.map((p) => p.userData.stage)) + 1;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const apply = () => {
    parts.forEach((p) => {
      const s0 = p.userData.stage / (stages + 1), local = Math.min(1, Math.max(0, (t - s0) / (1 - s0)));
      p.position.copy(p.userData.explode).multiplyScalar(ease(local));
    });
  };
  range.addEventListener('input', () => { target = range.value / 100; userSet = true; });
  let userSet = false;
  // ويه السحب: كل ما تنزل بالقسم تتفكك أكثر (إلا إذا حرّك المستخدم الشريط)
  const onScroll = () => {
    if (userSet) return;
    const r = root.getBoundingClientRect(), vh = innerHeight;
    const p = 1 - Math.min(1, Math.max(0, (r.top + r.height * 0.35) / vh));
    target = Math.min(1, Math.max(0, (p - 0.15) / 0.55)); range.value = Math.round(target * 100);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // تدوير بالسحب
  let rotY = -0.5, vel = reduce ? 0 : 0.0035, drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, r: rotY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag) rotY = drag.r + (e.clientX - drag.x) * 0.01; });
  canvas.addEventListener('pointerup', () => { drag = null; });

  // الحجم
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = (w < 560 ? 17.5 : 15) * Math.max(1, 1.1 * (h / w < 1 ? 1 : 1)); camera.updateProjectionMatrix();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  };
  new ResizeObserver(size).observe(stage); size();

  // الأسماء بعمودين، تتبع القطع وما تغطي البلك
  const v = new THREE.Vector3();
  const placeLabels = () => {
    const w = stage.clientWidth, h = stage.clientHeight, narrow = w < 560;
    labelsEl.classList.toggle('narrow', narrow);
    const cols = { l: [], r: [] };
    parts.forEach((p, i) => {
      v.copy(p.userData.anchor); p.localToWorld(v); v.project(camera);
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
      cols[i % 2 ? 'r' : 'l'].push({ i, x, y });
    });
    for (const side of ['l', 'r']) {
      const list = cols[side].sort((a, b) => a.y - b.y); let last = -1e9;
      list.forEach((o) => {
        const n = nodes[o.i], lh = n.el.offsetHeight || 40; const wide = innerWidth >= 880, top0 = wide ? 40 : 6, bot0 = wide ? 8 : 34; let y = Math.max(o.y - lh / 2, last + 8, top0); y = Math.min(y, h - lh - bot0); last = y + lh;
        n.el.style.transform = `translate(0, ${y}px)`;
        const lx = side === 'l' ? n.el.offsetLeft + n.el.offsetWidth : n.el.offsetLeft;
        n.ln.setAttribute('x1', lx); n.ln.setAttribute('y1', y + lh / 2); n.ln.setAttribute('x2', o.x); n.ln.setAttribute('y2', o.y);
      });
    }
  };

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(root);
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible) return;
    t += (target - t) * (reduce ? 1 : 0.12); apply();
    if (!drag) rotY += vel; asm.rotation.y = rotY;
    renderer.render(scene, camera); placeLabels();
  };
  loop(); pick(-1);
  root.classList.add('ready');
}
