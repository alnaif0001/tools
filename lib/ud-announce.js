/* «قبل ما تعلن»: كل سؤال له جواب، أو موعد جواب، أو يتركه الإعلان للإشاعة. */
(() => { const { $, esc, num, C } = DI, { now, plus, dl, dy, addW, id, go, head } = UD;
/* [السؤال، ما يُقال إن بقي مفتوحًا، سؤال رزق؟]. كُتبت لهذه الأداة */
const KIND = {
 move: { n: 'نقل المقر', t: 'ننتقل إلى المقر الجديد', q: [['متى ننتقل؟', 'واحد يقول بعد العيد، وواحد يقول الأسبوع الجاي.'], ['أين المقر الجديد؟', 'سمعت إنه بعيد، آخر الدنيا.'], ['هل سيفقد أحد وظيفته؟', 'أكيد بيقلصون، وإلا ليش ينقلون؟', 1], ['أين أوقف سيارتي؟', 'المواقف للمديرين بس.'], ['هل يتغيّر وقت الدوام؟', 'الدوام بيصير من سبع.'], ['أين سيكون مكتبي؟', 'ما فيه مكاتب، كلها طاولات مشتركة.'], ['ماذا أفعل قبل يوم النقل؟', 'كلٍّ ينقل أغراضه بنفسه.'], ['لماذا ننتقل؟', 'الإيجار خلص وما جددوا لنا.']] },
 system: { n: 'نظام جديد', t: 'نظام جديد لطلبات الموظفين', q: [['متى يبدأ؟', 'يقولون من بكرة، ومحد علّمنا.'], ['ماذا يحدث لطلباتي القديمة؟', 'راحت. ارفعها من جديد.'], ['من يعلّمني عليه؟', 'بيرسلون فيديو ويقولون دبّر نفسك.'], ['ماذا أفعل إذا تعطّل؟', 'النظام الأول وقف شهر، وهذا مثله.'], ['هل يراقب أحد ما أفعله فيه؟', 'ترى يحسبون متى تدخل ومتى تطلع.'], ['هل يلغي وظيفة أحد؟', 'هذا اللي بيمسك شغل قسمنا.', 1], ['هل يعمل على جوالي؟', 'ما يفتح إلا من أجهزة المكتب.'], ['لماذا نغيّر القديم؟', 'كل سنة نظام، والشغل هو هو.']] },
 org: { n: 'هيكل جديد', t: 'هيكل جديد لثلاث إدارات', q: [['من مديري الآن؟', 'مديرنا بيروح إدارة ثانية.'], ['هل سيفقد أحد وظيفته؟', 'فيه قائمة أسماء، بس ما يقولون.', 1], ['هل يتغيّر راتبي أو مسمّاي؟', 'بينزّلون المسميات درجة.', 1], ['هل يتغيّر عملي اليومي؟', 'بنشيل شغل إدارتين بنفس العدد.'], ['من يقيّمني هذه السنة؟', 'بيقيّمنا واحد ما يعرفنا.'], ['متى يبدأ؟', 'بدأ من زمان، وإحنا آخر من يعلم.'], ['هل أستطيع أن أطلب النقل؟', 'قدّم قبل لا يقفلونها.'], ['لماذا الآن؟', 'النتائج ما هي زينة، وهذي أول خطوة.']] },
 policy: { n: 'سياسة عمل', t: 'سياسة جديدة للعمل عن بُعد', q: [['هل تشملني؟', 'للي يحبهم المدير بس.'], ['كم يومًا في الأسبوع؟', 'يوم واحد، وبثلاث موافقات.'], ['من يختار الأيام؟', 'المدير يختار، وبيعطينا الثلاثاء.'], ['متى تبدأ؟', 'قالوا قريب. من سنة وهم يقولون قريب.'], ['وماذا عن زملاء الميدان؟', 'الميدان ما لهم نصيب، كالعادة.'], ['كيف يُحسب حضوري؟', 'بيركّبون برنامج يصوّر شاشتك.'], ['هل هي تجربة أم دائمة؟', 'شهر ويلغونها.'], ['لماذا غيّرناها؟', 'يبون يوفرون الكهرباء.']] },
 lead: { n: 'قائد جديد', t: 'مدير عام جديد', q: [['من هو؟', 'يقولون جاي من مكان سرّح نصهم.'], ['متى يبدأ؟', 'بدأ من أسبوع، وما أحد قال لنا.'], ['لماذا تغيّر السابق؟', 'ما راح برغبته.'], ['هل تتوقف مشاريعنا الحالية؟', 'كل اللي اشتغلناه بيوقف.'], ['هل يتغيّر فريقي؟', 'بيجيب فريقه معه.', 1], ['متى نقابله؟', 'ما راح تشوفه إلا في الصور.']] },
 other: { n: 'إعلان آخر', t: '', q: [['ماذا يتغيّر عليّ؟', 'بيزيد الشغل، والباقي كلام.'], ['متى يبدأ؟', 'بدأ وإحنا آخر من يعلم.'], ['هل يشملني؟', 'هذا للإدارة العليا بس.'], ['هل يمس راتبي أو وظيفتي؟', 'أكيد فيه شيء ما يبون يقولونه.', 1], ['ماذا أفعل أنا؟', 'لا تسوي شيء، بيلغونه بعد شهر.'], ['لماذا؟', 'مزاج مدير.']] } };
const mk = k => KIND[k].q.map(([q, r, p]) => ({ id: id(), q, r, p: p || 0, k: '', a: '', w: '', d: '' }));
const day = n => { let d = addW(now(), n); return d };
const sample = () => { const s = { v: 1, sample: true, kind: 'move', t: KIND.move.t, d: day(5), qs: mk('move') }, y = (i, a) => Object.assign(s.qs[i], { k: 'yes', a });
  y(0, `يوم ${dl(day(28))}. نقل المكاتب في إجازة نهاية الأسبوع التي قبله.`); y(1, 'على طريق الملك فهد، على بعد عشر دقائق من المبنى الحالي.'); y(4, 'لا. الدوام كما هو.'); y(7, 'نعمل اليوم في ثلاثة مبانٍ. الجديد يجمعنا في مكان واحد.'); Object.assign(s.qs[5], { k: 'later', w: 'الخدمات المساندة', d: day(12) }); return s };
const blank = () => ({ v: 1, kind: 'other', t: '', d: '', qs: mk('other') });
/* 2 له جواب، 1 له موعد، 0 مفتوح. والموعد الذي فات يرجع مفتوحًا */
const st = x => x.k === 'yes' && x.a.trim() ? 2 : x.k === 'later' && x.d && x.d >= now() ? 1 : 0;
const late = x => x.k === 'later' && x.d && x.d < now();
const SAY = ['مفتوح', 'له موعد', 'له جواب'], promise = x => `لم نحسمه بعد. نخبركم يوم ${dl(x.d)}.`;
const openQ = S => S.qs.filter(x => !st(x)).sort((a, b) => b.p - a.p);
let cur = null;

function paint(S) { const O = openQ(S), n = O.length, L = S.qs.filter(x => st(x) === 1).length, one = $('#qa-one');
  $('#qa-find').textContent = !S.qs.length ? 'لا توجد أسئلة بعد.' : n ? num(n, 'سؤال واحد سيجيب عنه غيرك.', 'سؤالان سيجيب عنهما غيرك.', 'أسئلة سيجيب عنها غيرك.', 'سؤالًا سيجيب عنها غيرك.') : 'كل سؤال له جواب أو موعد. تستطيع أن تعلن.';
  $('#qa-next').textContent = !S.qs.length ? 'أضف أول سؤال تتوقع أن تسمعه.' : n ? `ابدأ بـ«${O[0].q}»${O[0].p ? ' سؤال الرزق يسبق كل سؤال.' : ''}` : L ? `${num(L, 'سؤال واحد لم يُحسم', 'سؤالان لم يُحسما', 'أسئلة لم تُحسم', 'سؤالًا لم تُحسم')}. قلها كما هي، ومعها الموعد.` : 'أعط مديريك الإجابات قبل الموظفين بيوم.';
  one.textContent = !S.qs.length ? 'أضف سؤالًا' : n ? 'أجب عنه الآن' : 'خذ ورقة المديرين'; one.dataset.do = !S.qs.length ? 'add' : n ? O[0].id : 'take';
  S.qs.forEach(x => { const e = $(`[data-st="${x.id}"]`); if (e) { e.textContent = late(x) ? 'فات موعده' : SAY[st(x)]; e.className = 'qa-s s' + st(x) } const q = $(`[data-qt="${x.id}"]`); if (q) q.textContent = x.q || 'سؤال جديد' });
  $('#qa-chat').innerHTML = S.qs.map(x => { const s = st(x), t = s === 2 ? x.a : s ? promise(x) : late(x) ? 'وعدونا بجواب، والموعد راح.' : x.r || 'محد يدري. أكيد فيه شيء.'; return `<li class="${s ? 'ok' : 'ru'}"><span>${esc(x.q)}</span><p>${esc(t)}</p></li>` }).join('') }

const field = (x, f, l, tag, more = '') => `<label>${l}${tag === 'textarea' ? `<textarea rows="2" data-f="${f}" data-i="${x.id}" data-k="${f}${x.id}" ${more}>${esc(x[f])}</textarea>` : `<input data-f="${f}" data-i="${x.id}" data-k="${f}${x.id}" value="${esc(x[f])}" ${more}>`}</label>`;
const editor = x => `<div class="qa-e" id="qa-e"><div class="ud-seg" role="group" aria-label="حالة السؤال"><button type="button" data-set="yes" data-k="y${x.id}" aria-pressed="${x.k === 'yes'}">عندي الجواب</button><button type="button" data-set="later" data-k="l${x.id}" aria-pressed="${x.k === 'later'}">لم يُحسم بعد</button></div>
 ${x.k === 'yes' ? field(x, 'a', 'الجواب، كما تقوله لزميل', 'textarea', 'maxlength="220"') : x.k === 'later' ? `<div class="ud-2">${field(x, 'w', 'من يحسمه؟', '', 'maxlength="40"')}${field(x, 'd', 'متى نخبرهم؟', '', `type="date" min="${now()}"`)}</div>` : ''}
 <details><summary>عدّل السؤال أو احذفه</summary><div class="qa-m">${field(x, 'q', 'السؤال', '', 'maxlength="90"')}${field(x, 'r', 'ماذا يُقال عنه الآن؟', '', 'maxlength="110"')}<button type="button" class="tlink" data-del="${x.id}">احذف السؤال</button></div></details></div>`;
function draw(S) { $('#qa-t').value = S.t; $('#qa-d').value = S.d; $('#qa-k').value = S.kind;
  $('#qa-q').innerHTML = S.qs.map(x => `<li${x.id === cur ? ' class="on"' : ''}><button type="button" class="qa-r" data-q="${x.id}" data-k="q${x.id}" aria-expanded="${x.id === cur}"><b data-qt="${x.id}">${esc(x.q || 'سؤال جديد')}</b><span data-st="${x.id}"></span></button>${x.id === cur ? editor(x) : ''}</li>`).join(''); paint(S) }
const focusIn = () => { const e = $('#qa-e textarea, #qa-e input') || $('#qa-e button'); e?.focus({ preventScroll: true }); go('#qa-e') };

/* ---- الملف ---- */
const name = 'قبل ما تعلن', title = S => S.t.trim() || 'إعلان بلا عنوان';
function pages(S) { const c = [0, 1, 2].map(k => S.qs.filter(x => st(x) === k)), p = head(name, title(S), S.d ? `موعد الإعلان: ${dy(S.d)}` : 'موعد الإعلان لم يُحدّد');
  p.T(48, 140, 1184, 48, c[0].length ? num(c[0].length, 'سؤال واحد بلا جواب ولا موعد.', 'سؤالان بلا جواب ولا موعد.', 'أسئلة بلا جواب ولا موعد.', 'سؤالًا بلا جواب ولا موعد.') : 'كل سؤال له جواب أو موعد.', { f: 'h', b: 1, z: 27 });
  [['له جواب', c[2].length, C.lilac], ['له موعد', c[1].length, C.pale], ['مفتوح', c[0].length, C.sun]].forEach(([t, n, bg], i) => p.R(1232 - (i + 1) * 384 - i * 16, 202, 384, 96, bg).T(1232 - (i + 1) * 384 - i * 16 + 24, 202, 336, 96, t, { f: 'h', b: 1, z: 22, va: 'm' }).T(1232 - (i + 1) * 384 - i * 16 + 24, 202, 336, 96, String(n), { f: 'h', b: 1, z: 48, va: 'm', al: 'l' }));
  const T = [...c[0], ...c[1]], out = [p]; const tab = (pg, y, rows) => pg.G(48, y, [{ w: 470, b: 1 }, { w: 244 }, { w: 250 }, { w: 220 }], [['ما لم يُحسم', 'الحالة', 'من يحسمه', 'متى نخبرهم'], ...rows.map(x => [x.q, st(x) ? 'له موعد' : { s: late(x) ? 'فات موعده' : 'مفتوح', bg: C.sun, b: 1 }, x.w || '…………', x.d ? dl(x.d) : '…………'])], { rowH: 36, head: C.navy, z: 15 });
  if (T.length) tab(p, 318, T.slice(0, 8)); for (let i = 8; i < T.length; i += 13) { const q = head(name, title(S), 'ما لم يُحسم'); tab(q, 146, T.slice(i, i + 13)); out.push(q) }
  const K = [...c[2], ...c[1]], per = 7; for (let i = 0; i < K.length; i += per) { const q = head(name, 'ورقة المديرين', `${title(S)}. اقرأها قبل أن تجتمع بفريقك.`), last = i + per >= K.length, R = K.slice(i, i + per);
    if (R.length) q.G(48, 140, [{ w: 400, b: 1, z: 17 }, { w: 784 }], [['إذا سألوك', 'قل لهم'], ...R.map(x => [x.q, st(x) === 2 ? x.a : promise(x)])], { rowH: 58, rh: { 0: 36 }, head: C.navy, z: 16 });
    if (last) q.R(48, 600, 1184, 60, C.sun).T(72, 600, 1136, 60, 'وإذا سألوك غير هذا، فقل: «لا أعرف الآن. أسأل وأرد عليك يوم ……»، ثم ارجع لهم في الموعد.', { b: 1, z: 18, va: 'm' }); out.push(q) }
  return out }
const text = S => `${title(S)}${S.d ? `\nالإعلان: ${dl(S.d)}` : ''}${S.qs.some(st) ? '\n\nإذا سألك فريقك:\n\n' + S.qs.filter(st).map(x => `${x.q}\n${st(x) === 2 ? x.a : promise(x)}`).join('\n\n') : ''}${S.qs.some(x => !st(x)) ? '\n\nلم نجهّز جوابها بعد:\n' + S.qs.filter(x => !st(x)).map(x => '- ' + x.q).join('\n') : ''}` + '\n\nوإذا سألوك غير هذا، فقل: لا أعرف الآن. أسأل وأرد عليك.';

$('#qa-k').innerHTML = Object.entries(KIND).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('');
const T = UD.tool({ key: 'elan', sample, blank, ok: s => Array.isArray(s.qs), draw, paint, reset: () => { cur = null }, pages, text, fname: S => `قبل ما تعلن - ${title(S)}`,
  set: (S, t) => { const o = t.dataset.i ? S.qs.find(x => x.id === t.dataset.i) : S; if (o) o[t.dataset.f] = t.value } });
const add = () => { const x = { id: id(), q: '', r: '', p: 0, k: '', a: '', w: '', d: '' }; T.commit(S => { S.qs.push(x); cur = x.id }); const d = $('#qa-e details'); d.open = true; $('#qa-e [data-f=q]').focus({ preventScroll: true }); go('#qa-e') };
document.addEventListener('click', e => { const q = s => e.target.closest(s); let b;
  if (b = q('[data-q]')) { cur = cur === b.dataset.q ? null : b.dataset.q; T.draw() }
  else if (b = q('[data-set]')) { const c = cur; T.commit(S => { S.qs.find(x => x.id === c).k = b.dataset.set }); $('#qa-e textarea, #qa-e .ud-2 input')?.focus({ preventScroll: true }) }
  else if (b = q('[data-del]')) { cur = null; T.commit(S => { S.qs = S.qs.filter(x => x.id !== b.dataset.del) }); DI.toast('حُذف السؤال. زر التراجع يعيده.') }
  else if (q('#qa-add')) add();
  else if (b = q('#qa-one')) { const k = b.dataset.do; if (k === 'take') go('#ud-files'); else if (k === 'add') add(); else { cur = k; const x = T.S.qs.find(x => x.id === k); if (!x.k) T.commit(() => { x.k = 'yes' }, T.S.sample); else T.draw(); focusIn() } } });
$('#qa-k').addEventListener('change', e => { const k = e.target.value; cur = null; T.commit(S => { if (!S.t || Object.values(KIND).some(v => v.t === S.t)) S.t = KIND[k].t; S.kind = k; S.qs = mk(k) }); DI.toast('تبدّلت الأسئلة. زر التراجع يعيد السابقة.') });
})();
