/* «زحمة الرسائل»: كم رسالة داخلية تصل كل فئة في كل يوم، وأيها يُنقل حتى يخف الأسبوع.
   كل شيء في جهاز الزائر. يعتمد على di-core.js للحفظ والرسم والتحميل. */
(() => { const { $, $$, esc, store, toast, num, C, WIDE, LOGO, LR, give, copy } = DI;
const DAY = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const CH = ['البريد', 'مجموعة الجوال', 'الشاشات', 'لقاء وجهًا لوجه', 'المدير المباشر', 'البوابة الداخلية'];
const GID = ['f', 'o', 'm', 'n'], GN = { f: 'الميدان', o: 'المكاتب', m: 'المديرون', n: 'الموظفون الجدد' };
/* المثال: عنوان، مرسل، قناة، فئات، يوم، يطلب فعلًا؟، موعد ثابت؟ (كُتب لهذه الأداة وليس من جهة حقيقية) */
const EX = [
 ['أهداف السنة في صفحة واحدة', 'مكتب الرئيس التنفيذي', 0, 'fomn', 0, 0, 1], ['جدول المناوبات الجديد', 'العمليات', 1, 'f', 0, 1, 1], ['أسبوعك الأول: من تسأل؟', 'الموارد البشرية', 3, 'n', 0, 0, 1],
 ['نتائج استبيان الرضا', 'الاتصال الداخلي', 0, 'fomn', 1, 0, 1], ['قائمة المطعم الجديدة', 'الخدمات المساندة', 2, 'o', 1, 0, 0], ['ارفع تقييم فريقك قبل نهاية الشهر', 'الموارد البشرية', 0, 'm', 1, 1, 0],
 ['نظام الحضور يتوقف ساعتين مساء اليوم', 'تقنية المعلومات', 1, 'fomn', 2, 0, 1], ['جولة السلامة في المواقع', 'السلامة', 1, 'f', 2, 1, 1], ['حدّث عنوانك الوطني في النظام', 'الموارد البشرية', 0, 'fomn', 2, 1, 0], ['سجّل مرافقيك في التأمين الطبي', 'الموارد البشرية', 0, 'fomn', 2, 1, 0],
 ['دورة الإسعافات الأولية: التسجيل مفتوح', 'التدريب', 0, 'fo', 2, 1, 0], ['توزيع المواقف الجديد', 'الخدمات المساندة', 0, 'om', 2, 0, 0], ['أرسل طلبات ميزانية إدارتك', 'المالية', 0, 'm', 2, 1, 0],
 ['لقاء المدير العام المفتوح', 'الاتصال الداخلي', 0, 'fomn', 3, 0, 1], ['نكرّم زملاء العشر سنوات', 'الاتصال الداخلي', 2, 'fomn', 4, 0, 1]];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const at = (s, n = 0) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d + n) };
const sunday = d => (d.setDate(d.getDate() - d.getDay()), iso(d));
const nextSun = () => { const d = new Date(); d.setDate(d.getDate() + (7 - d.getDay()) % 7); return iso(d) };
const dm = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' });
const date = i => dm.format(at(S.start, i)), id = () => 'x' + Math.random().toString(36).slice(2, 9);
const sample = () => ({ v: 1, start: nextSun(), sample: true, was: null, g: {}, cap: { f: 2, o: 2, m: 2, n: 2 }, ms: EX.map((e, i) => ({ id: 'e' + i, t: e[0], by: e[1], ch: e[2], au: [...e[3]], d: e[4], a: e[5], fix: e[6] })) });
let S, A = 'f', D = 2, past = [];
const name = g => S.g[g] || GN[g];

