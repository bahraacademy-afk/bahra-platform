/* ============================================================
   🔔 الإشعارات — لوحة الجرس لكل الأدوار + صفحة متابعة المتدربين
   ------------------------------------------------------------
   · الجرس: ما ينتظر إجراءً منك أولاً، ثم ما هو للاطلاع. كل سطر يفتح مكانه.
     الرقم الأحمر = المطلوب منك + ما لم تره بعد، لا كل ما في القائمة.
   · صفحة الإشعارات (مدرب/إدارة): سطر واحد لكل متدرب يجمع مواده، مع بحث
     وتصفية وعلامة «تمت المتابعة». العلامة محفوظة على هذا الجهاز، ويعود
     المتدرب للقائمة وحده إذا ظهرت له حالة جديدة أو ارتفع مستوى إنذاره.
   · data-notx: الأسماء وكلام المستخدمين لا تُرسل لخدمة الترجمة.
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const g0=v=>String(v==null?'':v).replace(/\.0$/,'').trim();
const cmp=(a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true});
const me=()=>user.role+'_'+user.id;
const load=k=>{ try{ return JSON.parse(LS.getItem('bla_nt_'+k+'_'+me())||'null'); }catch(e){ return null; } };
const save=(k,v)=>{ try{ LS.setItem('bla_nt_'+k+'_'+me(),JSON.stringify(v)); }catch(e){} };
const open_=pg=>{ const f=window['show'+user.role.toUpperCase()+'Page']; if(f)f(pg,$('sn-'+pg)); };
const word=(n,one,two,few,many)=>n===1?one:n===2?two:n%100>=3&&n%100<=10?few:many;
const svg=(d,c)=>`<svg class="ux-ic ${c||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
  req:'<path d="M4 13l2.5-8h11L20 13v6H4z"/><path d="M4 13h5l1 3h4l1-3h5"/>',
  abs:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  weak:'<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  fail:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>',
  exams:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.2 1.2L11.500 7M8 15l1.2 1.2 2.3-2.2M14 8.500h3M14 15.500h3"/>',
  assigns:'<path d="M12 16V4M7.500 8.500L12 4l4.500 4.500"/><path d="M4 15v5h16v-5"/>',
  community:'<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9.500h8M8 12.500h5"/>',
  people:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6"/><path d="M16 5a3.500 3.500 0 0 1 0 6.500M18.500 14.500c1.800.8 2.800 2.600 3 5.500"/>',
  down:'<path d="M6 9l6 6 6-6"/>', back:'<path d="M4 9h10a5 5 0 0 1 0 10H9"/><path d="M8 5L4 9l4 4"/>',
  bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15z"/><path d="M10 21h4"/>'
};

/* ═════════ ① الحالات: سطر لكل متدرب ═════════
   نفس شروط المنصة: isHighAbs · weakItemsOf · مادة منتهية تحت حد النجاح */
