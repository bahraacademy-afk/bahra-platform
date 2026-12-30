// ===== STUDENT APP =====
function buildStudentApp(){
  const SPAGES=['home','news','community','courses','assigns','exams','performance','schedule','library','record','services','attachments','profile'];
  document.getElementById('sidebar').innerHTML=navHTML('s',SPAGES);
  buildMobNav('s',SPAGES);
  showSPage('home',null);
}

function navHTML(r,pages){
  const map={
    home:{icon:'🏠',lbl:'الرئيسية'},courses:{icon:'📚',lbl:'مقرراتي'},
    performance:{icon:'📊',lbl:'أدائي'},schedule:{icon:'📅',lbl:'الجدول'},
    profile:{icon:'👤',lbl:'ملفي'},students:{icon:'👥',lbl:'قوائم الفصول'},
    attendance:{icon:'✅',lbl:'تسجيل الحضور'},grades:{icon:'📝',lbl:'رصد الدرجات'},
    attlog:{icon:'🗂️',lbl:'سجل الغياب اليومي'},
    lesson:{icon:'📝',lbl:'تحضير الدروس'},lessons:{icon:'📚',lbl:'تحاضير المدربين'},
    alerts:{icon:'🔔',lbl:'الإشعارات'},attachments:{icon:'📎',lbl:'المرفقات'},
    overview:{icon:'🏠',lbl:'لوحة المتابعة'},all_students:{icon:'🎓',lbl:'المتدربون'},
    dashboard:{icon:'📈',lbl:'لوحة المؤشرات والأوائل'},
    accounts:{icon:'👥',lbl:'المتدربون والمدربون'},
    graduates:{icon:'🎓',lbl:'الخريجون'},
    manage_courses:{icon:'📖',lbl:'المقررات والتسجيل'},
    all_courses:{icon:'📚',lbl:'المقررات'},reports:{icon:'📊',lbl:'التقارير'},
    settings:{icon:'⚙️',lbl:'الإعدادات'},
    record:{icon:'🏅',lbl:'السجل التدريبي'},
    services:{icon:'📝',lbl:'الخدمات'},
    library:{icon:'📚',lbl:'المكتبة'},
    requests:{icon:'📋',lbl:'الطلبات والمتابعة'},
    maintenance:{icon:'🧰',lbl:'الصيانة'},
    news:{icon:'📰',lbl:'الأخبار والإعلانات'},
    community:{icon:'💬',lbl:'المجتمع والقروبات'},
    assigns:{icon:'📤',lbl:'الواجبات'},exams:{icon:'🧪',lbl:'الاختبارات'}
  };
  const ac=r==='s'?'active':r==='t'?'active at':'active aa';
  const secs=NAV_SECS[r]||{}, ovr=NAV_LBL_OVR[r]||{};
  return pages.map(p=>{ const m=ovr[p]||map[p]||{};
    return (secs[p]?`<div class="snav-sec">${esc(secs[p])}</div>`:'')
    +`<div class="sitem" onclick="show${r.toUpperCase()}Page('${jsq(p)}',this)" id="sn-${p}"><span class="sicon">${m.icon||'📌'}</span>${m.lbl||p}</div>`;}).join('');
}
/* نفس المُعرّف بمعنى أوسع عند الإداري: «سجل الغياب» صار يضم التحاضير */
const NAV_LBL_OVR={a:{attlog:{icon:'🗂️',lbl:'متابعة التدريب'}}};
/* 🗂️ عنوان القسم يسبق البند الذي اسمه مفتاح هنا — فتنقسم القائمة إلى
   مجموعات قصيرة بدل قائمة واحدة طويلة. */
const NAV_SECS={
  a:{overview:'الرئيسية', accounts:'الأشخاص', manage_courses:'التدريب',
     attlog:'المتابعة اليومية', reports:'التقارير', maintenance:'النظام'},
  t:{home:'الرئيسية', attendance:'التحضير والدرجات', students:'متدربوني',
     library:'المتابعة والمرفقات'},
  s:{home:'الرئيسية', courses:'دراستي', services:'خدماتي'}
};

function buildMobNav(r,pages){
  const map={home:'🏠',courses:'📚',performance:'📊',schedule:'📅',profile:'👤',students:'👥',attendance:'✅',attlog:'🗂️',lesson:'📝',lessons:'📚',grades:'📝',alerts:'🔔',attachments:'📎',overview:'🏠',graduates:'🎓',all_students:'🎓',all_courses:'📚',reports:'📊',services:'📝',requests:'📋',dashboard:'📈',accounts:'👥',settings:'⚙️',library:'📚',record:'🏅',manage_courses:'📖',maintenance:'🧰',news:'📰',community:'💬',assigns:'📤',exams:'🧪'};
  const lbls={home:'الرئيسية',courses:'مقرراتي',performance:'أدائي',schedule:'جدولي',profile:'ملفي',students:'الفصول',attendance:'الحضور',attlog:r==='a'?'متابعة التدريب':'سجل الغياب اليومي',lesson:'تحضير الدروس',lessons:'تحاضير المدربين',graduates:'الخريجون',grades:'الدرجات',alerts:'إشعارات',attachments:'مرفقات',overview:'الرئيسية',all_students:'المتدربون',all_courses:'المقررات',reports:'تقارير',services:'الخدمات',requests:'الطلبات',dashboard:'الأوائل',accounts:'الأشخاص',settings:'الإعدادات',library:'المكتبة',record:'السجل',manage_courses:'المقررات',maintenance:'الصيانة',news:'الأخبار',community:'المجتمع',assigns:'الواجبات',exams:'الاختبارات'};
  window._mobPages={pages,role:r,map,lbls,active:pages[0]};
  // ⭐ الصفحات الأربع الأكثر استخداماً لكل دور في الشريط السفلي، والباقي في «المزيد»
  const PRIMARY={s:['home','courses','schedule','services'],
                 t:['home','attendance','grades','requests'],
                 a:['overview','accounts','manage_courses','requests']};
  const prim=(PRIMARY[r]||[]).filter(p=>pages.includes(p));
  while(prim.length<4){ const nxt=pages.find(p=>!prim.includes(p)); if(!nxt)break; prim.push(nxt); }
  const rest=pages.filter(p=>!prim.includes(p));
  window._mobPrimary=prim;
  window._mobOverflow={items:rest,map,lbls};
  const mn=document.getElementById('mobNav');
  const fn=document.getElementById('fabNav'); if(fn) fn.style.display='none';
  if(mn){
    mn.classList.remove('off');
    mn.innerHTML=prim.map(p=>`<button class="mni" data-pg="${esc(p)}" onclick="mobNav('${jsq(p)}',this,'${jsq(r)}')">
        <span class="mni-ico">${map[p]||'📌'}</span><span class="mni-lbl">${esc(lbls[p]||p)}</span></button>`).join('')
      +`<button class="mni" id="mniMore" onclick="toggleMoreMenu(event,'${jsq(r)}')">
        <span class="mni-ico">☰</span><span class="mni-lbl">المزيد</span><span class="mni-dot" id="mniDot"></span></button>`;
    mn.style.display='';
  }
  renderFabMenu();
  setMobActive(window._mobPages.active);
}
// إبراز الصفحة الحالية في الشريط السفلي
function setMobActive(page){
  const mn=document.getElementById('mobNav'); if(!mn)return;
  const prim=window._mobPrimary||[];
  mn.querySelectorAll('.mni').forEach(b=>b.classList.remove('on'));
  const hit=[...mn.querySelectorAll('.mni[data-pg]')].find(b=>b.dataset.pg===String(page));
  if(hit)hit.classList.add('on');
  else if(!prim.includes(page)){ const more=document.getElementById('mniMore'); if(more)more.classList.add('on'); }
}
window.setMobActive=setMobActive;
// رسم قائمة الزر العائم
function renderFabMenu(){
  const o=window._mobPages||{}; const fm=document.getElementById('fabMenu'); if(!fm||!o.pages)return;
  fm.innerHTML=o.pages.map(p=>`<button class="fab-item ${p===o.active?'active':''}" onclick="mobNav('${jsq(p)}',null,'${jsq(o.role)}');toggleFab(false)">
    <span class="fi-lbl">${o.lbls[p]||p}</span>
    <span class="fi-ico">${o.map[p]||'📌'}</span>
  </button>`).join('');
}
// فتح/إغلاق الزر العائم
function toggleFab(force){
  const menu=document.getElementById('fabMenu'), btn=document.getElementById('fabBtn'), bd=document.getElementById('fabBackdrop');
  const wasOpen=menu?.classList.contains('open');
  const open=(force===undefined)?!wasOpen:!!force;
  if(!menu||!btn||!bd)return;
  menu.classList.toggle('open',open);
  btn.classList.toggle('open',open);
  bd.classList.toggle('open',open);
  document.getElementById('fabIcon').textContent=open?'✕':'⋮';
}
// تحديث تنبيه الزر العائم بناءً على الإشعارات
function updateFabDot(){ try{ const n=(getNotifications&&getNotifications().length)||0; const d=document.getElementById('mniDot'); if(d)d.classList.toggle('on',n>0);}catch(e){} }
// قائمة "المزيد" المنبثقة
function toggleMoreMenu(e,r){
  e.stopPropagation();
  let m=document.getElementById('moreMenu');
  if(m){closeMoreMenu();return;}
  // خلفية معتمة + إخفاء فقاعة المساعد حتى لا تغطّي آخر عنصر
  const bd=document.createElement('div'); bd.id='moreBackdrop'; bd.className='more-backdrop';
  bd.onclick=closeMoreMenu; document.body.appendChild(bd);
  const aw=document.getElementById('assistWidget'); if(aw)aw.style.visibility='hidden';
  const o=window._mobOverflow||{items:[]};
  m=document.createElement('div');
  m.id='moreMenu';
  m.className='more-menu';
  const act=(window._mobPages||{}).active;
  m.innerHTML=o.items.map(p=>`<button style="${p===act?'background:color-mix(in srgb,var(--brand-1) 18%,transparent);border-color:rgba(106,184,247,.35);color:var(--acc-b)':''}" onclick="mobNav('${jsq(p)}',null,'${jsq(r)}')"><span style="font-size:20px">${o.map[p]||'📌'}</span><span>${esc(o.lbls[p]||p)}</span></button>`).join('');
  document.body.appendChild(m);
  // إغلاق عند الضغط خارجها
  setTimeout(()=>{document.addEventListener('click',function closeMore(ev){if(!m.contains(ev.target)){closeMoreMenu();document.removeEventListener('click',closeMore);}});},50);
}
function closeMoreMenu(){
  document.getElementById('moreMenu')?.remove();
  document.getElementById('moreBackdrop')?.remove();
  const aw=document.getElementById('assistWidget'); if(aw)aw.style.visibility='';
}
window.toggleMoreMenu=toggleMoreMenu;window.closeMoreMenu=closeMoreMenu;

function mobNav(page,btn,r){
  if(window._mobPages){ window._mobPages.active=page; renderFabMenu(); }
  const side=document.getElementById('sn-'+page);   // حافظ على تظليل القائمة الجانبية أيضاً
  setMobActive(page);
  if(typeof closeMoreMenu==='function')closeMoreMenu();
  if(r==='s')showSPage(page,side);
  else if(r==='t')showTPage(page,side);
  else showAPage(page,side);
}

function showSPage(pg,el,opts){
  const prevPg=window._curPg&&window._curPg.r==='s'?window._curPg.pg:null;
  const samePage=(prevPg===pg);
  window._curPg={r:'s',pg:pg};
  if(el){document.querySelectorAll('.sitem').forEach(i=>i.className='sitem');el.className='sitem active'}
  if(window._mobPages){window._mobPages.active=pg;} if(typeof setMobActive==='function')setMobActive(pg);
  const mc=document.getElementById('mcontent');
  const quiet=!!(opts&&opts.quiet);
  const sc=document.scrollingElement||document.documentElement;
  const keepY=(opts&&opts.keepScroll&&sc)?sc.scrollTop:null;
  const paint=()=>{try{
    if(!quiet)mc.style.animation='fadeIn .3s ease';
    mc.innerHTML=sPgs[pg]?sPgs[pg]():pageMissing(pg,"showSPage('home',null)");
    renderThemeRibbon(); markPainted_();
    if(!quiet)animCards();
    if(currentLang==='en')translateNode(mc);
    if(keepY!=null&&sc)sc.scrollTop=keepY;
  }catch(err){pageErr(mc,err,()=>showSPage(pg,null));}};
  if(quiet){paint();return;}
  mc.innerHTML='';
  mc.style.animation='none';
  setTimeout(paint,10);
  if(typeof triggerPageSyncOnNav==='function')triggerPageSyncOnNav(pg,opts,samePage);
}

// ===== المكتبة العلمية (نظري + عملي لكل المقررات) =====
// scope: مصفوفة أكواد مسموحة (مقررات الطالب)، أو null = كل المقررات
/* ============================================================
 * 🎓 سجل التخصصات المركزي
 * ------------------------------------------------------------
 * كان التخصص نصّاً حرّاً يُكتب في المقرر والمتدرب والمدرب والإداري،
 * فهمزةٌ غلط («الألكترونيات») تصنع تخصصاً مستقلاً بصمت ولا طريقة
 * لتصحيحه. السجل هنا، والنماذج تختار منه، والتصحيح يمرّ على الكل.
 * ============================================================ */
