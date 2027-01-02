/* ============================================================================
 *  📑 فهرس أقسام الواجهة الرئيسية (Index.html) — نسخة 2026-11-17
 *  ──────────────────────────────────────────────────────────────────────────
 *   • حماية XSS ودوام التخزين المحلي (esc / imgSrc / LS)
 *   • الاتصال بالخادم والجسر الموحّد (callWrite / callServer / jsonpCall / nativeApiCall)
 *   • الدخول والتحقق بخطوتين وإصدار الواجهة (login / OTP / CLIENT_BUILD)
 *   • الإقلاع وحسابات الغياب والدرجات (boot / absTotalDays / cnk_ / gpa)
 *   • إدارة الجداول، الحضور، البنود، التحاضير، المقررات، والمستخدمين
 *   • الطلبات وسير العمل، الأخبار والمكتبة، الصيانة والإعدادات، والطباعة
 *   • المساعد الذكي، التوجيهات، والترجمة (08-init.js والقاموس 14-english.js)
 * ============================================================================ */
/* ═══════════ 🗄️ تخزين لا يرمي ═══════════
   داخل إطار HtmlService (وفي التصفّح الخاص، وحين تُحجب بيانات المواقع)
   مجرّدُ لمس window.localStorage يرمي SecurityError. وكان في الصفحة ٦٢
   استعمالاً مباشراً، سبعةَ عشرَ منها بلا try — فأول واحد يرمي عند الإقلاع
   يُسقط السكربت كلّه، فتفتح الصفحة ولا يشتغل شيء. هذا بديلٌ يسقط إلى
   ذاكرة الصفحة بدل أن يرمي: الجلسة تعمل، وما يضيع إلا بقاء التفضيلات
   بعد إغلاق التبويب. */
/* هل التخزين حقيقيٌّ يبقى بعد التحديث، أم ذاكرةُ صفحةٍ تزول؟ يحتاجه كل
   ما يَعِد المستخدمَ بالبقاء (رابط الخادم مثلاً) حتى لا يقول «حُفظ»
   ثم يضيع عند أول تحديث. */
var LS_REAL=false;
var LS=(function(){
  try{
    var t=window.localStorage;
    var k='__bla_probe__'; t.setItem(k,'1'); t.removeItem(k); LS_REAL=true;
    return t;
  }catch(e){
    var m={};
    return {
      getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null;},
      setItem:function(k,v){m[k]=String(v);},
      removeItem:function(k){delete m[k];},
      clear:function(){m={};},
      key:function(i){return Object.keys(m)[i]||null;},
      get length(){return Object.keys(m).length;}
    };
  }
})();
const SID=''; // لم يعد يُستخدم (القراءة تمر عبر الخادم)
const AKEY=''; // أُزيل مفتاح API نهائيًا
// جلسة الدخول (توكن موقّع من الخادم) — قد يُحجب التخزين في إطار Apps Script
let SESSION={token: (function(){try{return LS.getItem('bla_token')||'';}catch(e){return '';}})()};
/* ═══════════ 🔗 رابط الخادم ═══════════
   🚨 كان هنا سطرٌ واحد: const SCRIPT_URL=''.
      هذا قالبُ Apps Script، لا تستبدله إلا Apps Script نفسها حين تقدّم
      الصفحة عبر HtmlService.createTemplateFromFile('Index'). أما حين
      تُقدَّم نفس الصفحة من GitHub Pages فالنصّ يبقى كما هو حرفياً، فيصير
      رابط الخادم هو السلسلة «<?= APP_URL ?>» — وكل نداء يفشل بلا رسالة:
      الصفحة تفتح، وشاشة الدخول تظهر، ولا شيء يتصل. وهذا ما رأيته.
   الآن الملفّ الواحد يعمل على المضيفين معاً:
     • قدّمتها Apps Script  ⇒ القالب استُبدل برابط /exec الحقيقي.
     • قدّمتها GitHub Pages ⇒ نسقط على الرابط الثابت أدناه.
   ولو فتحتَها من Apps Script فقناة google.script.run تعمل أصلاً بلا رابط. */
/* ⚠️ رابط النشر الحالي. كل «New version» تحت نشرٍ قائم يُبقي الرابط كما
   هو؛ أما «New deployment» فيولّد رابطاً جديداً، وحينها يجب تحديث هذا
   السطر وإعادة رفع الصفحة، وإلا بقيت تخاطب النشر القديم. */
const SCRIPT_URL_FALLBACK='https://script.google.com/macros/s/AKfycbyGedkY3hXBsA38vOXU0_UKkpslNp5nldT1h3Bzza0tpDwKCt8y37ZUYaFMaldq2r7X/exec';
/* 🔐 الرابط المخصّص — متنفَّسٌ حين يموت الرابط الثابت (نشرٌ جديد) فتصير
   الصفحة بلا خادم ولا سبيل لإصلاحها إلا برفع الملف من جديد.
   يُقبل رابط Apps Script وحده بصيغته الدقيقة: الرمز يُرسل إلى هذا
   العنوان، فأي عنوانٍ آخر يعني تسليم كلمات المرور لجهةٍ مجهولة.
   ولا يُقرأ من الرابط ولا من أي مصدرٍ خارجي — يُكتب يدوياً فقط، حتى
   لا يُعاد توجيه أحدٍ برابطٍ مُرسَل إليه. */
const APPS_SCRIPT_RE=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
function customApiUrl(){
  try{
    const v=String(LS.getItem('bla_api_url')||'').trim();
    if(!APPS_SCRIPT_RE.test(v))return '';
    if(v===SCRIPT_URL_FALLBACK){ try{LS.removeItem('bla_api_url');}catch(_){} return ''; }
    return v;
  }catch(e){ return ''; }
}
/* ═══════ 🔧 إعداد رابط الخادم — مخفيٌّ عن المستخدمين ═══════
   كان الرابط زرّاً ظاهراً تحت «دخول المنصة»، ومعه سطرٌ برتقاليّ يعلن
   للجميع أن الجهاز يستعمل رابطاً مخصّصاً. وهذا إعدادٌ فنّيٌّ لا يخصّ
   المتدرب ولا المدرب، ووجودُه ظاهراً يجعل الشاشة تبدو غير مكتملة.
   الآن لا أثر له في الواجهة، ويُفتح بإحدى طريقتين متعمّدتين:
     • خمس نقراتٍ متتابعة على الشعار خلال ثلاث ثوانٍ (يعمل على الجوال)
     • Ctrl+Shift+K على الحاسب
   ولا يُقرأ الرابط من عنوان الصفحة إطلاقاً — الإدخال اليدوي وحده. */