const KIND={abs:'غياب',weak:'بنود ضعيفة',fail:'أداء منخفض'};
const kindName=k=>k==='fail'&&user.role==='a'?'راسب':KIND[k];
function cases(){
  const adm=user.role==='a', src=adm?allCourses:students, by=new Map(), seen=new Set();
  const passed=new Set(); if(adm)src.forEach(o=>{ if(!isFailed(o)&&(parseFloat(o.pct)||0)>=60)passed.add(o.sid+'|'+normCode(o.code)); });
  const names=new Map(); if(adm)(students||[]).forEach(s=>names.set(String(s.id),s));
  (src||[]).forEach(c=>{
    const sid=String(c.sid||''); if(!sid)return;
    const fail=adm?isConfirmedFail(c)&&!passed.has(c.sid+'|'+normCode(c.code)):isLowPerf(c);
    const weak=fail?[]:weakItemsOf(c), abs=isHighAbs(c);
    if(!fail&&!weak.length&&!abs)return;
    const ck=(normCode(c.code)||cnk_(c.course))+'|'+termKeyOf(c.half||c.term||'');
    if(seen.has(sid+'|'+ck))return; seen.add(sid+'|'+ck);
    if(!by.has(sid)){ const st=names.get(sid); by.set(sid,{sid,name:(st&&st.name)||c.name||c.sname||sid,grp:g0((st&&st.grp)||c.grp)||'—',items:[],sig:[],k:{},abs:0,sev:1}); }
    const S=by.get(sid), a=Math.round(c.abs||0), lv=absLevel(c.abs);
    if(abs){ S.abs=Math.max(S.abs,a); S.k.abs=(S.k.abs||0)+1; S.sig.push(ck+':'+lv.key); if(lv.key==='deprived')S.sev=3; else if(lv.key==='warn2')S.sev=Math.max(S.sev,2); }
    if(weak.length){ S.k.weak=(S.k.weak||0)+weak.length; weak.forEach(w=>S.sig.push(ck+':w:'+w.cat)); }
    if(fail){ S.k.fail=(S.k.fail||0)+1; S.sig.push(ck+':f'); S.sev=3; }
    S.items.push({course:c.course,trainer:c.trainer,abs:abs?a:0,lv,weak,fail:fail?Math.round(c.pct||0):null});
  });
  const L=[...by.values()], done=load('done')||{};
  L.forEach(S=>{ const d=done[S.sid]; S.done=!!d&&S.sig.every(x=>d.includes(x)); });
  return L.sort((a,b)=>b.sev-a.sev||b.items.length-a.items.length||b.abs-a.abs||cmp(a.name,b.name));
}
window.ntCount=()=>cases().filter(s=>!s.done).length;