let specsDB=[];
async function loadSpecs(){
  const rows=await fetchSheet('التخصصات!A:C').catch(()=>[]);
  specsDB=[];
  for(let i=1;i<rows.length;i++){
    const nm=n0(rows[i][0]); if(!nm)continue;
    specsDB.push({name:nm,status:n0(rows[i][1])||'نشط',note:n0(rows[i][2])});
  }
}
window.loadSpecs=loadSpecs;
/* مفتاح مقارنة التخصص — متسامح مع فروق الكتابة اليدوية.
   ⚠️ «إلكترونيات» و«الكترونيات» تخصّص واحد يكتبه البشر بطريقتين،
   وبالمقارنة الحرفية تصبح الخطة الدراسية «مقررات عامة فقط». */
const arNorm=v=>String(v==null?'':v)
  .replace(/[ً-ْٰـ]/g,'')   // تشكيل وتطويل
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/\s+/g,'').trim();
const specKey=v=>arNorm(v);
/* كل التخصصات: المسجّلة + ما وُجد في البيانات (حتى لا يختفي شيء قبل تسجيله) */
function allSpecs(activeOnly){
  const m=new Map();
  (specsDB||[]).forEach(x=>{
    if(activeOnly&&/موقوف/.test(x.status))return;
    m.set(specKey(x.name),{name:x.name,reg:true,status:x.status});
  });
  const add=v=>libSpecList(v).forEach(nm=>{
    if(nm==='جميع الدبلومات')return;
    const k=specKey(nm); if(!m.has(k))m.set(k,{name:nm,reg:false,status:'نشط'});
  });
  (catalog||[]).forEach(c=>add(c.specs));
  (students||[]).forEach(x=>add(x.spec));
  (trainersDB||[]).forEach(x=>add(x.spec));
  return [...m.values()].sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));
}
/* ============================================================
 * 📚 ترتيب المقررات — الفصل التدريبي ثم رقم الرمز
 * ------------------------------------------------------------
 * ⚠️ كانت كل القوائم تتبع ترتيب صفوف الورقة: مقرر الفصل الثالث قبل
 * الأول، و«151 مصيم» قبل «101 منتج». الآن ترتيبٌ واحد في كل مكان:
 * المكتبة والخطة والتسجيل وقوائم المقررات.
 * ============================================================ */
const TERM_ORD_={'الأول':1,'الاول':1,'الثاني':2,'الثانى':2,'الثالث':3,'الرابع':4,'الخامس':5,'السادس':6,
                 'أول':1,'اول':1,'ثاني':2,'ثان':2,'ثالث':3,'رابع':4,'خامس':5,'سادس':6};
function termOrd(v){
  const t=String(v==null?'':v).replace(/\s+/g,' ').trim();
  if(!t)return 99;
  if(TERM_ORD_[t]!=null)return TERM_ORD_[t];
  const k=arNorm(t);
  for(const key in TERM_ORD_) if(arNorm(key)===k)return TERM_ORD_[key];
  const d=t.match(/\d+/);
  return d?parseInt(d[0],10):99;
}
/* رقم الرمز أولاً («101 منتج» → 101)، ثم نصّه لفضّ التعادل */
function codeSortKey(code){
  const t=String(code==null?'':code).trim();
  const d=t.match(/\d+/);
  return [d?parseInt(d[0],10):99999, t];
}
function catCmp(a,b){
  const ta=termOrd(a&&a.term), tb=termOrd(b&&b.term);
  if(ta!==tb)return ta-tb;
  const [na,sa]=codeSortKey(a&&a.code), [nb,sb]=codeSortKey(b&&b.code);
  if(na!==nb)return na-nb;
  if(sa!==sb)return String(sa).localeCompare(String(sb),'ar');
  return String((a&&a.name)||'').localeCompare(String((b&&b.name)||''),'ar');
}
function catSort(list){ return (list||[]).slice().sort(catCmp); }
window.termOrd=termOrd;window.codeSortKey=codeSortKey;window.catCmp=catCmp;window.catSort=catSort;

/* 🎓 خطة المتدرب = مقررات تخصصه + المقررات العامة.
   ⚠️ كانت «الخطة» كل الكتالوج بلا تمييز، فمتدرب إلكترونيات تُحسب عليه
   مواد الميكانيكا: «نسبة إكمال ٦٦٪» و«١٧ مادة لم تُؤخذ بعد» وهي ليست
   من خطته إطلاقاً. الآن تُقاس على تخصصه وحده. */
function planForSpec(spec){
  const k=specKey(spec||'');
  return catSort((catalog||[]).filter(c=>{
    const L=libSpecList(c.specs);
    if(!L.length||L.indexOf('جميع الدبلومات')>-1)return true;   // مقرر عام
    if(!k)return true;                                          // متدرب بلا تخصص: الخطة كلها
    return L.some(x=>specKey(x)===k);
  }));
}
function planForStudent(st){ return planForSpec(st&&st.spec); }
/* هل هذه الحالة = خرّيج؟ (العمود J في قاعدة البيانات المركزية)
   ⚠️ تُكتب باليد: خرّيج / خريج / متخرج / متخرّجة … فالمقارنة الحرفية
   بـ'خرّيج' وحدها تُبقي الخرّيج في قوائم النشطين ولا تُظهر له تخرّجه. */
const GRAD_ST_=['خريج','خريجه','متخرج','متخرجه','تخرج','graduate','graduated','alumni','alumnus'];
function isGradStatus(v){
  const k=arNorm(v).toLowerCase();
  return !!k&&GRAD_ST_.indexOf(k)>-1;
}
function isGraduate(u){
  const x=u||(typeof user!=='undefined'?user:null);
  return !!(x&&isGradStatus(x.status));
}
/* نص الدفعة كما يُعرض.
   ⚠️ كانت الشارة تطبع «دفعة ${القيمة}» والقيمة في الورقة مكتوبة
   «دفعة شعبة 1» — فتخرج «دفعة دفعة شعبة 1». البادئة تُضاف فقط إن غابت. */
function batchTxt(v){
  const t=String(v==null?'':v).trim();
  if(!t)return '';
  // ⚠️ لا تستعمل \b هنا: الحروف العربية ليست \w في JS فلا يتحقّق حدّ الكلمة أبداً
  return /^دفع[ةه]/.test(t)?t:('دفعة '+t);
}
window.planForSpec=planForSpec;window.planForStudent=planForStudent;
window.isGraduate=isGraduate;window.isGradStatus=isGradStatus;window.arNorm=arNorm;
window.batchTxt=batchTxt;

/* ============================================================
 * 📷 الصورة الشخصية — العمود L في «قاعدة بيانات مركزي»
 * ------------------------------------------------------------
 * ترفعها الإدارة من «الأشخاص». تُعرض بدل الأحرف الأولى في
 * الأوائل ولوحة التخرّج وبطاقة التهنئة. الرابط http/https فقط:
 * يُعرض لكل المستخدمين، فلا نقبل مخطّطاً آخر.
 * ============================================================ */
function photoOf(x){
  if(!x)return '';
  const direct=safeUrl(x.photo||'');
  if(direct)return direct;
  const id=String(x.id||x.sid||'').trim();
  if(!id)return '';
  const rec=(students||[]).concat(graduates||[]).find(s=>String(s.id)===id);
  return rec?safeUrl(rec.photo||''):'';
}
function initialsOf(name){
  const p=String(name||'').trim().split(/\s+/).filter(Boolean);
  return (((p[0]||'').charAt(0))+((p[1]||'').charAt(0)||'')).trim()||'؟';
}
/* لون ثابت لكل اسم — حتى يبقى للمتدرب نفس اللون في كل الشاشات */
const AV_COLORS=['#2b6cb0','#2f855a','#975a16','#9b2c2c','#553c9a','#285e61','#744210','#702459'];
function avColor(key){
  const t=String(key||'');
  let h=0; for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;
  return AV_COLORS[h%AV_COLORS.length];
}
/* صورة أو أحرف أولى — عنصر واحد يُستعمل في كل مكان.
   onerror: الرابط قد يُحذف من Drive لاحقاً، فنرجع للأحرف بدل أيقونة مكسورة. */
function avatarHTML(x,size,cls){
  const nm=String((x&&x.name)||(x&&x.sname)||'');
  const url=photoOf(x);
  const px=parseInt(size,10)||36;
  const st=`width:${px}px;height:${px}px;font-size:${Math.max(10,Math.round(px*.36))}px`;
  const k=(cls?' '+cls:'');
  if(url) return `<span class="uav uav-img${k}" style="${st}">`
    +`<img src="${escUrl(url)}" alt="${escAttr(nm)}" loading="lazy" `
    +`onerror="this.parentNode.classList.remove('uav-img');this.parentNode.textContent=this.alt?this.alt.trim().split(/\\s+/).slice(0,2).map(w=>w[0]||'').join(''):'؟';">`
    +`</span>`;
  return `<span class="uav${k}" style="${st};background:${avColor(nm||(x&&x.id))}">${esc(initialsOf(nm))}</span>`;
}
window.photoOf=photoOf;window.avatarHTML=avatarHTML;window.initialsOf=initialsOf;window.avColor=avColor;
/* كم مرة استُعمل هذا التخصص؟ */
function specUsage(name){
  const k=specKey(name), has=v=>libSpecList(v).some(x=>specKey(x)===k);
  return {courses:(catalog||[]).filter(c=>has(c.specs)).length,
          students:(students||[]).filter(x=>has(x.spec)).length,
          trainers:(trainersDB||[]).filter(x=>has(x.spec)).length,
          admins:(adminsDB||[]).filter(x=>has(x.spec)).length};
}
window.allSpecs=allSpecs;window.specUsage=specUsage;window.specKey=specKey;