let _apiTaps=0,_apiTapT=0;
function apiSecretTap(){
  const now=Date.now();
  if(now-_apiTapT>3000)_apiTaps=0;
  _apiTapT=now; _apiTaps++;
  if(_apiTaps>=5){ _apiTaps=0; apiUrlPanel(); }
}
function apiUrlPanel(){
  const cur=customApiUrl(), eff=cur||SCRIPT_URL_FALLBACK, custom=!!cur;
  const tail=u=>String(u||'').replace(/^.*\/s\//,'').replace(/\/exec$/,'');
  document.getElementById('apiModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='apiModal'; ov.style.zIndex='100000';
  ov.innerHTML=`<div class="modal" style="max-width:560px;width:100%">
    <div class="modal-title"><span>🔧 إعداد الاتصال بالخادم</span>
      <button class="modal-close" onclick="document.getElementById('apiModal').remove()">✕</button></div>
    <div class="alert ${custom?'aw':'ab'}" style="margin-bottom:12px"><span class="aicon">${custom?'⚠️':'ℹ️'}</span>
      ${custom?'هذا الجهاز يستعمل رابطاً مخصّصاً — وليس الرابط المنشور مع الصفحة.'
              :'هذا الجهاز يستعمل الرابط المنشور مع الصفحة.'}</div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:4px">الرابط الفعّال الآن</div>
    <div style="font-family:ui-monospace,monospace;direction:ltr;text-align:left;font-size:11.5px;
      background:rgba(127,127,127,.1);border:1px solid var(--border);border-radius:9px;padding:9px 11px;
      word-break:break-all;margin-bottom:6px">${esc(eff)}</div>
    <div id="apiPing" style="font-size:12px;color:var(--muted);min-height:20px;margin-bottom:12px"></div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:4px">رابط نشرٍ جديد (اتركه فارغاً للرجوع للمنشور)</div>
    <input id="apiIn" class="lp-in" dir="ltr" style="width:100%;font-family:ui-monospace,monospace;font-size:12px"
      placeholder="https://script.google.com/macros/s/.../exec" value="${escAttr(cur)}">
    <div id="apiErr" class="alert ad" style="display:none;margin-top:10px"></div>
    <div class="alert ab" style="margin-top:12px;font-size:12px;line-height:1.7"><span class="aicon">💡</span>
      لتحديث الخادم مستقبلاً <b>على نفس الرابط بدون تعديل الصفحة</b>: في Apps Script اختر <b>نشر ← إدارة عمليات النشر ← ✏️ ← إصدار جديد ← نشر</b> (وليس «نشر جديد»).</div>
    <div class="btn-row" style="margin-top:14px">
      <button class="btn btn-b" onclick="apiUrlSave()">💾 حفظ وتحديث</button>
      <button class="btn btn-out" onclick="apiUrlTest()">🩺 اختبار الاتصال</button>
      <button class="btn btn-out" onclick="apiUrlCopyLine()">📋 نسخ سطر الرابط للكود</button>
      ${custom?`<button class="btn btn-out" onclick="apiUrlClear()">↩︎ الرجوع للمنشور</button>`:''}
      <button class="btn btn-out" onclick="document.getElementById('apiModal').remove()">إغلاق</button></div>
  </div>`;
  document.body.appendChild(ov);
  setTimeout(()=>{try{document.getElementById('apiIn').focus();}catch(e){}},60);
}
function apiUrlErr(msg){
  const e=document.getElementById('apiErr'); if(!e)return;
  if(!msg){e.style.display='none';return;}
  e.style.display='block'; e.innerHTML='<span class="aicon">⚠️</span>'+esc(msg);
}
/* 🩺 يسأل الرابط المكتوب (أو الفعّال) هل يردّ، وبأي نسخة — قبل الحفظ */
async function apiUrlTest(){
  const typed=String((document.getElementById('apiIn')||{}).value||'').trim();
  const target=typed||customApiUrl()||SCRIPT_URL_FALLBACK;
  if(typed&&!APPS_SCRIPT_RE.test(typed)){
    apiUrlErr('رابط غير صالح — يجب أن يبدأ بـ https://script.google.com/macros/s/ وينتهي بـ /exec');
    return;
  }
  apiUrlErr('');
  const box=document.getElementById('apiPing');
  if(box)box.innerHTML='⏳ جاري الاتصال...';
  try{
    const r=await jsonpTo(target,{action:'ping'},12000);
    if(!r||!r.ok){ if(box)box.innerHTML='<span style="color:var(--acc-r)">❌ ردّ الخادم بشكلٍ غير متوقَّع</span>'; return; }
    const b=String(r.build||'');
    const same=b&&b===CLIENT_BUILD;
    if(box)box.innerHTML=`<span style="color:var(--acc-g)">✅ الخادم يردّ</span> · `+
      (b?`نسخته ${esc(b)} ${same?'<span style="color:var(--acc-g)">(مطابقة للصفحة)</span>'
        :`<span style="color:var(--acc-y)">(الصفحة ${esc(CLIENT_BUILD)} — انشر Code.gs)</span>`}`
        :'<span style="color:var(--acc-y)">بلا بصمة — نسخةٌ قديمة من Code.gs</span>');
  }catch(e){
    if(box)box.innerHTML='<span style="color:var(--acc-r)">❌ ما ردّ الخادم — تأكد من الرابط ومن أن النشر متاحٌ للجميع</span>';
  }
}
/* إعادة التحميل عبر دالةٍ واحدة: location.reload لا يُستبدل في المتصفح،
   فبلا هذه الوسيط لا يمكن اختبار «حفظٌ صالح ⇒ تحديث» إلا بتحديثٍ حقيقي
   يقطع الاختبار. ووجودُها يجعل النية صريحةً في مكانٍ واحد. */
function apiReload(){ try{ location.reload(); }catch(e){} }
function apiUrlSave(){
  const v=String((document.getElementById('apiIn')||{}).value||'').trim();
  const r=setCustomApiUrl(v);
  if(!r.ok){ apiUrlErr(r.msg); return false; }
  apiReload(); return true;
}
function apiUrlClear(){
  setCustomApiUrl('');
  apiReload(); return true;
}
function apiUrlCopyLine(){
  const typed=String((document.getElementById('apiIn')||{}).value||'').trim();
  const target=typed||customApiUrl()||SCRIPT_URL_FALLBACK;
  if(!APPS_SCRIPT_RE.test(target)){ apiUrlErr('رابط غير صالح — يجب أن يبدأ بـ https://script.google.com/macros/s/ وينتهي بـ /exec'); return; }
  const line="const SCRIPT_URL_FALLBACK='"+target+"';";
  copyText_(line,'✅ تم نسخ سطر SCRIPT_URL_FALLBACK — الصقه في Index.html')
    .then(ok=>{ if(!ok)prompt('انسخ السطر التالي وضعه في Index.html:', line); });
}
/* إشعار الرابط المخصّص لم يعد على شاشة الدخول: مكانه صفحة الصيانة
   حيث يراه الإداري وحده، فلا تُعلَن إعداداتُ الجهاز لكل من يدخل. */
function apiNoteRender(){
  try{ const n=document.getElementById('apiNote'); if(n)n.style.display='none'; }catch(e){}
}
function apiCustomBanner(){
  const c=customApiUrl();
  if(!c)return '';
  return `<div class="alert aw" style="margin-bottom:12px"><span class="aicon">⚠️</span>
    هذا الجهاز يستعمل رابط خادمٍ مخصّصاً (…${esc(String(c).slice(-16))}) وليس الرابط المنشور مع الصفحة.
    <button class="btn btn-out btn-sm" style="margin-inline-start:8px" onclick="apiUrlPanel()">🔧 تغييره</button></div>`;
}
function setCustomApiUrl(v){
  const u=String(v||'').trim();
  if(!u){ try{LS.removeItem('bla_api_url');}catch(e){} return {ok:true,cleared:true}; }
  if(!APPS_SCRIPT_RE.test(u))
    return {ok:false,msg:'رابط غير صالح — يجب أن يبدأ بـ https://script.google.com/macros/s/ وينتهي بـ /exec'};
  /* بلا تخزينٍ حقيقي لن يبقى الرابط بعد التحديث — نقولها بدل أن نَعِد زوراً */
  if(!LS_REAL)return {ok:false,msg:'المتصفح يمنع الحفظ المحلي — الرابط لن يبقى بعد تحديث الصفحة'};
  try{ LS.setItem('bla_api_url',u); }catch(e){ return {ok:false,msg:'المتصفح يمنع الحفظ المحلي'}; }
  if(customApiUrl()!==u)return {ok:false,msg:'تعذّر حفظ الرابط في هذا المتصفح'};
  return {ok:true};
}
const SCRIPT_URL=(function(){
  var t='';
  if(/^https?:\/\//i.test(t))return t;          // قدّمتها Apps Script نفسها
  var c=customApiUrl(); if(c)return c;          // رابطٌ ضبطه المستخدم يدوياً
  return SCRIPT_URL_FALLBACK;
})();
const AUTH_URL=SCRIPT_URL; // خادم واحد يخدم الأمان والكتابة (نفس /exec)
/* هل عندنا طريقٌ للخادم أصلاً؟ إمّا رابط صالح أو قناة google.script.run. */
function serverReachable(){
  try{
    if(/^https?:\/\//i.test(String(SCRIPT_URL)))return true;
    return typeof google!=='undefined'&&!!(google.script&&google.script.run);
  }catch(e){ return false; }
}
// ⏳ مدة الخمول قبل الخروج التلقائي (بالساعات) — قابلة للتعديل:
const IDLE_HOURS={s:24, t:168, a:168}; // متدرب: يومي · بقية الحسابات: أسبوع
// ⭐ فصل الغياب حسب الترم: يتم تلقائياً عبر عمود "الترم" في قاعدة الغياب (لا يحتاج ضبط).
// 🔐 التحقق بخطوتين (OTP): true = مُفعّل · false = مُعطّل مؤقتاً
/* 🔐 التحقق بخطوتين: للإداريين وحدهم، والخادم هو من يفرضه لا الواجهة.
   حساب الإداري يفتح كل شيء، والمتدرب كثيرٌ منهم بلا بريد مسجَّل
   فتعميمُه يقفل الباب على أصحابه. ومن لا بريد له من الإداريين يدخل
   وينبَّه — لا يُقفَل أحدٌ خارج منصّته. */
const OTP_ROLES=[];
function otpRequired(r){ return false; }
const OTP_ENABLED=false;  // تم تعطيل التحقق بخطوتين بطلب الإدارة — الدخول مباشر
const ADMIN=[]; // التحقق صار في الخادم


let role='s', user=null, currentUser=null, courses=[], students=[], allCourses=[], files={}, catalog=[], requests=[], trainersDB=[], adminsDB=[], graduates=[];
let ROLE_ALT='';   // 🔄 'a' أو 't' أو '' — الدور الآخر لصاحب حسابين، يصل مع الإقلاع
let news=[]; // 📰 الأخبار والإعلانات
let attachments=[]; // 📎 مرفقات المقررات (محمّلة من التبويب لا من ذاكرة المتصفح)
// جدول التوليد: {grp:{ 'يوم|حصة': {course,trainer,code} }}
let schedule={}, schedConfig={periodsPerDay:5, periodHours:2, startHour:8, daysCount:5, breakStart:12, breakHours:1};
let rubrics={}, gradeDetails=[]; // بنود الدرجات لكل مادة + الدرجات التفصيلية
const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس'];
// ===== تحضير الدروس الإلكتروني =====
let lessonPreps=[];
const LP_METHODS=['محاضرة','مناقشة','استنباطية','عصف ذهني','تعليم تعاوني','اكتشاف','لعب أدوار'];
const LP_SOURCES=['internet','الكتاب المدرسي','المكتبة','سبورة تقليدية','سبورة ذكية'];
const LP_MEDIA=['موقع الكتروني','عمل لوحات','عمل أبحاث','قراءة مراجع','زيارة ميدانية','لقاءات ومؤتمرات','بريد الكتروني'];
const LP_ACTS=['شفوية','تحريرية','متابعة أداء','اختبار','أخرى'];
async function loadLessonPreps(){
  const rows=await fetchSheet('تحضير الدروس!A:AC').catch(()=>[]);
  lessonPreps=[];
  for(let i=1;i<rows.length;i++){
    const r=rows[i]; if(!n0(r[0]))continue;
    lessonPreps.push({id:n0(r[0]),tid:n0(r[1]),tname:n0(r[2]),material:n0(r[3]),branch:n0(r[4]),grade:n0(r[5]),date:n0(r[6]),period:n0(r[7]),topic:n0(r[8]),outcomes:n0(r[9]),intro:n0(r[10]),present:n0(r[11]),eval:n0(r[12]),homework:n0(r[13]),methods:n0(r[14]),sources:n0(r[15]),media:n0(r[16]),activities:n0(r[17]),sentAt:n0(r[18]),term:n0(r[19]),
      prepStatus:n0(r[20])||'مرسل للإدارة',submittedAt:n0(r[21]),prepSlaDue:n0(r[22]),reviewer:n0(r[23]),reviewNote:n0(r[24]),reviewedAt:n0(r[25]),execution:n0(r[26]),prepEscalatedAt:n0(r[27]),weekStart:n0(r[28])});
  }
  lessonPreps.sort((a,b)=>String(b.sentAt||'').localeCompare(String(a.sentAt||'')));
}
// ===== 📰 تحميل الأخبار والإعلانات =====
// الخادم يرجّع للمتدرب/المدرب الأخبار الموجّهة له فقط؛ الإداري يستلم الكل لإدارتها
async function loadNews(){
  const rows=await fetchSheet('الأخبار!A:L').catch(()=>[]);
  news=[];
  for(let i=1;i<rows.length;i++){
    const r=rows[i]; if(!n0(r[0]))continue;
    news.push({id:n0(r[0]),title:n0(r[1]),body:n0(r[2]),imageUrl:n0(r[3]),
      audience:n0(r[4])||'الكل',grp:n0(r[5]),pinned:n0(r[6])==='نعم',
      startDate:n0(r[7]),endDate:n0(r[8]),author:n0(r[9]),createdAt:n0(r[10]),
      attachments:parseAttach(n0(r[11]))});
  }
  // المثبّت أولاً ثم الأحدث (حسب تاريخ الإنشاء)
  news.sort((a,b)=>(b.pinned-a.pinned)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
}
// المرفقات مخزّنة كـ name::url::type مفصولة بـ | — نحوّلها لمصفوفة
function parseAttach(s){
  return String(s||'').split('|').map(x=>x.trim()).filter(Boolean).map(x=>{
    const p=x.split('::'); return {name:p[0]||'ملف',url:p[1]||'',type:p[2]||'link'};
  }).filter(a=>a.url);
}
function serializeAttach(arr){
  return (arr||[]).filter(a=>a&&a.url).map(a=>`${String(a.name||'ملف').replace(/[|:]/g,' ')}::${a.url}::${a.type||'link'}`).join('|');
}
// رفع ملف واحد للخادم → يرجّع {url, img, name}
async function uploadOne(file){
  const b64=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej();r.readAsDataURL(file);}).catch(()=>'');
  if(!b64)throw new Error('read');
  const up=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'uploadFile',fileData:b64,fileName:file.name,mime:file.type||'application/octet-stream'}),2);
  if(!up||up.status!=='ok'||!up.url)throw new Error(up&&up.msg||'upload');
  return up;
}
// هل الخبر ضمن نافذة العرض الآن؟ (للعرض عند الإداري الذي يستلم كل الأخبار)
function newsIsLive(nw){
  const today=todayISO();
  if(nw.startDate && nw.startDate>today) return false;
  if(nw.endDate && nw.endDate<today) return false;
  return true;
}
// ===== 📰 عرض الأخبار (متدرب/مدرب) =====
function newsMeta(nw){
  const bits=[];
  if(nw.author)bits.push('✍️ '+esc(nw.author));
  if(nw.createdAt)bits.push('🕔 '+esc(nw.createdAt));
  return bits.join(' · ');
}
function newsCardHTML(nw,isAdmin){
  // ⚠️ كان object-fit:cover يقصّ الصورة (جدول التقويم مثلاً يضيع نصفه).
  //    الآن تُعرض كاملة، وبالضغط عليها تُفتح بالحجم الأصلي.
  const img=nw.imageUrl?`<div class="news-img-wrap" onclick="openImgViewer('${jsq(nw.imageUrl)}','${jsq(nw.title)}')" title="اضغط لعرض الصورة كاملة">
      <img src="${escUrl(nw.imageUrl)}" alt="${escAttr(nw.title)}" loading="lazy" onerror="this.closest('.news-img-wrap').style.display='none'">
      <span class="news-img-zoom">🔍 عرض كامل</span>
    </div>`:'';
  const pin=nw.pinned?`<span class="bpill bp-y" style="font-size:11px">📌 مثبّت</span>`:'';
  let admBadges='',admBtns='';
  if(isAdmin){
    const audLbl={'الكل':'👁️ الكل','متدرب':'🎓 المتدربون','مدرب':'👨‍🏫 المدربون','إداري':'🛡️ الإداريون'}[nw.audience]||('👁️ '+esc(nw.audience));
    const secLbl=nw.grp?` · شعبة ${esc(nw.grp)}`:'';
    const today=todayISO();
    let st='🟢 معروض الآن',stc='var(--acc-g)';
    if(nw.startDate&&nw.startDate>today){st='🕒 مجدول ('+esc(nw.startDate)+')';stc='#f4a261';}
    else if(nw.endDate&&nw.endDate<today){st='⚪ منتهٍ';stc='#95a5a6';}
    admBadges=`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
      <span class="bpill" style="font-size:11px;background:rgba(106,184,247,.12);color:var(--acc-b);border:1px solid rgba(106,184,247,.3)">${audLbl}${secLbl}</span>
      <span class="bpill" style="font-size:11px;color:${cssColor(stc)};border:1px solid ${cssColorFade(stc,34)}">${st}</span>
    </div>`;
    admBtns=`<div style="display:flex;gap:8px;margin-top:12px">
      <button class="btn btn-out btn-sm" onclick="openNewsForm('${jsq(nw.id)}')">✏️ تعديل</button>
      <button class="btn btn-sm" style="background:#cf1f2f;color:#fff" onclick="deleteNewsItem('${jsq(nw.id)}')">🗑️ حذف</button>
    </div>`;
  }
  return `<div class="card anim-up" style="padding:16px;margin-bottom:14px;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:14px">
    ${img}
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <div style="font-size:17px;font-weight:800;color:var(--text)">${esc(nw.title)||'(بدون عنوان)'}</div>
      ${pin}
    </div>
    <div style="font-size:14px;line-height:1.9;color:var(--text);white-space:pre-wrap">${esc(nw.body)}</div>
    ${(nw.attachments&&nw.attachments.length)?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${nw.attachments.map(a=>`<a href="${escUrl(a.url)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;background:color-mix(in srgb,var(--brand-1) 12%,transparent);border:1px solid color-mix(in srgb,var(--brand-1) 30%,transparent);color:var(--acc-b);border-radius:10px;padding:7px 12px;font-size:12px;font-weight:700;text-decoration:none">${a.type==='file'?'📎':'🔗'} ${esc(a.name)}</a>`).join('')}</div>`:''}
    <div style="font-size:11px;color:var(--muted);margin-top:10px">${newsMeta(nw)}</div>
    ${admBadges}${admBtns}
  </div>`;
}
// عارض صورة بملء الشاشة (للأخبار والمرفقات)
function openImgViewer(url,title){
  if(!url)return;
  document.getElementById('imgViewer')?.remove();
  const v=document.createElement('div'); v.className='img-viewer'; v.id='imgViewer';
  v.innerHTML=`${title?`<div class="iv-title">${esc(title)}</div>`:''}
    <img src="${escUrl(url)}" alt="${escAttr(title||'')}">
    <div class="iv-bar">
      <a class="btn btn-out btn-sm" href="${escUrl(url)}" target="_blank" rel="noopener">↗️ فتح في تبويب</a>
      <button class="btn btn-b btn-sm" onclick="document.getElementById('imgViewer').remove()">✕ إغلاق</button>
    </div>`;
  v.addEventListener('click',e=>{ if(e.target===v)v.remove(); });
  document.body.appendChild(v);
  const esc2=(e)=>{ if(e.key==='Escape'){ v.remove(); document.removeEventListener('keydown',esc2); } };
  document.addEventListener('keydown',esc2);
}
window.openImgViewer=openImgViewer;
function newsFeedHTML(){
  const list=(news||[]);
  const cards=list.length?list.map(nw=>newsCardHTML(nw,false)).join(''):'<div class="empty"><div class="empty-icon">📭</div>لا توجد أخبار أو إعلانات حالياً</div>';
  return `<div class="banner anim-up"><div><div class="btitle">📰 الأخبار والإعلانات</div><div class="bsub">آخر مستجدات الأكاديمية</div></div></div>${cards}`;
}
// شريط الأخبار المثبّتة في الرئيسية (متدرب/مدرب)
function pinnedNewsBanner(){
  const p=(news||[]).filter(nw=>nw.pinned);
  if(!p.length)return '';
  return p.slice(0,2).map(nw=>`<div class="alert" style="background:linear-gradient(135deg,rgba(201,162,39,.14),rgba(201,162,39,.06));border:1px solid rgba(201,162,39,.35);cursor:pointer" onclick="(role==='t'?showTPage:showSPage)('news',null)">
    <span class="aicon">📌</span><b>${esc(nw.title)}</b>${nw.body?' — '+esc(String(nw.body).slice(0,90))+(String(nw.body).length>90?'…':''):''}</div>`).join('');
}
// ===== 📰 إدارة الأخبار (إداري) =====
function adminNewsPage(){
  const list=(news||[]);
  const cards=list.length?list.map(nw=>newsCardHTML(nw,true)).join(''):'<div class="empty"><div class="empty-icon">📭</div>لم يُنشر أي خبر بعد — ابدأ بإضافة خبر جديد</div>';
  return `<div class="banner anim-up" style="display:flex;align-items:center">
      <div><div class="btitle">📰 إدارة الأخبار والإعلانات</div><div class="bsub">وجّه الأخبار حسب الفئة والشعبة، مع التثبيت والجدولة</div></div>
      <button class="btn btn-b" style="margin-inline-start:auto" onclick="openNewsForm('')">＋ خبر جديد</button>
    </div>${cards}`;
}
// نموذج إضافة/تعديل خبر
function openNewsForm(id){
  const nw=(id?(news||[]).find(x=>x.id===id):null)||{id:'',title:'',body:'',imageUrl:'',audience:'الكل',grp:'',pinned:false,startDate:'',endDate:'',attachments:[]};
  window._nwAttach=(nw.attachments||[]).slice(); // المرفقات الحالية
  window._nwImgFile=null;                          // صورة مرفوعة جديدة (إن وُجدت)
  document.getElementById('newsFormModal')?.remove();
  const overlay=document.createElement('div');
  overlay.className='modal-overlay'; overlay.id='newsFormModal';
  const audOpt=(v,l)=>`<option value="${v}" ${nw.audience===v?'selected':''}>${l}</option>`;
  overlay.innerHTML=`<div class="modal-box" style="max-width:560px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:18px;padding:20px;max-height:88vh;overflow-y:auto">
    <div class="modal-title" style="display:flex;align-items:center;margin-bottom:14px">${id?'✏️ تعديل خبر':'＋ خبر جديد'}
      <button class="modal-close" style="margin-inline-start:auto;background:none;border:none;color:var(--muted);font-size:20px;cursor:pointer" onclick="this.closest('.modal-overlay').remove()">✕</button>
    </div>
    <input type="hidden" id="nwId" value="${escAttr(nw.id)}">
    <div class="mform-group"><label>العنوان *</label><input id="nwTitle" class="grade-input" style="width:100%" value="${escAttr(nw.title)}" placeholder="عنوان الخبر"></div>
    <div class="mform-group"><label>النص *</label><textarea id="nwBody" class="grade-input" style="width:100%;min-height:120px;resize:vertical" placeholder="تفاصيل الخبر أو الإعلان">${esc(nw.body)}</textarea></div>
    <div class="mform-group"><label>صورة الخبر (اختياري)</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input id="nwImg" class="grade-input" style="flex:1;min-width:200px" value="${escAttr(nw.imageUrl)}" placeholder="ألصق رابط صورة، أو ارفع ملفاً ←">
        <input type="file" id="nwImgFile" accept="image/*" style="display:none" onchange="nwPickImg(this)">
        <button type="button" class="btn btn-out btn-sm" onclick="document.getElementById('nwImgFile').click()">📤 رفع صورة</button>
      </div>
      <div id="nwImgName" style="font-size:11px;color:var(--acc-g);margin-top:4px"></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <div class="mform-group" style="flex:1;min-width:180px"><label>الفئة المستهدفة</label>
        <select id="nwAud" class="grade-input" style="width:100%" onchange="document.getElementById('nwGrpWrap').style.display=(this.value==='متدرب')?'block':'none'">
          ${audOpt('الكل','👁️ الكل')}${audOpt('متدرب','🎓 المتدربون')}${audOpt('مدرب','👨‍🏫 المدربون')}${audOpt('إداري','🛡️ الإداريون')}
        </select>
      </div>
      <div class="mform-group" style="flex:1;min-width:180px${nw.audience==='متدرب'?'':';display:none'}" id="nwGrpWrap"><label>الشعبة (للمتدربين)</label><input id="nwGrp" class="grade-input" style="width:100%" value="${escAttr(nw.grp)}" placeholder="فارغ = كل الشعب"></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <div class="mform-group" style="flex:1;min-width:150px"><label>تاريخ البدء (اختياري)</label><input type="date" id="nwStart" class="grade-input" style="width:100%" value="${escAttr(nw.startDate)}"></div>
      <div class="mform-group" style="flex:1;min-width:150px"><label>تاريخ الانتهاء (اختياري)</label><input type="date" id="nwEnd" class="grade-input" style="width:100%" value="${escAttr(nw.endDate)}"></div>
    </div>
    <div class="mform-group"><label>مرفقات وروابط (اختياري)</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <input type="file" id="nwAttFile" style="display:none" onchange="nwAddFile(this)">
        <button type="button" class="btn btn-out btn-sm" onclick="document.getElementById('nwAttFile').click()">📎 إضافة ملف</button>
        <button type="button" class="btn btn-out btn-sm" onclick="nwAddLink()">🔗 إضافة رابط</button>
      </div>
      <div id="nwAttList"></div>
    </div>
    <div class="mform-group"><label style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="nwPin" ${nw.pinned?'checked':''}> 📌 تثبيت الخبر أعلى الصفحة</label></div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn btn-b" onclick="saveNewsForm()">${id?'حفظ التعديلات':'نشر الخبر'}</button>
      <button class="btn btn-out" onclick="this.closest('.modal-overlay').remove()">إلغاء</button>
    </div>
    <div style="font-size:11px;color:var(--muted);margin-top:10px">الحد الأقصى لحجم الملف 5 ميجا. الصورة/الملفات تُرفع تلقائياً إلى Drive عند اختيارها.</div>
  </div>`;
  document.body.appendChild(overlay);
  nwRenderAttach();
}
// عرض قائمة المرفقات المضافة داخل النموذج
function nwRenderAttach(){
  const host=document.getElementById('nwAttList'); if(!host)return;
  const arr=window._nwAttach||[];
  host.innerHTML=arr.length?arr.map((a,i)=>`<div style="display:flex;align-items:center;gap:8px;background:color-mix(in srgb,var(--brand-1) 8%,transparent);border:1px solid var(--border);border-radius:8px;padding:7px 10px;margin-bottom:6px">
    <span>${a.type==='file'?'📎':'🔗'}</span>
    <span style="flex:1;min-width:0;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.name)}</span>
    <button type="button" onclick="nwRemoveAttach(${i})" style="background:none;border:none;color:var(--acc-r);cursor:pointer;font-weight:800">✕</button>
  </div>`).join(''):'<div style="font-size:11px;color:var(--muted)">لا توجد مرفقات — أضف ملفاً أو رابطاً.</div>';
}
function nwRemoveAttach(i){ (window._nwAttach||[]).splice(i,1); nwRenderAttach(); }
// اختيار صورة الخبر (تُرفع عند الحفظ)
function nwPickImg(inp){
  const f=inp.files&&inp.files[0]; const lbl=document.getElementById('nwImgName');
  if(!f){window._nwImgFile=null;if(lbl)lbl.textContent='';return;}
  if(f.size>5*1024*1024){showToast('حجم الصورة كبير (الحد 5 ميجا)','w');inp.value='';return;}
  window._nwImgFile=f; if(lbl)lbl.textContent='📷 '+f.name+' — ستُرفع عند الحفظ';
}
// إضافة ملف مرفق (يُرفع فوراً)
async function nwAddFile(inp){
  const f=inp.files&&inp.files[0]; if(!f)return;
  if(f.size>5*1024*1024){showToast('حجم الملف كبير (الحد 5 ميجا)','w');inp.value='';return;}
  showToast('جاري رفع الملف...','i');
  try{
    const up=await uploadOne(f);
    (window._nwAttach=window._nwAttach||[]).push({name:f.name,url:up.url,type:'file'});
    nwRenderAttach(); showToast('✅ تم رفع الملف','s');
  }catch(e){ showToast('تعذّر رفع الملف — تأكد من نشر الخادم','e'); }
  inp.value='';
}
// إضافة رابط خارجي
function nwAddLink(){
  const url=prompt('ألصق الرابط (https://...):'); if(!url)return;
  const u=String(url).trim(); if(!/^https?:\/\//i.test(u)){showToast('الرابط غير صالح','w');return;}
  const name=(prompt('اسم يظهر للرابط (اختياري):')||u).trim();
  (window._nwAttach=window._nwAttach||[]).push({name:name||u,url:u,type:'link'});
  nwRenderAttach();
}

// ================= 🤖 المساعد الذكي (يجاوب من بيانات المنصة) =================
function assistNorm(s){return String(s||'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();}
// 🎓 تركيب وجه الشخصية في زر المساعد ورأس المحادثة (نسخة من شخصية شاشة الدخول)
/* إخفاء الفقاعة أثناء النزول حتى لا تحجب المحتوى، وإظهارها عند الصعود أو التوقف */
function initAssistAutoHide(){
  const w=document.getElementById('assistWidget'); if(!w||w._ah)return; w._ah=1;
  let last=0,idle=null;
  const onScroll=(e)=>{
    const p=document.getElementById('assistPanel');
    if(p&&p.classList.contains('open')){ w.classList.remove('tucked'); return; }
    // المحتوى قد ينزلق داخل حاوية لا في النافذة — نقرأ الموضع من مصدر الحدث،
    // ونتجاهل الأحداث القادمة من عناصر لا تنزلق فعلاً (وإلا ألغت إخفاءها بقيمة صفر)
    const t=e&&e.target;
    const real=t&&t!==document&&t!==window&&typeof t.scrollTop==='number'
               &&t.scrollHeight>t.clientHeight+4;
    if(t&&t!==document&&t!==window&&typeof t.scrollTop==='number'&&!real)return;
    const y=Math.max(0, real ? t.scrollTop
      : (window.scrollY||document.documentElement.scrollTop||document.body.scrollTop||0));
    if(y>140&&y>last+6) w.classList.add('tucked');
    else if(y<last-6||y<80) w.classList.remove('tucked');
    last=y;
    clearTimeout(idle);
    idle=setTimeout(()=>w.classList.remove('tucked'),900);   // ترجع بعد ما يتوقف
  };
  window.addEventListener('scroll',onScroll,{passive:true});
  document.addEventListener('scroll',onScroll,{passive:true,capture:true});
}
/* النوافذ تُنشأ من عشرات الأماكن بطرق مختلفة — نراقب الجسم بدل تعديل كل نداء */
function initModalWatch(){
  if(window._mw)return; window._mw=1;
  const sync=()=>{
    const open=!!document.querySelector('.modal-overlay');
    document.body.classList.toggle('has-modal',open);
  };
  new MutationObserver(sync).observe(document.body,{childList:true,subtree:false});
  // بعض النوافذ تُضاف داخل حاويات أعمق
  new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true});
  sync();
}
function assistMountFaces(){
  if(typeof mascotClone!=='function')return;
  [['fabFace',''],['assistAva','']].forEach(function(pair){
    const h=document.getElementById(pair[0]);
    if(!h||h.querySelector('.mascot'))return;
    const c=mascotClone(pair[1]); if(c)h.appendChild(c);
  });
}
function assistFace(){ return document.getElementById('assistAva'); }
function toggleAssist(force){
  const p=document.getElementById('assistPanel'); if(!p)return;
  const isOpen=p.classList.contains('open');
  const open=(force===undefined)?!isOpen:!!force;
  p.classList.toggle('open',open);
  const fab=document.getElementById('assistFab');
  if(fab){ fab.classList.remove('pulse'); fab.classList.toggle('open',open); }
  const dot=document.getElementById('fabDot'); if(dot&&open)dot.hidden=true;
  if(open){
    assistMountFaces();
    const aiBtn=document.getElementById('assistAiBtn'); if(aiBtn)aiBtn.hidden=!AI_ON;
    const body=document.getElementById('assistBody');
    if(body && !body.dataset.init){ body.dataset.init='1'; assistAddMsg(assistWelcome(),'bot'); assistRenderChips(); }
    if(typeof miniReact==='function')setTimeout(()=>miniReact(assistFace(),'happy',1400),120);
    setTimeout(()=>{const i=document.getElementById('assistInput');if(i)i.focus();},60);
  }
}
// إغلاق بمفتاح Esc
document.addEventListener('keydown',function(e){ if(e.key==='Escape'){const p=document.getElementById('assistPanel'); if(p&&p.classList.contains('open'))toggleAssist(false);} });
/* ---------- أدوات مشتركة للمساعد ---------- */
// 🔗 زر ينقلك مباشرة للصفحة المقصودة
function assistGo(pg){
  try{
    toggleAssist(false);
    const it=document.getElementById('sn-'+pg)||null;
    const fn=(role==='s')?showSPage:(role==='t')?showTPage:showAPage;
    fn(pg,it);
    const mc=document.getElementById('mcontent'); if(mc&&mc.scrollIntoView)mc.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){ if(typeof showToast==='function')showToast('تعذّر فتح الصفحة','w'); }
}
function assistAct(label,pg){ return `<button class="assist-chip" type="button" onclick="assistGo('${jsq(pg)}')">${esc(label)}</button>`; }
function assistActs(){ const a=[].slice.call(arguments).filter(Boolean); return a.length?'<div class="assist-acts">'+a.join('')+'</div>':''; }
function assistPct(v){ const n=parseFloat(v); return isFinite(n)?Math.round(n*10)/10:0; }
function assistBar(p){
  const v=Math.max(0,Math.min(100,assistPct(p)));
  const c=v>=75?'#2ed573':v>=60?'#ffa502':'var(--acc-r)';
  return `<span class="assist-bar"><i style="width:${v}%;background:${c}"></i></span>`;
}
// قائمة مرتّبة مختصرة
function assistList(arr,n){ const a=arr.slice(0,n||8); return a.join('<br>')+(arr.length>a.length?`<br><span style="color:var(--muted);font-size:11px">… و${arr.length-a.length} غيرهم</span>`:''); }
function assistHint(t){ return `<br><span style="color:var(--muted);font-size:11px">${t}</span>`; }
function assistDays(){ return ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][new Date().getDay()]; }
function assistTomorrow(){ return ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][(new Date().getDay()+1)%7]; }

function assistWelcome(){
  const nm=((user&&user.name)||'').split(' ')[0]||'';
  return 'أهلاً '+esc(nm)+'! 👋 أنا <b>مساعد بحرة</b> — مساعدك الشخصي داخل المنصة.'+assistBriefing()+
         assistHint('اسألني بلغتك العادية، أو اختر زراً تحت.');
}
/* 📌 ملخّص استباقي: أهم شي يخصّك الآن */
function assistBriefing(){
  try{
    const L=[];
    if(role==='s'){
      const cur=(courses||[]).filter(c=>isActive(c.status));
      const td=(typeof todayLessons==='function')?(todayLessons()||[]):[];
      if(td.length)L.push('📅 عندك <b>'+td.length+'</b> حصة اليوم ('+assistDays()+')');
      const risky=cur.filter(c=>(parseFloat(c.abs)||0)>=20);
      if(risky.length)L.push('⚠️ <b>'+risky.length+'</b> مادة غيابك فيها يحتاج متابعة');
      let weak=0; cur.forEach(c=>{ weak+=weakItemsOf(c).length; });
      if(weak)L.push('📝 <b>'+weak+'</b> بند يحتاج تحسين');
      const mine=(requests||[]).filter(r=>String(r.sid)===String(user.id)&&!reqIsClosed_(reqFinal(r)));
      if(mine.length)L.push('📋 <b>'+mine.length+'</b> طلب قيد المتابعة');
    }else if(role==='t'){
      const cur=(students||[]).filter(s=>isActive(s.status));
      const risky=cur.filter(s=>(parseFloat(s.abs)||0)>=20);
      if(risky.length)L.push('⚠️ <b>'+risky.length+'</b> متدرب يحتاج متابعة غياب');
      const miss=assistMissingGrading(); if(miss.total)L.push('📝 ناقص رصد في <b>'+miss.courses.length+'</b> مادة');
      const rq=(requests||[]).filter(r=>!reqIsClosed_(reqFinal(r))&&assistMineCourse(r));
      if(rq.length)L.push('📋 <b>'+rq.length+'</b> طلب مرتبط بموادك');
    }else{
      const ac=(allCourses||[]).filter(c=>isActive(c.status));
      const dep=ac.filter(c=>(parseFloat(c.abs)||0)>=25).length;
      if(dep)L.push('⚠️ <b>'+dep+'</b> حالة غياب مرتفع — والدرجات محسوبة');
      const rq=(requests||[]).filter(r=>!reqIsClosed_(reqFinal(r))).length;
      if(rq)L.push('📋 <b>'+rq+'</b> طلب قيد المتابعة');
      const orph=assistOrphans(); if(orph.length)L.push('👤 <b>'+orph.length+'</b> متدرب له سجلات بلا حساب');
    }
    if(!L.length)return '';
    return '<div class="assist-brief">'+L.join('<br>')+'</div>';
  }catch(e){ return ''; }
}
function assistChipsList(){
  if(role==='s')return ['ملخصي','وش ناقصني؟','حصص اليوم','غيابي','مقرراتي','الأخبار','شهادتي'];
  if(role==='t')return ['ملخصي','ناقص رصد','تنبيهات الغياب','أضعف الطلاب','موادي','الطلبات'];
  return ['ملخص اليوم','الطلبات المعلقة','تنبيهات الغياب','ناقص رصد','أضعف المقررات','بحث عن متدرب'];
}
function assistRenderChips(){
  const h=document.getElementById('assistChips'); if(!h)return;
  h.innerHTML=assistChipsList().map(c=>`<button class="assist-chip" type="button" onclick='assistAsk(${JSON.stringify(c)})'>${esc(c)}</button>`).join('');
}
function assistAddMsg(html,who){
  const body=document.getElementById('assistBody'); if(!body)return;
  const d=document.createElement('div'); d.className='assist-msg '+(who==='user'?'assist-user':'assist-bot'); d.innerHTML=html;
  body.appendChild(d); body.scrollTop=body.scrollHeight;
}
function assistSend(forceAI){
  const i=document.getElementById('assistInput'); if(!i)return;
  const t=i.value.trim(); if(!t)return; i.value='';
  assistAsk(t,forceAI===true);
}

/* ---------- مساعدات بيانات مشتركة ---------- */
// مواد ناقصة الرصد (للمدرب/الإداري)
function assistMissingGrading(){
  const src=(role==='t')?(students||[]):(allCourses||[]);
  const map={};
  src.filter(r=>isActive(r.status)).forEach(r=>{
    const st=rubricStanding(r);
    if(!st.hasRubric||st.complete)return;
    const k=r.course||'—';
    map[k]=map[k]||{course:k,n:0,missing:0};
    map[k].n++; map[k].missing+=(st.total-st.graded);
  });
  const courses=Object.keys(map).map(k=>map[k]).sort((a,b)=>b.missing-a.missing);
  return {courses,total:courses.reduce((a,c)=>a+c.missing,0)};
}
// هل هذا الطلب يخصّ مادة يدرّسها المدرب الحالي؟
function assistMineCourse(r){
  if(role!=='t')return false;
  const mine=[...new Set((students||[]).map(s=>s.course))];
  return !r.reqSpec || mine.some(c=>assistNorm(c)===assistNorm(r.reqSpec));
}
// متدربون لهم سجلات مقررات بلا حساب في القاعدة المركزية (إداري)
function assistOrphans(){
  try{
    const have=new Set((students||[]).map(s=>String(s.id)));
    const seen={};
    (allCourses||[]).forEach(c=>{ const id=String(c.sid||''); if(id&&!have.has(id))seen[id]=c.sname||id; });
    return Object.keys(seen).map(id=>({id,name:seen[id]}));
  }catch(e){ return []; }
}
// كم يوم غياب باقٍ قبل مستوى الغياب المرتفع (25%) — للتنبيه فقط
function assistDaysLeft(rec){
  try{
    if(typeof courseTotalDays!=='function')return null;
    const tot=courseTotalDays(rec.course,rec.grp,rec.half||rec.term,isActive(rec.status));
    if(!tot)return null;
    const used=(parseFloat(rec.abs)||0)/100*tot;   // أيام مستهلكة
    return {left:Math.max(0,Math.round((tot*0.25-used)*10)/10),total:tot};
  }catch(e){ return null; }
}
// بطاقة بنود مادة
function assistRubricCard(rec){
  const st=rubricStanding(rec);
  if(!st.hasRubric)return '📖 <b>'+esc(rec.course)+'</b> — ما حدّد المدرب بنود الدرجات لهذه المادة بعد.';
  const rows=st.items.map(i=>{
    if(!i.has)return '• '+esc(i.cat)+' — <span style="color:var(--muted)">لم تُرصد بعد</span> (من '+i.max+')';
    const tag=i.weak?' ⚠️':'';
    return '• '+esc(i.cat)+' — <b>'+i.val+'</b>/'+i.max+' ('+Math.round(i.pct)+'%)'+tag+' '+assistBar(i.pct);
  });
  let head='📖 <b>'+esc(rec.course)+'</b> — رُصد '+st.graded+' من '+st.total+' بند';
  if(st.pctOfGraded!==null)head+='<br>المجموع الحالي: <b>'+st.earned+'</b>/'+st.possible+' ('+st.pctOfGraded+'%)';
  const w=st.weak.length?assistHint('⚠️ يحتاج تحسين: '+st.weak.map(x=>esc(x.cat)).join('، ')):'';
  return head+'<br>'+rows.join('<br>')+w;
}
function assistCourseCard(c){
  const st=rubricStanding(c);
  let s='📖 <b>'+esc(c.course)+'</b>'+(c.code?' <span style="color:var(--muted);font-size:11px">('+esc(c.code)+')</span>':'')+'<br>'
   +'• الدرجة: <b>'+(c.pct?assistPct(c.pct)+'%':'—')+'</b>'+(c.letter?' ('+esc(c.letter)+')':'')+' '+assistBar(c.pct)+'<br>'
   +'• الغياب: <b>'+assistPct(c.abs)+'%</b>'+((parseFloat(c.abs)||0)>=25?' ⚠️ غياب مرتفع — الدرجة محسوبة':(parseFloat(c.abs)||0)>=20?' ⚠️ إنذار ثانٍ':'')+'<br>'
   +'• المدرب: '+esc(c.trainer||'—')+(c.half?'<br>• الفصل: '+esc(c.half):'');
  if(st.hasRubric)s+='<br>• البنود: رُصد <b>'+st.graded+'</b> من '+st.total+(st.weak.length?' · ⚠️ '+st.weak.length+' يحتاج تحسين':'');
  return s+assistHint('اكتب «بنود '+esc(c.course)+'» لتفاصيل الدرجات.');
}
function assistFindCourse(list,q){
  let best=null,bl=0;
  (list||[]).forEach(c=>{ const n=assistNorm(c.course); if(n.length>3&&q.includes(n)&&n.length>bl){best=c;bl=n.length;} });
  return best;
}

/* ================= 🎓 مهارات المتدرب ================= */
function assistStudent(has,q){
  const cur=()=>(courses||[]).filter(c=>isActive(c.status));
  // بنود مادة معيّنة
  if(has('بنود','البنود','تفاصيل الدرجه','تفاصيل درجه','توزيع الدرجات','من وين الدرجه')){
    const hit=assistFindCourse(courses,q);
    if(hit)return assistRubricCard(hit);
    const cs=cur(); if(!cs.length)return 'ما عندك مواد حالية. 📭';
    return '📝 اكتب «بنود» متبوعة باسم المادة، مثل: <b>بنود '+esc(cs[0].course)+'</b>'+
      assistHint('موادك: '+cs.map(c=>esc(c.course)).join(' · '));
  }
  const hit=assistFindCourse(courses,q);
  if(hit && !has('كل','جميع','كامل')) return assistCourseCard(hit)+assistActs(assistAct('📚 مقرراتي','courses'),assistAct('📊 أدائي','performance'));

  // ⭐ وش ناقصني — البنود الضعيفة عبر كل المواد
  if(has('ناقصني','ينقصني','احسن','اطور','وش علي','ايش علي','ضعفي','نقاط ضعف','وش اسوي','احتاج احسن','تحسين')){
    const cs=cur(); const out=[];
    cs.forEach(c=>{ const w=weakItemsOf(c); if(w.length)out.push('• <b>'+esc(c.course)+'</b>: '+w.map(x=>esc(x.cat)+' '+x.val+'/'+x.max+' ('+Math.round(x.pct)+'%)').join('، ')); });
    const risky=cs.filter(c=>(parseFloat(c.abs)||0)>=20).map(c=>'• <b>'+esc(c.course)+'</b>: غيابك '+assistPct(c.abs)+'% — يحتاج متابعة ⚠️');
    if(!out.length&&!risky.length)return '🌟 ما فيه شي ناقص عليك — كل بنودك المرصودة فوق '+gradeAlertPct()+'% وغيابك سليم. استمر!';
    return '📝 اللي يحتاج تحسين:<br>'+out.concat(risky).join('<br>')+
      assistHint('النسبة المرجعية للتنبيه: '+gradeAlertPct()+'% من درجة البند.')+
      assistActs(assistAct('📊 أدائي','performance'));
  }
  // ⏳ كم باقي لي قبل مستوى الغياب المرتفع — لا يوجد حرمان
  if(has('كم باقي','متى انحرم','حرمان','احرم','باقي لي غياب','كم غياب باقي','متى احرم')){
    const cs=cur(); if(!cs.length)return 'ما عندك مواد حالية. 📭';
    const rows=cs.map(c=>{
      const raw=parseFloat(c.abs)||0, a=assistPct(raw); const d=assistDaysLeft(c);
      if(raw>=25)return '• '+esc(c.course)+' — <b>غياب مرتفع للتنبيه فقط</b> ⚠️ ('+a+'%) · درجتك محسوبة';
      return '• '+esc(c.course)+' — '+a+'%'+(d?(' · يتبقّى <b>'+d.left+'</b> يوم قبل مستوى الغياب المرتفع'):'');
    });
    return '⏳ متابعة غيابك:<br>'+rows.join('<br>')+assistHint('25% غياب مرتفع للتنبيه فقط · لا حرمان ولا تأثير على الدرجة · الغياب يوم كامل = ١ · التأخير = ٠٫٥');
  }
  // 📅 حصص اليوم / بكرة
  if(has('بكره','بكرا','غدا','باچر')) return assistLessonsFor(assistTomorrow(),'غداً');
  if(has('حصص اليوم','اليوم عندي','عندي اليوم','وش عندي اليوم','حصتي')) return assistLessonsFor(assistDays(),'اليوم');
  if(has('جدول','حصص','جلسات','جلساتي','القادمه','متى درس','حصصي','محاضراتي')) return assistStudentSchedule()+assistActs(assistAct('📅 جدولي','schedule'));

  if(has('السابقه','سابقه','المنتهيه','مواد سابقه','مواد قديمه','منتهيه')){
    const past=(courses||[]).filter(c=>!isActive(c.status));
    if(!past.length) return 'ما عندك مواد سابقة (منتهية) بعد. 📭';
    return '📘 موادك السابقة ('+past.length+'):<br>'+assistList(past.map(c=>'• <b>'+esc(c.course)+'</b> — '+(c.pct?assistPct(c.pct)+'%':'—')+(c.letter?' ('+esc(c.letter)+')':'')+(c.half?' · '+esc(c.half):'')),10)+
      assistHint('اكتب اسم مادة لتفاصيلها.')+assistActs(assistAct('🏅 سجلي','record'));
  }
  if(has('دوراتي','موادي','مقرراتي','الحاليه','مواد حاليه','عندي مواد')){
    const cs=cur();
    if(!cs.length) return 'ما عندك مواد حالية مسجّلة. 📭';
    return '📚 موادك الحالية ('+cs.length+'):<br>'+cs.map(c=>'• <b>'+esc(c.course)+'</b> — '+(c.pct?assistPct(c.pct)+'%':'—')+(c.letter?' ('+esc(c.letter)+')':'')+' · غياب '+assistPct(c.abs)+'%').join('<br>')+
      assistHint('اكتب اسم مادة لتفاصيلها الكاملة.')+assistActs(assistAct('📚 مقرراتي','courses'));
  }
  // 🏆 أفضل / أضعف مادة
  if(has('افضل ماده','احسن ماده','اقوى ماده','اعلى درجه')){
    const cs=cur().filter(c=>parseFloat(c.pct)>0).sort((a,b)=>b.pct-a.pct);
    if(!cs.length)return 'ما فيه درجات مرصودة بعد. 📭';
    return '🏆 أفضل مادة عندك: <b>'+esc(cs[0].course)+'</b> — '+assistPct(cs[0].pct)+'% '+assistBar(cs[0].pct);
  }
  if(has('اضعف ماده','اقل ماده','اسوا ماده','ادنى درجه')){
    const cs=cur().filter(c=>parseFloat(c.pct)>0).sort((a,b)=>a.pct-b.pct);
    if(!cs.length)return 'ما فيه درجات مرصودة بعد. 📭';
    return '📉 أضعف مادة عندك: <b>'+esc(cs[0].course)+'</b> — '+assistPct(cs[0].pct)+'% '+assistBar(cs[0].pct)+assistHint('اكتب «بنود '+esc(cs[0].course)+'» تشوف وين الخلل.');
  }
  // 👨‍🏫 مدربيني
  if(has('مدربي','مدربين','من يدرسني','المدرب','استاذي','معلمي','ايميل المدرب')){
    const cs=cur(); if(!cs.length)return 'ما عندك مواد حالية. 📭';
    const seen={}; cs.forEach(c=>{ if(c.trainer)seen[c.trainer]=(seen[c.trainer]||[]).concat(c.course); });
    const ks=Object.keys(seen); if(!ks.length)return 'ما فيه مدرب مسجّل لموادك بعد.';
    return '👨‍🏫 مدربوك:<br>'+ks.map(t=>'• <b>'+esc(t)+'</b> — '+seen[t].map(esc).join('، ')).join('<br>');
  }
  if(has('بياناتي','ملفي','معلوماتي','وضعي','ملخص','ملخصي','كل شي','وين وصلت')){
    const c=cur().length, pastN=(courses||[]).length-c;
    const gpa=(typeof gpaDisplay==='function')?gpaDisplay(courses):'—';
    const avg=(()=>{const a=cur().filter(x=>parseFloat(x.pct)>0);return a.length?Math.round(a.reduce((s,x)=>s+(+x.pct),0)/a.length):null;})();
    return '👤 <b>'+esc(user.name||'')+'</b>'+(user.grp?' · شعبة '+esc(String(user.grp).replace(/\.0$/,'')):'')+(user.spec?' · '+esc(user.spec):'')+
      '<br>📚 مواد حالية: <b>'+c+'</b> · سابقة: <b>'+pastN+'</b>'+
      (avg!==null?'<br>📈 متوسط درجاتك الحالية: <b>'+avg+'%</b> '+assistBar(avg):'')+
      '<br>🏆 المعدّل التراكمي: <b>'+gpa+'</b> / 5'+
      assistBriefing()+assistActs(assistAct('📊 أدائي','performance'),assistAct('📚 مقرراتي','courses'));
  }
  if(has('غياب','غيابي','حضوري','نسبه الغياب','كم غيابي')){
    const cs=cur();
    if(!cs.length) return 'ما عندك مواد حالية. 📭';
    return '🚫 نسبة غيابك:<br>'+cs.map(c=>{const a=assistPct(c.abs);const raw=parseFloat(c.abs)||0;const tag=raw>=25?' ⚠️ غياب مرتفع — الدرجة محسوبة':raw>=20?' ⚠️ إنذار ثانٍ':raw>=10?' ⚠️ إنذار أول':'';return '• '+esc(c.course)+' — '+a+'%'+tag;}).join('<br>')+
      assistHint('الغياب للتنبيه فقط؛ لا حرمان ولا تصفير للدرجات.')+assistActs(assistAct('📊 أدائي','performance'));
  }
  if(has('درجاتي','درجتي','معدلي','معدل','تقديري','مجموعي','نتيجتي')){
    const gpa=(typeof gpaDisplay==='function')?gpaDisplay(courses):'—';
    const a=cur().filter(x=>parseFloat(x.pct)>0);
    const avg=a.length?Math.round(a.reduce((s,x)=>s+(+x.pct),0)/a.length):'';
    return '🏆 معدّلك التراكمي: <b>'+gpa+'</b> / 5'+(avg!==''?'<br>📈 متوسط درجاتك: <b>'+avg+'%</b> '+assistBar(avg):'')+
      assistActs(assistAct('📊 أدائي','performance'));
  }
  if(has('شهاده','شهادتي','شهاداتي','سيرتي')){
    if(user&&user.cert&&/^https?:/i.test(user.cert)) return '🎓 شهادتك الإلكترونية جاهزة: <a href="'+escUrl(user.cert)+'" target="_blank">اضغط للعرض</a>';
    return 'ما فيه شهادة إلكترونية مرفوعة لك حالياً. راجع الإدارة. 🎓';
  }
  if(has('اخبار','الاخبار','اعلانات','جديد','وش الجديد')) return assistNews();
  if(has('طلباتي','طلبي','حاله طلب','طلباتى','وين طلبي')){
    const mine=(requests||[]).filter(r=>String(r.sid)===String(user.id));
    if(!mine.length)return 'ما عندك طلبات مقدّمة. لتقديم طلب افتح «الخدمات».'+assistActs(assistAct('📝 الخدمات','services'));
    const last=mine.slice(-5).reverse().map(r=>'• '+esc(r.type||'طلب')+' — <b>'+esc(r.finalStatus||'جديد')+'</b>'+(r.date?' · '+esc(fmtDateAr(r.date)):''));
    return '📋 طلباتك ('+mine.length+'):<br>'+last.join('<br>')+assistActs(assistAct('📝 الخدمات','services'));
  }
  if(has('طلب','خدمه','اطلب','افاده','عذر','كيف اسجل طلب','اقدم طلب')) return '📝 لتقديم طلب: افتح «الخدمات» → اختر نوع الطلب → املأ التفاصيل → إرسال، وتابع حالته من نفس الصفحة.'+assistActs(assistAct('📝 الخدمات','services'));
  if(has('مكتبه','مواد علميه','ملفات','مراجع','كتب')) return '📚 المكتبة العلمية فيها المواد النظرية والعملية لمقرراتك.'+assistActs(assistAct('📚 المكتبة','library'));
  return null;
}
// حصص يوم معيّن
function assistLessonsFor(dayName,label){
  try{
    const grid=(typeof myGridForStudent==='function')?myGridForStudent():null;
    if(!grid)return '📅 ما لقيت جدولك — افتح صفحة «الجدول».'+assistActs(assistAct('📅 جدولي','schedule'));
    const slots=Object.keys(grid).filter(k=>k.split('|')[0]===dayName)
      .sort((a,b)=>(+a.split('|')[1])-(+b.split('|')[1]));
    if(!slots.length)return '📅 ما عندك حصص '+label+' ('+dayName+'). استرح 🌿';
    return '📅 حصص '+label+' ('+dayName+'):<br>'+slots.map(k=>{const c=grid[k];
      return '• <b>'+esc(c.course)+'</b> — '+periodTime(+k.split('|')[1])+(c.room?' · '+esc(c.room):'');}).join('<br>')+
      assistActs(assistAct('📅 جدولي','schedule'));
  }catch(e){ return '📅 جدولك في صفحة «الجدول».'+assistActs(assistAct('📅 جدولي','schedule')); }
}
function assistNews(){
  const n=(news||[]).slice(0,4);
  if(!n.length)return '📰 ما فيه أخبار منشورة حالياً.';
  return '📰 آخر الأخبار:<br>'+n.map(x=>'• <b>'+esc(x.title||'')+'</b>'+(x.date?' <span style="color:var(--muted);font-size:11px">'+esc(String(x.date).slice(0,10))+'</span>':'')).join('<br>')+
    assistActs(role==='a'?assistAct('📰 الأخبار','news'):assistAct('🏠 الرئيسية',role==='s'?'home':'home'));
}

/* ================= 👨‍🏫 مهارات المدرب ================= */
function assistTrainer(has,q){
  const cur=()=>(students||[]).filter(s=>isActive(s.status));
  const myCourses=()=>[...new Set(cur().map(s=>s.course))].filter(Boolean);

  // ⭐ ناقص رصد — أهم سؤال للمدرب
  if(has('ناقص رصد','ما رصدت','لم ارصد','باقي رصد','ناقص درجات','وش باقي','بنود ناقصه','ناقصني')){
    const m=assistMissingGrading();
    if(!m.total)return '✅ ما فيه شي ناقص — كل بنود موادك مرصودة.'+assistActs(assistAct('📝 الدرجات','grades'));
    return '📝 ناقص رصد في '+m.courses.length+' مادة:<br>'+
      m.courses.map(c=>'• <b>'+esc(c.course)+'</b> — '+c.missing+' درجة ناقصة على '+c.n+' متدرب').join('<br>')+
      assistActs(assistAct('📝 رصد الدرجات','grades'));
  }
  // ⚠️ تنبيهات الغياب — للمتابعة فقط
  if(has('معرضين','معرضون','قارب الحرمان','قرب الحرمان','خطر','انذار','محرومين','حرمان','غياب عالي')){
    const r=cur().filter(s=>(parseFloat(s.abs)||0)>=20).sort((a,b)=>b.abs-a.abs);
    if(!r.length)return '✅ ما فيه متدرب يحتاج متابعة غياب في موادك.';
    return '⚠️ متدربون يحتاجون متابعة غياب ('+r.length+'):<br>'+
      assistList(r.map(s=>'• '+esc(s.name)+' — '+esc(s.course)+' · غياب <b>'+assistPct(s.abs)+'%</b>'+(assistPct(s.abs)>=25?' ⛔':'')),10)+
      assistHint('25% غياب مرتفع للتنبيه فقط؛ الرصد مفتوح والدرجات محسوبة للجميع.')+assistActs(assistAct('✅ الحضور','attendance'),assistAct('🗂️ سجل الغياب','attlog'));
  }
  // 📉 أضعف الطلاب
  if(has('اضعف الطلاب','اضعف المتدربين','الاقل','متعثرين','ضعاف','اقل درجات','المتاخرين دراسيا')){
    const r=cur().filter(s=>parseFloat(s.pct)>0).sort((a,b)=>a.pct-b.pct);
    if(!r.length)return 'ما فيه درجات مرصودة بعد. 📭';
    return '📉 الأقل درجة عندك:<br>'+assistList(r.slice(0,8).map(s=>'• '+esc(s.name)+' — '+esc(s.course)+' · <b>'+assistPct(s.pct)+'%</b> '+assistBar(s.pct)),8)+
      assistActs(assistAct('📝 الدرجات','grades'));
  }
  if(has('افضل الطلاب','الاوائل','اقوى','اعلى درجات','المتفوقين')){
    const r=cur().filter(s=>parseFloat(s.pct)>0).sort((a,b)=>b.pct-a.pct);
    if(!r.length)return 'ما فيه درجات مرصودة بعد. 📭';
    return '🏆 الأعلى درجة عندك:<br>'+assistList(r.slice(0,8).map(s=>'• '+esc(s.name)+' — '+esc(s.course)+' · <b>'+assistPct(s.pct)+'%</b> '+assistBar(s.pct)),8);
  }
  // 📖 ملخّص مادة
  const hit=assistFindCourse(students,q);
  if(hit && !has('كل','جميع')){
    const ss=uniqStudents(cur().filter(s=>s.course===hit.course));
    if(!ss.length) return '📖 <b>'+esc(hit.course)+'</b> — ما فيه متدربون مسجّلون.';
    const g=ss.filter(s=>parseFloat(s.pct)>0);
    const avg=g.length?Math.round(g.reduce((a,s)=>a+(+s.pct),0)/g.length):0;
    const risky=ss.filter(s=>(parseFloat(s.abs)||0)>=20).length;
    const m=assistMissingGrading().courses.find(c=>c.course===hit.course);
    return '📖 <b>'+esc(hit.course)+'</b><br>'+
      '• المتدربون: <b>'+ss.length+'</b><br>'+
      '• المتوسط: <b>'+avg+'%</b> '+assistBar(avg)+'<br>'+
      (risky?'• ⚠️ تنبيهات غياب: <b>'+risky+'</b><br>':'')+
      (m?'• 📝 ناقص رصد: <b>'+m.missing+'</b> درجة<br>':'• ✅ الرصد مكتمل<br>')+
      assistHint('القائمة الكاملة في «الفصول».')+
      assistActs(assistAct('👥 الفصول','students'),assistAct('📝 الدرجات','grades'));
  }
  if(has('السابقه','سابقه','المنتهيه','مواد سابقه')){
    const p=[...new Set((students||[]).filter(s=>!isActive(s.status)).map(s=>s.course))].filter(Boolean);
    if(!p.length) return 'ما عندك مواد سابقة. 📭';
    return '📘 موادك السابقة ('+p.length+'):<br>'+p.map(c=>'• '+esc(c)).join('<br>');
  }
  if(has('موادي','مقرراتي','الحاليه','دوراتي','مواد حاليه')){
    const crs=myCourses();
    if(!crs.length) return 'ما عندك مواد مسجّلة لك حالياً. 📭';
    return '📚 موادك الحالية ('+crs.length+'):<br>'+crs.map(c=>{
      const ss=uniqStudents(cur().filter(s=>s.course===c));
      const gs=[...new Set(ss.map(s=>String(s.grp).replace(/\.0$/,'')))].filter(Boolean).join('، ');
      const dl=cur().some(s=>s.course===c&&s.delegated)?' 🤝':'';
      return '• <b>'+esc(c)+'</b>'+dl+' — '+ss.length+' متدرب'+(gs?' · شعب: '+esc(gs):'');}).join('<br>')+
      assistHint('اكتب اسم مادة لملخّصها. 🤝 = مادة مكلَّف بها.')+assistActs(assistAct('👥 الفصول','students'));
  }
  if(has('طلابي','متدربيني','طلاب','متدربين','كم طالب','كم متدرب')){
    const n=uniqStudents(cur()).length;
    const gs=[...new Set(cur().map(s=>String(s.grp).replace(/\.0$/,'')))].filter(Boolean);
    return '👥 إجمالي متدربيك الحاليين: <b>'+n+'</b>'+(gs.length?'<br>📋 الشعب: '+esc(gs.join('، ')):'')+
      assistHint('اكتب اسم مادة لعرض تفاصيلها.')+assistActs(assistAct('👥 الفصول','students'));
  }
  // 📋 الطلبات التي تنتظره
  if(has('طلبات','الطلبات','موافقات','ينتظر ردي','معلقه')){
    const rq=(requests||[]).filter(r=>canActStage(r,user));
    if(!rq.length)return '✅ ما فيه طلبات تنتظر ردّك.'+assistActs(assistAct('📋 الطلبات','requests'));
    return '📋 طلبات تنتظر ردّك ('+rq.length+'):<br>'+assistList(rq.map(r=>'• '+esc(r.sname||'')+' — '+esc(r.type||'طلب')+(r.date?' · '+esc(fmtDateAr(r.date)):'')),8)+
      assistActs(assistAct('📋 الطلبات','requests'));
  }
  if(has('جدول','حصص','جلسات','جدولي')) return '📅 جدولك في صفحة «الجدول»، وحصص اليوم في «تسجيل الحضور».'+assistActs(assistAct('📅 الجدول','schedule'),assistAct('✅ الحضور','attendance'));
  if(has('حضور','تحضير','اسجل حضور','كيف اسجل','غياب')) return '✅ لتسجيل الحضور: «تسجيل الحضور» → اختر التاريخ → لكل متدرب حاضر/متأخر/غائب → «حفظ غياب اليوم». (غائب=يوم · متأخر=نص يوم)'+assistActs(assistAct('✅ تسجيل الحضور','attendance'));
  if(has('درجات','رصد','تقييم','بنود')) return '📝 لرصد الدرجات: «رصد الدرجات» → اختر المادة → حدّد البنود ودرجاتها → أدخل الدرجات → حفظ.'+assistActs(assistAct('📝 رصد الدرجات','grades'));
  if(has('تحضير درس','تحضير الدرس','خطه الدرس','خطة الدرس','تحاضير')) return '📄 لتحضير درس: افتح «تحضير الدروس» → املأ الحقول → إرسال.'+assistActs(assistAct('📝 تحضير الدروس','lesson'));
  if(has('ملخص','ملخصي','وضعي','كل شي','الوضع')){
    const n=uniqStudents(cur()).length, crs=myCourses().length;
    const m=assistMissingGrading();
    return '👨‍🏫 <b>'+esc(user.name||'')+'</b><br>📚 موادك: <b>'+crs+'</b> · 👥 متدربوك: <b>'+n+'</b>'+
      (m.total?'<br>📝 ناقص رصد: <b>'+m.total+'</b> درجة':'<br>✅ الرصد مكتمل')+assistBriefing();
  }
  if(has('اخبار','الاخبار','اعلانات','جديد')) return assistNews();
  return null;
}

/* ================= 🛠️ مهارات الإداري ================= */
function assistAdmin(has,q){
  const ac=()=>(allCourses||[]).filter(c=>isActive(c.status));
  // 🔎 بحث عن متدرب بالاسم أو الرقم
  if(has('ابحث','بحث','دور على','وين','معلومات عن','من هو','ملف')){
    const m=String(q).match(/\d{5,}/);
    let hitS=null;
    if(m) hitS=(students||[]).find(s=>String(s.id)===m[0]);
    if(!hitS){
      const toks=String(q).split(/\s+/).filter(w=>w.length>2);
      hitS=(students||[]).find(s=>{const n=assistNorm(s.name);return toks.filter(t=>n.includes(assistNorm(t))).length>=2;});
    }
    if(hitS)return assistStudentCard(hitS);
    return '🔎 اكتب <b>رقم المتدرب</b> أو اسمه الثلاثي، مثل: «ابحث عن 7333073».';
  }
  const dm=String(q).match(/\b\d{6,}\b/);
  if(dm){ const s=(students||[]).find(x=>String(x.id)===dm[0]); if(s)return assistStudentCard(s); }

  if(has('ملخص اليوم','ملخص','التقرير','نظره عامه','الوضع','كيف الوضع','احصائيات')){
    const A=ac();
    const dep=A.filter(c=>(parseFloat(c.abs)||0)>=25).length;
    const warn=A.filter(c=>{const a=parseFloat(c.abs)||0;return a>=20&&a<25;}).length;
    const g=A.filter(c=>parseFloat(c.pct)>0);
    const avg=g.length?Math.round(g.reduce((a,c)=>a+(+c.pct),0)/g.length):0;
    const rq=(requests||[]).filter(r=>!reqIsClosed_(reqFinal(r))).length;
    const m=assistMissingGrading();
    return '📊 <b>ملخص اليوم</b> — '+assistDays()+'<br>'+
      '• 🎓 المتدربون النشطون: <b>'+((students||[]).length)+'</b><br>'+
      '• 📈 متوسط الدرجات العام: <b>'+avg+'%</b> '+assistBar(avg)+'<br>'+
      '• ⚠️ غياب مرتفع (25%+): <b>'+dep+'</b> · إنذار ثانٍ: <b>'+warn+'</b><br>'+
      '• 📋 طلبات قيد المتابعة: <b>'+rq+'</b><br>'+
      '• 📝 ناقص رصد: <b>'+m.total+'</b> درجة في '+m.courses.length+' مادة'+
      assistActs(assistAct('🏠 الرئيسية','overview'),assistAct('📋 الطلبات','requests'));
  }
  if(has('طلبات معلقه','الطلبات المعلقه','طلبات','معلقه','موافقات','قيد المراجعه')){
    const rq=(requests||[]).filter(r=>!reqIsClosed_(reqFinal(r)));
    if(!rq.length)return '✅ ما فيه طلبات معلقة.'+assistActs(assistAct('📋 الطلبات','requests'));
    const byType={}; rq.forEach(r=>{const t=r.type||'طلب';byType[t]=(byType[t]||0)+1;});
    return '📋 طلبات قيد المتابعة: <b>'+rq.length+'</b><br>'+
      Object.keys(byType).map(t=>'• '+esc(t)+' — <b>'+byType[t]+'</b>').join('<br>')+
      assistActs(assistAct('📋 فتح الطلبات','requests'));
  }
  if(has('معرضين','معرضون','قارب الحرمان','قرب الحرمان','محرومين','حرمان','خطر','غياب عالي')){
    const r=ac().filter(c=>(parseFloat(c.abs)||0)>=20).sort((a,b)=>b.abs-a.abs);
    if(!r.length)return '✅ ما فيه حالات غياب تحتاج متابعة.';
    return '⚠️ حالات الغياب الحرجة ('+r.length+'):<br>'+
      assistList(r.map(c=>'• '+esc(c.sname)+' — '+esc(c.course)+' · <b>'+assistPct(c.abs)+'%</b>'+(assistPct(c.abs)>=25?' ⛔':'')),10)+
      assistActs(assistAct('🎓 المتدربون','all_students'));
  }
  /* ⚠️ أُزيلت «المدربين المتاخرين» من مفاتيح السؤال: الجواب أصلاً عن
     مواد ينقصها رصد لا عن أشخاص، والصيغة وحدها كانت تُلمّح بالتأخير. */
  if(has('ناقص رصد','ما رصد','لم يرصد','باقي رصد','ناقص درجات','مواد ناقصة الرصد')){
    const m=assistMissingGrading();
    if(!m.total)return '✅ كل البنود مرصودة في جميع المواد.';
    return '📝 مواد ناقصة الرصد ('+m.courses.length+'):<br>'+
      assistList(m.courses.map(c=>'• <b>'+esc(c.course)+'</b> — '+c.missing+' درجة ناقصة'),10)+
      assistActs(assistAct('📚 المقررات','all_courses'));
  }
  if(has('اضعف المقررات','اقل المقررات','اضعف الماده','مقررات ضعيفه','اسوا')){
    const g={}; ac().forEach(c=>{ if(!(parseFloat(c.pct)>0))return; (g[c.course]=g[c.course]||[]).push(+c.pct); });
    const rows=Object.keys(g).map(k=>({c:k,a:Math.round(g[k].reduce((x,y)=>x+y,0)/g[k].length),n:g[k].length})).sort((a,b)=>a.a-b.a);
    if(!rows.length)return 'ما فيه درجات مرصودة بعد. 📭';
    return '📉 أضعف المقررات:<br>'+rows.slice(0,7).map(r=>'• <b>'+esc(r.c)+'</b> — '+r.a+'% '+assistBar(r.a)+' <span style="color:var(--muted);font-size:11px">('+r.n+' متدرب)</span>').join('<br>');
  }
  if(has('افضل المقررات','اعلى المقررات','اقوى مقرر','مقررات قويه')){
    const g={}; ac().forEach(c=>{ if(!(parseFloat(c.pct)>0))return; (g[c.course]=g[c.course]||[]).push(+c.pct); });
    const rows=Object.keys(g).map(k=>({c:k,a:Math.round(g[k].reduce((x,y)=>x+y,0)/g[k].length),n:g[k].length})).sort((a,b)=>b.a-a.a);
    if(!rows.length)return 'ما فيه درجات مرصودة بعد. 📭';
    return '🏆 أفضل المقررات:<br>'+rows.slice(0,7).map(r=>'• <b>'+esc(r.c)+'</b> — '+r.a+'% '+assistBar(r.a)).join('<br>');
  }
  if(has('بدون حساب','بلا حساب','ناقص حساب','ما لهم حساب','غير مسجلين','بدون حسابات')){
    const o=assistOrphans();
    if(!o.length)return '✅ كل من له سجلات مقررات عنده حساب في القاعدة المركزية.';
    return '👤 متدربون لهم سجلات بلا حساب ('+o.length+'):<br>'+
      assistList(o.map(x=>'• '+esc(x.name)+' — <b>'+esc(x.id)+'</b>'),10)+
      assistHint('أضف لهم حسابات من «إضافة الحسابات».')+assistActs(assistAct('👥 الحسابات','accounts'));
  }
  if(has('الشعب','شعبه','كم شعبه','التخصصات')){
    const gs={}; (students||[]).forEach(s=>{const g=String(s.grp||'').replace(/\.0$/,'');if(g)gs[g]=(gs[g]||0)+1;});
    const ks=Object.keys(gs).sort();
    if(!ks.length)return 'ما فيه شعب مسجّلة. 📭';
    return '📋 الشعب ('+ks.length+'):<br>'+ks.map(k=>'• شعبة <b>'+esc(k)+'</b> — '+gs[k]+' متدرب').join('<br>')+
      assistActs(assistAct('🎓 المتدربون','all_students'));
  }
  const hit=assistFindCourse(allCourses,q);
  if(hit && !has('كل','جميع')){
    const ss=uniqStudents(ac().filter(c=>c.course===hit.course));
    const g=ss.filter(s=>parseFloat(s.pct)>0);
    const avg=g.length?Math.round(g.reduce((a,s)=>a+(+s.pct),0)/g.length):0;
    const risky=ss.filter(s=>(parseFloat(s.abs)||0)>=20).length;
    return '📖 <b>'+esc(hit.course)+'</b>:<br>• متدربون نشطون: <b>'+ss.length+'</b><br>• متوسط الدرجات: <b>'+avg+'%</b> '+assistBar(avg)+
      (risky?'<br>• ⚠️ تنبيهات غياب: <b>'+risky+'</b>':'')+'<br>• المدرب: '+esc(hit.trainer||'—')+
      assistActs(assistAct('📚 المقررات','all_courses'));
  }
  if(has('كم متدرب','عدد المتدربين','متدربين','الطلاب','كم طالب')){
    return '🎓 المتدربون النشطون: <b>'+((students||[]).length)+'</b>'+((typeof graduates!=='undefined'&&graduates&&graduates.length)?('<br>🏅 الخريجون: <b>'+graduates.length+'</b>'):'')+'.'+
      assistActs(assistAct('🎓 المتدربون','all_students'));
  }
  if(has('كم مدرب','المدربين','عدد المدربين')){
    const t=(typeof trainersDB!=='undefined'&&trainersDB&&trainersDB.length)?trainersDB.length:[...new Set((allCourses||[]).map(c=>c.trainer).filter(Boolean))].length;
    const noCourse=(trainersDB||[]).filter(x=>!(allCourses||[]).some(c=>c.trainer===x.name&&isActive(c.status)));
    return '👨‍🏫 عدد المدربين: <b>'+t+'</b>'+(noCourse.length?'<br>• بلا مواد حالية: <b>'+noCourse.length+'</b>':'')+
      assistActs(assistAct('👥 الحسابات','accounts'));
  }
  if(has('كم مقرر','المقررات','عدد المقررات','مواد','الخطه')){
    const n=(catalog||[]).length; const act=[...new Set(ac().map(c=>normCode(c.code)))].length;
    return '📚 المقررات في الخطة: <b>'+n+'</b> · نشطة حالياً: <b>'+act+'</b>.'+assistHint('اكتب اسم مقرر لتفاصيله.')+
      assistActs(assistAct('📚 المقررات','all_courses'));
  }
  if(has('تنبيهات','انذارات','مشاكل','اشعارات','راسب','ضعيف')){
    const A=ac();
    const dep=A.filter(c=>(parseFloat(c.abs)||0)>=25).length;
    const warn=A.filter(c=>{const a=parseFloat(c.abs)||0;return a>=10&&a<25;}).length;
    const weak=A.filter(c=>weakItemsOf(c).length).length;
    return '🔔 مؤشرات التنبيه:<br>• غياب مرتفع (≥25%): <b>'+dep+'</b><br>• إنذارات غياب (10–25%): <b>'+warn+'</b><br>• بنود تحتاج تحسين: <b>'+weak+'</b> سجل'+
      assistHint('التنبيه الآن مبني على بنود الدرجات لا على المجموع الناقص.')+
      assistActs(assistAct('🎓 المتدربون','all_students'));
  }
  if(has('اخبار','الاخبار','اعلانات','جديد')) return assistNews();
  if(has('اضيف حساب','اضافه حساب','حساب جديد','سجل حساب','اضيف متدرب','اضيف مدرب')) return '👥 لإضافة حساب: «إضافة الحسابات» → اختر النوع (متدرب/مدرب/إداري) → املأ البيانات → حفظ.'+assistActs(assistAct('👥 الحسابات','accounts'));
  if(has('اضيف خبر','خبر جديد','اعلان','انشر','نشر خبر')) return '📰 لنشر خبر: «الأخبار والإعلانات» → «＋ خبر جديد» → اكتب العنوان والنص، وارفع صورة/مرفقات، وحدّد الفئة والجدولة → نشر.'+assistActs(assistAct('📰 الأخبار','news'));
  if(has('جدول','اسوي جدول','انشئ جدول','جدول طالب')) return '📅 لإنشاء جدول: «الجدول» → اختر شعبة أو «جدول طالب مخصّص» → اسحب المواد أو «ولّد الجدول» → «حفظ الجدول».'+assistActs(assistAct('📅 الجدول','schedule'));
  if(has('صيانه','نسخه احتياطيه','باك اب','ارشفه','نسخه','اصلاح','مفاتيح')) return '🧰 من «الصيانة»: فحص صحة النظام، 🛠️ إصلاح التبويبات، 🔑 فحص المفاتيح، 🧹 تنبيهات أُرسلت بالخطأ، نسخة احتياطية، وأرشفة الدفعات.'+assistActs(assistAct('🧰 الصيانة','maintenance'));
  if(has('شيت كنترول','كنترول','الكنترول','طباعه')) return '🖨️ شيت الكنترول من «التقارير» → «🎛️ شيت الكنترول (لكل نصف)»: تختار النصف المجزأ — جارياً كان أو منتهياً — وكل شعبة تُطبع في صفحة مستقلة ببنودها ومجاميعها وخانات التوقيع.'+assistActs(assistAct('📊 التقارير','reports'));
  if(has('أرشفة','ارشفة','الأرشيف','الارشيف','أرشف','ارشف')) return '📦 بعد «إنهاء النصف المجزأ» افتح «المقررات → الخطة الدراسية» واضغط «📦 أرشفة نصف منتهٍ»: تُنقل تحاضير المدربين وسجل الغياب اليومي والطلبات المنتهية والدرجات التفصيلية إلى تبويبات أرشيف — لا تُحذف، وتستعرضها متى شئت من «🗄️ استعرض الأرشيف».'+assistActs(assistAct('📖 المقررات','manage_courses'),assistAct('🧰 الصيانة','maintenance'));
  return null;
}
// بطاقة متدرب (للإداري فقط)
function assistStudentCard(s){
  const recs=(allCourses||[]).filter(c=>String(c.sid)===String(s.id));
  const cur=recs.filter(c=>isActive(c.status));
  const g=cur.filter(c=>parseFloat(c.pct)>0);
  const avg=g.length?Math.round(g.reduce((a,c)=>a+(+c.pct),0)/g.length):null;
  const risky=cur.filter(c=>(parseFloat(c.abs)||0)>=20);
  return '👤 <b>'+esc(s.name)+'</b> — '+esc(String(s.id))+'<br>'+
    '• الشعبة: '+esc(String(s.grp||'—').replace(/\.0$/,''))+(s.spec?' · '+esc(s.spec):'')+'<br>'+
    '• الحالة: '+esc(s.status||'—')+'<br>'+
    '• مواد حالية: <b>'+cur.length+'</b> · سابقة: <b>'+(recs.length-cur.length)+'</b>'+
    (avg!==null?'<br>• المتوسط الحالي: <b>'+avg+'%</b> '+assistBar(avg):'')+
    (risky.length?'<br>• ⚠️ غياب حرج في: '+risky.map(c=>esc(c.course)+' ('+assistPct(c.abs)+'%)').join('، '):'')+
    (s.ph?'<br>• الجوال: '+esc(s.ph):'')+(s.email?'<br>• البريد: '+esc(s.email):'')+
    assistActs(assistAct('🎓 المتدربون','all_students'));
}

// حالة الذكاء الاصطناعي (تُفحص مرة بعد الدخول)
let AI_ON=false, AI_BUSY=false;
let AI_FROM_BOOT=false;
async function assistCheckAI(){
  // ⚡ حالة الذكاء تصل مع حمولة الإقلاع — لا داعي لرحلة شبكة إضافية عند الدخول
  if(!AI_FROM_BOOT){
    try{ const d=await jsonpAi({action:'aiStatus'},12000); AI_ON=!!(d&&d.enabled); }
    catch(e){ AI_ON=false; }
  }
  const h=document.getElementById('assistSub');
  if(h)h.textContent=AI_ON?'مساعدك الشخصي — يحلّل بياناتك ✨':'مساعدك الشخصي داخل المنصة';
}
function assistTyping(txt){
  const body=document.getElementById('assistBody'); if(!body)return;
  const t=document.createElement('div'); t.className='assist-msg assist-bot'; t.id='assistTyping';
  t.innerHTML=(txt?'<span style="color:var(--muted);font-size:12px">'+esc(txt)+'</span><br>':'')
    +'<span class="assist-typing"><span></span><span></span><span></span></span>';
  body.appendChild(t); body.scrollTop=body.scrollHeight;
}
// إعادة الأسماء الحقيقية مكان الرموز المُجهَّلة (الاستبدال يتم في متصفحك وحدك)
function assistDeAnon(html,names){
  if(!names)return html;
  const keys=Object.keys(names).sort((a,b)=>b.length-a.length);   // الأطول أولاً: «متدرب 12» قبل «متدرب 1»
  let out=html;
  keys.forEach(k=>{
    const rx=new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g');
    out=out.replace(rx,'<b>'+esc(names[k])+'</b>');
  });
  return out;
}
async function assistAI(q){
  const d=await jsonpAi({action:'aiAsk',q:q});
  if(d&&d.ok&&d.answer){
    const tools=(d.tools&&d.tools.length)?'<br><span style="color:var(--muted);font-size:10.5px">راجع '+d.tools.length+' مصدر بيانات</span>':'';
    return '<span class="ai-tag">✨ تحليل ذكي</span><br>'+assistDeAnon(d.answer,d.names)+tools;
  }
  if(d&&d.error==='quota')  return '⏳ '+esc(d.msg||'وصلت الحد اليومي للأسئلة الذكية.');
  if(d&&d.error==='no_key'){ AI_ON=false; return assistNoMatch(); }
  if(d&&d.error==='no_permission') return '🔐 '+esc(d.msg||'')+'<br><span style="color:var(--muted);font-size:11px">الإداري يقدر يتأكد من: الصيانة ← 🤖 فحص المساعد الذكي</span>';
  return '⚠️ تعذّر التحليل الآن — '+esc((d&&d.msg)||'جرّب مرة ثانية بعد قليل.');
}
/* ⭐ أسئلة التحليل تذهب للذكاء مباشرة حتى لو طابقت قاعدة —
   «ليش درجات الشعبة نازلة؟» ما ينفع يردّ عليها بقائمة شعب. */
const AI_MARKERS=['ليش','ليه','لماذا','وش السبب','ايش السبب','سبب ','السبب','وين الخلل','ما المشكله','وش المشكله',
  'قارن','مقارنه','قارني','حلل','حللي','تحليل','فسر','فسري','علل',
  'رايك','رايح','نصيحه','انصحني','اقترح','اقتراح','توصيه','توصيات','خطه','خطة','استراتيجيه',
  'كيف احسن','كيف ارفع','كيف اطور','كيف اعالج','كيف اتعامل','وش الحل','ايش الحل','شنو الحل',
  'وش تنصح','ايش تنصح','وش تشوف','ايش تشوف','برايك','افضل طريقه','ايش اسوي عشان','وش اسوي عشان',
  'توقع','متوقع','هل تتوقع','مقارنة بين','الفرق بين','علاقه بين'];
function assistWantsAnalysis(text){
  const q=assistNorm(text);
  return AI_MARKERS.some(w=>q.includes(assistNorm(w)));
}
function assistAsk(text,forceAI){
  if(AI_BUSY)return;
  assistAddMsg(esc(text),'user');
  if(typeof miniReact==='function')miniReact(assistFace(),'think');   // 🤔 يفكّر وهو يبحث في بياناتك
  let quick=null;
  const wantsAI=(forceAI===true)||(AI_ON&&assistWantsAnalysis(text));
  if(!wantsAI){ try{ quick=assistReply(text); }catch(e){ quick='صار خطأ بسيط — جرّب سؤالاً آخر.'; } }
  if(quick!=null){                                   // ⚡ جواب مباشر من بياناتك: فوري ودقيق وبلا تكلفة
    assistTyping('');
    setTimeout(()=>{
      document.getElementById('assistTyping')?.remove();
      assistAddMsg(quick,'bot');
      if(typeof miniReact==='function')miniReact(assistFace(),'happy',1400);
    },420);
    return;
  }
  if(!AI_ON){                                        // الذكاء غير مفعّل → الرد الاحتياطي
    assistTyping('');
    setTimeout(()=>{ document.getElementById('assistTyping')?.remove();
      assistAddMsg(assistNoMatch(),'bot'); },420);
    return;
  }
  AI_BUSY=true;
  assistTyping('أحلّل بياناتك…');
  assistAI(text).then(html=>{
    document.getElementById('assistTyping')?.remove();
    assistAddMsg(html,'bot');
    if(typeof miniReact==='function')miniReact(assistFace(),/⚠️|⏳/.test(html)?'oops':'happy',1600);
  }).catch(e=>{
    document.getElementById('assistTyping')?.remove();
    assistAddMsg('⚠️ التحليل أخذ وقتاً أطول من المتوقع — جرّب مرة ثانية.','bot');
    if(typeof miniReact==='function')miniReact(assistFace(),'oops',1400);
  }).then(()=>{ AI_BUSY=false; });
}
function assistReply(qRaw){
  const q=assistNorm(qRaw);
  const has=(...ws)=>ws.some(w=>q.includes(assistNorm(w)));
  if(has('اسمك','مين انت','من انت','منت','شنو انت','عرف نفسك','وش انت'))
    return 'أنا <b>مساعد بحرة</b> 🎓 — مساعدك الشخصي داخل المنصة، أقرأ بياناتك مباشرة وأجاوبك منها، وأقدر أنقلك للصفحة اللي تحتاجها بضغطة.'+assistSuggest();
  if(has('مرحبا','السلام','هلا','هاي','اهلا','صباح','مساء','كيفك','هلو'))
    return 'أهلاً '+esc(((user&&user.name)||'').split(' ')[0]||'')+'! 👋 كيف أقدر أساعدك؟'+assistBriefing()+assistSuggest();
  if(has('شكرا','يعطيك','تسلم','مشكور','ما قصرت')) return 'العفو! 🌟 أي وقت.';
  if(has('وش تسوي','ايش تسوي','وش تقدر','ايش تقدر','قدراتك','تساعدني','مساعده','مساعدة','وش عندك','ساعدني','كيف استخدمك'))
    return assistCaps()+assistSuggest();
  // أسئلة عامة عن المنصة
  if(has('غير الرمز','تغيير الرمز','كلمه السر','نسيت الرمز','باسورد'))
    return '🔑 لتغيير رمزك: افتح قائمة حسابك (صورتك بالأعلى) → «تغيير الرمز السري». إذا نسيته تواصل مع الإدارة لإعادة تعيينه.';
  if(has('الوضع الليلي','الثيم','داكن','فاتح','اللغه','english'))
    return '⚙️ من قائمة حسابك تقدر تبدّل بين الوضع الفاتح والداكن، وتغيّر اللغة عربي/إنجليزي.';
  if(has('خروج','تسجيل الخروج','اطلع')) return '🚪 زر الخروج داخل قائمة حسابك بالأعلى.';
  let r=null;
  if(role==='s') r=assistStudent(has,q); else if(role==='t') r=assistTrainer(has,q); else if(role==='a') r=assistAdmin(has,q);
  if(r) return r;
  return null;                 // ⭐ لا قاعدة طابقت → يتولّاها الذكاء الاصطناعي
}
// الرد الاحتياطي حين يكون الذكاء معطّلاً
function assistNoMatch(){ return 'ما فهمت سؤالك تماماً 🤔 جرّب أحد هذه:'+assistSuggest(); }
function assistSuggest(){
  return '<div class="assist-acts">'+assistChipsList().map(c=>`<button class="assist-chip" type="button" onclick='assistAsk(${JSON.stringify(c)})'>${esc(c)}</button>`).join('')+'</div>';
}
function assistCaps(){
  if(role==='s') return 'أقدر أساعدك في:<br>'+
    '• 📚 <b>مقرراتك</b> الحالية والسابقة — واكتب اسم أي مادة لتفاصيلها<br>'+
    '• 📝 <b>بنود الدرجات</b> — «بنود &lt;المادة&gt;» تشوف كل بند وكم أخذت فيه<br>'+
    '• 🎯 <b>وش ناقصني</b> — البنود اللي تحتاج تحسين قبل نهاية الترم<br>'+
    '• ⏳ <b>كم باقي لي</b> قبل مستوى الغياب المرتفع في كل مادة — للتنبيه فقط<br>'+
    '• 📅 <b>حصص اليوم وبكرة</b> وجدولك<br>'+
    '• 🏆 معدّلك · أفضل وأضعف مادة · 👨‍🏫 مدربوك · 📰 الأخبار · 🎓 شهادتك · 📋 طلباتك';
  if(role==='t') return 'أقدر أساعدك في:<br>'+
    '• 📝 <b>ناقص رصد</b> — أي مادة باقي فيها بنود ما رُصدت<br>'+
    '• ⚠️ <b>تنبيهات الغياب</b> في موادك<br>'+
    '• 📉 <b>أضعف</b> و🏆 <b>أفضل</b> المتدربين<br>'+
    '• 📖 ملخّص أي مادة (اكتب اسمها): المتوسط، الغياب الحرج، ناقص الرصد<br>'+
    '• 📋 الطلبات اللي تنتظر ردّك · 📚 موادك وشعبك · ✅ طريقة الحضور والدرجات';
  return 'أقدر أساعدك في:<br>'+
    '• 📊 <b>ملخص اليوم</b> — نظرة شاملة على المعهد<br>'+
    '• 🔎 <b>بحث عن متدرب</b> بالاسم أو الرقم → بطاقته كاملة<br>'+
    '• ⚠️ <b>تنبيهات الغياب</b> · 📝 <b>ناقص رصد</b> · 📋 <b>الطلبات المعلقة</b><br>'+
    '• 📉 أضعف و🏆 أفضل المقررات · 📋 الشعب<br>'+
    '• 👤 <b>متدربون بلا حساب</b> — سجلات موجودة بدون حساب في القاعدة المركزية<br>'+
    '• 🧰 الصيانة · 📰 الأخبار · 🖨️ شيت الكنترول';
}

function assistStudentSchedule(){
  try{
    const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
    const grid={};
    const personal=schedule[STU_PREFIX+String(user.id)]||schedule[STU_PREFIX+dg(user.id)];
    if(personal&&Object.keys(personal).length){Object.assign(grid,personal);}
    else{
      const mine=new Set((courses||[]).filter(c=>isActive(c.status)).map(c=>nrm(c.course)));
      const og=schedule[user.grp]||{};
      for(const sl in og){if(mine.has(nrm(og[sl].course)))grid[sl]=og[sl];}
      for(const g in schedule){if(g===user.grp||isStuKey(g))continue;const gr=schedule[g]||{};for(const sl in gr){if(mine.has(nrm(gr[sl].course))&&!grid[sl])grid[sl]=gr[sl];}}
    }
    const wk=Object.keys(grid).length;
    if(!wk) return '📅 ما عندك جدول معتمد حالياً. راجع الإدارة أو افتح صفحة «الجدول».';
    const d=new Date(); const idx=d.getDay(); const isWk=(idx===5||idx===6); const dayName=DAYS[idx===0?0:(idx<=4?idx:-1)];
    let out='📅 عندك <b>'+wk+'</b> حصة بالأسبوع.';
    if(isWk){ out+='<br>اليوم عطلة نهاية الأسبوع 🕌.'; }
    else{
      const todays=Object.keys(grid).filter(sl=>sl.split('|')[0]===dayName).sort((a,b)=>(+a.split('|')[1])-(+b.split('|')[1]));
      out+= todays.length? ('<br>حصص اليوم ('+dayName+'):<br>'+todays.map(sl=>{const c=grid[sl];return '• '+esc(c.course)+' — '+periodTime(+sl.split('|')[1])+(c.room?' · '+esc(c.room):'');}).join('<br>')) : ('<br>ما عندك حصص اليوم ('+dayName+').');
    }
    return out+'<br><span style="color:var(--muted);font-size:11px">التفاصيل الكاملة في صفحة «الجدول».</span>';
  }catch(e){ return '📅 جدولك في صفحة «الجدول».'; }
}
// ---- مدرب ----

async function saveNewsForm(){
  const item={
    id:document.getElementById('nwId').value.trim(),
    title:document.getElementById('nwTitle').value.trim(),
    body:document.getElementById('nwBody').value.trim(),
    imageUrl:document.getElementById('nwImg').value.trim(),
    audience:document.getElementById('nwAud').value,
    grp:document.getElementById('nwGrp').value.trim(),
    startDate:document.getElementById('nwStart').value||'',
    endDate:document.getElementById('nwEnd').value||'',
    pinned:document.getElementById('nwPin').checked?'نعم':'لا'
  };
  if(!item.title||!item.body){showToast('العنوان والنص مطلوبان','w');return;}
  if(item.startDate&&item.endDate&&item.endDate<item.startDate){showToast('تاريخ الانتهاء قبل تاريخ البدء','w');return;}
  // ارفع صورة الخبر إن اختيرت كملف
  if(window._nwImgFile){
    showToast('جاري رفع الصورة...','i');
    try{ const up=await uploadOne(window._nwImgFile); item.imageUrl=up.img||up.url; }
    catch(e){ showToast('تعذّر رفع الصورة — تأكد من نشر الخادم','e'); return; }
  }
  item.attachments=serializeAttach(window._nwAttach||[]); // المرفقات والروابط
  showToast('جاري الحفظ...','i');
  try{
    // 🔁 خبر جديد يأخذ معرّفه من العميل — فإعادة المحاولة لا تنشره مرتين
    if(!item.id&&!item.newId)item.newId='NW-'+Date.now()+'-'+Math.floor(Math.random()*1000);
    const res=await callWrite('saveNews',item);
    if(res&&res.status==='ok'){
      showToast(item.id?'✅ تم حفظ التعديلات':'✅ تم نشر الخبر','s');
      document.getElementById('newsFormModal')?.remove();
      await loadNews();
      showAPage('news',document.getElementById('sn-news'));
    }else showToast((res&&res.msg)||'تعذّر الحفظ','e');
  }catch(e){showToast('تعذّر الاتصال بالخادم','e');}
}
async function deleteNewsItem(id){
  if(!confirm('حذف هذا الخبر نهائياً؟'))return;
  showToast('جاري الحذف...','i');
  try{
    const res=await jsonpCall({action:'deleteNews',data:JSON.stringify({id:id})});
    if(res&&res.status==='ok'){
      showToast('🗑️ تم حذف الخبر','s');
      await loadNews();
      showAPage('news',document.getElementById('sn-news'));
    }else showToast((res&&res.msg)||'تعذّر الحذف','e');
  }catch(e){showToast('تعذّر الاتصال بالخادم','e');}
}
// معامل/قاعات الأكاديمية (قابلة للتعديل)
const LABS=['قاعة التدريب','معمل الكمبيوتر','معمل الإلكترونيات','معمل النيوماتك','معمل الهيدروليك'];
let attendanceData={}, gradesData={};
let activeFilters={half:'all',letter:'all',status:'all'};

function norm(p){return String(p||'').replace(/^0/,'').trim()}
function n0(v){return String(v||'').trim()}
// قراءة رقم مرنة: تحوّل الأرقام العربية، تشيل المسافات والفواصل، وتستخرج الرقم
function num(v){
  if(v==null||v==='')return 0;
  let s=String(v).trim();
  // تحويل الأرقام العربية-الهندية إلى لاتينية
  const ar='٠١٢٣٤٥٦٧٨٩',fa='۰۱۲۳۴۵۶۷۸۹';
  s=s.replace(/[٠-٩]/g,d=>ar.indexOf(d)).replace(/[۰-۹]/g,d=>fa.indexOf(d));
  // فاصلة عربية أو عادية → نقطة عشرية · إزالة أي شيء غير رقمي
  s=s.replace(/٫/g,'.').replace(/,/g,'.').replace(/[^\d.\-]/g,'');
  const n=parseFloat(s);
  return isNaN(n)?0:n;
}

/* ⚡ حمولة الإقلاع: الخادم يرسل كل تبويبات الدور مع ردّ الدخول نفسه،
   فتُخدَم أول قراءة لكل تبويب من الذاكرة بلا أي رحلة شبكة.
   تُستهلك مرة واحدة لكل تبويب، فأي تحديث لاحق يذهب للخادم كالعادة. */
let BOOT_SHEETS=null, BOOT_AT=0;
const BOOT_TTL=90*1000;                     // حمولة الإقلاع صالحة دقيقة ونصف فقط
let REQ_FLOW_FROM_BOOT=false;
function setBootPayload(bp){
  if(!bp||!bp.sheets){ BOOT_SHEETS=null; return false; }
  if(bp.idem)SERVER_IDEM=true;
  try{ LS.setItem('bla_boot_parts',bp.parts?'1':''); }catch(e){}
  window._reqFile=!!bp.reqFile; if(bp.excOpen)setTimeout(lockExcuseFiles,6000);
  if(user&&typeof bp.mustChange!=='undefined'){ user.mustChange=!!bp.mustChange; if(user.mustChange)askNewPassword(); }
  BOOT_SHEETS=bp.sheets; BOOT_AT=Date.now();
  if(bp.flow&&bp.flow.cats)REQ_FLOW=cleanRequestFlow(bp.flow);
  if(bp.termLocks)TERM_LOCKS=bp.termLocks;
  if(typeof bp.makeupMax!=='undefined')MAKEUP_MAX_HOURS=Number(bp.makeupMax)||0;
  if(bp.acadCfg)setAcadCfg(bp.acadCfg);
  if(bp.instCfg)setInstCfg(bp.instCfg);
  if(bp.autoCfg)setAutoCfg(bp.autoCfg);
  if(typeof bp.mailOn!=='undefined')window._mailOn=!!bp.mailOn;
  REQ_FLOW_FROM_BOOT=true;   // وصلت الحمولة → لا نداء إضافي للمسار
  if(typeof bp.ai!=='undefined'){ AI_ON=!!bp.ai; AI_FROM_BOOT=true; }
  if(bp.theme)setThemeCfg(bp.theme);     // 🎉 إعداد المناسبات من الخادم → الجميع يراه
  if(bp.grel)setGradesRel(bp.grel);      // 🔒 موعد إظهار الدرجات من الخادم
  if(bp.staff&&bp.staff.length)applyStaffDir(bp.staff);
  // 🔄 هل له حساب في الدور الآخر؟ يظهر زر التنقل في «حسابي»
  if(typeof bp.alt!=='undefined')ROLE_ALT=String(bp.alt||'');
  /* 🎓 حالة المتدرب تُصحَّح في كل إقلاع — فمن دخل قبل تحديث الخادم
     بقيت نسخته بلا «الحالة» فلا يُهنَّأ بتخرّجه حتى يخرج ويدخل. */
  if(bp.me&&user&&user.role==='s'){
    let ch=false;
    ['status','gradBatch','cert','photo'].forEach(k=>{
      if(bp.me[k]!=null&&String(bp.me[k])!==String(user[k]==null?'':user[k])){ user[k]=bp.me[k]; ch=true; }
    });
    if(ch){ currentUser=user; try{LS.setItem('bla_user',JSON.stringify(user));}catch(e){} }
  }
  return true;
}
function bootTake(tab){
  if(!BOOT_SHEETS)return null;
  if(Date.now()-BOOT_AT>BOOT_TTL){ BOOT_SHEETS=null; return null; }
  if(!Object.prototype.hasOwnProperty.call(BOOT_SHEETS,tab))return null;
  const v=BOOT_SHEETS[tab];
  delete BOOT_SHEETS[tab];                  // تُستهلك مرة واحدة
  if(!Object.keys(BOOT_SHEETS).length)BOOT_SHEETS=null;
  return v||[];
}
/* نداء إقلاع واحد ثم تحميل الدور من الذاكرة — يُستعمل عند استرجاع الجلسة
   والتحديث بالخلفية، فيصير التحديث رحلة واحدة بدل خمس عشرة. */
const SESSION_ERR_RE_=/invalid_token|unauthori[sz]ed|no_token|token_expired|session_expired/i;
/* 🔄 قراءة واحدة مشتركة. بعد كل عملية كانت الصفحة تطلب ١٥ تبويباً كلٌّ على
   حدة، ومعها التحديث التلقائي يطلبها مرة ثانية: ثلاثون طلباً متزامناً على
   Apps Script (حدّه ٣٠) فيتأخر بعضها ويفشل، فلا يظهر ما حُفظ ويُقال «تعذّر
   الاتصال». الآن طلب واحد يحمل كل شيء، ومن يطلب أثناءه ينتظر نتيجته. */
let _bootP=null, _loadedEpoch=-1, _dataVer=0, _paintVer=0, _lastSig='';
async function bootThenLoad(opts){
  if(!_bootP||_bootP.ep!==_sheetEpoch||_bootP.tok!==SESSION.token){
    const o={ep:_sheetEpoch,tok:SESSION.token};
    o.p=bootLoadCore_().finally(()=>{ if(_bootP===o)_bootP=null; });
    _bootP=o;
  }
  try{ return await _bootP.p; }
  catch(e){
    const m=String(e&&e.message||'');
    if((opts&&opts.requireBoot)||m==='session'||m==='stale')throw e;
    return loadRole_();                      // الخادم بلا «boot» ⇒ تبويباً تبويباً
  }
}
function loadRole_(){ return (role==='s')?loadStudent_():(role==='t')?loadTrainer_():loadAdmin_(); }
// حمولة الدخول موجودة ⇒ منها مباشرة، وإلا فطلب واحد
function reload_(fn){ return BOOT_SHEETS?fn():bootThenLoad(); }
function loadStudent(){ return reload_(loadStudent_); }
function loadTrainer(){ return reload_(loadTrainer_); }
function loadAdmin(){ return reload_(loadAdmin_); }
// بصمة المحمَّل: يعرف بها التحديث هل الشاشة ما زالت تعرض الأقدم
function noteLoaded_(ep){
  _loadedEpoch=ep; window._lastSyncAt=Date.now();
  const s=dataSig_(); if(s!==_lastSig){ _lastSig=s; _dataVer++; }
}
function markPainted_(){ _paintVer=_dataVer; }
async function bootLoadCore_(){
  let bootOk=false, bootErr='';
  const tok=SESSION.token;
  let ep=_sheetEpoch;
  try{
    // الإقلاع قد يوقظ الشيت ويقرأ تبويبات الدور كلها؛ 25 ثانية كانت تقطعه
    // ثم تبدأ الواجهة طلبات منفصلة، فيتضاعف الانتظار وتظهر رسالة التحميل العامة.
    /* ⚡ الإدارة تقرأ كل التبويبات: نطلبها نصفين معاً. خادمٌ قديم لا يعرف
       النصفين لا يُرسل parts، فيبقى الطلب واحداً كما كان. */
    const one=part=>jsonpTo(AUTH_URL,Object.assign({action:'boot',token:SESSION.token},part?{part}:{}),60000);
    const ask=async()=>{
      if(role!=='a'||LS.getItem('bla_boot_parts')!=='1')return one();
      const [a,b]=await Promise.all([one(1),one(2)]);
      if(!a||!a.ok||a.part!==1)return a;                 // خطأ، أو خادمٌ رجع لنسخة أقدم أرسل كل شيء
      if(!b||!b.ok)return b;
      Object.assign(a.sheets,b.sheets); return a;
    };
    let d;
    try{ d=await ask(); }
    catch(e){                                // انقطاع لحظي ⇒ محاولة ثانية قبل إعلان الفشل
      if(!/network/i.test(String(e&&e.message))||SESSION.token!==tok)throw e;
      await new Promise(r=>setTimeout(r,1200)); d=await ask();
    }
    if(d&&d.error==='read_failed'){ await new Promise(r=>setTimeout(r,1500)); d=await ask(); }   // تعثّر الشيت لحظياً
    /* حُفظ شيء والقراءة في الطريق ⇒ الحمولة أقدم من الحفظ. نطلبها مرة ثانية
       بدل أن تعود الشاشة لحظياً إلى ما قبل الحفظ. */
    if(d&&d.ok&&ep!==_sheetEpoch&&SESSION.token===tok){ ep=_sheetEpoch; d=await ask(); }
    if(SESSION.token!==tok) throw new Error('stale');       // خرج أو بدّل حسابه أثناء القراءة
    if(d&&d.ok){ setBootPayload(d); bootOk=true; }
    else bootErr=String((d&&(d.error||d.msg))||'boot-failed');
  }catch(e){ if(e&&e.message==='stale')throw e; bootErr=String(e&&e.message||'network'); }
  // 🔒 الجلسة انتهت: لا فائدة من أي قراءة بعدها — يُعاد للدخول برسالة واضحة
  if(!bootOk&&SESSION_ERR_RE_.test(bootErr)) throw new Error('session');
  if(bootErr)console.warn('[boot]',bootErr);
  /* ⚠️ إن فشل نداء الإقلاع ونحن نعرض نسخة محفوظة، فلا نُشغّل محمّلات الدور:
     ستقرأ من الشبكة ورقة ورقة، وغالباً تفشل كلها فتُرجع قوائم فارغة، ثم
     يحفظها saveDataSnapshot فوق النسخة الجيدة — فتبقى الشاشة فاضية حتى
     بعد رجوع الشبكة. نتوقّف هنا ونُبقي المعروض كما هو. */
  if(!bootOk) throw new Error('boot-failed');
  const res=await loadRole_();
  noteLoaded_(ep);
  window._fromSnap=false;                 // المعروض الآن من الخادم لا من نسخة الجهاز
  return res;
}
const _sheetMemCache=new Map(), _sheetInFlight=new Map();
/* آخر قراءة ناجحة لكل تبويب: انقطاع لحظي في تبويب واحد كان يُرجع قائمة
   فارغة فيختفي الجدول أو الطلبات من الشاشة وهي سليمة في الشيت. */
const _sheetLastGood=new Map();
let _sheetEpoch=0;                        // يزيد مع كل كتابة: قراءةٌ بدأت قبلها لا تُخزَّن
const SHEET_MEM_TTL=45000;
/* 🧹 كل كتابة — من أي زر وبأي قناة — تُبطل ما قرأناه قبلها. كان الإبطال في
   callWrite وحدها، فمن حذف مقرراً أو حساباً عبر مسار آخر رآه يرجع من الذاكرة. */
function dropReadCaches_(){
  _sheetEpoch++;
  _sheetMemCache.clear(); _sheetInFlight.clear();
  BOOT_SHEETS=null; BOOT_AT=0;
  try{ staffCache=null; }catch(e){}
}
const READ_ACTIONS_=new Set(['login','boot','getSheet','ping','staffList','getReqFlow','aiStatus','aiAsk','aiPing',
  'getMailCfg','auditTail','perfProbe','sendOTP','verifyOTP','roleSwitch','systemStats','version','reqFile']);
/* كتابات تُحدِّث بالمفتاح ⇒ إعادة إرسالها آمنة. ما عداها قد يتكرّر لو أُعيد
   بعد انتهاء المهلة، لأن الخادم ربما نفّذه وتأخّر ردّه فقط. */
const IDEMPOTENT_=new Set(['saveDailyAbsence','saveAttendance','saveGrades','saveDetailGrades','saveSchedule','saveRubric',
  'setSetting','changePassword','updateCourse','saveSpecs','setUserPhoto','setCertUrl','addDelegation','updateDelegation',
  'deleteCourse','deleteUser','deleteNews','deleteAttachment','deleteLessonPrep','deleteDailyAbsence','saveReqFlow',
  'saveMailCfg','updateUser','saveTermClosure','saveCoTrainers','manageDailyTrigger','manageAutoTrigger']);
function isWriteAct_(params){
  const a=params&&params.action;
  if(!a||READ_ACTIONS_.has(a)||/^get|^list/.test(a))return false;
  if(params.dryRun||params.dry)return false;                       // معاينة لا تكتب
  return !/"dry(Run)?":(true|"1")/.test(String(params.data||''));
}
/* 🔁 رقم لكل عملية يُرسل معها. الخادم الجديد (idem) ينفّذ الرقم مرة واحدة ويعيد
   النتيجة نفسها إن وصله ثانية ⇒ أي حفظ تأخّر ردّه يُعاد بأمان بلا تكرار. */
let SERVER_IDEM=false;
function newReqId_(){ return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,12)+(newReqId_.n=(newReqId_.n||0)+1); }
function withReqId_(p){ return isWriteAct_(p)&&!p.reqId?Object.assign({},p,{reqId:newReqId_()}):p; }
function onceSafe_(p){ return SERVER_IDEM&&!!p.reqId&&p.action!=='uploadFile'; }
const _lateWrites_=new Map();             // فعلٌ انتهت مهلته قبل أن يصل ردّه
function guardWrite_(params,p){
  if(!isWriteAct_(params))return p;
  const a=params.action;
  dropReadCaches_();
  window._writeInFlight=(window._writeInFlight||0)+1;
  const end=()=>{ window._writeInFlight=Math.max(0,(window._writeInFlight||1)-1); dropReadCaches_(); };
  return p.then(r=>{
    end();
    /* ✅ كل حفظ ناجح يتبعه تحديث للشاشة — من أي زر. كان هذا لمن يحفظ عبر
       callWrite وحدها، فالحذف والتسجيل والجدول لا يظهر أثرها إلا بتحديث يدوي. */
    if(r&&(r.status==='ok'||r.ok===true)&&!/^(uploadFile|send|notify)/.test(a)){
      window._dirtySync=true; scheduleAutoRefresh_(750);
    }
    return r;
  }, e=>{
    end();
    if(e&&/abort|timeout/i.test(String(e.name||'')+String(e.message||''))&&!IDEMPOTENT_.has(a)){
      _lateWrites_.set(a,Date.now()); e.noRetry=true;
      window._dirtySync=true; scheduleAutoRefresh_(1500);      // نقرأ من الخادم ليرى هل تمّت
      try{ showToast('⏳ تأخّر ردّ الخادم وقد تكون العملية اكتملت — نحدّث البيانات الآن، تأكد قبل إعادتها','w'); }catch(_){}
    }
    throw e;
  });
}
function clearSheetMemCache(prefix){
  if(!prefix){_sheetMemCache.clear();return;}
  for(const k of _sheetMemCache.keys()){if(k.startsWith(prefix))_sheetMemCache.delete(k);}
}
async function fetchSheet(range, opts){
  opts=opts||{};
  const key=String(range||'').trim();
  const tab=key.split('!')[0].trim();
  const pre=bootTake(tab);
  if(pre){_sheetMemCache.set(key,{t:Date.now(),v:pre});_sheetLastGood.set(key,pre);return pre;}
  if(!opts.fresh){
    const hit=_sheetMemCache.get(key);
    if(hit&&(Date.now()-hit.t)<SHEET_MEM_TTL) return hit.v;
    if(_sheetInFlight.has(key)) return _sheetInFlight.get(key);
  }
  const ep=_sheetEpoch, tok=SESSION.token;
  const p=(async()=>{
    try{
      const d=await callServer(AUTH_URL,{action:'getSheet',range:range,token:SESSION.token});
      if(d&&d.ok===false){ if(SESSION_ERR_RE_.test(String(d.error||d.msg||''))) throw new Error('session'); if(d.error==='read_failed')throw new Error('read_failed'); return []; }
      const vals=(d&&d.values)||[];
      if(ep===_sheetEpoch)_sheetMemCache.set(key,{t:Date.now(),v:vals});
      if(SESSION.token===tok)_sheetLastGood.set(key,vals);
      return vals;
    }catch(e){
      if(e&&e.message!=='session'&&SESSION.token===tok&&_sheetLastGood.has(key)){
        console.warn('[sheet] آخر قراءة ناجحة لـ',key,e&&e.message);
        return _sheetLastGood.get(key);
      }
      throw e;
    }finally{ if(_sheetInFlight.get(key)===p)_sheetInFlight.delete(key); }
  })();
  _sheetInFlight.set(key,p);
  return p;
}
// ⚡ نظام كاش سريع: حفظ نسخة من البيانات محلياً للدخول الفوري في المرات القادمة
const CACHE_KEY='bla_data_snap_v2';
try{ LS.removeItem('bla_data_snap_v1'); }catch(e){}   // النسخة القديمة كانت تحوي الرموز السرية
const CACHE_TTL=6*3600*1000; // ٦ ساعات
function saveDataSnapshot(){
  if(typeof requestIdleCallback==='function'&&!window._snapImmediate){requestIdleCallback(()=>{window._snapImmediate=true;try{saveDataSnapshot();}finally{window._snapImmediate=false;}},{timeout:400});return;}
  try{
    // 🛡️ لا تستبدل نسخة جيدة بأخرى فارغة: لو فشلت القراءات ورجعت قوائم خاوية
    //    وحفظناها، لصار الدخول القادم يعرض شاشة فاضية.
    const anyData=(students&&students.length)||(allCourses&&allCourses.length)||(typeof courses!=='undefined'&&courses&&courses.length);
    if(!anyData && LS.getItem(CACHE_KEY)) return;
    if(!user)return;                            // خرج أثناء التحميل
    const noPw=a=>(a||[]).map(x=>{ if(!x||!('pw' in x))return x; const y=Object.assign({},x); delete y.pw; return y; });
    const snap={t:Date.now(),role:role,uid:user&&user.id,
      students:noPw(students), allCourses, catalog, trainersDB:noPw(trainersDB), adminsDB:noPw(adminsDB), graduates:noPw(graduates),
      courses, news, attachments, specsDB, gradeDetails,
      cfg:{acad:ACAD_CFG,inst:INST_CFG,auto:AUTO_CFG,flow:REQ_FLOW,locks:TERM_LOCKS,makeup:MAKEUP_MAX_HOURS,grel:GRADES_REL},
      absenceRows: (typeof absenceRows!=='undefined'?absenceRows:null),
      schedule:(typeof schedule!=='undefined'?schedule:null),
      rubrics:(typeof rubrics!=='undefined'?rubrics:null),
      lessonPreps:(typeof lessonPreps!=='undefined'?lessonPreps:null),
      schedConfig: (typeof schedConfig!=='undefined'?schedConfig:null),
      requests:(typeof requests!=='undefined'?requests:null),
      delegations:(typeof delegations!=='undefined'?delegations:null),
      coTrainers:(typeof coTrainers!=='undefined'?coTrainers:null),
      depExceptions:(typeof depExceptions!=='undefined'?depExceptions:null)
    };
    LS.setItem(CACHE_KEY, JSON.stringify(snap));
  }catch(e){/* التخزين ممتلئ أو غير متاح */}
}
function loadDataSnapshot(){
  try{
    const raw=LS.getItem(CACHE_KEY); if(!raw) return false;
    const s=JSON.parse(raw);
    if(!s||s.role!==role||String(s.uid||'')!==String(user&&user.id||''))return false;
    if(Date.now()-(s.t||0)>CACHE_TTL) return false;
    students=s.students||[]; allCourses=s.allCourses||[]; catalog=s.catalog||[];
    trainersDB=s.trainersDB||[]; adminsDB=s.adminsDB||[]; graduates=s.graduates||[];
    /* ⚠️ كانت هذه القوائم خارج النسخة، فيفتح المتدرب التطبيق ويقرأ «لا توجد
       مقررات» ثوانيَ حتى يصل التحديث — وللأبد إن كان بلا إنترنت. */
    courses=s.courses||[]; news=s.news||[]; attachments=s.attachments||[];
    specsDB=s.specsDB||[]; gradeDetails=s.gradeDetails||[];
    const g=s.cfg||{};
    if(g.acad)setAcadCfg(g.acad); if(g.inst)setInstCfg(g.inst); if(g.auto)setAutoCfg(g.auto);
    if(g.flow&&g.flow.cats)REQ_FLOW=cleanRequestFlow(g.flow);
    if(g.locks)TERM_LOCKS=g.locks;
    if(g.makeup!=null)MAKEUP_MAX_HOURS=Number(g.makeup)||0;
    if(g.grel)setGradesRel(g.grel);
    if(s.absenceRows && typeof absenceRows!=='undefined') buildAbsenceMaps(s.absenceRows);
    if(s.schedule    && typeof schedule    !=='undefined') schedule=s.schedule;
    if(s.rubrics     && typeof rubrics     !=='undefined') rubrics=s.rubrics;
    if(s.lessonPreps && typeof lessonPreps !=='undefined') lessonPreps=s.lessonPreps;
    if(s.schedConfig && typeof schedConfig!=='undefined')  schedConfig=s.schedConfig;
    if(s.requests && typeof requests!=='undefined')        requests=s.requests;
    if(s.delegations && typeof delegations!=='undefined')  delegations=s.delegations;
    if(s.coTrainers  && typeof coTrainers !=='undefined')  coTrainers=s.coTrainers;
    if(s.depExceptions && typeof depExceptions!=='undefined') depExceptions=s.depExceptions;
    window._fromSnap=true;                    // إلى أن يصل التحديث: لا تعديل حسابات بنسخة بلا رموز
    return true;
  }catch(e){ return false; }
}
function clearDataSnapshot(){ try{ LS.removeItem(CACHE_KEY); }catch(e){} }
/* 🔒 النسخة المحفوظة تحوي كشف المتدربين بأسمائهم وبُردهم ودرجاتهم وأعذارهم.
   وكانت تبقى في الجهاز متى أُغلق التبويب بلا «خروج» — فيقرؤها من يفتح
   المتصفح بعده بلا تسجيل دخول. الآن تُمسح عند إغلاق التبويب لحسابات
   الإدارة والمدربين (حساب المتدرب يرى بياناته هو، فنُبقي له السرعة). */
(function(){
  const wipeOnLeave=()=>{ try{ if(typeof role!=='undefined'&&(role==='a'||role==='t'))clearDataSnapshot(); }catch(e){} };
  window.addEventListener('pagehide',wipeOnLeave);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden')wipeOnLeave(); });
})();
/* ⚡ هل عندنا نسخة صالحة لهذا المستخدم قبل أن يسجّل الدخول؟
   إن كانت موجودة، نطلب من الخادم «تحقّق فقط» بلا حزمة البيانات — فيرجع الرد
   في جزء من ثانية بدل ثوانٍ، وتظهر المنصة من النسخة المحفوظة فوراً،
   والبيانات تُحدَّث بالخلفية. (نقرأ الترويسة فقط، لا نفكّ النسخة كلها.) */
function snapshotFresh(r,uid){
  try{
    const raw=LS.getItem(CACHE_KEY); if(!raw) return false;
    // الترويسة في أول ٢٠٠ حرف: {"t":…,"role":"a","uid":"1001",…
    const head=raw.slice(0,240);
    const mt=head.match(/"t":(\d+)/), mr=head.match(/"role":"([^"]*)"/), mu=head.match(/"uid":"?([^",}]*)"?/);
    if(!mt||!mr||!mu) return false;
    if(mr[1]!==r) return false;
    if(String(mu[1]||'').replace(/[^0-9]/g,'')!==String(uid||'').replace(/[^0-9]/g,'')) return false;
    return (Date.now()-(+mt[1]||0)) <= CACHE_TTL;
  }catch(e){ return false; }
}
/* يعرض المنصة فوراً من النسخة المحفوظة ثم يحدّثها بصمت.
   يُرجع true إن نجح العرض الفوري. */
function enterFromSnapshot(){
  if(!loadDataSnapshot()) return false;
  finishLogin();
  setTimeout(()=>{
    bootThenLoad({requireBoot:true})
      .then(()=>{ afterBackgroundLoad_(); })
      .catch(e=>{
        if(e&&e.message==='stale')return;
        if(e&&e.message==='session'){ sessionExpired_(); return; }
        // فشل التحديث: البيانات المعروضة من النسخة المحفوظة — قُل له بدل أن يظن أنها حيّة
        try{ showToast('⚠️ تعذّر تحديث البيانات — المعروض من آخر نسخة محفوظة','w'); }catch(_){}
      });
  },60);
  return true;
}

/* بعد تحديث الخلفية: نُعيد رسم الصفحة التي هو عليها — كان البناء الكامل يرميه
   إلى الرئيسية ويمسح ما كتبه لو سبق التحديثَ بلمسة. */
function afterBackgroundLoad_(){
  if(_loadedEpoch===_sheetEpoch)window._dirtySync=false; else if(window._dirtySync)scheduleAutoRefresh_(600);
  if(isUserEditingOrModalOpen()){ window._pendingRepaint=true; return; }
  window._pendingRepaint=false;
  try{ repaintCurrentPageQuiet(); }catch(e){ console.warn('[repaint]',e&&e.message); }
}
/* 🔒 انتهت الجلسة على الخادم: خروج نظيف برسالة. وإن كان في يده كتابة لم تُحفظ
   نُنبّهه ولا نمسحها — ينسخها ثم يخرج. */
let _sessWarnAt=0;
function sessionExpired_(){
  if(!user)return;
  if(hasUnsavedAny_()){
    if(Date.now()-_sessWarnAt>60000){ _sessWarnAt=Date.now();
      showToast('🔒 انتهت جلستك — انسخ ما كتبته ثم سجّل خروجاً ودخولاً ليُحفظ','e'); }
    return;
  }
  doLogout();
  const eb=document.getElementById('errBox');
  if(eb){ eb.style.display='block'; eb.textContent='🔒 انتهت جلستك — سجّل الدخول مرة أخرى.'; }
}
window.sessionExpired_=sessionExpired_;

/* ===== قناة Apps Script الداخلية =====
   داخل Index تُنقل الطلبات عبر google.script.run بدلاً من إرسالها من
   script.googleusercontent.com إلى /exec. النسخة الخارجية تبقى على HTTP/JSONP.
   الخادم يعيد استخدام doGet/doPost نفسيهما، فلا تتغير التوكنات أو الصلاحيات. */
function hasNativeApi(method){
  try{
    if(typeof google==='undefined'||!google.script||!google.script.run)return false;
    return !method||typeof google.script.run[method]==='function';
  }catch(e){ return false; }
}
function nativeApiCall(method,params,ms){
  return new Promise((resolve,reject)=>{
    if(!hasNativeApi(method)){reject(new Error('native-unavailable'));return;}
    let settled=false;
    const timer=setTimeout(()=>{
      if(settled)return;
      settled=true;
      reject(new Error('timeout'));
    },ms||15000);
    const ok=d=>{
      if(settled)return;
      settled=true;clearTimeout(timer);resolve(d);
    };
    const fail=e=>{
      if(settled)return;
      settled=true;clearTimeout(timer);
      reject(new Error(String(e&&e.message||'native-'+method)));
    };
    try{
      const runner=google.script.run.withSuccessHandler(ok).withFailureHandler(fail);
      runner[method](params||{});
    }catch(e){fail(e);}
  });
}

/* ===== كتابة آمنة: POST أولاً، وJSONP احتياطاً للحمولات القصيرة فقط =====
   ⚠️ JSONP يرسل البيانات داخل الرابط، والنص العربي يتضخّم ٦ أضعاف بعد
   الترميز (حرف واحد = 9 بايت). تحضير درس مكتوب بجدّية يتجاوز حدّ الرابط
   (~8000 حرف) فيفشل الطلب ويظهر «تعذّر الحفظ» — بينما POST بلا حدّ. */
const JSONP_MAX_DATA = 5500;
/* ✂️ أفعالٌ تُجزَّأ بأمان: كلٌّ منها يُحدِّث صفاً بمفتاحه (رقم المتدرب +
   المقرر + التاريخ + الترم)، فإعادة إرسال السجل نفسه تُحدِّثه ولا تُكرّره.
   ⚠️ لا تُضف فعلاً هنا قبل التأكد أن الخادم يُحدِّث بالمفتاح لا يُلحق. */
const CHUNKABLE_=['saveDailyAbsence','saveAttendance','saveGrades','saveDetailGrades'];
let WRITE_POST_OK=false;      // هل نجحت كتابةٌ واحدة عبر POST في هذه الجلسة؟
/* 🩺 لماذا فشلت الكتابة؟ كان الجواب دائماً «البيانات أطول من أن تُرسل»،
   وهو عَرَضٌ لا سبب: الحمولة طالت فقط لأن POST سقط أولاً. السبب الأشيع
   بعد «New deployment»: «Who has access» ليست Anyone، فيُحوَّل الطلب إلى
   صفحة دخول جوجل ويسقط بسبب CORS — بينما القراءة عبر <script> تنجح لأن
   المتصفح مسجَّلٌ أصلاً، فيبدو النظام سليماً والكتابة وحدها معطَّلة. */
function writeFailHint(e){
  if(navigator.onLine===false)return 'جهازك غير متصل بالإنترنت — ما كتبته باقٍ على الشاشة، أعد الحفظ عند رجوع الاتصال';
  const m=String((e&&e.message)||e||'').slice(0,60);
  if(/abort|timeout/i.test(m))return 'استغرق الإرسال وقتاً أطول من المعتاد — تأكد من اتصال الإنترنت وحاول مجدداً';
  if(/fetch|network|cors|typeerror|parse|http-(30[12]|40[13])/i.test(m)){
    return 'تعذّر إتمام الطلب مؤقتاً — تحقق من اتصال الإنترنت وحاول مرة أخرى';
  }
  return 'تعذّر إتمام الطلب مؤقتاً — تحقق من الاتصال وحاول مجدداً';
}
function writeBlockedBanner(det){
  // معطّل بناءً على طلب الإدارة حتى لا تظهر أي رسائل تقنية للمستخدمين
  return;
}
window._writeInFlight = window._writeInFlight || 0;
function _afterWriteResult(r, opts){
  if (r && (r.status === 'ok' || r.ok === true)){
    clearAllClientCaches();
    window._dirtySync = true;
    if (opts && opts._sent) markSavedByPayload_(opts._sent);
    if (!(opts && opts.noAutoRefresh) && typeof scheduleAutoRefresh_ === 'function'){
      scheduleAutoRefresh_(opts && opts.refreshDelay != null ? opts.refreshDelay : 750);
    }
  }
  return r;
}
function isBusyReply_(r){
  return !!(r&&r.status==='error'&&/\block(ed|ing)?\b|\bbusy\b|مشغول|simultaneous/i.test(String(r.msg||'')+' '+String(r.hint||'')));
}
async function callWrite(action, payload, opts){
  opts = opts || {};
  if (opts.dry){                                // معاينة: تقرأ ولا تغيّر شيئاً ⇒ لا تحديث بعدها
    const p=Object.assign({token:SESSION.token, action:action, dry:true}, payload);
    try{ return await postJSONRead(SCRIPT_URL, p, 45000); }
    catch(e){ return await jsonpCall({action:action, dry:'1', data:JSON.stringify(payload.records||payload)})
      .catch(()=>({status:'error', msg:'تعذّر الاتصال بالخادم', hint:writeFailHint(e)})); }
  }
  window._writeInFlight = (window._writeInFlight || 0) + 1;
  clearSheetMemCache();
  const body = withReqId_(Object.assign({token:SESSION.token, action:action}, payload));
  opts = Object.assign({}, opts, {_sent:payload});
  let lastErr = null;
  try{
    try{
      const hasFile = !!(body.fileData || (Array.isArray(body.records) && body.records.some(x=>x&&x.fileData)));
      const postMs = opts.postMs || (hasFile || action==='uploadFile' || action==='addRequest' ? 90000 : 45000);
      const r = await postJSONRead(SCRIPT_URL, body, postMs);
      if (r){ WRITE_POST_OK=true; document.getElementById('writeWarn')?.remove(); return _afterWriteResult(r, opts); }
    }catch(e){
      lastErr = e;
      if (e && e.noRetry){                      // ربما نُفِّذ فعلاً — لا نرسله مرتين
        window._dirtySync = true; scheduleAutoRefresh_(1500);
        return {status:'error', msg:'timeout', hint:'تأخّر ردّ الخادم وقد يكون الحفظ تمّ — سنحدّث البيانات الآن، تأكد قبل إعادة الحفظ'};
      }
    }
    // الاحتياطي: الرابط محدود الطول، فالحمولة الطويلة تُرسَل على دفعات
    const recs = payload && payload.records;
    const data = JSON.stringify(recs || payload);
    if (encodeURIComponent(data).length > JSONP_MAX_DATA){
      if (Array.isArray(recs) && recs.length>1 && CHUNKABLE_.indexOf(action)>-1)
        return _afterWriteResult(await writeChunked(action, recs, lastErr), opts);
      return {status:'error', msg:'تعذّر الاتصال بالخادم', hint:writeFailHint(lastErr)};
    }
    try{
      const jr = await (opts.jsonpMs ? jsonpTo(SCRIPT_URL, {token:SESSION.token, action:action, data:data, reqId:body.reqId}, opts.jsonpMs) : jsonpCall({action:action, data:data, reqId:body.reqId}));
      return _afterWriteResult(jr, opts);
    }catch(e2){ return {status:'error', msg:'تعذّر الاتصال بالخادم', hint:writeFailHint(lastErr||e2)}; }
  }finally{
    window._writeInFlight = Math.max(0, (window._writeInFlight || 1) - 1);
  }
}
/* ✂️ تقسيم السجلات إلى دفعاتٍ يسعها الرابط. كانت الحمولة الطويلة تُرفض
   كلياً فيضيع تحضير يومٍ كامل؛ الآن تصل على دفعات، وإن انقطعت في
   المنتصف أخبرنا كم وصل حتى لا يُعاد كل شيء على عمياء. */
async function writeChunked(action, recs, lastErr){
  const enc=a=>encodeURIComponent(JSON.stringify(a)).length;
  const parts=[]; let cur=[];
  for(const r of recs){
    if(enc([r])>JSONP_MAX_DATA)                  // سجلٌ مفردٌ أكبر من الحدّ
      return {status:'error', msg:'تعذّر الاتصال بالخادم', hint:writeFailHint(lastErr)};
    cur.push(r);
    if(enc(cur)>JSONP_MAX_DATA){ cur.pop(); parts.push(cur); cur=[r]; }
  }
  if(cur.length)parts.push(cur);
  let done=0, err=null;
  for(const part of parts){
    try{
      const r=await jsonpCall({action:action, data:JSON.stringify(part)});
      if(r&&r.status&&r.status!=='ok'){ err=r; break; }
      done+=part.length;
    }catch(e){ err={status:'error', msg:'تعذّر الاتصال بالخادم', hint:writeFailHint(lastErr||e)}; break; }
  }
  if(err)return Object.assign({},err,{hint:String(err.hint||'')+
    (done?` — وصل ${done} من ${recs.length} سجلاً؛ أعد الحفظ ليكتمل الباقي (المحفوظ لا يتكرّر)`:'')});
  return {status:'ok', chunked:parts.length, records:done};
}
window.callWrite=callWrite; window.writeChunked=writeChunked; window.writeFailHint=writeFailHint;

// ===== قراءة عامة: القناة الداخلية أولاً، وJSONP للنسخة الخارجية =====
function jsonpCall(params){ params=withReqId_(params); return withRetry(()=>jsonpCallOnce(params),2); }
function jsonpCallOnce(params){
  params=Object.assign({token:SESSION.token},params);
  const wr=isWriteAct_(params);
  /* الكتابة نفسها انتهت مهلتها عبر POST قبل لحظات ⇒ قد تكون نُفِّذت.
     إعادة إرسالها من هنا كانت تُسجّل المتدرب مرتين. */
  if(wr&&!IDEMPOTENT_.has(params.action)&&Date.now()-(_lateWrites_.get(params.action)||0)<5000){
    const e=new Error('timeout'); e.noRetry=true; return Promise.reject(e);
  }
  return jsonpTo(SCRIPT_URL,params,wr?45000:25000);
}
// 🤖 نداء الذكاء: مهلة أطول وبلا إعادة محاولة حتى لا نستهلك الحصة مرتين
function jsonpAi(params,ms){
  params=Object.assign({token:SESSION.token},params);
  return jsonpTo(SCRIPT_URL,params,ms||60000);
}
function jsonpTo(url,params,ms){ return guardWrite_(params,jsonpTo_(url,params,ms)); }
function jsonpTo_(url,params,ms){
  if(hasNativeApi('nativeGet'))return nativeApiCall('nativeGet',params,ms||10000);
  return new Promise((resolve,reject)=>{
    const cb='cb_'+Date.now()+'_'+(jsonpTo.n=(jsonpTo.n||0)+1);
    // الافتراضي 10 ثوانٍ · الدخول يمررها أطول لأن أول طلب يوقظ خادم Apps Script
    // (إقلاع بارد) وقد يتأخر كثيراً على شبكة الجوال
    const timer=setTimeout(()=>{delete window[cb];document.getElementById('jsonp_'+cb)?.remove();reject(new Error('timeout'));},ms||10000);
    window[cb]=(d)=>{clearTimeout(timer);delete window[cb];document.getElementById('jsonp_'+cb)?.remove();resolve(d);};
    const qs=Object.entries(params).map(([k,v])=>k+'='+encodeURIComponent(v==null?'':v)).join('&');
    const sc=document.createElement('script');
    sc.id='jsonp_'+cb; sc.src=url+'?'+qs+'&callback='+cb;
    sc.onerror=()=>{clearTimeout(timer);delete window[cb];document.getElementById('jsonp_'+cb)?.remove();reject(new Error('network'))};
    document.head.appendChild(sc);
  });
}
// مسار بديل يعتمد fetch لقراءة GET من Google Apps Script — أوثق على Safari/iOS
async function fetchGet(url,params){
  const qs=Object.entries(params).map(([k,v])=>k+'='+encodeURIComponent(v==null?'':v)).join('&');
  const ctl=('AbortController' in window)?new AbortController():null;
  const to=setTimeout(()=>ctl&&ctl.abort(),12000);
  try{
    const r=await fetch(url+'?'+qs,{method:'GET',redirect:'follow',signal:ctl?ctl.signal:undefined,cache:'no-store'});
    clearTimeout(to);
    if(!r.ok) throw new Error('http-'+r.status);
    const t=await r.text();
    // قد يعود الرد ك JSON مباشر أو ملفوفاً بـ JSONP callback
    const j=t.trim();
    if(j.startsWith('{')||j.startsWith('[')) return JSON.parse(j);
    const m=j.match(/^[^(]+\(([\s\S]*)\)\s*;?\s*$/);
    if(m) return JSON.parse(m[1]);
    throw new Error('parse');
  }catch(e){ clearTimeout(to); throw e; }
}
// إعادة المحاولة تلقائياً عند فشل الطلب (شبكة/ذروة) — مع تأخّر بسيط متزايد
async function withRetry(fn,tries){
  tries=tries||2; let last;
  for(let i=0;i<tries;i++){
    try{return await fn();}
    catch(e){ last=e; if(e&&e.noRetry)break; if(i<tries-1) await new Promise(r=>setTimeout(r,450*(i+1))); }
  }
  throw last;
}
// إرسال POST يقرأ الرد (لتسجيل الدخول: الرمز يذهب في الـ body وليس في الرابط)
function postJSONRead(url,params,msTimeout){
  /* الشيت الكبير يكتب في أكثر من ١٢ ثانية: كانت المهلة تنتهي والخادم ما زال
     يحفظ، فيُقال «تعذّر الحفظ» ويُعاد الإرسال. */
  if(!msTimeout)msTimeout=isWriteAct_(params)?(params.fileData?90000:45000):25000;
  params=withReqId_(params);
  return guardWrite_(params,postRetry_(url,params,msTimeout));
}
/* انقطاع لحظي أو صفحة خطأ عابرة من Google ⇒ محاولة ثانية صامتة قبل أي رسالة،
   لما تَأمن إعادته فقط: قراءة، أو كتابة تُحدِّث بالمفتاح. الدخول ورمز التحقق
   والتسجيل الجديد لا تُعاد، والمهلة المنتهية لا تُعاد. */
async function postRetry_(url,params,ms){
  const a=String(params&&params.action||''), wait=t=>new Promise(r=>setTimeout(r,t));
  let r;
  try{ r=await postJSONRead_(url,params,ms); }
  catch(e){
    const late=/abort|timeout/i.test(e&&(e.name+' '+e.message)), once=onceSafe_(params);
    if(navigator.onLine===false||(late?!once:!(once||IDEMPOTENT_.has(a)||/^get|^list|^boot$/.test(a))))throw e;
    if(late)showToast('⏳ الخادم بطيء الآن — نكمل الحفظ، لا تُعد الضغط','i');
    await wait(1000);
    r=await postJSONRead_(url,params,ms);
  }
  /* الخادم مشغول بحفظ شخص آخر (قفل الكتابة) ⇒ رفضٌ لم يُنفَّذ، فالإعادة آمنة */
  for(let i=0;i<3&&isBusyReply_(r)&&isWriteAct_(params);i++){ await wait(1500*(i+1)); r=await postJSONRead_(url,params,ms); }
  return r;
}
async function postJSONRead_(url,params,msTimeout){
  if(hasNativeApi('nativePost'))return nativeApiCall('nativePost',params,msTimeout||12000);
  const ctl=('AbortController' in window)?new AbortController():null;
  const to=setTimeout(()=>ctl&&ctl.abort(),msTimeout||12000);
  try{
    const r=await fetch(url,{method:'POST',redirect:'follow',cache:'no-store',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(params),signal:ctl?ctl.signal:undefined});
    clearTimeout(to);
    if(!r.ok)throw new Error('http-'+r.status);
    const t=(await r.text()).trim();
    if(t.startsWith('{')||t.startsWith('['))return JSON.parse(t);
    const m=t.match(/^[^(]+\(([\s\S]*)\)\s*;?\s*$/);
    if(m)return JSON.parse(m[1]);
    throw new Error('parse');
  }catch(e){clearTimeout(to);throw e;}
}
// JSONP هو الطريقة الأساسية الموثوقة (يعمل على كل الأجهزة ولا يتأثر بحظر CORS)
// وهو سريع: يرد فوراً عند نجاح الخادم؛ المهلة الطويلة تنطبق فقط عند الفشل الحقيقي.
// fetch مجرد احتياطي أخير (نادراً ما ينجح على GitHub Pages بسبب CORS).
// مع إعادة محاولة تلقائية لتجاوز فشل لحظي وقت الذروة.
async function callServer(url,params){
  try{
    return await withRetry(()=>jsonpTo(url,params,isWriteAct_(params)?45000:20000),2);
  }catch(e){
    // داخل HtmlService لا نرجع إلى شبكة خارجية بعد فشل القناة الداخلية.
    if(hasNativeApi())throw e;
    console.warn('[JSONP failed → trying fetch]', e&&e.message);
    return await withRetry(()=>fetchGet(url,params),2);
  }
}

// ===== التحقق بخطوتين (2FA) — أول مرة لكل جهاز =====
// مُعرّف فريد للجهاز (يُحفظ في المتصفح)
function getDeviceId(){
  let id=LS.getItem('bla_device_id');
  if(!id){id='dev_'+Date.now()+'_'+Math.random().toString(36).slice(2,10);LS.setItem('bla_device_id',id);}
  return id;
}
// هل هذا الجهاز موثوق لهذا المستخدم؟
function isDeviceTrusted(userId){
  try{
    const trusted=JSON.parse(LS.getItem('bla_trusted_devices')||'{}');
    return trusted[String(userId)]===getDeviceId();
  }catch(e){return false;}
}
// حفظ الجهاز كموثوق لهذا المستخدم
function trustDevice(userId){
  try{
    const trusted=JSON.parse(LS.getItem('bla_trusted_devices')||'{}');
    trusted[String(userId)]=getDeviceId();
    LS.setItem('bla_trusted_devices',JSON.stringify(trusted));
  }catch(e){}
}
// إرسال رمز التحقق لإيميل المستخدم
async function sendOTP(userId,email,name){
  return jsonpCall({action:'sendOTP',uid:userId,email:email,name:name||''});
}
// التحقق من الرمز
async function verifyOTP(userId,code){
  /* التوكن المعلّق يُمرَّر ليُبدَّل بكاملٍ عند صحّة الرمز */
  return jsonpTo(AUTH_URL,{action:'verifyOTP',uid:userId,code:code,token:SESSION.token},15000);
}

// ===== ROLE =====
function setRole(r,btn){
  if(['s','t','a'].indexOf(r)<0)return;
  role=r;
  document.querySelectorAll('.rtab').forEach(b=>b.className='rtab');
  btn.classList.add('r'+r);
  const lb=document.getElementById('idLbl');
  const lb2=document.getElementById('lbtn');
  const inp=document.getElementById('inpId');
  if(r==='s'){lb.textContent='الرقم الأكاديمي';inp.placeholder='أدخل رقمك الأكاديمي';lb2.className='lbtn bs'}
  else if(r==='t'){lb.textContent='الرقم الوظيفي';inp.placeholder='أدخل رقمك الوظيفي';lb2.className='lbtn bt'}
  else{lb.textContent='اسم المستخدم';inp.placeholder='أدخل اسم المستخدم';lb2.className='lbtn ba'}
  // الرقم الأكاديمي/الوظيفي أرقام → لوحة مفاتيح رقمية · اسم المستخدم حروف
  if(r==='a'){ inp.setAttribute('inputmode','text'); inp.removeAttribute('pattern'); }
  else { inp.setAttribute('inputmode','numeric'); inp.setAttribute('pattern','[0-9]*'); }
  // ⭐ نظّف حالة التحميل عند اختيار الدور (احتياط إضافي)
  lb2.disabled=false;
  const _ldg=document.getElementById('ldg'); if(_ldg)_ldg.style.display='none';
}

// ===== LOGIN =====
/* ⚡ إيقاظ الخادم مسبقاً: Apps Script ينام بين الاستعمالات، وأول نداء يوقظه
   فيضيع ٣–٨ ثوانٍ من وقتك وأنت واقف على زر الدخول. نرسل نداء «ping» خفيف
   (لا يفتح الشيت ولا يحتاج توكن) أول ما تُفتح الصفحة وعند بدء الكتابة،
   فيكون الخادم صاحياً لحظة الضغط على «دخول المنصة». */
let WARM_AT=0, WARM_PENDING=false;
function warmServer(){
  if(WARM_PENDING)return;
  if(Date.now()-WARM_AT < 45000)return;      // صاحٍ أصلاً — لا تُزعجه
  WARM_PENDING=true;
  const done=r=>{WARM_PENDING=false;WARM_AT=Date.now();buildSeen(r);};
  jsonpTo(AUTH_URL,{action:'ping'},9000).then(done).catch(()=>{WARM_PENDING=false;});
}
/* 🏷️ بصمة النشر — لماذا؟ لأن ملفّين يُنشران في مكانين: الصفحة على
   GitHub Pages و Code.gs في Apps Script. حين يُنشر أحدهما دون الآخر
   تبقى أعطالٌ مُصلَحةٌ ظاهرة، ولا شيء في الواجهة يقول السبب. الآن
   يقارن العميل بصمته ببصمة الخادم ويقولها صراحةً.
   ⚠️ ارفع الرقمين معاً عند كل تعديل جوهري. */
const CLIENT_BUILD='2027-01-02.1';
let SERVER_BUILD=null;
function buildSeen(r){
  try{
    SERVER_BUILD=(r&&r.build)?String(r.build):'';
    buildBanner();
  }catch(e){}
}
function buildProbe(){
  try{ jsonpTo(AUTH_URL,{action:'ping'},9000).then(buildSeen).catch(()=>{}); }catch(e){}
}
/* للإدارة وحدها: هي من ينشر الخادم، وغيرها لا يملك حلّاً لهذا التنبيه */
function buildBanner(){
  if(SERVER_BUILD===null)return;                       // ما وصل ردّ بعد
  if(!user||user.role!=='a'){ document.getElementById('buildWarn')?.remove(); return; }
  if(SERVER_BUILD===CLIENT_BUILD){                      // متطابقان — أزل أي تنبيهٍ سابق
    const old=document.getElementById('buildWarn'); if(old)old.remove(); return;
  }
  try{ if(LS.getItem('bla_build_hide')===CLIENT_BUILD+'|'+SERVER_BUILD)return; }catch(e){}
  const serverOld=!SERVER_BUILD||SERVER_BUILD<CLIENT_BUILD;
  const msg=serverOld
    ? '⚠️ <b>الخادم المنشور نسخته قديمة</b><div>بعض الإصلاحات لا تعمل حتى تنشر آخر Code.gs من Apps Script: نشر ← إدارة عمليات النشر ← ✏️ ← إصدار جديد ← نشر</div>'
    : '⚠️ <b>الصفحة المفتوحة نسختها قديمة</b><div>حدّث الصفحة. إن بقي التنبيه فالملفات الجديدة لم تُنشر بعد</div>';
  const det=`نسخة الصفحة ${esc(CLIENT_BUILD)} · نسخة الخادم ${esc(SERVER_BUILD||'بلا بصمة (قديمة)')}`;
  topBanner('buildWarn',msg,det,()=>{try{LS.setItem('bla_build_hide',CLIENT_BUILD+'|'+SERVER_BUILD);}catch(e){}});
}
/* شريطٌ أعلى محتوى الصفحة: للأعطال التي تعطّل العمل ولا تكفيها رسالةٌ
   عابرة تختفي بعد ثلاث ثوانٍ قبل أن يقرأها أحد. */
function topBanner(id,msg,det,onHide){
  let host=document.getElementById('topBanners');
  if(!host){
    host=document.createElement('div');
    host.id='topBanners';
    /* داخل الصفحة فوق المحتوى: كان ثابتاً فوق الشريط العلوي فيغطي الجرس والقائمة */
    const mc=document.getElementById('mcontent');
    if(mc)mc.parentElement.before(host); else document.body.prepend(host);
  }
  document.getElementById(id)?.remove();
  const d=document.createElement('div');
  d.id=id; d.setAttribute('role','alert');
  d.style.cssText='background-color:#7a1d10;background-image:linear-gradient(135deg,#8a2416,#5e160c);'+
    'color:#fff;padding:10px 14px;font-size:13px;line-height:1.7;box-shadow:0 2px 14px rgba(0,0,0,.45);'+
    'display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;border-bottom:1px solid rgba(255,255,255,.14)';
  d.innerHTML=`<div style="flex:1 1 260px">${msg}${det?`<div style="opacity:.8;font-size:11px;margin-top:3px">${det}</div>`:''}</div>`+
    `<button type="button" id="${id}X" style="background:rgba(255,255,255,.16);color:#fff;border:none;`+
    `border-radius:8px;padding:6px 12px;cursor:pointer;font-size:12px;font-weight:700">إخفاء</button>`;
  host.appendChild(d);
  d.querySelector('#'+id+'X').onclick=()=>{ try{onHide&&onHide();}catch(e){} d.remove(); };
  return d;
}
/* ═══════ 🔄 تحديث بيانات الصفحة — من أي صفحة ═══════
   كانت البيانات تُقرأ عند الدخول وحده: تعدّل شيئاً من جهازٍ آخر أو من
   الشيت مباشرةً فلا تراه إلا بخروجٍ ودخول. زرٌّ واحد في الشريط العلوي
   يعيد القراءة ثم يرسم الصفحة الحالية نفسها — بلا فقدان مكانك. */
