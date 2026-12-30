/* تشغيل: python3 -m http.server 8123 ثم node tests/experience/experience.test.js — ببيانات وهمية بالكامل */
const {chromium}=require('playwright'),m=require('./mock');
const URL_=process.env.URL_||'http://localhost:8123/index.html';
let bad=0; const ok=(n,v,x)=>{ if(!v)bad++; console.log((v?'✓ ':'✗ ')+n+(v?'':'  ← '+JSON.stringify(x))); };
const pg=p=>p.evaluate(()=>window._curPg&&window._curPg.pg);
async function open(b,role,phone){
  const c=await b.newContext(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1366,height:850}});
  await m.install(c,role); const p=await c.newPage(); p.errs=[]; p.on('pageerror',e=>{ if(!/^cb_/.test(e.message))p.errs.push(e.message); });
  p.on('console',x=>{ if(/^\[ux:/.test(x.text()))p.errs.push(x.text()); });
  const t=Date.now(); await p.goto(URL_); await p.waitForFunction(()=>window._curPg&&!document.getElementById('splash'),null,{timeout:9000}); p.ms=Date.now()-t; await p.waitForTimeout(150); return p;
}
const go=(p,r,x)=>p.evaluate(([r,x])=>window['show'+r+'Page'](x,null),[r,x]).then(()=>p.waitForTimeout(200));
async function trainer(b){
  const p=await open(b,'t',true); ok('المدرب: الفتح أسرع من ٢٫٥ث',p.ms<2500,p.ms);
  await p.tap('.ux-today [data-att="أساسيات الإلكترونيات"]'); await p.waitForTimeout(200);
  ok('«حضّر الآن» يفتح التحضير',await pg(p)==='attendance');
  ok('والمادة المختارة نفسها',await p.textContent('.ux-tab.on span')==='أساسيات الإلكترونيات');
  ok('مادة واحدة معروضة',await p.$$eval('.att-grid',a=>a.filter(x=>x.offsetParent).length)===1);
  await p.locator('.ux-bar:visible .btn-out').tap(); await p.locator('.att-card:visible .amk-a').first().tap(); await p.waitForTimeout(80);
  let s=await p.locator('.ux-sum:visible').textContent(); ok('عدّاد الحضور صحيح',/11 حاضر/.test(s)&&/1 غائب/.test(s)&&/اكتمل/.test(s),s);
  await p.evaluate(()=>repaintCurrentPageQuiet()); await p.waitForTimeout(80);
  ok('إعادة الرسم تحفظ المادة والعلامات',await p.textContent('.ux-tab.on span')==='أساسيات الإلكترونيات'&&/11 حاضر/.test(await p.locator('.ux-sum:visible').textContent())&&await p.$$eval('.ux-tabs',a=>a.length)===1);
  const box=await p.locator('.ux-bar:visible').boundingBox(), nav=await p.locator('#mobNav').boundingBox(); ok('زر الحفظ ظاهر فوق الشريط السفلي',box.y+box.height<=nav.y+1&&box.y>0,[box,nav]);
  await p.goBack(); await p.waitForTimeout(200); ok('زر الرجوع يعيد للرئيسية',await pg(p)==='home',await pg(p));
  await go(p,'T','grades'); const i=p.locator('.grade-input:visible');
  await i.nth(0).tap(); await p.keyboard.type('25'); await p.keyboard.press('Enter');
  ok('Enter ينقل للمتدرب التالي في البند نفسه',await p.evaluate(()=>{const a=[...document.querySelectorAll('.grade-input')].filter(x=>x.offsetParent);return a.indexOf(document.activeElement)})===3);
  await p.keyboard.type('99'); s=await p.locator('.ux-sum:visible').textContent(); ok('درجة فوق الحد تُنبَّه',/أعلى درجة لهذا البند 30/.test(s),s);
  await p.keyboard.press('Control+a'); await p.keyboard.type('20'); s=await p.locator('.ux-sum:visible').textContent(); ok('عدد غير المحفوظ',/2 تغييرات/.test(s),s);
  await go(p,'T','students'); ok('الانتقال مع درجات لم تُحفظ يسأل',await pg(p)==='grades'&&!!await p.$('#uxLeave'));
  await p.tap('[data-stay]'); ok('والبقاء يحفظ المكتوب',await i.nth(0).inputValue()==='25');
  await p.goBack(); await p.waitForTimeout(200); ok('والرجوع كذلك يسأل',!!await p.$('#uxLeave')&&await pg(p)==='grades');
  await p.tap('[data-go]'); await p.waitForTimeout(200); ok('والمغادرة تعمل',await pg(p)==='home',await pg(p));
  ok('المدرب بلا أخطاء',!p.errs.length,p.errs); await p.context().close();
}
async function admin(b){
  const p=await open(b,'a'); await p.keyboard.press('Control+k'); await p.keyboard.type('44103');
  ok('البحث يجد المتدرب برقمه',/يوسف/.test(await p.textContent('.ux-find-i')));
  await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('ويفتح ملفه',!!await p.$('#studentModal'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Esc يغلق النافذة',!await p.$('#studentModal'));
  await go(p,'A','reports'); await go(p,'A','accounts'); ok('القائمة الجانبية تتبع الصفحة',await p.evaluate(()=>document.querySelector('.sitem.active').id)==='sn-accounts');
  await p.evaluate(()=>showStudentDetail('44101')); await p.goBack(); await p.waitForTimeout(250);
  ok('الرجوع يغلق النافذة ولا يغادر الصفحة',!await p.$('#studentModal')&&await pg(p)==='accounts',await pg(p));
  await p.goBack(); await p.waitForTimeout(200); ok('ثم يعيد للصفحة السابقة',await pg(p)==='reports',await pg(p));
  for(const x of await p.evaluate(()=>window._mobPages.pages))await go(p,'A',x);
  ok('كل صفحات الإدارة بلا أخطاء',!p.errs.length,p.errs); await p.context().close();
}
async function student(b){
  const p=await open(b,'s',true); ok('التفاصيل مطوية في الرئيسية',await p.$$eval('.ux-fold',a=>a.length)>0);
  await go(p,'S','schedule'); ok('جدول اليوم كقائمة',await p.$$eval('.ux-day li',a=>a.length)===3&&!await p.isVisible('.sch-wrap'));
  await p.tap('.ux-week'); ok('والأسبوع كامل بضغطة',await p.isVisible('.sch-wrap'));
  await p.tap('#uxAsst'); await p.waitForTimeout(300); const a=await p.locator('#assistPanel').boundingBox(); ok('المساعد يفتح داخل الشاشة',a&&a.y>=0&&a.y+a.height<=844&&a.x>=0,a);
  await p.evaluate(()=>toggleAssist(false));
  await p.tap('#mniMore'); await p.waitForTimeout(120); ok('أيقونات «المزيد»',await p.$$eval('#moreMenu button svg',x=>x.length)>=5); await p.goBack(); await p.waitForTimeout(150); ok('الرجوع يغلق «المزيد»',!await p.$('#moreMenu'));
  for(const x of await p.evaluate(()=>window._mobPages.pages)){ await go(p,'S',x); const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth); if(o>0)ok('عرض '+x,false,o); }
  ok('كل صفحات المتدرب بلا أخطاء',!p.errs.length,p.errs); await p.context().close();
}
async function look(b){
  const p=await open(b,'a'); const see=()=>p.evaluate(()=>{ const c=(s,k)=>getComputedStyle(document.querySelector(s))[k]; return {bg:c('body','backgroundColor'),act:c('.sitem.active','backgroundImage'),blue:getComputedStyle(document.body).getPropertyValue('--blue'),thm:document.body.dataset.thm||''}; });
  const spin=await p.evaluate(()=>{ const r=document.getElementById('refreshBtn'); r.classList.add('spin'); const x=[getComputedStyle(r).animationName,getComputedStyle(r,'::before').animationName]; r.classList.remove('spin'); return x; });
  ok('التحديث: الأيقونة تدور والمربع ثابت',spin[0]==='none'&&spin[1]==='blaSpin',spin);
  await p.evaluate(()=>setThemeCfg({on:true,force:'newyear'})); const auto=await see(); ok('بلا اختيار: ألوان المناسبة',auto.thm==='newyear',auto);
  await p.click('#thmPickBtn'); const seen=new Set([auto.act]), bgs=new Set([auto.bg]), low=[];
  for(const k of await p.evaluate(()=>SCHEME_ORDER)){ await p.click(`.thm-card:has([data-sw=${k}])`);
    for(const light of [true,false]){ await p.evaluate(l=>document.body.classList.toggle('light-mode',l),light); await p.waitForTimeout(300); const s=await see(); if(light){ seen.add(s.act); bgs.add(s.bg); }
      low.push(...await p.evaluate(tag=>{ const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true}); const px=(...cs)=>{ cv.clearRect(0,0,1,1); cs.forEach(c=>{cv.fillStyle=c;cv.fillRect(0,0,1,1);}); return [...cv.getImageData(0,0,1,1).data].slice(0,3); };
        const L=c=>{ const f=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4); return .2126*f[0]+.7152*f[1]+.0722*f[2]; }; const cr=(a,b)=>{ const [x,y]=[L(a),L(b)].sort((m,n)=>n-m); return (x+.05)/(y+.05); };
        const t=document.createElement('i'); document.body.appendChild(t); const v=n=>{ t.style.transition='none'; t.style.color='var('+n+')'; return getComputedStyle(t).color; }; const out=[];
        for(const f of ['--text','--muted','--acc-b'])for(const g of ['--bg','--card','--bg2','--bg3']){ const base=[v('--bg'),v(g)], r=cr(px(...base),px(...base,v(f))); if(r<4.5)out.push([tag,f,g,+r.toFixed(2)]); } t.remove(); return out; },k+(light?' نهاري':' ليلي'))); } }
  ok('كل لون يغيّر القائمة والخلفية حتى وقت المناسبة',seen.size===7&&bgs.size===7,[seen.size,bgs.size]); ok('النصوص مقروءة في كل الألوان ليلاً ونهاراً',!low.length,low);
  await p.click('.thm-card:has([data-sw=rose])'); const rose=await see(); await p.reload(); await p.waitForFunction(()=>window._curPg&&!document.getElementById('splash')); await p.waitForTimeout(200);
  ok('الاختيار يبقى بعد إعادة الفتح',(await see()).act===rose.act&&/bc3a63/.test(rose.blue),[await see(),rose]);
  await p.click('#thmPickBtn'); await p.click('.thm-card:has(.ux-sw-auto)'); ok('«تلقائي» يعيد ألوان المناسبة',(await see()).act===auto.act,await see());
  ok('المظهر بلا أخطاء',!p.errs.length,p.errs); await p.context().close();
}
async function review(b){
  const J=[];
  J.push((async()=>{ const p=await open(b,'s',true); await go(p,'S','services');
    ok('الطلبات: طلباتي أولاً',await p.isVisible('.req-notes')&&!await p.isVisible('.request-composer'));
    await p.tap('.ux-tab[data-v=new]'); ok('والنموذج في تبويبه',await p.isVisible('.request-composer')&&!await p.isVisible('.req-notes'));
    ok('حقل الملف بالعربية',/اختر ملفاً/.test(await p.locator('.ux-file:visible').first().textContent()));
    await p.locator('#rq-file').setInputFiles({name:'عذر.pdf',mimeType:'application/pdf',buffer:Buffer.from('x')}); ok('ويعرض اسم الملف',/عذر\.pdf/.test(await p.locator('#rq-file+.ux-file').textContent()));
    await p.evaluate(()=>resubmitRequest('R100')); await p.waitForTimeout(100); await p.fill('#reqEditDetails','نص جديد');
    await p.locator('#reqEditModal').tap({position:{x:195,y:830}}); ok('الضغط خارج النافذة لا يمحو ما كُتب',await p.isVisible('#reqEditDetails')&&await p.inputValue('#reqEditDetails')==='نص جديد');
    await p.locator('#reqEditModal .btn-out').tap(); ok('و«إلغاء» يغلقها',!await p.$('#reqEditModal'));
    await p.context().setOffline(true); await p.waitForTimeout(80); ok('شريط انقطاع الإنترنت',await p.isVisible('#uxNet')); await p.context().setOffline(false); await p.waitForTimeout(80); ok('ويختفي مع عودته',!await p.$('#uxNet'));
    ok('المراجعة (متدرب) بلا أخطاء',!p.errs.length,p.errs); await p.context().close(); })());
  J.push((async()=>{ const p=await open(b,'a',true); await go(p,'A','accounts');
    const bx=await p.locator('table[data-ux-c="1"] tbody tr').first().locator('.btn').last().boundingBox(); ok('أزرار المتدرب داخل الشاشة',bx&&bx.x>=0&&bx.x+bx.width<=390,bx);
    await p.fill('.list-search input','يوسف'); await p.waitForTimeout(400); ok('والبحث يعمل على البطاقات',await p.locator('table[data-ux-c="1"] tbody tr:visible').count()===1,await p.locator('table[data-ux-c="1"] tbody tr:visible').count());
    await p.evaluate(()=>accountModal('student','add')); await p.waitForTimeout(500); const f=await p.locator('#accModal .ux-foot').boundingBox(); ok('زر الحفظ ظاهر في النافذة الطويلة',f&&f.y+f.height<=844,f); await p.locator('#accModal .modal-close').tap();
    await go(p,'A','settings'); ok('أقسام الإعدادات مطوية',!await p.isVisible('#acadCfgPanel')); await p.locator('.ux-acc',{hasText:'القواعد الأكاديمية'}).tap(); ok('وتُفتح باللمس',await p.isVisible('#acadCfgPanel'));
    await p.locator('#setCatTabs button',{hasText:'البريد'}).tap(); await p.waitForTimeout(80); ok('والتصنيف يفتح قسمه',await p.isVisible('.mail-sw')&&!await p.isVisible('#acadCfgPanel'));
    await go(p,'A','dashboard'); ok('لا تتويج قبل رصد الدرجات',/يظهر الترتيب/.test(await p.textContent('#mcontent'))&&!await p.locator('.stitle:visible',{hasText:'منصة تتويج'}).count());
    ok('المراجعة (إدارة) بلا أخطاء',!p.errs.length,p.errs); await p.context().close(); })());
  J.push((async()=>{ const p=await open(b,'t',true); await go(p,'T','lesson'); await p.locator('.ux-chips summary').first().tap(); await p.locator('.ux-chips .lp-chip').first().tap(); ok('خيارات التحضير مطوية بعدّاد',/1$/.test((await p.locator('.ux-chips summary').first().textContent()).trim()));
    const picked=await p.evaluate(()=>document.querySelectorAll('.lp-chips input:checked').length); ok('والاختيار محفوظ في النموذج',picked===1,picked);
    ok('المراجعة (مدرب) بلا أخطاء',!p.errs.length,p.errs); await p.context().close(); })());
  J.push((async()=>{ const c=await b.newContext({viewport:{width:390,height:844}}); await m.install(c,null); const p=await c.newPage(); await p.goto(URL_); await p.waitForFunction(()=>!document.getElementById('splash')); await p.evaluate(()=>doLogin());
    ok('الدخول: يسمّي الحقل الناقص',/الرقم/.test(await p.textContent('#errBox'))&&await p.evaluate(()=>document.activeElement.id)==='inpId',await p.textContent('#errBox')); await c.close(); })());
  await Promise.all(J);
}
async function names(b){
  const LONG='فهد ناصر عبدالرحمن بن محمد آل سعيد العتيبي';
  await Promise.all([['t',true,'T','grades','.gtable td'],['t',true,'T','attendance','.att-name'],['t',false,'T','students','.gtable td'],['a',true,'A','accounts','.gtable td']].map(async([r,ph,R,g,sel])=>{
    const p=await open(b,r,ph); await go(p,R,g); const x=await p.evaluate(([sel,n])=>{ const e=[...document.querySelectorAll('#mcontent '+sel)].find(e=>e.offsetParent&&e.textContent.includes(n)); if(!e)return null; const q=e.getBoundingClientRect(); return {cut:e.scrollWidth>e.clientWidth+1,l:q.left,r:q.right,w:q.width}; },[sel,LONG]);
    ok('الاسم كامل وظاهر: '+g,x&&!x.cut&&x.l>=0&&x.r<=(ph?390:1366),x);
    if(g==='grades'){ ok('والدرجة الأولى ظاهرة بجانبه على الجوال',await p.evaluate(()=>{ const q=[...document.querySelectorAll('.grade-input')].find(e=>e.offsetParent).getBoundingClientRect(); return q.left>=0&&q.width>40; }));
      await p.evaluate(()=>setThemeCfg({on:true,force:'newyear'})); await p.evaluate(()=>{ hideThemeRibbon(); document.getElementById('thmRibbon')?.remove(); }); await p.waitForTimeout(100); await p.evaluate(()=>document.getElementById('mcontent').append(document.createElement('i'))); await p.waitForTimeout(100);
      const n=await p.evaluate(()=>[document.querySelectorAll('.grade-sec:not(.ux-off) .ux-sum').length,document.querySelectorAll('#mcontent>.ux-tabs').length]); ok('شريط الحفظ لا يتكرر بعد إخفاء التهنئة',n[0]===1&&n[1]===1,n); }
    ok('الأسماء بلا أخطاء: '+g,!p.errs.length,p.errs); await p.context().close(); }));
}
(async()=>{ const b=await chromium.launch(); try{ await Promise.all([trainer(b),admin(b),student(b),look(b),review(b),names(b)]); }finally{ await b.close(); } console.log(bad?bad+' فشل':'نجحت كلها'); process.exit(bad?1:0); })().catch(e=>{console.error(e);process.exit(1)});
