/* محرك أدوات نايف الدريويش: يحفظ ما يكتبه الزائر في متصفحه، ويرسم الأداة، ويجهّز الخلاصة. لا يتصل بأي خادم. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const dstr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>dstr(new Date());
const fmtD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{weekday:'long',day:'numeric',month:'long'})};
const en=v=>String(v??'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/٫/g,'.');
const num=v=>Math.max(0,Number(en(v).replace(/[^\d.]/g,''))||0),money=n=>Number(n).toLocaleString('en-US');
const sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>a.length?sum(a)/a.length:0,wc=t=>String(t).trim()?String(t).trim().split(/\s+/).length:0;
const lines=t=>String(t).split('\n').map(x=>x.trim()).filter(Boolean),has=v=>!!String(v??'').trim();
/* الجملة بدون نقطة في آخرها، حتى لا تتكرر النقطة حين نركّبها */
const cl=v=>String(v??'').trim().replace(/[.،؛\s]+$/,'');
const cn=(n,one,two,few,many)=>n==1?one:n==2?two:n%100>2&&n%100<11?n+' '+few:n+' '+many;
const DAYS=['سبت','أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة'];
const C={navy:'#160b40',plum:'#5b1fe0',sun:'#ffd23f',lilac:'#ece6ff',white:'#ffffff',mute:'#59527a',hint:'#8b86a8',line:'#ddd8ea'};
let S,cur;const T={},TM={id:0,left:0};let CD=0;
const toast=(t,u)=>{const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${u?'<button type="button" data-g="undo">تراجع</button>':''}`;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),u?7000:2800)};
const countdown=(sel,n)=>{clearInterval(CD);const e=$(sel);if(!e)return;e.textContent=n;CD=setInterval(()=>{n--;const el=$(sel);if(!el){clearInterval(CD);return}el.textContent=n>0?n:'انتهى';if(n<=0)clearInterval(CD)},1000)};
/* ---- الحفظ ---- */
const save=()=>{try{localStorage.setItem('nt-'+cur,JSON.stringify(S))}catch{}};
const load=id=>{try{return JSON.parse(localStorage.getItem('nt-'+id))}catch{return null}};
const same=(a,b)=>Array.isArray(a)?Array.isArray(b):a&&typeof a=='object'?b&&typeof b=='object'&&Object.keys(a).every(k=>k in b&&same(a[k],b[k])):typeof a==typeof b;
/* ---- أشكال الأدوات المتكررة: قائمة تحقق، وخانات، وأسئلة سؤالًا سؤالًا ---- */
const mkC=(id,o)=>{const N=sum(o.groups.map(g=>g[1].length));T[id]={sc:'من البنود مكتملة',...o,bl:{c:Array(N).fill(0)},
 render:s=>{let k=0;return `<div class="grp">${o.groups.map((g,gi)=>`<fieldset class="ck"><legend>${g[0]}<b data-cg="${gi}"></b></legend>${g[1].map(q=>{const i=k++;return `<label class="chk"><input type="checkbox" data-p="c.${i}" ${s.c[i]?'checked':''}><span>${q}</span></label>`}).join('')}</fieldset>`).join('')}</div>`},
 live:s=>{let k=0;o.groups.forEach((g,gi)=>{const e=$(`[data-cg="${gi}"]`);if(e)e.textContent=sum(s.c.slice(k,k+g[1].length))+' من '+g[1].length;k+=g[1].length})},
 score:s=>Math.round(sum(s.c)/N*100),
 sum:s=>{let k=0;const v=o.groups.map(g=>{const r=sum(s.c.slice(k,k+g[1].length))/g[1].length;k+=g[1].length;return r}),lo=v.indexOf(Math.min(...v));return v[lo]==1?(o.all||'كل البنود مكتملة. راجعها مرة ثانية بعد ثلاثة أشهر.'):`ابدأ من «${o.groups[lo][0]}». ${o.groups[lo][2]}`},
 bk:s=>{let k=0;return o.groups.map(g=>({k:'list',h:g[0],r:g[1].map(q=>[q,!!s.c[k++]])}))}}};
const clean=l=>l.replace(/\s*\((?:سطر لكل|صغيرة|موقف محدد|تصرف صغير)[^)]*\)/,'');
const mkV=(id,o)=>{const ex=Object.fromEntries(o.f.map(f=>[f[0],f[2]||''])),req=o.req||o.f.map(f=>f[0]),miss=s=>req.filter(k=>!has(s[k])).length;T[id]={...o,ex,bl:Object.fromEntries(o.f.map(f=>[f[0],''])),
 render:s=>`<div class="frm">${o.f.map(f=>`<label class="fl">${f[1]}${req.includes(f[0])?'':' <i>اختياري</i>'}${f[3]?`<textarea class="tx" data-p="${f[0]}">${esc(s[f[0]])}</textarea>`:`<input class="tx" data-p="${f[0]}" value="${esc(s[f[0]])}"${o.nm?.includes(f[0])?' inputmode="decimal"':''}>`}</label>`).join('')}</div>`,
 ok:s=>!miss(s),wait:s=>{const m=miss(s);return m==req.length?'':'بقيت '+cn(m,'خانة واحدة','خانتان','خانات','خانة')+' وتظهر خلاصتك هنا.'},
 score:()=>0,sum:()=>o.tip,
 bk:s=>[...(o.out?[{k:'out',h:o.outT||'الخلاصة',t:o.out(s)}]:[]),{k:'rows',h:o.out?'ما كتبته':'',r:o.f.filter(f=>has(s[f[0]])).map(f=>[clean(f[1]),s[f[0]]])}]}};
const Ldims=(o,s)=>o.dims.map((_,k)=>{const it=o.items.map((q,i)=>[q,i]).filter(x=>x[0][1]==k);return Math.round(avg(it.map(([q,i])=>((q[2]?6-s.a[i]:s.a[i])-1)/4))*100)});
/* axis: كل بُعد له جهتان [اسم، وصف، نصيحة، اسم، وصف، نصيحة]، ونعرض الجهة الأقرب */
const Lrow=(o,v,i)=>{const D=o.dims[i],b=o.type=='axis'&&v<50?3:0;return{n:D[b],p:D[b+1],t:D[b+2],v:b?100-v:v}};
const LK=['لا يشبهني أبدًا','لا يشبهني غالبًا','بين هذا وهذا','يشبهني غالبًا','يشبهني تمامًا'];
const mkL=(id,o)=>{const N=o.items.length,lk=o.lk||LK,done=s=>s.a.every(Boolean);T[id]={...o,bl:{a:Array(N).fill(0),i:0},
 render:s=>done(s)&&s.i>=N?`<div class="bars" id="lb">${Ldims(o,s).map((v,i)=>[v,i]).sort((a,b)=>o.type=='axis'?0:b[0]-a[0]).map(([v,i])=>{const r=Lrow(o,v,i);return `<div class="br"><b>${r.n}</b><div class="pbar"><i style="width:${r.v}%"></i></div><span>${r.v}%</span><p>${r.p}</p></div>`}).join('')}</div><button type="button" class="lk" data-a="bk">راجع إجاباتي</button>`
  :`<div class="qz"><p class="qn"><span>${s.i+1} من ${N}</span></p><div class="pbar"><i style="width:${s.i/N*100}%"></i></div>${o.q?`<p class="qa">${o.q}</p>`:''}<h2 tabindex="-1" id="qt">${o.items[s.i][0]}</h2><div class="opt">${lk.map((x,j)=>`<button type="button" data-a="ans" data-j="${j+1}" aria-pressed="${s.a[s.i]==j+1}">${x}</button>`).join('')}</div>${s.i?'<button type="button" class="lk" data-a="bk">السؤال السابق</button>':''}</div>`,
 acts:{ans:(s,d)=>{s.a[s.i]=d.j;s.i++;setTimeout(()=>($('#qt')||$('#zs')).focus({preventScroll:!!$('#qt')}))},bk:s=>{s.i=Math.max(0,Math.min(s.i,N)-1)}},
 ok:s=>done(s)&&s.i>=N,wait:()=>'',score:s=>0,
 sum:s=>{const d=Ldims(o,s);if(o.type=='axis'){const R=d.map((v,i)=>Lrow(o,v,i)),m=R.reduce((a,b)=>b.v>a.v?b:a);return m.v<60?'أنت قريب من الوسط في الميول الأربعة، وتتنقل بينها حسب الموقف.':m.t}if(o.low&&Math.max(...d)<25)return o.low;if(o.high&&Math.min(...d)>=75)return o.high;const t=o.type=='profile'||o.inv?d.indexOf(Math.max(...d)):d.indexOf(Math.min(...d));return o.type=='profile'?`الأوضح عندك «${o.dims[t][0]}». ${o.dims[t][2]}`:o.dims[t][2]},
 bk:s=>[{k:'bars',h:'النتيجة بالترتيب',r:Ldims(o,s).map((v,i)=>{const r=Lrow(o,v,i);return[r.n,r.v]}).sort((a,b)=>b[1]-a[1])},{k:'tab',h:'إجاباتي',w:[3,1.6],r:[['العبارة','إجابتي'],...o.items.map((q,i)=>[q[0],lk[s.a[i]-1]])]}]}};
/* ---- الرسم ---- */
const at=(o,p)=>p.split('.').reduce((x,k)=>x?.[k],o),setP=(o,p,v)=>{const k=p.split('.');let x=o;for(let i=0;i<k.length-1;i++)x=x[k[i]];x[k[k.length-1]]=v};
const upd=()=>{const t=T[cur],s=S.s,on=(S.u||S.m=='ex')&&(!t.ok||t.ok(s)),w=on?'':(t.wait?.(s)||'');
 $('#zs').hidden=!on;$('#zw').hidden=on||!w;$('#zw').textContent=w;
 const b=$('#bn');b.innerHTML=S.m=='ex'?`<span>${S.u?'بدأت من المثال.':'هذا مثال. غيّر فيه ما تشاء، أو ابدأ بصفحة فارغة.'}</span><button type="button" class="lk" data-g="new">ابدأ فارغًا</button>`:S.u?'<button type="button" class="lk" data-g="new">امسح وابدأ من جديد</button>':t.ex?'<button type="button" class="lk" data-g="ex">شاهد مثالًا مكتملًا</button>':'';b.hidden=!b.innerHTML;
 if(on){const sc=t.sc?Math.max(0,Math.min(100,t.score(s))):null;$('#zn').hidden=sc==null;if(sc!=null)$('#zn').innerHTML=`<b>${sc}%</b> ${t.sc}`;const o=t.out&&t.f?t.out(s):'';$('#zo').hidden=!o;if(o)$('#zo').innerHTML=`<small>${esc(t.outT||'الخلاصة')}</small><p>${esc(o)}</p>`;$('#zt').textContent=t.sum(s)}
 const old=$('#old');if(t.daily){const O=S.old||[];old.hidden=!O.length;old.innerHTML=O.length?`<h3>الأيام السابقة</h3>${O.slice().reverse().map(x=>`<details><summary>${fmtD(x.d)}</summary><div>${t.daily(x.s)}</div></details>`).join('')}`:''}};
const ph=()=>{const x=T[cur].ex;$$('#tb input.tx,#tb textarea.tx').forEach(e=>{if(e.type=='number'||e.placeholder)return;const v=x&&e.dataset.p?at(x,e.dataset.p):'';e.placeholder=v?'مثال: '+v:e.getAttribute('aria-label')||''})};
const fitT=()=>$$('#tb textarea').forEach(e=>{e.style.height='auto';if(e.scrollHeight)e.style.height=Math.max(e.scrollHeight+4,60)+'px'});
const draw=()=>{const t=T[cur],a=document.activeElement,in_=a&&$('#tb').contains(a),d=in_?{...a.dataset}:null,id=in_&&a.id;$('#tb').innerHTML=t.render(S.s);t.live?.(S.s);ph();fitT();upd();
 if(in_){const e=id?document.getElementById(id):$$('#tb [data-a],#tb [data-p]').find(x=>x.dataset.a==d.a&&x.dataset.p==d.p&&x.dataset.i==d.i&&x.dataset.j==d.j&&x.dataset.v==d.v);e?.focus({preventScroll:true})}};
const drawTool=draw;
const swap=(m)=>{const t=T[cur];const p=S.u?clone(S):null;clearInterval(TM.id);TM.id=0;clearInterval(CD);S={...S,s:clone(m=='ex'?t.ex:t.bl),m,u:0,prev:undefined};if(p){delete p.prev;S.prev=p}save();draw();if(p||m!='ex')toast(m=='ex'?'وضعنا المثال مكان ما كتبته.':'بدأنا من جديد.',!!p);const f=$('#bn button');if(f)f.focus({preventScroll:true});else{const h=$('#tb');h.tabIndex=-1;h.focus({preventScroll:true})}};
const addJs=u=>new Promise((ok,no)=>{const x=document.createElement('script');x.src=u;x.onload=ok;x.onerror=()=>{x.remove();no(new Error(u))};document.head.append(x)});let RL=null;const LIB=document.currentScript.src.replace(/tool\.js.*/,'');
const asText=()=>{const t=T[cur],L=[t.n];if(t.sc)L.push(Math.min(100,t.score(S.s))+'% '+t.sc);L.push(t.sum(S.s));for(const b of t.bk(S.s)){if(!(b.r?.length||b.t))continue;L.push('');if(b.h)L.push(b.h+':');if(b.t)L.push(b.t);for(const[i,r]of(b.r||[]).entries()){if(b.k=='tab'&&!i)continue;const v=r.map(x=>{const y=typeof x=='object'&&x?x.s:x;return y=='●'?'نعم':y=='·'?'لا':y});L.push('- '+(b.k=='list'?(r[1]?'✓ ':'')+v[0]:b.k=='bars'?`${v[0]}: ${v[2]||v[1]+'%'}`:b.k=='tab'?v[0]+': '+b.r[0].slice(1).map((h,k)=>h+' '+v[k+1]).join('، '):(v[0]?v[0]+': ':'')+v[1]))}}return L.join('\n')};
const act=(b,e)=>{const g=b.dataset.g;
 if(g=='new')swap('bl');if(g=='ex')swap('ex');
 if(g=='undo'&&S.prev){S={...S.prev};save();draw();toast('رجع ما كتبته.')}
 if(g=='copy')navigator.clipboard.writeText(asText()).then(()=>toast('نُسخت الخلاصة.'),()=>toast('لم يسمح المتصفح بالنسخ. حدّد النص وانسخه.'));
 if(g=='file'){const w=b.textContent;b.textContent='لحظة…';(async()=>{try{await(RL??=(async()=>{window.NZX={T,cur,save,get S(){return S}};await addJs(LIB+'di-logo.js');await addJs(LIB+'di-core.js');await addJs(LIB+'result.js')})());NZR.show()}catch(x){console.error(x);RL=null;toast('لم تفتح النافذة. جرّب مرة ثانية.')}b.textContent=w})()}};
const start=(id,o={})=>{cur=id;const t=T[id];Object.assign(t,o);S=load(id);
 if(!S||!S.s||!same(t.bl,S.s))S={s:clone(t.open=='ex'?t.ex:t.bl),m:t.open=='ex'?'ex':'bl',u:0};
 if(t.daily&&S.u&&S.d&&S.d!=today()){(S.old??=[]).push({d:S.d,s:S.s});S.old=S.old.slice(-60);S.s=clone(t.bl);S.m='bl';S.u=0;save()}
 const tb=$('#tb');
 tb.addEventListener('input',e=>{const el=e.target,p=el.dataset.p;if(el.tagName=='TEXTAREA')fitT();if(!p)return;setP(S.s,p,el.type=='checkbox'?(el.checked?1:0):el.type=='range'||el.type=='number'||el.tagName=='SELECT'?Math.max(el.min===''||el.min==null?-Infinity:+el.min,+en(el.value)||0):el.value);S.u=1;S.d=today();save();if('re' in el.dataset)draw();else{t.live?.(S.s);upd()}});
 tb.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const r=t.acts[b.dataset.a](S.s,{i:+b.dataset.i,j:+b.dataset.j},b);if(r===false)return;S.u=1;S.d=today();save();draw()});
 tb.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.dataset.add!=null){e.preventDefault();const i=e.target.id;$('#tb [data-a=add]').click();$('#'+i)?.focus()}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)act(b,e)});
 let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!=w){w=innerWidth;fitT()}});document.fonts?.ready?.then?.(fitT);draw()};