let REFRESH_BUSY=false;
let _SILENT_SYNC_BUSY=false;
let _AUTO_SYNC_TIMER=null;
window._lastSyncAt = window._lastSyncAt || Date.now();
window._dirtySync = false;
window._pendingRepaint = false;

function clearAllClientCaches(){
  try{ clearSheetMemCache(); }catch(e){}
  try{ BOOT_SHEETS=null; BOOT_AT=0; }catch(e){}
  try{ clearDataSnapshot(); }catch(e){}
  try{ _gradArc=null; _gradArcErr=''; }catch(e){}
  try{ delete window._chStartMs; }catch(e){}
}
window.clearAllClientCaches=clearAllClientCaches;

/* ===== هل في يد المستخدم عملٌ لم يُحفظ؟ =====
   التحديث التلقائي يعيد رسم الصفحة. كان يفحص الحقل المُركَّز وحده، فمن كتب
   درجات عشرين متدرباً ثم لمس أي مكان مسحها التحديث؛ ولا يرى النوافذ لأنه
   يبحث عن أصناف (.show) لا تُستعمل ويعتمد offsetParent الذي يساوي null
   دائماً للعناصر المثبّتة. */
const OVERLAY_SEL_='.modal-overlay,.mbg,.acct-ov,[role="dialog"],[aria-modal="true"],#tvMode,#otp-wrap,#otp-modal,#rubModal';
const _touchedCtl_=new WeakSet();
function isShown_(el){
  if(!el||!el.isConnected||!el.getClientRects().length)return false;
  const cs=getComputedStyle(el);
  return cs.display!=='none'&&cs.visibility!=='hidden'&&cs.pointerEvents!=='none';   // لا الشفافية: النافذة تبدأ من ٠ وهي تظهر
}
function anyOverlayOpen_(){
  for(const m of document.querySelectorAll(OVERLAY_SEL_))if(isShown_(m))return true;
  // النوافذ المبنية بأنماط سطرية بلا صنف: ابنٌ مباشر لـbody يغطي الشاشة
  for(const m of document.body.children){
    if(m.id==='splash'||m.id==='loginPage'||m.id==='appShell'||!m.getClientRects().length)continue;
    if(getComputedStyle(m).position!=='fixed')continue;
    const b=m.getBoundingClientRect();
    if(b.width>=innerWidth*.9&&b.height>=innerHeight*.9&&isShown_(m))return true;
  }
  return false;
}
// حقول البحث والتصفية تغيّر العرض ولا تُدخل بيانات
function isFilterCtl_(el){
  if(el.type==='search'||el.closest('.list-search,[data-nodirty]')||/^adminReq/.test(el.id||''))return true;
  const s=(el.id||'')+' '+(el.className||'')+' '+(el.getAttribute('placeholder')||'')+' '
    +(el.getAttribute('oninput')||'')+' '+(el.getAttribute('onchange')||'')+' '+(el.getAttribute('onkeyup')||'');
  return /filter|search|sort|ابحث|بحث|show[AST]Page|half|term-?sel/i.test(s);
}
function ctlChanged_(el){
  const t=(el.type||'').toLowerCase();
  if(t==='checkbox'||t==='radio')return el.checked!==el.defaultChecked;
  if(t==='file')return !!(el.files&&el.files.length);
  if(el.tagName==='SELECT'){
    let hasDef=false;
    for(const o of el.options){ if(o.defaultSelected)hasDef=true; }
    return hasDef?[...el.options].some(o=>o.selected!==o.defaultSelected):el.selectedIndex>0;
  }
  return el.value!==el.defaultValue;
}
function hasUnsaved_(){
  try{
    const mc=document.getElementById('mcontent'); if(!mc)return false;
    if(mc.querySelector('[data-dirty="1"]'))return true;
    for(const el of mc.querySelectorAll('input,textarea,select'))
      if(_touchedCtl_.has(el)&&!isFilterCtl_(el)&&ctlChanged_(el))return true;
  }catch(e){}
  return false;
}
// يشمل الجدول المعدَّل: يعيش في الذاكرة لا في الصفحة، فلا يمنع إعادة الرسم لكنه يضيع بالإغلاق
function hasUnsavedAny_(){ return hasUnsaved_()||(typeof _schedDirty!=='undefined'&&_schedDirty)
  ||(typeof attMarks!=='undefined'&&Object.keys(attMarks).length>0)||Object.keys(gradesData||{}).length>0; }