/* ---- الحساب ---- */
const load = (ms, g) => { const r = [0, 0, 0, 0, 0]; ms.forEach(m => m.au.includes(g) && r[m.d]++); return r };
const extra = ms => GID.reduce((s, g) => s + load(ms, g).reduce((x, n) => x + Math.max(0, n - S.cap[g]), 0), 0);
const busy = (ms, g) => load(ms, g).filter(n => n > S.cap[g]).length;
const busyAll = ms => GID.reduce((s, g) => s + busy(ms, g), 0);
const peak = ms => Math.max(0, ...GID.flatMap(g => load(ms, g)));
const strip = t => t.replace(/^موجز: /, '');
const same = (a, b) => a.au.length === b.au.length && a.au.every(x => b.au.includes(x));
/* اقتراح واحد: أفضل نقلة من أكثر يوم مزدحم عند هذه الفئة، وإن لم تنفع فجمع رسالتي علم */
function suggest(g) { const L = load(S.ms, g), now = extra(S.ms), days = [0, 1, 2, 3, 4].filter(d => L[d] > S.cap[g]).sort((a, b) => L[b] - L[a]); let best = null;
  for (const d of days) { const here = S.ms.filter(m => m.d === d && m.au.includes(g) && !m.fix);
    for (const m of here) for (let to = 0; to < 5; to++) if (to !== d) { const ms = S.ms.map(x => x === m ? { ...x, d: to } : x), e = extra(ms), gap = Math.abs(to - d) + (to < d ? .5 : 0); if (e < now && (!best || e < best.e || (e === best.e && gap < best.gap))) best = { k: 'move', m, to, d, e, gap, ms } }
    if (best) break;
    for (const m of here.filter(m => !m.a)) for (const o of S.ms) if (o !== m && !o.a && !o.fix && same(o, m)) { const ms = S.ms.filter(x => x !== m).map(x => x === o ? { ...x, t: 'موجز: ' + strip(o.t) + '، و' + strip(m.t) } : x), e = extra(ms); if (e < now && (!best || e < best.e)) best = { k: 'join', m, o, d, e, ms } }
    if (best) break }
  return best }
/* ترتيب الأسبوع كله: أقل زحمة ممكنة بأقل عدد نقلات */
function arrange() { const mv = S.ms.map((m, i) => m.fix ? -1 : i).filter(i => i >= 0); if (!mv.length) return null; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const T = GID.map(g => load(S.ms, g)), d0 = S.ms.map(m => m.d), d = [...d0], ix = S.ms.map(m => m.au.map(g => GID.indexOf(g)));
  const pen = () => T.reduce((s, r, i) => s + r.reduce((x, n) => x + 100 * Math.max(0, n - S.cap[GID[i]]) ** 2, 0), 0) + d.reduce((s, v, i) => s + (v !== d0[i] ? 6 + Math.abs(v - d0[i]) : 0), 0);
  let c = pen(), best = c, keep = [...d]; const N = 24000;
  for (let k = 0; k < N; k++) { const i = mv[rnd() * mv.length | 0], was = d[i], to = rnd() * 5 | 0; if (to === was) continue; ix[i].forEach(g => { T[g][was]--; T[g][to]++ }); d[i] = to; const n = pen(), t = 120 * (1 - k / N) + .5;
    if (n <= c || rnd() < Math.exp((c - n) / t)) { c = n; if (c < best) { best = c; keep = [...d] } } else { ix[i].forEach(g => { T[g][to]--; T[g][was]++ }); d[i] = was } }
  const ms = S.ms.map((m, i) => keep[i] === m.d ? m : { ...m, d: keep[i] }); return extra(ms) < extra(S.ms) ? ms : null }

/* ---- الحفظ والتراجع ---- */
const commit = (f, arranged) => { past.push(JSON.stringify(S)); if (past.length > 40) past.shift(); if (arranged) S.was ??= peak(S.ms); else S.was = null; f(); store.set('zahma', S); draw() };
const undo = () => { if (!past.length) return; S = JSON.parse(past.pop()); store.set('zahma', S); draw(); toast('تراجعنا خطوة.') };

