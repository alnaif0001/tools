/* الجزء المشترك بين أدوات نايف الدريويش.
   الحفظ في جهاز الزائر، ورسم الصفحات، وتحويلها إلى PDF أو PowerPoint. لا يوجد هنا أي اتصال بخادم. */
window.DI = (() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const still = () => document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- الحفظ في الجهاز ---- */
const mem = {};
const store = {
  get(k) { if (k in mem) return mem[k]; try { const v = localStorage.getItem('di-' + k); if (v) return mem[k] = JSON.parse(v) } catch {} return null },
  set(k, v) { mem[k] = v; try { localStorage.setItem('di-' + k, JSON.stringify(v)) } catch {} },
  del(k) { delete mem[k]; try { localStorage.removeItem('di-' + k) } catch {} }
};
const ready = fn => fn();

/* ---- تنبيه قصير يقرؤه قارئ الشاشة ---- */
let tb, tt; const toast = m => { if (!tb) { tb = document.createElement('div'); tb.className = 'di-toast'; tb.setAttribute('role', 'status') }
  (document.fullscreenElement || $('dialog[open]') || document.body).append(tb); tb.textContent = m; tb.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => tb.classList.remove('on'), 4200) };

/* ---- الألوان والخطوط، من الموقع نفسه ---- */
const C = { navy: '#160b40', plum: '#5b1fe0', sun: '#ffd23f', lilac: '#e9e2ff', paper: '#fffdf7', white: '#ffffff', mute: '#454164', hint: '#8b86a8', line: '#d9d3ee', pale: '#f5f2ff' };
const FF = { h: 'Alexandria,"IBM Plex Sans Arabic",Tahoma,sans-serif', b: '"IBM Plex Sans Arabic",Tahoma,sans-serif' };
const PF = 'Dubai'; /* خط ملفات PowerPoint: يأتي مع Office، وهو خط ملفات نايف الأصلية */

/* ---- صفحة: قائمة أشكال ونصوص بإحداثيات، تُرسم على الشاشة أو PDF أو PowerPoint ---- */
const page = (w, h, bg = C.white) => { const p = { w, h, bg, it: [] };
  p.R = (x, y, w, h, fill, o = {}) => (p.it.push({ t: 'R', x, y, w, h, fill, ...o }), p);
  p.T = (x, y, w, h, s, o = {}) => (p.it.push({ t: 'T', x, y, w, h, s: String(s ?? ''), z: 16, c: C.navy, ...o }), p);
  p.I = (x, y, w, h, src) => (p.it.push({ t: 'I', x, y, w, h, src }), p);
  p.O = (x, y, d, fill, o = {}) => (p.it.push({ t: 'O', x, y, w: d, h: d, fill, ...o }), p);
  p.G = (x, y, cols, rows, o = {}) => (p.it.push({ t: 'G', x, y, cols, rows, w: cols.reduce((a, c) => a + c.w, 0), ...o }), p);
  return p };
const A4 = bg => page(794, 1123, bg), WIDE = bg => page(1280, 720, bg);

/* النص يصغر حتى يدخل مساحته. وإن لم يدخل نقول ذلك للزائر بدل أن نقصّه بصمت */
const font = (z, o) => `${o.b ? (o.f === 'h' ? 800 : 700) : (o.f === 'h' ? 500 : 400)} ${z}px ${FF[o.f || 'b']}`;
const wrap = (c, s, w) => { const out = []; for (const par of s.split('\n')) { let ln = ''; for (let wd of par.split(' ')) {
    while (c.measureText(wd).width > w && wd.length > 1) { let n = wd.length; while (n > 1 && c.measureText((ln ? ln + ' ' : '') + wd.slice(0, n)).width > w) n--; if (n < 2 && ln) { out.push(ln); ln = ''; continue } out.push((ln ? ln + ' ' : '') + wd.slice(0, n)); ln = ''; wd = wd.slice(n) }
    const t = ln ? ln + ' ' + wd : wd; if (c.measureText(t).width > w && ln) { out.push(ln); ln = wd } else ln = t } out.push(ln) } return out };