// بعد حفظٍ ناجح: ما في الحقول صار هو المحفوظ
function markSaved_(root){
  const r=typeof root==='string'?document.querySelector(root):(root||document.getElementById('mcontent'));
  if(!r)return;
  r.querySelectorAll('input,textarea,select').forEach(markCtlSaved_);
  r.querySelectorAll('[data-dirty="1"]').forEach(x=>x.removeAttribute('data-dirty'));
}
function markCtlSaved_(el){ _touchedCtl_.delete(el); }
// كتابة ناجحة تحمل قيمة الحقل نفسها ⇒ الحقل محفوظ
function markSavedByPayload_(payload){
  try{
    const mc=document.getElementById('mcontent'); if(!mc)return;
    const vals=new Set(); let n=0;
    (function walk(v){ if(v==null||n>20000)return; n++;
      if(typeof v==='object'){ Object.values(v).forEach(walk); return; }
      vals.add(String(v).trim()); })(payload);
    mc.querySelectorAll('input,textarea,select').forEach(el=>{
      if(!_touchedCtl_.has(el))return;
      const t=(el.type||'').toLowerCase();
      if(t==='checkbox'||t==='radio'||t==='file'||vals.has(String(el.value).trim()))markCtlSaved_(el);
    });
  }catch(e){}
}
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{
  const el=e.target;
  if(el&&el.matches&&el.matches('input,textarea,select')&&el.closest('#mcontent'))_touchedCtl_.add(el);
},true));
window.addEventListener('beforeunload',e=>{
  if(typeof user!=='undefined'&&user&&hasUnsavedAny_()){ e.preventDefault(); e.returnValue=''; }
});
window.hasUnsaved_=hasUnsaved_; window.markSaved_=markSaved_;

