/* تشغيل: python3 -m http.server 8123 ثم node tests/experience/notifications.test.js — ببيانات وهمية بالكامل */
const {chromium}=require('playwright'),m=require('./mock');
const URL_=process.env.URL_||'http://localhost:8123/index.html', SHOT=process.env.SHOT;
let bad=0; const ok=(n,v,x)=>{ if(!v)bad++; console.log((v?'✓ ':'✗ ')+n+(v?'':'  ← '+JSON.stringify(x))); };
/* حالات: غياب متفاوت، بنود ضعيفة، ومواد منتهية بدرجة منخفضة */
const S=m.S, H=S['سجل المقررات'][1][10], first=['سعد','علي','عمر','حسن','نايف','مشعل','طلال','هاني'], last=['المطيري','الدوسري','القحطاني','العنزي'];
const extra=Array.from({length:26},(_,i)=>[String(44200+i),first[i%8]+' '+first[(i*3+1)%8]+' '+last[i%4],'3']);
S['قاعدة بيانات مركزي'].push(...extra.map(e=>[e[0],e[1],e[2],'إلكترونيات','','','','','2026-08-23','نشط','','']));
S['سجل المقررات'].push(...extra.flatMap((e,i)=>[['101 الكت','أساسيات الإلكترونيات'],['121 انجل','اللغة الإنجليزية']].map((c,j)=>[c[0]+'-'+e[0],e[0],e[1],'3',c[0],c[1],'خالد عبدالله المدني',j&&i%9===0?'43':'','0','',H,j&&i%9===0?'سابق':'حالي'])));
extra.forEach((e,i)=>{ for(let k=0;k<(i%4)+1;k++)S['قاعدة الغياب'].push([e[0],e[1],'أساسيات الإلكترونيات','101 الكت','3','2026-12-'+(6+k*7>27?27:String(6+k*7).padStart(2,'0')),'غائب',H]); });
S['درجات تفصيلية']=[['h'],...extra.filter((_,i)=>i%3===0).map(e=>['101 الكت-'+e[0],'101 الكت','اختبار نصفي','8',H]),['101 الكت-44100','101 الكت','اختبار نصفي','8',H]];
S['الأخبار'].push(['n9','إعلان منتهٍ','x','','الكل','','','','2026-12-01','إدارة','2026-12-27','']);
S['طلبات الخدمات'][1][9]='بانتظار التعديل';
async function open(b,role,phone,light){
  const c=await b.newContext({viewport:phone?{width:390,height:844}:{width:1366,height:850},isMobile:!!phone,hasTouch:!!phone,deviceScaleFactor:SHOT?2:1});
  await m.install(c,role); if(light)await c.addInitScript(()=>localStorage.setItem('bla_theme','light'));
  const p=await c.newPage(); p.setDefaultTimeout(6000); p.errs=[]; p.on('pageerror',e=>{ if(!/^cb_/.test(e.message))p.errs.push(e.message); }); p.on('console',x=>{ if(/^\[(ux|nt)/.test(x.text()))p.errs.push(x.text()); });
  await p.goto(URL_); await p.waitForFunction(()=>window._curPg&&!document.getElementById('splash'),null,{timeout:9000}); await p.waitForTimeout(250); return p;
}
const shot=(p,n)=>SHOT&&p.waitForTimeout(400).then(()=>p.screenshot({path:SHOT+'/'+n+'.png'}));
const wide=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const num=(p,s)=>p.locator(s).first().textContent().then(t=>+t.replace(/\D/g,''));
async function staff(b,role,phone,light){
  const N=(role==='t'?'المدرب':'الإدارة')+(phone?' (جوال)':'')+': ', p=await open(b,role,phone,light), R=role.toUpperCase();
  await shot(p,role+(phone?'-phone':'')+'-home');
  await p.evaluate(R=>window['show'+R+'Page']('alerts',document.getElementById('sn-alerts')),R); await p.waitForTimeout(200);
  const names=()=>p.$$eval('#ntList .nt-who b',a=>a.map(x=>x.textContent)), left=()=>num(p,'.nt-head p b');
  const n0=await left(); let L=await names(); await shot(p,role+(phone?'-phone':'')+'-alerts');
  ok(N+'سطر واحد لكل متدرب',await p.$$eval('#ntList .nt-main',a=>new Set(a.map(x=>x.dataset.v)).size===a.length)&&L.length===Math.min(20,n0),[L.length,n0]);
  ok(N+'العدد يطابق الحالات المحسوبة مباشرة',n0===await p.evaluate(r=>new Set((r==='t'?students:allCourses).filter(c=>isHighAbs(c)||weakItemsOf(c).length||(r==='t'?isLowPerf(c):isConfirmedFail(c))).map(c=>String(c.sid))).size,role),n0);
  ok(N+'لا تمرير جانبي',await wide(p)<=0,await wide(p));
  if(n0>20){ await p.click('[data-nt=more]'); ok(N+'«عرض المزيد»',(await names()).length===Math.min(40,n0)); }
  await p.fill('.nt-q','المطيري'); L=await names(); ok(N+'البحث',L.length>0&&L.every(x=>/المطيري/.test(x)),L); ok(N+'البحث لا يُعد تغييراً غير محفوظ',!await p.evaluate(()=>hasUnsaved_()));
  await p.evaluate(()=>repaintCurrentPageQuiet()); ok(N+'التحديث التلقائي يحفظ البحث',await p.inputValue('.nt-q')==='المطيري'&&(await names()).length===L.length); await p.fill('.nt-q','');
  await p.click('[data-nt=kind][data-v=abs]'); ok(N+'تصفية الغياب',await p.$$eval('#ntList .nt-row',a=>a.every(x=>/غياب/.test(x.textContent)))&&(await names()).length===Math.min(20,await num(p,'[data-nt=kind][data-v=abs] i')));
  await p.click('[data-nt=kind][data-v=all]');
  const f=p.locator('#ntList .nt-main').first(), sid=await f.getAttribute('data-v'); await f.click(); ok(N+'التفاصيل تفتح في مكانها',await p.locator('.nt-det li').count()>0); await shot(p,role+(phone?'-phone':'')+'-open');
  await p.click('.nt-det [data-nt=card]'); await p.waitForTimeout(200); ok(N+'ملف المتدرب',!!await p.$('#studentModal')); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.locator('#ntList .nt-ok').first().click(); ok(N+'«تمت المتابعة» تُنقص العدد',await left()===n0-1&&await p.evaluate(()=>ntCount())===n0-1);
  await p.reload(); await p.waitForFunction(()=>window._curPg&&!document.getElementById('splash')); await p.waitForTimeout(1200); await p.evaluate(R=>window['show'+R+'Page']('alerts',null),R); ok(N+'والعلامة تبقى بعد إعادة الفتح',await left()===n0-1);
  await p.evaluate(s=>{ const c=(user.role==='t'?students:allCourses).filter(x=>String(x.sid)===s); c.forEach(x=>{x.abs=33;}); repaintCurrentPageQuiet(); },sid); ok(N+'ويعود إذا ارتفع مستوى إنذاره',await left()===n0);
  await p.locator('#ntList .nt-ok').first().click(); await p.click('[data-nt=tab][data-v="1"]'); await p.locator('#ntList .nt-ok').first().click(); ok(N+'والتراجع يعيده',await left()===n0);
  ok(N+'مفتاح الإيميل للإدارة فقط',await p.locator('.mail-sw').count()===(role==='a'?1:0));
  if(role==='a')ok(N+'زر الإرسال يختفي إن لم تكن درجات تحتاج رسالة',await p.evaluate(()=>{ const n=()=>document.querySelectorAll('.nt-mail [onclick*=sendPerf]').length, a=n(), g=gradeDetails, c=allCourses; gradeDetails=[]; allCourses=c.map(x=>({...x,pct:0})); repaintCurrentPageQuiet(); const b=n(); gradeDetails=g; allCourses=c; repaintCurrentPageQuiet(); return a===1&&b===0; }));
  await bell(p,N,role,phone);
  ok(N+'بلا أخطاء',!p.errs.length,p.errs); await p.context().close();
}
async function bell(p,N,role,phone){
  await p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
  const badge=()=>p.evaluate(()=>{ const e=document.getElementById('notifBadge'); return e.style.display==='none'?0:+e.textContent; });
  const n0=await badge(); await p.click('.notif-btn[onclick*=showNotifs]'); await shot(p,role+(phone?'-phone':'')+'-bell');
  const b=await p.locator('.nt-panel').boundingBox(), v=p.viewportSize(); ok(N+'اللوحة داخل الشاشة',b.x>=0&&b.y>=0&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1,b);
  const act=await p.evaluate(()=>{ const h=[...document.querySelectorAll('.nt-body .nt-h')].find(x=>/إجراء/.test(x.textContent)); let n=0,e=h&&h.nextElementSibling; while(e&&e.matches('.nt-i')){n++;e=e.nextElementSibling;} return n; });
  ok(N+'الرقم = المطلوب + الجديد، وبعد الفتح يبقى المطلوب فقط',n0>act&&await badge()===act,[n0,act,await badge()]);
  ok(N+'الإعلان المنتهي لا يظهر',!/إعلان منتهٍ/.test(await p.textContent('.nt-body')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(N+'Esc يغلق',!await p.$('#ntPanel'));
  await p.click('.notif-btn[onclick*=showNotifs]'); await p.locator('.nt-i').last().click(); await p.waitForTimeout(200); const pg=await p.evaluate(()=>window._curPg.pg); ok(N+'السطر يفتح مكانه',!await p.$('#ntPanel')&&pg===(role==='a'?'alerts':'news'),pg);
}
async function student(b){
  const p=await open(b,'s',true); 
  await bell(p,'المتدرب: ','s',true); await p.evaluate(()=>{ courses.find(c=>isActive(c.status)).abs=22; showNotifs(); }); const t=await p.textContent('.nt-body');
  ok('المتدرب: طلب يحتاج تعديلاً يظهر كمطلوب منه',/بانتظار إجراء منك[\s\S]*يحتاج تعديلاً/.test(t)); ok('المتدرب: الغياب والدرجة الضعيفة',/غيابك وصل 22%/.test(t)&&/اختبار نصفي 8\/20/.test(t),t);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.evaluate(()=>{ window.gradesHiddenNow=()=>true; showNotifs(); }); ok('المتدرب: الدرجات المحجوبة لا تتسرّب',!/8\/20/.test(await p.textContent('.nt-body')));
  ok('المتدرب بلا أخطاء',!p.errs.length,p.errs); await p.context().close();
}
(async()=>{ const b=await chromium.launch(); try{ await Promise.all([staff(b,'t',true),staff(b,'t',false,true),staff(b,'a',false),student(b)]); }finally{ await b.close(); } console.log(bad?bad+' فشل':'نجحت كلها'); process.exit(bad?1:0); })().catch(e=>{console.error(e);process.exit(1)});