const fit = (c, s, w, h, o) => { const lh = o.lh || (o.f === 'h' ? 1.4 : 1.6), min = Math.min(o.z, o.min || Math.max(9.5, o.z * .62)); let z = o.z, L;
  for (;; z -= .5) { c.font = font(z, o); L = wrap(c, s, w); if (L.length * z * lh <= h + z * .35 || z <= min) break }
  return { z, L, lh, over: L.length * z * lh > h + z * .6 } };
const imgs = {}; const img = src => imgs[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src });
let fr; const fonts = () => fr ||= Promise.all(['800 20px Alexandria', '500 20px Alexandria', '400 20px "IBM Plex Sans Arabic"', '700 20px "IBM Plex Sans Arabic"'].flatMap(f => [document.fonts.load(f, 'نص'), document.fonts.load(f, 'Aa1')])).catch(() => {});
const cellPad = 8;
const drawText = (c, i) => { const f = fit(c, i.s, i.w, i.h, i), H = f.L.length * f.z * f.lh, y0 = i.y + (i.va === 'm' ? (i.h - H) / 2 : i.va === 'b' ? i.h - H : 0);
  c.fillStyle = i.c; c.textBaseline = 'alphabetic'; c.direction = i.ltr ? 'ltr' : 'rtl'; c.textAlign = i.al === 'c' ? 'center' : i.al === 'l' ? 'left' : 'right';
  const x = i.al === 'c' ? i.x + i.w / 2 : i.al === 'l' ? i.x : i.x + i.w; f.L.forEach((l, k) => c.fillText(l, x, y0 + (k + .5) * f.z * f.lh + f.z * .34)); i.over = f.over; i.fz = f.z };
async function draw(cv, p, k) { await fonts(); const ims = await Promise.all(p.it.map(i => i.t === 'I' ? img(i.src) : 0));
  cv.width = Math.round(p.w * k); cv.height = Math.round(p.h * k); const c = cv.getContext('2d', { willReadFrequently: k > 1.5 }); c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high'; c.fillStyle = p.bg; c.fillRect(0, 0, p.w, p.h);
  p.it.forEach((i, n) => {
    if (i.t === 'R' || i.t === 'O') { c.beginPath(); i.t === 'O' ? c.arc(i.x + i.w / 2, i.y + i.w / 2, i.w / 2, 0, 7) : c.rect(i.x, i.y, i.w, i.h); if (i.fill) { c.fillStyle = i.fill; c.fill() } if (i.st) { c.strokeStyle = i.st; c.lineWidth = i.lw || 1; c.setLineDash(i.dash ? [4, 4] : []); c.stroke(); c.setLineDash([]) } }
    if (i.t === 'I') c.drawImage(ims[n], i.x, i.y, i.w, i.h);
    if (i.t === 'T') drawText(c, i);
    if (i.t === 'G') { let y = i.y; i.over = false; i.rows.forEach((r, ri) => { const h = i.rh?.[ri] || i.rowH; let x = i.x + i.w; r.forEach((cl, ci) => { const col = i.cols[ci], o = { z: i.z || 13, ...col, ...(typeof cl === 'object' && cl ? cl : { s: cl }) }; x -= col.w; if (o.bg || (ri === 0 && i.head)) { c.fillStyle = o.bg || i.head; c.fillRect(x, y, col.w, h) }
        const it = { x: x + cellPad, y: y + 4, w: col.w - cellPad * 2, h: h - 8, s: String(o.s ?? ''), z: o.z, b: ri === 0 && i.head ? 1 : o.b, c: ri === 0 && i.head ? (i.headc || C.white) : o.c || C.navy, al: o.al, va: 'm', lh: 1.45 }; drawText(c, it); i.over ||= it.over }); y += h; c.fillStyle = C.line; c.fillRect(i.x, y - .5, i.w, 1) }) } });
  return p.it.some(i => i.over) }