function isUserEditingOrModalOpen(){
  try{
    if(anyOverlayOpen_()||hasUnsaved_())return true;
    const ae=document.activeElement;
    const mc=document.getElementById('mcontent');
    if(ae && mc && mc.contains(ae)){
      const tag=(ae.tagName||'').toUpperCase();
      if(tag==='TEXTAREA'||tag==='SELECT'||ae.isContentEditable) return true;
      if(tag==='INPUT'){
        const tp=(ae.type||'text').toLowerCase();
        if(['button','submit','reset','checkbox','radio'].indexOf(tp)===-1) return true;
      }
    }
  }catch(e){}
  return false;
}
/* بصمة ما يُعرض: لو لم يتغيّر شيء على الخادم فلا داعي لإعادة رسم الصفحة
   تحت يد المستخدم كل مرة (كانت تطوي القوائم المفتوحة بلا سبب). */
function dataSig_(){
  try{
    const s=JSON.stringify([students,allCourses,courses,catalog,trainersDB,adminsDB,graduates,absenceRows,schedule,schedConfig,
      rubrics,gradeDetails,lessonPreps,requests,delegations,coTrainers,depExceptions,news,attachments,specsDB,GRADES_REL,ACAD_CFG]);
    let h=0; for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;
    return s.length+':'+h;
  }catch(e){ return String(Math.random()); }
}

