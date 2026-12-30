/* تشغيل: python3 -m http.server 8123 ثم node tests/experience/mail-switch.test.js — ببيانات وهمية بالكامل */
const {chromium}=require('playwright'),m=require('./mock');
const URL_=process.env.URL_||'http://localhost:8123/index.html', SHOT=process.env.SHOT;
let bad=0; const ok=(n,v,x)=>{ if(!v)bad++; console.log((v?'✓ ':'✗ ')+n+(v?'':'  ← '+JSON.stringify(x))); };
(async()=>{ const b=await chromium.launch(); try{
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:SHOT?2:1}); await m.install(c,'a');
  const S={cfg:{on:true,types:{otp:false,warn:true,reqNew:true},ccOn:{warn:true},cc:'x@example.com',quiet:[5],cap:40},read:true,save:true,log:[]};
  await c.route(/script\.google/,async rt=>{ const q=rt.request(),u=new URL(q.url()); let p=Object.fromEntries(u.searchParams);
    if(q.method()==='POST')p=JSON.parse(q.postData()); S.log.push(p.action); let d;
    if(p.action==='getMailCfg')d=S.read?{ok:true,cfg:S.cfg,labels:{}}:{ok:false};
    else if(p.action==='saveMailCfg'){ if(S.save)S.cfg=p.cfg||JSON.parse(p.data).cfg; d=S.save?{status:'ok',cfg:S.cfg}:{status:'error',msg:'مرفوض'}; }
    else return rt.fallback();
    const t=JSON.stringify(d); rt.fulfill({contentType:p.callback?'text/javascript':'application/json',headers:{'access-control-allow-origin':'*'},body:p.callback?`${p.callback}(${t})`:t}); });
  const p=await c.newPage(),errs=[]; p.on('pageerror',e=>errs.push(e.message)); let dlg=0,accept=false; p.on('dialog',d=>{dlg++;accept?d.accept():d.dismiss();});
  await p.goto(URL_); await p.waitForFunction(()=>window._curPg&&!document.getElementById('splash'),null,{timeout:9000});
  const sw=p.locator('.mail-sw:visible'), wait=t=>sw.filter({hasText:t}).waitFor({timeout:6000}), n=a=>S.log.filter(x=>x===a).length;
  await p.evaluate(()=>showAPage('settings',null)); await p.evaluate(()=>filterSettingsCat('mail',document.querySelector('#setCatTabs .rep-tab')));
  await wait('🟢 مفعّلة'); ok('الحالة تُقرأ من الخادم',true);
  await sw.locator('button').click(); await wait('🔕 متوقفة');
  ok('الإيقاف حُفظ، وبقية الإعدادات كما هي',S.cfg.on===false&&S.cfg.cc==='x@example.com'&&S.cfg.cap===40&&S.cfg.types.warn&&S.cfg.quiet[0]===5,S.cfg);
  if(SHOT){ await p.waitForTimeout(3500); await sw.scrollIntoViewIfNeeded(); await p.screenshot({path:SHOT}); }
  await p.evaluate(()=>showAPage('alerts',null)); await wait('🔕 متوقفة'); ok('ويظهر في صفحة الاشعارات',true);
  await p.evaluate(()=>{sendPerfNotices();sendAllWarningEmails();}); await p.waitForTimeout(200);
  ok('الإرسال اليدوي لا يخرج وهي متوقفة',!n('notifyPerformance')&&!n('sendAbsenceWarning')&&dlg===0,S.log);
  await sw.locator('button').click(); await wait('🟢 مفعّلة'); ok('التفعيل يعمل',S.cfg.on===true);
  S.save=false; await sw.locator('button').click(); await p.waitForTimeout(1500); await wait('🟢 مفعّلة'); ok('رفض الخادم لا يُعرض كنجاح',S.cfg.on===true); S.save=true;
  S.read=false; const k=n('saveMailCfg'); await sw.locator('button').click(); await p.waitForTimeout(1500); ok('لا كتابة إن تعذّرت القراءة',n('saveMailCfg')===k); S.read=true;
  S.cfg.types.otp=true; await sw.locator('button').click(); await p.waitForTimeout(1200); ok('تحذير رمز الدخول، والإلغاء لا يغيّر',dlg===1&&S.cfg.on===true,dlg);
  accept=true; await sw.locator('button').click(); await wait('🔕 متوقفة'); ok('والموافقة توقف',S.cfg.on===false);
  S.read=false; await p.evaluate(()=>{delete window._mailOn;paintMailSwitch();}); await wait('تعذّرت قراءة الحالة'); ok('الحالة المجهولة لا تُعرض مفعّلة',true);
  ok('بلا أخطاء',!errs.length,errs);
 }finally{ await b.close(); } console.log(bad?bad+' فشل':'نجحت كلها'); process.exit(bad?1:0); })().catch(e=>{console.error(e);process.exit(1)});