function openSpecs(){
  if(role!=='a'){showToast('إدارة التخصصات من الإدارة','w');return;}
  document.getElementById('specModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='specModal';
  ov.innerHTML=`<div class="modal" style="max-width:620px">
    <div class="modal-title"><span>🎓 تخصصات المعهد</span>
      <button class="modal-close" onclick="document.getElementById('specModal').remove()">✕</button></div>
    <div id="specBody"></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click',e=>{ if(e.target===ov)ov.remove(); });
  renderSpecs();
}
function renderSpecs(){
  const el=document.getElementById('specBody'); if(!el)return;
  const list=allSpecs(false);
  el.innerHTML=`<div class="dlg-hint">القائمة المعتمدة للمعهد — منها تختار في المقرر والمتدرب والمدرب، فلا كتابة حرة ولا أسماء متشابهة. تعديل الاسم هنا يصحّحه في كل مكان.</div>
    <div class="dlg-field">
      <label for="spNew">➕ تخصص جديد</label>
      <div style="display:flex;gap:8px">
        <input id="spNew" placeholder="مثال: تقنية الإلكترونيات الصناعية والتحكم" onkeydown="if(event.key==='Enter'){event.preventDefault();specAdd();}" style="flex:1">
        <button class="btn btn-b" onclick="specAdd()">إضافة</button>
      </div>
    </div>
    ${list.length?`<div class="gtable" style="max-height:46vh;overflow:auto"><table>
      <thead><tr><th>التخصص</th><th>مقررات</th><th>متدربون</th><th>مدربون</th><th>إجراءات</th></tr></thead>
      <tbody>${list.map(x=>{const u=specUsage(x.name);
        return `<tr>
          <td style="text-align:right"><b>${esc(x.name)}</b>${x.reg?'':' <span class="pill py" style="font-size:9.5px">غير مسجّل</span>'}${/موقوف/.test(x.status)?' <span class="pill pr" style="font-size:9.5px">موقوف</span>':''}</td>
          <td style="text-align:center">${u.courses}</td>
          <td style="text-align:center">${u.students}</td>
          <td style="text-align:center">${u.trainers}</td>
          <td style="white-space:nowrap">
            <button class="btn btn-out btn-sm" title="تعديل الاسم في كل مكان" onclick="specRename('${jsq(x.name)}')">✏️</button>
            <button class="btn btn-sm" style="background:#cf1f2f;color:#fff" title="حذف" onclick="specRemove('${jsq(x.name)}')">🗑️</button>
          </td></tr>`;}).join('')}</tbody></table></div>`
      :'<div class="empty"><div class="empty-icon">🎓</div>ما فيه تخصصات بعد — أضف أول تخصص بالأعلى</div>'}
    <div style="font-size:11.5px;color:var(--muted);margin-top:10px">💡 «غير مسجّل» = اسم موجود في البيانات ولم يُضَف للقائمة — أضفه أو صحّحه ليختفي التنبيه.</div>`;
}
async function specSaveList(list){
  const r=await callWrite('saveSpecs',{records:list.map(x=>({name:x.name,status:x.status||'نشط',note:x.note||''}))});
  if(!r||(r.status&&r.status!=='ok')){showToast('تعذّر الحفظ: '+attErrMsg(r&&r.msg,r&&r.hint),'e');return false;}
  await loadSpecs().catch(()=>{});
  return true;
}
async function specAdd(){
  const inp=document.getElementById('spNew'); const nm=String((inp&&inp.value)||'').trim();
  if(!nm){showToast('اكتب اسم التخصص','w');return;}
  if((specsDB||[]).some(x=>specKey(x.name)===specKey(nm))){showToast('التخصص مسجّل سلفاً','w');return;}
  showToast('جاري الحفظ...','i');
  const list=[...(specsDB||[]),{name:nm,status:'نشط',note:''}];
  if(await specSaveList(list)){ if(inp)inp.value=''; showToast('✅ أُضيف «'+nm+'»','s'); renderSpecs(); }
}
async function specRename(oldName){
  const nm=prompt('الاسم الجديد لـ «'+oldName+'»\n(يُصحَّح في المقررات والمتدربين والمدربين والإداريين)',oldName);
  if(nm===null)return;
  const to=String(nm).trim();
  if(!to||specKey(to)===specKey(oldName))return;
  showToast('جاري الفحص...','i');
  const pv=await callWrite('renameSpec',{records:[{from:oldName,to,dry:true}]}).catch(()=>null);
  if(!pv||pv.status!=='ok'){showToast('تعذّرت المعاينة: '+attErrMsg(pv&&pv.msg,pv&&pv.hint),'e');return;}
  const per=pv.per||{};
  const lines=['تعديل «'+oldName+'» ← «'+to+'»','',
    'سيُحدَّث في:',
    '• المقررات: '+(per['قاعدة بيانات المقررات']||0),
    '• المتدربون: '+(per['قاعدة بيانات مركزي']||0),
    '• المدربون: '+(per['قاعدة بيانات المدربين']||0),
    '• الإداريون: '+(per['قاعدة بيانات الاداريين']||0),
    '', 'الإجمالي: '+(pv.total||0)+' صف. متابعة؟'];
  if(!confirm(lines.join('\n')))return;
  showToast('جاري التعديل...','i');
  const r=await callWrite('renameSpec',{records:[{from:oldName,to}]}).catch(()=>null);
  if(!r||r.status!=='ok'){showToast('تعذّر التعديل: '+attErrMsg(r&&r.msg,r&&r.hint),'e');return;}
  showToast('✅ تعدّل في '+(r.total||0)+' صف','s');
  try{ await loadAdmin(); }catch(_){}
  await loadSpecs().catch(()=>{});
  renderSpecs();
}
async function specRemove(name){
  const u=specUsage(name), used=u.courses+u.students+u.trainers+u.admins;
  if(!confirm('حذف «'+name+'»'+(used?('\n\n⚠️ مستعمل في '+used+' سجل — سيُزال منها (المقرر يصير «عام»، والمتدرب بلا تخصص).'):'')+'\n\nمتابعة؟'))return;
  showToast('جاري الحذف...','i');
  const r=await callWrite('renameSpec',{records:[{from:name,remove:true}]}).catch(()=>null);
  if(!r||r.status!=='ok'){showToast('تعذّر الحذف: '+attErrMsg(r&&r.msg,r&&r.hint),'e');return;}
  showToast('🗑️ حُذف «'+name+'»'+(r.total?(' من '+r.total+' سجل'):''),'s');
  try{ await loadAdmin(); }catch(_){}
  await loadSpecs().catch(()=>{});
  renderSpecs();
}
window.openSpecs=openSpecs;window.renderSpecs=renderSpecs;window.specAdd=specAdd;
window.specRename=specRename;window.specRemove=specRemove;

/* ============================================================
 * 📚 المكتبة العلمية — مكتبة لكل تخصص
 * ------------------------------------------------------------
 * كانت مكتبة واحدة تُسرد فيها كل المقررات معاً، فتختلط مواد
 * «إلكترونيات صناعية وتحكم» بمواد أي تخصص آخر. التخصص موجود أصلاً
 * في «الخطة الدراسية» (عمود التخصصات) — صار يقسّم المكتبة.
 * مقرر بلا تخصص = مادة عامة تظهر في كل التخصصات.
 * ============================================================ */
function libSpecList(v){ return String(v==null?'':v).split(/[|,،؛;\/]/).map(x=>x.trim()).filter(Boolean); }
const LIB_ALL='__all__', LIB_GEN='__gen__';
function libSpecsIn(cats){
  const m=new Map(); let gen=0;
  (cats||[]).forEach(c=>{
    const L=libSpecList(c.specs);
    if(!L.length||L.indexOf('جميع الدبلومات')>-1){ gen++; return; }
    L.forEach(x=>m.set(x,(m.get(x)||0)+1));
  });
  return {specs:[...m.entries()].map(([k,n])=>({spec:k,n}))
            .sort((a,b)=>String(a.spec).localeCompare(String(b.spec),'ar')), gen};
}
function libInSpec(c,spec){
  if(spec===LIB_ALL)return true;
  const L=libSpecList(c.specs);
  const isGen=!L.length||L.indexOf('جميع الدبلومات')>-1;
  if(spec===LIB_GEN)return isGen;
  return isGen||L.indexOf(spec)>-1;      // العام يظهر مع كل تخصص
}
/* تخصص المستخدم الافتراضي: المتدرب تخصصه، والمدرب تخصصه، والإداري الكل */
function libMySpec(){
  try{
    if(role==='s'){ const me=(students||[]).find(x=>String(x.id)===String(user.id));
      const sp=libSpecList((me&&me.spec)||user.spec||''); return sp[0]||''; }
    if(role==='t'){ const me=(trainersDB||[]).find(x=>String(x.id)===String(user.id)||nrmName(x.name)===nrmName(user.name));
      const sp=libSpecList((me&&me.spec)||''); return sp[0]||''; }
  }catch(_){}
  return '';
}
function libPick(spec){
  window._libSpec=spec;
  try{
    const act=document.querySelector('#sidebar .sitem.active');
    const fn=(role==='s')?showSPage:(role==='t')?showTPage:showAPage;
    fn('library', act&&act.id==='sn-library'?act:document.getElementById('sn-library'));
  }catch(_){}
}
window.libPick=libPick;window.libSpecList=libSpecList;window.libInSpec=libInSpec;
function buildLibrary(scope, canAdd){
  const norm=c=>normCode(c);
  let cats=(catalog||[]).filter(c=>{
    const m=getCourseMaterials(c.code);
    const has=m.theory.length||m.practical.length;
    if(scope){ // الطالب: مقرراته فقط (حتى لو ما فيها مواد نعرضها لكن فاضية)
      return scope.some(code=>norm(code)===norm(c.code));
    }
    return canAdd?true:has; // المدرب/الإداري: الكل (canAdd يعرض حتى الفارغة للإضافة)
  });
  // إزالة التكرار بالكود
  const seen=new Set();cats=cats.filter(c=>{const k=norm(c.code);if(seen.has(k))return false;seen.add(k);return true;});
  cats=catSort(cats);          // 📚 الفصل التدريبي ثم الرمز — لا ترتيب الورقة
  // ── التخصصات المتاحة في هذا النطاق ──
  const {specs,gen}=libSpecsIn(cats);
  let pick=window._libSpec;
  if(pick===undefined||pick===null){
    const mine=libMySpec();
    pick=(mine&&specs.some(x=>x.spec===mine))?mine:LIB_ALL;
    window._libSpec=pick;
  }
  if(pick!==LIB_ALL&&pick!==LIB_GEN&&!specs.some(x=>x.spec===pick)){ pick=LIB_ALL; window._libSpec=pick; }
  const shown=cats.filter(c=>libInSpec(c,pick));
  const cntOf=sp=>cats.filter(c=>libInSpec(c,sp)).length;
  const tabs=(specs.length>1||(specs.length===1&&gen))
    ? `<div class="pg-tabs" role="tablist">
        <button class="pg-tab${pick===LIB_ALL?' on':''}" role="tab" aria-selected="${pick===LIB_ALL}" onclick="libPick('${LIB_ALL}')"><span>📚</span><span>كل التخصصات</span><span class="pg-tab-n">${cats.length}</span></button>
        ${specs.map(x=>`<button class="pg-tab${pick===x.spec?' on':''}" role="tab" aria-selected="${pick===x.spec}" onclick="libPick('${jsq(x.spec)}')" title="${escAttr(x.spec)}"><span>🎓</span><span>${esc(x.spec)}</span><span class="pg-tab-n">${cntOf(x.spec)}</span></button>`).join('')}
        ${gen?`<button class="pg-tab${pick===LIB_GEN?' on':''}" role="tab" aria-selected="${pick===LIB_GEN}" onclick="libPick('${LIB_GEN}')"><span>🌐</span><span>مواد عامة</span><span class="pg-tab-n">${gen}</span></button>`:''}
      </div>` : '';
  const totalMats=shown.reduce((a,c)=>{const m=getCourseMaterials(c.code);return a+m.theory.length+m.practical.length;},0);
  const secBlock=(lbl,arr)=>arr.length?`<div style="margin-top:8px"><div style="font-size:11px;color:var(--muted);margin-bottom:5px">${lbl}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${arr.map(matChipHTML).join('')}</div></div>`:'';
  const specChipsOf=c=>{
    const L=libSpecList(c.specs);
    if(!L.length||L.indexOf('جميع الدبلومات')>-1)
      return '<span class="lib-sp gen">🌐 عام — لكل التخصصات</span>';
    return L.map(x=>`<span class="lib-sp">🎓 ${esc(x)}</span>`).join('');
  };
  const cards=shown.map(c=>{
    const m=getCourseMaterials(c.code);
    const empty=!m.theory.length&&!m.practical.length;
    const matNames=[...m.theory,...m.practical].map(x=>(x&&(x.name||x.title))||'').join(' ');
    const sTxt=`${c.name||''} ${c.code||''} ${c.term||''} ${c.specs||''} ${matNames}`.toLowerCase();
    return `<div class="ccard libcard" data-s="${esc(sTxt)}" style="cursor:default">
      <div class="cc-top"><div><div class="cc-name">${esc(c.name||c.code)}</div><div class="cc-meta">${esc(c.code)}${c.term?' · '+esc(fmtTerm(c.term)):''}</div></div>
        <span class="pill ${empty?'py':'pg'}">${empty?'لا مواد':(m.theory.length+m.practical.length)+' مادة'}</span></div>
      <div class="lib-sprow">${specChipsOf(c)}</div>
      ${c.prereq?`<div style="margin-top:8px"><span style="display:inline-block;background:rgba(244,162,97,.15);color:var(--acc-y);border:1px solid rgba(244,162,97,.3);border-radius:10px;padding:3px 10px;font-size:11px;font-weight:600">📌 المتطلب السابق: ${esc(c.prereq)}</span></div>`:''}
      ${secBlock('📘 نظري',m.theory)}${secBlock('🔧 عملي',m.practical)}
      ${empty?'<div style="font-size:12px;color:var(--muted);margin-top:8px">لم تُضف مواد لهذا المقرر بعد</div>':''}
      ${canAdd?`<div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)"><button class="btn btn-out btn-sm" onclick='libAddMat(${jsonAttr({code:c.code,name:c.name})})'>➕ أضف مادة علمية</button></div>`:''}
    </div>`;
  }).join('');
  const pickLbl=pick===LIB_ALL?'كل التخصصات':pick===LIB_GEN?'المواد العامة':pick;
  return `
    <div class="stitle">📚 المكتبة العلمية</div>
    ${tabs}
    <div class="alert ab"><span class="aicon">📖</span>${scope?'المواد العلمية لمقرراتك':'المواد العلمية'} · <b>${esc(pickLbl)}</b> · ${shown.length} مقرر · ${totalMats} مادة${(pick!==LIB_ALL&&pick!==LIB_GEN&&gen)?' <span style="color:var(--muted)">(تشمل المواد العامة)</span>':''}</div>
    ${(!specs.length&&!scope&&canAdd)?`<div class="alert aw" style="margin-bottom:10px"><span class="aicon">💡</span>لفصل المكتبة إلى تخصصات: افتح «المقررات ← الخطة الدراسية» وحدّد «التخصصات» لكل مقرر من زر التعديل ✏️ — وكل تخصص تصير له مكتبته.</div>`:''}
    ${shown.length?`<div class="list-search"><span class="ls-ico">🔍</span><input type="text" id="libSearchBox" placeholder="ابحث عن مقرر أو مادة أو تخصص..." oninput="libFilter(this.value)"><span class="ls-clear" onclick="libFilterClear()">✕</span></div>`:''}
    ${shown.length?`<div class="cgrid" id="libGrid">${cards}</div><div class="empty" id="libNoRes" style="display:none"><div class="empty-icon">🔍</div>لا نتائج مطابقة</div>`
      :`<div class="empty"><div class="empty-icon">📭</div>${specs.length?'لا توجد مواد في «'+esc(pickLbl)+'»':'لا توجد مواد علمية بعد'}</div>`}`;
}
// فلترة المكتبة حسب البحث
function libFilter(q){
  q=(q||'').trim().toLowerCase();
  const grid=document.getElementById('libGrid'); if(!grid)return;
  let shown=0;
  grid.querySelectorAll('.libcard').forEach(el=>{
    const hit=!q||(el.getAttribute('data-s')||'').includes(q);
    el.style.display=hit?'':'none'; if(hit)shown++;
  });
  const nr=document.getElementById('libNoRes'); if(nr)nr.style.display=shown?'none':'block';
  const cl=document.querySelector('.list-search .ls-clear'); if(cl)cl.style.display=q?'flex':'none';
}
function libFilterClear(){ const b=document.getElementById('libSearchBox'); if(b){b.value='';libFilter('');b.focus();} }
// إضافة مادة علمية سريعة (للمدرب/الإداري) — تُدمج مع مواد المقرر الحالية
function libAddMat(info){
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';overlay.id='libMatModal';
  overlay.innerHTML=`<div class="modal" style="max-width:440px">
    <div class="modal-title"><span>➕ مادة علمية — ${esc(info.name||info.code)}</span><button class="modal-close" onclick="document.getElementById('libMatModal').remove()">✕</button></div>
    <div style="padding:6px 0">
      <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">النوع</label>
      <select id="libMatType" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card2);color:var(--text);font-size:14px;margin-bottom:12px">
        <option value="theory">📘 نظري</option><option value="practical">🔧 عملي</option>
      </select>
      <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">اسم المادة (اختياري)</label>
      <input id="libMatTitle" placeholder="مثال: شرح الوحدة الأولى" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card2);color:var(--text);font-size:14px;margin-bottom:14px">
      <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">📎 ارفع ملف المادة</label>
      <input type="file" id="libMatFile" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,image/*,application/pdf" style="width:100%;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--card2);color:var(--text);font-size:13px">
      <div style="font-size:11px;color:var(--muted);margin-top:4px">PDF أو مستند أو صورة — يُحفظ تلقائياً (الحد 5 ميجا)</div>
      <div style="text-align:center;color:var(--muted);font-size:12px;margin:12px 0 8px;position:relative"><span style="background:var(--card2,var(--card));padding:0 10px">— أو —</span></div>
      <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">🔗 الصق رابطاً (للفيديو والملفات الكبيرة)</label>
      <input id="libMatUrl" placeholder="رابط Google Drive / YouTube / أي رابط" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card2);color:var(--text);font-size:14px">
    </div>
    <div style="display:flex;gap:10px;margin-top:14px">
      <button class="btn btn-out" style="flex:1" onclick="document.getElementById('libMatModal').remove()">إلغاء</button>
      <button class="btn btn-b" style="flex:1" onclick="libSaveMat('${jsq(info.code)}')">حفظ</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
}
async function libSaveMat(code){
  const type=document.getElementById('libMatType').value;
  let title=document.getElementById('libMatTitle').value.trim();
  let url=document.getElementById('libMatUrl').value.trim();
  // إذا اختار ملفاً، نرفعه أولاً ونأخذ رابطه
  const fileInput=document.getElementById('libMatFile');
  if(fileInput && fileInput.files && fileInput.files[0]){
    const f=fileInput.files[0];
    if(f.size>5*1024*1024){showToast('حجم الملف كبير (الحد 5 ميجا) — للملفات الكبيرة استخدم رابطاً','w');return;}
    if(!title) title=f.name.replace(/\.[^.]+$/,'');
    showToast('جاري رفع الملف...','i');
    const b64=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej();r.readAsDataURL(f);}).catch(()=>'');
    if(!b64){showToast('تعذّر قراءة الملف','e');return;}
    let up=null;
    try{ up=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'uploadFile',fileData:b64,fileName:f.name,mime:f.type||'application/octet-stream'}),2); }catch(e){ up=null; }
    if(!up||up.status!=='ok'||!up.url){showToast('تعذّر رفع الملف — جرّب لصق رابط بدلاً منه، أو تأكد من نشر الخادم (v17)','e');return;}
    url=up.url;
  }
  if(!url){showToast('ارفع ملفاً أو الصق رابطاً','w');return;}
  const c=(catalog||[]).find(x=>normCode(x.code)===normCode(code));
  if(!c){showToast('المقرر غير موجود','e');return;}
  const cur=getCourseMaterials(code);
  const arr=type==='theory'?cur.theory.slice():cur.practical.slice();
  arr.push({title,url});
  const rec={code:c.code,name:c.name,term:c.term,units:c.units,hours:c.hours,specs:c.specs||'',
    matTheory:type==='theory'?serializeMaterials(arr):serializeMaterials(cur.theory),
    matPractical:type==='practical'?serializeMaterials(arr):serializeMaterials(cur.practical),
    oldCode:c.code};
  showToast('جاري الحفظ...','i');
  try{
    const r=await jsonpCall({action:'updateCourse',data:JSON.stringify([rec])});
    if(!r || (r.status!=='ok' && r.ok!==true)){
      const m=(r&&(r.hint||r.msg))||'';
      if(m==='forbidden'||/صلاح|forbidden/i.test(m)) showToast('ما عندك صلاحية إضافة مواد (الإداري فقط)','e');
      else if(m==='unauthorized'||/unauthorized/i.test(m)) showToast('انتهت الجلسة — سجّل خروج ثم دخول من جديد','e');
      else showToast('تعذّر الحفظ'+(m?' — '+m:''),'e');
      return;
    }
    document.getElementById('libMatModal')?.remove();
    showToast('✅ تمت إضافة المادة','s');
    if(user.role==='t'){await loadTrainer();showTPage('library',document.getElementById('sn-library'));}
    else{await loadAdmin();showAPage('library',document.getElementById('sn-library'));}
  }catch(e){showToast('تعذّر الاتصال مؤقتاً — تحقق من الإنترنت وحاول مرة أخرى','e');}
}
window.libAddMat=libAddMat;window.libSaveMat=libSaveMat;

/* ============================================================
 * 🎓 لوحة التخرّج — للخرّيج وحده
 * ------------------------------------------------------------
 * كان الخرّيج يرى نفس شاشة المتدرب الجاري: «لا توجد مواد حالية»
 * و«١٧ مادة لم تُؤخذ بعد» ونسبة خطة ناقصة — وهو أنهى كل شيء.
 * ============================================================ */