/* ═════════ ② صفحة المتابعة ═════════ */
const PER=20;
let F={}, who='';
const reset=()=>({kind:'all',grp:'all',q:'',done:false,max:PER,open:new Set()});
const norm=v=>String(typeof arNorm==='function'?arNorm(v):v||'').toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const people=n=>word(n,'متدرب','متدربان','متدربين','متدرباً');
const chip=(cls,t)=>`<span class="nt-chip ${cls}">${t}</span>`;
function rowHTML(S){
  const on=F.open.has(S.sid), n=S.items.length, id='nt-d-'+S.sid.replace(/\W/g,'_');
  const chips=[S.k.fail?chip('r',S.k.fail>1?`<b>${S.k.fail}</b> <span>${user.role==='a'?'مواد رسوب':'مواد أداؤها منخفض'}</span>`:`<span>${kindName('fail')}</span> <b>${S.items.find(i=>i.fail!=null).fail}%</b>`):'',
    S.k.abs?chip(S.abs>=(ACAD_CFG.absDeprive||25)?'r':'y',`<span>غياب</span> <b>${S.abs}%</b>`):'',
    S.k.weak?chip('b',S.k.weak===1?'<span>بند ضعيف</span>':S.k.weak===2?'<span>بندان ضعيفان</span>':`<b>${S.k.weak}</b> <span>${S.k.weak<=10?'بنود ضعيفة':'بنداً ضعيفاً'}</span>`):''].join('');
  const det=!on?'':`<div class="nt-det" id="${id}"><ul>${S.items.map(i=>`<li><div class="nt-crs"><b>${esc(i.course)}</b>${user.role==='a'&&i.trainer?`<small data-notx>${esc(i.trainer)}</small>`:''}</div><div class="nt-why">${[
      i.fail!=null?`<span class="r">${user.role==='a'?'راسب بدرجة':'مادة منتهية بدرجة'} ${i.fail}%</span>`:'',
      i.abs?`<span class="${i.lv.key==='deprived'?'r':'y'}">غياب ${i.abs}% · ${esc(i.lv.label)}</span>`:'',
      ...i.weak.map(w=>`<span class="b"><span>${esc(w.cat)}</span> <bdi>${w.val}/${w.max}</bdi></span>`)].join('')}</div></li>`).join('')}</ul>
      <div class="nt-acts"><button type="button" class="btn btn-b btn-sm" data-nt="card" data-v="${escAttr(S.sid)}">ملف المتدرب</button>
        ${user.role==='t'&&S.k.abs?'<button type="button" class="btn btn-out btn-sm" data-nt="go" data-v="attlog">سجل الغياب</button>':''}
        ${user.role==='t'&&S.k.weak?'<button type="button" class="btn btn-out btn-sm" data-nt="go" data-v="grades">رصد الدرجات</button>':''}</div></div>`;
  return `<li class="nt-row${on?' on':''}"><div class="nt-top">
    <button type="button" class="nt-main" data-nt="open" data-v="${escAttr(S.sid)}" aria-expanded="${on}" ${on?`aria-controls="${id}"`:''}>
      <span class="nt-who"><b data-notx>${esc(S.name)}</b><small><span>شعبة</span> <span data-notx>${esc(S.grp)}</span> · ${n>2?`<span>${n}</span> `:''}<span>${word(n,'مادة واحدة','مادتان','مواد','مادة')}</span></small></span>
      <span class="nt-chips">${chips}</span>${svg(I.down,'nt-chev')}</button>
    <button type="button" class="nt-ok" data-nt="${S.done?'undo':'done'}" data-v="${escAttr(S.sid)}" title="${S.done?'إعادة إلى القائمة':'تمت المتابعة'}" aria-label="${S.done?'إعادة إلى القائمة':'تمت المتابعة'}: ${escAttr(S.name)}">${svg(S.done?I.back:I.ok)}<span>${S.done?'إعادة':'تمت المتابعة'}</span></button>
  </div>${det}</li>`;
}
function view(){
  const all=cases(), tab=all.filter(s=>s.done===F.done), inG=F.grp==='all'?tab:tab.filter(s=>s.grp===F.grp);
  const q=norm(F.q).trim().split(/\s+/).filter(Boolean);
  const hit=inG.filter(s=>(F.kind==='all'||s.k[F.kind])&&(!q.length||q.every(w=>norm(s.name+' '+s.sid+' '+s.items.map(i=>i.course).join(' ')).includes(w))));
  return {all,tab,inG,hit};
}
function listHTML(v){
  if(!v.hit.length){
    const filtered=v.tab.length>0;
    return `<div class="nt-empty">${svg(filtered?I.people:I.ok)}<b>${filtered?'لا نتائج بهذه التصفية':F.done?'لم تعلّم أحداً بعد':v.all.length?'أنهيت متابعة الجميع':'لا أحد يحتاج متابعة الآن'}</b>
      <span>${filtered?'جرّب شعبة أو سبباً آخر.':F.done?'من تضع له «تمت المتابعة» ينتقل إلى هنا.':'يظهر المتدرب هنا إذا ارتفع غيابه أو نزلت درجته عن الحد.'}</span>
      ${filtered?'<button type="button" class="btn btn-out btn-sm" data-nt="clear">عرض الجميع</button>':''}</div>`;
  }
  const L=v.hit.slice(0,F.max), hot=L.filter(s=>s.sev===3), rest=L.filter(s=>s.sev<3);
  const sec=(t,l)=>l.length?`<h3 class="nt-h">${t}</h3><ul class="nt-list">${l.map(rowHTML).join('')}</ul>`:'';
  return (hot.length&&rest.length?sec('الأولى بالمتابعة',hot)+sec('بقية الحالات',rest):`<ul class="nt-list">${L.map(rowHTML).join('')}</ul>`)
    +(v.hit.length>F.max?`<button type="button" class="btn btn-out nt-more" data-nt="more"><span>عرض المزيد</span> <span>(${v.hit.length-F.max})</span></button>`:'');
}
function innerHTML_(){
  const v=view(), left=v.all.filter(s=>!s.done).length, dn=v.all.length-left;
  const grps=[...new Set(v.all.map(s=>s.grp))].sort(cmp);
  if(F.grp!=='all'&&!grps.includes(F.grp)){ F.grp='all'; return innerHTML_(); }
  const kinds=['all','fail','abs','weak'].map(k=>[k,k==='all'?'الكل':kindName(k),k==='all'?v.inG.length:v.inG.filter(s=>s.k[k]).length]).filter(k=>k[0]==='all'||k[2]||F.kind===k[0]);
  return `<header class="nt-head"><div><h2>متابعة المتدربين</h2><p>${left?`<b>${left}</b> <span>${people(left)}</span> <span>${left===1?'يحتاج متابعتك':left===2?'يحتاجان متابعتك':'يحتاجون متابعتك'}</span>`:'<span>لا أحد بانتظار متابعتك</span>'}</p></div>
      <div class="nt-seg" role="group" aria-label="حالة المتابعة">${[[false,'بانتظارك',left],[true,'تمت متابعتهم',dn]].map(t=>`<button type="button" data-nt="tab" data-v="${t[0]?1:''}" aria-pressed="${F.done===t[0]}"><span>${t[1]}</span> <i>${t[2]}</i></button>`).join('')}</div></header>
    ${v.all.length?`<div class="nt-tools">
      <input type="search" class="nt-q" data-nodirty placeholder="ابحث باسم المتدرب أو المادة" aria-label="ابحث باسم المتدرب أو المادة" value="${escAttr(F.q)}" autocomplete="off">
      ${grps.length>1?`<select class="nt-g" data-nodirty aria-label="الشعبة"><option value="all">كل الشعب</option>${grps.map(g=>`<option value="${escAttr(g)}" ${F.grp===g?'selected':''}>شعبة ${esc(g)}</option>`).join('')}</select>`:''}
      <div class="nt-kinds" role="group" aria-label="سبب المتابعة">${kinds.map(k=>`<button type="button" data-nt="kind" data-v="${k[0]}" aria-pressed="${F.kind===k[0]}"><span>${k[1]}</span> <i>${k[2]}</i></button>`).join('')}</div></div>`:''}
    <div id="ntList">${listHTML(v)}</div>
    <details class="nt-note"><summary>متى يظهر المتدرب هنا؟</summary><p>${`إذا وصل غيابه في مادة ${ACAD_CFG.absWarn1||10}% أو أكثر، أو نزل أحد بنوده عن ${gradeAlertPct()}% من درجة البند، أو انتهت مادته بدرجة أقل من حد النجاح.`}</p><p>علامة «تمت المتابعة» محفوظة على هذا الجهاز فقط، ويعود المتدرب للقائمة وحده إذا ظهرت له حالة جديدة.</p></details>`;
}
function draw(focus){
  const r=$('ntPage'); if(!r)return; r.innerHTML=innerHTML_();
  if(focus){ const b=[...r.querySelectorAll('[data-nt]')].find(x=>x.dataset.nt===focus[0]&&x.dataset.v===focus[1]); if(b)b.focus({preventScroll:true}); }
}
function pageHTML(){
  if(who!==me()){ who=me(); F=reset(); }
  const need=user.role==='a'&&cases().some(x=>x.k.weak);
  return `<div id="ntPage" class="nt" data-nodirty>${innerHTML_()}</div>${user.role==='a'?`<section class="nt nt-mail"><h3 class="nt-h">الإيميلات</h3>${mailSwitchHTML()}
    <details class="nt-note"><summary>رسائل التحسين للمتدربين</summary>${need?'':'<p>لا يوجد الآن متدرب درجاته تحتاج رسالة تحسين.</p>'}<div class="nt-acts">${need?'<button class="btn btn-b btn-sm" onclick="previewPerfNotices()">معاينة الرسائل</button><button class="btn btn-g btn-sm" onclick="sendPerfNotices()">إرسال الرسائل</button>':''}<button class="btn btn-out btn-sm" onclick="clearPrematureAlerts(true)">مراجعة تنبيهات أُرسلت بالخطأ</button></div></details></section>`:''}`;
}
tPgs.alerts=pageHTML; aPgs.alerts=pageHTML;

