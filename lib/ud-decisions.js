/* «ماذا قررنا؟»: القرار كما كُتب في المحضر، وكما يقرؤه الموظف، ومتى نراجعه. */
(() => { const { $, esc, num, C } = DI, { now, plus, dm, dl, dy, months, id, go, head, grow } = UD;
const mk = o => ({ id: id(), m: '', t: '', c: '', y: '', who: '', s: '', rv: '', ask: '', end: 0, ...o });
const sample = () => ({ v: 1, sample: true, org: '', ds: [
 mk({ m: 'بناءً على ما تقرر في اجتماع اللجنة التنفيذية، يتم اعتماد العمل بآلية الدوام المرن لكافة منسوبي المقر الرئيسي وفق الضوابط المنظمة لذلك.', t: 'ابدأ دوامك بين السابعة والتاسعة والنصف. أنت تختار.', c: 'اختر وقتك مع مديرك مرة كل شهر. وساعات العمل كما هي.', y: 'قلتم في الاستبيان إن زحام الصباح يأخذ ساعة من يومكم.', who: 'موظفو المقر الرئيسي', s: plus(now(), 12), ask: 'مديرك المباشر' }),
 mk({ m: 'توجيه الإدارات كافة بترشيد عقد الاجتماعات بما يحقق كفاءة الأداء.', t: 'أول أسبوع من كل شهر بلا اجتماعات داخلية.', c: 'احجزه لعمل يحتاج تركيزًا. والاجتماع الطارئ يوافق عليه مدير الإدارة.', y: 'فرق كثيرة تقضي نصف أسبوعها في الاجتماعات.', who: 'كل الموظفين', s: months(now(), -3), rv: plus(now(), -9), ask: 'الاتصال الداخلي' }),
 mk({ m: 'تمت الموافقة على توسعة نطاق المستفيدين من وثيقة التأمين الطبي حسب الشروط المشار إليها.', t: 'تستطيع أن تضيف والديك إلى تأمينك الطبي.', c: 'أضفهما من بوابة الموظف قبل نهاية الشهر.', who: 'كل الموظفين', s: months(now(), -1), rv: months(now(), 11), ask: 'الموارد البشرية' }),
 mk({ m: 'اعتماد إيقاف العمل بالنماذج الورقية والتحول إلى النظام الإلكتروني.', t: 'طلب الإجازة صار من الجوال فقط.', c: 'لا ورق ولا توقيع. يصلك الرد في التطبيق.', y: 'كان الطلب الورقي ينتظر المدير حتى يعود إلى مكتبه.', who: 'المقر والفروع', s: months(now(), -2), rv: months(now(), 4), ask: 'تقنية المعلومات' })] });
const blank = () => ({ v: 1, org: '', ds: [mk()] });
/* كلمات المحضر التي لا يقولها أحد لزميله */
const HEAVY = ['بناءً على', 'وفق الضوابط', 'حسب الشروط', 'المشار إليها', 'المشار إليه', 'المنظمة لذلك', 'يتم', 'تمت الموافقة', 'اعتماد', 'آلية', 'بآلية', 'كافة', 'لكافة', 'منسوبي', 'منسوبو', 'توجيه', 'ترشيد', 'بترشيد', 'بما يحقق', 'توسعة نطاق', 'تفعيل', 'حيال', 'بهذا الخصوص', 'العمل بموجبه', 'أعلاه', 'سالف الذكر', 'المستفيدين من', 'كفاءة الأداء'];
const bare = s => String(s || '').replace(/[\u064B-\u0652]/g, ''), heavy = s => { const t = bare(s); return HEAVY.filter(w => new RegExp(`(^|[^\\u0621-\\u064A])${bare(w)}(?=$|[^\\u0621-\\u064A])`).test(t)) };
const has = s => !!String(s || '').trim(), words = s => s.trim().split(/\s+/).filter(Boolean).length;
const GAP = [['t', 'ما القرار'], ['c', 'ماذا يتغيّر عليه'], ['y', 'لماذا قررناه'], ['s', 'متى يبدأ'], ['rv', 'متى نراجعه'], ['ask', 'من يسأل']];
const gaps = d => GAP.filter(([k]) => !has(d[k])), due = d => !d.end && d.rv && d.rv <= now();
let A = null; const cur = S => S.ds.find(d => d.id === A) || S.ds[0];
const NAME = { t: 'اكتب القرار', c: 'اكتب ما يتغيّر', y: 'اكتب السبب', s: 'حدّد متى يبدأ', rv: 'راجعه بعد 6 أشهر', ask: 'اكتب من يسأل' };

function paint(S) { const d = cur(S), one = $('#qr-one'), F = $('#qr-find'), X = $('#qr-next'); if (!d) return;
  const h = heavy(d.m), e = heavy([d.t, d.c, d.y].join(' ')), g = gaps(d), w = words(d.t);
  $('#qr-hv').textContent = h.length ? `${num(h.length, 'عبارة واحدة لا يقولها', 'عبارتان لا يقولهما', 'عبارات لا يقولها', 'عبارة لا يقولها')} أحد لزميله: ${h.slice(0, 5).map(x => `«${x}»`).join('، ')}${h.length > 5 ? '، وغيرها' : ''}.` : has(d.m) ? 'لا توجد عبارات ثقيلة هنا.' : 'الصق القرار كما كتبه المحضر، أو اتركه واكتب للموظف مباشرة.';
  if (e.length) { F.textContent = `رجعت لغة المحضر: «${e[0]}».`; X.textContent = 'قلها كما تقولها لزميل يقف أمامك.'; one.textContent = 'عدّل الجملة'; one.dataset.do = 'edit' }
  else if (w > 16) { F.textContent = `القرار في ${num(w, '', '', 'كلمات', 'كلمة')}.`; X.textContent = 'قله في نفَس واحد، واترك التفاصيل لما بعده.'; one.textContent = 'اختصر الجملة'; one.dataset.do = 't' }
  else if (g.length) { F.textContent = g.length === 6 ? 'ورقة الموظف فارغة.' : `الموظف لا يعرف ${g[0][1]}.`; X.textContent = g.length === 6 ? 'ابدأ بالقرار نفسه، في جملة تبدأ بفعل.' : g[0][0] === 'rv' ? 'موعد المراجعة يقول للناس إن رأيهم سيُسمع.' : g[0][0] === 'y' ? 'إذا غاب السبب، سيكتبه الموظفون بأنفسهم.' : g.length > 1 ? `وبقي أيضًا: ${g.slice(1).map(x => x[1]).join('، و')}.` : 'سطر واحد يكفي.'; one.textContent = NAME[g[0][0]]; one.dataset.do = g[0][0] }
  else if (due(d)) { F.textContent = 'حان وقت مراجعته.'; X.textContent = `كان موعدها ${dl(d.rv)}. قل للموظفين ماذا وجدتم.`; one.textContent = 'راجعه الآن'; one.dataset.do = 'review' }
  else { F.textContent = 'القرار مكتمل: ما هو، ولماذا، ومتى، ومن يُسأل.'; X.textContent = 'انسخه إلى القناة التي يقرؤها فريقك.'; one.textContent = 'انسخ القرار'; one.dataset.do = 'copy' }
  $$q().forEach(e => e.classList.toggle('no', !has(d[e.dataset.f])));
  const r = $(`[data-rt="${d.id}"]`); if (r) r.textContent = d.t || 'قرار جديد' }
const $$q = () => DI.$$('#qr-emp [data-f]');
function draw(S) { const d = cur(S); if (!d) { S.ds.push(mk()); return draw(S) } A = d.id; DI.$$('#qr-top [data-f]').forEach(e => { e.value = d[e.dataset.f] || '' }); $('#qr-org').value = S.org; $('#qr-del').hidden = S.ds.length < 2 && !has(d.t) && !has(d.m);
  const L = [...S.ds].sort((a, b) => a.end - b.end || !!due(b) - !!due(a) || (b.s > a.s ? 1 : -1)), n = S.ds.filter(due).length;
  $('#qr-lh').textContent = n ? num(n, 'قرار واحد حان وقت مراجعته', 'قراران حان وقت مراجعتهما', 'قرارات حان وقت مراجعتها', 'قرارًا حان وقت مراجعتها') : 'صفحة واحدة لكل القرارات';
  $('#qr-rows').innerHTML = L.map(d => `<li class="${d.end ? 'end' : ''}${due(d) ? ' due' : ''}"><button type="button" class="qr-o" data-d="${d.id}" data-k="d${d.id}" aria-pressed="${d.id === A}"><b data-rt="${d.id}">${esc(d.t || 'قرار جديد')}</b><span>${esc([d.who, d.s && `${d.s > now() ? 'يبدأ' : 'بدأ'} ${dm(d.s)}`].filter(Boolean).join('، '))}</span></button>${d.end ? '<p>انتهى العمل به</p>' : due(d) ? `<p class="qr-du">موعد المراجعة ${dm(d.rv)}</p><div class="qr-ac"><button type="button" class="btn sm" data-keep="${d.id}">يبقى كما هو</button><button type="button" class="btn sm line" data-d="${d.id}">يتغيّر</button><button type="button" class="tlink" data-end="${d.id}">ينتهي</button></div>` : `<p>${d.rv ? `نراجعه ${dy(d.rv)}` : 'بلا موعد مراجعة'}</p>`}</li>`).join(''); paint(S) }

/* ---- الملف ---- */
const name = 'ماذا قررنا؟', V = (d, k) => k === 's' ? dy(d.s) : k === 'rv' ? dy(d.rv) : d[k];
function pages(S) { const L = S.ds.filter(d => has(d.t) && !d.end).sort((a, b) => b.s > a.s ? 1 : -1), out = [], o = S.org.trim();
  for (let i = 0; i < Math.max(1, L.length); i += 2) { const p = head(name, name, `${o ? o + '. ' : ''}قرارات الجهة كما يقرؤها الموظف، ${dy(now())}`); if (!L.length) p.T(48, 300, 1184, 60, 'لا توجد قرارات مكتوبة بعد.', { f: 'h', b: 1, z: 30, al: 'c' });
    L.slice(i, i + 2).forEach((d, k) => { const y = 142 + k * 266; p.R(48, y, 1184, 250, k ? C.pale : C.lilac).T(72, y + 14, 1136, 58, d.t, { f: 'h', b: 1, z: 28, va: 'm' }).T(72, y + 74, 1136, 32, d.c, { z: 18 }).T(72, y + 110, 1136, 32, d.y ? `لماذا؟ ${d.y}` : '', { z: 18, b: 1 });
      [['لمن', d.who], ['يبدأ', dy(d.s)], ['نراجعه', d.end ? '' : dy(d.rv)], ['اسأل', d.ask]].forEach(([a, b], j) => { const x = 1208 - (j + 1) * 276 - j * 10; p.R(x, y + 158, 276, 76, C.white).T(x + 14, y + 164, 248, 24, a, { z: 14, c: C.mute }).T(x + 14, y + 188, 248, 40, b || '…………', { b: 1, z: 18, va: 'm' }) }) }); out.push(p) }
  const R = S.ds.filter(d => has(d.t)).sort((a, b) => a.end - b.end || ((a.rv || '9') > (b.rv || '9') ? 1 : -1)), per = 10; for (let i = 0; i < R.length; i += per) { const q = head(name, 'مواعيد المراجعة', 'لمن يتابع القرارات. الأصفر حان وقته.'); q.G(48, 146, [{ w: 584, b: 1 }, { w: 230 }, { w: 180 }, { w: 190, b: 1 }], [['القرار', 'لمن', 'بدأ', 'نراجعه'], ...R.slice(i, i + per).map(d => [d.t, d.who, d.s ? dy(d.s) : '', { s: d.end ? 'انتهى' : d.rv ? dy(d.rv) : 'بلا موعد', bg: due(d) ? C.sun : undefined }])], { rowH: 47, rh: { 0: 38 }, head: C.navy, z: 15 }); out.push(q) }
  return out }
const line = d => [d.t, d.c, d.y && `لماذا؟ ${d.y}`, d.who && `لمن؟ ${d.who}`, d.s && `${d.s > now() ? 'يبدأ' : 'بدأ'} ${dl(d.s)}`, d.rv && `نراجعه ${dy(d.rv)}`, d.ask && `عندك سؤال؟ ${d.ask}`].filter(Boolean).join('\n');
const text = S => `ماذا قررنا؟${S.org.trim() ? ` ${S.org.trim()}` : ''}\n\n` + S.ds.filter(d => has(d.t) && !d.end).map(line).join('\n\n');

const T = UD.tool({ key: 'qarar', sample, blank, ok: s => Array.isArray(s.ds), draw, paint, reset: S => { A = S.ds[0]?.id }, pages, text, fname: S => `ماذا قررنا${S.org.trim() ? ' - ' + S.org.trim() : ''}`,
  set: (S, t) => { if (t.dataset.f === 'org') S.org = t.value; else cur(S)[t.dataset.f] = t.value } });
document.addEventListener('change', e => { if (e.target.closest?.('#qr-top') && e.target.dataset.f) T.draw() });
const focus = k => { const e = $(`#qr-emp [data-f=${k}]`); e.focus({ preventScroll: true }); go(`#qr-emp [data-f=${k}]`) };
const add = () => { const d = mk(); T.commit(S => { S.ds.push(d); A = d.id }); go('#qr-top', 'start'); $('#qr-min [data-f=m]').focus({ preventScroll: true }) };
document.addEventListener('click', e => { const q = s => e.target.closest(s); let b;
  if (b = q('[data-keep]')) { T.commit(S => { S.ds.find(d => d.id === b.dataset.keep).rv = months(now(), 6) }); DI.toast('يبقى كما هو. المراجعة التالية بعد 6 أشهر.') } else if (b = q('[data-end]')) { T.commit(S => { S.ds.find(d => d.id === b.dataset.end).end = 1 }); DI.toast('انتهى العمل به. زر التراجع يعيده.') }
  else if (b = q('[data-d]')) { A = b.dataset.d; T.draw(); go('#qr-top', 'start') } else if (q('[data-add]')) add();
  else if (q('#qr-del')) { T.commit(S => { S.ds = S.ds.filter(d => d.id !== A); A = S.ds[0]?.id }); DI.toast('حُذف القرار. زر التراجع يعيده.') }
  else if (b = q('#qr-one')) { const k = b.dataset.do, d = cur(T.S); if (k === 'rv') { T.commit(() => { d.rv = months(d.s > now() ? d.s : now(), 6) }, T.S.sample); DI.toast(`نراجعه ${dl(d.rv)}.`) } else if (k === 'copy') DI.copy(line(d)); else if (k === 'review') go('#qr-list', 'start'); else if (k === 'edit') focus(['t', 'c', 'y'].find(f => heavy(d[f]).length)); else focus(k) } });
})();