function gradPanelHTML(){
  if(!isGraduate())return '';
  const first=String(user.name||'').trim().split(/\s+/)[0]||'';
  const done=completedCourses(courses);
  const gpa=gpaDisplay(courses), avg=avgPctDisplay(courses);
  const units=done.reduce((a,c)=>{
    const cat=(catalog||[]).find(x=>normCode(x.code)===normCode(c.code));
    return a+(parseFloat(cat&&cat.units)||0);
  },0);
  const cert=String(user.cert||'').trim();
  const honor=honorTxt(courses);
  const pic=photoOf(user);
  return `
  <div class="grad-hero anim-up">
    <div class="grad-ray" aria-hidden="true"></div>
    <div class="grad-conf" aria-hidden="true">${Array.from({length:14},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>
    ${pic?`<span class="grad-photo"><img src="${escUrl(pic)}" alt="${escAttr(user.name||'')}"
      onerror="const d=document.createElement('div');d.className='grad-cap';d.textContent='🎓';this.parentNode.replaceWith(d)"></span>`
      :`<div class="grad-cap" aria-hidden="true">🎓</div>`}
    <div class="grad-t1">ألف مبروك التخرّج</div>
    <div class="grad-t2">أهلاً بخرّيجنا ${esc(first)}${user.spec?' · '+esc(user.spec):''}${user.grp?' · الشعبة '+esc(user.grp):''}</div>
    <div class="grad-line"></div>
    <div class="grad-stats">
      <div class="grad-s"><b>${esc(gpa)}</b><span>المعدّل التراكمي /5</span></div>
      <div class="grad-s"><b>${esc(avg)}</b><span>متوسط الدرجات</span></div>
      <div class="grad-s"><b>${done.length||courses.length}</b><span>مقرر مكتمل</span></div>
      ${units?`<div class="grad-s"><b>${Math.round(units)}</b><span>وحدة دراسية</span></div>`:''}
      ${honor&&honor!=='—'?`<div class="grad-s"><b>${esc(honor)}</b><span>التقدير العام</span></div>`:''}
    </div>
    ${batchTxt(user.gradBatch)?`<div class="grad-batch">${esc(batchTxt(user.gradBatch))}</div>`:''}
    <div class="grad-msg">أنهيت خطتك الدراسية كاملة — نفخر بك، ونتمنّى لك التوفيق في مسيرتك المهنية.</div>
    <div class="grad-acts">
      <button class="btn btn-b" onclick="showSPage('record',null)">🏅 سجلّي التدريبي</button>
      ${cert&&/^https?:\/\//i.test(cert)?`<a class="btn btn-g" style="text-decoration:none" href="${escUrl(cert)}" target="_blank" rel="noopener noreferrer">📜 شهادتي</a>`:''}
      <button class="btn btn-out" onclick="printMyIntro()">📄 تعريف بالتخرّج</button>
      <button class="btn btn-out" onclick="showSPage('courses',null)">📚 كل موادي</button>
    </div>
  </div>`;
}
/* 🏅 أبرز مقررات الخرّيج — بديل «موادك الحالية» الفارغة */
function gradTopHTML(){
  const done=(completedCourses(courses).length?completedCourses(courses):(courses||[]))
    .slice().sort((a,b)=>effPct(b)-effPct(a));
  if(!done.length)return '<div class="alert ab"><span class="aicon">📭</span>لا توجد مقررات مسجّلة في سجلّك</div>';
  const top=done.slice(0,5);
  return `<div class="gtable"><table>
    <thead><tr><th>المقرر</th><th>الدرجة</th><th>التقدير</th></tr></thead>
    <tbody>${top.map(c=>{
      const p=Math.round(effPct(c));
      return `<tr><td style="text-align:right">${esc(c.course)}</td>
        <td class="${p>=60?'ok':'danger'}">${p}%</td>
        <td style="color:var(--muted)">${esc(honorOf(p))}</td></tr>`;
    }).join('')}</tbody>
  </table></div>`;
}
window.gradPanelHTML=gradPanelHTML;window.gradTopHTML=gradTopHTML;

/* ============================================================
 * 🎊 احتفال أول دخول بعد التخرّج — مرة واحدة لا تتكرّر
 * ------------------------------------------------------------
 * العلامة باسم حسابه ودفعته: لو تخرّج في دفعة ثم أُعيد تخريجه
 * في دفعة أخرى يراه مرة جديدة، ولا يراه زميله على نفس الجهاز.
 * ============================================================ */
function gradSeenKey(){
  return 'bla_grad_seen_'+String((user&&user.id)||'guest')+'_'+arNorm((user&&user.gradBatch)||'-');
}
function gradCelebrated(){
  try{ return LS.getItem(gradSeenKey())==='1'; }catch(e){ return true; }
}
function markGradCelebrated(){ try{ LS.setItem(gradSeenKey(),'1'); }catch(e){} }
function maybeGradCelebrate(){
  if(!isGraduate()||gradCelebrated())return;
  markGradCelebrated();                       // قبل العرض: لو انكسر شيء لا يتكرّر كل مرة
  setTimeout(()=>{ try{ gradCelebrate(); }catch(e){} }, 700);
}
function gradCelebrate(){
  if(document.getElementById('gradFx'))return;
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const first=String((user&&user.name)||'').trim().split(/\s+/)[0]||'';
  const fx=document.createElement('div');
  fx.id='gradFx'; fx.className='gfx'; fx.setAttribute('role','dialog');
  fx.setAttribute('aria-label','تهنئة التخرّج');
  const n=reduce?0:70;
  const bits=Array.from({length:n},(_,i)=>`<i style="--x:${Math.round(Math.random()*100)};--d:${(Math.random()*2.2).toFixed(2)};--r:${Math.round(Math.random()*360)};--s:${(2.6+Math.random()*2).toFixed(2)};--w:${6+Math.round(Math.random()*6)}" class="c${i%5}"></i>`).join('');
  fx.innerHTML=`<div class="gfx-bits" aria-hidden="true">${bits}</div>
    <div class="gfx-card">
      <div class="gfx-cap" aria-hidden="true">🎓</div>
      <div class="gfx-t1">ألف مبروك التخرّج${first?'، '+esc(first):''}!</div>
      <div class="gfx-t2">أنهيت رحلتك في معهد المعرفة والإبداع العالي للتدريب — نفخر بك.</div>
      <div class="gfx-acts">
        <button class="btn btn-b" onclick="closeGradFx();openGradCard()">🖼️ بطاقة التهنئة</button>
        <button class="btn btn-out" onclick="closeGradFx()">شكراً، ابدأ</button>
      </div>
    </div>`;
  fx.addEventListener('click',e=>{ if(e.target===fx)closeGradFx(); });
  document.body.appendChild(fx);
  const esc1=e=>{ if(e.key==='Escape'){ closeGradFx(); document.removeEventListener('keydown',esc1); } };
  document.addEventListener('keydown',esc1);
  // القصاصات تنتهي وحدها؛ البطاقة تبقى حتى يغلقها
  setTimeout(()=>{ const b=fx.querySelector('.gfx-bits'); if(b)b.remove(); }, reduce?0:9000);
}
function closeGradFx(){ const f=document.getElementById('gradFx'); if(f)f.remove(); }
window.maybeGradCelebrate=maybeGradCelebrate;window.gradCelebrate=gradCelebrate;
window.closeGradFx=closeGradFx;window.gradCelebrated=gradCelebrated;