function mark(sid,on){
  const d=load('done')||{}, S=cases().find(s=>s.sid===sid);
  if(on&&S)d[sid]=S.sig; else delete d[sid];
  save('done',d); F.open.delete(sid); draw(); updateNotifBadges();
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('#ntPage [data-nt]'); if(!b)return;
  const a=b.dataset.nt, v=b.dataset.v;
  if(a==='open'){ F.open.has(v)?F.open.delete(v):F.open.add(v); draw([a,v]); }
  else if(a==='card')showStudentDetail(v);
  else if(a==='go')open_(v);
  else if(a==='done'||a==='undo'){
    /* التركيز ينتقل للسطر التالي حتى تكمل القائمة بلوحة المفاتيح */
    const row=b.closest('.nt-row'), nx=row.nextElementSibling||row.previousElementSibling, nv=nx&&nx.querySelector('.nt-ok').dataset.v;
    mark(v,a==='done'); if(nv){ const n=[...document.querySelectorAll('#ntPage .nt-ok')].find(x=>x.dataset.v===nv); if(n)n.focus({preventScroll:true}); }
    if(a==='done')showToast('انتقل إلى «تمت متابعتهم»','s');
  }
  else if(a==='more'){ F.max+=PER; draw(); }
  else if(a==='clear'){ const d=F.done; F=reset(); F.done=d; draw(); }
  else if(a==='tab'){ F.done=!!v; F.kind='all'; F.max=PER; draw([a,v]); }
  else if(a==='kind'){ F.kind=v; F.max=PER; draw([a,v]); }
});
document.addEventListener('input',e=>{ if(e.target.matches&&e.target.matches('#ntPage .nt-q')){ F.q=e.target.value; F.max=PER; $('ntList').innerHTML=listHTML(view()); } });
document.addEventListener('change',e=>{ if(e.target.matches&&e.target.matches('#ntPage .nt-g')){ F.grp=e.target.value; F.max=PER; draw(); const s=document.querySelector('#ntPage .nt-g'); if(s)s.focus({preventScroll:true}); } });