/* ---- الرسم على الصفحة ---- */
const REC = n => num(n, 'رسالة واحدة', 'رسالتان', 'رسائل', 'رسالة'), REC2 = n => num(n, 'رسالة واحدة', 'رسالتين', 'رسائل', 'رسالة');
let tip = null, all = null;
function draw() { const f = document.activeElement?.dataset?.k;
  $('#zr-tabs').innerHTML = GID.map(g => { const b = busy(S.ms, g); return `<button type="button" data-k="g${g}" data-g="${g}" aria-pressed="${g === A}">${esc(name(g))}${b ? `<i aria-hidden="true"></i><span class="sr">، ${num(b, 'يوم مزدحم', 'يومان مزدحمان', 'أيام مزدحمة', 'يومًا مزدحمًا')}</span>` : ''}</button>` }).join('');
  const L = load(S.ms, A), cap = S.cap[A], N = Math.max(cap + 1, 5, ...GID.flatMap(g => load(S.ms, g))) + .25;
  $('#zr-week').style.cssText = `--n:${N};--c:${cap}`;
  $('#zr-week').innerHTML = L.map((n, d) => `<button type="button" data-k="d${d}" data-d="${d}" aria-pressed="${d === D}" aria-label="${DAY[d]} ${date(d)}: ${n ? REC(n) : 'بلا رسائل'}${n > cap ? '، مزدحم' : ''}"><span class="zr-col">${Array.from({ length: n }, (_, i) => `<u${i >= cap ? ' class="ov"' : ''}></u>`).join('')}</span><span class="zr-l"><b>${DAY[d]}</b><small>${date(d)}</small></span></button>`).join('');
  $('#zr-cap').textContent = cap; $('#zr-minus').disabled = cap <= 1; $('#zr-plus').disabled = cap >= 9;
  /* الجوال */
  const day = S.ms.filter(m => m.d === D && m.au.includes(A));
  $('#zr-day').textContent = `${DAY[D]} ${date(D)}`; $('#zr-who').textContent = `${name(A)}، ${day.length ? REC(day.length) : 'لا رسائل'}`;
  $('#zr-notes').innerHTML = day.length ? day.map((m, i) => `${i === cap ? '<li class="zr-cut">هنا تنتهي الطاقة</li>' : ''}<li${i >= cap ? ' class="ov"' : ''}><button type="button" data-k="n${m.id}" data-e="${m.id}" aria-label="عدّل: ${esc(m.t)}"><span>${esc(m.by || 'بلا مرسل')}<i style="font-style:normal">${CH[m.ch]}</i></span><strong>${esc(m.t)}</strong>${m.a ? '<em>مطلوب منك</em>' : ''}</button></li>`).join('') : '<li class="zr-empty">يوم هادئ. لا رسالة داخلية اليوم.</li>';
  say(L, cap); rows();
  $('#zr-undo').hidden = !past.length; $('#zr-ex').hidden = !S.sample; $('#zr-sample').hidden = S.sample; $('#zr-start').value = S.start;
  $$('#zr-gn input').forEach(i => { if (i !== document.activeElement) i.value = S.g[i.dataset.gn] || ''; });
  if (f) $(`[data-k="${f}"]`)?.focus({ preventScroll: true }) }
function say(L, cap) { const F = $('#zr-find'), X = $('#zr-next'), one = $('#zr-one'), al = $('#zr-all'), w = L.indexOf(Math.max(...L)), b = busy(S.ms, A), tot = busyAll(S.ms); one.disabled = false; tip = suggest(A); all = tot ? arrange() : null; al.disabled = !all; al.hidden = !tot;
  if (!S.ms.length) { F.textContent = 'الأسبوع فارغ.'; X.textContent = 'اجمع ما سترسله الإدارات هذا الأسبوع، وأضفه رسالة رسالة.'; one.textContent = 'أضف أول رسالة'; one.dataset.do = 'add'; return }
  if (!tot) { F.textContent = 'لا يوجد يوم مزدحم عند أي فئة.'; X.textContent = S.was > peak(S.ms) ? `كان أثقل يوم ${REC(S.was)}، وصار ${REC(peak(S.ms)).replace("رسالتان","رسالتين")}.` : `أثقل يوم ${REC(peak(S.ms))}.`; one.textContent = 'خذ الجدول'; one.dataset.do = 'take'; return }
  if (!b) { const g = GID.find(g => busy(S.ms, g)); F.textContent = 'لا زحمة في هذا الأسبوع عندهم.'; X.textContent = `الزحمة الباقية عند فئة «${name(g)}».`; one.textContent = 'شاهدها'; one.dataset.do = 'see:' + g; return }
  F.textContent = `يوم ${DAY[w]} ${L[w] === 1 ? 'تصلهم رسالة واحدة' : L[w] === 2 ? 'تصلهم رسالتان' : `تصلهم ${REC(L[w])}`}، وطاقتهم ${cap}.`;
  if (tip?.k === 'move') { const helped = GID.filter(g => tip.m.au.includes(g) && load(S.ms, g)[tip.d] > S.cap[g]).length; X.textContent = `ابدأ بـ«${tip.m.t}». موعدها يقبل النقل${helped > 1 ? `، ويخف اليوم عن ${num(helped, 'فئة', 'فئتين', 'فئات', 'فئة')}` : ''}.`; one.textContent = `انقلها إلى ${DAY[tip.to]}`; one.dataset.do = 'tip' }
  else if (tip) { X.textContent = `الأيام ممتلئة. اجمع «${strip(tip.m.t)}» مع «${strip(tip.o.t)}» في موجز واحد، فكلتاهما للعلم.`; one.textContent = 'اجمعهما'; one.dataset.do = 'tip' }
  else if (all) { X.textContent = 'نقلة واحدة لا تكفي هنا. الحل في تحريك أكثر من رسالة معًا.'; one.textContent = 'رتّب الأسبوع كله'; one.dataset.do = 'all'; al.hidden = true }
  else { X.textContent = 'لا يوجد يوم يتسع. احذف رسالة، أو اتركها للمدير المباشر يقولها لفريقه.'; one.textContent = 'راجع رسائل الأسبوع'; one.dataset.do = 'list' } }
