/* node tests/learning/e2e.js [مجلد-الصور]  — يشغّل المنصة الحقيقية على خادم وهمي */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{make,USERS,SEED,TERM}=require('./gas'),A=require('assert/strict');
const ROOT=path.join(__dirname,'../..'),OUT=process.argv[2],g=make(),saved=[],lastCb={};
const CAT=[['الرمز','الاسم'],['101 حاسب','مبادئ الحاسب','1','3','4'],['205 كهر','دوائر كهربائية','1','3','4']];
const RUB=[['r'],['101 حاسب','واجبات','20','1'],['101 حاسب','نهائي','80','2']];
function platform(p){
  const u=USERS[p.token]||USERS[{'1001':'s1','1002':'s2','501':'t1','1':'a1'}[p.id]]; if(!u)return {ok:false,error:'invalid_token'};
  const tk=Object.keys(USERS).find(k=>USERS[k]===u), sheets={'سجل المقررات':JSON.parse(g.ctx.doGet({parameter:{token:tk}}).t).values,'قاعدة بيانات المقررات':CAT,'بنود الدرجات':RUB,'قاعدة بيانات مركزي':[['h'],...SEED.slice(1,5).map(r=>[r[1],r[2],r[3],'حاسب','','','','','','نشط'])]};
  if(p.action==='login')return {ok:true,token:tk,user:{id:u.id,name:u.name,grp:'10',spec:'حاسب'},boot:{sheets}};
  if(p.action==='boot')return {ok:true,sheets}; if(p.action==='getSheet')return {ok:true,values:sheets[p.range.split('!')[0]]||[]};
  if(p.action==='saveDetailGrades'){saved.push(p);return {status:'ok',updated:p.totals.length};} return {ok:true,status:'ok'};
}
const srv=http.createServer((q,r)=>{ const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':q.url.split('?')[0]); fs.readFile(f,(e,d)=>{ r.writeHead(e?404:200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'text/plain'}); r.end(d); }); });
(async()=>{
  await new Promise(z=>srv.listen(0,z)); const url='http://localhost:'+srv.address().port+'/', br=await chromium.launch(), errs=[];
  async function login(tab,id,o){ const c=await br.newContext({locale:'ar',...o}), p=await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(id+': '+e.message+' '+(lastCb[(e.message.match(/cb_\d+_\d+/)||[])[0]]||''))); p.on('console',m=>{ if(m.type()==='error'&&/render/.test(m.text()))errs.push(id+': '+m.text()); });
    await c.route(/^https?:\/\/(?!localhost)/,async rt=>{ const q=rt.request(); if(!q.url().includes('script.google.com'))return rt.abort();
      const u=new URL(q.url()), par=Object.fromEntries(u.searchParams), body=q.postData(), e={parameter:par,postData:body?{contents:body}:undefined}; const l=g.ctx.LMS_tryHandle_(e); let t;
      if(l)t=l.t; else { t=JSON.stringify(platform({...par,...(body?JSON.parse(body):{})})); if(par.callback)lastCb[par.callback]=(lastCb[par.callback]?lastCb[par.callback]+' + ':'')+(par.range||par.action), t=par.callback+'('+t+')'; }
      rt.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:par.callback?'text/javascript':'application/json',body:t}); });
    await p.goto(url); await p.waitForSelector('#splash',{state:'detached',timeout:20000}).catch(()=>{});
    await p.click(`.rtab:nth-child(${tab})`); await p.fill('#inpId',id); await p.fill('#inpPh','demo'); await p.click('#lbtn'); await p.waitForSelector('#appShell',{state:'visible',timeout:20000}); return p; }
  const nav=(p,pg)=>p.evaluate(x=>mobNav(x,null,user.role),pg), shot=async(p,n)=>{ if(OUT){ await p.waitForTimeout(700); await p.screenshot({path:path.join(OUT,n+'.png')}); } };
  const phone={viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}, desk={viewport:{width:1280,height:850},deviceScaleFactor:2};
  try{
  const t=await login(2,'501',desk); for(const pg of ['community','assigns','exams'])A.equal(await t.locator('#sn-'+pg).count(),1); const s=await login(1,'1001',phone);
  // المجتمع
  await nav(s,'community'); await s.fill('#lxPost','السلام عليكم <img src=x onerror=alert(1)> أحد عنده ملخص الوحدة الثانية؟ https://example.com/a?b=1'); await s.click('.lx-comp .btn-b'); await s.waitForSelector('.lx-post');
  A.equal(await s.locator('.lx-post .lx-text img').count(),0); A.equal(await s.getAttribute('.lx-post .lx-text a','href'),'https://example.com/a?b=1');
  await nav(t,'community'); await t.waitForSelector('.lx-post'); await t.click('.lx-acts button:first-child'); await t.click('.lx-acts button:last-child'); await t.fill('.lx-coms input','وعليكم السلام، أرفقته لكم في قروب المقرر.'); await t.click('.lx-coms .btn-b'); await t.waitForSelector('.lx-com'); await shot(t,'community-desktop');
  await t.click('.lx-tabs button:last-child'); await t.waitForSelector('.lx-grp'); await t.click('text=قروب جديد'); await t.fill('#lxGn','مشروع التخرج'); await t.click('.lx-modal [data-s]'); await t.waitForSelector('text=إضافة أعضاء'); await t.locator('input[name=lxsec]').first().check(); await t.click('.lx-modal [data-s]'); await t.waitForSelector('text=أُضيف 2 عضو');
  await s.click('.lx-tabs button:last-child'); await s.waitForSelector('text=مشروع التخرج'); await shot(s,'groups-phone');
  // الواجب
  await nav(t,'assigns'); await t.click('text=واجب جديد'); await t.locator('input[name=lxsec]').first().check(); await t.fill('#lxAt','تمارين الوحدة الأولى'); await t.fill('#lxAb','حل الأسئلة من 1 إلى 5 وارفع الحل ملف PDF.'); await t.click('.lx-modal [data-s=published]'); await t.waitForSelector('.lx-card:has-text("تمارين")');
  await nav(s,'home'); await s.evaluate(()=>lx.home()); await s.waitForSelector('.lx-due'); await shot(s,'home-phone'); await s.click('.lx-due'); await s.click('.lx-item'); await s.setInputFiles('.lx-modal input[type=file]',{name:'حل سالم.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 demo')}); await s.waitForSelector('.lx-modal .lx-file button'); await s.fill('#lxSb','مرفق حل التمارين كاملة.'); await shot(s,'submit-phone'); await s.click('.lx-modal [data-s]'); await s.waitForSelector('text=بانتظار التصحيح');
  await t.click('text=التسليمات والتصحيح'); await t.fill('[data-g]','8.5'); await t.fill('.lx-gr [data-n]','عمل ممتاز، راجع السؤال الرابع.'); await t.click('[data-ok]'); await t.waitForSelector('.lx-chip:has-text("8.5 / 10")'); await t.waitForSelector('text=صُحّح 1'); A.equal(g.ok('s1','lmsAssigns').items[0].title,'تمارين الوحدة الأولى'); await shot(t,'grading-desktop');
  await t.click('.lx-modal [data-t]'); await t.locator('.lx-modal').last().locator('[data-s]').click(); await t.waitForSelector('text=نُقلت درجات'); A.deepEqual(saved[0].details,[{key:'101 حاسب-1001',cat:'واجبات',grade:17}]); await t.locator('.modal-close').first().click();
  // الاختبار
  await nav(t,'exams'); await t.click('text=اختبار جديد'); await t.locator('input[name=lxsec]').first().check(); await t.fill('#lxXt','اختبار الوحدة الأولى'); await t.evaluate(()=>{const p=n=>String(n).padStart(2,'0'),f=d=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;document.getElementById('lxXo').value=f(new Date(Date.now()-6e5));}); await t.selectOption('#lxXs','now');
  await t.click('.lx-addq button:nth-child(1)'); await t.fill('.lx-q:nth-child(1) textarea','أي جزء يعالج البيانات في الحاسب؟'); for(const [i,x] of ['القرص الصلب','المعالج','الشاشة','الطابعة'].entries())await t.fill(`.lx-q:nth-child(1) .lx-opt:nth-of-type(${i+4}) .lp-in, .lx-q:nth-child(1) [aria-label="الخيار ${i+1}"]`,x); await t.check('.lx-q:nth-child(1) [aria-label="الخيار 2 صحيح"]');
  await t.click('.lx-addq button:nth-child(3)'); await t.click('.lx-q:nth-child(2) .lx-tgl:has-text("صح")'); await t.fill('.lx-q:nth-child(2) textarea','ذاكرة RAM تفقد محتواها عند انقطاع الكهرباء.'); await t.click('.lx-addq button:nth-child(5)'); await t.fill('.lx-q:nth-child(3) textarea','اشرح الفرق بين الذاكرة والتخزين.');
  await t.locator('.lx-q').first().scrollIntoViewIfNeeded(); await shot(t,'builder-desktop'); await t.click('.lx-modal [data-s=published]'); await t.waitForSelector('.lx-card:has-text("مفتوح الآن")');
  await nav(s,'exams'); await s.click('text=بدء الاختبار'); await s.click('.lx-modal [data-s]'); await s.waitForSelector('.lx-exam'); await s.click('.lx-exam label:has-text("المعالج")'); await s.click('.lx-tf label:has-text("صح")');
  await s.evaluate(()=>repaintCurrentPageQuiet()); A.equal(await s.locator('.lx-exam input:checked').count(),2); await s.evaluate(()=>document.querySelector('.lx-ebody').scrollTo(0,0)); await shot(s,'exam-phone');
  // انقطاع: تحديث الصفحة في منتصف الاختبار
  s.on('dialog',d=>d.accept()); await s.reload(); await s.waitForSelector('#appShell',{state:'visible',timeout:20000}); await nav(s,'exams'); await s.click('text=متابعة الاختبار'); await s.click('.lx-modal [data-s]'); await s.waitForSelector('.lx-exam'); A.equal(await s.locator('.lx-exam input:checked').count(),2);
  await s.fill('.lx-exam textarea','الذاكرة مؤقتة والتخزين دائم.'); await s.click('#lxFin'); await s.click('.lx-modal [data-y]'); await s.waitForSelector('text=سُلّم الاختبار');
  await t.evaluate(()=>lx.reload('exams')); await t.waitForSelector('text=1 بانتظار التصحيح'); await t.click('text=النتائج والتصحيح'); await shot(t,'results-desktop'); await t.click('td .btn:has-text("تصحيح")'); await t.locator('[data-q]').last().fill('1'); await t.click('.lx-modal [data-s]'); await t.waitForSelector('td:has-text("3 / 3")');
  // الإدارة
  const a=await login(3,'1',desk); for(const [pg,l] of [['community','المجتمع والقروبات'],['assigns','الواجبات'],['exams','الاختبارات']]){ const x=await a.textContent('#sn-'+pg); if(!x.includes(l))throw new Error('اسم القائمة: '+x); } for(const pg of ['community','assigns','exams']){ await nav(a,pg); await a.waitForSelector(`#lx-${pg} .lx-card`); } A.equal(await a.locator('#lx-exams :text("اختبار جديد"), #lx-exams :text("تعديل"), #lx-exams :text("حذف")').count(),0); await nav(a,'exams'); await shot(a,'admin-exams'); await a.click('#lx-exams .btn:has-text("النتائج")'); await a.click('td .btn:has-text("عرض")'); await a.waitForSelector('text=رجوع للنتائج'); A.equal(await a.locator('.lx-modal [data-q], .lx-modal [data-s]').count(),0); await shot(a,'admin-review'); await a.locator('.lx-modal .modal-close').click(); await nav(a,'community'); await a.waitForSelector('text=البلاغات');
  // الوضع النهاري + لا تمرير أفقي
  for(const pg of ['community','assigns','exams','home']){ await nav(s,pg); await s.waitForTimeout(200); A.ok(await s.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+pg); }
  await s.evaluate(()=>{document.querySelectorAll('.modal-overlay').forEach(x=>x.remove());document.body.classList.add('light-mode');}); await nav(s,'exams'); await s.waitForSelector('#lx-exams .lx-card'); await shot(s,'light-phone');
  // خادم غير محدّث: عبارة مفهومة وبلا زر إنشاء
  for(const [p,txt] of [[s,'غير متاحة حالياً'],[t,'غير متاحة حالياً'],[a,'Code.gs']]){ await p.evaluate(()=>{ document.querySelectorAll('.modal-overlay').forEach(x=>x.remove()); window.fetch=async()=>new Response('{"status":"error","msg":"unknown"}'); return lx.reload('exams'); }); await nav(p,'exams'); await p.waitForSelector('#lx-exams :text("'+txt+'")'); A.equal(await p.locator('#lx-exams :text("اختبار جديد")').count(),0); }
  A.deepEqual(errs,[]); console.log('E2E OK');
  }catch(e){ console.log('FAIL',e.message.slice(0,900),errs); process.exitCode=1; for(const [i,c] of br.contexts().entries())await c.pages()[0].screenshot({path:`/tmp/fail${i}.png`}); }
  await br.close(); srv.close();
})();