/* ═════════ ③ الجرس ═════════
   عنصر: {id, act, ic, tone, t:العنوان, s:نصّ المستخدم, w:الوقت, run} */
const REQ_ST={'مكتمل':['اكتمل طلبك','g','ok'],'معتمد':['اعتُمد طلبك','g','ok'],'مرفوض':['رُفض طلبك','r','fail'],'قيد المعالجة':['طلبك قيد المعالجة','b','req'],
  'مغلق':['أُغلق طلبك','','req'],'مغلق بنهاية النصف':['أُغلق طلبك بنهاية النصف','','req'],'ملغي':['أُلغي طلبك','','req'],'ملغى':['أُلغي طلبك','','req'],
  'بانتظار التعديل':['طلبك يحتاج تعديلاً منك','y','fail'],'معاد':['طلبك يحتاج تعديلاً منك','y','fail']};
const reqLbl=r=>adminReqLabel(r);
const reqDay=r=>r.date?fmtDateAr(r.date):'';
function items(){
  const out=[], r=user.role, L=requests||[];
  (getNotifications()||[]).filter(n=>n.pg).forEach(n=>out.push({id:n.pg+(n.k||'')+(n.n||''),act:true,ic:n.pg,tone:n.type==='ad'?'r':'y',n:n.n,t:n.t,s:n.s||'',w:n.w||'',run:()=>open_(n.pg)}));
  /* طلبات تنتظر قراري */
  if(r!=='s'){
    const T=L.filter(q=>!isLegacyRequest(q)&&(r==='a'?adminReqMatchesStatus(q,'action'):canActStage(q,user)));
    const page=()=>{ if(r==='a')Object.assign(ADMIN_REQ_VIEW,{query:'',cat:'all',term:'all',page:1,status:'action'}); open_('requests'); };
    T.slice().sort((a,b)=>String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date))).slice(0,T.length>6?5:6)
      .forEach(q=>out.push({id:'q'+q.rid,act:true,ic:'req',tone:'y',tt:reqLbl(q),s:q.sname||'',w:reqDay(q),run:()=>r==='a'?openRequestDetails(q.rid):page()}));
    if(T.length>6)out.push({id:'qmore',act:true,weight:T.length-5,ic:'req',tone:'y',n:T.length-5,t:'طلبات أخرى بانتظار إجراء',run:page});
  }
  /* طلباتي أنا */
  if(r!=='a')L.filter(q=>String(q.sid)===String(user.id)).forEach(q=>{
    const f=reqFinal(q); if((reqIsClosed_(f)||reqIsTerminalStatus(f))&&!reqInCurrentHalf_(q))return;
    const d=REQ_ST[f]||['وصل طلبك وبانتظار المراجعة','b','req'], fix=f==='بانتظار التعديل'||f==='معاد';
    out.push({id:'m'+q.rid+f,act:fix,ic:d[2],tone:d[1],t:d[0],s:reqLbl(q)+(q.notes&&f!=='جديد'?' · '+q.notes:''),w:reqDay(q),run:()=>open_(r==='s'?'services':'requests')});
  });
  if(r==='s'){
    const hid=typeof gradesHiddenNow==='function'&&gradesHiddenNow(), page=()=>open_('performance'), seen=new Set();
    (courses||[]).filter(c=>isActive(c.status)).forEach(c=>{
      const k=normCode(c.code)||cnk_(c.course); if(seen.has(k))return; seen.add(k);
      if(isHighAbs(c)){ const lv=absLevel(c.abs); out.push({id:'a'+k+termKeyOf(c.half||c.term||'')+lv.key,ic:'abs',tone:lv.key==='deprived'?'r':'y',t:`غيابك وصل ${Math.round(c.abs)}%`,s:c.course,run:page}); }
      const w=hid?[]:weakItemsOf(c);
      if(w.length)out.push({id:'w'+k+termKeyOf(c.half||c.term||'')+w.map(x=>x.cat).join('|'),ic:'weak',tone:'b',t:w.length===1?'درجة تحتاج تحسيناً':'درجات تحتاج تحسيناً',s:c.course+' · '+w.map(x=>`${x.cat} ${x.val}/${x.max}`).join(' · '),run:page});
    });
  }else{
    const C=cases().filter(s=>!s.done);
    if(C.length)out.push({id:'c'+C.map(s=>s.sid+s.sig.join()).sort().join().split('').reduce((h,x)=>(h*31+x.charCodeAt(0))|0,7),ic:'people',tone:'y',n:C.length,t:people(C.length)+' بحاجة إلى متابعة: غياب أو درجات',run:()=>open_('alerts')});
  }
  /* إعلانات آخر أسبوعين */
  if(r!=='a')newsFor_().filter(n=>{ const t=dateMs_(n.startDate||n.createdAt); return !isNaN(t)&&Date.now()-t<14*864e5; }).slice(0,3)
    .forEach(n=>out.push({id:'n'+n.id,ic:'news',tone:'b',t:'إعلان',s:n.title,w:fmtDateAr(n.startDate||n.createdAt),run:()=>open_('news')}));
  return out;
}
/* الخادم يرسل لكل دور إعلاناته، ويبقى علينا تاريخ البدء والانتهاء */
const newsFor_=()=>{ const t=new Date().toISOString().slice(0,10), at=dateMs_(t); return (news||[]).filter(n=>{ const a=dateMs_(n.startDate), z=dateMs_(n.endDate); return !(a>at)&&!(z<at); }); };
const badgeOf=(L,seen)=>L.reduce((n,x)=>n+(x.act?(x.weight||1):seen.includes(x.id)?0:1),0);

