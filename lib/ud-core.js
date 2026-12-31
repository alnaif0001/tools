/* المشترك بين الأدوات الأربع: التواريخ، والحفظ مع التراجع، وأزرار الملف. يعتمد على di-core.js */
window.UD = (() => { const { $, store, toast, give, copy, C, WIDE, LOGO, LR } = DI;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const at = (s, n = 0) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d + n) };
const f = o => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', o), F1 = f({ day: 'numeric', month: 'long' }), F2 = f({ weekday: 'long' }), F3 = f({ day: 'numeric', month: 'long', year: 'numeric' });
const now = () => iso(new Date()), plus = (s, n) => iso(at(s, n));
const dm = s => s ? F1.format(at(s)) : '', dl = s => s ? `${F2.format(at(s))} ${F1.format(at(s))}` : '', dy = s => s ? F3.format(at(s)) : '';
const months = (s, n) => { const d = at(s); d.setMonth(d.getMonth() + n); return iso(d) };
/* أيام العمل من الأحد إلى الخميس. يوم الوصول نفسه لا يُحسب */
const work = d => d.getDay() < 5;
const wdays = (a, b) => { let n = 0, x = at(a); const e = at(b); while (x < e) { x.setDate(x.getDate() + 1); if (work(x)) n++ } return n };
const addW = (s, n) => { const x = at(s), k = Math.sign(n); let r = Math.abs(n); while (r) { x.setDate(x.getDate() + k); if (work(x)) r-- } return iso(x) };
const id = () => 'x' + Math.random().toString(36).slice(2, 9);
const grow = (r = document) => r.querySelectorAll('textarea').forEach(t => { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = t.scrollHeight + 3 + 'px' });
const go = (s, b = 'center') => $(s)?.scrollIntoView({ behavior: DI.still() ? 'auto' : 'smooth', block: b });
/* رأس صفحة الملف وتذييلها */
const head = (tool, t, s) => { const p = WIDE(); p.R(0, 0, 1280, 120, C.navy).I(48, 22, 114, 114 * LR, LOGO.white).T(200, 16, 1032, 54, t, { f: 'h', b: 1, z: 34, c: C.white, va: 'm' }).T(200, 72, 1032, 30, s, { z: 17, c: '#cdc8ef' });
  return p.R(48, 676, 1184, 1, C.line).T(640, 684, 592, 22, `من «${tool}» · نايف الدريويش · Naif Alduraywish`, { z: 12.5, c: C.mute }) };

/* o: key, sample, blank, ok, draw (كامل), paint (أثناء الكتابة)، set (حقل data-f)، fname, pages, text */
function tool(o) { let S, past = [], base = null; const save = () => store.set(o.key, S), show = (s, v) => { const e = $(s); if (e) e.hidden = !v };
  const bar = () => { show('#ud-undo', past.length); show('#ud-ex', S.sample); show('#ud-sample', !S.sample) };
  const T = { get S() { return S },
    draw() { const k = document.activeElement?.dataset?.k; o.draw(S); bar(); grow(); if (k) $(`[data-k="${k}"]`)?.focus({ preventScroll: true }) },
    commit(fn, keep) { T.settle(); past.push(JSON.stringify(S)); if (past.length > 40) past.shift(); if (!keep) S.sample = false; fn(S); save(); T.draw() },
    settle() { if (base !== null) { if (base !== JSON.stringify(S)) past.push(base); base = null; bar() } },
    undo() { T.settle(); if (!past.length) return; S = JSON.parse(past.pop()); save(); o.reset?.(S); T.draw(); toast('تراجعنا خطوة.') } };
  document.addEventListener('input', e => { const t = e.target; if (!t.dataset?.f) return; if (base === null) base = JSON.stringify(S); S.sample = false; o.set(S, t); save(); o.paint(S, t); bar(); if (t.tagName === 'TEXTAREA') { t.style.height = 'auto'; t.style.height = t.scrollHeight + 3 + 'px' } });
  document.addEventListener('change', e => { if (e.target.dataset?.f) T.settle() });
  document.addEventListener('click', e => { const q = s => e.target.closest(s); let b;
    if (q('#ud-undo')) T.undo(); else if (q('#ud-new')) { T.commit(() => { S = o.blank(); S.sample = false; o.reset?.(S) }); toast('بدأنا من جديد. زر التراجع يعيد ما كان.') } else if (q('#ud-sample')) { T.commit(() => { S = o.sample(); o.reset?.(S) }, 1); toast('رجع المثال.') }
    else if (b = q('#ud-pdf')) give(b, 'pdf', o.fname(S), () => o.pages(S)); else if (b = q('#ud-ppt')) give(b, 'pptx', o.fname(S), () => o.pages(S)); else if (q('#ud-copy')) copy(o.text(S)) });
  DI.ready(() => { S = store.get(o.key); if (!S || !o.ok(S)) { S = o.sample(); S.sample = true } o.reset?.(S); T.draw() });
  let gw = innerWidth; addEventListener('resize', () => { if (innerWidth !== gw) { gw = innerWidth; grow() } });
  document.fonts?.ready?.then?.(() => grow());
  T.pages = () => o.pages(S); T.text = () => o.text(S); return window.UD_T = T }
return { iso, at, now, plus, dm, dl, dy, months, wdays, addW, id, grow, go, head, tool };
})();
