/* python3 -m http.server 8123 ثم node tests/english/browser.test.js — الإنجليزية في المتصفح ببيانات وهمية */
const {chromium}=require('playwright'),m=require('../experience/mock'),A=require('assert/strict');
const URL_=process.env.URL_||'http://localhost:8123/index.html';
(async()=>{
  const b=await chromium.launch(), errs=[], sent=[];
  const open=async(role,lang)=>{ const c=await b.newContext({viewport:{width:1366,height:850}}); await m.install(c,role);
    await c.route(/translate\.googleapis|mymemory/,r=>{ const q=new URL(r.request().url()).searchParams.get('q'); sent.push(q); r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify([[['registration is open']]])}); });
    await c.addInitScript(l=>{ if(l&&!localStorage.bla_lang)localStorage.bla_lang=l; window.__said=[]; window.confirm=x=>{window.__said.push(x);return false;}; },lang);
    const p=await c.newPage(); p.on('pageerror',e=>{ if(!/^cb_/.test(e.message))errs.push(e.message); }); p.dict=0; p.on('request',r=>{ if(/14-english/.test(r.url()))p.dict++; });
    await p.goto(URL_); await p.waitForFunction(()=>window._curPg&&!document.getElementById('splash')); await p.waitForTimeout(700); return p; };
  /* العربية: القاموس لا يُحمَّل أصلاً */
  const ar=await open('s'); A.equal(ar.dict,0); const before=await ar.evaluate(()=>document.querySelector('.sidebar').innerText);
  await ar.evaluate(()=>translateTo('en')); A.equal(ar.dict,1); await ar.waitForTimeout(600);
  A.doesNotMatch(await ar.evaluate(()=>document.querySelector('.sidebar').innerText),/[ء-ي]/); A.equal(await ar.evaluate(()=>document.documentElement.dir),'ltr');
  await ar.evaluate(()=>translateTo('ar')); await ar.waitForTimeout(300);
  A.equal(await ar.evaluate(()=>document.querySelector('.sidebar').innerText),before,'العودة للعربية كاملة'); A.equal(await ar.evaluate(()=>document.documentElement.dir),'rtl');
  /* الخبر يُترجم آلياً، ولا يُرسل اسم ولا نص طلب ولا عبارة من الواجهة */
  A.ok(sent.length&&sent.every(t=>/الأندية/.test(t)),JSON.stringify(sent));
  const s=await open('s','en'); await s.evaluate(()=>showSPage('services',null)); await s.waitForTimeout(500);
  A.ok(sent.every(t=>/الأندية|الاختبارات/.test(t)),JSON.stringify(sent));
  A.match(await s.evaluate(()=>document.querySelector('#mcontent').innerText),/أحتاج تعريف للجهة الراعية/);
  /* قيم القوائم تبقى عربية لأنها تُحفظ في الشيت */
  A.deepEqual(await s.evaluate(()=>[...document.querySelectorAll('#mcontent option')].filter(o=>/[A-Za-z]{3}/.test(o.value)&&!/^[a-z_:-]+$/i.test(o.value)).map(o=>o.value)),[]);
  /* نص غيّره التطبيق بعد الترجمة، ورسالة تأكيد */
  A.deepEqual(await s.evaluate(async()=>{ const d=document.createElement('div'); d.textContent='جاري الحفظ...'; document.body.append(d); await 0; const a=d.textContent; d.firstChild.nodeValue='تم الحفظ'; await 0; const r=[a,d.textContent]; confirm('إلغاء هذا الطلب؟'); return [...r,window.__said.pop()]; }),['Saving...','Saved','Cancel this request?']);
  A.deepEqual(errs,[]); await b.close(); console.log('browser: سليم');
})().catch(e=>{ console.error(e); process.exit(1); });