window.updateNotifBadges=function(){
  try{
    if(!user)return;
    const n=badgeOf(items(),load('seen')||[]), nb=$('notifBadge'), rb=$('reviewBadge');
    if(nb){ nb.textContent=n>99?'99+':n; nb.style.display=n?'flex':'none'; const b=nb.closest('.notif-btn'); if(b){ b.setAttribute('role','button'); b.tabIndex=0; b.setAttribute('aria-label',n?`الإشعارات: ${n}`:'الإشعارات'); } }
    if(rb){ const c=user.role==='a'?ntCount():0; rb.textContent=c>99?'99+':c; rb.style.display=c?'flex':'none'; }
    const d=$('mniDot'); if(d)d.classList.toggle('on',n>0);
  }catch(e){ console.warn('[nt]',e&&e.message); }
};
window.updateFabDot=function(){ const b=$('notifBadge'), d=$('mniDot'); if(d&&b)d.classList.toggle('on',b.style.display!=='none'); };
window.showReviewCases=()=>open_('alerts');

window.showNotifs=function(){
  if($('ntPanel'))return;
  const L=items(), seen=load('seen')||[], act=L.filter(x=>x.act), info=L.filter(x=>!x.act);
  const line=x=>`<button type="button" class="nt-i" data-i="${L.indexOf(x)}"><span class="nt-ic ${x.tone}">${svg(I[x.ic]||I.bell)}</span>
    <span class="nt-tx"><b>${x.n?`<bdi>${x.n}</bdi> `:''}<span>${esc(x.tt||x.t)}</span></b>${x.s?`<small data-notx>${esc(x.s)}</small>`:''}</span>
    <span class="nt-end">${x.w?`<small>${esc(x.w)}</small>`:''}${!x.act&&!seen.includes(x.id)?'<i class="nt-dot" title="جديد"></i>':''}</span></button>`;
  const sec=(t,l)=>l.length?`<h3 class="nt-h">${t}</h3>${l.map(line).join('')}`:'';
  const ov=document.createElement('div'); ov.className='modal-overlay nt-ov'; ov.id='ntPanel';
  ov.innerHTML=`<div class="nt-panel" role="dialog" aria-modal="true" aria-labelledby="ntPT"><header><h2 id="ntPT" tabindex="-1">الإشعارات</h2><button type="button" class="modal-close" aria-label="إغلاق">✕</button></header>
    <div class="nt-body">${L.length?sec('بانتظار إجراء منك',act)+sec('للاطلاع',info):`<div class="nt-empty">${svg(I.bell)}<b>لا جديد الآن</b><span>${user.role==='s'?'تصلك هنا مواعيد الواجبات والاختبارات وردود طلباتك.':'تصلك هنا الطلبات والتسليمات التي تنتظرك.'}</span></div>`}</div></div>`;
  const from=document.activeElement, close=()=>{ ov.remove(); if(from&&from.isConnected&&from.focus)from.focus({preventScroll:true}); };
  ov.onclick=e=>{ const b=e.target.closest('.nt-i');
    if(b){ ov.remove(); L[+b.dataset.i].run(); } else if(e.target===ov||e.target.closest('.modal-close'))close(); };
  ov.onkeydown=e=>{ if(e.key!=='Tab')return; const f=[...ov.querySelectorAll('button')], a=f[0], z=f[f.length-1], on=document.activeElement;
    if(e.shiftKey&&(on===a||!f.includes(on))){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&on===z){ e.preventDefault(); a.focus(); } };
  /* على الشاشات الواسعة تنزل اللوحة من الجرس نفسه */
  const bell=document.querySelector('.notif-btn[onclick*="showNotifs"]'), r=bell&&bell.getBoundingClientRect(), p=ov.firstElementChild;
  if(r&&r.width&&innerWidth>700){ p.style.left=Math.max(12,Math.min(r.left+r.width/2-210,innerWidth-432))+'px'; p.style.top=(r.bottom+10)+'px'; }
  document.body.appendChild(ov); $('ntPT').focus({preventScroll:true});
  save('seen',L.filter(x=>!x.act).map(x=>x.id)); updateNotifBadges();
};

