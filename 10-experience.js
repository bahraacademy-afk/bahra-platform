/* ============================================================
   ✨ طبقة تجربة المستخدم
   ------------------------------------------------------------
   تُحمَّل بعد كل ملفات المنصة، وتُحسّن ما ترسمه الصفحات دون تغيير
   بياناتها أو طريقة حفظها. حذف هذا الملف و05-experience.css يعيد
   المنصة كما كانت. كل تحسين داخل ux_safe_: لو فشل بقيت الصفحة الأصلية.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const phone=()=>window.matchMedia('(max-width:860px)').matches;
const safe=(name,fn)=>{ try{ return fn(); }catch(e){ console.warn('[ux:'+name+']',e&&e.message); } };
const roleOf=()=>(typeof user!=='undefined'&&user&&user.role)||'';
const openPage=(pg)=>{ const r=roleOf(), f=window['show'+r.toUpperCase()+'Page']; if(f)f(pg,$('sn-'+pg)); };
const el=(tag,cls,html)=>{ const n=document.createElement(tag); if(cls)n.className=cls; if(html!=null)n.innerHTML=html; return n; };

/* ===== الأيقونات: خط واحد بدل خليط الرموز التعبيرية ===== */
const P={
  home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5M8 13h5"/>',
  courses:'<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z"/><path d="M12 6v14"/>',
  performance:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  schedule:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  library:'<path d="M5 4h4v16H5zM9 4h4v16H9z"/><path d="M14.5 5l3.8-1 3.7 15-3.8 1z"/>',
  record:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  services:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/>',
  attachments:'<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7L9.5 17a1.7 1.7 0 0 1-2.4-2.4L14.5 7"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  attendance:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5.5-6"/>',
  grades:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  attlog:'<path d="M12 7v5l3.5 2"/><path d="M4 5v4h4"/><path d="M4.5 9a8.5 8.5 0 1 1-1 4"/>',
  lesson:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
  students:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6"/><path d="M16 5a3.5 3.5 0 0 1 0 6.5M18.5 14.5c1.8.8 2.8 2.6 3 5.5"/>',
  requests:'<path d="M4 13l2.5-8h11L20 13v6H4z"/><path d="M4 13h5l1 3h4l1-3h5"/>',
  alerts:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15z"/><path d="M10 21h4"/>',
  graduates:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
  reports:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 17v-3M12 17v-6M15 17v-4"/>',
  dashboard:'<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
  maintenance:'<path d="M14.5 6.5a4.5 4.5 0 0 1 5.8-1L17 8.5l1 2 2.5.5 1-1.5a4.5 4.5 0 0 1-6.5 3L7 20.5 3.5 17 12 9a4.5 4.5 0 0 1 2.5-2.5z"/>',
  settings:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  community:'<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  assigns:'<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4 15v5h16v-5"/>',
  exams:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.2 1.2L11.5 7M8 15l1.2 1.2 2.3-2.2M14 8.5h3M14 15.5h3"/>',
  more:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
  key:'<circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M16 7l3 3"/>',
  moon:'<path d="M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10z"/>',
  out:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>',
  refresh:'<path d="M20 5v5h-5M4 19v-5h5"/><path d="M19 10A8 8 0 0 0 5 8M5 14a8 8 0 0 0 14 2"/>',
  chat:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v5M16.5 18.5h5"/>'
};
P.overview=P.home; P.accounts=P.students; P.manage_courses=P.courses; P.all_courses=P.courses; P.all_students=P.students; P.lessons=P.lesson;
const ic=(k,cls)=>`<svg class="ux-ic ${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]||P.services}</svg>`;

/* ===== ① السرعة: لا انتظار مصطنع =====
   شاشة البداية كانت تبقى ٢٫٩ ثانية في كل فتح حتى لو كانت البيانات جاهزة،
   والبطاقات تظهر واحدة بعد الأخرى بفاصل ١٨٠ms. */
window.hideSplash=function(){
  const sp=$('splash'); if(!sp)return;
  sp.classList.add('hide'); setTimeout(()=>sp.remove(),260);
};
window.animCards=function(){};
window.staggerAnimate=function(){};

/* ===== ② التنقل: زر الرجوع، موضع الصفحة، وتنبيه ما لم يُحفظ ===== */
let _navPop=false, _leaveOk=false;
const labelOf=pg=>{ const m=window._mobPages; return (m&&m.lbls&&m.lbls[pg])||pg; };

function wrapPage(name,r){
  const orig=window[name]; if(typeof orig!=='function')return;
  window[name]=function(pg,node,opts){
    const quiet=!!(opts&&opts.quiet), cur=window._curPg;
    const moving=!quiet&&cur&&cur.r===r&&cur.pg!==pg;
    if(moving&&!_leaveOk&&safe('dirty',()=>typeof hasUnsaved_==='function'&&hasUnsaved_())){
      const wasPop=_navPop;
      askLeave(()=>{ _leaveOk=true; try{ _navPop=wasPop; window[name](pg,node,opts); }finally{ _leaveOk=false; _navPop=false; } });
      if(wasPop)history.pushState({ux:cur.pg},'');          // بقي في صفحته فيبقى سجلّ الرجوع كما كان
      return;
    }
    const out=orig.apply(this,arguments);
    safe('nav',()=>{
      const now=(window._curPg&&window._curPg.pg)||pg;
      document.body.dataset.uxPage=now;
      markNav(now);
      if(quiet)return;
      if(moving||!cur||cur.r!==r)window.scrollTo(0,0);
      if(_navPop)return;
      if(!history.state||!history.state.ux){ history.replaceState({ux:'_root'},''); history.pushState({ux:now},''); }
      else if(history.state.ux==='_root')history.pushState({ux:now},'');
      else if(history.state.ux!==now)history.pushState({ux:now},'');
    });
    return out;
  };
}
wrapPage('showSPage','s'); wrapPage('showTPage','t'); wrapPage('showAPage','a');

/* فتح صفحة من زرّ داخل المحتوى كان يترك القائمة الجانبية على الصفحة السابقة */
const MERGED={all_students:'accounts',all_courses:'manage_courses',lessons:'attlog'};
function markNav(pg){
  const t=$('sn-'+pg)||$('sn-'+(MERGED[pg]||'')); if(!t)return;
  const on='sitem active'+({t:' at',a:' aa'}[roleOf()]||'');
  document.querySelectorAll('.sitem').forEach(i=>{ const me=i===t; i.className=me?on:'sitem'; if(me)i.setAttribute('aria-current','page'); else i.removeAttribute('aria-current'); });
}