function repaintCurrentPageQuiet(){
  const cur=window._curPg||{r:(user&&user.role)||role,pg:null};
  const r=(user&&user.role)||role;
  const pg=cur.pg;
  if(r==='a')showAPage(pg||'overview',pg?document.getElementById('sn-'+pg):null,{quiet:true,keepScroll:true,skipAutoSync:true});
  else if(r==='t')showTPage(pg||'home',pg?document.getElementById('sn-'+pg):null,{quiet:true,keepScroll:true,skipAutoSync:true});
  else showSPage(pg||'home',pg?document.getElementById('sn-'+pg):null,{quiet:true,keepScroll:true,skipAutoSync:true});
  try{ updateNotifBadges(); }catch(e){}
}
window.repaintCurrentPageQuiet=repaintCurrentPageQuiet;

async function silentRefreshCurrentView(){
  // مشغول؟ يُؤجَّل ولا يُلغى: كان الحفظ الثاني أثناء تحديث الأول لا يظهر أبداً
  if(_SILENT_SYNC_BUSY||REFRESH_BUSY||(window._writeInFlight||0)>0){ scheduleAutoRefresh_(600); return; }
  if(!serverReachable()||!SESSION||!SESSION.token)return;
  _SILENT_SYNC_BUSY=true;
  const btn=document.getElementById('refreshBtn');
  if(btn)btn.classList.add('spin');
  const forced=!!window._dirtySync;
  try{
    // قُرئت البيانات بعد آخر حفظ فعلاً (الزر نفسه أعاد التحميل) ⇒ يكفي الرسم
    if(!(forced&&_loadedEpoch===_sheetEpoch)){
      clearSheetMemCache();
      BOOT_SHEETS=null; BOOT_AT=0;
      try{ _gradArc=null; _gradArcErr=''; }catch(e){}
      try{ delete window._chStartMs; }catch(e){}
      await bootThenLoad({requireBoot:true});
    }
    _syncFails=0;
    if(_loadedEpoch===_sheetEpoch)window._dirtySync=false;
    else scheduleAutoRefresh_(600);           // حُفظ شيء جديد أثناء القراءة
    try{ updateNotifBadges(); }catch(e){}
    if(!forced&&!window._pendingRepaint&&_paintVer===_dataVer){
      // لا جديد — تبقى الصفحة كما هي
    }else if(isUserEditingOrModalOpen()){
      window._pendingRepaint=true;
    }else{
      window._pendingRepaint=false;
      repaintCurrentPageQuiet();
    }
  }catch(e){
    const m=String(e&&e.message||e);
    if(m==='session')sessionExpired_();
    else if(m!=='stale'){
      console.warn('[auto-sync]',m);
      /* فشلت القراءة بعد حفظٍ ناجح: نعيدها بهدوء، ولا نقول «فشل الاتصال» لأن
         الحفظ تمّ. الرسالة بعد ثلاث محاولات فقط. */
      if(window._dirtySync){
        const w=[4000,12000,30000][_syncFails++];
        if(w)scheduleAutoRefresh_(w);
        else { _syncFails=0; showToast('✅ الحفظ تمّ، لكن تعذّر تحديث العرض الآن — سيتحدّث عند رجوع الاتصال','w'); }
      }
    }
  }finally{
    _SILENT_SYNC_BUSY=false;
    if(btn&&!REFRESH_BUSY)btn.classList.remove('spin');
  }
}

let _syncFails=0;
// رجع الإنترنت أو عاد للتبويب وعندنا تحديث معلّق ⇒ الآن
window.addEventListener('online',()=>{ if(user&&(window._dirtySync||Date.now()-(window._lastSyncAt||0)>60000)){_syncFails=0;scheduleAutoRefresh_(500);} });
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&user&&window._dirtySync){_syncFails=0;scheduleAutoRefresh_(300);} });
function scheduleAutoRefresh_(delayMs){
  if(_AUTO_SYNC_TIMER) clearTimeout(_AUTO_SYNC_TIMER);
  _AUTO_SYNC_TIMER=setTimeout(()=>{
    _AUTO_SYNC_TIMER=null;
    silentRefreshCurrentView();
  }, delayMs==null?700:delayMs);
}
window.scheduleAutoRefresh_=scheduleAutoRefresh_;

/* تحديث تلقائي ذكي عند الضغط على أي تبويب أو صفحة (فوري بلا وميض وبلا فقدان التمرير) */
function triggerPageSyncOnNav(pg, opts, samePage){
  if(opts&&(opts.quiet||opts.skipAutoSync))return;
  window._pendingRepaint=false;              // الصفحة الجديدة رُسمت بأحدث بيانات
  if(!serverReachable()||!SESSION||!SESSION.token)return;
  const age=Date.now()-(window._lastSyncAt||0);
  if(window._dirtySync || samePage || age>15000){
    scheduleAutoRefresh_(120);
  }
}
window.triggerPageSyncOnNav=triggerPageSyncOnNav;

/* إذا اكتمل التحديث أثناء فتح نافذة أو الكتابة، نعيد الرسم بهدوء فور إغلاقها —
   ولو أُغلقت من الكود لا بضغطة (كانت الشاشة تبقى قديمة حتى يلمسها) */
function flushPendingRepaint_(){
  if(window._pendingRepaint&&user&&!isUserEditingOrModalOpen()){
    window._pendingRepaint=false;
    repaintCurrentPageQuiet();
  }
}
document.addEventListener('click',()=>{ if(window._pendingRepaint)setTimeout(flushPendingRepaint_,180); },true);
setInterval(()=>{ if(window._pendingRepaint&&!document.hidden)flushPendingRepaint_(); },1000);

async function refreshNow(){
  if(REFRESH_BUSY)return;
  if(hasUnsavedAny_()&&!confirm('عندك تعديلات لم تُحفظ — التحديث يمسحها. أكمل؟'))return;
  if(!serverReachable()){showToast('الصفحة غير مربوطة بالخادم','w');return;}
  if(_AUTO_SYNC_TIMER){clearTimeout(_AUTO_SYNC_TIMER);_AUTO_SYNC_TIMER=null;}
  REFRESH_BUSY=true;
  const btn=document.getElementById('refreshBtn');
  if(btn){btn.classList.add('spin');btn.disabled=true;}
  showToast('جاري التحديث...','i');
  try{
    /* تفريغ كل ذاكرات العميل والكاش المحلي لضمان قراءة أحدث بيانات الخادم */
    clearSheetMemCache(); BOOT_SHEETS=null; BOOT_AT=0;
    try{ _schedDirty=false; attMarks={}; gradesData={}; }catch(e){}
    await bootThenLoad({requireBoot:true});
    window._lastSyncAt=Date.now();
    window._dirtySync=false;
    window._pendingRepaint=false;
    repaintCurrentPageQuiet();
    showToast('✅ حُدِّثت البيانات','s');
  }catch(e){
    if(e&&e.message==='session')sessionExpired_();
    else if(!e||e.message!=='stale')showToast('تعذّر التحديث — تحقّق من الاتصال وأعد المحاولة','e');
  }finally{
    REFRESH_BUSY=false;
    if(btn){btn.classList.remove('spin');btn.disabled=false;}
  }
}
window.refreshNow=refreshNow;
/* 🎨 لونٌ حقيقيٌّ بدل var() داخل الأنماط السطرية.
   الرسوم كانت ترسم أعمدتها بـ background:var(--acc-g) وتدرّجٍ فيه
   color-mix. وهذا سلسلةٌ من نقاط الفشل: متغيّرٌ لم يُعرَّف بعد في سياق
   العنصر، أو متصفّحٌ لا يعرف color-mix، أو وقفةُ تدرّجٍ فاسدة — وأيُّها
   وقع خرج العمود شفافاً، فتبقى الأرقام والعناوين معلّقةً في الفراغ بلا
   عمودٍ واحد، وهو عطبٌ صامت: الصفحة «تعمل» وتعطي رسماً فارغاً.
   الآن يُقرأ اللون مرةً ويُحوَّل إلى hex صريح، ومعه بديلٌ ثابت. */
const CSS_COLOR_FB_={'--acc-g':'#2e9e5b','--acc-b':'#2b7fc4','--acc-y':'#b57a12',
  '--acc-r':'#c53b45','--gold':'#c9a227','--green':'#2e9e5b','--red':'#c53b45'};
