/* «رحلة الموظف الحية»: خطّان على ست مراحل، ما قاله الموظفون وما تتوقعه الإدارة، ثم لحظة واحدة تُصلَح.
   المراحل والأسئلة واللحظات من قالب نايف «خريطة رحلة الموظف». */
(() => { const { $, $$, esc, num, C } = DI, { go, head } = UD;
const LV = ['', 'محبط', 'متردد', 'عادي', 'مرتاح', 'متحمس'];
const ST = [
 { n: 'قبل أول يوم', q: 'هل اخترت الجهة الصحيحة؟', m: 'مكالمة من مديره قبل المباشرة', w: 'المدير المباشر', s: 'يعرف أين يذهب ولمن', a: ['ماذا عرفت عن يومك الأول قبل أن تصل؟', 'من تواصل معك بعد توقيع العقد؟'] },
 { n: 'الاستقبال', q: 'هل كانوا ينتظرونني؟', m: 'أول ساعة: مكتب جاهز، وزميل يعرف اسمه', w: 'الزميل المرافق والموارد البشرية', s: 'يعرف ثلاثة زملاء قبل أن يخرج', a: ['ما الذي فاجأك؟', 'من ساعدك أكثر؟'] },
 { n: 'الاستقرار', q: 'هل أنا على الطريق الصحيح؟', m: 'أول ملاحظة من المدير، واضحة ولطيفة', w: 'المدير المباشر', s: 'يصف دوره في جملة', a: ['ما الذي تمنيت أنك عرفته من البداية؟', 'هل عملك هو ما وُصف لك؟'] },
 { n: 'المشاركة', q: 'هل يُسمع رأيي؟', m: 'أول اقتراح يُنفَّذ، أو يُرد عليه بسبب', w: 'المدير والتواصل الداخلي', s: 'قدّم اقتراحًا ثانيًا', a: ['ما آخر رأي قلته هنا؟ وماذا حدث له؟', 'ما الذي توقفت عن اقتراحه؟'] },
 { n: 'النمو', q: 'أين سأكون بعد سنتين؟', m: 'محادثة عن مساره، لا عن تقييمه', w: 'المدير والتدريب', s: 'يذكر مهارة تعلّمها هذه السنة', a: ['ما الذي يجعلك تبقى؟', 'متى فكرت آخر مرة في المغادرة؟'] },
 { n: 'المغادرة', q: 'هل سيتذكرون ما قدّمت؟', m: 'شكر باسم عمل قدّمه، ومقابلة صادقة', w: 'المدير والموارد البشرية', s: 'ينصح بالجهة صديقًا له', a: ['متى بدأت تفكر في الرحيل؟', 'ماذا نقول لمن سيأتي مكانك؟'] }];
const row = (e, g, x = {}) => ({ e, g, now: '', want: '', say: '', ...x });
const fill = s => (s.st.forEach((x, i) => { x.m ??= ST[i].m; x.w ??= ST[i].w; x.s ??= ST[i].s }), s);
const sample = () => fill({ v: 1, sample: true, org: '', n: 5, st: [row(4, 4), row(4, 4, { now: 'ينتظر في الاستقبال حتى يأتي أحد، والجهاز يصل بعد أيام.', want: 'يستقبله زميل يعرف اسمه، ويجد مكتبه جاهزًا وعليه بطاقة من الفريق.', say: '«كنا ننتظرك. هذا مكتبك، وأنا معك اليوم كله.»' }), row(2, 4, { now: 'يسمع أول ملاحظة في تقييم نهاية السنة.', want: 'يجلس معه مديره ربع ساعة بعد الأسبوع الثالث.', say: '«هذا أفضل ما فعلت، وهذا شيء واحد نحسّنه معًا.»' }), row(3, 3), row(2, 4), row(3, 3)] });
const blank = () => fill({ v: 1, org: '', n: 0, st: ST.map(() => row(3, 3)) });
let I = 0, W = 'e';
/* أكبر هبوط بين مرحلتين في كلام الموظفين، وأكبر فرق بين الخطين */
const drop = S => { let b = { i: 0, v: 0 }; S.st.forEach((x, i) => { if (i) { const v = S.st[i - 1].e - x.e; if (v > b.v) b = { i, v } } }); return b };
const low = S => S.st.reduce((b, x, i) => x.e < S.st[b].e ? i : b, 0), gap = S => S.st.reduce((b, x, i) => x.g - x.e > S.st[b].g - S.st[b].e ? i : b, 0);
const worst = S => drop(S).v ? drop(S).i : low(S);
const asked = S => S.n > 0 ? `سألت ${num(S.n, 'موظفًا واحدًا', 'موظفَين', 'موظفين', 'موظفًا')}.` : 'هذا رأيك أنت حتى تسأل. خمسة موظفين بداية كافية.';
const find = S => { const d = drop(S), i = worst(S), flat = S.st.every(x => x.e === S.st[0].e); return flat ? 'الخط مستوٍ. لا توجد رحلة مستوية.' : d.v ? `يهبط في ${ST[i].n}: من ${LV[S.st[i - 1].e]} إلى ${LV[S.st[i].e]}.` : `أضعف مرحلة هي ${ST[i].n}: ${LV[S.st[i].e]}.` };
const next = S => { const i = worst(S), g = gap(S), v = S.st[g].g - S.st[g].e; if (S.st.every(x => x.e === S.st[0].e)) return 'اسأل موظفًا واحدًا: متى كان أسعد يوم لك هنا؟ ومتى كان أصعب يوم؟'; return (v > 0 ? g === i ? `والإدارة تتوقع أنه ${LV[S.st[i].g]}. ` : `وأكبر فرق مع توقع الإدارة في ${ST[g].n}. ` : '') + `ابدأ بلحظة واحدة: ${S.st[i].m.replace(/[.،]$/, '')}.` };

function paint(S) { $('#rh-find').textContent = find(S); $('#rh-next').textContent = next(S); $('#rh-asked').textContent = asked(S) }
const X = i => 600 - (i + .5) * 100, Y = v => 100 - (v - .5) * 20, line = (S, k) => S.st.map((x, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(x[k])}`).join('');
function draw(S) { const w = worst(S), flat = S.st.every(x => x.e === S.st[0].e);
  $$('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === W));
  $('#rh-svg').innerHTML = `<path class="g" d="${line(S, 'g')}"/><path class="e" d="${line(S, 'e')}"/>${!flat && drop(S).v ? `<path class="d" d="M${X(w - 1)} ${Y(S.st[w - 1].e)}L${X(w)} ${Y(S.st[w].e)}"/>` : ''}`;
  $('#rh-cols').innerHTML = S.st.map((x, i) => `<div class="rh-c${i === w && !flat ? ' low' : ''}" role="radiogroup" aria-label="${ST[i].n}، ${W === 'e' ? 'كما قال الموظفون' : 'كما تتوقع الإدارة'}">${[5, 4, 3, 2, 1].map(v => `<label class="${x.e === v ? 'e' : ''}${x.g === v ? ' g' : ''}"><input type="radio" name="rh${i}" value="${v}" data-lv="${i}" data-k="r${i}-${v}"${x[W] === v ? ' checked' : ''}><i></i><span class="sr">${LV[v]}</span></label>`).join('')}</div>`).join('');
  $('#rh-names').innerHTML = ST.map((s, i) => `<button type="button" data-s="${i}" data-k="s${i}" aria-pressed="${i === I}"><b>${s.n}</b><small>${LV[S.st[i].e]}</small></button>`).join('');
  const s = ST[I], x = S.st[I]; $('#rh-sn').textContent = s.n; $('#rh-sq').textContent = `«${s.q}»`; $('#rh-ask').innerHTML = s.a.map(q => `<li>${q}</li>`).join('');
  $$('#rh-card [data-f]').forEach(e => { e.value = x[e.dataset.f] ?? '' }); $('#rh-prev').disabled = I === 0; $('#rh-nx').disabled = I === 5; $('#rh-n').value = S.n || ''; $('#rh-org').value = S.org; paint(S) }

/* ---- الملف ---- */
const name = 'رحلة الموظف الحية', org = S => S.org.trim();
const mine = S => S.st.map((x, i) => i).filter(i => S.st[i].now || S.st[i].want || S.st[i].say || i === worst(S));
function pages(S) { const w = worst(S), p = head(name, 'رحلة الموظف', `${org(S) ? org(S) + '. ' : ''}${asked(S)}`), cw = 182, gp = 18.4;
  p.T(48, 138, 1184, 46, find(S), { f: 'h', b: 1, z: 27 }).T(48, 184, 1184, 30, next(S), { z: 17, c: C.mute });
  [1, 2, 3, 4, 5].forEach(v => p.R(48, 530 - v * 54, 1184, 1, C.line));
  S.st.forEach((x, i) => { const l = 1232 - (i + 1) * cw - i * gp, bad = i === w; p.R(l, 530 - x.e * 54, cw, x.e * 54, bad ? C.sun : C.lilac).T(l, 530 - x.e * 54 + 8, cw, 30, LV[x.e], { f: 'h', b: 1, z: 18, al: 'c' }).R(l - 6, 530 - x.g * 54 - 2, cw + 12, 5, C.plum);
    p.T(l, 540, cw, 30, ST[i].n, { f: 'h', b: 1, z: 19, al: 'c' }).T(l, 572, cw, 66, x.m, { z: 14, c: C.mute, al: 'c' }) });
  p.R(1206, 652, 26, 5, C.plum).T(660, 642, 536, 24, 'كما تتوقع الإدارة. والعمود: كما قال الموظفون.', { z: 14 });
  const out = [p]; mine(S).forEach(i => { const x = S.st[i], q = head(name, `${ST[i].n}: لحظة نصلحها`, `سؤاله في نفسه: ${ST[i].q}`), F = [['اللحظة', x.m], ['كيف تحدث اليوم؟', x.now], ['كيف نريدها؟', x.want], ['من، ومتى؟', x.w], ['ماذا يقول؟', x.say], ['كيف نعرف أنها تغيّرت؟', x.s]];
    F.forEach(([a, b], k) => { const y = 142 + k * 72; p; q.R(48, y, 1184, 62, k === 2 ? C.sun : C.pale).T(952, y, 256, 62, a, { f: 'h', b: 1, z: 17, va: 'm' }).T(72, y, 860, 62, b || '…………………………………………………………', { z: 18, va: 'm', c: b ? C.navy : C.hint }) });
    q.T(48, 584, 1184, 26, 'اسأل الموظف، ثم اسكت:', { b: 1, z: 16 }).T(48, 612, 1184, 54, ST[i].a.join('   '), { f: 'h', b: 1, z: 20 }); out.push(q) }); return out }
const text = S => `رحلة الموظف${org(S) ? ' في ' + org(S) : ''}\n${asked(S)}\n\n${find(S)}\n${next(S)}\n\n` + S.st.map((x, i) => `${ST[i].n}: ${LV[x.e]} كما قال الموظفون، و${LV[x.g]} كما تتوقع الإدارة.\nاللحظة: ${x.m}${x.want ? `\nنريدها: ${x.want}` : ''}`).join('\n\n');

const T = UD.tool({ key: 'rihla', sample, blank, ok: s => s.st?.length === 6, draw, paint, reset: S => { I = worst(S); W = 'e' }, pages, text, fname: S => `رحلة الموظف${org(S) ? ' - ' + org(S) : ''}`,
  set: (S, t) => { const f = t.dataset.f; if (f === 'n') S.n = Math.min(9999, Math.max(0, parseInt(t.value) || 0)); else if (f === 'org') S.org = t.value; else S.st[I][f] = t.value } });
document.addEventListener('click', e => { const q = s => e.target.closest(s); let b;
  if (b = q('[data-w]')) { W = b.dataset.w; T.draw() } else if (b = q('[data-s]')) { I = +b.dataset.s; T.draw(); if (matchMedia('(max-width:820px)').matches) go('#rh-card', 'start') }
  else if (q('#rh-prev')) { I--; T.draw() } else if (q('#rh-nx')) { I++; T.draw() } else if (q('#rh-one')) { I = worst(T.S); T.draw(); go('#rh-card', 'start') } });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.lv) { I = +t.dataset.lv; T.commit(S => { S.st[I][W] = +t.value }) } });
})();