window.addEventListener('popstate',e=>{
  if(!roleOf())return;
  const cur=window._curPg&&window._curPg.pg, top=topOverlay();
  if(top){ closeOverlay(top); history.pushState({ux:cur},''); return; }
  const want=e.state&&e.state.ux; if(!want)return;
  const homePg=roleOf()==='a'?'overview':'home';
  if(want==='_root'){
    if(cur===homePg){ history.back(); return; }              // من الرئيسية: خروج طبيعي
    _navPop=true; try{ openPage(homePg); }finally{ _navPop=false; }
    if(window._curPg.pg===homePg)history.pushState({ux:homePg},'');
    return;
  }
  _navPop=true; try{ openPage(want); }finally{ _navPop=false; }
});

function askLeave(go){
  if($('uxLeave'))return;
  const ov=el('div','modal-overlay ux-ask'); ov.id='uxLeave';
  ov.innerHTML=`<div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="uxLeaveT" style="max-width:400px">
    <div class="ux-ask-t" id="uxLeaveT">عندك تغييرات لم تُحفظ</div>
    <p class="ux-ask-p">إذا انتقلت الآن يضيع ما كتبته في هذه الصفحة.</p>
    <div class="ux-ask-b"><button class="btn btn-b" data-stay>ابقَ وأكمل</button><button class="btn btn-out" data-go>انتقل بدون حفظ</button></div></div>`;
  ov.addEventListener('click',e=>{
    if(e.target.closest('[data-go]')){ ov.remove(); go(); }
    else if(e.target.closest('[data-stay]')||e.target===ov)ov.remove();
  });
  document.body.appendChild(ov); ov.querySelector('[data-stay]').focus();
}

/* ===== ③ النوافذ: Esc وزر الرجوع يغلقان أعلى نافذة ===== */
const OV='.modal-overlay,.mbg,.acct-ov,#moreMenu,.ux-find';
function topOverlay(){
  const L=[...document.querySelectorAll(OV)].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden');
  const z=x=>parseInt(getComputedStyle(x).zIndex,10)||0;
  return L.sort((a,b)=>z(a)-z(b)).pop()||null;
}
function closeOverlay(o){
  if(o.id==='moreMenu'){ if(typeof closeMoreMenu==='function')closeMoreMenu(); return true; }
  if(o.classList.contains('acct-ov')&&typeof closeAccountSheet==='function'){ closeAccountSheet(); return true; }
  if(o.classList.contains('ux-find')||o.id==='uxLeave'){ o.remove(); return true; }
  const x=o.querySelector('.modal-close,.mc');              // نافذة بلا زر إغلاق إلزامية (تعيين الرمز) فتبقى
  if(x){ x.click(); return true; }
  return false;
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ const o=topOverlay(); if(o&&closeOverlay(o))e.preventDefault(); return; }
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&(e.key==='k'||e.key==='K'||e.key==='ن')&&roleOf()){ e.preventDefault(); openFind(); return; }
  /* العناصر المبنية من div تعمل بالماوس فقط: Enter والمسافة تضغطها */
  const t=e.target;
  if((e.key==='Enter'||e.key===' ')&&t&&t.dataset&&t.dataset.uxBtn){ e.preventDefault(); t.click(); }
});
function makeKeyable(root){
  root.querySelectorAll('div[onclick],.mcard[data-nav],tr[onclick]').forEach(n=>{
    if(n.dataset.uxBtn||n.closest('.modal-overlay')===n)return;
    n.dataset.uxBtn='1'; if(!n.hasAttribute('tabindex'))n.tabIndex=0;
    if(n.tagName!=='TR'&&!n.hasAttribute('role')&&!n.querySelector('button,a,input'))n.setAttribute('role','button');
  });
}

/* ===== ④ القوائم والشريط العلوي ===== */
function decorateNav(){
  document.querySelectorAll('.sitem').forEach(s=>{ const k=s.id.replace('sn-',''), i=s.querySelector('.sicon'); if(i&&!i.querySelector('svg'))i.innerHTML=ic(k); });
  document.querySelectorAll('.mni').forEach(b=>{ const i=b.querySelector('.mni-ico'); if(i&&!i.querySelector('svg'))i.innerHTML=ic(b.dataset.pg||'more'); });
  const right=document.querySelector('.tb-right');
  if(right&&!$('uxFindBtn')){
    const b=el('button','ux-findbtn',ic('search')+'<span>بحث سريع</span><kbd>Ctrl K</kbd>'); b.id='uxFindBtn'; b.type='button';
    b.setAttribute('aria-label','بحث سريع'); b.onclick=()=>openFind(); right.insertBefore(b,right.firstChild);
    const a=el('button','tb-ic ux-asst',ic('chat')); a.id='uxAsst'; a.type='button'; a.title='مساعد بحرة'; a.setAttribute('aria-label','مساعد بحرة');
    a.onclick=e=>{ e.stopPropagation(); toggleAssist(); }; right.insertBefore(a,b.nextSibling);
  }
  const sb=$('sidebar'); if(sb)makeKeyable(sb);
  const tb=document.querySelector('.topbar'); if(tb)makeKeyable(tb);
}
const _more=window.toggleMoreMenu;
if(typeof _more==='function')window.toggleMoreMenu=function(){
  _more.apply(this,arguments);
  safe('more',()=>{ const m=$('moreMenu'); if(!m)return; const it=(window._mobOverflow||{}).items||[];
    [...m.querySelectorAll('button')].forEach((b,i)=>{ if(it[i]){ const s=b.querySelector('span'); if(s)s.innerHTML=ic(it[i]); } }); });
};
const _app=window.showApp;
window.showApp=function(){ const o=_app.apply(this,arguments); safe('topbar',decorateNav); return o; };