const order = () => [...S.ms].sort((a, b) => a.d - b.d);
function rows() { $('#zr-rows').innerHTML = S.ms.length ? order().map(m => `<li><div><b>${esc(m.t)}</b><p>${esc(m.by || 'بلا مرسل')}، ${CH[m.ch]}${m.a ? '، <em>تطلب فعلًا</em>' : ''}</p></div><p>${m.au.length === 4 ? 'كل الفئات' : m.au.map(g => esc(name(g))).join('، ')}</p>${m.fix ? `<span class="zr-fxd">${DAY[m.d]}، ثابت</span>` : `<select data-k="s${m.id}" data-mv="${m.id}" aria-label="يوم إرسال: ${esc(m.t)}">${DAY.map((d, i) => `<option value="${i}"${i === m.d ? ' selected' : ''}>${d}</option>`).join('')}</select>`}<button type="button" class="tlink" data-k="r${m.id}" data-e="${m.id}" aria-label="عدّل: ${esc(m.t)}">عدّل</button></li>`).join('') : '<li class="none">لا توجد رسائل بعد.</li>' }

/* ---- نافذة الإضافة والتعديل ---- */
const dlg = $('#zr-dlg'); let ed = null;
function open(m) { ed = m || null; const v = m || { t: '', by: '', ch: 0, au: [A], d: D, a: 0, fix: 0 };
  $('#zr-fh').textContent = m ? 'عدّل الرسالة' : 'أضف رسالة'; $('#zr-t').value = v.t; $('#zr-by').value = v.by; $('#zr-ch').innerHTML = CH.map((c, i) => `<option value="${i}">${c}</option>`).join(''); $('#zr-ch').value = v.ch;
  $('#zr-bys').innerHTML = [...new Set(S.ms.map(x => x.by).filter(Boolean))].map(b => `<option value="${esc(b)}">`).join('');
  $('#zr-au').innerHTML = GID.map(g => `<label><input type="checkbox" value="${g}" id="zr-au-${g}"${v.au.includes(g) ? ' checked' : ''}> ${esc(name(g))}</label>`).join('');
  $('#zr-dy').innerHTML = DAY.map((d, i) => `<option value="${i}">${d} ${date(i)}</option>`).join(''); $('#zr-dy').value = v.d; $('#zr-ac').value = v.a ? 1 : 0; $('#zr-fix').checked = !!v.fix; $('#zr-del').hidden = !m; $('#zr-er').hidden = true; dlg.showModal(); $('#zr-t').focus() }
