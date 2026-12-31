/* «أين وقفت رسالتك؟»: مسار اعتماد الرسالة، عند من هي الآن، وكم يوم عمل بقيت عنده مقابل المهلة. */
(() => { const { $, esc, num, C } = DI, { now, dm, dl, wdays, addW, id, go, head } = UD;
const D = n => num(n, 'يوم عمل', 'يومَي عمل', 'أيام عمل', 'يوم عمل'), D0 = n => n ? num(n, 'يوم', 'يومان', 'أيام', 'يومًا') : 'اليوم', LIM = n => num(n, 'يوم واحد', 'يومان', 'أيام', 'يومًا');
const ago = n => n ? addW(now(), -n) : now();
const PATH = () => [['الكتابة', 'سارة', 1], ['مراجعة المعلومة', 'فهد', 1], ['الموارد البشرية', 'نورة', 1], ['الاعتماد', 'خالد', 1], ['الإرسال', 'سارة', 1]].map((x, i) => ({ id: 's' + i, n: x[0], w: x[1], l: x[2] }));
/* المثال: كم يوم عمل بقيت الرسالة في كل خطوة، حتى مكانها اليوم */
const log = (...n) => { let a = n.reduce((s, x) => s + x, 0); return n.map((x, i) => { const from = ago(a); a -= x; return { s: 's' + i, a: from, b: i === n.length - 1 ? '' : ago(a) } }) };
const sample = () => ({ v: 1, sample: true, p: PATH(), ms: [{ id: 'm0', t: 'تحديث سياسة العمل عن بُعد', need: addW(now(), 2), log: log(1, 2, 1, 4) }, { id: 'm1', t: 'التسجيل في التأمين الطبي', need: addW(now(), 5), log: log(1, 1) }, { id: 'm2', t: 'جدول إجازة العيد', need: addW(now(), 7), log: log(0) }, { id: 'm3', t: 'نتائج استبيان الرضا', need: ago(2), log: log(2, 1, 2, 5, 1).map((x, i) => i === 4 ? { ...x, b: ago(0) } : x), end: ago(0) }] });
const blank = () => ({ v: 1, p: PATH().map(x => ({ ...x, w: '' })), ms: [] });
let M = null, ed = null;
const step = (S, i) => S.p.find(x => x.id === i), cur = m => m.log[m.log.length - 1];
const spent = (m, s) => m.log.filter(x => x.s === s).reduce((n, x) => n + wdays(x.a, x.b || now()), 0);
const total = m => wdays(m.log[0].a, m.end || now());
const back = m => m.log.length - new Set(m.log.map(x => x.s)).size;
const who = s => s.w.trim() || `مسؤول ${s.n}`;
const pick = S => S.ms.find(x => x.id === M) || S.ms.filter(m => !m.end).sort((a, b) => over(S, b) - over(S, a))[0] || S.ms[0];
const over = (S, m) => m.end ? -99 : spent(m, cur(m).s) - step(S, cur(m).s).l;
const remind = (S, m) => { const s = step(S, cur(m).s), n = wdays(cur(m).a, now()); return `السلام عليكم${s.w.trim() ? ' ' + s.w.trim() : ''}،\nرسالة «${m.t}» عندك ${n ? 'منذ ' + D(n) : 'من اليوم'}${m.need ? `، وموعد إرسالها ${dl(m.need)}` : ''}.\nأحتاج منك واحدًا من اثنين: «موافق»، أو التعديل الذي تريده.\nوإذا كان غيرك أنسب لهذه الخطوة، فمن هو؟` };
/* أين تذهب الأيام: مجموع أيام كل الرسائل في كل خطوة مقابل المهلة */
const sums = S => S.p.map(s => { const x = S.ms.filter(m => m.log.some(l => l.s === s.id)); return { s, n: x.reduce((a, m) => a + spent(m, s.id), 0), k: x.length } });

function hero(S) { const m = pick(S), F = $('#wq-find'), X = $('#wq-next'), one = $('#wq-one'); ['#wq-ok', '#wq-back'].forEach(i => { $(i).hidden = !m || !!m.end });
  if (!m) { $('#wq-t').textContent = ''; $('#wq-line').innerHTML = ''; F.textContent = 'لا توجد رسائل بعد.'; X.textContent = 'أضف رسالة تنتظر الاعتماد الآن، واكتب متى خرجت منك.'; one.textContent = 'أضف رسالة'; one.dataset.do = 'add'; return }
  M = m.id; const at = m.end ? S.p.length : S.p.findIndex(s => s.id === cur(m).s), s = S.p[at]; $('#wq-t').textContent = m.t;
  $('#wq-line').innerHTML = S.p.map((s, i) => { const n = spent(m, s.id), been = m.log.some(l => l.s === s.id), ov = been && n > s.l; return `<li class="${i < at ? 'done' : i === at ? 'here' : 'wait'}${ov ? ' ov' : ''}${i ? '' : ' fst'}"${i === at ? ' aria-current="step"' : ''}><span class="wq-n">${been ? (n || '0') : ''}</span><span class="wq-dot"></span><div><b>${esc(s.n)}</b><p>${esc(s.w || 'بلا اسم')}</p><small>${been ? `${n === 0 ? 'أقل من يوم' : n === 1 ? 'يوم عمل' : n === 2 ? 'يوما عمل' : n <= 10 ? 'أيام عمل' : 'يوم عمل'}، والمهلة ${LIM(s.l)}` : `المهلة ${LIM(s.l)}`}</small></div></li>` }).join('');
  if (m.end) { const ex = S.p.reduce((a, s) => a + Math.max(0, spent(m, s.id) - s.l), 0); F.textContent = `وصلت بعد ${D(total(m))}.`; X.textContent = ex ? `${ex === 1 ? 'يوم واحد' : ex === 2 ? 'يومان' : num(ex, '', '', 'أيام', 'يومًا')} منها فوق المهلة.${m.need && m.end > m.need ? ` وتأخرت عن موعدها، ${dm(m.need)}.` : ''}` : 'كل خطوة التزمت بمهلتها.'; one.textContent = 'شاهد أين تذهب الأيام'; one.dataset.do = 'days'; return }
  const n = spent(m, s.id), left = m.need ? (m.need < now() ? -1 : wdays(now(), m.need)) : null, rest = S.p.slice(at + 1).reduce((a, x) => a + x.l, 0) + Math.max(0, s.l - n);
  F.textContent = n > s.l ? `واقفة عند ${who(s)} منذ ${D(n)}.` : n ? `عند ${who(s)} منذ ${D(n)}، ضمن المهلة.` : `وصلت إلى ${who(s)} اليوم.`;
  X.textContent = left === null ? 'لا يوجد لها موعد. والرسالة التي بلا موعد يسهل تأجيلها.' : left < 0 ? `فات موعدها، ${dl(m.need)}.` : left === 0 ? 'موعدها اليوم.' : `موعدها ${dl(m.need)}.${rest > left ? ` والخطوات الباقية تحتاج ${D(rest)} وبقي ${D0(left)}.` : ''}`;
  if (back(m)) X.textContent += ` رجعت للتعديل ${back(m) === 1 ? 'مرة' : back(m) === 2 ? 'مرتين' : num(back(m), '', '', 'مرات', 'مرة')}.`;
  one.textContent = n > s.l || (left !== null && left < 1) ? 'انسخ تذكيرًا لطيفًا' : 'انسخ رسالة متابعة'; one.dataset.do = 'copy'; $('#wq-ok').textContent = at === S.p.length - 1 ? 'أُرسلت للموظفين' : `وافق. انقلها إلى ${S.p[at + 1].n}`; $('#wq-back').hidden = at === 0 }
function draw(S) { hero(S);
  $('#wq-rows').innerHTML = S.ms.length ? [...S.ms].sort((a, b) => over(S, b) - over(S, a)).map(m => { const s = step(S, cur(m).s), n = spent(m, s.id); return `<li><button type="button" class="wq-o" data-m="${m.id}" data-k="m${m.id}"><b>${esc(m.t)}</b><span>${m.end ? `وصلت ${dl(m.end)}` : `${esc(s.n)}، ${esc(who(s))}`}</span></button><p><span${over(S, m) > 0 ? ' class="ov"' : ''}>${m.end ? `${D0(total(m))} كلها` : n ? D0(n) : 'وصلت اليوم'}</span></p><button type="button" class="tlink" data-e="${m.id}" data-k="e${m.id}" aria-label="عدّل: ${esc(m.t)}">عدّل</button></li>` }).join('') : '<li class="none">لا توجد رسائل بعد.</li>';
  const R = sums(S), mx = Math.max(1, ...R.map(r => r.n)), all = R.reduce((a, r) => a + r.n, 0), top = R.reduce((a, r) => r.n > a.n ? r : a, R[0]);
  $('#wq-dh').textContent = !all ? 'أين تذهب الأيام؟' : `${top.n} من ${num(all, 'يوم', 'يومين', 'أيام', 'يومًا')} ذهبت في ${top.s.n}`;
  $('#wq-bars').innerHTML = R.map(r => `<li><b>${esc(r.s.n)}</b><div><i style="width:${r.n / mx * 100}%"${r.n > r.s.l * r.k ? ' class="ov"' : ''}></i></div><span>${r.n ? D0(r.n) : 'لا شيء'}</span></li>`).join('');
  $('#wq-path').innerHTML = S.p.map((s, i) => `<li><label><span class="sr">الخطوة</span><input data-f="n" data-i="${s.id}" data-k="pn${s.id}" value="${esc(s.n)}" maxlength="26"></label><label><span class="sr">الاسم</span><input data-f="w" data-i="${s.id}" data-k="pw${s.id}" value="${esc(s.w)}" maxlength="30" placeholder="اسم واحد"></label><label><span class="sr">المهلة بأيام العمل</span><input type="number" min="1" max="30" data-f="l" data-i="${s.id}" data-k="pl${s.id}" value="${s.l}"></label><button type="button" class="tlink" data-rm="${s.id}"${S.p.length < 3 ? ' disabled' : ''} aria-label="احذف خطوة ${esc(s.n)}">احذف</button></li>`).join('');
  $('#wq-addp').hidden = S.p.length >= 7; paint(S, null, 1) }
function paint(S, t, own) { const sum = S.p.reduce((a, s) => a + s.l, 0); $('#wq-sum').textContent = `إذا التزم الجميع تصل الرسالة في ${D(sum)}.${S.p.length > 5 ? ' كل خطوة تزيدها تؤخر كل رسالة. من يكفي أن يعلم فقط؟' : ''}`; if (!own) hero(S) }

/* ---- نافذة الرسالة ---- */
const dlg = $('#wq-dlg');
function open(m) { ed = m || null; const S = T.S; $('#wq-fh').textContent = m ? 'عدّل الرسالة' : 'أضف رسالة'; $('#wq-ft').value = m?.t || ''; $('#wq-fn').value = m?.need || ''; $('#wq-fs').innerHTML = S.p.map(s => `<option value="${s.id}">${esc(s.n)}${s.w ? '، ' + esc(s.w) : ''}</option>`).join(''); $('#wq-fs').value = m ? cur(m).s : S.p[0].id; $('#wq-fa').max = now(); $('#wq-fa').value = m ? cur(m).a : now(); $('#wq-del').hidden = !m; $('#wq-where').hidden = !!m?.end; dlg.showModal(); $('#wq-ft').focus() }
$('#wq-form').onsubmit = e => { e.preventDefault(); const t = $('#wq-ft').value.trim(); if (!t) return $('#wq-ft').reportValidity?.(); let a = $('#wq-fa').value || now(); if (a > now()) a = now(); const s = $('#wq-fs').value, need = $('#wq-fn').value, o = ed; dlg.close();
  T.commit(S => { if (!o) { const m = { id: id(), t, need, log: [{ s, a, b: '' }] }; S.ms.push(m); M = m.id } else { const m = S.ms.find(x => x.id === o.id); m.t = t; m.need = need; if (!m.end) { const c = cur(m), pv = m.log[m.log.length - 2]; if (pv && a < pv.a) a = pv.a; if (c.s !== s) { c.s = s } c.a = a; if (pv) pv.b = a } } }); DI.toast(o ? 'عُدّلت الرسالة.' : 'أُضيفت الرسالة.') };
$('#wq-x').onclick = () => dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
$('#wq-del').onclick = () => { const o = ed; dlg.close(); T.commit(S => { S.ms = S.ms.filter(x => x.id !== o.id); M = null }); DI.toast('حُذفت. زر التراجع يعيدها.') };

/* ---- الملف ---- */
const name = 'أين وقفت رسالتك؟';
function pages(S) { const L = S.ms.filter(m => !m.end).sort((a, b) => over(S, b) - over(S, a)), done = S.ms.filter(m => m.end), late = L.filter(m => over(S, m) > 0).length, out = [], per = 9, A = [...L, ...done];
  for (let i = 0; i < Math.max(1, A.length); i += per) { const p = head(name, 'أين وقفت الرسائل؟', `حتى ${dl(now())}`); p.T(48, 138, 1184, 46, late ? num(late, 'رسالة واحدة تجاوزت المهلة.', 'رسالتان تجاوزتا المهلة.', 'رسائل تجاوزت المهلة.', 'رسالة تجاوزت المهلة.') : 'لا توجد رسالة تجاوزت المهلة.', { f: 'h', b: 1, z: 27 });
    p.G(48, 200, [{ w: 404, b: 1 }, { w: 210 }, { w: 170 }, { w: 130, al: 'c', b: 1 }, { w: 100, al: 'c' }, { w: 170 }], [['الرسالة', 'أين هي', 'عند من', 'منذ', 'المهلة', 'موعد الإرسال'], ...A.slice(i, i + per).map(m => { const s = step(S, cur(m).s), n = spent(m, s.id); return m.end ? [m.t, { s: `وصلت ${dm(m.end)}`, c: C.mute }, '', { s: D0(total(m)) + ' كلها', b: 0 }, '', m.need ? dm(m.need) : ''] : [m.t, s.n, s.w || 'بلا اسم', { s: D0(n), bg: n > s.l ? C.sun : undefined }, LIM(s.l), m.need ? dm(m.need) : 'بلا موعد'] })], { rowH: 44, rh: { 0: 38 }, head: C.navy, z: 15 }); out.push(p) }
  const q = head(name, 'مسار الاعتماد', `إذا التزم الجميع تصل الرسالة في ${D(S.p.reduce((a, s) => a + s.l, 0))}`), R = sums(S), all = R.reduce((a, r) => a + r.n, 0), top = R.reduce((a, r) => r.n > a.n ? r : a, R[0]);
  q.T(48, 138, 1184, 46, all ? `${top.n} من ${num(all, 'يوم', 'يومين', 'أيام', 'يومًا')} ذهبت في ${top.s.n}.` : 'اسم واحد في كل خطوة يكفي.', { f: 'h', b: 1, z: 27 });
  q.G(48, 200, [{ w: 60, al: 'c', b: 1 }, { w: 384, b: 1 }, { w: 300 }, { w: 200, al: 'c' }, { w: 240, al: 'c', b: 1 }], [['', 'الخطوة', 'اسم واحد', 'المهلة', 'ما ذهب فيها'], ...R.map((r, i) => [String(i + 1), r.s.n, r.s.w || '…………………', LIM(r.s.l), { s: r.n ? D0(r.n) : '0', bg: r.n > r.s.l * r.k ? C.sun : undefined }])], { rowH: 46, rh: { 0: 38 }, head: C.navy, z: 16 });
  q.T(48, 590, 1184, 70, 'ما نتفق عليه: من يتجاوز مهلته يصله تذكير واحد في اليوم نفسه. ومن يغيب يسمّي بديله قبل غيابه.', { b: 1, z: 18, va: 'm' }); out.push(q); return out }
const text = S => { const L = S.ms.filter(m => !m.end); return `أين وقفت الرسائل؟ ${dl(now())}\n\n` + (L.length ? L.map(m => { const s = step(S, cur(m).s), n = spent(m, s.id); return `- ${m.t}: عند ${who(s)} (${s.n})${n ? ' منذ ' + D(n) : ' من اليوم'}، والمهلة ${LIM(s.l)}.` }).join('\n') : 'لا توجد رسائل تنتظر.') };

const T = UD.tool({ key: 'waqfa', sample, blank, ok: s => Array.isArray(s.ms) && s.p?.length > 1, draw, paint, reset: () => { M = null }, pages, text, fname: () => `أين وقفت الرسائل - ${dm(now())}`,
  set: (S, t) => { const s = step(S, t.dataset.i); if (!s) return; s[t.dataset.f] = t.dataset.f === 'l' ? Math.min(30, Math.max(1, parseInt(t.value) || 1)) : t.value } });
document.addEventListener('change', e => { if (e.target.dataset?.f && e.target.closest('#wq-path')) T.draw() });
const move = d => T.commit(S => { const m = S.ms.find(x => x.id === M), i = S.p.findIndex(s => s.id === cur(m).s); cur(m).b = now(); if (d > 0 && i === S.p.length - 1) m.end = now(); else m.log.push({ s: S.p[d > 0 ? i + 1 : 0].id, a: now(), b: '' }) }, T.S.sample);
document.addEventListener('click', e => { const q = s => e.target.closest(s); let b;
  if (b = q('[data-m]')) { M = b.dataset.m; T.draw(); go('#wq-top', 'start') } else if (b = q('[data-e]')) open(T.S.ms.find(m => m.id === b.dataset.e)); else if (q('[data-add]')) open();
  else if (q('#wq-ok')) { move(1); const m = T.S.ms.find(x => x.id === M); DI.toast(m.end ? 'وصلت للموظفين.' : `انتقلت إلى ${step(T.S, cur(m).s).n}.`) } else if (q('#wq-back')) { move(-1); DI.toast(`رجعت إلى ${T.S.p[0].n}.`) }
  else if (b = q('#wq-one')) { const k = b.dataset.do; if (k === 'add') open(); else if (k === 'days') go('#wq-days', 'start'); else DI.copy(remind(T.S, pick(T.S))) }
  else if (q('#wq-addp')) T.commit(S => { S.p.splice(-1, 0, { id: id(), n: 'خطوة جديدة', w: '', l: 1 }) })
  else if (b = q('[data-rm]')) { const r = b.dataset.rm; T.commit(S => { const i = S.p.findIndex(s => s.id === r), to = S.p[i + 1] || S.p[i - 1]; S.p.splice(i, 1); S.ms.forEach(m => m.log.forEach(l => { if (l.s === r) l.s = to.id })) }); DI.toast('حُذفت الخطوة. زر التراجع يعيدها.') } });
T.remind = () => remind(T.S, pick(T.S));
})();