/* ===== ⑤ البحث السريع ===== */
const nz=v=>String(typeof arNorm==='function'?arNorm(v):v||'').toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function findIndex(){
  const r=roleOf(), out=[], seen=new Set();
  const add=(kind,icon,title,sub,keys,run)=>out.push({kind,icon,title,sub,k:nz([title,keys||''].join(' ')),run});
  const pages=(window._mobPages&&window._mobPages.pages)||[];
  pages.forEach(p=>{ const s=$('sn-'+p); add('صفحات',p,s?s.textContent.replace(s.querySelector('.sicon')?.textContent||'','').trim():labelOf(p),'',labelOf(p),()=>openPage(p)); });
  if(r!=='s')(students||[]).forEach(s=>{ const id=String(s.sid||s.id||''); if(!id||seen.has(id))return; seen.add(id);
    add('متدربون','profile',s.name||s.sname||id,id+(s.grp?' · شعبة '+String(s.grp).replace(/\.0$/,''):''),id+' '+(r==='a'?(s.ph||''):''),()=>showStudentDetail(id)); });
  const crs=new Map(); (r==='a'?allCourses:r==='t'?students:courses).forEach(c=>{ if(c.course&&!crs.has(c.course))crs.set(c.course,c.code||''); });
  crs.forEach((code,n)=>add('مقررات','courses',n,code,code,()=>r==='a'?showCourseDetail(n):r==='t'?showTrainerCourseDetail(n):openPage('courses')));
  if(r==='a'){
    [...new Set((trainersDB||[]).map(t=>t.name).concat(typeof activeTrainerNames==='function'?activeTrainerNames():[]))].filter(Boolean)
      .forEach(n=>add('مدربون','students',n,'مدرب','',()=>showTrainerDetail(n)));
    (requests||[]).forEach(q=>add('طلبات','requests',(q.type||'طلب')+' — '+(q.sname||''),q.rid+' · '+q.finalStatus,q.rid+' '+q.sid,()=>openRequestDetails(q.rid)));
  }
  [['key','تغيير الرمز السري',()=>openChangePassword(false),'كلمة المرور باسورد'],['moon','تبديل الوضع الليلي والنهاري',()=>toggleTheme(),'مظهر داكن فاتح'],
   ['refresh','تحديث البيانات',()=>refreshNow(),''],['out','تسجيل الخروج',()=>doLogout(),'']].forEach(a=>add('إجراءات',a[0],a[1],'',a[3],a[2]));
  return out;
}
function openFind(){
  if(document.querySelector('.ux-find'))return;
  const o=topOverlay(); if(o)return;
  const all=safe('find',findIndex)||[]; let hits=[],sel=0;
  const ph={s:'ابحث عن صفحة أو مقرر',t:'ابحث عن متدرب أو مقرر أو صفحة',a:'ابحث عن متدرب أو مقرر أو طلب أو صفحة'}[roleOf()];
  const ov=el('div','ux-find');
  ov.innerHTML=`<div class="ux-find-box" role="dialog" aria-modal="true" aria-label="بحث سريع">
    <div class="ux-find-in">${ic('search')}<input type="search" data-nodirty aria-label="بحث سريع" placeholder="${ph}" autocomplete="off" enterkeyhint="go"><button type="button" class="ux-find-x">إغلاق</button></div>
    <div class="ux-find-list" role="listbox"></div></div>`;
  const inp=ov.querySelector('input'), list=ov.querySelector('.ux-find-list');
  const draw=()=>{
    const q=nz(inp.value).trim(), words=inp.value.trim().split(/\s+/).map(nz).filter(Boolean);
    const cap={},max=q?6:20;
    hits=all.filter(x=>q?words.every(w=>x.k.includes(w)):(x.kind==='صفحات'||x.kind==='إجراءات')).filter(x=>(cap[x.kind]=(cap[x.kind]||0)+1)<=max);
    sel=0; let last='';
    list.innerHTML=hits.length?hits.map((x,i)=>{ const h=x.kind!==last?`<div class="ux-find-k">${x.kind}</div>`:''; last=x.kind;
      return h+`<button type="button" role="option" class="ux-find-i" data-i="${i}">${ic(x.icon)}<span><b>${esc(x.title)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</span></button>`; }).join('')
      :`<div class="ux-find-0">ما لقينا شيئاً باسم «${esc(inp.value)}». جرّب جزءاً من الاسم أو الرقم.</div>`;
    mark();
  };
  const mark=()=>list.querySelectorAll('.ux-find-i').forEach((b,i)=>{ b.setAttribute('aria-selected',i===sel); if(i===sel)b.scrollIntoView({block:'nearest'}); });
  const run=i=>{ const h=hits[i]; if(!h)return; ov.remove(); safe('go',h.run); };
  inp.addEventListener('input',draw);
  ov.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); if(hits.length){ sel=(sel+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length; mark(); } }
    else if(e.key==='Enter'&&e.target===inp){ e.preventDefault(); run(sel); }
  });
  ov.addEventListener('click',e=>{ const b=e.target.closest('.ux-find-i'); if(b)run(+b.dataset.i); else if(e.target===ov||e.target.closest('.ux-find-x'))ov.remove(); });
  document.body.appendChild(ov); draw(); inp.focus();
}
window.uxFind=openFind;