let _cssColorCache={};
function cssColor(nameOrVal, fb){
  const raw=String(nameOrVal==null?'':nameOrVal).trim();
  const m=raw.match(/^var\(\s*(--[\w-]+)\s*\)$/);
  const name=m?m[1]:(raw.indexOf('--')===0?raw:'');
  if(!name)return raw||fb||'#888888';                       // لونٌ صريح أصلاً
  if(_cssColorCache[name])return _cssColorCache[name];
  let v='';
  try{ v=String(getComputedStyle(document.body).getPropertyValue(name)||'').trim(); }catch(e){}
  if(!/^#|^rgb|^hsl|^[a-z]+$/i.test(v)||!v) v=fb||CSS_COLOR_FB_[name]||'#888888';
  _cssColorCache[name]=v;
  return v;
}
/* نفس اللون بشفافيةٍ — بلا color-mix، فلا يسقط التدرّج على متصفّحٍ قديم */
function cssColorFade(c, pct){
  const v=cssColor(c);
  const a=Math.max(0,Math.min(255,Math.round((pct==null?62:pct)/100*255)));
  const hx=a.toString(16).padStart(2,'0');
  if(/^#[0-9a-f]{6}$/i.test(v))return v+hx;
  const m=v.match(/^rgba?\(([^)]+)\)$/i);
  if(m){const p=m[1].split(',').map(x=>x.trim());
    return `rgba(${p[0]},${p[1]},${p[2]},${(a/255).toFixed(3)})`;}
  return v;
}
/* الذاكرة تُفرَّغ عند تبديل الوضع أو المظهر وإلا بقيت ألوان الوضع السابق */
function cssColorReset(){ _cssColorCache={}; }
window.cssColor=cssColor; window.cssColorFade=cssColorFade; window.cssColorReset=cssColorReset;
window.buildProbe=buildProbe; window.buildBanner=buildBanner; window.topBanner=topBanner;
window.apiUrlPanel=apiUrlPanel; window.apiSecretTap=apiSecretTap; window.apiNoteRender=apiNoteRender;
window.apiUrlSave=apiUrlSave; window.apiUrlClear=apiUrlClear; window.apiUrlTest=apiUrlTest;
window.apiCustomBanner=apiCustomBanner; window.apiReload=apiReload;
window.customApiUrl=customApiUrl; window.setCustomApiUrl=setCustomApiUrl;
let LOGIN_BUSY=false;
async function doLogin(){
  if(LOGIN_BUSY)return;                 // 🔒 يمنع الضغط المزدوج وإرسالين متزامنين
  /* 🚨 بلا طريقٍ للخادم لا فائدة من المحاولة: كانت الصفحة تحاول وتفشل
     بصمت فيظن المستخدم أن الرقم أو الرمز غلط. نقولها صريحة. */
  if(!serverReachable()){
    showErr('⚠️ الصفحة غير مربوطة بالخادم — رابط Apps Script ناقص. '+
            'إن كنت ترفعها على GitHub Pages فضع رابط /exec في SCRIPT_URL_FALLBACK، '+
            'وإن كنت تفتحها من Apps Script فتأكد أن الملف اسمه Index وأن النشر تمّ.');
    return;
  }
  const sid=document.getElementById('inpId').value.trim();
  const sph=norm(document.getElementById('inpPh').value.trim());
  if(!sid||!sph){showErr('يرجى إدخال البيانات');return}
  document.getElementById('errBox').style.display='none';
  LOGIN_BUSY=true;
  document.getElementById('lbtn').disabled=true;
  document.getElementById('ldg').style.display='block';
  const _lt=document.getElementById('ldgTxt'); if(_lt)_lt.textContent='جاري التحقق...';
  if(typeof mascotReact==='function')mascotReact('think',true);   // 🤔 يفكّر أثناء التحقق
  if(typeof mascotSay==='function')mascotSay('لحظة أتأكد من بياناتك…',4000);
  let d=null, netErr=null, _slow=false, _fast=false;
  try{
    // ⚡ الدخول السريع: JSONP هو الطريقة الأساسية (يرد فوراً ويعمل على كل الأجهزة بما فيها الجوال).
    // POST/fetch احتياطي فقط إن تعذّر JSONP (نادر).
    // ⚡ عندنا نسخة محفوظة لهذا المستخدم؟ إذاً «تحقّق فقط» — رد خفيف يرجع فوراً،
    //    والمنصة تظهر من النسخة ثم تتحدّث بالخلفية. وإلا: التحقّق والبيانات معاً.
    _fast=snapshotFresh(role,sid);
    const _lp={action:'login',role:role,id:sid,pw:sph};
    if(!_fast)_lp.boot='1';
    // طمأنة المستخدم بدل شاشة صامتة — أول طلب يوقظ الخادم وقد يطول
    const _tick=[[4000,'جاري الاتصال بالخادم...'],[9000,'الخادم يستيقظ — لحظة...'],[16000,'الشبكة بطيئة، ما زلنا نحاول...']]
      .map(([t,m])=>setTimeout(()=>{const e=document.getElementById('ldgTxt');if(e)e.textContent=m;},t));
    try{
      try{
        /* 🔐 كان الدخول يمرّ بـJSONP أولاً — أي أن كلمة السر تُكتب في رابط
           وسم <script>. والرابط يبقى في performance.getEntriesByType('resource')
           فيُقرأ من أي سكربت في الصفحة بعد انتهاء الطلب، ويُسجَّل في سجلات
           الخادم والوسطاء. الآن POST أولاً (الجسم لا يُسجَّل ولا يُقرأ)،
           وJSONP احتياطٌ أخير فقط إن تعذّر POST تماماً. */
        d=await postJSONRead(AUTH_URL,_lp,28000);
      }catch(_){
        // ⭐ نحتفظ بسبب فشل المحاولة الأولى — المسارات الاحتياطية تفشل برسالة عامة
        //    فتضيع معلومة «الخادم تأخّر» وهي أهم ما يحتاج المستخدم يعرفه
        if(_ && /timeout|abort/i.test(_.message||'')) _slow=true;
        try{ d=await jsonpTo(AUTH_URL,_lp,28000); }
        catch(__){
          if(hasNativeApi())throw __;
          d=await fetchGet(AUTH_URL,_lp);
        }
      }
    } finally { _tick.forEach(clearTimeout); }
  }catch(e){ netErr=e&&e.message||'network'; }
  try{
    if(netErr){
      showErr((_slow||/timeout/i.test(netErr))
        ? 'الخادم تأخّر في الرد. اضغط «دخول المنصة» مرة ثانية — غالباً تنجح المحاولة التالية.'
        : 'تعذّر الاتصال بالخادم — تحقّق من الشبكة (على iPhone: عطّل «منع التتبّع بين المواقع» من إعدادات Safari)');
      throw new Error('net');
    }
    if(!d||!d.ok){
      // فرّق بين رسالة خطأ من الخادم وبيانات دخول خاطئة
      if(d && d.msg) showErr(String(d.msg));
      else showErr('بيانات الدخول غير صحيحة');
      throw new Error('auth');
    }
    SESSION.token=d.token;
    LS.setItem('bla_token',d.token);
    user=Object.assign({role:role},d.user);
    const hasBoot=setBootPayload(d.boot);    // ⚡ كل القراءات التالية من الذاكرة
    /* الخادم هو من يقول «هذا الحساب يحتاج رمزاً»، والتوكن الذي أعطاه
       معلّقٌ لا يفتح شيئاً حتى يُتحقَّق — فتخطّي الشاشة لا ينفع. */
    if(!(d.otpRequired||(otpRequired(role)&&!isDeviceTrusted(user.id)))){
      if(_fast){
        // النسخة المحفوظة فشلت لسبب ما → نداء إقلاع واحد (لا خمس عشرة قراءة)
        if(!enterFromSnapshot()){ await bootThenLoad({requireBoot:true}); finishLogin(); }
      }else{
        /* إن لم تصل حزمة الإقلاع مع التحقق، اطلبها صراحةً. السابق كان ينتقل
           مباشرةً إلى قراءات منفصلة لكل تبويب ثم يقطعها بعد 25 ثانية. */
        if(hasBoot)await loadUserData();
        else await bootThenLoad({requireBoot:true});
        finishLogin();
      }
    }else{
      if(!user.email||!user.email.includes('@')){
        if(hasBoot)await loadUserData();
        else await bootThenLoad({requireBoot:true});
        finishLogin();
        setTimeout(()=>showToast('⚠️ ما عندك إيميل مسجّل — يُنصح بإضافته للأمان','w'),800);
      }else{
        pendingUser={user:JSON.parse(JSON.stringify(user)),role};
        LOGIN_BUSY=false;
        document.getElementById('lbtn').disabled=false;
        document.getElementById('ldg').style.display='none';
        await startOTPFlow();
      }
    }
    return;
  }catch(e){
    const _m=String(e&&e.message||'');
    if(!['auth','shown','net'].includes(_m))console.error('[login/load]',e);
    /* لا نستبدل رسالة الشبكة أو الحساب برسالة «تم التحقق»؛ كان هذا يخفي
       السبب الحقيقي ويجعل كل الأعطال تبدو كأنها فشل في بيانات المستخدم. */
    if(_m==='session'){
      showErr('انتهت الجلسة قبل اكتمال التحميل — سجّل الدخول مرة أخرى');
    }else if(!['auth','shown','net'].includes(_m)&&typeof showErr==='function'){
      if(_m==='timeout')showErr('تم التحقق، لكن تحميل البيانات تأخّر — أعد المحاولة ولا تغلق الصفحة');
      else if(_m==='boot-failed')showErr('تم التحقق، لكن تعذّر جلب بيانات المنصة من الخادم — أعد المحاولة');
      else showErr('تم التحقق، لكن ظهر خطأ أثناء تجهيز بياناتك — رمز السبب: '+(_m||'غير معروف').slice(0,90));
    }
  }
  LOGIN_BUSY=false;
  if(typeof mascotReact==='function')mascotReact('oops');          // 😖 يوقف التفكير ويهتز
  document.getElementById('lbtn').disabled=false;
  document.getElementById('ldg').style.display='none';
}

// تحميل بيانات المستخدم حسب الدور
async function loadUserData(){
  const load=(role==='a')?loadAdmin():(role==='t')?loadTrainer():loadStudent();
  let _to2=null;
  const to=new Promise((_,rej)=>{_to2=setTimeout(()=>rej(new Error('timeout')),60000);});
  try{ await Promise.race([load,to]); } finally { if(_to2)clearTimeout(_to2); }
}
// إتمام تسجيل الدخول (حفظ الجلسة وعرض التطبيق)
function finishLogin(){
  // 🎉 احتفال موسّع: قفز + رفع اليدين + رمي القبعة + لمعات + ترحيب باسمه
  const _first=String((user&&user.name)||'').split(' ')[0]||'';
  // ⚡ كان التطبيق ينتظر 900ms حتى تنتهي حركة الاحتفال. صار يظهر فوراً
  //    والترحيب يصل كإشعار — لا شيء يقف بين الضغطة والشاشة.
  if(typeof mascotReact==='function')mascotReact('celebrate');
  setTimeout(()=>{ if(typeof showToast==='function')showToast('يا هلا '+_first+'! 🎉','s'); },260);
  currentUser=user; // ⭐ ضروري: بعض الصفحات (كالحضور) تعتمد على currentUser — نضمن تعبئته عند كل دخول
  loadScheme(); applySeasonTheme();   // 🎨 مظهره هو — محفوظ باسم حسابه لا باسم الجهاز
  // 💾 تذكّر الرقم والدور ليكون الدخول القادم أسرع (الرمز السري لا يُحفظ هنا أبداً)
  try{
    const rm=document.getElementById('rememberMe');
    if(!rm||rm.checked){ LS.setItem('bla_last_id',String(user.id||'')); LS.setItem('bla_last_role',role); }
    else { LS.removeItem('bla_last_id'); LS.removeItem('bla_last_role'); }
  }catch(e){}
  LS.setItem('bla_user', JSON.stringify(user));
  LS.setItem('bla_role', role);
  if(SESSION.token) LS.setItem('bla_token', SESSION.token);
  // ⭐ نظّف حالة تحميل نموذج الدخول حتى تكون الشاشة جاهزة عند الخروج لاحقاً
  LOGIN_BUSY=false;                    // 🔓 وإلا بقي مقفولاً بعد الخروج فمنع الدخول مجدداً
  const _lb=document.getElementById('lbtn'); if(_lb)_lb.disabled=false;
  const _ldg=document.getElementById('ldg'); if(_ldg)_ldg.style.display='none';
  showApp();
  initIdleGuard();
  if(!REQ_FLOW_FROM_BOOT) loadReqFlow();   // 🔀 لم تصل مع حمولة الإقلاع → اجلبها
  buildBanner();
  askNewPassword();
}
// إلزام تغيير الرمز الافتراضي (رقم الجوال) — عند الدخول وعند فتح جلسة محفوظة. الخادم هو من يقول
function askNewPassword(){
  setTimeout(()=>{ if(user&&user.mustChange&&SESSION.token&&!document.getElementById('pwModal')&&!document.querySelector('.lx-exam'))openChangePassword(true); },900);
}
// 🔒 مرفقات الأعذار القديمة كانت مفتوحة لكل من معه الرابط: تُقفل مرة واحدة بعد نشر الخادم الجديد
async function lockExcuseFiles(){
  if(window._excRan||!user||user.role!=='a')return;
  window._excRan=true;                                  // مرة لكل فتحٍ للصفحة، والخادم يتذكّر الاكتمال
  for(let i=0;i<20&&SESSION.token;i++){
    let r=null; try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'excusePrivate'},150000); }catch(_){}
    if(!r||r.status!=='ok'||r.done||!r.changed)return;
  }
}
// ===== تغيير كلمة المرور (إلزامي أول دخول · واختياري من الملف الشخصي) =====
function openChangePassword(forced){
  const ex=document.getElementById('pwModal'); if(ex)ex.remove();
  const fld="width:100%;padding:11px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:15px;margin-top:6px";
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='pwModal';ov.style.zIndex='99999';
  ov.innerHTML=`<div class="modal" style="max-width:420px">
    <div class="modal-title"><span>🔐 ${forced?'تعيين رمز سري جديد':'تغيير الرمز السري'}</span>${forced?'':`<button class="modal-close" onclick="document.getElementById('pwModal').remove()">✕</button>`}</div>
    ${forced?`<div class="alert aw" style="margin:6px 0 12px"><span class="aicon">⚠️</span>لأمان حسابك، غيّر الرمز الافتراضي (رقم جوالك) قبل المتابعة.</div>`:''}
    <div class="mform-group"><label>الرمز الحالي</label><input type="password" id="pw_old" autocomplete="current-password" placeholder="${forced?'رقم جوالك':'الرمز الذي تدخل به الآن'}" style="${fld}"></div>
    <div class="mform-group"><label>الرمز الجديد</label><input type="password" id="pw_new" placeholder="4 خانات على الأقل" style="${fld}"></div>
    <div class="mform-group"><label>تأكيد الرمز</label><input type="password" id="pw_conf" placeholder="أعد كتابة الرمز" style="${fld}"></div>
    <div style="font-size:11px;color:var(--muted);margin:8px 0 4px">لا تستخدم رقم جوالك · احفظه في مكان آمن</div>
    <div style="display:flex;gap:10px;margin-top:14px">
      ${forced?'':`<button class="btn btn-out" style="flex:1" onclick="document.getElementById('pwModal').remove()">إلغاء</button>`}
      <button class="btn btn-r" style="flex:1" onclick="submitChangePassword(${forced?'true':'false'})">حفظ الرمز</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  setTimeout(()=>{const el=document.getElementById('pw_old');if(el)el.focus();},120);
}
async function submitChangePassword(forced){
  const np=(document.getElementById('pw_new').value||'').trim();
  const cf=(document.getElementById('pw_conf').value||'').trim();
  const od=norm((document.getElementById('pw_old').value||'').trim());
  if(!od){showToast('اكتب رمزك الحالي','w');return;}
  if(/^0/.test(np)){showToast('لا تبدأ الرمز بصفر — شاشة الدخول تحذف الصفر الأول فلن تقدر تدخل به','w');return;}
  if(np.length<4){showToast('الرمز قصير — 4 خانات على الأقل','w');return;}
  if(np!==cf){showToast('الرمز والتأكيد غير متطابقين','w');return;}
  if(norm(np)===norm(user.ph||'')){showToast('اختر رمزاً مختلفاً عن رقم جوالك','w');return;}
  showToast('جاري حفظ الرمز...','i');
  try{
    /* 🔐 POST أولاً: الرمز في جسم الطلب لا في رابطٍ يُسجَّل. والرابط احتياطٌ
       إن كان الخادم المنشور لا يعرف هذا الفعل عبر POST. */
    let res=null;
    try{ res=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'changePassword',newPw:np,oldPw:od}); }catch(_){}
    if(!res||(res.status!=='ok'&&!res.hint)) res=await jsonpCall({action:'changePassword',data:JSON.stringify({newPw:np,oldPw:od})});
    if(res&&res.status==='ok'){
      showToast('✅ تم تغيير الرمز بنجاح','s');
      // بقية الأجهزة تخرج، وهذا الجهاز يكمل بالرمز الجديد
      if(res.token){ SESSION.token=res.token; try{LS.setItem('bla_token',res.token);}catch(e){} }
      user.mustChange=false;
      try{LS.setItem('bla_user',JSON.stringify(user));}catch(e){}
      const m=document.getElementById('pwModal'); if(m)m.remove();
    }else{showToast(res&&res.hint?res.hint:'تعذّر التغيير — تأكد من نشر الخادم (v15)','e');}
  }catch(e){showToast('تعذّر الاتصال — حاول مرة أخرى','e');}
}
window.openChangePassword=openChangePassword;window.submitChangePassword=submitChangePassword;

// ===== تدفق إرسال وإدخال رمز 2FA =====
let pendingUser=null; // المستخدم المنتظر تأكيد الرمز
async function startOTPFlow(){
  const u=pendingUser.user;
  showOTPModal(u.email);
  try{
    const res=await sendOTP(u.id,u.email,u.name);
    if(res&&res.status==='ok'){
      document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-g)">✅ تم إرسال الرمز لإيميلك</span>';
    }else{
      document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-r)">⚠️ '+esc((res&&res.msg)||'تعذر الإرسال')+'</span>';
    }
  }catch(e){
    document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-r)">⚠️ تعذر إرسال الرمز — تحقق من الاتصال</span>';
  }
}
// نافذة إدخال الرمز
function showOTPModal(email){
  const masked=email.replace(/^(.{2}).*(@.*)$/,'$1***$2');
  const html=`
  <div id="otp-modal" style="position:fixed;inset:0;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;z-index:9999;padding:20px">
    <div style="background:var(--card);border:1px solid var(--border);border-radius:16px;padding:28px;max-width:380px;width:100%;text-align:center">
      <div style="font-size:42px;margin-bottom:10px">🔐</div>
      <div style="font-size:18px;font-weight:800;margin-bottom:6px">التحقق بخطوتين</div>
      <div style="font-size:13px;color:var(--muted);margin-bottom:4px">أرسلنا رمز من 6 أرقام إلى</div>
      <div style="font-size:13px;font-weight:700;color:var(--acc-b);margin-bottom:16px">${esc(masked)}</div>
      <div id="otp-status" style="font-size:12px;margin-bottom:14px;min-height:18px"><span style="color:var(--muted)">جاري الإرسال...</span></div>
      <input type="text" id="otp-input" inputmode="numeric" maxlength="6" placeholder="● ● ● ● ● ●" 
        style="width:100%;text-align:center;font-size:24px;letter-spacing:8px;padding:12px;border-radius:10px;border:1px solid var(--border);background:var(--card2);color:var(--text);margin-bottom:16px"
        oninput="this.value=this.value.replace(/[^0-9]/g,'')">
      <button class="btn btn-b" style="width:100%;margin-bottom:10px" onclick="confirmOTP()">✅ تأكيد ودخول</button>
      <div style="display:flex;gap:8px;justify-content:center">
        <button class="btn btn-out btn-sm" onclick="resendOTP()">🔄 إعادة إرسال</button>
        <button class="btn btn-out btn-sm" onclick="cancelOTP()">إلغاء</button>
      </div>
    </div>
  </div>`;
  const div=document.createElement('div');
  div.id='otp-wrap';
  div.innerHTML=html;
  document.body.appendChild(div);
  setTimeout(()=>document.getElementById('otp-input')?.focus(),200);
}
function closeOTPModal(){document.getElementById('otp-wrap')?.remove();}
async function confirmOTP(){
  const code=document.getElementById('otp-input').value.trim();
  if(code.length!==6){document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-r)">أدخل 6 أرقام</span>';return;}
  document.getElementById('otp-status').innerHTML='<span style="color:var(--muted)">جاري التحقق...</span>';
  try{
    const res=await verifyOTP(pendingUser.user.id,code);
    if(res&&res.status==='ok'){
      /* 🔐 الرمز الكامل يصل الآن — قبله كان ما بيدنا معلّقاً لا يفتح شيئاً */
      if(res.token){ SESSION.token=res.token; try{LS.setItem('bla_token',res.token);}catch(e){} }
      user=pendingUser.user;
      role=pendingUser.role;
      trustDevice(user.id); // احفظ الجهاز كموثوق
      closeOTPModal();
      document.getElementById('ldg').style.display='block';
      // ⚡ إن كانت حزمة البيانات وصلت مع التحقّق فاستعملها، وإلا اعرض من النسخة المحفوظة فوراً
      if(BOOT_SHEETS){ await loadUserData(); finishLogin(); }
      else if(!enterFromSnapshot()){ await bootThenLoad(); finishLogin(); }
      pendingUser=null;
    }else{
      document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-r)">❌ '+esc((res&&res.msg)||'رمز غير صحيح')+'</span>';
    }
  }catch(e){
    document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-r)">تعذر التحقق — جرب مرة أخرى</span>';
  }
}
async function resendOTP(){
  document.getElementById('otp-status').innerHTML='<span style="color:var(--muted)">جاري إعادة الإرسال...</span>';
  await startOTPResend();
}
async function startOTPResend(){
  const u=pendingUser.user;
  try{
    const res=await sendOTP(u.id,u.email,u.name);
    if(res&&res.status==='ok')document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-g)">✅ تم إرسال رمز جديد</span>';
    else document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-r)">⚠️ تعذر الإرسال</span>';
  }catch(e){document.getElementById('otp-status').innerHTML='<span style="color:var(--acc-r)">⚠️ تعذر الإرسال</span>';}
}
function cancelOTP(){
  closeOTPModal();
  pendingUser=null;
  user=null;
  showToast('تم إلغاء تسجيل الدخول','i');
}

/* ============================================================
 *  🎓 حركة شخصية تسجيل الدخول
 *  - تتابع الكتابة في حقل الرقم (البؤبؤ يتحرك مع موضع الحرف)
 *  - تغطّي عينيها عند التركيز على الرمز السري
 *  - تسترق النظر عند الضغط على زر «إظهار الرمز»
 * ============================================================ */
(function(){
  function el(id){ return document.getElementById(id); }
  function M(){ return el('mascot'); }
  var pwShown=false;

  function look(inp){
    var m=M(); if(!m||!inp)return;
    m.classList.add('look'); m.classList.remove('cover');
    var len=(inp.value||'').length, max=Math.max(10,(inp.placeholder||'').length||12);
    var t=Math.min(1,len/max);                        // 0 = بداية السطر · 1 = نهايته
    // الحقل يُكتب من اليمين لليسار بصرياً → البؤبؤ يتحرك يميناً ثم يساراً
    m.style.setProperty('--px',(9-t*18).toFixed(1)+'px');
    m.style.setProperty('--py','4px');
  }
  // 🖱️ على الحاسب: العينان تتابعان المؤشر عند عدم الكتابة
  function follow(e){
    var m=M(); if(!m||m.classList.contains('cover')||m.classList.contains('look'))return;
    var r=m.getBoundingClientRect(); if(!r.width)return;
    var dx=(e.clientX-(r.left+r.width/2))/(r.width/2);
    var dy=(e.clientY-(r.top+r.height*0.55))/(r.height/2);
    m.style.setProperty('--px',(Math.max(-1,Math.min(1,dx))*7).toFixed(1)+'px');
    m.style.setProperty('--py',(Math.max(-1,Math.min(1,dy))*5).toFixed(1)+'px');
    m.classList.add('gaze');
  }
  function idle(){ var m=M(); if(!m)return; m.classList.remove('look','gaze'); m.style.setProperty('--px','0px'); m.style.setProperty('--py','0px'); }
  function cover(on){
    var m=M(); if(!m)return;
    m.classList.toggle('cover',!!on);
    if(on){ m.classList.remove('look'); m.classList.toggle('peek',pwShown); }
    else m.classList.remove('peek');
  }
  // ⏱️ حالات مؤقّتة: نلغي المؤقّت السابق حتى لا تتداخل الحركات
  var tmr=null;
  function clearTmp(m){ if(tmr){clearTimeout(tmr);tmr=null;} m.classList.remove('happy','oops','celebrate','wave','think'); }
  function reduced(){ try{ return window.matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){ return false; } }

  // 💬 فقاعة كلام فوق الشخصية
  window.mascotSay=function(text,ms){
    var b=el('mBubble'); if(!b)return;
    if(!text){ b.classList.remove('on'); return; }
    b.textContent=String(text);
    b.classList.add('on');
    if(b._t)clearTimeout(b._t);
    b._t=setTimeout(function(){ b.classList.remove('on'); }, ms||2600);
  };

  /* الحالات المتاحة:
     wave 👋 ترحيب · think 🤔 أثناء التحقق · celebrate 🎉 نجاح الدخول
     happy 😄 · oops 😖 خطأ · sleep 😴 خمول                                */
  window.mascotReact=function(kind,keep){
    var m=M(); if(!m)return;
    clearTmp(m);
    m.classList.remove('sleep');
    void m.offsetWidth;                                // إعادة تشغيل الأنيميشن
    if(!kind)return;
    if(reduced()&&(kind==='celebrate'||kind==='wave'))kind='happy';
    m.classList.add(kind);
    var life={oops:700,happy:1400,wave:2200,celebrate:2000}[kind];
    if(life&&!keep)tmr=setTimeout(function(){ m.classList.remove(kind); tmr=null; },life);
  };

  // 😴 ينعس بعد سكون طويل، ويصحو عند أول حركة
  var sleepT=null;
  function wake(){
    var m=M(); if(!m)return;
    if(m.classList.contains('sleep')){ m.classList.remove('sleep'); }
    if(sleepT)clearTimeout(sleepT);
    sleepT=setTimeout(function(){
      var mm=M(); if(!mm)return;
      var lp=el('loginPage');
      if(lp&&lp.style.display==='none')return;          // ما عاد في شاشة دخول
      if(mm.classList.contains('cover'))return;         // لا ينام والرمز مفتوح
      mm.classList.add('sleep');
    }, 22000);
  }

  window.togglePw=function(){
    var i=el('inpPh'), b=el('pwEye'); if(!i)return;
    pwShown=(i.type==='password');
    i.type=pwShown?'text':'password';
    if(b){ b.classList.toggle('on',pwShown); b.setAttribute('aria-label',pwShown?'إخفاء الرمز':'إظهار الرمز'); }
    var m=M(); if(m&&m.classList.contains('cover'))m.classList.toggle('peek',pwShown);
    try{ i.focus(); }catch(e){}
  };

  function wire(){
    var id=el('inpId'), ph=el('inpPh');
    if(!id||!ph)return;
    ['focus','input','keyup','click'].forEach(function(ev){ id.addEventListener(ev,function(){look(id);wake();}); });
    id.addEventListener('blur',idle);
    ph.addEventListener('focus',function(){cover(true);wake();});
    ph.addEventListener('blur',function(){cover(false);});
    if(window.matchMedia&&window.matchMedia('(hover:hover)').matches)
      document.addEventListener('mousemove',function(e){follow(e);wake();},{passive:true});
    ['click','touchstart','keydown'].forEach(function(ev){ document.addEventListener(ev,wake,{passive:true}); });
    ph.addEventListener('input',function(){
      var m=M(); if(!m)return;
      m.classList.remove('oops');
      m.classList.add('cover'); m.classList.toggle('peek',pwShown);
    });
    // 👋 ترحيب أول ما تظهر الشاشة (بعد شاشة البداية)
    setTimeout(function(){
      var lp=el('loginPage'); if(lp&&lp.style.display==='none')return;
      var m=M(); if(!m||m.classList.contains('cover'))return;
      window.mascotReact('wave');
      window.mascotSay('أهلاً! أنا مساعدك 👋',2600);
    }, 1900);
    wake();
  }
  if(document.readyState!=='loading')wire(); else document.addEventListener('DOMContentLoaded',wire);
})();

/* ============================================================
 *  🤖 نفس الشخصية تصير وجه المساعد الشخصي داخل المنصة
 * ============================================================ */
function mascotClone(extraClass){
  var src=document.querySelector('#mascot svg');
  if(!src)return null;
  var wrap=document.createElement('div');
  wrap.className='mascot mini'+(extraClass?' '+extraClass:'');
  var svg=src.cloneNode(true);
  svg.removeAttribute('id');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox','52 18 136 136');   // إطار مربّع على الوجه والقبعة فقط
  wrap.appendChild(svg);
  return wrap;
}
// تفاعل نسخة المساعد (مستقلة عن شخصية شاشة الدخول)
function miniReact(host,kind,ms){
  if(!host)return;
  var m=host.querySelector('.mascot.mini')||host;
  m.classList.remove('happy','oops','think','celebrate','wave');
  void m.offsetWidth;
  if(kind)m.classList.add(kind);
  if(ms)setTimeout(function(){ m.classList.remove(kind); }, ms);
}

function showErr(m){
  const e=document.getElementById('errBox');e.textContent=m;e.style.display='block';
  if(typeof mascotReact==='function')mascotReact('oops');
  if(typeof mascotSay==='function')mascotSay('تأكد من بياناتك 🙁',2600);
}

// ===== LOAD DATA =====
// الرقم الأكاديمي قد يأتي رقماً أو نصاً أو «5001.0» أو بأرقام عربية
function sidEq_(a,b){
  const k=v=>String(v==null?'':v).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\.0+$/,'');
  const x=k(a); return x!==''&&x===k(b);
}
async function loadStudent_(){
  // ⭐ «تحضير الدروس» غير مسموح لدور الطالب على الخادم — كان يُطلب في كل دخول ويعود forbidden
  const p2=Promise.all([loadSchedule(), loadAbsenceBase(), loadRequests(), loadRubrics(), loadStaffDir(), loadNews(), loadAttachments(), loadSpecs(), loadDepExceptions()]);
  const [cr,cat]=await Promise.all([
    fetchSheet('سجل المقررات!A:L'),
    fetchSheet('قاعدة بيانات المقررات!A:K').catch(()=>[])
  ]);
  courses=[];
  for(let i=1;i<cr.length;i++){
    const r=cr[i];
    if(sidEq_(r[1],user.id))
      courses.push({key:n0(r[0]),sid:n0(r[1]),name:n0(r[2]),grp:n0(r[3]),code:n0(r[4]),course:n0(r[5]),trainer:n0(r[6]),pct:num(r[7]),abs:num(r[8]),letter:cleanLegacyLetter(r[9]),half:n0(r[10])||'غير محدد',status:n0(r[11])||'سابق'});
  }
  // قاعدة بيانات المقررات الكاملة (الخطة الدراسية)
  catalog=[];
  for(let i=1;i<cat.length;i++){
    const r=cat[i];
    if(n0(r[0]))catalog.push({code:n0(r[0]),name:n0(r[1]),term:n0(r[2]),units:n0(r[3]),hours:n0(r[4]),specs:n0(r[5]),matTheory:n0(r[6]),matPractical:n0(r[7]),prereq:(n0(r[8])||n0(r[9])),link:n0(r[10])});
  }
  await p2;
  courses.forEach(s=>{ s.abs=absPctFromBase(s.sid,s.code,s.course,s.grp,s.half,isActive(s.status)); }); // ⭐ النسبة دائماً من "قاعدة الغياب" (تجاهل العمود I القديم)
  window._lastSyncAt=Date.now();
  saveDataSnapshot();
}

async function loadTrainer_(){
  const p2=Promise.all([loadSchedule(), loadAbsenceBase(), loadRequests(), loadRubrics(), loadLessonPreps(), loadStaffDir(), loadNews(), loadAttachments(), loadCoTrainers(), loadDepExceptions(), loadSpecs()]);
  const [cr,cat]=await Promise.all([
    fetchSheet('سجل المقررات!A:L'),
    fetchSheet('قاعدة بيانات المقررات!A:K').catch(()=>[]),
    loadDelegations()
  ]);
  students=[];
  for(let i=1;i<cr.length;i++){
    const r=cr[i];
    if(!n0(r[1]))continue;
    const mine=schHasTrainer(r[6],user.name);
    const dl=mine?null:activeDelegToMeForRow(r); // مادة مكلَّف بها
    /* الخادم سبق أن حصر السجلات في مواد المدرب + تكليفاته + جدوله + مشاركاته.
       لا نعيد فلترتها هنا بـmine||dl: تلك الفلترة كانت تحذف طلاب المواد
       المسندة له في الجدول، فيختفون من التحضير رغم أن تسجيلهم موجود. */
    const obj={key:n0(r[0]),sid:n0(r[1]),name:n0(r[2]),grp:n0(r[3]),code:n0(r[4]),course:n0(r[5]),trainer:n0(r[6]),pct:num(r[7]),abs:num(r[8]),letter:cleanLegacyLetter(r[9]),half:n0(r[10])||'غير محدد',status:n0(r[11])||'سابق'};
    obj.delegated=!mine&&!!dl; obj.origTrainer=n0(r[6]);
    students.push(obj);
  }
  catalog=[];
  for(let i=1;i<cat.length;i++){
    const r=cat[i];
    if(n0(r[0]))catalog.push({code:n0(r[0]),name:n0(r[1]),term:n0(r[2]),units:n0(r[3]),hours:parseFloat(r[4])||0,specs:n0(r[5]),matTheory:n0(r[6]),matPractical:n0(r[7]),prereq:(n0(r[8])||n0(r[9])),link:n0(r[10])});
  }
  await p2;
  students.forEach(s=>{ s.abs=absPctFromBase(s.sid,s.code,s.course,s.grp,s.half,isActive(s.status)); }); // ⭐ النسبة دائماً من "قاعدة الغياب" (تجاهل العمود I القديم)
  window._lastSyncAt=Date.now();
  saveDataSnapshot();
}

async function loadAdmin_(){
  const [sr,cr,cat,td,ad]=await Promise.all([
    fetchSheet('قاعدة بيانات مركزي!A:L'),
    fetchSheet('سجل المقررات!A:L'),
    fetchSheet('قاعدة بيانات المقررات!A:K').catch(()=>[]),
    fetchSheet('قاعدة بيانات المدربين!A:F').catch(()=>[]),
    fetchSheet('قاعدة بيانات الاداريين!A:H').catch(()=>[]),
    loadNews(),
    loadAttachments()
  ]);
  students=[];
  for(let i=1;i<sr.length;i++){
    const r=sr[i];
    if(!r[0])continue;
    students.push({id:n0(r[0]),name:n0(r[1]),grp:n0(r[2]),spec:n0(r[3]),ph:n0(r[4]),email:n0(r[5]),cert:n0(r[6]),pw:n0(r[7]),join:n0(r[8]),status:n0(r[9])||'نشط',gradBatch:n0(r[10]),photo:n0(r[11])});
  }
  // افصل الخريجين عن النشطين — يختفون من كل القوائم النشطة ويظهرون في «الخريجون» فقط
  graduates=[...new Map(students.filter(s=>isGradStatus(s.status)).map(s=>[s.id,s])).values()];
  students=students.filter(s=>!isGradStatus(s.status));
  allCourses=[];
  for(let i=1;i<cr.length;i++){
    const r=cr[i];
    if(r[1])allCourses.push({key:n0(r[0]),sid:n0(r[1]),sname:n0(r[2]),grp:n0(r[3]),code:n0(r[4]),course:n0(r[5]),trainer:n0(r[6]),pct:num(r[7]),abs:num(r[8]),letter:cleanLegacyLetter(r[9]),half:n0(r[10])||'غير محدد',status:n0(r[11])||'سابق'});
  }
  catalog=[];
  for(let i=1;i<cat.length;i++){
    const r=cat[i];
    if(n0(r[0]))catalog.push({code:n0(r[0]),name:n0(r[1]),term:n0(r[2]),units:n0(r[3]),hours:n0(r[4]),specs:n0(r[5]),matTheory:n0(r[6]),matPractical:n0(r[7]),prereq:(n0(r[8])||n0(r[9])),link:n0(r[10])});
  }
  // قاعدة المدربين المسجّلين (لهم حسابات): A=الرقم B=الاسم C=التخصص D=الجوال E=البريد
  trainersDB=[];
  for(let i=1;i<td.length;i++){
    const r=td[i];
    if(n0(r[1])&&n0(r[5]))trainersDB.push({id:n0(r[0]),name:n0(r[1]),spec:n0(r[2]),ph:n0(r[3]),email:n0(r[4]),pw:n0(r[5])});
  }
  // قاعدة الإداريين: A=الرقم B=الاسم C=المسمى D=الجوال E=البريد F=الرمز السري G=الصلاحية
  adminsDB=[];
  for(let i=1;i<ad.length;i++){
    const r=ad[i];
    if(n0(r[1]))adminsDB.push({id:n0(r[0]),name:n0(r[1]),title:n0(r[2]),ph:n0(r[3]),email:n0(r[4]),pw:n0(r[5]),level:n0(r[6]),spec:n0(r[7])});
  }
  await Promise.all([loadSchedule(), loadAbsenceBase(), loadRequests(), loadDelegations(), loadRubrics(), loadLessonPreps(), loadCoTrainers(), loadDepExceptions(), loadSpecs()]);
  allCourses.forEach(s=>{ s.abs=absPctFromBase(s.sid,s.code,s.course,s.grp,s.half,isActive(s.status)); }); // ⭐ النسبة دائماً من "قاعدة الغياب" (تجاهل العمود I القديم)
  window._lastSyncAt=Date.now();
  saveDataSnapshot();
}
// هل المدرب حالي (مسجّل في القاعدة)؟
function isCurrentTrainer(name){
  if(!name)return false;
  const nrm=s=>n0(s).replace(/\s+/g,' ').trim();
  return trainersDB.some(t=>nrm(t.name)===nrm(name));
}
// المدربون الفعّالون = من لهم حسابات ويظهرون في سجل المقررات
function activeTrainerNames(){
  return [...new Set(allCourses.map(c=>c.trainer).filter(Boolean))].filter(isCurrentTrainer);
}

// تحميل طلبات الخدمات من تبويب "طلبات الخدمات"
// الأعمدة: A=معرف B=الرقم C=الاسم D=الشعبة E=النوع F=التفاصيل G=التاريخ H=المشرف العام I=المدير J=الحالة النهائية
//          K=ملاحظات L=المدرب M=تواريخ N=المشرف العام O=التصنيف P=دور المُرسِل Q=تخصص الطلب R=اسم المستهدف S=دور المستهدف T=قرار المستهدف
async function loadAttachments(){
  const rows=await fetchSheet('مرفقات المقررات!A:J').catch(()=>[]);
  attachments=[];
  for(let i=1;i<rows.length;i++){
    const r=rows[i]; if(!n0(r[0]))continue;
    attachments.push({id:n0(r[0]),code:n0(r[1]),course:n0(r[2]),name:n0(r[3]),url:n0(r[4]),
      mime:n0(r[5]),size:n0(r[6]),by:n0(r[7]),uid:n0(r[8]),date:n0(r[9])});
  }
}
async function loadRequests(fresh){
  const rq=await fetchSheet('طلبات الخدمات!A:AM', fresh?{fresh:true}:undefined).catch(()=>[]);
  requests=[];
  for(let i=1;i<rq.length;i++){
    const r=rq[i];
    if(!n0(r[0]))continue;
    if(n0(r[14])==='صيانة'||n0(r[4])==='بلاغ صيانة')continue;
    const cat=n0(r[14]), targetRaw=n0(r[17]);
    requests.push({
      rid:n0(r[0]),sid:n0(r[1]),sname:n0(r[2]),grp:n0(r[3]),type:n0(r[4]),details:n0(r[5]),date:n0(r[6]),
      supStatus:n0(r[7])||'—',dirStatus:n0(r[8])||'—',
      finalStatus:n0(r[9])||'جديد',notes:n0(r[10]),trnStatus:n0(r[11])||'—',exDates:n0(r[12]),
      genStatus:n0(r[13])||'—',cat:cat,reqRole:n0(r[15]),reqSpec:n0(r[16]),
      targetName:targetRaw,targetRole:n0(r[18]),tgtStatus:n0(r[19])||'—',
      createdAt:n0(r[20]),slaDue:n0(r[21]),slaReminderAt:n0(r[22]),escalatedAt:n0(r[23]),
      escalation:n0(r[24]),priority:n0(r[25])||'عادية',effectBefore:n0(r[26]),effectAfter:n0(r[27]),
      audit:n0(r[28]),term:n0(r[29]),assignedTo:n0(r[30]),location:n0(r[31]),asset:n0(r[32]),
      dueDate:n0(r[33]),maintenanceNotes:n0(r[34]),startedAt:n0(r[35]),completedAt:n0(r[36]),
      updatedBy:n0(r[37]),updatedAt:n0(r[38])
    });
  }
}
/* ===================== نظام التكليفات ===================== */
// المكلِّف (مدرب المادة أو إداري) يطلب → المشرف يعتمد → المدير يعتمد → التكليف نشط
let delegations=[];      // كل التكليفات المرئية للمستخدم الحالي
let staffCache=null;     // قائمة المدربين+الإداريين لاختيار المكلَّف
const dg=s=>String(s||'').replace(/[^0-9]/g,'');
function todayISO(){const d=new Date();const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
// تحميل تبويب "التكليفات"
async function loadDelegations(){
  const rows=await fetchSheet('التكليفات!A:O').catch(()=>[]);
  delegations=[];
  for(let i=1;i<rows.length;i++){
    const r=rows[i];
    if(!n0(r[0]))continue;
    delegations.push({id:n0(r[0]),code:n0(r[1]),grp:n0(r[2]),term:n0(r[3]),byId:n0(r[4]),byName:n0(r[5]),
      toId:n0(r[6]),toName:n0(r[7]),scope:n0(r[8]),supStatus:n0(r[9])||'معلق',dirStatus:n0(r[10])||'معلق',
      finalStatus:n0(r[11])||'جديد',created:n0(r[12]),expiry:n0(r[13]),log:n0(r[14])});
  }
}
/* 🤝 مشاركو التحضير — صاحب المادة واحد ومعه مدربون يحضّرون معه في الوقت نفسه.
   يُحدَّدون عند التسجيل الجماعي، ويُقرأون هنا ليظهر لهم التحضير. */
let coTrainers=[];       // [{code, course, grp, name}]
async function loadCoTrainers(){
  const rows=await fetchSheet('مشاركو التحضير!A:F').catch(()=>[]);
  coTrainers=[];
  for(let i=1;i<rows.length;i++){
    const r=rows[i]; const nm=n0(r[3]); if(!nm)continue;
    coTrainers.push({code:n0(r[0]),course:n0(r[1]),grp:n0(r[2]),name:nm,by:n0(r[4]),at:n0(r[5])});
  }
}
// المدربون المشاركون في تحضير (مادة [+ شعبة])
function coTrainersOf(courseName,code,grp){
  const gk=grpKey(grp||'');
  return coTrainers.filter(c=>{
    const hit=(code&&c.code&&normCode(c.code)===normCode(code))||sameCourse(c.course,courseName);
    if(!hit)return false;
    const cg=grpKey(c.grp); return !cg||!gk||cg===gk;
  }).map(c=>c.name);
}
// هل أنا مشارك في تحضير هذه المادة؟
function amCoTrainer(courseName,code,grp){
  return coTrainersOf(courseName,code,grp).some(n=>nrmName(n)===meName());
}
window.loadCoTrainers=loadCoTrainers;window.coTrainersOf=coTrainersOf;window.amCoTrainer=amCoTrainer;

/* ============================================================
 * سجلات استثناءات قديمة — للقراءة والتوافق فقط
 * ------------------------------------------------------------
 * لا يوجد حرمان بسبب الغياب، والرصد مفتوح للجميع. تبقى هذه السجلات
 * التاريخية قابلة للقراءة دون أن تؤثر في الدرجة أو النجاح أو المتوسط.
 * ============================================================ */
let depExceptions=[];    // [{sid, name, code, course, grp, term, reason, by, at}]
async function loadDepExceptions(){
  const rows=await fetchSheet('استثناءات الحرمان!A:I').catch(()=>[]);
  depExceptions=[];
  for(let i=1;i<rows.length;i++){
    const r=rows[i]; const sid=String(n0(r[0])||'').replace(/[^0-9]/g,''); if(!sid)continue;
    depExceptions.push({sid,name:n0(r[1]),code:n0(r[2]),course:n0(r[3]),grp:n0(r[4]),
      term:n0(r[5]),reason:n0(r[6]),by:n0(r[7]),at:n0(r[8])});
  }
}
// هل فُتحت خانة التقييم لهذا المتدرب في هذه المادة؟
/* ⚠️ كان الاستثناء بلا ترم: المنحة في «النصف الأول» تبقى سارية بعد إنهائه،
   فيُعاد تسجيل المتدرب في النصف التالي وتُفتح خانته تلقائياً بلا قرار جديد.
   صار مقيَّداً بالنصف الذي مُنح فيه (والسجلات القديمة بلا ترم تبقى عامة). */
function termKeyOf(t){ return String(t==null?'':t).replace(/\s+/g,'').trim(); }
function isDepExempt(sid,code,course,grp,term){
  const S=String(sid||'').replace(/[^0-9]/g,''); if(!S)return false;
  const gk=grpKey(grp||''), tk=termKeyOf(term);
  return (depExceptions||[]).some(x=>{
    if(x.sid!==S)return false;
    const hit=(code&&x.code&&normCode(x.code)===normCode(code))||sameCourse(x.course,course);
    if(!hit)return false;
    const xg=grpKey(x.grp); if(xg&&gk&&xg!==gk)return false;
    const xt=termKeyOf(x.term); if(xt&&tk&&xt!==tk)return false;   // نصف آخر = لا استثناء
    return true;
  });
}
function depExceptionOf(sid,code,course,grp,term){
  const S=String(sid||'').replace(/[^0-9]/g,''), gk=grpKey(grp||''), tk=termKeyOf(term);
  return (depExceptions||[]).find(x=>{
    if(x.sid!==S)return false;
    if(!((code&&x.code&&normCode(x.code)===normCode(code))||sameCourse(x.course,course)))return false;
    const xg=grpKey(x.grp); if(xg&&gk&&xg!==gk)return false;
    const xt=termKeyOf(x.term); if(xt&&tk&&xt!==tk)return false;
    return true;
  })||null;
}
/* لا يوجد حرمان أكاديمي بسبب الغياب. تبقى النسب ظاهرة للتنبيه،
   بينما الرصد والنجاح والمتوسطات تعتمد على الدرجة الفعلية لكل متدرب. */
function isDeprivedRec(c){
  /* قرار الإدارة: الغياب تنبيه فقط، ولا يوجد حرمان أكاديمي في المنصة.
     لذلك لا يُقفل الرصد، ولا تُصفَّر الدرجة، ولا يُعدّ المتدرب راسباً بسبب الغياب. */
  return false;
}
/* سبب عدم الاجتياز — للعرض، حتى لا يقال «راسب» لمحروم ولا العكس */
function failReason(c){
  if(!c)return '';
  if(isFailed(c))return 'درجة';
  return '';
}
/* منح الاستثناء أو إلغاؤه — إداري فقط (الخادم يتحقق أيضاً) */
async function depExcept(sid,name,code,course,grp,term,remove){
  if(role!=='a'){showToast('استثناء الحرمان من الإدارة','w');return;}
  let reason='';
  if(!remove){
    reason=prompt('سبب فتح خانة التقييم لـ «'+name+'» في «'+course+'»؟\n(عذر مقبول، حالة خاصة… — يُحفظ في السجل)','عذر مقبول من الإدارة');
    if(reason===null)return;                       // ألغى
    reason=String(reason).trim();
    if(!reason){showToast('اكتب السبب — يُحفظ في السجل للمراجعة','w');return;}
  }else{
    if(!confirm('إلغاء الاستثناء المسجل لـ «'+name+'» في «'+course+'»؟ لن يؤثر ذلك على فتح الرصد أو احتساب الدرجة.'))return;
  }
  showToast(remove?'جاري الإلغاء...':'جاري فتح خانة التقييم...','i');
  try{
    const r=await callWrite('saveDepException',{sid,name,code,course,grp,term,reason,remove:!!remove});
    if(!r||(r.status&&r.status!=='ok')){
      showToast('تعذّر الحفظ'+(r&&r.hint?' — '+r.hint:''),'e'); return;
    }
    await loadDepExceptions().catch(()=>{});
    showToast(remove?('↩︎ أُلغي الاستثناء المسجل لـ «'+name+'» في «'+course+'» — والرصد مفتوح')
                    :('🔓 انفتحت خانة التقييم لـ «'+name+'» في «'+course+'» — الغياب باقٍ '+'كما هو'),'s');
    document.getElementById('detailModal')?.remove();
    /* 🔁 الاستثناء يغيّر المتوسط والمعدّل والترتيب فوراً — فنعيد رسم الصفحة
       تحت النافذة. كانت الأرقام تبقى على حالها حتى ينتقل لصفحة أخرى،
       فيظن أن المنحة ما اشتغلت. (النوافذ في body فلا يمسحها الرسم.) */
    try{ const act=document.querySelector('#sidebar .sitem.active');
      if(act&&act.id&&typeof showAPage==='function')showAPage(act.id.replace('sn-',''),act); }catch(_){}
    showRepDetail('deprived');                      // أعِد فتح القائمة محدَّثة
  }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); }
}
window.depExcept=depExcept;
window.loadDepExceptions=loadDepExceptions;window.isDepExempt=isDepExempt;window.termKeyOf=termKeyOf;
window.isDeprivedRec=isDeprivedRec;window.depExceptionOf=depExceptionOf;

// قائمة الموظفين لاختيار المكلَّف (أصحاب الحسابات فقط: مدربون + إداريون)
async function loadStaffList(){
  if(staffCache)return staffCache;
  // الإداري عنده القوائم محمّلة محلياً (أصحاب الحسابات) — نبنيها مباشرة
  if(user.role==='a' && ((trainersDB&&trainersDB.length)||(adminsDB&&adminsDB.length))){
    const list=[];
    (trainersDB||[]).forEach(t=>{ if(n0(t.id)||n0(t.name)) list.push({id:n0(t.id),name:n0(t.name),type:'trainer'}); });
    (adminsDB||[]).forEach(a=>{ if(n0(a.id)||n0(a.name)) list.push({id:n0(a.id),name:n0(a.name),type:'admin'}); });
    // إزالة التكرار حسب الرقم
    const seen={}; staffCache=list.filter(s=>{const k=dg(s.id)||s.name; if(seen[k])return false; seen[k]=1; return true;});
    return staffCache;
  }
  // المدرب: نطلبها من الخادم (تتطلب نشر Code.gs المحدّث)
  const d=await jsonpTo(AUTH_URL,{action:'staffList',token:SESSION.token}).catch(()=>null);
  staffCache=(d&&d.staff)||[];
  return staffCache;
}
// تحميل دليل الطاقم (اسم + صفة + تخصص فقط) للطالب/المدرب لاستخدامه في «طلب عام»
function applyStaffDir(staff){
  if(!staff||!staff.length)return;
  trainersDB=staff.filter(s=>s.type==='trainer').map(s=>({id:n0(s.id),name:n0(s.name),spec:n0(s.spec)}));
  adminsDB=staff.filter(s=>s.type==='admin').map(s=>({id:n0(s.id),name:n0(s.name),title:n0(s.title),level:n0(s.level),spec:n0(s.spec)}));
}
async function loadStaffDir(){
  if((typeof adminsDB!=='undefined'&&adminsDB.length)||(typeof trainersDB!=='undefined'&&trainersDB.length))return;
  const d=await jsonpTo(AUTH_URL,{action:'staffList',token:SESSION.token}).catch(()=>null);
  if(d&&d.staff)applyStaffDir(d.staff);
}
// هل يوجد تكليف نشط يمنحني هذه المادة؟ (للمكلَّف — واجهة فقط، والخادم يفرضه فعلياً)
function myActiveDelegationFor(code,grp){
  const u=dg(user.id),t=todayISO();
  // ⚠️ كانت المطابقة بالأرقام فقط فيتساوى «101 نجل» و«101 حاسب» — الآن الرمز كاملاً
  return delegations.find(d=>d.finalStatus==='نشط'&&dg(d.toId)===u&&normCode(d.code)===normCode(code)
    &&(!dg(d.grp)||dg(d.grp)===dg(grp))&&(!d.expiry||d.expiry>=t));
}
// نفس الفحص لكن انطلاقاً من صف سجل المقررات (E=code idx4 · D=grp idx3)
function activeDelegToMeForRow(r){ return myActiveDelegationFor(n0(r[4]),n0(r[3])); }
// هل يشمل نطاق التكليف صلاحية معيّنة؟
function scopeHas(scope,need){ return String(scope||'').indexOf(need)>=0; }

// عدّاد شارة التكليفات (ما ينتظر إجرائي)
function updateDelegBadge(){const badge=document.getElementById('delegBadge');if(badge)badge.style.display='none';}
// المواد التي أملكها لإنشاء تكليف عنها
function myOwnedCourses(){
  const src=(user.role==='a')?allCourses:students.filter(s=>!s.delegated);
  const map=new Map();
  src.forEach(s=>{ if(!isActive(s.status))return; const k=dg(s.code)+'|'+dg(s.grp)+'|'+String(s.half||'');
    if(!map.has(k))map.set(k,{code:s.code,grp:s.grp,course:s.course||s.sname||'',term:s.half||''}); });
  return [...map.values()];
}
function delStatusColor(d){
  // نصّ على بطاقة — نستعمل نظائر النصّ التي تنقلب مع الوضع
  if(d.finalStatus==='نشط')return 'var(--acc-g)';
  if(d.finalStatus==='مرفوض'||d.finalStatus==='ملغى')return 'var(--acc-r)';
  return 'var(--muted)';
}
// التكليف يخزّن الرمز فقط — اسم المادة من الكتالوج أو السجلات
function delegCourseName(d){
  const k=normCode(d.code), g=grpKey(d.grp);
  const src=(allCourses||[]).concat(students||[]).filter(s=>s.course&&normCode(s.code)===k);
  const r=src.find(s=>grpKey(s.grp)===g)||src[0];
  if(r)return r.course;
  const c=(catalog||[]).find(x=>normCode(x.code)===k);
  return (c&&c.name)||d.code;
}
// نافذة التكليفات
async function showDelegations(){
  const overlay=document.createElement('div');
  overlay.className='modal-overlay'; overlay.id='delegModal';
  const isAdmin=user.role==='a', lvl=user.level;
  // أقسام حسب الدور
  let sections='';
  // (2) تكليفات وصلتني (أنا المكلَّف)
  const toMe=delegations.filter(d=>dg(d.toId)===dg(user.id));
  if(toMe.length){
    sections+=`<div style="font-weight:700;margin:14px 0 8px;color:#7fd1ae">📥 مواد كُلّفت بها (${toMe.length})</div>`;
    sections+= toMe.map(d=>`<div class="alert ab" style="display:block">
      <div style="font-weight:700">${esc(delegCourseName(d))} · شعبة ${esc(d.grp||'—')}</div>
      <div style="font-size:12px;color:var(--muted)">بالنيابة عن: ${esc(d.byName)} · النطاق: ${esc(d.scope)}</div>
      <div style="font-size:12px;color:${delStatusColor(d)};font-weight:700;margin-top:3px">${esc(d.finalStatus)}${d.expiry?' · ينتهي '+esc(d.expiry):''}</div>
    </div>`).join('');
  }
  // (3) تكليفاتي المُرسلة (أنا المكلِّف)
  const mine=delegations.filter(d=>dg(d.byId)===dg(user.id));
  sections+=`<div style="font-weight:700;margin:14px 0 8px;color:#c9d4e6">📤 تكليفاتي المُرسلة (${mine.length})</div>`;
  sections+= mine.length? mine.map(d=>`<div class="alert" style="display:block;background:rgba(255,255,255,.03)">
    <div style="font-weight:700">${esc(delegCourseName(d))} · شعبة ${esc(d.grp||'—')} → ${esc(d.toName)}</div>
    <div style="font-size:12px;color:var(--muted)">النطاق: ${esc(d.scope)}</div>
    <div style="font-size:12px;color:${delStatusColor(d)};font-weight:700;margin-top:3px">${esc(d.finalStatus)}</div>
    ${(isAdmin&&lvl==='director'&&d.finalStatus==='نشط')?`<button class="btn btn-out btn-sm" style="margin-top:6px" onclick="revokeDeleg('${jsq(d.id)}')">إلغاء التكليف</button>`:''}
  </div>`).join(''):'<div class="alert ab"><span class="aicon">ℹ️</span>لم ترسل أي تكليف بعد</div>';

  overlay.innerHTML=`<div class="modal-box" style="max-width:560px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:18px;padding:20px;max-height:88vh;overflow-y:auto">
    <div class="modal-title" style="display:flex;align-items:center;margin-bottom:14px">🧾 التكليفات
      <button class="btn btn-b btn-sm" style="margin-inline-start:auto" onclick="openCreateDelegation()">＋ تكليف جديد</button>
      <button class="modal-close" style="margin-inline-start:10px;background:none;border:none;color:var(--muted);font-size:20px;cursor:pointer" onclick="this.closest('.modal-overlay').remove()">✕</button>
    </div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:12px">يصبح التكليف نشطاً فور إرساله، ويقتصر على المادة والنطاق المحددين. يمكن للمدير إلغاؤه عند الحاجة.</div>
    ${sections}
  </div>`;
  document.body.appendChild(overlay);
}
// نافذة إنشاء تكليف
async function openCreateDelegation(){
  const courses=myOwnedCourses();
  window._dlCourses=courses;
  if(!courses.length){ showToast('لا توجد مواد حالية لديك لإنشائها','w'); return; }
  showToast('جاري تحميل قائمة الموظفين...','i');
  const staff=await loadStaffList();
  const meDigits=dg(user.id);
  const opts=staff.filter(s=>dg(s.id)!==meDigits).map(s=>`<option value="${esc(s.id)}" data-name="${esc(s.name)}">${esc(s.name)} · ${s.type==='admin'?'إداري':'مدرب'} (${esc(s.id)})</option>`).join('');
  const cOpts=courses.map((c,i)=>`<option value="${i}">${esc(c.course||c.code)} · شعبة ${esc(c.grp||'—')}${c.term?' · '+esc(fmtTerm(c.term)):''}</option>`).join('');
  document.getElementById('delegModal')?.remove();
  const overlay=document.createElement('div');
  overlay.className='modal-overlay'; overlay.id='delegCreateModal';
  overlay.innerHTML=`<div class="modal-box" style="max-width:480px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:18px;padding:20px;max-height:88vh;overflow-y:auto">
    <div class="modal-title" style="display:flex;align-items:center;margin-bottom:14px">＋ تكليف جديد
      <button class="modal-close" style="margin-inline-start:auto;background:none;border:none;color:var(--muted);font-size:20px;cursor:pointer" onclick="this.closest('.modal-overlay').remove()">✕</button>
    </div>
    <div class="mform-group"><label>المادة</label><select id="dlCourse" class="grade-input" style="width:100%">${cOpts}</select></div>
    <div class="mform-group"><label>المكلَّف (مدرب أو إداري)</label><select id="dlStaff" class="grade-input" style="width:100%">${opts||'<option disabled>لا يوجد موظفون</option>'}</select></div>
    <div class="mform-group"><label>نطاق التكليف</label>
      <div style="display:flex;flex-direction:column;gap:6px;font-size:13px">
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="scGrades" checked> إدخال الدرجات</label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="scAtt" checked> التحضير (الغياب)</label>
      </div>
    </div>
    <div class="mform-group"><label>تاريخ الانتهاء (اختياري)</label><input type="date" id="dlExpiry" class="grade-input" style="width:100%"></div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn btn-b" onclick="submitDelegation()">إرسال الطلب</button>
      <button class="btn btn-out" onclick="this.closest('.modal-overlay').remove()">إلغاء</button>
    </div>
    <div style="font-size:11px;color:var(--muted);margin-top:10px">سيصبح التكليف نشطاً فور إرساله.</div>
  </div>`;
  document.body.appendChild(overlay);
}
async function submitDelegation(){
  const courses=window._dlCourses||[];
  const ci=parseInt(document.getElementById('dlCourse').value,10);
  const c=courses[ci]; if(!c){showToast('اختر المادة','w');return;}
  const sel=document.getElementById('dlStaff');
  const toId=sel.value; const toName=sel.options[sel.selectedIndex]?.getAttribute('data-name')||'';
  if(!toId){showToast('اختر المكلَّف','w');return;}
  const scope=[];
  if(document.getElementById('scGrades').checked)scope.push('درجات');
  if(document.getElementById('scAtt').checked)scope.push('تحضير');
  if(!scope.length){showToast('اختر نطاقاً واحداً على الأقل','w');return;}
  const expiry=document.getElementById('dlExpiry').value||'';
  const rec={code:c.code,grp:c.grp,term:c.term,toId:toId,toName:toName,byId:user.id,byName:user.name,scope:scope.join(' · '),expiry:expiry};
  showToast('جاري إرسال التكليف...','i');
  try{
    // 🔁 معرّف يولّده العميل مرة واحدة — فإعادة المحاولة لا تنشئ تكليفاً ثانياً
    if(!rec.id)rec.id='DL-'+Date.now()+'-'+Math.floor(Math.random()*1000);
    const res=await jsonpCall({action:'addDelegation',data:JSON.stringify([rec])});
    if(res&&res.status==='ok'){
      showToast('✅ تم إنشاء التكليف وتفعيله','s');
      document.getElementById('delegCreateModal')?.remove();
      await loadDelegations(); updateDelegBadge();
    } else {
      showToast('تعذّر الإرسال: '+((res&&(res.hint||res.msg))||'خطأ'),'w');
    }
  }catch(e){ showToast('خطأ في الاتصال','w'); }
}
async function revokeDeleg(id){
  if(!confirm('إلغاء هذا التكليف النشط؟'))return;
  showToast('جاري الإلغاء...','i');
  try{
    const res=await jsonpCall({action:'updateDelegation',data:JSON.stringify([{id:id,act:'revoke'}])});
    if(res&&res.status==='ok'){ showToast('تم إلغاء التكليف','s'); document.getElementById('delegModal')?.remove(); await loadDelegations(); updateDelegBadge(); showDelegations(); }
    else { showToast('تعذّر الإلغاء','w'); }
  }catch(e){ showToast('خطأ في الاتصال','w'); }
}

function showApp(){
  if(!user||['s','t','a'].indexOf(user.role)<0){
    try{LS.removeItem('bla_token');LS.removeItem('bla_user');LS.removeItem('bla_role');}catch(e){}
    location.reload();return;
  }
  document.getElementById('loginPage').style.display='none';
  document.getElementById('appShell').style.display='block';
  if(typeof assistMountFaces==='function')assistMountFaces();
  if(typeof assistCheckAI==='function')assistCheckAI();
  if(typeof initAssistAutoHide==='function')initAssistAutoHide();
  ['assistRoot','assistFab','assistPanel'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='';});
  if(typeof initModalWatch==='function')initModalWatch();
  const init=user.name.split(' ').slice(0,2).map(w=>w[0]||'').join('');
  const tav=document.getElementById('topAv');
  tav.className='av av-'+user.role;
  // 📷 صورته في الترويسة إن وُجدت — وإلا الأحرف الأولى كما كان
  const tpic=(typeof photoOf==='function')?photoOf(user):'';
  if(tpic){
    tav.textContent='';
    const im=document.createElement('img');
    im.src=tpic; im.alt=user.name||''; im.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block';
    im.onerror=()=>{ tav.textContent=init; };
    tav.appendChild(im);
  }else{ tav.textContent=init; }
  document.getElementById('topName').textContent=user.name.split(' ').slice(0,3).join(' ');
  const labels={s:'متدرب',t:'مدرب',a:'إداري'};
  const rbadge=document.getElementById('rbadge');
  rbadge.textContent=labels[user.role];
  rbadge.className='role-badge rb-'+user.role;
  if(user.role==='s') buildStudentApp();
  else if(user.role==='t') buildTrainerApp();
  else buildAdminApp();
  /* 🔒 أزرار الترويسة بحسب الدور — بالصنف لا بالأسلوب السطري.
     التكليفات للمدرب والإداري، ومراجعة الحالات للإداري وحده. */
  const tbShow=(id,on)=>{ const el=document.getElementById(id);
    if(el)el.classList.toggle('tb-off',!on); };
  tbShow('delegBtn', user.role==='t'||user.role==='a');
  tbShow('reviewBtn', user.role==='a');
  updateDelegBadge();
  initParticles();
  updateNotifBadges();
  // 🎊 أول دخول بعد التخرّج — مرة واحدة لا تتكرّر
  if(typeof maybeGradCelebrate==='function')maybeGradCelebrate();
}