/* ============================================================
 * 🖼️ بطاقة تهنئة قابلة للمشاركة — صورة مربّعة بهوية المعهد
 * ترسم على canvas فيحفظها PNG ويشاركها (أو يحفظها من المعاينة).
 * ============================================================ */
function gradCardData(){
  const done=completedCourses(courses);
  return {
    name:String((user&&user.name)||'').trim(),
    spec:String((user&&user.spec)||'').trim(),
    batch:batchTxt(user&&user.gradBatch),
    gpa:gpaDisplay(courses),
    honor:honorTxt(courses),
    n:done.length||(courses||[]).length,
    photo:photoOf(user)
  };
}
function openGradCard(){
  if(!isGraduate()){ showToast('بطاقة التهنئة للخرّيجين','w'); return; }
  const d=gradCardData();
  const ov=document.createElement('div');
  ov.className='modal-overlay'; ov.id='gradCardModal';
  ov.innerHTML=`<div class="modal" style="max-width:460px">
    <div class="modal-title"><span>🖼️ بطاقة التهنئة</span>
      <button class="modal-close" onclick="document.getElementById('gradCardModal').remove()">✕</button></div>
    <div id="gcWrap" style="display:flex;justify-content:center;padding:6px 0 12px">
      <div style="font-size:13px;color:var(--muted)">⏳ جاري تجهيز البطاقة...</div>
    </div>
    <div class="dlg-acts" style="display:flex;gap:9px;flex-wrap:wrap">
      <button class="btn btn-b" style="flex:1;min-width:130px" onclick="gradCardSave()">⬇️ حفظ صورة</button>
      <button class="btn btn-g" style="flex:1;min-width:130px" onclick="gradCardShare()">📤 مشاركة</button>
      <button class="btn btn-out" style="flex:1;min-width:110px" onclick="document.getElementById('gradCardModal').remove()">إغلاق</button>
    </div>
    <div style="font-size:11px;color:var(--muted);margin-top:8px">إن لم تعمل المشاركة على جهازك، احفظ الصورة وشاركها من ألبومك.</div>
  </div>`;
  document.body.appendChild(ov);
  drawGradCard(d).then(cv=>{
    const w=document.getElementById('gcWrap'); if(!w)return;
    window._gcCanvas=cv;
    cv.style.cssText='width:100%;max-width:380px;height:auto;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.35)';
    cv.setAttribute('role','img');
    cv.setAttribute('aria-label','بطاقة تهنئة بتخرّج '+d.name);
    w.innerHTML=''; w.appendChild(cv);
  }).catch(()=>{
    const w=document.getElementById('gcWrap');
    if(w)w.innerHTML='<div style="font-size:13px;color:var(--acc-r)">تعذّر تجهيز البطاقة</div>';
  });
}
/* الرسم على canvas — بلا مكتبات خارجية */
async function drawGradCard(d){
  const S=1080, cv=document.createElement('canvas');
  cv.width=S; cv.height=S;
  const x=cv.getContext('2d');
  const css=v=>{ try{ return getComputedStyle(document.body).getPropertyValue(v).trim()||''; }catch(e){ return ''; } };
  const c1=css('--brand-deep-1')||'#0a2348', c2=css('--brand-deep-2')||'#1a3a6b', c3=css('--brand-2')||'#0d4a80';
  const g=x.createLinearGradient(0,0,S,S);
  g.addColorStop(0,c1); g.addColorStop(.55,c2); g.addColorStop(1,c3);
  x.fillStyle=g; x.fillRect(0,0,S,S);
  // حلقات زخرفية خفيفة
  x.strokeStyle='rgba(255,255,255,.07)'; x.lineWidth=2;
  for(let i=0;i<7;i++){ x.beginPath(); x.arc(S*0.88,S*0.1,70+i*58,0,Math.PI*2); x.stroke(); }
  // إطار ذهبي
  x.strokeStyle='#f4a261'; x.lineWidth=6;
  x.strokeRect(36,36,S-72,S-72);
  const GOLD='#ffd45e';
  x.textAlign='center'; x.direction='rtl';
  const F=(w,s)=>`${w} ${s}px "Segoe UI",Tahoma,Arial,sans-serif`;
  // الصورة أو القبعة
  const cx=S/2, cy=300, R=112;
  let drew=false;
  if(d.photo){
    const img=await new Promise(res=>{
      const im=new Image(); im.crossOrigin='anonymous';
      im.onload=()=>res(im); im.onerror=()=>res(null);
      im.src=d.photo;
      setTimeout(()=>res(null),4000);       // لا ننتظر رابطاً معطّلاً للأبد
    });
    /* ⚠️ crossOrigin='anonymous' شرطٌ لقراءة البطاقة بـtoBlob.
       لو رفض المضيف CORS فشل التحميل ورجعنا للقبعة — والبطاقة تبقى
       قابلة للحفظ والمشاركة. الصورة في بقية الشاشات لا تحتاج CORS. */
    if(img){
      x.save(); x.beginPath(); x.arc(cx,cy,R,0,Math.PI*2); x.clip();
      const sc=Math.max(R*2/img.width,R*2/img.height);
      x.drawImage(img,cx-img.width*sc/2,cy-img.height*sc/2,img.width*sc,img.height*sc);
      x.restore();
      x.strokeStyle=GOLD; x.lineWidth=8; x.beginPath(); x.arc(cx,cy,R,0,Math.PI*2); x.stroke();
      drew=true;
    }
  }
  if(!drew){ x.font=F('400',150); x.fillStyle='#fff'; x.fillText('🎓',cx,cy+54); }
  x.fillStyle=GOLD; x.font=F('800',62);
  x.fillText('ألف مبروك التخرّج', cx, 500);
  x.fillStyle='#ffffff'; x.font=F('800',50);
  x.fillText(fitTxt(x,d.name,S-180), cx, 580);
  if(d.spec){ x.fillStyle='rgba(255,255,255,.92)'; x.font=F('600',31);
    x.fillText(fitTxt(x,d.spec,S-200), cx, 632); }
  // شريط الأرقام
  const stats=[];
  if(d.gpa&&d.gpa!=='—')stats.push([d.gpa,'المعدّل /5']);
  if(d.honor&&d.honor!=='—')stats.push([d.honor,'التقدير']);
  if(d.n)stats.push([String(d.n),'مقرر']);
  if(stats.length){
    const bw=250, gap=22, tw=stats.length*bw+(stats.length-1)*gap;
    let bx=(S-tw)/2;
    stats.forEach(([v,l])=>{
      x.fillStyle='rgba(0,0,0,.26)'; rrect(x,bx,690,bw,118,20); x.fill();
      x.strokeStyle='rgba(255,255,255,.26)'; x.lineWidth=2; rrect(x,bx,690,bw,118,20); x.stroke();
      x.fillStyle='#fff'; x.font=F('800',44); x.fillText(fitTxt(x,v,bw-30),bx+bw/2,748);
      x.fillStyle='rgba(255,255,255,.88)'; x.font=F('500',24); x.fillText(l,bx+bw/2,786);
      bx+=bw+gap;
    });
  }
  if(d.batch){
    x.fillStyle=GOLD; const bw2=x.measureText(d.batch).width;
    x.font=F('800',30);
    const w2=Math.max(260,x.measureText(d.batch).width+70);
    rrect(x,(S-w2)/2,846,w2,62,31); x.fill();
    x.fillStyle='#20170a'; x.fillText(d.batch,cx,888);
    void bw2;
  }
  x.fillStyle='rgba(255,255,255,.9)'; x.font=F('600',28);
  x.fillText('معهد المعرفة والإبداع العالي للتدريب', cx, 980);
  x.fillStyle='rgba(255,255,255,.6)'; x.font=F('400',22);
  x.fillText('تمت بإشراف المؤسسة العامة للتدريب التقني والمهني', cx, 1022);
  return cv;
}
function rrect(x,X,Y,W,H,R){
  x.beginPath();
  x.moveTo(X+R,Y); x.arcTo(X+W,Y,X+W,Y+H,R); x.arcTo(X+W,Y+H,X,Y+H,R);
  x.arcTo(X,Y+H,X,Y,R); x.arcTo(X,Y,X+W,Y,R); x.closePath();
}
/* يقصّ النص إن تجاوز العرض — الأسماء الطويلة كانت تخرج من البطاقة */
function fitTxt(x,t,max){
  t=String(t==null?'':t);
  if(x.measureText(t).width<=max)return t;
  let s=t;
  while(s.length>4&&x.measureText(s+'…').width>max)s=s.slice(0,-1);
  return s+'…';
}
function gradCardName(){
  const n=String((user&&user.name)||'graduate').trim().replace(/\s+/g,'-').replace(/[\\/:*?"<>|]/g,'');
  return 'مبروك-التخرج-'+(n||'graduate')+'.png';
}
function gradCardSave(){
  const cv=window._gcCanvas; if(!cv){showToast('البطاقة لم تجهز بعد','w');return;}
  try{
    const a=document.createElement('a');
    a.download=gradCardName(); a.href=cv.toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
    showToast('✅ تم حفظ البطاقة','s');
  }catch(e){ showToast('تعذّر الحفظ — جرّب الضغط مطوّلاً على الصورة','w'); }
}
async function gradCardShare(){
  const cv=window._gcCanvas; if(!cv){showToast('البطاقة لم تجهز بعد','w');return;}
  const d=gradCardData();
  const txt='ألف مبروك التخرّج — '+d.name+(d.spec?' · '+d.spec:'');
  try{
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
    if(!blob)throw new Error('blob');
    const file=new File([blob],gradCardName(),{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:'تهنئة بالتخرّج',text:txt});
      return;
    }
  }catch(e){ if(e&&e.name==='AbortError')return; }
  gradCardSave();   // جهازه لا يدعم مشاركة الملفات — نحفظها ليشاركها بنفسه
}
window.openGradCard=openGradCard;window.gradCardSave=gradCardSave;
window.gradCardShare=gradCardShare;window.drawGradCard=drawGradCard;window.fitTxt=fitTxt;

/* ============================================================
 * 🏅 شارات الإنجاز — محسوبة من سجلّه، لا تُكتب يدوياً
 * ------------------------------------------------------------
 * كلها تُشتقّ من مقرراته هو وحده، فتظهر للمتدرب في سجلّه
 * وللإدارة في ملفه بلا أي عمود جديد ولا إدخال.
 * المحروم صفر (effPct)، فشارة «بلا رسوب» لا تُمنح بدرجة محروم.
 * ============================================================ */
function achBadges(list,st){
  const cs=(list||[]).slice();
  const done=completedCourses(cs);
  const out=[];
  if(!cs.length)return out;
  const avg=avgScored(done.length?done:cs);
  const maxAbs=cs.reduce((a,c)=>Math.max(a,parseFloat(c.abs)||0),0);
  const scored=scoredOf(cs);
  const top=(re)=>cs.filter(c=>re.test(String(c.course||''))&&effPct(c)>=90);
  const add=(icon,lbl,desc,tone)=>out.push({icon,lbl,desc,tone:tone||'b'});

  if(isGradStatus(st&&st.status))      add('🎓','خرّيج','أنهى خطته التدريبية كاملة','g');
  if(avg!=null&&avg>=90)               add('🏆','ممتاز','متوسط درجاته '+avg+'٪ فأعلى','y');
  else if(avg!=null&&avg>=80)          add('⭐','متفوّق','متوسط درجاته '+avg+'٪','b');
  if(scored.length&&scored.every(c=>effPct(c)>=60))
                                       add('🛡️','بلا رسوب','اجتاز كل مقرراته المرصودة','g');
  if(!maxAbs)                          add('🎯','بلا غياب','لم يُسجَّل عليه غياب','g');
  else if(maxAbs<=5)                   add('⏰','انضباط عالٍ','أعلى غياب '+Math.round(maxAbs)+'٪ فقط','b');
  if(cs.some(c=>effPct(c)>=100))       add('💯','علامة كاملة','حصل على ١٠٠٪ في مقرر','y');
  if(top(/مشروع/).length)              add('📐','تفوّق في المشروع','٩٠٪ فأعلى في مشروع التخرّج','b');
  if(top(/تعاون/).length)              add('🤝','تفوّق في التدريب التعاوني','٩٠٪ فأعلى في التدريب التعاوني','b');
  const nEx=scored.filter(c=>effPct(c)>=90).length;
  if(nEx>=5)                           add('🌟','خمسة امتيازات فأكثر',nEx+' مقرراً بدرجة ٩٠٪ فأعلى','y');
  if(scored.length>=20)                add('📚','سجلّ حافل',scored.length+' مقرراً مرصوداً','b');
  return out;
}
function achBadgesHTML(list,st,compact){
  const b=achBadges(list,st);
  if(!b.length)return compact?'':'<div class="alert ab"><span class="aicon">🏅</span>لا توجد شارات بعد — تظهر تلقائياً مع تقدّمك</div>';
  return `<div class="ach-row">${b.map(x=>`<span class="ach ach-${esc(x.tone)}" title="${escAttr(x.desc)}">
    <i aria-hidden="true">${x.icon}</i><b>${esc(x.lbl)}</b><em>${esc(x.desc)}</em></span>`).join('')}</div>`;
}
window.achBadges=achBadges;window.achBadgesHTML=achBadgesHTML;
const sPgs={
  news:()=>newsFeedHTML(),
  library:()=>buildLibrary([...new Set((courses||[]).map(c=>c.code))], false),
  home:()=>{
    const tot=courses.length;
    const current=courses.filter(c=>isActive(c.status));
    const past=courses.filter(c=>c.status==='سابق');
    // ⭐ بنود تحت الحد (أثناء الترم) بدل «راسب» على مجموع ناقص
    const hidG=gradesHiddenNow();             // 🔒 قبل إعلان الدرجات: لا تظهر من أي زاوية
    const weakCrs=hidG?[]:current.filter(c=>weakItemsOf(c).length>0);
    /* 🎓 الخرّيج: لا «مواد حالية» ولا جدول اليوم ولا تحذير غياب —
       انتهى كل ذلك. تُستبدل بلوحة التخرّج وملخّص سجلّه. */
    const grad=isGraduate();
    return `
    ${gradPanelHTML()}
    ${grad?'':`
    <div class="shero anim-up">
      <div class="shero-t">
        <div>
          <div class="shero-hi">مرحباً، ${esc(user.name.split(' ')[0])} 👋</div>
          <div class="shero-sub">${esc(user.spec||'')}${user.grp?' · الشعبة '+esc(user.grp):''}</div>
        </div>
        <div class="shero-av">${photoOf(user)?`<img src="${escUrl(photoOf(user))}" alt="${escAttr(user.name||'')}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block" onerror="this.parentNode.textContent=this.alt.trim().split(/\\s+/).slice(0,2).map(w=>w[0]||'').join('')">`:esc(String(user.name||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join(''))}</div>
      </div>
      ${studentStatStrip()}
    </div>`}
    ${pinnedNewsBanner()}
    ${grad?'':todayCardHTML()}
    ${grad?'':absWarnBanner()}
    ${!grad&&weakCrs.length?`<div class="alert aw" style="border-color:rgba(255,138,60,.3)"><span class="aicon">📉</span><div><b>بنود تحتاج تحسين</b>
      <div style="font-size:12px;color:var(--muted);margin-top:3px">${weakCrs.slice(0,3).map(c=>esc(c.course)+': '+esc(weakItemsText(c,'، '))).join('<br>')}</div>
      <div style="font-size:11.5px;color:var(--muted);margin-top:4px">الترم ما انتهى — راجع مدرّب المادة لرفع درجتك</div></div></div>`:''}
    ${grad?`
    <div class="stitle">🏅 أبرز ما في سجلّك</div>
    ${gradTopHTML()}
    <div style="text-align:center;margin-top:16px"><button class="btn btn-b btn-sm" onclick="showSPage('record',null)">🏅 السجل التدريبي الكامل (${tot} مقرر)</button></div>`
    :`
    <div class="stitle">📚 موادك الحالية ${current.length?`(${current.length})`:''}</div>
    ${current.length?current.map(c=>courseCardHTML(c)).join(''):'<div class="alert ab"><span class="aicon">📭</span>لا توجد مواد حالية مسجّلة الآن — موادك السابقة مكتملة</div>'}
    ${past.length?`<div style="text-align:center;margin-top:16px"><button class="btn btn-out btn-sm" onclick="showSPage('courses',null)">عرض جميع المواد (${tot}) — حالية وسابقة</button></div>`:''}`}`;
  },
  courses:()=>{
    activeFilters={half:'all',letter:'all',status:'all'};
    const halves=[...new Set(courses.map(c=>c.half).filter(h=>h&&h!=='غير محدد'))].sort();
    const letters=[...new Set(courses.map(c=>c.letter).filter(l=>l&&l!==''))];
    const statuses=[...new Set(courses.map(c=>c.status).filter(s=>s&&s!==''))];
    const cur=courses.filter(c=>isActive(c.status)).length;
    const past=courses.filter(c=>c.status==='سابق').length;
    return `
    <div class="stitle">مقرراتي (${courses.length})</div>
    ${grelNoticeHTML()}
    <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap">
      ${cur?`<div class="bpill bp-b" style="font-size:12px">🟢 حالية: ${cur}</div>`:''}
      ${past?`<div class="bpill" style="font-size:12px;background:rgba(150,150,150,.15);color:#aaa;border:1px solid rgba(150,150,150,.3)">⚪ سابقة: ${past}</div>`:''}
    </div>
    ${statuses.length>1?`<div style="font-size:11px;color:var(--muted);margin-bottom:6px">الحالة</div><div class="term-tabs"><button class="tterm active" data-grp="status" onclick="filterTerm('status','all',this)">الكل</button>${statuses.map(s=>`<button class="tterm" data-grp="status" onclick="filterTerm('status','${jsq(s)}',this)">${esc(s)}</button>`).join('')}</div>`:''}
    ${halves.length>1?`<div style="font-size:11px;color:var(--muted);margin-bottom:6px">النصف المجزأ</div><div class="term-tabs"><button class="tterm active" data-grp="half" onclick="filterTerm('half','all',this)">الكل</button>${halves.map(h=>`<button class="tterm" data-grp="half" onclick="filterTerm('half','${jsq(h)}',this)">${esc(h)}</button>`).join('')}</div>`:''}
    ${letters.length>1&&!gradesHiddenNow()?`<div style="font-size:11px;color:var(--muted);margin-bottom:6px">التقدير</div><div class="term-tabs"><button class="tterm active" data-grp="letter" onclick="filterTerm('letter','all',this)">الكل</button>${letters.map(l=>`<button class="tterm" data-grp="letter" onclick="filterTerm('letter','${jsq(l)}',this)">${esc(l)}</button>`).join('')}</div>`:''}
    <div id="coursesList">${courses.length?courses.map(c=>courseCardHTML(c)).join(''):'<div class="empty"><div class="empty-icon">📚</div>لا توجد مقررات مسجلة</div>'}</div>`;
  },
  performance:()=>{
    if(gradesHiddenNow())return `<div class="stitle">أدائي</div>`+grelNoticeHTML()
      +`<div class="empty"><div class="empty-icon">🔒</div>صفحة الأداء تعتمد على الدرجات — تظهر فور إعلانها</div>`;
    const tot=courses.length,avg=avgPct(courses);
    // ===== تنبيه الرسوب (متطلبات لم تُجتَز) =====
    // ⭐ «راسب» لا تُقال للمتدرب إلا بعد اكتمال رصد بنود المادة —
    //    قبل ذلك المجموع ناقص ويظهر المتدرب راسباً وهو ما رُصدت له بقية البنود.
    const failedCourses=courses.filter(isConfirmedFail).filter(c=>{
      return !courses.some(o=>normCode(o.code)===normCode(c.code)&&isPass(o));
    });
    const weakNow=courses.filter(c=>weakItemsOf(c).length>0);
    let failSection='';
    if(failedCourses.length){
      /* ⚠️ كان النص واحداً: «راسب فيها» مع الدرجة — فيقرأ المتدرب «راسب
         (76%)» ولا يفهم شيئاً. الرسوب بالدرجة والحرمان بالغياب سببان
         مختلفان وعلاجهما مختلف، فنسمّي كلاً باسمه ونكتب سببه. */
      const byGrade=failedCourses.filter(c=>failReason(c)==='درجة');
      const nameOf=c=>esc(c.course);
      const gList=byGrade.map(c=>nameOf(c)+((parseFloat(c.pct)||0)>0?` (${Math.round(c.pct)}%)`:'')).join(' · ');
      failSection=`<div class="alert ad" style="border:2px solid #e74c3c;margin-bottom:16px">
        <span class="aicon">📕</span>
        <div><strong>تنبيه: ${failedCourses.length} مادة لم تُجتَز (متطلب)</strong>
        ${byGrade.length?`<br><span style="font-size:12px">📉 راسب بالدرجة — يجب إعادتها: ${gList}</span>`:''}
        </div>
      </div>`;
    }
    if(weakNow.length){
      failSection+=`<div class="alert aw" style="border-color:rgba(255,138,60,.32);margin-bottom:16px">
        <span class="aicon">📉</span>
        <div><strong>بنود تحتاج تحسين — الترم ما انتهى</strong>
        <div style="font-size:12px;color:var(--muted);margin-top:4px">${weakNow.map(c=>'<b>'+esc(c.course)+'</b>: '+esc(weakItemsText(c,'، '))).join('<br>')}</div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:5px">راجع مدرّب المادة — أمامك وقت لرفع درجتك في هذه البنود.</div></div>
      </div>`;
    }
    // مقارنة مع خطة تخصّصه (لا كل الكتالوج) — والخرّيج خطته مكتملة
    /* «مجتاز» = نجح فيه فعلاً. كان كل مقرر مسجَّل يُعدّ مجتازاً، حتى الذي
       يدرسه الآن والذي رسب فيه، فتظهر الخطة ١٠٠٪ لمن لم يُكملها. */
    const norm=normCode;
    const grad=isGraduate();
    const myPlan=planForStudent(user);
    const takenCodes=new Set(courses.map(c=>norm(c.code)));
    const remaining=grad?[]:myPlan.filter(cat=>!takenCodes.has(norm(cat.code)));
    const totalPlan=myPlan.length;
    const passedCodes=new Set(courses.filter(c=>!isActive(c.status)&&isPass(c)).map(c=>norm(c.code)));
    const nowCodes=new Set(courses.filter(c=>isActive(c.status)).map(c=>norm(c.code)));
    const takenCount=myPlan.filter(cat=>passedCodes.has(norm(cat.code))).length;
    const nowCount=myPlan.filter(cat=>!passedCodes.has(norm(cat.code))&&nowCodes.has(norm(cat.code))).length;
    const redoCount=grad?0:Math.max(0,totalPlan-takenCount-nowCount-remaining.length);
    const planPct=grad?100:(totalPlan?Math.round(takenCount/totalPlan*100):0);
    let compareSection='';
    if(totalPlan>0){
      compareSection=`
      <div class="stitle">الخطة الدراسية — المجتاز والمتبقي</div>
      <div class="ccard cc-b" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <div style="font-size:14px;font-weight:700">نسبة إكمال الخطة</div>
          <div style="font-size:18px;font-weight:900;color:${planPct>=80?'var(--acc-g)':planPct>=50?'var(--acc-y)':'var(--acc-b)'}">${planPct}%</div>
        </div>
        <div class="prog"><div class="pfill ${planPct>=80?'pf-g':planPct>=50?'pf-y':'pf-b'}" style="width:${planPct}%"></div></div>
        <div style="display:flex;gap:16px;margin-top:10px;font-size:12px;color:var(--muted);flex-wrap:wrap">
          <span>✅ مجتاز: ${grad?totalPlan:takenCount}</span>${!grad&&nowCount?`<span>📖 قيد الدراسة: ${nowCount}</span>`:''}${redoCount?`<span>🔁 يحتاج إعادة: ${redoCount}</span>`:''}<span>⏳ لم يُؤخذ: ${remaining.length}</span><span>📚 الإجمالي: ${totalPlan}</span>
          ${user.spec?`<span>🎓 ${esc(user.spec)}</span>`:''}
        </div>
        ${grad?'<div style="font-size:12px;color:var(--acc-g);font-weight:700;margin-top:8px">🎉 أكملت خطتك الدراسية وتخرّجت — مبروك!</div>':''}
      </div>
      ${remaining.length?`
      <div style="font-size:13px;font-weight:700;color:var(--acc-y);margin-bottom:10px">⏳ مواد لم تُؤخذ بعد (${remaining.length})</div>
      <div class="gtable" style="margin-bottom:14px"><table>
        <thead><tr><th>المقرر</th><th>الرمز</th><th>الفصل</th><th>الوحدات</th></tr></thead>
        <tbody>${remaining.map(r=>`<tr>
          <td>${esc(r.name)}</td><td style="color:var(--muted)">${esc(r.code)}</td>
          <td style="color:var(--muted)">${esc(r.term||'—')}</td><td style="color:var(--muted)">${esc(r.units||'—')}</td>
        </tr>`).join('')}</tbody>
      </table></div>`:'<div class="alert as"><span class="aicon">🎓</span>'+(grad||takenCount>=totalPlan?'أكملت جميع مواد الخطة الدراسية!':'كل مواد الخطة مسجّلة لك — يتبقّى اجتياز ما هو قيد الدراسة أو الإعادة')+'</div>'}`;
    }
    return `
    ${gradPanelHTML()}
    <div class="banner anim-up"><div><div class="btitle">تقرير الأداء 📊</div><div class="bsub">نظرة شاملة على مستواك الأكاديمي</div></div><div class="bpill bp-b" style="font-size:18px;font-weight:900;text-align:center;line-height:1.2">${gpaDisplay(courses)}<div style="font-size:10px;font-weight:400;opacity:.8">من 5</div></div></div>
    ${failSection}
    <div class="metrics">
      <div class="mcard mc-p"><div class="micon">🏆</div><div class="mnum" style="color:${gpaColor(gpaFrom(courses))}">${gpaDisplay(courses)}<span style="font-size:13px;color:var(--muted)">/5</span></div><div class="mlbl">المعدّل التراكمي</div></div>
      <div class="mcard mc-r"><div class="micon">📈</div><div class="mnum cr">${avg}%</div><div class="mlbl">متوسط الدرجات</div></div>
      <div class="mcard mc-b"><div class="micon">📚</div><div class="mnum cb">${tot}</div><div class="mlbl">مقرر مأخوذ</div></div>
      <div class="mcard mc-g"><div class="micon">✅</div><div class="mnum cg">${courses.filter(isPass).length}</div><div class="mlbl">ناجح</div></div>
    </div>
    ${compareSection}
    <div class="stitle">تفاصيل المقررات المأخوذة</div>
    <div class="gtable">
      <table><thead><tr><th>المقرر</th><th>الرمز</th><th>التقدير</th><th>الإنجاز</th><th>الحالة</th></tr></thead>
      <tbody>${courses.map(c=>`<tr>
        <td>${esc(c.course)}</td><td style="color:var(--muted)">${esc(c.code)}</td>
        <td style="color:var(--muted)">${esc(c.letter||'—')}</td>
        <td><span class="pill ${pillClass(Math.round(c.pct))}">${Math.round(c.pct)}%</span></td>
        <td style="color:var(--muted);font-size:12px">${esc(c.status||'—')}</td>
      </tr>`).join('')}</tbody></table>
    </div>`;
  },
  schedule:()=>{
    /* 🎓 الخرّيج: لا جدول — كان يرى شبكة شعبته القديمة كأنه ما زال يدرس */
    if(isGraduate())return `<div class="stitle">جدولي</div>
      <div class="alert as"><span class="aicon">🎓</span><div><b>تخرّجت — لا جدول حصص بعد الآن</b>
      <div style="font-size:12px;color:var(--muted);margin-top:4px">سجلّك التدريبي ودرجاتك محفوظة ومتاحة لك في «السجل» و«أدائي».</div></div></div>
      <div style="text-align:center;margin-top:14px"><button class="btn btn-b btn-sm" onclick="showSPage('record',null)">🏅 السجل التدريبي</button></div>`;
    const grp=user.grp;
    // مواد الطالب الحالية فقط (عشان مادة الإعادة ما تظهر لكل الشعبة)
    const nrm=cnk_;
    const myCourses=new Set(courses.filter(c=>isActive(c.status)).map(c=>nrm(c.course)));
    // هل المادة في الخانة من ضمن مواد الطالب؟
    const isMine=(c)=>c&&myCourses.has(nrm(c.course));
    // ⭐ اجمع حصص الطالب من كل الجداول (شعبته + أي شعبة يدرس معها مادة مشتركة كالإعادة)
    // الأولوية لجدول شعبة الطالب عند التعارض على نفس الخانة
    const myGrid={};
    // ⭐ جدول مخصّص للطالب (إن أنشأته الإدارة) له الأولوية المطلقة على جدول الشعبة
    const personal=schedule[STU_PREFIX+String(user.id)]||schedule[STU_PREFIX+dg(user.id)]||null;
    const hasPersonal=personal&&Object.keys(personal).length>0;
    if(hasPersonal){
      for(const slot in personal)myGrid[slot]=personal[slot]; // نعرض كل حصص جدوله المخصّص كما هي
    }else{
      const ownGrid=schedOfGrp(grp);
      // أولاً من جدول شعبة الطالب
      for(const slot in ownGrid){if(isMine(ownGrid[slot]))myGrid[slot]=ownGrid[slot];}
      // ثم من بقية الشعب (لمواده التي يدرسها مع شعبة أخرى)
      for(const g in schedule){
        if(schGrpKey(g)===schGrpKey(grp)||isStuKey(g))continue;
        const gr=schedule[g]||{};
        for(const slot in gr){
          if(isMine(gr[slot])&&!myGrid[slot])myGrid[slot]={...gr[slot],_withGrp:g};
        }
      }
    }
    const hasMine=Object.keys(myGrid).length>0;
    // استنتاج الأيام والحصص من حصص الطالب فقط
    const usedDays=DAYS.filter(d=>Object.keys(myGrid).some(s=>s.startsWith(d+'|')));
    const days=usedDays.length?usedDays:DAYS;
    const maxP=Math.max(1,...Object.keys(myGrid).map(s=>parseInt(s.split('|')[1])+1));
    const P=hasMine?maxP:5;
    const cell=(day,p)=>{
      const c=myGrid[day+'|'+p];
      return c?`<td class="sch-cell filled"><div class="sch-item-v"><div class="sch-course">${esc(c.course)}</div>${c.trainer?`<div class="sch-trainer">${esc(c.trainer)}</div>`:''}${c.room?`<div class="sch-room-tag">${esc(c.room)}</div>`:''}${c._withGrp?`<div class="sch-room-tag" style="background:rgba(244,162,97,.2);color:var(--acc-y);margin-top:2px">مع شعبة ${esc(c._withGrp)}</div>`:''}</div></td>`:'<td class="sch-cell"><span class="sch-empty">—</span></td>';
    };
    const bAfter=breakAfterPeriod();
    const headCells=[...Array(P).keys()].map(p=>{
      const th=`<th>الحصة ${p+1}<div class="sch-time-sm">${periodTime(p)}</div></th>`;
      return (p===bAfter&&bAfter>=0&&bAfter<P-1)?th+`<th style="background:var(--gold);color:#000;width:46px">☕<div style="font-size:8px">${breakTime()}</div></th>`:th;
    }).join('');
    const rowCells=(d)=>[...Array(P).keys()].map(p=>{
      const c=cell(d,p);
      return (p===bAfter&&bAfter>=0&&bAfter<P-1)?c+`<td style="background:rgba(201,162,39,.15);text-align:center;color:var(--gold)">☕</td>`:c;
    }).join('');
    const hasCurrentCourses=courses.some(c=>isActive(c.status)&&!isCoopTraining(c.code));
    const emptyMsg=hasCurrentCourses
      ? '<div class="empty"><div class="empty-icon">📅</div><div>لم يُعتمد جدولك بعد</div><div style="font-size:12px;color:var(--muted);margin-top:8px">عندك مواد حالية — سيظهر جدولك هنا فور اعتماده من الإدارة</div></div>'
      : '<div class="empty"><div class="empty-icon">📭</div><div>ما عندك جدول حالياً</div><div style="font-size:12px;color:var(--muted);margin-top:8px">لأنه ما عندك مواد مسجّلة هذا الفصل · راجع الإدارة لو تتوقع غير ذلك</div></div>';
    return `
    <div class="stitle">📅 جدولي الأسبوعي — ${hasPersonal?'<span style="color:var(--gold)">جدول مخصّص لك</span>':'الشعبة '+esc(grp)}</div>
    ${hasMine?`
    <div class="alert ab"><span class="aicon">🗓️</span>${hasPersonal?'جدولك المخصّص المعتمد من الإدارة':'جدول حصصك الأسبوعي المعتمد (موادك المسجّلة فقط)'}</div>
    <div class="sch-wrap"><table class="sch-table">
      <thead><tr><th>اليوم</th>${headCells}</tr></thead>
      <tbody>${days.map(d=>`<tr><td class="sch-pnum">${d}</td>${rowCells(d)}</tr>`).join('')}</tbody>
    </table></div>`:emptyMsg}`;
  },
  services:()=>requestsDashboardHTML(),
  attachments:()=>`
    <div class="stitle">المرفقات والمواد العلمية</div>
    <div class="alert ab"><span class="aicon">📎</span>المواد التي رفعها المدربون لمقرراتك</div>
    ${courses.map(c=>`
    <div class="ccard cc-b">
      <div class="cc-top"><div><div class="cc-name">${esc(c.course)}</div><div class="cc-meta">${esc(c.trainer||'—')}</div></div><span class="pill pb">${esc(c.code)}</span></div>
      <div class="file-list" id="fl-${domId(c.course)}" style="margin-top:8px">
        ${(()=>{const L=attListFor(c.course);return L.length?L.map(a=>attItemHTML(a,false,c.course)).join(''):'<div class="fi-empty">ما رفع المدرب مواد لهذا المقرر بعد</div>';})()}
      </div>
    </div>`).join('')||'<div class="empty"><div class="empty-icon">📎</div>لا توجد مقررات</div>'}`,
    record:()=>{
    const certUrl = user.cert || '';
    const isEmpty = !/^https?:\/\//i.test(certUrl);
    /* 🏅 الشارات أولاً — كانت الصفحة فارغة تماماً لمن لم تُرفع شهادته،
       وله سجلٌّ كامل من الإنجازات يستحق أن يراه. */
    const ach = '<div class="stitle">🏅 شاراتي</div>' + achBadgesHTML(courses,user)
      + (isGraduate()?`<div style="display:flex;gap:9px;flex-wrap:wrap;margin-bottom:16px">
          <button class="btn btn-b btn-sm" onclick="openGradCard()">🖼️ بطاقة التهنئة</button>
          <button class="btn btn-out btn-sm" onclick="printMyIntro()">📄 إفادة تخرّج</button>
        </div>`:'');
    if(isEmpty){
      return ach + '<div class="stitle">📜 الشهادة</div>'
        + '<div class="empty"><div class="empty-icon">📜</div><div>لم يتم رفع شهادتك بعد</div><div style="font-size:12px;color:var(--muted);margin-top:8px">تواصل مع إدارة الأكاديمية</div></div>';
    }
    const html2 = ach
      + '<div class="stitle">📜 الشهادة</div>'
      + '<div class="alert as"><span class="aicon">✅</span>شهادتك جاهزة — اضغط لعرضها أو تنزيلها</div>'
      + '<div class="ccard cc-g" style="text-align:center;padding:32px">'
      + '<div style="font-size:48px;margin-bottom:16px">🏅</div>'
      + '<div style="font-size:18px;font-weight:700;margin-bottom:8px">' + esc(user.name) + '</div>'
      + '<div style="font-size:13px;color:var(--muted);margin-bottom:24px">' + esc(user.spec||'') + ' — الشعبة ' + esc(user.grp||'') + '</div>'
      + '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:20px">'
      + '<a href="' + escUrl(certUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-g" style="text-decoration:none">🔗 فتح الشهادة</a>'
      + '<button class="btn btn-b" id="copyBtn">📋 نسخ الرابط</button>'
      + '</div>'
      + '<div style="padding:12px;background:rgba(255,255,255,.04);border-radius:10px;font-size:12px;color:var(--muted);word-break:break-all">' + esc(certUrl) + '</div>'
      + '</div>';
    setTimeout(()=>{
      const btn=document.getElementById('copyBtn');
      if(btn)btn.onclick=()=>copyText_(certUrl,'تم نسخ الرابط');
    },100);
    return html2;
  },
  profile:()=>`
    <div class="banner anim-up"><div><div class="btitle">المعدّل التراكمي 🏆</div><div class="bsub">${esc(user.name.split(' ').slice(0,3).join(' '))}</div></div><div class="bpill" style="font-size:22px;font-weight:900;text-align:center;line-height:1.1;background:rgba(155,89,182,.15);color:${gpaColor(gpaFrom(courses))};border:1px solid rgba(155,89,182,.3)">${gradesHiddenNow()?'🔒':gpaDisplay(courses)}<div style="font-size:10px;font-weight:400;opacity:.8">من 5.00</div></div></div>
    <div class="stitle">بياناتي الشخصية</div>
    <div class="igrid">
      <div class="iitem"><div class="ilbl">الرقم الأكاديمي</div><div class="ival">${esc(user.id)}</div></div>
      <div class="iitem"><div class="ilbl">الاسم الكامل</div><div class="ival">${esc(user.name)}</div></div>
      <div class="iitem"><div class="ilbl">التخصص</div><div class="ival">${esc(user.spec)}</div></div>
      <div class="iitem"><div class="ilbl">الشعبة</div><div class="ival">${esc(user.grp)}</div></div>
      <div class="iitem"><div class="ilbl">رقم الجوال</div><div class="ival">${esc(user.ph)}</div></div>
      <div class="iitem"><div class="ilbl">متوسط الدرجات</div><div class="ival">${gradesHiddenNow()?'🔒 تُعلن لاحقاً':avgPct(courses)+'%'}</div></div>
    </div>
    <div style="margin:14px 0"><button class="btn btn-out" onclick="openChangePassword(false)">🔐 تغيير الرمز السري</button></div>
    <div class="stitle">ملخص الأداء</div>
    <div class="ccard cc-b">
      ${gradesHiddenNow()?'<div class="empty"><div class="empty-icon">🔒</div>الدرجات تظهر فور إعلانها</div>':courses.map(c=>`<div class="sbar"><span class="sbar-name">${esc(c.course)}</span><div class="sbar-track"><div class="sbar-fill" style="width:${Math.min(c.pct,100)}%"></div></div><span class="sbar-val">${Math.round(c.pct)}%</span></div>`).join('')}
    </div>`
};

// بانر تنبيهات الغياب للطالب (من الإنذار الأول 10%) مع زر عذر مباشر
function absWarnBanner(){
  const cur=courses.filter(c=>isActive(c.status)&&isHighAbs(c));
  if(!cur.length)return '';
  return '<div style="margin-bottom:16px">'+cur.sort((a,b)=>b.abs-a.abs).map(c=>{
    const lv=absLevel(c.abs);
    const urgent=lv.key==='deprived';
    return `<div class="alert ${urgent?'ad':'aw'}" style="${urgent?'border:2px solid var(--red)':''};display:flex;align-items:center;gap:10px">
      <span class="aicon">${urgent?'⛔':lv.key==='warn2'?'🔶':'⚠️'}</span>
      <div style="flex:1">
        <div style="font-weight:700;color:${urgent?'var(--acc-r)':av_color(lv)}">${lv.label} — ${esc(c.course)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:2px">غيابك <strong>${Math.round(c.abs*10)/10}%</strong> — للتنبيه والمتابعة فقط، ودرجتك محسوبة بصورة طبيعية</div>
      </div>
      <button class="btn ${urgent?'btn-r':'btn-out'} btn-sm" onclick="goExcuse('${jsq(c.course)}')">📨 ارفع عذر</button>
    </div>`;
  }).join('')+'</div>';
}
function av_color(lv){return lv.color}
// الانتقال لصفحة الخدمات مع تعبئة العذر تلقائياً
function goExcuse(course){
  showSPage('services',null);
  setTimeout(()=>{
    const t=document.getElementById('rq-type');
    if(t){t.value='عذر غياب';toggleExcuseFields();}
    const sel=document.getElementById('rq-course');
    if(sel){for(const o of sel.options){if(o.value===course){sel.value=course;break;}}}
    const fld=document.getElementById('excuse-fields');
    if(fld)fld.scrollIntoView({behavior:'smooth',block:'center'});
  },120);
}

/* ============================================================
 *  👨‍🎓 أدوات صفحة المتدرب — «شبكة حصصي» و«حصص اليوم»
 * ============================================================ */
// شبكة حصص المتدرب (جدوله المخصّص إن وُجد، وإلا حصص مواده من جدول شعبته وغيرها)
function myGridForStudent(){
  const nrm=cnk_;
  const mine=new Set((courses||[]).filter(c=>isActive(c.status)).map(c=>nrm(c.course)));
  const isMine=c=>c&&mine.has(nrm(c.course));
  const grid={};
  const personal=schedule[STU_PREFIX+String(user.id)]||schedule[STU_PREFIX+dg(user.id)]||null;
  if(personal&&Object.keys(personal).length){ for(const k in personal)grid[k]=personal[k]; return grid; }
  const own=schedOfGrp(user.grp);
  for(const k in own)if(isMine(own[k]))grid[k]=own[k];
  for(const g in schedule){
    if(schGrpKey(g)===schGrpKey(user.grp)||isStuKey(g))continue;
    const gr=schedule[g]||{};
    for(const k in gr)if(isMine(gr[k])&&!grid[k])grid[k]=gr[k];
  }
  return grid;
}
// اسم يوم اليوم ضمن أيام التدريب (فارغ في الجمعة والسبت)
function todayDayName(){
  const d=new Date().getDay();          // 0=الأحد .. 6=السبت
  return (d>=0&&d<=4)?DAYS[d]:'';
}
// حصص اليوم مرتّبة مع أوقاتها
function todayLessons(){
  const day=todayDayName(); if(!day)return [];
  const grid=myGridForStudent(), out=[];
  for(const slot in grid){
    const [d,pi]=String(slot).split('|');
    if(d!==day)continue;
    const p=parseInt(pi,10)||0;
    out.push({p,time:periodTime(p),...grid[slot]});
  }
  return out.sort((a,b)=>a.p-b.p);
}
// بطاقة «اليوم» — أهم ما يحتاجه المتدرب عند فتح التطبيق
function todayCardHTML(){
  const day=todayDayName();
  const dstr=new Date().toLocaleDateString('ar-SA-u-ca-gregory',{day:'numeric',month:'long'});
  if(!day)return `<div class="today-card off">
      <div class="today-head"><span class="today-day">🌙 عطلة نهاية الأسبوع</span><span class="today-date">${esc(dstr)}</span></div>
      <div class="today-empty">ما فيه حصص اليوم — استمتع بإجازتك</div></div>`;
  const list=todayLessons();
  if(!list.length)return `<div class="today-card off">
      <div class="today-head"><span class="today-day">📅 ${esc(day)}</span><span class="today-date">${esc(dstr)}</span></div>
      <div class="today-empty">ما عندك حصص مجدولة اليوم</div></div>`;
  // الحصة القادمة: أول حصة لم ينتهِ وقتها
  const nowH=new Date().getHours()+new Date().getMinutes()/60;
  let nextIdx=list.findIndex(l=>{
    const st=schedConfig.startHour+l.p*schedConfig.periodHours+((schedConfig.breakStart&&(schedConfig.startHour+l.p*schedConfig.periodHours)>=schedConfig.breakStart)?(schedConfig.breakHours||1):0);
    return (st+schedConfig.periodHours)>nowH;
  });
  return `<div class="today-card">
    <div class="today-head"><span class="today-day">📅 حصص اليوم · ${esc(day)}</span><span class="today-date">${esc(dstr)} · ${list.length} حصة</span></div>
    <div class="today-list">
      ${list.map((l,i)=>{
        // 📹 زر الانضمام يظهر للحصة الجارية أو التالية فقط — لا طول اليوم
        const u=(i===nextIdx)?courseLink(l.code):'';
        return `<div class="today-row${i===nextIdx?' next':''}${(nextIdx>=0&&i<nextIdx)?' past':''}">
        <span class="today-p">${l.p+1}</span>
        <div style="flex:1;min-width:0">
          <div class="today-c">${esc(l.course||'—')}${i===nextIdx?'<span class="today-tag">التالية</span>':''}</div>
          <div class="today-m">${esc(l.time)}${l.room?' · '+esc(l.room):''}${l.trainer?' · '+esc(l.trainer):''}</div>
        </div>
        ${u?`<a href="${escAttr(u)}" target="_blank" rel="noopener noreferrer" class="btn btn-b btn-sm today-join" style="text-decoration:none;flex-shrink:0">📹 انضم</a>`:''}
      </div>`;}).join('')}
    </div>
    <button class="btn btn-out btn-sm" style="width:100%;margin-top:10px" onclick="showSPage('schedule',null)">🗓️ جدولي الكامل</button>
  </div>`;
}
// شريط إحصاءات مضغوط بدل البطاقات العملاقة
function studentStatStrip(){
  const cur=(courses||[]).filter(c=>isActive(c.status));
  const past=(courses||[]).filter(c=>c.status==='سابق');
  const hidG=gradesHiddenNow();
  const gpa=hidG?'🔒':gpaDisplay(courses);
  const worst=cur.reduce((a,c)=>Math.max(a,parseFloat(c.abs)||0),0);
  const wl=absLevel(worst);
  const chip=(v,l,color,fn)=>`<button class="sstat" onclick="${fn}"><span class="sv" style="color:${color}">${v}</span><span class="sl">${esc(l)}</span></button>`;
  /* 🎓 الخرّيج: «مواد حالية ٠» و«أعلى غياب ٠٪» معلومتان فارغتان —
     تُستبدلان بما يهمّه: ما أكمله وتقديره العام. */
  /* 🎓 الخرّيج: لوحة التخرّج فوقها تحمل المعدّل والتقدير وعدد المقررات،
     فتكرارها هنا حشوٌ — ولا معنى لـ«مواد حالية ٠» و«أعلى غياب ٠٪». */
  if(isGraduate())return '';
  return `<div class="sstrip">
    ${chip(cur.length,'مواد حالية','var(--acc-b)',"showStudentStat('current')")}
    ${chip(past.length?gpa:'—','المعدّل',past.length&&!hidG?gpaColor(gpa):'var(--muted)',"showStudentStat('gpa')")}
    ${chip(Math.round(worst)+'%','أعلى غياب',wl.color,"showSPage('courses',null)")}
  </div>`;
}
function courseCardHTML(c){
  const p=Math.round(c.pct);
  /* 🔒 قبل إعلان الدرجات: «٠٪» تُقرأ أنه رسب بصفر لا أنها لم تُعلن.
     نضع قفلاً مكان الرقم ونخفي الشريط والتقدير — والغياب يبقى ظاهراً. */
  const _lock=(typeof gradesHiddenNow==='function')&&gradesHiddenNow();
  const av=absLevel(c.abs);
  const showWarn=av.key!=='ok'&&isActive(c.status);
  const mats=getCourseMaterials(c.code); // المواد العلمية (نظري + عملي)
  const matSection=(lbl,arr)=>arr.length?`<div style="margin-top:8px"><div style="font-size:11px;color:var(--muted);margin-bottom:5px">${lbl}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${arr.map(matChipHTML).join('')}</div></div>`:'';
  const matsHTML=(mats.theory.length||mats.practical.length)?`<div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)">
    <div style="font-size:11px;color:var(--acc-b);font-weight:700;margin-bottom:4px">📚 المادة العلمية</div>
    ${matSection('📘 نظري',mats.theory)}${matSection('🔧 عملي',mats.practical)}
  </div>`:'';
  // تفصيل الدرجات حسب البنود (إن وُجدت)
  const rub=rubricFor(c.code);
  let detHTML='';
  if(rub.length){
    const key=c.key||((c.code||'')+'-'+(c.sid||''));
    const rows=rub.map(r=>{const g=detailGrade(key,c.code,r.cat,c.half||c.term);return g!==''?`<div style="display:flex;justify-content:space-between;font-size:11px;padding:3px 0"><span style="color:var(--muted)">${esc(r.cat)}</span><span style="font-weight:700">${g} / ${r.max}</span></div>`:'';}).filter(Boolean).join('');
    if(rows&&!_lock)detHTML=`<div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)"><div style="font-size:11px;color:var(--acc-y);font-weight:700;margin-bottom:4px">📊 تفصيل الدرجات</div>${rows}</div>`;
  }
  return `<div class="ccard ${_lock?'':ccClass(p)}">
    <div class="cc-top"><div><div class="cc-name">${esc(c.course)}</div><div class="cc-meta">${esc(c.code)}${esc(c.trainer?' · '+c.trainer:'')}${esc(c.half&&c.half!=='غير محدد'?' · '+c.half:'')}</div></div>${_lock?'<span class="pill py" style="font-size:11px">🔒 لم تُعلَن</span>':`<span class="pill ${pillClass(p)}">${p}%</span>`}</div>
    ${_lock?'':`<div class="prog"><div class="pfill ${fillClass(p)}" style="width:${Math.min(p,100)}%"></div></div>`}
    <div class="cc-footer">
      <span>${isActive(c.status)?'الدرجة حتى الآن':'الدرجة النهائية'}: <b>${_lock?'🔒 تُعلن لاحقاً':p+'%'}</b></span>
      <span style="color:${av.color}">الغياب: <b>${Math.round((parseFloat(c.abs)||0)*10)/10}%</b>${showWarn?' · '+esc(av.label):''}</span>
      ${(c.letter&&!_lock)?`<span>التقدير: ${esc(c.letter)}</span>`:''}
    </div>
    ${(isActive(c.status)&&!isDeprived(c.abs)&&isHighAbs(c))?`<div class="cc-left">🛡️ يتبقّى لك <b>${Math.max(0,Math.round(((ACAD_CFG.absDeprive||25)-(parseFloat(c.abs)||0))*10)/10)}%</b> قبل تنبيه الغياب المرتفع</div>`:''}
    ${detHTML}
    ${matsHTML}
    ${joinBtnHTML(c)}
  </div>`;
}

function filterTerm(grp,val,btn){
  // تحديث الزر النشط في مجموعته فقط
  document.querySelectorAll(`.tterm[data-grp="${grp}"]`).forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  activeFilters[grp]=val;
  // تطبيق كل الفلاتر معاً
  const filtered=courses.filter(c=>
    (activeFilters.half==='all'||c.half===activeFilters.half)&&
    (activeFilters.letter==='all'||c.letter===activeFilters.letter)&&
    (activeFilters.status==='all'||c.status===activeFilters.status)
  );
  document.getElementById('coursesList').innerHTML=filtered.map(c=>courseCardHTML(c)).join('')||'<div class="empty"><div class="empty-icon">🔍</div>لا توجد مقررات مطابقة</div>';
  setTimeout(()=>document.querySelectorAll('#coursesList .ccard').forEach((el,i)=>{el.classList.add('anim-up','d'+(Math.min(i+1,6)));initScrollObs();}),10);
}