$('#zr-form').onsubmit = e => { e.preventDefault(); const au = $$('#zr-au input:checked').map(i => i.value), t = $('#zr-t').value.trim(); if (!t) return $('#zr-t').reportValidity?.() || $('#zr-t').focus(); if (!au.length) { $('#zr-er').hidden = false; return }
  const m = { id: ed?.id || id(), t, by: $('#zr-by').value.trim(), ch: +$('#zr-ch').value, au, d: +$('#zr-dy').value, a: +$('#zr-ac').value, fix: $('#zr-fix').checked ? 1 : 0 }; const old = ed; dlg.close(); D = m.d; if (!au.includes(A)) A = au[0];
  commit(() => { S.sample = false; S.ms = old ? S.ms.map(x => x.id === m.id ? m : x) : [...S.ms, m] }); toast(old ? 'عُدّلت الرسالة.' : 'أُضيفت الرسالة.') };
$('#zr-x').onclick = () => dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
$('#zr-del').onclick = () => { const m = ed; dlg.close(); commit(() => { S.sample = false; S.ms = S.ms.filter(x => x.id !== m.id) }); toast('حُذفت. زر التراجع يعيدها.') };

/* ---- الأزرار ---- */
const applyAll = () => { if (!all) return; const n = all.filter((m, i) => m.d !== S.ms[i].d).length, ms = all; commit(() => { S.ms = ms }, true); toast(`نقلنا ${REC2(n)}. الثابتة بقيت مكانها.`) };
document.addEventListener('click', e => { const q = s => e.target.closest(s); let b;
  if (b = q('[data-g]')) { A = b.dataset.g; const L = load(S.ms, A), w = L.indexOf(Math.max(...L)); if (L[w] > S.cap[A]) D = w; draw() }
  else if (b = q('[data-d]')) { D = +b.dataset.d; draw() }
  else if (b = q('[data-e]')) open(S.ms.find(m => m.id === b.dataset.e));
  else if (q('[data-add]')) open();
  else if (q('#zr-minus')) commit(() => { S.cap[A] = Math.max(1, S.cap[A] - 1) }); else if (q('#zr-plus')) commit(() => { S.cap[A] = Math.min(9, S.cap[A] + 1) });
  else if (q('#zr-undo')) undo(); else if (q('#zr-all')) applyAll();
  else if (b = q('#zr-one')) { const k = b.dataset.do;
    if (k === 'tip') { const t = tip; commit(() => { S.ms = t.ms }, true); toast(t.k === 'move' ? `انتقلت إلى ${DAY[t.to]}.` : 'صارتا موجزًا واحدًا.') } else if (k === 'all') applyAll(); else if (k === 'add') open(); else if (k === 'take') $('#zr-dh').scrollIntoView({ behavior: DI.still() ? 'auto' : 'smooth', block: 'center' }); else if (k === 'list') $('#zr-list').scrollIntoView({ behavior: DI.still() ? 'auto' : 'smooth' });
    else if (k?.startsWith('see:')) { A = k.slice(4); const L = load(S.ms, A); D = L.indexOf(Math.max(...L)); draw() } }
  else if (q('#zr-new')) { commit(() => { S.sample = false; S.ms = [] }); toast('أسبوع فارغ. زر التراجع يعيد ما كان.') } else if (q('#zr-sample')) { commit(() => { S = sample() }); toast('رجع المثال.') }
  else if (b = q('#zr-pdf')) give(b, 'pdf', fname(), pages); else if (b = q('#zr-ppt')) give(b, 'pptx', fname(), pages); else if (q('#zr-copy')) copy(text()) });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.mv) commit(() => { S.ms = S.ms.map(m => m.id === t.dataset.mv ? { ...m, d: +t.value } : m) }, true); else if (t.id === 'zr-start') { if (t.value) commit(() => { S.start = sunday(at(t.value)) }, true); else t.value = S.start } else if (t.dataset.gn) commit(() => { const v = t.value.trim(); if (v) S.g[t.dataset.gn] = v; else delete S.g[t.dataset.gn] }, true) });

/* ---- الملف والنص ---- */
const span = () => `${date(0)} إلى ${date(4)} ${at(S.start, 4).getFullYear()}`, fname = () => 'زحمة الرسائل - ' + span();
const who = m => m.au.length === 4 ? 'كل الفئات' : m.au.map(name).join('، ');
function head(t, s) { const p = WIDE(); p.R(0, 0, 1280, 120, C.navy).I(48, 22, 114, 114 * LR, LOGO.white).T(200, 16, 1032, 54, t, { f: 'h', b: 1, z: 34, c: C.white, va: 'm' }).T(200, 72, 1032, 30, s, { z: 17, c: '#cdc8ef' });
  return p.R(48, 668, 1184, 1, C.line).T(640, 678, 592, 22, 'من «زحمة الرسائل» · نايف الدريويش · Naif Alduraywish', { z: 12.5, c: C.mute }) }