/* ═════════ ④ الإنجليزية ═════════ */
try{ Object.assign(TRANSLATIONS.en,{
  'متابعة المتدربين':'Trainee follow-up','متدرب':'trainee','متدربان':'trainees','متدربين':'trainees','متدرباً':'trainees','يحتاج متابعتك':'needs your follow-up','يحتاجان متابعتك':'need your follow-up','يحتاجون متابعتك':'need your follow-up','لا أحد بانتظار متابعتك':'No one is waiting for your follow-up',
  'بانتظارك':'Waiting','تمت متابعتهم':'Followed up','تمت المتابعة':'Followed up','إعادة':'Put back','إعادة إلى القائمة':'Put back in the list','ابحث باسم المتدرب أو المادة':'Search by trainee or course','كل الشعب':'All sections',
  'غياب':'Absence','بنود ضعيفة':'weak items','بنداً ضعيفاً':'weak items','بند ضعيف':'1 weak item','بندان ضعيفان':'2 weak items','أداء منخفض':'Low grade','راسب':'Failed','مواد رسوب':'failed courses','مواد أداؤها منخفض':'low-grade courses',
  'شعبة':'Section','مادة واحدة':'1 course','مادتان':'2 courses','مواد':'courses','مادة':'courses','الأولى بالمتابعة':'Most urgent','بقية الحالات':'Other cases','عرض المزيد':'Show more','عرض الجميع':'Show all','ملف المتدرب':'Trainee profile',
  'لا نتائج بهذه التصفية':'No results for this filter','جرّب شعبة أو سبباً آخر.':'Try another section or reason.','لا أحد يحتاج متابعة الآن':'No one needs follow-up now','أنهيت متابعة الجميع':'You followed up with everyone','لم تعلّم أحداً بعد':'No one marked yet',
  'متى يظهر المتدرب هنا؟':'When does a trainee appear here?','الإيميلات':'Emails','لا يوجد الآن متدرب درجاته تحتاج رسالة تحسين.':'No trainee needs an improvement email now.','رسائل التحسين للمتدربين':'Improvement emails to trainees','معاينة الرسائل':'Preview emails','إرسال الرسائل':'Send emails','مراجعة تنبيهات أُرسلت بالخطأ':'Review alerts sent by mistake',
  'بانتظار إجراء منك':'Waiting for you','للاطلاع':'For your information','لا جديد الآن':'Nothing new','اختبار مفتوح':'Exam open','واجب أعاده المدرب للتعديل':'Assignment returned for changes','واجب قريب موعده':'Assignment due soon','تسليم بانتظار التصحيح':'submissions to grade','بلاغ مفتوح في المجتمع':'open community reports',
  'طلبات أخرى بانتظار إجراء':'more requests waiting','اكتمل طلبك':'Your request is complete','اعتُمد طلبك':'Your request was approved','رُفض طلبك':'Your request was rejected','طلبك قيد المعالجة':'Your request is in progress','أُغلق طلبك':'Your request was closed','أُغلق طلبك بنهاية النصف':'Your request closed at the end of the half','أُلغي طلبك':'Your request was cancelled','طلبك يحتاج تعديلاً منك':'Your request needs changes from you','وصل طلبك وبانتظار المراجعة':'Request received, waiting for review',
  'درجة تحتاج تحسيناً':'A grade needs improvement','درجات تحتاج تحسيناً':'Grades need improvement','متدرب يحتاج متابعة':'Need follow-up','إعلان':'Announcement'
}); EN_PATTERNS.push([/^(?:متدرب|متدربان|متدربين|متدرباً) بحاجة إلى متابعة: غياب أو درجات$/,'to follow up: absence or grades'],[/^غيابك وصل (\d+)%$/,'Your absence reached $1%'],[/^مادة منتهية بدرجة (\d+)%$/,'Finished with $1%'],[/^راسب بدرجة (\d+)%$/,'Failed with $1%'],[/^شعبة (.+)$/,'Section $1']); }catch(e){}
})();