/* ---- PDF: كل صفحة صورة نظيفة بدقة الطباعة ---- */
const bytes = s => new TextEncoder().encode(s);
async function deflate(u8) { const s = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate')); return new Uint8Array(await new Response(s).arrayBuffer()) }
const u16 = s => '<FEFF' + [...Array(s.length)].map((_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
async function pdf(pages, title, onp) { const parts = [], off = []; let len = 0; const put = x => { const b = typeof x === 'string' ? bytes(x) : x; parts.push(b); len += b.length }, obj = (n, f) => { off[n] = len; put(n + ' 0 obj\n'); f(); put('\nendobj\n') };
  put('%PDF-1.5\n'); const cv = document.createElement('canvas'), N = pages.length;
  obj(1, () => put('<</Type/Catalog/Pages 2 0 R/Lang(ar)/ViewerPreferences<</Direction/R2L/DisplayDocTitle true>>>>'));
  obj(2, () => put(`<</Type/Pages/Count ${N}/Kids[${pages.map((_, i) => 4 + i * 3 + ' 0 R').join(' ')}]>>`));
  obj(3, () => put(`<</Title ${u16(title)}/Author ${u16('نايف الدريويش Naif Alduraywish')}>>`));
  for (let i = 0; i < N; i++) { onp?.(i + 1, N); const p = pages[i], k = Math.min(2.1, 2700 / Math.max(p.w, p.h)); await draw(cv, p, k); const W = cv.width, H = cv.height, w = +(p.w * .75).toFixed(2), h = +(p.h * .75).toFixed(2); let data, flt;
    if (window.CompressionStream) { const d = cv.getContext('2d').getImageData(0, 0, W, H).data, rgb = new Uint8Array(W * H * 3); for (let a = 0, b = 0; a < d.length; a += 4) { rgb[b++] = d[a]; rgb[b++] = d[a + 1]; rgb[b++] = d[a + 2] } data = await deflate(rgb); flt = 'FlateDecode' }
    else { const s = atob(cv.toDataURL('image/jpeg', .93).split(',')[1]); data = Uint8Array.from(s, c => c.charCodeAt(0)); flt = 'DCTDecode' }
    const o = 4 + i * 3, cs = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
    obj(o, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${o + 2} 0 R>>>>/Contents ${o + 1} 0 R>>`));
    obj(o + 1, () => put(`<</Length ${cs.length}>>stream\n${cs}\nendstream`));
    obj(o + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/${flt}/Length ${data.length}>>stream\n`); put(data); put('\nendstream') }) }
  cv.width = cv.height = 1; const x = len, n = 4 + N * 3; put(`xref\n0 ${n}\n0000000000 65535 f \n` + off.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${n}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' }) }

/* ---- PowerPoint: نصوص وجداول حقيقية قابلة للتعديل ---- */
const base = document.currentScript?.src || ''; let lib;
const loadLib = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('di-pptxgen.js', base); s.onload = ok; s.onerror = () => { lib = 0; no(new Error('lib')) }; document.head.append(s) });
async function pptx(pages, title) { await loadLib(); await fonts(); const P = new window.PptxGenJS(), u = v => +(v / 96).toFixed(4), hx = c => c.slice(1), c = document.createElement('canvas').getContext('2d');
  P.defineLayout({ name: 'DI', width: u(pages[0].w), height: u(pages[0].h) }); P.layout = 'DI'; P.rtlMode = true; P.title = title; P.author = 'Naif Alduraywish'; P.company = 'نايف الدريويش'; P.theme = { headFontFace: PF, bodyFontFace: PF };
  const al = a => a === 'c' ? 'center' : a === 'l' ? 'left' : 'right';
  for (const p of pages) { const s = P.addSlide(); s.background = { color: hx(p.bg) };
    for (const i of p.it) { const b = { x: u(i.x), y: u(i.y), w: u(i.w), h: u(i.h) };
      if (i.t === 'R' || i.t === 'O') s.addShape(i.t === 'O' ? 'ellipse' : 'rect', { ...b, ...(i.fill ? { fill: { color: hx(i.fill) } } : {}), line: i.st ? { color: hx(i.st), width: (i.lw || 1) * .75, dashType: i.dash ? 'dash' : 'solid' } : undefined });
      if (i.t === 'I') s.addImage({ ...b, data: i.src, altText: 'شعار نايف الدريويش' });
      if (i.t === 'T' && i.s) { const f = fit(c, i.s, i.w, i.h, i); s.addText(i.s, { ...b, margin: 0, fontFace: PF, fontSize: Math.round(f.z * .75 * 10) / 10, bold: !!i.b, color: hx(i.c), align: al(i.al), valign: i.va === 'm' ? 'middle' : i.va === 'b' ? 'bottom' : 'top', rtlMode: !i.ltr, lang: 'ar-SA', lineSpacingMultiple: i.f === 'h' ? .92 : 1.05, wrap: true }) }
      if (i.t === 'G') s.addTable(i.rows.map((r, ri) => r.map((cl, ci) => { const col = i.cols[ci], o = { z: i.z || 13, ...col, ...(typeof cl === 'object' && cl ? cl : { s: cl }) }, hd = ri === 0 && i.head; return { text: String(o.s ?? ''), options: { fontFace: PF, fontSize: o.z * .75, bold: !!(hd || o.b), color: hx(hd ? (i.headc || C.white) : o.c || C.navy), fill: { color: hx(hd ? i.head : o.bg || p.bg) }, align: al(o.al), valign: 'middle', rtlMode: true, lang: 'ar-SA', margin: [3, 6, 3, 6] } } }).reverse()),
        { x: u(i.x), y: u(i.y), w: u(i.w), colW: i.cols.map(k => u(k.w)).reverse(), rowH: i.rows.map((_, ri) => u(i.rh?.[ri] || i.rowH)), border: { type: 'solid', pt: .75, color: hx(C.line) } }) } }
  return P.write({ outputType: 'blob' }) }

/* ---- التحميل ---- */
async function save(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); toast('جاهز: ' + name); return true }
let busy = false;
/* kind: pdf أو pptx. make ترجع الصفحات */
async function give(btn, kind, name, make) { if (busy) return; busy = true; const was = btn.innerHTML; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'نجهّز الملف…';
  try { await new Promise(r => setTimeout(r, 30)); const ps = await make(), b = kind === 'pdf' ? await pdf(ps, name, (i, n) => { if (n > 1) btn.textContent = `صفحة ${i} من ${n}` }) : await pptx(ps, name); await save(name.replace(/[\\/:*?"<>|]/g, ' ') + '.' + kind, b) }
  catch (e) { console.error(e); toast('لم يكتمل تجهيز الملف. جرّب مرة ثانية.') } finally { busy = false; btn.innerHTML = was; btn.removeAttribute('aria-busy') } }

/* ---- عناصر تتكرر في الملفات ---- */
const LR = 426 / 640, LOGO = window.DI_LOGO || {};
const today = () => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
const dstr = s => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m - 1, d)) };
const num = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n % 100 >= 3 && n % 100 <= 10 ? n + ' ' + few : n + ' ' + many;
const copy = async s => { try { await navigator.clipboard.writeText(s); toast('نُسخ النص.') } catch { toast('حدّد النص وانسخه يدويًا.') } };
const mctx = document.createElement("canvas").getContext("2d");
/* ارتفاع نص في عرض معيّن، لصفحات يطول محتواها ويقصر */
const tall = (s, w, o) => { mctx.font = font(o.z, o); return wrap(mctx, String(s ?? ""), w).length * o.z * (o.lh || (o.f === "h" ? 1.4 : 1.6)) };
return { tall, $, $$, esc, still, store, ready, toast, C, page, A4, WIDE, draw, pdf, pptx, give, save, LOGO, LR, today, dstr, num, copy, fonts };
})();