function pages() { const tot = busyAll(S.ms), p = head('زحمة الرسائل', `أسبوع ${span()}، كم رسالة تصل كل فئة في اليوم؟`), rw = 236, cw = 178, gp = 11, X = 1232 - rw;
  const top = peak(S.ms), dy = [0, 1, 2, 3, 4].filter(d => GID.some(g => load(S.ms, g)[d] > S.cap[g]));
  p.T(48, 142, 1184, 46, (tot ? `${dy.length === 1 ? 'اليوم المزدحم' : 'الأيام المزدحمة'}: ${dy.map(d => DAY[d]).join('، ')}.` : 'لا يوجد يوم مزدحم عند أي فئة.') + ` أثقل يوم ${REC(top)}${S.was > top ? `، وكان ${REC(S.was)} قبل الترتيب` : ''}.`, { f: 'h', b: 1, z: 25 });
  DAY.forEach((d, i) => p.T(X - (i + 1) * (cw + gp), 206, cw, 26, d, { f: 'h', b: 1, z: 17, al: 'c' }).T(X - (i + 1) * (cw + gp), 232, cw, 22, date(i), { z: 13.5, c: C.mute, al: 'c' }));
  GID.forEach((g, r) => { const y = 264 + r * 92, L = load(S.ms, g); p.T(X, y + 14, rw, 32, name(g), { f: 'h', b: 1, z: 20 }).T(X, y + 46, rw, 24, `الطاقة ${S.cap[g]} في اليوم`, { z: 14, c: C.mute });
    L.forEach((n, i) => { const x = X - (i + 1) * (cw + gp), ov = n > S.cap[g]; p.R(x, y, cw, 82, ov ? C.sun : n ? C.lilac : C.pale).T(x, y, cw, 82, String(n), { f: 'h', b: 1, z: 34, al: 'c', va: 'm', c: n ? C.navy : C.hint }) }) });
  if (tot) p.T(48, 636, 1184, 24, 'الأصفر: أكثر مما تقرؤه الفئة في يومها، حسب الرقم الذي وضعته الجهة.', { z: 14, c: C.mute });
  const out = [p], O = order(), per = 11; for (let i = 0; i < O.length; i += per) { const q = head('جدول الإرسال', `أسبوع ${span()}${O.length > per ? `، صفحة ${i / per + 1} من ${Math.ceil(O.length / per)}` : ''}`);
    q.G(48, 140, [{ w: 130, b: 1 }, { w: 414, b: 1 }, { w: 190 }, { w: 150 }, { w: 190 }, { w: 110, al: 'c' }], [['اليوم', 'الرسالة', 'من يرسلها', 'أين', 'لمن', 'المطلوب'], ...O.slice(i, i + per).map(m => [DAY[m.d], m.t, m.by, CH[m.ch], who(m), m.a ? { s: 'فعل', b: 1, bg: C.lilac } : 'علم'])], { rowH: 43, rh: { 0: 38 }, head: C.navy, z: 14.5 }); out.push(q) } return out }
const text = () => `جدول الرسائل الداخلية، أسبوع ${span()}\n\n` + DAY.map((d, i) => { const x = S.ms.filter(m => m.d === i); return x.length ? `${d} ${date(i)}\n` + x.map(m => `- ${m.t} (${[m.by, CH[m.ch], who(m)].filter(Boolean).join('، ')})`).join('\n') : '' }).filter(Boolean).join('\n\n');

$('#zr-gn').innerHTML = GID.map(g => `<label>${GN[g]}<input id="zr-gn-${g}" data-gn="${g}" maxlength="24" placeholder="${GN[g]}"></label>`).join('');
DI.ready(() => { S = store.get('zahma'); if (!S?.ms) S = sample(); const L = load(S.ms, A), w = L.indexOf(Math.max(...L)); D = w; draw() });
window.ZR_T = { get S() { return S }, suggest, arrange, busyAll, pages, text };
})();