/* ===== ⑥ تحسين الصفحات بعد رسمها ===== */
/* مواد كثيرة تحت بعضها ← شريط اختيار ومادة واحدة في كل مرة */
const _pick={};
function sectionTabs(key,secs,before,badge){
  if(secs.length<2)return;
  const mc=$('mcontent'), bar=el('div','ux-tabs'); bar.setAttribute('role','tablist');
  const names=secs.map(s=>s.name); let cur=names.indexOf(_pick[key]); if(cur<0)cur=0;
  const show=(i,user_)=>{ cur=i; if(user_)_pick[key]=names[i];
    secs.forEach((s,j)=>s.node.classList.toggle('ux-off',j!==i));
    [...bar.children].forEach((b,j)=>{ b.classList.toggle('on',j===i); b.setAttribute('aria-selected',j===i); if(j===i&&user_)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'}); }); };
  secs.forEach((s,i)=>{ const b=el('button','ux-tab',`<span>${esc(s.name)}</span><i></i>`); b.type='button'; b.setAttribute('role','tab'); b.onclick=()=>show(i,true); bar.appendChild(b); s.tab=b; });
  mc.insertBefore(bar,before); show(cur,false);
  if(badge)secs.forEach(badge);
}
const cleanName=t=>String(t||'').replace(/📚/g,'').trim();
/* اسم المادة بلا الأوسمة الملحقة به */
const titleOf=n=>{ const c=n.cloneNode(true); c.querySelectorAll('span').forEach(x=>x.remove()); return cleanName(c.textContent); };

const PAGES={
  t_home(mc){
    const day=DAYS[new Date().getDay()]; const inWeek=new Date().getDay()<=4;
    const all=buildTrainerSchedules(), me=meName(), mine=all[Object.keys(all).find(n=>nrmName(n)===me)]||{};
    const L=inWeek?Object.keys(mine).filter(s=>s.split('|')[0]===day).map(s=>({p:+s.split('|')[1],...mine[s]})).sort((a,b)=>a.p-b.p):[];
    const iso=todayISO(), done=c=>(absenceRows||[]).some((r,i)=>i&&String(r[5]||'').slice(0,10)===iso&&sameCourse(r[2],c));
    const waiting=(requests||[]).filter(r=>safe('rq',()=>!isLegacyRequest(r)&&canActStage(r,user))).length;
    const box=el('section','ux-today');
    box.innerHTML=`<header><h2>حصصك اليوم</h2><span>${esc(new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{weekday:'long',day:'numeric',month:'long'}))}</span></header>
      ${L.length?`<ol>${L.map(l=>{ const ok=done(l.course); return `<li><time>${esc(periodTime(l.p))}</time><div><b>${esc(l.course)}</b><small>${esc([schGrpsLabel(l.grps),(l.rooms||[]).join(' / ')].filter(Boolean).join(' · '))}</small></div>
        <button class="btn btn-sm ${ok?'btn-out':'btn-b'}" data-att="${escAttr(l.course)}">${ok?'✓ تم التحضير':'حضّر الآن'}</button></li>`; }).join('')}</ol>`
        :`<p class="ux-none">${inWeek?'ما عندك حصص مجدولة اليوم.':'عطلة نهاية الأسبوع.'}</p>`}
      ${waiting?`<button class="ux-need" data-pg="requests">${ic('requests')}<span><b>${waiting}</b> ${waiting>10?'طلباً':'طلبات'} بانتظار ردّك</span></button>`:''}
      <nav class="ux-quick">${[['grades','رصد الدرجات'],['lesson','تحضير درس'],['students','قوائم الفصول'],['attlog','سجل الغياب']].map(q=>`<button data-pg="${q[0]}">${ic(q[0])}<span>${q[1]}</span></button>`).join('')}</nav>`;
    box.onclick=e=>{ const a=e.target.closest('[data-att]'), p=e.target.closest('[data-pg]');
      if(a){ _pick.t_attendance=a.dataset.att; window._attSelDate=''; openPage('attendance'); } else if(p)openPage(p.dataset.pg); };
    const ban=mc.querySelector('.banner'); if(ban)ban.after(box); else mc.prepend(box);
  },
  t_attendance(mc){
    const secs=[...mc.children].filter(n=>n.querySelector(':scope>.att-grid')||n.matches('.ccard.cc-y')).map(n=>{
      const h=n.matches('.ccard')?n.firstElementChild:n.firstElementChild.firstElementChild;
      return {node:n,name:titleOf(h).replace(/—.*$/,'').trim()}; });
    if(!secs.length)return;
    const iso=window._attDay||todayISO();
    const paint=s=>{ const cards=s.node.querySelectorAll('.att-card'); if(!cards.length)return;
      const c=k=>s.node.querySelectorAll('.amk-'+k+'.on').length, p=c('p'),l=c('l'),a=c('a'), left=cards.length-p-l-a;
      const saved=(absenceRows||[]).some((r,i)=>i&&String(r[5]||'').slice(0,10)===iso&&sameCourse(r[2],s.name));
      cards.forEach(x=>x.classList.toggle('ux-marked',!!x.querySelector('.amk.on')));
      if(s.sum)s.sum.innerHTML=(p+l+a)?`<b class="g">${p}</b> حاضر <b class="y">${l}</b> متأخر <b class="r">${a}</b> غائب${left?`<em>بقي ${left} بلا تسجيل</em>`:'<em class="ok">اكتمل التسجيل</em>'}`
        :(saved?'حضور هذا اليوم محفوظ. سجّل من جديد فقط إذا أردت تعديله.':'علّم الكل حاضر، ثم غيّر الغائب والمتأخر.');
      if(s.tab){ s.tab.classList.toggle('done',saved&&!(p+l+a)); s.tab.querySelector('i').textContent=(p+l+a)?(p+l+a)+'/'+cards.length:saved?'✓':''; } };
    sectionTabs('t_attendance',secs,secs[0].node);
    secs.forEach(s=>{ const row=s.node.querySelector(':scope>.btn-row'); if(!row)return;
      row.classList.add('ux-bar'); s.sum=el('div','ux-sum'); s.sum.setAttribute('aria-live','polite'); row.prepend(s.sum); paint(s);
      s.node.addEventListener('click',e=>{ if(e.target.closest('.amk,.btn-row'))setTimeout(()=>paint(s),0); }); });
  },
  t_grades(mc){
    const secs=[...mc.querySelectorAll(':scope>.grade-sec')].map(n=>({node:n,name:titleOf(n.querySelector('.sec-title'))}));
    if(!secs.length)return;
    sectionTabs('t_grades',secs,secs[0].node);
    secs.forEach(s=>{
      const foot=s.node.querySelector('.sec-foot'), ins=[...s.node.querySelectorAll('.grade-input:not([disabled])')]; if(!foot||!ins.length)return;
      foot.classList.add('ux-bar'); s.sum=el('div','ux-sum'); s.sum.setAttribute('aria-live','polite'); foot.prepend(s.sum);
      const cols=s.node.querySelector('tbody tr').querySelectorAll('.grade-input').length;
      const paint=()=>{ let ch=0,bad=0,empty=0; const note=s.note; s.note=''; ins.forEach(i=>{ const m=+i.max||100,v=i.value; const b=v!==''&&(+v>m||+v<0); i.classList.toggle('ux-bad',b); if(b){ bad++; i.title='أعلى درجة لهذا البند '+m; }else i.removeAttribute('title'); if(v==='')empty++; if(v!==i.defaultValue&&_touchedCtl_.has(i))ch++; });
        s.sum.innerHTML=note?`<em>${note}</em>`:bad?`<em class="bad">${bad===1?'درجة واحدة':bad+' درجات'} خارج الحد المسموح</em>`:ch?`<em>${ch===1?'تغيير واحد':ch+' تغييرات'} لم تُحفظ</em>`:empty?`بقي ${empty} خانة فارغة`:'كل الدرجات مرصودة';
        if(s.tab)s.tab.querySelector('i').textContent=ch?'•':''; };
      ins.forEach((i,n)=>{ i.inputMode='decimal'; i.setAttribute('enterkeyhint','next');
        i.addEventListener('focus',()=>i.select());
        i.addEventListener('wheel',()=>i.blur(),{passive:true});       // عجلة الماوس كانت تغيّر الدرجة
        i.addEventListener('keydown',e=>{ const d=e.key==='Enter'||e.key==='ArrowDown'?cols:e.key==='ArrowUp'?-cols:0; if(d){ e.preventDefault(); const t=ins[n+d]; if(t)t.focus(); } }); });
      /* الرصد يُنزل الدرجة الزائدة إلى حدّ البند بصمت: نقولها للمدرب */
      s.node.addEventListener('input',e=>{ const i=e.target,m=+(i.dataset&&i.dataset.max); if(m&&+i.value>m)s.note=`أعلى درجة لهذا البند ${m}، فعُدّلت إلى ${m}`; },true);
      s.node.addEventListener('input',paint); foot.addEventListener('click',()=>[1500,5000].forEach(t=>setTimeout(()=>s.node.isConnected&&paint(),t))); paint(); });
  },
  t_students(mc){
    const secs=[...mc.children].filter(n=>n.querySelector(':scope>.gtable')).map(n=>({node:n,name:titleOf(n.firstElementChild).replace(/\(.*$/,'').trim()}));
    if(secs.length)sectionTabs('t_students',secs,secs[0].node);
  },
  s_home(mc){
    const open=(requests||[]).filter(r=>String(r.sid)===String(user.id)&&!['مكتمل','معتمد','مرفوض','ملغى'].includes(r.finalStatus)).length;
    const has=p=>((window._mobPages||{}).pages||[]).includes(p);
    const q=[['services',open?`طلباتي (${open})`:'تقديم طلب'],has('assigns')?['assigns','واجباتي']:['library','المكتبة'],has('exams')?['exams','اختباراتي']:['performance','أدائي'],['attachments','الملفات']];
    const nav=el('nav','ux-quick',q.map(x=>`<button data-pg="${x[0]}">${ic(x[0])}<span>${x[1]}</span></button>`).join(''));
    nav.onclick=e=>{ const p=e.target.closest('[data-pg]'); if(p){ if(p.dataset.pg==='services')_pick.s_req=open?'list':'new'; openPage(p.dataset.pg); } };
    const t=mc.querySelector('.today-card')||mc.querySelector('.shero'); if(t)t.after(nav);
    /* المادة العلمية وتفصيل الدرجات كانا يمدّان كل بطاقة إلى ثلث الشاشة */
    mc.querySelectorAll('.ccard').forEach(c=>{ const ex=[...c.children].filter(n=>/dashed/.test(n.getAttribute('style')||'')); if(!ex.length)return;
      const d=el('details','ux-fold','<summary>الملفات وتفصيل الدرجات</summary>'); ex[0].before(d); ex.forEach(x=>d.appendChild(x)); });
  },
  a_overview(mc){
    const act=(requests||[]).filter(r=>safe('rq',()=>!isLegacyRequest(r)&&adminReqMatchesStatus(r,'action'))).length;
    const warns=typeof ntCount==='function'?ntCount():uniqIssueStudentsCount(allCourses);
    const box=el('section','ux-today'), item=(n,k,t,pg,x)=>`<button class="ux-need${n?'':' zero'}" data-pg="${pg}" ${x||''}>${ic(k)}<span><b>${n}</b> ${t}</span></button>`;
    box.innerHTML=`<header><h2>يحتاج متابعتك</h2><span>${esc(new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{weekday:'long',day:'numeric',month:'long'}))}</span></header>
      <div class="ux-needs">${item(act,'requests','طلب بانتظار إجراء','requests','data-act="1"')}${item(warns,'alerts','متدرب لديه تنبيه غياب أو درجات','alerts')}</div>
      <nav class="ux-quick">${[['accounts','المتدربون والمدربون'],['schedule','الجدول'],['attlog','متابعة التدريب'],['reports','التقارير']].map(q=>`<button data-pg="${q[0]}">${ic(q[0])}<span>${q[1]}</span></button>`).join('')}</nav>`;
    box.onclick=e=>{ const p=e.target.closest('[data-pg]'); if(!p)return; if(p.dataset.act)safe('rqf',()=>Object.assign(ADMIN_REQ_VIEW,{query:'',cat:'all',term:'all',page:1,status:act?'action':'all'})); openPage(p.dataset.pg); };
    const ban=mc.querySelector('.banner'); if(ban)ban.after(box);
    [...mc.querySelectorAll(':scope>.alert.ad')].forEach(a=>{ if(/يحتاج متابعة فورية/.test(a.textContent))a.remove(); });   // صار ضمن البطاقة
  },
  s_schedule:dayView, t_schedule:dayView,
  s_services:reqTabs, t_requests:reqTabs,
  /* خمس بطاقات تقول «ما رفع المدرب مواد» ← سطر واحد، والمواد الموجودة أولاً */
  s_attachments(mc){
    const cards=[...mc.querySelectorAll(':scope>.ccard')], none=cards.filter(c=>/ما رفع المدرب/.test((c.querySelector('.file-list')||{}).textContent||''));
    if(none.length<2)return;
    const names=none.map(c=>((c.querySelector('.cc-name')||c.firstElementChild.firstElementChild).textContent||'').trim());
    none.forEach(c=>c.classList.add('ux-off'));
    const b=el('div','ux-day',`<b>${none.length===cards.length?'ما رفع المدربون ملفات بعد':'مواد بلا ملفات حتى الآن'}</b><p class="ux-none">${names.map(esc).join('، ')}</p>`); mc.appendChild(b);
  },
  t_lesson(mc){
    mc.querySelectorAll('.lp-chips').forEach(c=>{ const h=c.previousElementSibling; if(!h||!h.classList.contains('lp-gt'))return;
      const d=el('details','ux-fold ux-chips'), sm=el('summary'); d.append(sm); h.before(d); d.append(c); h.remove();
      const t=h.textContent.trim(), cnt=()=>{ const n=c.querySelectorAll('input:checked').length; sm.innerHTML=`${esc(t)}${n?`<b>${n}</b>`:''}`; }; cnt(); c.addEventListener('change',cnt); });
    const row=[...mc.querySelectorAll('.ccard>.btn-row')].pop(); if(row){ row.classList.add('ux-bar'); const pr=row.querySelector('.btn-out'); if(pr&&/طباعة/.test(pr.textContent)){ pr.style.marginTop='12px'; row.after(pr); } }
  },
  a_accounts:foldActs, a_manage_courses:foldActs,
  a_requests(mc){
    const c=mc.querySelector('.rq-controls'); if(!c||!phone())return;
    const v=typeof ADMIN_REQ_VIEW!=='undefined'?ADMIN_REQ_VIEW:{}, on=v.query||(v.cat&&v.cat!=='all')||(v.term&&v.term!=='all')||(v.sort&&v.sort!=='newest');
    fold(c,'بحث وتصفية','rqf',!!on);
  },
  a_settings(mc){
    if(!phone())return;
    const cards=[...mc.querySelectorAll(':scope>.set-card')];
    cards.forEach((c,i)=>{ const h=c.querySelector('.rep-header'); if(!h)return; const k='set'+i;
      const set=o=>{ c.classList.toggle('ux-shut',!o); h.setAttribute('aria-expanded',o); _open[k]=o; };
      h.classList.add('ux-acc'); h.tabIndex=0; h.dataset.uxBtn='1'; h.setAttribute('role','button'); h.onclick=e=>{ if(!e.target.closest('button,input,a'))set(c.classList.contains('ux-shut')); }; c._ux=set; set(!!_open[k]); });
    mc._uxCards=cards;
    const pick=()=>{ if(window._setCat&&window._setCat!=='all')cards.forEach(c=>c.isConnected&&c._ux&&c.offsetParent!==null&&cards.some(x=>x.offsetParent===null)&&c._ux(true)); }; pick(); setTimeout(pick,60);   // تصنيف مختار من قبل يبقى مفتوحاً
  },
  /* قبل رصد الدرجات كانت المنصة تتوّج ثلاثة «أوائل» بمعدّل صفر */
  a_dashboard(mc){
    const kids=[...mc.children], i=kids.findIndex(n=>/منصة تتويج/.test(n.textContent)&&n.classList.contains('stitle')); if(i<0)return;
    const tail=kids.slice(i), pc=tail.flatMap(n=>[...n.querySelectorAll('td .pill,td')]).map(n=>n.textContent.trim()).filter(t=>/^[\d.]+\s*%$|^%\s*[\d.]+$/.test(t));
    const gpa=[...tail.map(n=>n.textContent).join(' ').matchAll(/(\d\.\d\d)/g)].map(m=>+m[1]);
    if(!gpa.length||gpa.some(x=>x>0))return;
    tail.forEach(n=>n.classList.add('ux-off')); mc.appendChild(el('div','ux-day','<b>ترتيب الأوائل</b><p class="ux-none">يظهر الترتيب ومنصة التتويج بعد اكتمال رصد درجات المقررات.</p>'));
  }
};
const _open={};
const _setCat=window.filterSettingsCat;
if(typeof _setCat==='function')window.filterSettingsCat=function(cat){
  const o=_setCat.apply(this,arguments); safe('setcat',()=>(($('mcontent')||{})._uxCards||[]).forEach(c=>c.isConnected&&c._ux&&c._ux(cat!=='all'&&c.offsetParent!==null))); return o;
};
function fold(node,label,key,open){
  const d=el('details','ux-foldbox',`<summary>${label}</summary>`); d.open=key in _open?_open[key]:!!open;
  d.addEventListener('toggle',()=>{ _open[key]=d.open; }); node.before(d); d.append(node); return d;
}
/* الأزرار الثانوية كانت تدفع القائمة تحت الشاشة على الجوال: يبقى الأساسي ظاهراً */
function foldActs(mc){
  const a=mc.querySelector('.pg-acts'); if(!a||!phone())return;
  const main=a.querySelector('.btn-b'), rest=[...a.querySelectorAll('.btn')].filter(b=>b!==main); if(!main||rest.length<2)return;
  const lbl=a.querySelector('.pg-acts-lbl'); if(lbl)lbl.remove();
  a.prepend(main); const box=el('div','ux-acts'); rest.forEach(b=>box.append(b)); a.append(box); fold(box,'إجراءات أخرى ('+rest.length+')','acts_'+window._curPg.pg);
}
/* الطلبات: كانت الاستمارة الطويلة أولاً وتحتها الطلبات التي تنتظر ردّاً */
function reqTabs(mc){
  const form=mc.querySelector(':scope>.request-composer'); if(!form)return;
  const kids=[...mc.children], at=kids.indexOf(form), list=kids.slice(at+1), key=roleOf()+'_req';
  const n=+((list[0]&&list[0].textContent.match(/\((\d+)\)/))||[])[1]||0;
  const wait=roleOf()==='t'?(requests||[]).filter(r=>safe('rq',()=>!isLegacyRequest(r)&&canActStage(r,user))).length:0;
  const bar=el('div','ux-tabs ux-2'); bar.setAttribute('role','tablist');
  const show=v=>{ form.classList.toggle('ux-off',v!=='new'); list.forEach(x=>x.classList.toggle('ux-off',v==='new')); [...bar.children].forEach(b=>{ const o=b.dataset.v===v; b.classList.toggle('on',o); b.setAttribute('aria-selected',o); }); };
  [['list',roleOf()==='t'?'الطلبات':'طلباتي',wait||n||''],['new','طلب جديد','']].forEach(x=>{ const b=el('button','ux-tab',`<span>${x[1]}</span><i>${x[2]}</i>`); b.type='button'; b.dataset.v=x[0]; b.setAttribute('role','tab'); b.onclick=()=>{ _pick[key]=x[0]; show(x[0]); }; bar.append(b); });
  form.before(bar); show(_pick[key]||(n||roleOf()==='t'?'list':'new'));
}
/* جدول الأسبوع أعرض من الجوال: نعرض يوماً واحداً كقائمة، والأسبوع كامل بضغطة */
let _week=false;
function dayView(mc){
  if(!window.matchMedia('(max-width:700px)').matches)return;
  const wrap=mc.querySelector('.sch-wrap'), tb=wrap&&wrap.querySelector('table'); if(!tb||!tb.tBodies[0])return;
  const heads=[...tb.tHead.rows[0].cells].map(h=>{ const t=h.querySelector('div'); return {t:t?t.textContent.trim():'',brk:/☕/.test(h.textContent)}; });
  const days=[...tb.tBodies[0].rows].map(r=>({name:r.cells[0].textContent.trim(),cells:[...r.cells].slice(1).map((c,i)=>({c,h:heads[i+1]||{}})).filter(x=>x.c.classList.contains('filled'))}));
  const today=DAYS[new Date().getDay()]; let cur=Math.max(0,days.findIndex(d=>d.name===today));
  const box=el('div','ux-day'), tabs=el('div','ux-tabs ux-days'), body=el('div'), sw=el('button','btn btn-out btn-sm ux-week');
  const draw=()=>{ [...tabs.children].forEach((b,i)=>b.classList.toggle('on',i===cur));
    const d=days[cur]; body.innerHTML=d.cells.length?`<ol>${d.cells.map(x=>{ const g=s=>esc((x.c.querySelector(s)||{}).textContent||''); const room=[...x.c.querySelectorAll('.sch-room-tag')].map(n=>esc(n.textContent)).join(' · ');
      return `<li><time>${esc(x.h.t)}</time><div><b>${g('.sch-course')}</b><small>${[g('.sch-trainer'),room].filter(Boolean).join(' · ')}</small></div></li>`; }).join('')}</ol>`:'<p class="ux-none">لا حصص في هذا اليوم.</p>';
    box.classList.toggle('week',_week); wrap.classList.toggle('ux-off',!_week); sw.textContent=_week?'عرض يوم واحد':'عرض الأسبوع كامل'; };
  days.forEach((d,i)=>{ const b=el('button','ux-tab',`<span>${esc(d.name)}</span>${d.name===today?'<i>اليوم</i>':''}`); b.type='button'; b.onclick=()=>{ cur=i; draw(); }; tabs.appendChild(b); });
  sw.type='button'; sw.onclick=()=>{ _week=!_week; draw(); };
  box.append(tabs,body); wrap.before(box); wrap.after(sw); draw();
}

/* الجداول العريضة: عمود الاسم يبقى ظاهراً أثناء السحب */
function stickTables(root){
  root.querySelectorAll('.gtable table:not([data-stick]):not([data-ux-c="1"])').forEach(t=>{
    const h=t.tHead&&t.tHead.rows[0]; if(!h){ return; }
    const i=[...h.cells].findIndex(c=>/^(اسم|الاسم|المتدرب|المدرب|المقرر|الشعبة)/.test(c.textContent.trim()));
    t.dataset.stick=(i>=0&&i<3)?i+1:0;
  });
}

/* ===== المظهر: ما يختاره المستخدم يظهر فوراً وعلى المنصة كلها =====
   كانت ألوان المناسبة تتقدّم على اختياره طوال أيامها، فيضغط ولا يتغيّر شيء.
   الآن: من اختار لوناً يراه دائماً (والتهنئة تبقى)، ومن لم يختر أو اختار
   «تلقائي» يرى ألوان المناسبة في أيامها كما كان. */
const myScheme=()=>{ let v=''; try{ v=LS.getItem(schemeKeyOf())||''; }catch(e){} return SCHEMES[v]?v:''; };
const season0=window.applySeasonTheme, scheme0=window.setScheme;
window.applySeasonTheme=function(){
  const k=season0(), b=document.body;
  if(myScheme()){ b.setAttribute('data-mine',''); b.removeAttribute('data-thm'); } else b.removeAttribute('data-mine');
  return k;
};
window.setScheme=function(v){
  if(v==='auto'){ try{ LS.removeItem(schemeKeyOf()); }catch(e){} loadScheme(); }
  else scheme0(v);
  applySeasonTheme();
  if($('thmPickWrap'))renderThemePick();
};
window.themePickHTML=function(){
  const mine=myScheme(), now=THEMES[activeThemeAuto()];
  const card=(k,t,sw)=>{ const on=(mine||'auto')===k; return `<button type="button" class="thm-card ${on?'on':''}" onclick="setScheme('${k}')" aria-pressed="${on}">
    <div class="tc-sw ${sw?'':'ux-sw-auto'}" ${sw?`data-sw="${k}"`:''}>${t.emo}</div>
    <div class="tc-body"><div class="tc-name">${esc(t.name)}${on?' ✓':''}</div><div class="tc-when">${esc(t.sub)}</div></div></button>`; };
  return `<div class="thm-pick" id="thmPickBox">${SCHEME_ORDER.map(k=>card(k,SCHEMES[k],true)).join('')}${card('auto',{name:'تلقائي',emo:'📅',sub:'يتبع مناسبات السنة'})}</div>
    <div class="thm-occ"><div style="font-size:20px;line-height:1">${now?now.emo:'📅'}</div><div style="flex:1;min-width:0">
      <div style="font-weight:800;font-size:13px;color:var(--text)">${now?'اليوم مناسبة '+esc(now.name):'ما فيه مناسبة اليوم'}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:2px">${now?(mine?'لونك المختار ثابت. لو تبغى ألوان المناسبة اختر «تلقائي».':'تشوف ألوان المناسبة لأنك على «تلقائي». أي لون تختاره يثبت لك.'):esc(nextOccasionText())}</div></div></div>`;
};
/* عند فتح المنصة بجلسة محفوظة كان المظهر يُقرأ قبل معرفة المستخدم فيضيع اختياره
   ويرجع الأزرق في كل فتح. نقرؤه من جديد متى عُرف الحساب أو تبدّل. */
let _schKey='';
function syncTheme(){ const k=schemeKeyOf(); if(k===_schKey)return; _schKey=k; loadScheme(); applySeasonTheme(); }
safe('theme',syncTheme);

function enhance(){
  safe('theme',syncTheme);
  const mc=$('mcontent'), r=roleOf(), pg=window._curPg&&window._curPg.pg; if(!mc||!r||!pg)return;
  const f=PAGES[r+'_'+pg];
  /* شريط التهنئة يُحذف ويُعاد وحده: لو حمل هو العلامة أُعيد التحسين وتكرر شريط الحفظ */
  const own=[...mc.children].filter(n=>n.id!=='thmRibbon');
  if(f&&!mc.querySelector('[data-ux-done]')&&own.length&&!mc.querySelector(':scope>.empty:only-child')){
    own.forEach(n=>n.dataset.uxDone='1'); safe(r+'_'+pg,()=>f(mc));
  }
  safe('stick',()=>stickTables(mc)); safe('keys',()=>makeKeyable(mc));
}
/* ===== ⑦ ما يخصّ كل الصفحات والنوافذ ===== */
/* زر الملف يظهر بلغة المتصفح (Choose File) ويتغيّر شكله بين الأجهزة */
function fileInputs(root){
  root.querySelectorAll('input[type=file]:not([data-ux-f])').forEach(i=>{
    i.dataset.uxF='1'; if(i.style.display==='none'||i.closest('label')||!i.offsetParent)if(i.style.display==='none'||i.closest('label'))return;
    if(!i.id)i.id='uxf'+Math.random().toString(36).slice(2);
    const l=el('label','ux-file',`<b>${ic('attachments')}اختر ملفاً</b><span></span>`); l.htmlFor=i.id; const nm=l.lastChild;
    const paint=()=>{ const f=[...i.files]; nm.textContent=f.length?(f.length>1?f.length+' ملفات':f[0].name):'لم تختر ملفاً بعد'; l.classList.toggle('has',!!f.length); };
    i.classList.add('ux-file-in'); i.after(l); i.addEventListener('change',paint); paint(); });
}
/* الجداول ذات الأزرار: على الجوال كانت «تعديل» و«حذف» خارج الشاشة. صار كل صف بطاقة */
function cardTables(root){
  if(!phone())return;
  root.querySelectorAll('.gtable table:not([data-ux-c])').forEach(t=>{
    const h=t.tHead&&t.tHead.rows[0]; if(!h||t.querySelector('td[colspan] table'))return;
    const L=[...h.cells].map(c=>c.textContent.trim()); if(!/^إجراء/.test(L[L.length-1])||t.querySelector('.grade-input')){ t.dataset.uxC='0'; return; }
    const ti=Math.max(0,L.findIndex(x=>/اسم|المتدرب|المقرر|التخصص/.test(x)));
    t.dataset.uxC='1'; const lab=()=>[...t.tBodies].forEach(b=>[...b.rows].forEach(r=>{ if(r.dataset.uxR)return; r.dataset.uxR='1';
      [...r.cells].forEach((c,i)=>{ if(c.colSpan>1){ c.classList.add('ux-c-full'); return; } const v=c.textContent.trim();
        if(i===ti)c.classList.add('ux-c-t'); else if(i===L.length-1)c.classList.add('ux-c-a'); else{ c.dataset.l=L[i]; if(!v||v==='-'||v==='—')c.classList.add('ux-c-0'); } }); })); lab(); });
}
/* أسماء للأزرار والحقول التي لا يقرؤها قارئ الشاشة */
const GL={'✏️':'تعديل','🗑️':'حذف','✕':'إغلاق','×':'إغلاق','‹':'السابق','›':'التالي','↑':'تحريك لأعلى','↓':'تحريك لأسفل','👁️':'عرض','🖨️':'طباعة'};
function nameThings(root){
  root.querySelectorAll('button:not([aria-label]):not([title])').forEach(b=>{ const g=GL[b.textContent.trim()]; if(g){ b.setAttribute('aria-label',g); if(g!=='إغلاق')b.title=g; } });
  root.querySelectorAll('select:not([aria-label]),textarea:not([aria-label]),input:not([aria-label]):not([type=hidden]):not([type=checkbox]):not([type=radio])').forEach(i=>{
    if(i.labels&&i.labels.length&&!i.matches('.ux-file-in'))return; const p=i.parentElement, l=i.previousElementSibling&&/LABEL/.test(i.previousElementSibling.tagName)?i.previousElementSibling:p&&p.querySelector(':scope>label:not(.ux-file)');
    if(l&&!l.htmlFor&&!l.querySelector('input,select')){ i.setAttribute('aria-label',l.textContent.replace(/[*]/g,'').trim().slice(0,80)); } });
}
/* النوافذ: أزرار الحفظ ثابتة أسفلها، والضغط خارجها لا يمحو ما كُتب */
function modals(){
  document.querySelectorAll('.modal-overlay:not([data-ux-m])').forEach(o=>{
    o.dataset.uxM='1'; const box=o.querySelector('.modal,.modal-box'); if(!box||o.id==='uxLeave')return;
    if(!box.hasAttribute('role')){ box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); const t=box.querySelector('.modal-title span,.modal-title,.mt'); if(t)box.setAttribute('aria-label',t.textContent.replace('✕','').trim()); }
    o.addEventListener('input',e=>{ if(e.target.type!=='search'&&!e.target.closest('.list-search')&&!/بحث|ابحث/.test(e.target.placeholder||''))o._uxDirty=true; },true);
    o.addEventListener('click',e=>{ if(e.target===o&&o._uxDirty){ e.stopImmediatePropagation(); e.preventDefault(); showToast('ما كتبته باقٍ. استخدم «حفظ» أو «إلغاء» لإغلاق النافذة','i'); } },true);
  });
  document.querySelectorAll('.modal-overlay').forEach(o=>{ const box=o.querySelector('.modal,.modal-box'); if(!box)return;
    const last=[...box.children].filter(n=>n.offsetParent).slice(-2).reverse().find(n=>n.querySelector(':scope>.btn')); if(!last||last.classList.contains('ux-foot'))return;
    if(last.offsetHeight<130&&/auto|scroll/.test(getComputedStyle(box).overflowY)){ last.classList.add('ux-foot'); box.style.setProperty('--ux-pb',getComputedStyle(box).paddingBottom); box.style.setProperty('--ux-pi',getComputedStyle(box).paddingInlineStart); } });
}
function common(){
  const mc=$('mcontent');
  [mc,...document.querySelectorAll('.modal-overlay')].forEach(r=>{ if(!r)return; safe('files',()=>fileInputs(r)); safe('cards',()=>cardTables(r)); safe('names',()=>nameThings(r)); });
  safe('modals',modals);
}
/* الرسائل: وقت يكفي لقراءتها، وتُغلق باللمس، ولا تتكرر نفسها */
window.showToast=function(msg,type){
  const tc=$('toastContainer'); if(!tc)return; type=type||'i'; msg=String(msg==null?'':msg);
  if(!tc.hasAttribute('role')){ tc.setAttribute('role','status'); tc.setAttribute('aria-live','polite'); }
  const ico={i:'ℹ️',s:'✅',e:'❌',w:'⚠️'}, txt=msg.replace(/^(✅|❌|⚠️|ℹ️)\s*/u,'');
  [...tc.children].forEach(x=>{ if(x.dataset.m===txt||(x.dataset.w&&type!=='i'))x.remove(); });
  const t=el('div','toast toast-'+type,`<span class="toast-icon">${ico[type]||ico.i}</span><span>${esc(txt)}</span>`); t.dataset.m=txt; if(/^(جاري|⏳)/.test(txt))t.dataset.w='1';
  const off=()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),260); }; t.onclick=off; tc.appendChild(t);
  while(tc.children.length>3)tc.firstChild.remove();
  setTimeout(off,Math.min(11000,Math.max(type==='e'||type==='w'?5500:3200,txt.length*75)));
};
/* انقطاع الإنترنت: شريط يبقى ما دام مقطوعاً بدل رسالة تختفي */
function net(){
  let n=$('uxNet'); if(navigator.onLine!==false){ if(n){ n.remove(); document.body.classList.remove('ux-nonet'); if(roleOf())showToast('رجع الاتصال بالإنترنت','s'); } return; }
  if(!n){ n=el('div','','بلا إنترنت: تتصفح آخر بيانات محفوظة'); n.id='uxNet'; n.setAttribute('role','status'); document.body.appendChild(n); document.body.classList.add('ux-nonet'); }
}
window.addEventListener('online',net); window.addEventListener('offline',net); net();
/* الدخول: نقول أي حقل ناقص ونضع المؤشر فيه */
const _login=window.doLogin;
if(typeof _login==='function')window.doLogin=function(){
  const i=$('inpId'), p=$('inpPh'), miss=i&&!i.value.trim()?i:p&&!p.value.trim()?p:null;
  if(miss){ const l=miss===i?((document.querySelector('label[for=inpId]')||{}).textContent||(i.placeholder||'رقمك').replace(/^أدخل\s*/,'')).trim():'الرمز السري'; showErr('اكتب '+l+' أولاً'); miss.setAttribute('aria-invalid','true'); miss.addEventListener('input',()=>{ miss.removeAttribute('aria-invalid'); const e=$('errBox'); if(e)e.style.display='none'; },{once:true}); miss.focus(); return; }
  return _login.apply(this,arguments);
};
const _reload=window.reloadRequestsPage;
if(typeof _reload==='function')window.reloadRequestsPage=function(){ _pick[roleOf()+'_req']='list'; return _reload.apply(this,arguments); };

let _q=false;
const schedule_=()=>{ if(_q)return; _q=true; queueMicrotask(()=>{ _q=false; enhance(); safe('common',common); obs.takeRecords(); }); };
const obs=new MutationObserver(schedule_);
const start=()=>{ const mc=$('mcontent'); if(mc)obs.observe(mc,{childList:true,subtree:true});
  /* النوافذ تُضاف إلى body: نراقب إضافتها ثم محتواها */
  const seen=new WeakSet(); new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1&&n.classList.contains('modal-overlay')&&!seen.has(n)){ seen.add(n); obs.observe(n,{childList:true,subtree:true}); schedule_(); } }))).observe(document.body,{childList:true});
  const i=$('inpId'), p=$('inpPh');                                    // تعبئة مدير كلمات المرور
  if(i){ i.inputMode='numeric'; if(!i.autocomplete)i.autocomplete='username'; } if(p&&!p.autocomplete)p.autocomplete='current-password'; };
start();
})();
