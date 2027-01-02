// ===== نظام الطلبات والمتابعة التشغيلية =====
// الطالب يرسل طلب جديد
// إظهار/إخفاء حقول العذر حسب نوع الطلب
function toggleExcuseFields(){
  const sel=document.getElementById('rq-type');
  const t=sel?sel.value:'';
  const f=document.getElementById('excuse-fields');
  if(f)f.style.display=(t==='عذر غياب')?'block':'none';
  const tf=document.getElementById('target-fields');
  if(tf)tf.style.display=(t==='طلب عام')?'block':'none';
  const mf=document.getElementById('makeup-fields');
  if(mf)mf.style.display=(t==='إعادة ساعات')?'block':'none';
  const pf=document.getElementById('priority-fields');
  if(pf)pf.style.display=t==='عذر غياب'?'none':'block';
  const ga=document.getElementById('general-attachment');
  if(ga)ga.style.display=(t==='عذر غياب')?'none':'block';
}
// قائمة تواريخ الغياب المختارة
let excuseDates=[];
function addExcuseDate(){
  const inp=document.getElementById('rq-date');
  const dt=inp.value;
  if(!dt){showToast('اختر تاريخ أولاً','w');return;}
  if(excuseDates.includes(dt)){showToast('هذا اليوم مضاف مسبقاً','w');return;}
  const day=dateToArDay(dt);
  if(day==='الجمعة'||day==='السبت'){showToast('عطلة نهاية الأسبوع — اختر يوم دراسي','w');return;}
  excuseDates.push(dt);
  excuseDates.sort();
  inp.value='';
  renderExcuseDates();
}
function removeExcuseDate(dt){
  excuseDates=excuseDates.filter(d=>d!==dt);
  renderExcuseDates();
}
function renderExcuseDates(){
  const list=document.getElementById('rq-dates-list');
  const totalDiv=document.getElementById('rq-dates-total');
  if(!list)return;
  if(!excuseDates.length){
    list.innerHTML='<div style="font-size:12px;color:var(--muted)">لم تضف أيام غياب بعد</div>';
    if(totalDiv)totalDiv.innerHTML='';
    return;
  }
  // المادة المختارة لحساب الحصص
  const sel=document.getElementById('rq-course');
  const course=sel?sel.value:'';
  const grp=user.grp;
  const onlyD=x=>String(x||'').replace(/[^0-9]/g,'');
  const dkNorm=v=>{if(!v&&v!==0)return '';if(v instanceof Date)return isNaN(v)?'':new Date(v.getTime()-v.getTimezoneOffset()*60000).toISOString().slice(0,10);const t=String(v).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t))return t;const m=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(m)return m[3]+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0');const p=new Date(t);return isNaN(p)?t:new Date(p.getTime()-p.getTimezoneOffset()*60000).toISOString().slice(0,10);};
  list.innerHTML=excuseDates.map(dt=>{
    const day=dateToArDay(dt);
    const sessions=course?courseSessionsOnDay(course,grp,day):0;
    const perHour=schedConfig.periodHours||2;
    const hrs=sessions*perHour;
    const info=course?(sessions>0?`${sessions} حصة · ${hrs} ساعة`:'لا حصص لهذه المادة بهذا اليوم'):'اختر المادة أولاً';
    let absBadge='';
    if(course){
      const hit=(absenceRows||[]).slice(1).find(row=>onlyD(row[0])===onlyD(user.id)&&cnk_(row[2])===cnk_(course)&&dkNorm(row[5])===dt);
      const st=hit?String(hit[6]||'').trim():'';
      if(st==='غائب'||st==='متأخر') absBadge=`<span class="pill pg" style="font-size:11px;margin-right:6px">✓ مسجّل: ${esc(st)}</span>`;
      else if(st==='حاضر') absBadge=`<span class="pill pr" style="font-size:11px;margin-right:6px">⚠️ مسجّل حاضر بهذا اليوم</span>`;
      else if(st==='معذور') absBadge=`<span class="pill pb" style="font-size:11px;margin-right:6px">ℹ️ معذور مسبقاً</span>`;
      else absBadge=`<span style="font-size:11px;color:var(--muted);margin-right:6px">· لم يُرصد التحضير بعد</span>`;
    }
    return `<div style="display:flex;justify-content:space-between;align-items:center;background:var(--card2);padding:8px 12px;border-radius:6px;border:1px solid var(--border)">
      <div><span style="font-weight:700">${day}</span> <span style="color:var(--muted);font-size:12px">${dt}</span> <span style="font-size:11px;color:var(--acc-b);margin-right:8px">${info}</span>${absBadge}</div>
      <button type="button" onclick="removeExcuseDate('${jsq(dt)}')" style="background:none;border:none;color:var(--acc-r);cursor:pointer;font-size:16px">✕</button>
    </div>`;
  }).join('');
  if(totalDiv&&course){
    const {totalHrs}=excuseHoursFromDates(course,grp,excuseDates);
    totalDiv.innerHTML=`📊 الإجمالي: <strong style="color:var(--acc-b)">${excuseDates.length} يوم · ${totalHrs} ساعة غياب</strong> (تعالجها الإدارة عند إكمال الطلب)`;
  }
}

/* ============================================================
   أنواع الطلبات ومسارات القبول والرفض والمتابعة
   ============================================================ */
const REQ_FLOW_DEFAULT=reqFlowDefaults();
function isLegacyRequest(r){return !!r&&(String(r.cat||'')==='صيانة'||String(r.type||'')==='بلاغ صيانة');}
function cleanRequestFlow(flow){
  if(flow&&flow.cats)Object.keys(flow.cats).forEach(k=>{const c=flow.cats[k]||{};if(k==='صيانة'||String(c.label||'')==='بلاغ صيانة')delete flow.cats[k];});
  return flow;
}
let REQ_FLOW=cleanRequestFlow(reqFlowDefaults());
let TERM_LOCKS={}, MAKEUP_MAX_HOURS=0;
const REQ_WHO_LBL={trn:'مدرب المادة',sup:'مشرف التخصص',dir:'مدير الأكاديمية',tgt:'المسؤول المحدد في الطلب'};
const REQ_CATS=new Proxy({},{
  get(_,k){const c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[k];return c?{label:c.label,icon:c.icon,on:c.on!==false,chain:(c.stages||[]).map(x=>x.slot)}:undefined;},
  has(_,k){return !!(REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[k]);},
  ownKeys(){return Object.keys((REQ_FLOW&&REQ_FLOW.cats)||{});},
  getOwnPropertyDescriptor(){return {enumerable:true,configurable:true};}
});
function reqStageOf(cat,slot){const c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[cat];const f=c?(c.stages||[]).find(x=>x.slot===slot)||null:null;return f||(slot==='dir'?{who:'dir',slot:'dir',approve:true,reject:true}:null);}
function reqWhoLabel(who,short){
  if(REQ_WHO_LBL[who])return short&&who==='tgt'?'المسؤول المحدد':REQ_WHO_LBL[who];
  if(String(who||'').indexOf('a:')===0){const id=String(who).slice(2),a=RQF_ADMINS.find(x=>String(x.id)===id)||(typeof adminsDB!=='undefined'?adminsDB:[]).find(x=>String(x.id)===id);return a?a.name:'الإداري المحدد';}
  return 'جهة الإجراء';
}
function stageLabelFor(r,slot){const st=reqStageOf(reqCat(r),slot);return st?reqWhoLabel(st.who,true):'جهة الإجراء';}
async function loadReqFlow(){
  try{const r=await jsonpCall({action:'getReqFlow'});if(r&&r.ok&&r.flow&&r.flow.cats){REQ_FLOW=cleanRequestFlow(r.flow);TERM_LOCKS=r.termLocks||{};MAKEUP_MAX_HOURS=Number(r.makeupMax)||0;if(r.admins){RQF_ADMINS=r.admins;REQ_FLOW._admins=r.admins;}REQ_FLOW_FROM_BOOT=true;}return REQ_FLOW;}
  catch(e){REQ_FLOW=reqFlowDefaults();return REQ_FLOW;}
}
function termLockFor(term){
  const k=termKeyOf(term||''); if(!k)return null;
  const exact=TERM_LOCKS&&TERM_LOCKS[term]; if(exact)return exact;
  const hit=Object.keys(TERM_LOCKS||{}).find(x=>termKeyOf(x)===k);
  return hit?TERM_LOCKS[hit]:null;
}
function termIsLocked(term){const x=termLockFor(term);return !!(x&&(x.locked||x.closedAt||x.cutoffReached));}
function requestTermForForm(){
  const live=(courses||[]).find(c=>isActive(c.status)&&c.half);
  return (live&&live.half)||currentHalf()||'';
}
function reqCreatedDate(r){
  let d=new Date(r.createdAt||''); if(!isNaN(d.getTime()))return d;
  const ms=parseInt(String(r.rid||'').replace(/^REQ/,''),10); if(ms)return new Date(ms);
  d=new Date(String(r.date||'')+'T00:00:00'); return isNaN(d.getTime())?null:d;
}
/* 🚫 أُزيلت reqIsLate: ما عاد في النظام مفهوم «طلب متأخر» أصلاً. */
function reqAuditEntries(r){
  return String(r.audit||'').split(/\r?\n/).map(x=>{try{return JSON.parse(x);}catch(_){return null;}}).filter(x=>x&&x.at);
}

function reqCat(r){return (r&&r.cat)||(r.type==='عذر غياب'?'عذر':r.type==='إعادة ساعات'?'ساعات':String(r.type||'').indexOf('تعريف')>-1?'تعريف':String(r.type||'').indexOf('عام')>-1?'عام':'إداري');}
function reqChain(r){const c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[reqCat(r)];return c?(c.stages||[]).map(x=>x.slot):[];}
function reqChainLast(r){const a=reqChain(r);return a.length?a[a.length-1]:null;}
function normStageVal(v){const t=String(v==null?'':v).replace(/[ً-ْٰـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,'');if(!t||t==='—'||t==='-'||t==='–')return 'معلق';if(/^(معتمد|موافق|مقبول|تمالاعتماد)/.test(t))return 'معتمد';if(/^(مرفوض|رفض|غيرموافق)/.test(t))return 'مرفوض';return 'معلق';}
function stageStatus(r,slot){const key={sup:'supStatus',gen:'genStatus',dir:'dirStatus',trn:'trnStatus',tgt:'tgtStatus'}[slot];return key?normStageVal(r&&r[key]):'معلق';}
function reqFinal(r){return String((r&&r.finalStatus)||'جديد');}
function reqIsTerminalStatus(st){return ['مكتمل','مغلق','ملغي','ملغى','مرفوض','معتمد','مغلق بنهاية النصف'].includes(st);}
// كل جهات المسار اعتمدت، لكن الحالة النهائية لم تُغلق.
function reqReadyToComplete(r){
  if(!r||reqIsTerminalStatus(reqFinal(r)))return false;
  const c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[reqCat(r)],stages=c&&(c.stages||[]);
  if(!stages||!stages.length)return false;
  if(stages.some(st=>stageStatus(r,st.slot)==='مرفوض'))return false;
  return stages.every(st=>stageStatus(r,st.slot)==='معتمد') || stageStatus(r,stages[stages.length-1].slot)==='معتمد';
}
function reqActiveStage(r){
  if(!r||reqCat(r)==='صيانة'||reqIsTerminalStatus(reqFinal(r)))return null;
  if(reqFinal(r)==='قيد التصعيد')return 'dir';
  const c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[reqCat(r)];if(!c)return null;
  if((c.stages||[]).some(st=>stageStatus(r,st.slot)==='مرفوض'))return null;
  for(const st of (c.stages||[])){const status=stageStatus(r,st.slot);if(status==='معتمد')continue;return status==='معلق'?st.slot:null;}
  return null;
}
function isStuckRequest(r){
  if(!r||isLegacyRequest(r))return false;
  const fin=reqFinal(r),c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[reqCat(r)],stages=(c&&c.stages)||[];
  if(reqReadyToComplete(r))return true;
  if(['بانتظار التعديل','معاد','قيد التصعيد','معتمد'].includes(fin))return true;
  if(fin==='مرفوض'&&stages.length&&!stages.some(st=>stageStatus(r,st.slot)==='مرفوض'))return true;
  if(fin==='مكتمل'&&stages.some(st=>stageStatus(r,st.slot)!=='معتمد'))return true;
  if(reqCat(r)==='عذر'&&fin==='مكتمل'&&r.effectAfter==='')return true;
  return false;
}
function isDirector(u){return !!u&&u.role==='a'&&u.level==='director';} // مدير الأكاديمية يطّلع على جميع الطلبات
function isSpecSup(u){return !!u&&u.role==='a'&&u.level!=='director';} // مشرف تخصص — لكل مشرف تخصصه
function isGenSup(u){return isDirector(u);} // لا يوجد مشرف عام مستقل — المدير هو من يشرف على الكل
// تخصصات المشرف قد تكون أكثر من واحد (مفصولة بفاصلة). هل تشمل تخصص الطلب؟
function specListOf(v){return String(v||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean);}
function specCovers(uSpec,rSpec){
  rSpec=String(rSpec||'').trim();
  const list=specListOf(uSpec);
  if(!list.length)return true;                 // مشرف بدون تخصص محدد → يرى الكل
  if(list.indexOf('جميع الدبلومات')>-1)return true;
  if(!rSpec)return true;
  return list.indexOf(rSpec)>-1;
}
// عرض تخصصات المشرف كوسوم
function specListHtml(v){
  const list=specListOf(v);
  if(list.indexOf('جميع الدبلومات')>-1)return '<span class="pill pg">جميع التخصصات</span>';
  if(!list.length)return '<span class="pill pb">غير محدد</span>';
  return list.map(x=>`<span class="pill pg" style="margin:1px">${esc(x)}</span>`).join(' ');
}
// هل هذا الطلب يخصّني أنا كمدرب؟
// الشرط الصحيح: عندي سجل لـ«هذا الطالب بالذات» في «هذه المادة بالذات» (ونفس الشعبة).
// المنطق القديم كان يقارن اسم المادة بقائمة كل موادي بدون ربطها بالطالب/الشعبة،
// ولو تعذّرت قراءة اسم المادة كان يُرجع true → فيظهر الطلب لمدربين لا يدرّسون المادة.
function reqNrmName(v){
  return String(v||'').replace(/[ً-ْـ]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
}
function trainerOwnsReqCourse(r){
  const u=user; if(!u||u.role!=='t')return false;
  const cn=reqNrmName(((r.details||'').match(/المادة:\s*([^|]+)/)||[])[1]||'');
  if(!cn)return false;                                   // ما قدرنا نحدد المادة → لا تُعرض لأي مدرب
  const sid=dg(r.sid), grp=dg(r.grp);
  const mine=(students||[]).filter(s=>dg(s.sid)===sid);  // سجلات هذا الطالب التي أدرّسها أنا فقط
  if(!mine.length)return false;                          // ليس من طلابي أصلاً
  return mine.some(s=>{
    if(reqNrmName(s.course)!==cn)return false;           // لازم نفس المادة بالاسم
    const sg=dg(s.grp);
    return !grp||!sg||sg===grp;                          // ونفس الشعبة إن توفّرت
  });
}
function reqTargetMatches(r,u){
  const tr=r.targetRole;
  if(tr==='dir'||tr==='gen')return isDirector(u);
  if(tr==='spec')return u.role==='a'&&u.level!=='director'&&specCovers(u.spec,r.reqSpec);
  if(tr==='t')return u.role==='t'&&_nk(r.targetName)===_nk(u.name);
  if(tr==='a')return u.role==='a'&&((r.targetId&&String(r.targetId)===String(u.id))||_nk(r.targetName)===_nk(u.name));
  return false;
}

function canActStage(r,u){
  u=u||user;const slot=reqActiveStage(r),st=reqStageOf(reqCat(r),slot);if(!slot||!st||!u)return false;
  if(REQ_FLOW.dirOverride!==false&&isDirector(u))return true;
  if(st.who==='trn')return u.role==='t'&&trainerOwnsReqCourse(r);
  if(st.who==='sup')return isSpecSup(u)&&specCovers(u.spec,r.reqSpec);
  if(st.who==='dir')return isDirector(u);
  if(st.who==='tgt')return reqTargetMatches(r,u);
  if(String(st.who||'').indexOf('a:')===0)return u.role==='a'&&String(st.who.slice(2))===String(u.id);
  return false;
}
function reqStatusPill(r){
  if(reqReadyToComplete(r))return '<span class="pill py">⚡ معتمد · جاهز للتخليص النهائي</span>';
  const st=reqFinal(r);
  if(['بانتظار التعديل','معاد'].includes(st))return `<span class="pill py">⚠️ ${esc(st)} (متاح للإجراء)</span>`;
  const cls=['مكتمل','معتمد'].includes(st)?'pg':['ملغي','ملغى','مرفوض'].includes(st)?'pr':st==='مغلق'?'':st==='قيد المعالجة'?'pb':'pb';
  return `<span class="pill ${cls}">${esc(st)}</span>`;
}
function reqTimeline(r){
  const c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[reqCat(r)];if(!c||!(c.stages||[]).length)return '';
  const fin=reqFinal(r),activeSlot=reqActiveStage(r);
  const isDone=['مكتمل','معتمد'].includes(fin);
  const isRej=fin==='مرفوض';
  const isClosed=['ملغي','ملغى','مغلق','مغلق بنهاية النصف'].includes(fin);
  const anyStageRej=(c.stages||[]).some(s=>stageStatus(r,s.slot)==='مرفوض');
  let markedAdminRej=false;
  return `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:9px 0">${c.stages.map((st,i)=>{
    let v=stageStatus(r,st.slot);
    const active=activeSlot===st.slot;
    if(v==='معلق'){
      if(isDone) v='معتمد';
      else if(isRej&&!anyStageRej&&!markedAdminRej){ v='مرفوض'; markedAdminRej=true; }
    }
    const cls=v==='معتمد'?'pg':v==='مرفوض'?'pr':active?'pb':'';
    const txt=v==='معلق'?(isRej||isClosed?'أُغلق المسار':active?'بانتظار الإجراء':'لم تصل بعد'):v;
    return `<span class="pill ${cls}">${i+1}. ${esc(reqWhoLabel(st.who,true))} · ${esc(txt)}</span>`;
  }).join('')}</div>`;
}
function staffList(){
  const me=user;
  const admins=(typeof adminsDB!=='undefined'&&adminsDB.length)?adminsDB:[];
  const trs=(typeof trainersDB!=='undefined'&&trainersDB.length)?trainersDB:[];
  const isMgr=a=>a.level&&String(a.level).includes('مدير');
  const arr=[];
  if(me.role==='s'){
    // مدربو الترم الحالي فقط — بالاسم وصفته
    [...new Set((courses||[]).filter(c=>isActive(c.status)).map(c=>c.trainer).filter(Boolean))].forEach(nm=>{
      const t=trs.find(x=>_nk(x.name)===_nk(nm));
      arr.push({name:nm,role:'t',id:t?t.id:'',sub:'مدرب'});
    });
    // مشرف تخصص الطالب — بالاسم
    admins.filter(a=>!isMgr(a)&&specCovers(a.spec,me.spec)).forEach(a=>arr.push({name:a.name,role:'a',id:a.id,sub:'مشرف التخصص'}));
    // مدير الأكاديمية — بالاسم
    admins.filter(isMgr).forEach(a=>arr.push({name:a.name,role:'a',id:a.id,sub:'مدير الأكاديمية'}));
    // احتياط لو لم تتوفّر أسماء الإداريين
    if(!admins.length){
      arr.push({name:'مشرف التخصص',role:'spec',id:'',sub:'مشرف التخصص'});
      arr.push({name:'مدير الأكاديمية',role:'dir',id:'',sub:'مدير الأكاديمية'});
    }
  }else{
    admins.forEach(a=>arr.push({name:a.name,role:'a',id:a.id,sub:isMgr(a)?'مدير الأكاديمية':'مشرف التخصص'}));
    trs.forEach(t=>arr.push({name:t.name,role:'t',id:t.id,sub:'مدرب'}));
  }
  return arr.filter(p=>!p.id||String(p.id)!==String(me.id));
}
function reqExcuseParse(r){
  const d=r.details||'';
  const rawH=parseFloat(((d.match(/ساعات:\s*([\d.]+)/)||[])[1]||'0'))||0;
  return {course:((d.match(/المادة:\s*([^|]+)/)||[])[1]||'').trim(),
    days:((d.match(/الأيام:\s*([^|]+)/)||[])[1]||'').trim(),
    hours:String(Math.round(rawH*10)/10),
    reason:((d.match(/السبب:\s*([^|]+)/)||[])[1]||'').trim(),
    excuseType:((d.match(/نوع العذر:\s*([^|]+)/)||[])[1]||'').trim(),
    file:((d.match(/الملف:\s*(\S+)/)||[])[1]||'').trim()};
}
/* 📎 مرفق العذر خاص: يُجلب من الخادم بعد فحص الصلاحية. والخادم القديم يبقى على الرابط */
function openReqFile(ev,a,rid){
  if(!window._reqFile)return true;
  ev.preventDefault();
  if(a.dataset.busy)return false;
  a.dataset.busy='1'; const old=a.innerHTML; a.textContent='⏳ جاري الفتح...';
  callServer(AUTH_URL,{action:'reqFile',token:SESSION.token,rid}).then(d=>{
    if(!d||!d.ok){ if(d&&d.error==='outside'){ window.open(a.href,'_blank','noopener'); return; } throw new Error((d&&d.msg)||'تعذّر فتح المرفق'); }
    const bin=atob(d.data), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    const img=/^image\/(png|jpe?g)$/.test(d.mime), pdf=d.mime==='application/pdf';
    const url=URL.createObjectURL(new Blob([u8],{type:img||pdf?d.mime:'application/octet-stream'}));
    document.getElementById('imgViewer')?.remove();
    const v=document.createElement('div'); v.className='img-viewer'; v.id='imgViewer'; v.setAttribute('role','dialog');
    v.innerHTML=`<div class="iv-title" data-notx>${esc(d.name)}</div>${img?`<img src="${url}" alt="${escAttr(d.name)}">`:'<div style="font-size:64px">📄</div>'}<div class="iv-bar">${pdf?`<a class="btn btn-b btn-sm" href="${url}" target="_blank">فتح</a>`:''}<a class="btn btn-out btn-sm" href="${url}" download="${escAttr(d.name)}">⬇️ تنزيل</a><button class="btn btn-out btn-sm">✕ إغلاق</button></div>`;
    v.onclick=e=>{ if(e.target===v||e.target.tagName==='BUTTON'){ v.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000); } };
    document.body.appendChild(v);
  }).catch(e=>showToast(/[ء-ي]/.test(e&&e.message||'')?e.message:'تعذّر فتح المرفق — جرّب مرة أخرى','e'))
    .finally(()=>{ a.innerHTML=old; delete a.dataset.busy; });
  return false;
}
window.openReqFile=openReqFile;
function resolveRequesterInfo(r){
  const onlyD=x=>String(x||'').replace(/[^0-9]/g,'');
  const sid=String((r&&r.sid)||'').trim(), sidD=onlyD(sid);
  let name=String((r&&r.sname)||'').trim();
  let grp=String((r&&r.grp)||'').trim();
  let spec=String((r&&r.reqSpec)||'').trim();
  if(sidD){
    const st=(students||[]).find(s=>onlyD(s.id||s.sid)===sidD);
    if(st){
      if(!name)name=st.name||st.sname||'';
      if(!grp)grp=st.grp||'';
      if(!spec)spec=st.spec||'';
    }
    const cr=(allCourses||[]).find(c=>onlyD(c.sid)===sidD);
    if(cr){
      if(!name)name=cr.sname||cr.name||'';
      if(!grp)grp=cr.grp||'';
    }
  }
  const roleLbl=r&&r.reqRole==='t'?'مدرب':r&&r.reqRole==='a'?'إداري':'متدرب';
  return {sid:sid||'—',sidD,name:name||'غير محدد',grp,spec,roleLbl};
}
function reqCard(r,opts){
  opts=opts||{};const cat=reqCat(r),meta=REQ_CATS[cat]||{label:r.type||cat,icon:'📄'},fin=reqFinal(r);
  const onlyD=x=>String(x||'').replace(/[^0-9]/g,'');
  const isOwner=onlyD(r.sid)?onlyD(r.sid)===onlyD(user.id):String(r.sid)===String(user.id);
  const manager=user.role==='a';
  const reqInfo=resolveRequesterInfo(r);
  const cls=reqReadyToComplete(r)?'cc-y':['مكتمل','معتمد'].includes(fin)?'cc-g':['ملغي','ملغى','مرفوض'].includes(fin)?'cc-r':fin==='قيد المعالجة'?'cc-b':'cc-b';
  let body='';
  if(cat==='عذر'){
    const ex=reqExcuseParse(r);
    const coursePool=(user.role==='a'?allCourses:user.role==='t'?students:courses)||[];
    const ccMatch=coursePool.find(c=>onlyD(c.sid)===onlyD(r.sid)&&sameCourse(c.course,ex.course||'')&&(!r.grp||grpKey(c.grp)===grpKey(r.grp)));
    let absCheckHtml='';
    if(fin==='مكتمل'||fin==='معتمد'){
      if(r.effectBefore!==''&&r.effectAfter!=='') absCheckHtml=`<div class="alert ag" style="margin-top:8px">✓ تم خصم الغياب بعد موافقة الإدارة: من <b>${esc(r.effectBefore)}%</b> إلى <b>${esc(r.effectAfter)}%</b></div>`;
    }else if(!['مرفوض','ملغي','ملغى'].includes(fin)&&ccMatch){
      const pv=excusePreviewDays(r,ccMatch);
      const curPct=absPctFromBase(ccMatch.sid,ccMatch.code,ccMatch.course,ccMatch.grp,ccMatch.half,isActive(ccMatch.status));
      const nextPct=excusePreviewPct(r,ccMatch);
      absCheckHtml=pv.hit>0
        ?`<div class="alert ab" style="margin-top:8px">✓ لديه غياب مسجّل (<b>${pv.hit}</b> يوم / ${pv.days} يوم محسوب) · النسبة الحالية <b>${curPct}%</b>${nextPct!==null?` ← بعد موافقة الإدارة: <b>${nextPct}%</b>`:''}</div>`
        :`<div class="alert aw" style="margin-top:8px">⚠️ لا يوجد غياب مسجّل (غائب/متأخر) في التواريخ المحددة بقاعدة الغياب (النسبة الحالية: <b>${curPct}%</b>)</div>`;
    }
    body=`<div class="req-detail-grid"><div><span>المادة</span><b>${esc(ex.course||'—')}</b></div><div><span>أيام الغياب</span><b>${esc(ex.days||'—')}</b></div><div><span>الساعات</span><b>${esc(ex.hours||'0')} ساعة</b></div><div><span>نوع العذر</span><b>${esc(ex.excuseType||'—')}</b></div></div>
      ${ex.reason&&ex.reason!=='—'?`<div class="req-notes">السبب: ${esc(ex.reason)}</div>`:''}${ex.file?`<a class="btn btn-out btn-sm" href="${escUrl(ex.file)}" target="_blank" rel="noopener" onclick="return openReqFile(event,this,'${jsq(r.rid)}')">📎 فتح المستند</a>`:''}
      ${absCheckHtml}
      <div class="cc-meta" style="margin-top:8px">تنخصم نسبة الغياب تلقائياً فور اكتمال الموافقة على العذر.</div>`;
  }else body=r.details?`<div class="req-notes">${esc(r.details)}</div>`:'';
  const targetLine=(cat==='عام'&&r.targetName)?`<div class="cc-meta" style="color:var(--acc-b)">✉️ موجَّه إلى: <b>${esc(r.targetName)}</b></div>`:'';
  const requesterStrip=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 12px;margin:9px 0 6px;background:var(--card2,rgba(255,255,255,.04));border:1px solid var(--border);border-radius:10px">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px">
      <span style="font-weight:800;color:var(--text)">👤 رافع الطلب: ${esc(reqInfo.name)}</span>
      <span class="pill pb" style="font-size:11px">الرقم الأكاديمي: ${esc(reqInfo.sid)}</span>
      ${reqInfo.grp?`<span class="pill pg" style="font-size:11px">الشعبة ${esc(reqInfo.grp)}</span>`:''}
      ${reqInfo.spec?`<span style="font-size:11.5px;color:var(--muted)">· ${esc(reqInfo.spec)}</span>`:''}
    </div>
    ${(user.role==='a'||user.role==='t')&&reqInfo.sidD?`<button type="button" class="btn btn-out btn-sm" style="padding:4px 10px;font-size:11.5px" onclick="showStudentDetail('${jsq(reqInfo.sid)}')">📊 سجل المتدرب</button>`:''}
  </div>`;
  let actions='';
  if((manager||user.role==='t')&&reqReadyToComplete(r)){
    actions+=`<button class="btn btn-g btn-sm" onclick="fixStuckRequestsUI('${jsq(r.rid)}')">⚡ اعتماد وتخليص الطلب فوراً</button>`;
  }
  if(manager)actions+=`<button class="btn btn-b btn-sm" onclick="openRequestOperations('${jsq(r.rid)}')">🛠️ متابعة الطلب</button>`;
  const reviewStage=reqStageOf(cat,reqActiveStage(r));
  if(canActStage(r,user)&&reviewStage){
    if(reviewStage.approve!==false)actions+=`<button class="btn btn-g btn-sm" onclick="openRequestReview('${jsq(r.rid)}','approve')">✓ قبول الطلب</button>`;
    if(reviewStage.reject!==false)actions+=`<button class="btn btn-r btn-sm" onclick="openRequestReview('${jsq(r.rid)}','reject')">✕ رفض الطلب</button>`;
  }
  if(isOwner){
    if(['جديد','بانتظار التعديل','معاد'].includes(fin))actions+=`<button class="btn btn-out btn-sm" onclick="resubmitRequest('${jsq(r.rid)}')">✏️ تعديل وإعادة إرسال</button>`;
    if(!reqIsTerminalStatus(fin))actions+=`<button class="btn btn-out btn-sm" onclick="cancelMyRequest('${jsq(r.rid)}')">إلغاء الطلب</button>`;
    if(cat==='تعريف'&&fin==='مكتمل')actions+=`<button class="btn btn-b btn-sm" onclick="printMyIntro()">🖨️ طباعة التعريف</button>`;
  }
  return `<article class="ccard ${cls}" style="margin-bottom:12px"><div class="cc-top"><div><div class="cc-name">${meta.icon} ${esc(meta.label)} — <span style="color:var(--acc-b)">${esc(reqInfo.name)}</span></div>
    <div class="cc-meta">رقم الطلب <b style="color:var(--acc-b)">${esc(String(r.rid||'—'))}</b> · الرقم <b style="color:var(--text)">${esc(reqInfo.sid)}</b>${reqInfo.grp?' · الشعبة '+esc(reqInfo.grp):''}${r.date?' · '+esc(fmtDateAr(r.date)):''}</div></div>${reqStatusPill(r)}</div>
    ${requesterStrip}${targetLine}<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${r.priority&&r.priority!=='عادية'?`<span class="pill ${r.priority==='عاجلة'?'pr':'py'}">الأولوية: ${esc(r.priority)}</span>`:''}${r.term?`<span class="pill pb">${esc(termShort(r.term))}</span>`:''}</div>
    ${reqTimeline(r)}${reqReadyToComplete(r)?'<div class="rq-ready-note"><b>⚡ اعتُمدت المرحلة النهائية لهذا الطلب.</b><br>اضغط «⚡ اعتماد وتخليص الطلب فوراً» أو «✓ قبول الطلب» لإغلاقه كـ «مكتمل» وخصم الغياب تلقائياً.</div>':''}${body}${r.notes?`<div class="req-notes">📌 ${esc(r.notes)}</div>`:''}${actions?`<div class="btn-row" style="margin-top:10px;flex-wrap:wrap;gap:8px">${actions}</div>`:''}</article>`;
}
function reqTypeForCat(cat){return {'عذر':'عذر غياب','ساعات':'إعادة ساعات','تعريف':'ورقة تعريف','إداري':'طلب إداري','عام':'طلب عام'}[cat]||((REQ_FLOW.cats[cat]||{}).label||cat);}
function requestFormHtml(){
  const r=user.role,formTerm=requestTermForForm();
  if(termIsLocked(formTerm))return `<div class="ccard cc-y"><div class="cc-name">🔒 الطلبات مغلقة لهذا النصف</div><div class="alert aw">انتهى النصف المجزأ، ولا يمكن تقديم طلبات جديدة عليه.</div></div>`;
  const flow=cleanRequestFlow(REQ_FLOW&&REQ_FLOW.cats?REQ_FLOW:reqFlowDefaults());
  const opts=Object.keys(flow.cats).filter(cat=>(r==='s'||!['عذر','تعريف'].includes(cat))&&flow.cats[cat].on!==false).map(cat=>{
    const type=reqTypeForCat(cat),label=(flow.cats[cat].label||type)+(cat==='عام'?' (أوجّهه لشخص)':'');return `<option value="${escAttr(type)}" data-cat="${escAttr(cat)}">${esc(label)}</option>`;
  }).join('');
  const staff=staffList().filter(p=>!p.id||String(p.id)!==String(user.id));
  const activeCourses=(courses||[]).filter(c=>isActive(c.status));
  const exCourses=(r==='s')?[...new Set(activeCourses.map(c=>c.course))]:[];
  const courseOpts=exCourses.map(cn=>{const c=activeCourses.find(x=>x.course===cn);return `<option value="${escAttr(cn)}" data-code="${escAttr(c?c.code:'')}">${esc(cn)}</option>`;}).join('');
  return `<div class="ccard cc-b request-composer" style="margin-bottom:20px"><div class="cc-name">➕ تقديم طلب جديد</div>
    <div class="cc-meta" style="margin-bottom:14px">يصل مباشرةً للجهة المختصة، وتتابع حالته من هذه الصفحة.</div>
    <div class="mform-group"><label>نوع الطلب</label><select id="rq-type" class="lp-in" onchange="toggleExcuseFields()">${opts}</select></div>
    ${r==='s'?`<div id="excuse-fields"><div class="mform-group"><label>المادة والشعبة</label><select id="rq-course" class="lp-in" onchange="renderExcuseDates()"><option value="">— اختر المادة —</option>${courseOpts}</select></div>
      <div class="mform-group"><label>نوع العذر *</label><select id="rq-excuse-type" class="lp-in"><option>مرضي</option><option>رسمي</option><option>طارئ</option><option>أخرى</option></select></div>
      <div class="mform-group"><label>أيام الغياب *</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="date" id="rq-date" class="lp-in" max="${todayISO()}"><button type="button" class="btn btn-b" onclick="addExcuseDate()">➕ أضف اليوم</button></div><div id="rq-dates-list"></div><div id="rq-dates-total" class="cc-meta"></div></div>
      <div class="mform-group"><label>المستند الداعم (PDF) *</label><input type="file" id="rq-file" accept="application/pdf,.pdf"></div></div>`:'<div id="excuse-fields" style="display:none"></div>'}
    <div id="makeup-fields" style="display:none"><div class="mform-group"><label>المادة *</label>${r==='s'?`<select id="rq-makeup-course" class="lp-in"><option value="">— اختر المادة —</option>${courseOpts}</select>`:'<input id="rq-makeup-course" class="lp-in">'} </div><div class="mform-group"><label>عدد الساعات *</label><input type="number" id="rq-makeup-hours" class="lp-in" min="1"></div><div class="mform-group"><label>الجدول المقترح *</label><input id="rq-makeup-schedule" class="lp-in"></div></div>
    <div id="target-fields" style="display:none" class="mform-group"><label>توجيه الطلب إلى *</label><select id="rq-target" class="lp-in"><option value="">— اختر الشخص —</option>${staff.map(p=>`<option value="${escAttr(p.name)}" data-role="${escAttr(p.role)}" data-id="${escAttr(p.id||'')}">${esc(p.name)}${(p.roleLbl||p.sub)?' — '+esc(p.roleLbl||p.sub):''}</option>`).join('')}</select></div>
    <div id="priority-fields" class="mform-group"><label>الأولوية</label><select id="rq-priority-general" class="lp-in"><option>عادية</option><option>مهمة</option><option>عاجلة</option></select></div>
    <div class="mform-group"><label>تفاصيل الطلب *</label><textarea id="rq-details" class="lp-in" rows="4" placeholder="اكتب التفاصيل بوضوح"></textarea></div>
    <div id="general-attachment" class="mform-group"><label>مرفق اختياري (PDF أو صورة، حتى 5 ميجا)</label><input type="file" id="rq-general-file" accept="application/pdf,image/jpeg,image/png"></div>
    <button class="btn btn-b" id="rq-submit" onclick="submitRequest()">📨 إرسال الطلب</button>
  </div>`;
}
let REQ_BUSY=false;
async function submitRequest(){
  if(REQ_BUSY)return;const typeSel=document.getElementById('rq-type'),type=(typeSel||{}).value;if(!type)return;
  const selectedType=typeSel&&typeSel.options[typeSel.selectedIndex];
  const cat=(selectedType&&selectedType.dataset.cat)||(type==='عذر غياب'?'عذر':type==='ورقة تعريف'?'تعريف':type==='طلب عام'?'عام':type==='إعادة ساعات'?'ساعات':'إداري');
  let details=String((document.getElementById('rq-details')||{}).value||'').trim(),exCode='',exHours='',exDates='',fileData='',fileName='',fileMime='',excuseType='',effectBefore='';
  let makeupCourse='',makeupHours='',makeupSchedule='',targetName='',targetRole='',targetId='';
  const priority=(document.getElementById('rq-priority-general')||{}).value||'عادية';
  if(cat==='عذر'){
    const sel=document.getElementById('rq-course'),exCourse=sel?sel.value:'';exCode=sel&&sel.options[sel.selectedIndex]?sel.options[sel.selectedIndex].dataset.code||'':'';
    excuseType=(document.getElementById('rq-excuse-type')||{}).value||'';
    if(!exCourse||!excuseType||!excuseDates.length){showToast('أكمل المادة ونوع العذر وأيام الغياب','w');return;}
    const calc=excuseHoursFromDates(exCourse,user.grp,excuseDates);if(calc.totalHrs<=0){showToast('لا توجد حصص للمادة في الأيام المختارة','w');return;}
    exHours=calc.totalHrs;exDates=excuseDates.join(', ');
    const f=(document.getElementById('rq-file')||{}).files?.[0];if(!f){showToast('أرفق المستند الداعم بصيغة PDF','w');return;}
    if(f.type!=='application/pdf'&&!f.name.toLowerCase().endsWith('.pdf')){showToast('مستند العذر لازم يكون PDF','w');return;}
    if(f.size>5*1024*1024){showToast('حجم الملف كبير (الحد 5 ميجا)','w');return;}
    fileName=f.name;fileMime=f.type;fileData=await new Promise(res=>{const rd=new FileReader();rd.onload=()=>res(String(rd.result).split(',')[1]||'');rd.onerror=()=>res('');rd.readAsDataURL(f);});
    details=`[عذر غياب] المادة: ${exCourse} | الأيام: ${calc.breakdown.map(b=>b.day+' ('+b.date+')').join(' · ')} | ساعات: ${exHours} | السبب: ${details||'—'}`;
    const ec=(courses||[]).find(c=>sameCourse(c.course,exCourse)&&grpKey(c.grp)===grpKey(user.grp)&&isActive(c.status));if(ec)effectBefore=Math.round((Number(ec.abs)||0)*10)/10;
  }
  if(type==='إعادة ساعات'){
    makeupCourse=(document.getElementById('rq-makeup-course')||{}).value||'';makeupHours=Number((document.getElementById('rq-makeup-hours')||{}).value||0);makeupSchedule=String((document.getElementById('rq-makeup-schedule')||{}).value||'').trim();
    if(!makeupCourse||!(makeupHours>0)||!makeupSchedule){showToast('أكمل بيانات إعادة الساعات','w');return;}
    details=`[إعادة ساعات] ${details||'طلب إعادة ساعات'} | المادة: ${makeupCourse} | الساعات: ${makeupHours} | الجدول المقترح: ${makeupSchedule}`;
  }
  if(cat==='عام'){
    const ts=document.getElementById('rq-target');if(!ts||!ts.value){showToast('اختر الشخص الموجه إليه الطلب','w');return;}
    const op=ts.options[ts.selectedIndex];targetName=op.value;targetRole=op.dataset.role||'';targetId=op.dataset.id||'';
  }
  const rec={rid:'REQ'+Date.now(),sid:user.id,sname:user.name,grp:user.grp||'',type,details,date:todayISO(),cat,reqRole:user.role,reqSpec:user.spec||'',targetName,targetRole,targetId,
    supStatus:'—',genStatus:'—',dirStatus:'—',trnStatus:'—',tgtStatus:'—',finalStatus:'جديد',notes:'',exCode,exHours,exDates,fileData,fileName,fileMime,excuseType,effectBefore,effectAfter:'',priority,makeupCourse,makeupHours,makeupSchedule,term:requestTermForForm()};
  if(!details){showToast('اكتب تفاصيل الطلب','w');return;}
  if(cat!=='عذر'){
    const f=(document.getElementById('rq-general-file')||{}).files?.[0];
    if(f){if(f.size>5*1024*1024){showToast('حجم المرفق كبير (الحد 5 ميجا)','w');return;}if(!['application/pdf','image/jpeg','image/png'].includes(f.type)){showToast('المرفق يجب أن يكون PDF أو صورة','w');return;}fileName=f.name;fileMime=f.type;fileData=await new Promise(res=>{const rd=new FileReader();rd.onload=()=>res(String(rd.result).split(',')[1]||'');rd.onerror=()=>res('');rd.readAsDataURL(f);});}
  }
  const flow=REQ_FLOW&&REQ_FLOW.cats?REQ_FLOW:reqFlowDefaults();if(flow.cats[cat]&&flow.cats[cat].on===false){showToast('هذا النوع موقوف حالياً من الإدارة','w');return;}
  REQ_BUSY=true;const btn=document.getElementById('rq-submit');if(btn){btn.disabled=true;btn.textContent='⏳ جاري الإرسال...';}showToast('جاري الإرسال...','i');
  try{
    const rr=await callWrite('addRequest',{records:[rec]});
    if(!rr||rr.status!=='ok'){showToast('تعذّر الإرسال: '+attErrMsg(rr&&rr.msg,rr&&rr.hint),'e');return;}
    showToast(rr.duplicate?'✅ الطلب مسجل مسبقاً':'✅ تم الإرسال بنجاح','s');delete rec.fileData;await loadRequests().catch(()=>{});if(!requests.some(x=>String(x.rid)===String(rec.rid)))requests.unshift(rec);excuseDates=[];reloadRequestsPage();
  }catch(e){showToast('تعذّر الإرسال — تحقق من الاتصال','e');}
  finally{REQ_BUSY=false;if(btn){btn.disabled=false;btn.textContent='📨 إرسال';}}
}
function resubmitRequest(rid){
  const onlyD=x=>String(x||'').replace(/[^0-9]/g,'');
  const r=requests.find(x=>String(x.rid)===String(rid));if(!r||(onlyD(r.sid)!==onlyD(user.id)&&String(r.sid)!==String(user.id))||!['جديد','بانتظار التعديل','معاد'].includes(reqFinal(r)))return;
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='reqEditModal';ov.innerHTML=`<div class="modal-box" style="max-width:560px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:18px;padding:20px"><div class="mh"><div class="mt">✏️ تعديل وإعادة إرسال الطلب</div><button class="mc" onclick="this.closest('.modal-overlay').remove()">✕</button></div><textarea id="reqEditDetails" class="lp-in" rows="6">${esc(r.details||'')}</textarea><div class="mft"><button class="btn btn-out" onclick="this.closest('.modal-overlay').remove()">إلغاء</button><button class="btn btn-b" onclick="saveRequestDetails('${jsq(rid)}')">حفظ وإعادة إرسال</button></div></div>`;document.body.appendChild(ov);
}
async function saveRequestDetails(rid){const details=String(document.getElementById('reqEditDetails').value||'').trim();if(!details){showToast('التفاصيل مطلوبة','w');return;}await updateRequestOperational({rid,details,finalStatus:'جديد'},'reqEditModal');}
async function cancelMyRequest(rid){if(!confirm('إلغاء هذا الطلب؟'))return;await updateRequestOperational({rid,finalStatus:'ملغي'});}
function openRequestDetails(rid){
  if(user.role!=='a')return;const r=requests.find(x=>String(x.rid)===String(rid));if(!r||isLegacyRequest(r))return;
  document.getElementById('requestDetailsModal')?.remove();const ov=document.createElement('div');ov.className='modal-overlay';ov.id='requestDetailsModal';
  ov.innerHTML=`<div class="modal-box" style="max-width:780px;width:100%;max-height:92vh;overflow:auto;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:16px;padding:20px"><div class="mh"><div><div class="cc-meta">رقم الطلب <b class="rq-id">${esc(r.rid||'—')}</b></div><div class="mt">تفاصيل الطلب والإجراءات</div></div><button class="mc" onclick="this.closest('.modal-overlay').remove()" aria-label="إغلاق">✕</button></div>${reqCard(r,{showRequester:true})}</div>`;
  document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
}
function openRequestCompletion(rid){
  if(user.role!=='a')return;const r=requests.find(x=>String(x.rid)===String(rid));if(!r||!reqReadyToComplete(r))return;
  const info=resolveRequesterInfo(r);
  document.getElementById('requestCompletionModal')?.remove();const ov=document.createElement('div');ov.className='modal-overlay';ov.id='requestCompletionModal';
  ov.innerHTML=`<div class="modal-box" style="max-width:580px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:16px;padding:20px"><div class="mh"><div><div class="cc-meta">رقم الطلب <b class="rq-id">${esc(r.rid)}</b></div><div class="mt">✓ اعتماد وإكمال الطلب</div></div><button class="mc" onclick="this.closest('.modal-overlay').remove()" aria-label="إغلاق">✕</button></div>
    <div class="alert ab">اكتملت مراحل الموافقة لهذا الطلب. عند التأكيد تصبح حالته النهائية «مكتمل» وتُخصم ساعات/أيام الغياب تلقائياً إن كان عذراً.</div>
    <div class="req-notes"><b>${esc(r.type||'')}</b> · 👤 <b>${esc(info.name)}</b> (${esc(info.sid)}${info.grp?' · شعبة '+esc(info.grp):''})<br>${esc(r.details||'')}</div>
    ${reqCat(r)==='عذر'?'<div class="alert aw">تنبيه: إكمال عذر الغياب ينفذ معالجة العذر المسجلة في النظام وخصم النسبة فوراً.</div>':''}
    <div class="mform-group"><label>ملاحظة الاعتماد النهائي (اختياري)</label><textarea id="completionNotes" class="lp-in" rows="3" placeholder="ملاحظة تظهر في سجل متابعة الطلب"></textarea></div>
    <div class="mft"><button class="btn btn-out" onclick="this.closest('.modal-overlay').remove()">إلغاء</button><button class="btn btn-g" onclick="confirmRequestCompletion('${jsq(rid)}')">تأكيد الاعتماد والإكمال</button></div></div>`;
  document.body.appendChild(ov);
}
async function confirmRequestCompletion(rid){
  const r=requests.find(x=>String(x.rid)===String(rid));if(user.role!=='a'||!r||!reqReadyToComplete(r)){showToast('تغيّرت حالة الطلب؛ حدّث القائمة وحاول مجدداً','w');return;}
  const notes=String(document.getElementById('completionNotes')?.value||'').trim();
  await updateRequestOperational({rid,finalStatus:'مكتمل',notes},'requestCompletionModal');
}
window.openRequestDetails=openRequestDetails;window.openRequestCompletion=openRequestCompletion;window.confirmRequestCompletion=confirmRequestCompletion;
async function updateRequestOperational(rec,modalId){
  showToast(rec.decision?'⏳ جاري تسجيل الإجراء...':'⏳ جاري حفظ المتابعة...','i');
  const res=await callWrite('updateRequest',{records:[rec]}).catch(()=>null);
  if(!res||res.status!=='ok'||res.updated===0){showToast('تعذّر الحفظ: '+attErrMsg(res&&res.msg,res&&res.hint||'لم يتحدّث الطلب — تأكد من نشر Code.gs وتحديث الصفحة'),'e');return false;}
  if(modalId)document.getElementById(modalId)?.remove();document.getElementById('requestDetailsModal')?.remove();
  await loadRequests(true).catch(()=>{});
  if(res.excuse){
    await loadAbsenceBase().catch(()=>{});
    recomputeAbsPct();
    const ex=res.excuse;
    showToast(`✅ تم اعتماد العذر وخصم الغياب (${ex.excused||0} يوم: ${ex.before||'—'}% ← ${ex.after||ex.pct||0}%)`,'s');
  }else{
    showToast(res.finalStatus==='مكتمل'?'✅ اكتملت الموافقات — تم إغلاق الطلب تلقائياً كـ «مكتمل»':rec.decision==='approve'?'✅ تم اعتماد مرحلتك — تحوّل الطلب تلقائياً للمرحلة التالية':rec.decision==='reject'?'✅ تم رفض الطلب':'✅ تم حفظ المتابعة','s');
  }
  reloadRequestsPage();return true;
}
function openRequestReview(rid,decision){
  const r=requests.find(x=>String(x.rid)===String(rid));if(!r||!canActStage(r,user))return;
  const st=reqStageOf(reqCat(r),reqActiveStage(r));if(!st||(decision==='approve'?st.approve===false:st.reject===false))return;
  const info=resolveRequesterInfo(r);
  document.getElementById('requestReviewModal')?.remove();
  const approve=decision==='approve',ov=document.createElement('div');ov.className='modal-overlay';ov.id='requestReviewModal';ov.style.zIndex='100001';
  const dirFastTrack=(approve&&isDirector(user))?`<label style="display:flex;align-items:center;gap:8px;margin:10px 0;font-size:12.5px;font-weight:700;cursor:pointer"><input type="checkbox" id="reviewFinalizeAll" checked> اعتماد نهائي وإكمال الطلب فوراً (تجاوز أي مرحلة معلقة)</label>`:'';
  ov.innerHTML=`<div class="modal-box" style="max-width:560px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:16px;padding:20px"><div class="mh"><div><div class="cc-meta">${esc(r.rid)} · ${esc(reqWhoLabel(st.who))}</div><div class="mt">${approve?'✓ قبول الطلب':'✕ رفض الطلب'}</div></div><button class="mc" onclick="this.closest('.modal-overlay').remove()">✕</button></div>
    <div class="req-notes"><b>${esc(r.type||'')}</b> · 👤 <b>${esc(info.name)}</b> (الرقم: ${esc(info.sid)}${info.grp?' · الشعبة '+esc(info.grp):''})<br>${esc(r.details||'')}</div>
    ${dirFastTrack}
    <div class="mform-group"><label>${approve?'ملاحظة القبول (اختياري)':'سبب الرفض *'}</label><textarea id="reviewNotes" class="lp-in" rows="4" placeholder="${approve?'أضف ملاحظة تظهر في سجل الطلب':'وضّح سبب الرفض لصاحب الطلب'}"></textarea></div>
    <div class="mft"><button class="btn btn-out" onclick="this.closest('.modal-overlay').remove()">إلغاء</button><button id="reviewSubmitBtn" class="btn ${approve?'btn-g':'btn-r'}" onclick="submitRequestReview('${jsq(rid)}','${decision}')">${approve?'تأكيد القبول':'تأكيد الرفض'}</button></div></div>`;
  document.body.appendChild(ov);
}
async function submitRequestReview(rid,decision){
  const notes=String(document.getElementById('reviewNotes')?.value||'').trim();
  if(decision==='reject'&&!notes){showToast('اكتب سبب الرفض','w');return;}
  const btn=document.getElementById('reviewSubmitBtn');
  if(btn){ if(btn.disabled)return; btn.disabled=true; btn.textContent='⏳ جاري التنفيذ...'; }
  const finalizeAll=!!(document.getElementById('reviewFinalizeAll')&&document.getElementById('reviewFinalizeAll').checked);
  const ok=await updateRequestOperational({rid,decision,notes,finalizeAll},'requestReviewModal');
  if(!ok&&btn){ btn.disabled=false; btn.textContent=decision==='approve'?'تأكيد القبول':'تأكيد الرفض'; }
}
window.openRequestReview=openRequestReview;window.submitRequestReview=submitRequestReview;
function openRequestOperations(rid){
  if(user.role!=='a')return;const r=requests.find(x=>String(x.rid)===String(rid));if(!r)return;
  const statuses=['جديد','قيد المعالجة','مكتمل','مغلق','مرفوض'],ov=document.createElement('div');ov.className='modal-overlay';ov.id='requestOpsModal';
  ov.innerHTML=`<div class="modal-box" style="max-width:620px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:18px;padding:20px"><div class="mh"><div class="mt">🛠️ متابعة ${esc(r.type||'')}</div><button class="mc" onclick="this.closest('.modal-overlay').remove()">✕</button></div><div class="req-notes">${esc(r.details||'')}</div>
    <div class="mform-group"><label>الحالة التشغيلية</label><select id="opStatus" class="lp-in">${statuses.map(x=>`<option ${x===reqFinal(r)?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="mform-group"><label>ملاحظات المتابعة</label><textarea id="opNotes" class="lp-in" rows="4">${esc(r.notes||'')}</textarea></div>
    ${r.cat==='عذر'?'<div class="alert ab">عند اختيار «مكتمل» تنفذ الإدارة معالجة العذر المسجلة في النظام. الإرسال وحده لم يغيّر الغياب.</div>':''}
    <div class="mft"><button class="btn btn-out" onclick="this.closest('.modal-overlay').remove()">إلغاء</button><button class="btn btn-b" onclick="saveRequestOperations('${jsq(rid)}')">حفظ المتابعة</button></div></div>`;document.body.appendChild(ov);
}
async function saveRequestOperations(rid){await updateRequestOperational({rid,finalStatus:document.getElementById('opStatus').value,notes:document.getElementById('opNotes').value.trim()},'requestOpsModal');}
function reloadRequestsPage(){
  if(user.role==='a')showAPage('requests',document.getElementById('sn-requests'));
  else if(user.role==='t')showTPage('requests',document.getElementById('sn-requests'));
  else showSPage('services',document.getElementById('sn-services'));
}
const ADMIN_REQ_VIEW={query:'',status:'all',cat:'all',term:'all',sort:'newest',page:1,perPage:10};
function adminReqAll(){return requests.filter(r=>!isLegacyRequest(r));}
function adminReqNorm(v){return String(v==null?'':v).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).trim().toLowerCase();}
function adminReqLabel(r){const cat=reqCat(r),c=REQ_FLOW&&REQ_FLOW.cats&&REQ_FLOW.cats[cat];return String((c&&c.label)||(REQ_CATS[cat]&&REQ_CATS[cat].label)||r.type||cat||'طلب');}
function adminReqMatchesStatus(r,st){
  const fin=reqFinal(r),ready=reqReadyToComplete(r),stuck=isStuckRequest(r);
  if(st==='all')return true;if(st==='action')return ready||stuck||canActStage(r,user);if(st==='ready')return ready||stuck;
  if(st==='open')return !ready&&['جديد','قيد المعالجة','بانتظار التعديل','معاد','قيد التصعيد'].includes(fin);
  if(st==='completed')return ['مكتمل','معتمد'].includes(fin);if(st==='rejected')return fin==='مرفوض';
  if(st==='closed')return reqIsTerminalStatus(fin)&&!['مكتمل','معتمد','مرفوض'].includes(fin);
  return fin===st;
}
function adminReqFiltered(){
  const q=adminReqNorm(ADMIN_REQ_VIEW.query),out=adminReqAll().filter(r=>{
    if(ADMIN_REQ_VIEW.cat!=='all'&&reqCat(r)!==ADMIN_REQ_VIEW.cat)return false;
    if(ADMIN_REQ_VIEW.term!=='all'&&String(r.term||'')!==ADMIN_REQ_VIEW.term)return false;
    if(!adminReqMatchesStatus(r,ADMIN_REQ_VIEW.status))return false;
    if(!q)return true;
    const info=resolveRequesterInfo(r);
    const hay=adminReqNorm([r.rid,r.sid,info.name,info.grp,r.type,adminReqLabel(r),r.details,r.targetName,r.finalStatus].join(' '));
    return hay.includes(q);
  });
  const rank=r=>r.priority==='عاجلة'?0:r.priority&&r.priority!=='عادية'?1:2;
  out.sort((a,b)=>ADMIN_REQ_VIEW.sort==='oldest'?String(a.createdAt||a.date).localeCompare(String(b.createdAt||b.date)):ADMIN_REQ_VIEW.sort==='priority'?(rank(a)-rank(b)||String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date))):String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date)));
  return out;
}
function adminReqBadge(r){
  const fin=reqFinal(r);if(reqReadyToComplete(r))return '<span class="rq-badge py">⚡ جاهز للتخليص</span>';
  const cls=['مكتمل','معتمد'].includes(fin)?'pg':fin==='مرفوض'?'pr':['جديد','قيد المعالجة','بانتظار التعديل','معاد'].includes(fin)?'pb':'pm';return `<span class="rq-badge ${cls}">${esc(fin)}</span>`;
}
function adminReqWorkflow(r){
  const chain=reqChain(r),approved=chain.filter(slot=>stageStatus(r,slot)==='معتمد').length,active=reqActiveStage(r),ready=reqReadyToComplete(r);
  const label=reqIsTerminalStatus(reqFinal(r))?'انتهى مسار الطلب':ready?`اعتُمدت المراحل (${approved}/${chain.length})`:active?`الحالية: ${reqWhoLabel((reqStageOf(reqCat(r),active)||{}).who,true)}`:'بانتظار بدء المسار';
  const bars=chain.length?chain.map(slot=>`<i class="${stageStatus(r,slot)==='معتمد'?'done':active===slot?'active':''}"></i>`).join(''):'<i></i>';
  return `<div class="rq-stage" title="${escAttr(label)}">${esc(label)}</div><div class="rq-progress" aria-label="تقدم مسار الطلب">${bars}</div>`;
}
function adminReqRow(r){
  const ready=reqReadyToComplete(r),st=reqStageOf(reqCat(r),reqActiveStage(r)),info=resolveRequesterInfo(r);let primary='';
  if(ready)primary=`<button class="btn btn-g btn-sm" onclick="fixStuckRequestsUI('${jsq(r.rid)}')">⚡ تخليص وإكمال</button>`;
  else if(canActStage(r,user)&&st&&st.approve!==false)primary=`<button class="btn btn-g btn-sm" onclick="openRequestReview('${jsq(r.rid)}','approve')">✓ قبول</button>`;
  return `<div class="rq-row ${ready?'is-ready':''}" data-rid="${escAttr(r.rid)}"><div class="rq-cell rq-primary"><span class="rq-title">${esc(adminReqLabel(r))}</span><span class="rq-sub">👤 <b>${esc(info.name)}</b> · الرقم ${esc(info.sid)}${info.grp?' · شعبة '+esc(info.grp):''}${r.priority&&r.priority!=='عادية'?' · أولوية '+esc(r.priority):''}</span></div>
    <div class="rq-cell rq-number"><span class="rq-cell-label">رقم الطلب والتاريخ</span><span class="rq-id">${esc(r.rid||'—')}</span><span class="rq-date">${esc(fmtDateAr(r.createdAt||r.date)||'—')}</span></div>
    <div class="rq-cell rq-workflow"><span class="rq-cell-label">المرحلة الحالية</span>${adminReqWorkflow(r)}</div>
    <div class="rq-cell rq-status-cell"><span class="rq-cell-label">الحالة</span>${adminReqBadge(r)}</div>
    <div class="rq-actions"><button class="btn btn-out btn-sm" onclick="openRequestDetails('${jsq(r.rid)}')">عرض التفاصيل</button>${primary}</div></div>`;
}
function adminReqListHTML(rows){return rows.length?`<div class="rq-list-shell"><div class="rq-list-head"><div>الطلب ومقدّمه</div><div>رقم الطلب والتاريخ</div><div>المرحلة الحالية</div><div>الحالة النهائية</div><div>الإجراءات</div></div>${rows.map(adminReqRow).join('')}</div>`:'<div class="rq-list-shell"><div class="rq-empty"><div class="empty-icon">🔎</div><b>لا توجد طلبات مطابقة</b><div style="margin-top:6px;font-size:12px">غيّر كلمات البحث أو الفلاتر، أو اختر «مسح الفلاتر».</div></div></div>';}
function adminReqPagerHTML(total,totalPages){
  if(!total)return '';const page=ADMIN_REQ_VIEW.page,pages=[];let start=Math.max(1,Math.min(page-2,totalPages-4)),end=Math.min(totalPages,start+4);start=Math.max(1,end-4);
  if(start>1)pages.push(`<button class="rq-page" onclick="adminReqPage(1)" aria-label="الصفحة الأولى">1</button>${start>2?'<span class="rq-ellipsis">…</span>':''}`);
  for(let i=start;i<=end;i++)pages.push(`<button class="rq-page ${i===page?'on':''}" onclick="adminReqPage(${i})" ${i===page?'aria-current="page"':''}>${i}</button>`);
  if(end<totalPages)pages.push(`${end<totalPages-1?'<span class="rq-ellipsis">…</span>':''}<button class="rq-page" onclick="adminReqPage(${totalPages})" aria-label="الصفحة الأخيرة">${totalPages}</button>`);
  return `<div class="rq-pager"><div class="rq-page-meta">صفحة ${page} من ${totalPages}</div><div class="rq-pages"><button class="rq-page" onclick="adminReqPage(${page-1})" ${page<=1?'disabled':''} aria-label="الصفحة السابقة">‹</button>${pages.join('')}<button class="rq-page" onclick="adminReqPage(${page+1})" ${page>=totalPages?'disabled':''} aria-label="الصفحة التالية">›</button></div></div>`;
}
function adminReqRender(){
  if(!document.getElementById('adminReqList'))return;const filtered=adminReqFiltered(),total=filtered.length,per=Number(ADMIN_REQ_VIEW.perPage)||10,totalPages=Math.max(1,Math.ceil(total/per));ADMIN_REQ_VIEW.page=Math.min(Math.max(1,ADMIN_REQ_VIEW.page),totalPages);
  const start=(ADMIN_REQ_VIEW.page-1)*per,rows=filtered.slice(start,start+per),meta=document.getElementById('adminReqResultMeta');
  document.getElementById('adminReqList').innerHTML=adminReqListHTML(rows);document.getElementById('adminReqPager').innerHTML=adminReqPagerHTML(total,totalPages);
  if(meta)meta.textContent=total?`عرض ${start+1}–${Math.min(start+per,total)} من ${total} طلب`:'لا توجد نتائج مطابقة';
  document.querySelectorAll('[data-rq-stat]').forEach(el=>el.classList.toggle('on',el.dataset.rqStat===ADMIN_REQ_VIEW.status));
}
function adminReqSetFilter(key,value){if(!(key in ADMIN_REQ_VIEW))return;ADMIN_REQ_VIEW[key]=key==='perPage'?Number(value):value;if(key!=='page')ADMIN_REQ_VIEW.page=1;adminReqRender();}
function adminReqPage(page){ADMIN_REQ_VIEW.page=Math.max(1,Number(page)||1);adminReqRender();const el=document.getElementById('adminReqList');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}
function resetAdminRequestFilters(){Object.assign(ADMIN_REQ_VIEW,{query:'',status:'all',cat:'all',term:'all',sort:'newest',page:1,perPage:10});['adminReqSearch','adminReqStatus','adminReqCat','adminReqTerm','adminReqSort','adminReqPerPage'].forEach(id=>{const el=document.getElementById(id);if(!el)return;const key={adminReqSearch:'query',adminReqStatus:'status',adminReqCat:'cat',adminReqTerm:'term',adminReqSort:'sort',adminReqPerPage:'perPage'}[id];el.value=ADMIN_REQ_VIEW[key];});adminReqRender();}
function lookupRequestById(ev){
  if(ev)ev.preventDefault();const input=document.getElementById('rqLookup'),msg=document.getElementById('rqLookupMsg'),raw=adminReqNorm(input&&input.value).replace(/\s+/g,'');if(!raw){if(msg)msg.textContent='أدخل رقم الطلب أولاً.';return;}
  const digits=raw.replace(/\D/g,''),r=adminReqAll().find(x=>{const rid=adminReqNorm(x.rid).replace(/\s+/g,'');return rid===raw||(digits&&rid.replace(/\D/g,'')===digits);});
  if(!r){if(msg)msg.textContent='لا يوجد طلب بهذا الرقم. تحقق من الرقم وحاول مرة أخرى.';showToast('لم يتم العثور على الطلب','e');return;}
  if(msg)msg.textContent='';Object.assign(ADMIN_REQ_VIEW,{query:String(r.rid),status:'all',cat:'all',term:'all',sort:'newest',page:1});
  const search=document.getElementById('adminReqSearch');if(search)search.value=r.rid;['adminReqStatus','adminReqCat','adminReqTerm'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='all';});adminReqRender();openRequestDetails(r.rid);
}
window.adminReqSetFilter=adminReqSetFilter;window.adminReqPage=adminReqPage;window.resetAdminRequestFilters=resetAdminRequestFilters;window.lookupRequestById=lookupRequestById;

async function fixStuckRequestsUI(onlyRid){
  const ridParam=onlyRid?String(onlyRid):'';
  showToast(ridParam?'جاري اعتماد وتخليص الطلب...':'جاري فحص وتخليص الطلبات المعلّقة...','i');
  try{
    let r=null;
    const payload={action:'fixStuckRequests',dryRun:'',rid:ridParam};
    try{ r=await postJSONRead(SCRIPT_URL,Object.assign({token:SESSION.token},payload)); }
    catch(_){ r=await jsonpCall({action:'fixStuckRequests',data:JSON.stringify(payload)}); }
    if(!r||r.status!=='ok'||!r.report){
      showToast('تعذّرت المعالجة — تأكد من نشر نسخة Code.gs الجديدة','e');
      return;
    }
    const rep=r.report;
    await Promise.all([loadRequests().catch(()=>{}),loadAbsenceBase().catch(()=>{})]);
    recomputeAbsPct();
    reloadRequestsPage();
    if(!rep.fixed){
      showToast('✅ لا توجد طلبات معلّقة تحتاج لتخليص','s');
      return;
    }
    showToast(`✅ تم تخليص ومعالجة ${rep.fixed} طلب بنجاح${rep.excusesApplied?` (خُصم ${rep.excusesApplied} يوم غياب بعذر)`:''}`,'s');
  }catch(e){
    showToast('تعذّر الاتصال بالخادم — حاول مرة أخرى','e');
  }
}
window.fixStuckRequestsUI=fixStuckRequestsUI;
function setMyReqFilter(f){
  window._myReqFilter=f;
  reloadRequestsPage();
}
window.setMyReqFilter=setMyReqFilter;

function requestsDashboardHTML(){
  if(user.role==='a'){
    const all=adminReqAll(),stuckAll=all.filter(isStuckRequest),counts={all:all.length,action:all.filter(r=>adminReqMatchesStatus(r,'action')).length,open:all.filter(r=>adminReqMatchesStatus(r,'open')).length,completed:all.filter(r=>adminReqMatchesStatus(r,'completed')).length,rejected:all.filter(r=>adminReqMatchesStatus(r,'rejected')).length};
    const catMap={};all.forEach(r=>catMap[reqCat(r)]=adminReqLabel(r));const cats=Object.keys(catMap).sort((a,b)=>catMap[a].localeCompare(catMap[b],'ar')),terms=[...new Set(all.map(r=>String(r.term||'')).filter(Boolean))].sort();
    const stats=[['all','إجمالي الطلبات'],['action','يتطلب إجراء'],['open','قيد المتابعة'],['completed','مكتمل'],['rejected','مرفوض']];
    const filtered=adminReqFiltered(),per=Number(ADMIN_REQ_VIEW.perPage)||10,totalPages=Math.max(1,Math.ceil(filtered.length/per));ADMIN_REQ_VIEW.page=Math.min(Math.max(1,ADMIN_REQ_VIEW.page),totalPages);const start=(ADMIN_REQ_VIEW.page-1)*per,pageRows=filtered.slice(start,start+per);
    const stuckBanner=stuckAll.length?`<div class="alert aw" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px"><div><b>⚡ يوجد ${stuckAll.length} طلب معلّق أو معتمد بانتظار التخليص النهائي وخصم الغياب.</b><div style="font-size:12px;margin-top:3px">اضغط لتخليص الطلبات المعتمدة، وفك تعليق الحالات القديمة («بانتظار التعديل»)، ومزامنة خصم الغياب دفعةً واحدة.</div></div><button class="btn btn-g btn-sm" onclick="fixStuckRequestsUI()">⚡ تخليص الطلبات المعلّقة الآن (${stuckAll.length})</button></div>`:'';
    return `<div class="banner" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><div class="btitle">📋 الطلبات والمتابعة</div><div class="bsub">بحث سريع، هوية واضحة لرافع الطلب، وتخليص فوري دون تعليق</div></div><button class="btn btn-out btn-sm" onclick="fixStuckRequestsUI()">⚡ فحص وتخليص المعلّق</button></div>
      ${stuckBanner}
      <div class="rq-stats">${stats.map(([key,label])=>`<button class="rq-stat ${ADMIN_REQ_VIEW.status===key?'on':''}" data-rq-stat="${key}" onclick="adminReqSetFilter('status','${key}');document.getElementById('adminReqStatus').value='${key}'"><strong>${counts[key]}</strong><span>${label}</span></button>`).join('')}</div>
      <section class="rq-controls" aria-label="البحث وفلاتر الطلبات"><form class="rq-lookup" onsubmit="lookupRequestById(event)"><div><label for="rqLookup">تحقق من طلب برقمه</label><input id="rqLookup" dir="ltr" autocomplete="off" placeholder="مثال: REQ1794388938484"></div><button class="btn btn-b" type="submit">تحقق واعرض الطلب</button><div id="rqLookupMsg" class="rq-lookup-msg" role="status" aria-live="polite"></div></form>
        <div class="rq-filter-row"><div class="rq-field rq-search-field"><label for="adminReqSearch">بحث في الطلبات</label><input id="adminReqSearch" value="${escAttr(ADMIN_REQ_VIEW.query)}" oninput="adminReqSetFilter('query',this.value)" placeholder="الرقم، اسم المتدرب، الرقم الأكاديمي، النوع أو التفاصيل" autocomplete="off"></div>
          <div class="rq-field"><label for="adminReqStatus">الحالة</label><select id="adminReqStatus" onchange="adminReqSetFilter('status',this.value)">${[['all','كل الحالات'],['action','يتطلب إجرائي'],['open','قيد المتابعة'],['ready','جاهز للتخليص'],['جديد','جديد'],['قيد المعالجة','قيد المعالجة'],['بانتظار التعديل','بانتظار التعديل'],['completed','مكتمل'],['rejected','مرفوض'],['closed','مغلق أو ملغي']].map(([v,l])=>`<option value="${escAttr(v)}" ${ADMIN_REQ_VIEW.status===v?'selected':''}>${l}</option>`).join('')}</select></div>
          <div class="rq-field"><label for="adminReqCat">نوع الطلب</label><select id="adminReqCat" onchange="adminReqSetFilter('cat',this.value)"><option value="all">كل الأنواع</option>${cats.map(c=>`<option value="${escAttr(c)}" ${ADMIN_REQ_VIEW.cat===c?'selected':''}>${esc(catMap[c])}</option>`).join('')}</select></div>
          <div class="rq-field"><label for="adminReqTerm">النصف</label><select id="adminReqTerm" onchange="adminReqSetFilter('term',this.value)"><option value="all">كل الأنصاف</option>${terms.map(t=>`<option value="${escAttr(t)}" ${ADMIN_REQ_VIEW.term===t?'selected':''}>${esc(termShort(t))}</option>`).join('')}</select></div>
          <div class="rq-field"><label for="adminReqSort">الترتيب</label><select id="adminReqSort" onchange="adminReqSetFilter('sort',this.value)"><option value="newest" ${ADMIN_REQ_VIEW.sort==='newest'?'selected':''}>الأحدث أولاً</option><option value="oldest" ${ADMIN_REQ_VIEW.sort==='oldest'?'selected':''}>الأقدم أولاً</option><option value="priority" ${ADMIN_REQ_VIEW.sort==='priority'?'selected':''}>الأولوية ثم الأحدث</option></select></div></div>
        <div class="rq-filter-foot"><span id="adminReqResultMeta">${filtered.length?`عرض ${start+1}–${Math.min(start+per,filtered.length)} من ${filtered.length} طلب`:'لا توجد نتائج مطابقة'}</span><div style="display:flex;gap:8px;align-items:center"><label for="adminReqPerPage">لكل صفحة</label><select id="adminReqPerPage" class="lp-in" style="width:72px;min-height:34px;height:34px;padding:4px 8px" onchange="adminReqSetFilter('perPage',this.value)">${[10,20,50].map(n=>`<option value="${n}" ${per===n?'selected':''}>${n}</option>`).join('')}</select><button class="btn btn-out btn-sm" onclick="resetAdminRequestFilters()">مسح الفلاتر</button></div></div></section>
      <div id="adminReqList">${adminReqListHTML(pageRows)}</div><div id="adminReqPager">${adminReqPagerHTML(filtered.length,totalPages)}</div>${termClosurePanel()}`;
  }
  const onlyD=x=>String(x||'').replace(/[^0-9]/g,'');
  const allVis=requests.filter(r=>!isLegacyRequest(r)&&(user.role==='t'?(onlyD(r.sid)===onlyD(user.id)||trainerOwnsReqCourse(r)||canActStage(r,user)||reqTargetMatches(r,user)):(onlyD(r.sid)===onlyD(user.id)||String(r.sid)===String(user.id)||canActStage(r,user)||(reqCat(r)==='عام'&&reqTargetMatches(r,user))))).sort((a,b)=>String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date)));
  const actList=allVis.filter(r=>canActStage(r,user)||reqReadyToComplete(r));
  const openList=allVis.filter(r=>!reqIsTerminalStatus(reqFinal(r)));
  const doneList=allVis.filter(r=>['مكتمل','معتمد'].includes(reqFinal(r)));
  const closedList=allVis.filter(r=>['مرفوض','ملغي','ملغى','مغلق','مغلق بنهاية النصف'].includes(reqFinal(r)));
  const stuckVis=allVis.filter(isStuckRequest);
  const curF=window._myReqFilter||'all';
  const shown=curF==='action'?actList:curF==='open'?openList:curF==='done'?doneList:curF==='closed'?closedList:allVis;
  const stuckBanner=(user.role==='t'&&stuckVis.length)?`<div class="alert aw" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px"><div><b>⚡ لديك ${stuckVis.length} طلب معلّق بحالة قديمة أو معتمد من الإدارة بانتظار التخليص.</b></div><button class="btn btn-g btn-sm" onclick="fixStuckRequestsUI()">⚡ تخليص الطلبات المعلّقة (${stuckVis.length})</button></div>`:'';
  const filterTabs=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px">
    <button type="button" class="btn ${curF==='all'?'btn-b':'btn-out'} btn-sm" onclick="setMyReqFilter('all')">الكل (${allVis.length})</button>
    ${user.role==='t'||actList.length?`<button type="button" class="btn ${curF==='action'?'btn-g':'btn-out'} btn-sm" onclick="setMyReqFilter('action')">⚡ بانتظار إجرائي (${actList.length})</button>`:''}
    <button type="button" class="btn ${curF==='open'?'btn-b':'btn-out'} btn-sm" onclick="setMyReqFilter('open')">⏳ قيد المتابعة (${openList.length})</button>
    <button type="button" class="btn ${curF==='done'?'btn-b':'btn-out'} btn-sm" onclick="setMyReqFilter('done')">✅ مكتملة (${doneList.length})</button>
    <button type="button" class="btn ${curF==='closed'?'btn-b':'btn-out'} btn-sm" onclick="setMyReqFilter('closed')">🚫 مرفوضة / ملغاة (${closedList.length})</button>
  </div>`;
  return `<div class="stitle">📝 الطلبات والخدمات</div>${requestFormHtml()}${stuckBanner}<div class="stitle" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px"><span>طلباتي وما وُجّه إليّ (${shown.length})</span>${user.role==='t'?`<button class="btn btn-out btn-sm" onclick="fixStuckRequestsUI()">⚡ فحص وتخليص المعلّق</button>`:''}</div>${filterTabs}${shown.length?shown.map(r=>reqCard(r,{showRequester:true})).join(''):'<div class="empty">لا توجد طلبات في هذا التصنيف</div>'}`;
}

function termClosurePanel(){
  if(!isDirector(user))return '';
  const terms=[...new Set([...(allCourses||[]).map(c=>c.half),...(requests||[]).map(r=>r.term),...(lessonPreps||[]).map(p=>p.term),...Object.keys(TERM_LOCKS||{})].map(x=>String(x||'').trim()).filter(x=>x&&x!=='غير محدد'))];
  if(!terms.length)return '';
  const selected=window._closureTerm&&terms.includes(window._closureTerm)?window._closureTerm:(terms.includes(currentHalf())?currentHalf():terms[0]);
  window._closureTerm=selected;
  const info=termLockFor(selected)||{}, locked=termIsLocked(selected);
  return `<div class="ccard cc-y" style="padding:16px;margin-bottom:18px"><div class="cc-name">🏁 إغلاق عمليات النصف المجزأ</div><div class="cc-meta" style="margin:5px 0 12px">الإغلاق بقرارك أنت متى شئت — ويُوثَّق باسم مدير الأكاديمية. لا يُقفل النصف من تلقائه.</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;align-items:end">
      <div><label class="lp-lbl">النصف المجزأ</label><select id="termCloseTerm" class="lp-in" onchange="window._closureTerm=this.value;reloadRequestsPage()">${terms.map(t=>`<option value="${escAttr(t)}" ${t===selected?'selected':''}>${esc(fmtTerm(t))}</option>`).join('')}</select></div>
      <div><label class="lp-lbl">تاريخ نهاية النصف</label><input type="date" id="termCloseEnd" class="lp-in" value="${escAttr(info.end||'')}"></div>
      <div style="display:flex;gap:7px;flex-wrap:wrap"><button class="btn btn-b btn-sm" onclick="saveTermClosureUI()">💾 حفظ التاريخ</button><button class="btn btn-r btn-sm" onclick="closeTermItemsUI()" ${info.closedAt?'disabled':''}>🔒 إغلاق العمليات</button></div>
    </div>
    <div class="alert ${locked?'aw':'ab'}" style="margin-top:12px"><span class="aicon">${locked?'🔒':'ℹ️'}</span>${info.closedAt?`مُغلق بواسطة <b>${esc(info.closedBy||'مدير الأكاديمية')}</b>${info.end?` · نهاية النصف: ${esc(info.end)}`:''}`:(info.end?`نهاية النصف: <b>${esc(info.end)}</b> · مفتوح حتى تُغلقه`:'النصف مفتوح — تاريخ النهاية للتوثيق فقط.')}</div>
  </div>`;
}
async function saveTermClosureUI(){
  const term=(document.getElementById('termCloseTerm')||{}).value||'',end=(document.getElementById('termCloseEnd')||{}).value||'';
  if(!term||!end){showToast('اختر النصف وتاريخ النهاية','w');return}
  const r=await callWrite('saveTermClosure',{records:[{term,end}]});
  if(!r||r.status!=='ok'){showToast('تعذّر حفظ التاريخ: '+attErrMsg(r&&r.msg,r&&r.hint),'e');return}
  TERM_LOCKS[term]=r.info;showToast('✅ حُفظ تاريخ النهاية وموعد الإغلاق','s');reloadRequestsPage();
}
async function closeTermItemsUI(){
  const term=(document.getElementById('termCloseTerm')||{}).value||'';if(!term)return;
  if(!confirm('إغلاق الطلبات والتحاضير المفتوحة في هذا النصف بقرار موثق؟\nلا يمكن تقديم عمليات جديدة على النصف بعد الإغلاق.'))return;
  const r=await callWrite('closeTermItems',{records:[{term,decision:'إغلاق العمليات المفتوحة بقرار مدير الأكاديمية'}]});
  if(!r||r.status!=='ok'){showToast('تعذّر الإغلاق: '+attErrMsg(r&&r.msg,r&&r.hint),'e');return}
  TERM_LOCKS[term]=r.info;await Promise.all([loadRequests(),loadLessonPreps()]);
  showToast(`✅ أُغلق ${r.requestsClosed||0} طلب و${r.prepsClosed||0} تحضير`,'s');reloadRequestsPage();
}
/* 🚫 أُزيل فحص المهل والتصعيد والموافقات؛ المتابعة تشغيلية مباشرة. */
window.saveTermClosureUI=saveTermClosureUI;window.closeTermItemsUI=closeTermItemsUI;
// ===== 👤 لوحة الحساب (الجوال): تجمع الأدوات التي كانت تزحم الشريط العلوي =====
/* ============================================================
 * 🔄 التنقل بين حسابَي الإداري والمدرب — لمن له الحسابان بنفس الرقم
 * ------------------------------------------------------------
 * كان عليه أن يسجّل خروجاً ويدخل بالرمز في كل مرة. الخادم يُصدر رمز
 * الدور الآخر من جلسته الحالية بعد أن يتأكد أن رقمه موجودٌ فعلاً في
 * جدول ذاك الدور — بلا رمز سرّي، وبلا أي انتقال إلى دور المتدرب.
 * ============================================================ */
function roleAltLbl(r){ return r==='a'?'حساب الإداري':r==='t'?'حساب المدرب':''; }
function roleSwitchRowHTML(){
  if(!ROLE_ALT)return '';
  const u=(typeof user!=='undefined'&&user)?user:{};
  if(u.role!=='a'&&u.role!=='t')return '';
  if(ROLE_ALT===u.role)return '';
  return `<button class="acct-row acct-sw" onclick="closeAccountSheet();doRoleSwitch('${jsq(ROLE_ALT)}')">
      <span class="acct-ico">🔄</span><span>الانتقال إلى ${esc(roleAltLbl(ROLE_ALT))}</span>
      <span class="acct-sw-tag">${esc(ROLE_ALT==='a'?'إداري':'مدرب')}</span></button>`;
}
async function doRoleSwitch(to){
  if(!to||(to!=='a'&&to!=='t')){showToast('وجهة غير صحيحة','w');return;}
  if(user&&user.role===to){showToast('أنت في هذا الدور أصلاً','i');return;}
  showToast('جاري الانتقال...','i');
  let d=null;
  try{ d=await jsonpTo(AUTH_URL,{action:'roleSwitch',to:to,token:SESSION.token},20000); }catch(e){ d=null; }
  if(!d||!d.ok){
    showToast((d&&d.msg)||'تعذّر الانتقال — تأكد من نشر نسخة الخادم الجديدة','e');
    return;
  }
  /* نبدأ من نظيف: نسخة البيانات المحفوظة تخصّ الدور السابق،
     ولو بقيت لعرضنا بياناتِ دورٍ على واجهة دورٍ آخر. */
  try{ clearDataSnapshot(); }catch(e){}
  SESSION.token=d.token;
  role=to;
  user=Object.assign({role:to},d.user);
  currentUser=user;
  try{
    LS.setItem('bla_token',d.token);
    LS.setItem('bla_user',JSON.stringify(user));
    LS.setItem('bla_role',role);
    LS.setItem('bla_last_activity',String(Date.now()));
  }catch(e){}
  if(d.boot&&typeof setBootPayload==='function')setBootPayload(d.boot);
  try{ loadScheme(); }catch(e){}
  try{ await loadUserData(); }
  catch(e){ showToast('انتقلت، لكن تعذّر تحميل البيانات — حدّث الصفحة','w'); }
  showApp();
  showToast('✅ أنت الآن في '+roleAltLbl(to),'s');
}
window.doRoleSwitch=doRoleSwitch;window.roleSwitchRowHTML=roleSwitchRowHTML;

function openAccountSheet(){
  document.getElementById('acctSheet')?.remove();
  const u=(typeof user!=='undefined'&&user)?user:{};
  const roleLbl=u.role==='a'?(isDirector(u)?'مدير الأكاديمية':'مشرف أكاديمي'):u.role==='t'?'مدرب':'متدرب';
  const initials=String(u.name||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('');
  const nb=(id)=>{const e=document.getElementById(id);return (e&&e.style.display!=='none'&&e.textContent)?e.textContent:'';};
  const rv=nb('reviewBadge'), dg2=nb('delegBadge'), nf=nb('notifBadge');
  const dot=(n)=>n?`<span style="background:var(--red);color:#fff;font-size:10px;font-weight:800;border-radius:10px;padding:1px 7px;margin-inline-start:auto">${esc(n)}</span>`:'<span style="margin-inline-start:auto;color:var(--muted)">›</span>';
  const row=(icon,label,fn2,badge)=>`<button class="acct-row" onclick="closeAccountSheet();${fn2}">
      <span class="acct-ico">${icon}</span><span>${esc(label)}</span>${dot(badge)}</button>`;
  const isLight=document.body.classList.contains('light-mode');
  const ov=document.createElement('div'); ov.className='acct-ov'; ov.id='acctSheet';
  ov.innerHTML=`<div class="acct-sheet" onclick="event.stopPropagation()">
    <div class="acct-grab"></div>
    <div class="acct-head">
      <div class="acct-av" style="overflow:hidden;padding:0">${(typeof photoOf==='function'&&photoOf(u))?`<img src="${escUrl(photoOf(u))}" alt="${escAttr(u.name||'')}" style="width:100%;height:100%;object-fit:cover;display:block">`:esc(initials||'؟')}</div>
      <div style="min-width:0;flex:1">
        <div class="acct-name">${esc(u.name||'')}</div>
        <div class="acct-sub">${esc(roleLbl)}${u.grp?' · الشعبة '+esc(u.grp):''}${u.id?' · '+esc(u.id):''}</div>
      </div>
    </div>
    <div class="acct-list">
      ${roleSwitchRowHTML()}
      ${row(isLight?'🌙':'☀️', isLight?'الوضع الداكن':'الوضع الفاتح','toggleTheme()')}
      ${row('🎨','مظهر المنصة','closeAccountSheet();openThemePick()',(SCHEMES[SCHEME_ME]||{}).emo||'')}
      ${row('🌐','تغيير اللغة','toggleTx()')}
      ${row('🔔','الإشعارات','showNotifs()',nf)}
      ${row('🔐','تغيير الرمز السري','openChangePassword(false)')}
      ${(u.role==='a')?row('⚠️','حالات تحتاج مراجعة','showReviewCases()',rv):''}
      ${(u.role==='t'||u.role==='a')?row('🧾','التكليفات','showDelegations()',dg2):''}
    </div>
    <button class="acct-out" onclick="closeAccountSheet();doLogout()">🚪 تسجيل الخروج</button>
  </div>`;
  ov.onclick=closeAccountSheet;
  document.body.appendChild(ov);
  const esc3=(e)=>{ if(e.key==='Escape'){ closeAccountSheet(); document.removeEventListener('keydown',esc3); } };
  document.addEventListener('keydown',esc3);
}
function closeAccountSheet(){ document.getElementById('acctSheet')?.remove(); }
window.openAccountSheet=openAccountSheet;window.closeAccountSheet=closeAccountSheet;

/* ============================================================
 * 🎉 محرّك الثيمات الموسمية
 * ------------------------------------------------------------
 * المناسبات الميلادية بتاريخها الثابت، والهجرية تُحسب بتقويم أم القرى
 * عبر Intl — لا جداول تواريخ تحتاج تحديثاً كل سنة. الإعداد محفوظ في
 * الخادم فيسري على الجميع، ومعه نسخة محلية حتى تظهر المناسبة على شاشة
 * الدخول قبل أول نداء للخادم.
 * ============================================================ */
const THEMES={
  national:{name:'اليوم الوطني',      emo:'🇸🇦', greet:'كل عام والوطن بخير',        sub:'اليوم الوطني للمملكة العربية السعودية'},
  founding:{name:'يوم التأسيس',       emo:'🏛️', greet:'يوم بدينا',                  sub:'ذكرى تأسيس الدولة السعودية'},
  newyear: {name:'رأس السنة الميلادية',emo:'🎆', greet:'سنة جديدة موفّقة',           sub:'بداية عام ميلادي جديد'},
  hijri:   {name:'رأس السنة الهجرية',  emo:'🌙', greet:'كل عام وأنتم بخير',          sub:'بداية عام هجري جديد'},
  ramadan: {name:'رمضان',             emo:'🌙', greet:'رمضان مبارك',                sub:'تقبّل الله صيامكم وقيامكم'},
  eidFitr: {name:'عيد الفطر',          emo:'🎉', greet:'عيدكم مبارك',                sub:'عيد الفطر المبارك'},
  eidAdha: {name:'عيد الأضحى',         emo:'🐑', greet:'عيدكم مبارك',                sub:'عيد الأضحى المبارك'}
};
const THEME_ORDER=['ramadan','eidFitr','eidAdha','hijri','national','founding','newyear'];
/* تاريخ هجري بتقويم أم القرى — يرجع null إن لم يدعمه المتصفح */
function hijriOf(d){
  try{
    const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',
      {day:'numeric',month:'numeric',year:'numeric',timeZone:'Asia/Riyadh'}).formatToParts(d);
    const g=k=>{const x=p.find(o=>o.type===k);return x?parseInt(x.value,10):NaN;};
    const y=g('year'),m=g('month'),dd=g('day');
    return (isFinite(y)&&isFinite(m)&&isFinite(dd))?{y,m,d:dd}:null;
  }catch(e){ return null; }
}
/* نافذة ميلادية تتحمّل انقلاب السنة (٢٩ ديسمبر – ٢ يناير) */
function inGreg(d,m1,d1,m2,d2){
  const m=d.getMonth()+1,dd=d.getDate(), a=m1*100+d1, b=m2*100+d2, t=m*100+dd;
  return (a<=b) ? (t>=a&&t<=b) : (t>=a||t<=b);
}
function themeMatches(key,d){
  d=d||new Date();
  const h=hijriOf(d);
  switch(key){
    case 'national': return inGreg(d,9,20,9,25);
    case 'founding': return inGreg(d,2,19,2,24);
    case 'newyear':  return inGreg(d,12,29,1,2);
    case 'hijri':    return !!h && h.m===1  && h.d<=3;
    case 'ramadan':  return !!h && h.m===9;
    case 'eidFitr':  return !!h && h.m===10 && h.d<=4;
    case 'eidAdha':  return !!h && h.m===12 && h.d>=9 && h.d<=13;
  }
  return false;
}
/* إعداد الثيمات: {on:true, force:'', off:{key:true}} */
const THEME_KEY='bla_theme_cfg';
let THEME_CFG={on:true,force:'',off:{}};
let THEME_NOW='';           // المفتاح المطبَّق حالياً
function themeCfgNorm(c){
  c=c&&typeof c==='object'?c:{};
  return {on:c.on!==false, force:THEMES[c.force]?c.force:'', off:(c.off&&typeof c.off==='object')?c.off:{}};
}
function loadThemeCfg(){
  try{ const raw=LS.getItem(THEME_KEY); if(raw)THEME_CFG=themeCfgNorm(JSON.parse(raw)); }catch(e){}
  return THEME_CFG;
}
function setThemeCfg(c,persistLocal){
  THEME_CFG=themeCfgNorm(c);
  if(persistLocal!==false){ try{ LS.setItem(THEME_KEY,JSON.stringify(THEME_CFG)); }catch(e){} }
  applySeasonTheme();
  return THEME_CFG;
}
/* ============================================================
 * 🎨 المظهر الشخصي — اختيار كل مستخدم على حدة
 * ------------------------------------------------------------
 * إعداد الإدارة (THEME_CFG) يحكم ما يراه مَن لم يختر. ومَن اختار مظهراً
 * يراه هو وحده، محفوظاً باسم حسابه على جهازه. القيم:
 *   ''     = تلقائي حسب المناسبة (الافتراضي)
 *   'none' = بلا مظهر مناسبة
 *   مفتاح  = هذا المظهر دائماً
 * ============================================================ */
/* ============================================================
 * 🎨 مظهر الألوان — اختيار كل مستخدم لنفسه
 * ------------------------------------------------------------
 * ما يختاره المستخدم هو «ألوان المنصة». أما مناسبات السنة (رمضان، الوطني…)
 * فتلقائية وثابتة: تعمّ الموقع كله أيامها ثم ترجع المنصة لمظهره. فالاختيار
 * يُحفظ باسم حسابه على جهازه ولا يمسّ أحداً غيره.
 * ============================================================ */
const SCHEMES={
  ocean:  {name:'المحيط',   emo:'🌊', sub:'الأزرق الأساسي', c:['#1a7abf','#0d4a80']},
  emerald:{name:'الزمرّد',  emo:'🌿', sub:'أخضر هادئ',      c:['#12916a','#0a6147']},
  violet: {name:'البنفسج',  emo:'🔮', sub:'بنفسجي عميق',    c:['#6a46c4','#45288f']},
  sunset: {name:'الغروب',   emo:'🌅', sub:'برتقالي دافئ',   c:['#c2622a','#8f411a']},
  rose:   {name:'الورد',    emo:'🌸', sub:'وردي راقٍ',      c:['#bc3a63','#8c2345']},
  slate:  {name:'الرماد',   emo:'🪨', sub:'رمادي محايد',    c:['#4d6276','#334354']}
};
const SCHEME_ORDER=['ocean','emerald','violet','sunset','rose','slate'];
const SCHEME_KEY='bla_scheme';
let SCHEME_ME='ocean';
function schemeKeyOf(){ return SCHEME_KEY+'_'+String((typeof user!=='undefined'&&user&&user.id)||'guest'); }
function loadScheme(){
  try{ const v=LS.getItem(schemeKeyOf())||''; SCHEME_ME=SCHEMES[v]?v:'ocean'; }
  catch(e){ SCHEME_ME='ocean'; }
  applyScheme();
  return SCHEME_ME;
}
function applyScheme(){ document.body.setAttribute('data-scheme',SCHEMES[SCHEME_ME]?SCHEME_ME:'ocean'); try{cssColorReset();}catch(e){} }
function setScheme(v){
  SCHEME_ME=SCHEMES[v]?v:'ocean';
  try{ LS.setItem(schemeKeyOf(),SCHEME_ME); }catch(e){}
  applyScheme();
  if(document.getElementById('thmPickWrap'))renderThemePick();
  return SCHEME_ME;
}
window.loadScheme=loadScheme;window.setScheme=setScheme;window.applyScheme=applyScheme;
window.SCHEMES=SCHEMES;window.SCHEME_ORDER=SCHEME_ORDER;

/* المناسبة التي تظهر تلقائياً اليوم (لا أحد يختارها) */
function activeThemeAuto(d){
  if(!THEME_CFG.on)return '';
  if(THEME_CFG.force&&THEMES[THEME_CFG.force])return THEME_CFG.force;
  for(const k of THEME_ORDER){
    if(THEME_CFG.off&&THEME_CFG.off[k])continue;
    if(themeMatches(k,d))return k;
  }
  return '';
}

/* معرض الألوان: بطاقة لكل مظهر بمعاينة تدرّجه الحقيقي */
function themePickHTML(){
  const now=activeThemeAuto();
  const card=k=>{const t=SCHEMES[k];return `<button type="button" class="thm-card ${SCHEME_ME===k?'on':''}"
      onclick="setScheme('${jsq(k)}')" aria-pressed="${SCHEME_ME===k}">
      <div class="tc-sw" data-sw="${k}">${t.emo}</div>
      <div class="tc-body"><div class="tc-name">${esc(t.name)}${SCHEME_ME===k?' ✓':''}</div>
        <div class="tc-when">${esc(t.sub)}</div></div></button>`;};
  const occ=now?`<div class="thm-occ">
      <div style="font-size:21px;line-height:1">${(THEMES[now]||{}).emo||'🎉'}</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:800;font-size:13px;color:var(--text)">مناسبة ${esc((THEMES[now]||{}).name||'')} — ظاهرة الآن</div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:2px">ألوان المناسبة تعمّ المنصة أيامها ثم يرجع مظهرك تلقائياً.</div>
      </div></div>`
    : `<div class="thm-occ"><div style="font-size:19px">📅</div>
      <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13px;color:var(--text)">ما فيه مناسبة اليوم</div>
      <div style="font-size:11.5px;color:var(--muted);margin-top:2px">${esc(nextOccasionText())}</div></div></div>`;
  return `<div class="thm-pick" id="thmPickBox">${SCHEME_ORDER.map(card).join('')}</div>${occ}`;
}
// أقرب مناسبة قادمة — سطر معلومات لا خيار
function nextOccasionText(){
  let best=null;
  THEME_ORDER.forEach(k=>{
    const t=themeNextDate(k); const m=String(t).match(/بعد\s+(\d+)\s+يوم/);
    if(m){ const n=+m[1]; if(!best||n<best.n)best={n,k,t}; }
  });
  return best?('أقرب مناسبة: '+((THEMES[best.k]||{}).name||'')+' — '+best.t):'تظهر ألوان المناسبة تلقائياً في أيامها';
}
function renderThemePick(){
  const b=document.getElementById('thmPickWrap'); if(b)b.innerHTML=themePickHTML();
  paintThemeSwatches();
}
/* نلوّن المعاينات بتدرّج كل مظهر (البطاقة خارج body[data-scheme] فلا ترثه) */
function paintThemeSwatches(){
  document.querySelectorAll('.tc-sw[data-sw]').forEach(el=>{
    const t=SCHEMES[el.dataset.sw]; if(!t)return;
    el.style.background='linear-gradient(135deg,'+t.c[0]+','+t.c[1]+')';
  });
}
function openThemePick(){
  const old=document.getElementById('thmPickModal'); if(old)old.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='thmPickModal';
  ov.onclick=e=>{ if(e.target===ov)ov.remove(); };
  ov.innerHTML=`<div class="modal" style="max-width:620px;max-height:88vh;overflow-y:auto">
    <div class="modal-title"><span>🎨 مظهر المنصة</span>
      <button class="modal-close" onclick="document.getElementById('thmPickModal').remove()">✕</button></div>
    <div style="font-size:12.5px;color:var(--muted);margin:4px 0 14px;line-height:1.75">اختر ألوان المنصة التي تريحك — اختيارك يخصّك وحدك ولا يغيّر شيئاً عند غيرك.</div>
    <div id="thmPickWrap">${themePickHTML()}</div>
  </div>`;
  document.body.appendChild(ov);
  paintThemeSwatches();
}
window.openThemePick=openThemePick;window.themePickHTML=themePickHTML;
window.renderThemePick=renderThemePick;window.activeThemeAuto=activeThemeAuto;
window.paintThemeSwatches=paintThemeSwatches;window.nextOccasionText=nextOccasionText;

/* المناسبة الفعّالة الآن: اختيار المستخدم أولاً، ثم التفعيل اليدوي، ثم المناسبة */
function activeTheme(d){
  if(!THEME_CFG.on) return '';
  if(THEME_CFG.force && THEMES[THEME_CFG.force]) return THEME_CFG.force;
  for(const k of THEME_ORDER){
    if(THEME_CFG.off&&THEME_CFG.off[k])continue;
    if(themeMatches(k,d))return k;
  }
  return '';
}
function applySeasonTheme(){
  try{cssColorReset();}catch(e){}
  const k=activeTheme();
  THEME_NOW=k;
  if(k)document.body.setAttribute('data-thm',k); else document.body.removeAttribute('data-thm');
  renderThemeLogin();
  renderThemeRibbon();
  return k;
}
function renderThemeLogin(){
  const host=document.querySelector('.login-logo'); if(!host)return;
  let el=document.getElementById('thmLogin');
  const t=THEMES[THEME_NOW];
  if(!t){ if(el)el.remove(); return; }
  if(!el){ el=document.createElement('div'); el.id='thmLogin'; el.className='thm-login'; host.insertAdjacentElement('afterend',el); }
  el.className='thm-login';
  el.textContent=t.emo+'  '+t.greet;
}
/* شريط الترحيب داخل المنصة — يُسكت ليومه فقط إن أغلقه المستخدم */
function themeRibbonHTML(){
  const t=THEMES[THEME_NOW]; if(!t)return '';
  let hid=''; try{ hid=LS.getItem('bla_thm_hide')||''; }catch(e){}
  const today=todayISO();
  if(hid===THEME_NOW+'|'+today)return '';
  return `<div class="thm-ribbon" id="thmRibbon">
    <span class="thm-emo">${t.emo}</span>
    <span class="thm-txt">${esc(t.greet)}<span class="thm-sub">${esc(t.sub)}</span></span>
    <button class="thm-x" onclick="hideThemeRibbon()" aria-label="إخفاء" title="إخفاء اليوم">✕</button>
  </div>`;
}
function renderThemeRibbon(){
  const mc=document.getElementById('mcontent'); if(!mc)return;
  document.getElementById('thmRibbon')?.remove();
  const html=themeRibbonHTML(); if(!html)return;
  mc.insertAdjacentHTML('afterbegin',html);
}
function hideThemeRibbon(){
  try{ LS.setItem('bla_thm_hide',THEME_NOW+'|'+todayISO()); }catch(e){}
  document.getElementById('thmRibbon')?.remove();
}
window.applySeasonTheme=applySeasonTheme;window.hideThemeRibbon=hideThemeRibbon;
window.activeTheme=activeTheme;window.themeMatches=themeMatches;window.hijriOf=hijriOf;
window.setThemeCfg=setThemeCfg;window.themeRibbonHTML=themeRibbonHTML;

/* ===== لوحة تحكّم الثيمات (الإعدادات — إداري) ===== */
function themeNextDate(key){
  // أقرب يوم تبدأ فيه المناسبة خلال السنة القادمة — ليعرف متى تظهر
  const d=new Date();
  for(let i=0;i<400;i++){
    const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);
    if(themeMatches(key,t)){
      if(i===0)return 'فعّالة اليوم';
      return 'تبدأ '+t.toLocaleDateString('ar-SA-u-ca-gregory',{day:'numeric',month:'long'})
             +(i>330?'':'')+' · بعد '+i+' يوم';
    }
  }
  return 'لا تتكرّر خلال سنة';
}
/* ============================================================
 * 🔒 موعد إظهار الدرجات — لوحة الإدارة
 * ------------------------------------------------------------
 * القيمة {on, at, force} تُحفظ في خصائص السكربت ويعيدها الخادم مع الإقلاع،
 * فيراها الجميع لا جهاز الإداري وحده. والحجب الفعلي في الخادم: ما يُعرض هنا
 * شرحٌ للحالة لا هو الحارس.
 * ============================================================ */
let GRADES_REL={on:false,at:'',force:''};
function setGradesRel(c){
  GRADES_REL={on:!!(c&&c.on), at:String((c&&c.at)||'').slice(0,16),
              force:(c&&(c.force==='show'||c.force==='hide'))?c.force:''};
}
// هل الدرجات محجوبة الآن بحسب الإعداد؟ (نفس منطق الخادم — للعرض فقط)
function gradesHiddenNow(){
  const g=GRADES_REL;
  if(!g.on)return false;
  if(g.force==='show')return false;
  if(g.force==='hide')return true;
  if(!g.at)return false;
  const p=n=>String(n).padStart(2,'0'), d=new Date();
  const now=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());
  return now<String(g.at).replace(' ','T');
}
function grelFmt(at){
  if(!at)return '—';
  const [dd,tt]=String(at).replace(' ','T').split('T');
  const [y,m,day]=String(dd||'').split('-');
  if(!y||!m||!day)return at;
  const DN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const dt=new Date(+y,+m-1,+day);
  let [hh,mi]=String(tt||'00:00').split(':').map(Number);
  const am=hh<12?'ص':'م'; hh=hh%12||12;
  return `${DN[dt.getDay()]} ${day}/${m}/${y} · ${hh}:${String(mi||0).padStart(2,'0')} ${am}`;
}
function grelPanelHTML(){
  const g=GRADES_REL, hid=gradesHiddenNow();
  const state=!g.on?{t:'معطّل — الدرجات ظاهرة للمتدربين دائماً',c:'var(--muted)',p:''}
    :hid?{t:'محجوبة الآن عن المتدربين',c:'var(--acc-r)',p:'pr'}
        :{t:'ظاهرة للمتدربين الآن',c:'var(--acc-g)',p:'pg'};
  return `<label style="display:flex;align-items:center;gap:9px;font-size:13.5px;font-weight:700;cursor:pointer;margin:0 0 12px">
      <input type="checkbox" id="grelOn" aria-label="تفعيل موعد إظهار الدرجات" title="تفعيل موعد إظهار الدرجات" ${g.on?'checked':''} onchange="grelPreview()"> تفعيل حجب الدرجات حتى موعد الإعلان
    </label>
    <div class="iitem" style="margin-bottom:12px"><div class="ilbl">الحالة الآن</div>
      <div class="ival" style="color:${state.c};font-weight:700">${state.p?`<span class="pill ${state.p}" style="font-size:11px">${esc(state.t)}</span>`:esc(state.t)}</div></div>
    <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:6px">📅 موعد إعلان الدرجات</label>
    <input type="datetime-local" id="grelAt" aria-label="موعد إعلان الدرجات" title="موعد إعلان الدرجات" value="${escAttr(String(g.at||'').replace(' ','T'))}" onchange="grelPreview()"
      style="width:100%;max-width:300px;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-family:inherit;font-size:14px;color-scheme:light dark;margin-bottom:6px">
    <div style="font-size:11.5px;color:var(--muted);margin-bottom:12px">${g.at?`تُعلن: <b style="color:var(--text)">${esc(grelFmt(g.at))}</b>`:'بلا موعد — استعمل «احجب الآن» أو حدّد تاريخاً'}</div>
    ${g.force?`<div class="alert aw" style="margin-bottom:12px"><span class="aicon">✋</span>تجاوز يدوي مفعّل: <b>${g.force==='hide'?'محجوبة الآن':'ظاهرة الآن'}</b> — يتجاهل الموعد حتى تلغيه.
      <button class="btn btn-out btn-sm" style="margin-top:8px" onclick="grelForce('')">↺ ارجع للموعد</button></div>`:''}
    <div class="btn-eq" style="margin-bottom:10px">
      <button class="btn btn-out" onclick="grelForce('hide')">🔒 احجب الآن</button>
      <button class="btn btn-out" onclick="grelForce('show')">👁️ أظهر الآن</button>
    </div>
    <div class="btn-eq">
      <button class="btn btn-g" onclick="saveGradesRel()">💾 احفظ للجميع</button>
      <button class="btn btn-out" onclick="refreshGrelPanel()">↺ تراجع</button>
    </div>`;
}
function grelPanelRead(){
  const on=document.getElementById('grelOn'), at=document.getElementById('grelAt');
  return {on:on?on.checked:false, at:at?String(at.value||'').slice(0,16):'', force:GRADES_REL.force};
}
function grelPreview(){ setGradesRel(grelPanelRead()); refreshGrelPanel(); }
function refreshGrelPanel(){ const b=document.getElementById('grelPanel'); if(b)b.innerHTML=grelPanelHTML(); }
function grelForce(f){
  const c=grelPanelRead(); c.force=f||'';
  if(f&&!c.on)c.on=true;                 // «احجب الآن» بلا تفعيل لا معنى له
  setGradesRel(c); refreshGrelPanel();
  showToast(f?('✋ '+(f==='hide'?'حجب':'إظهار')+' يدوي — اضغط «احفظ للجميع» ليسري'):'↺ رجعنا للموعد — احفظ ليسري','i');
}
async function saveGradesRel(){
  const cfg=grelPanelRead();
  if(cfg.on&&!cfg.at&&!cfg.force){
    showToast('⚠️ حدّد موعداً للإعلان، أو استعمل «احجب الآن»','w'); return;
  }
  setGradesRel(cfg); refreshGrelPanel();
  showToast('جاري الحفظ...','i');
  try{
    const r=await callWrite('setSetting',{key:'GRADES_RELEASE',value:JSON.stringify(cfg)});
    if(r&&r.status!=='ok'&&r.ok!==true){showToast('تعذّر الحفظ'+(r.hint?' — '+r.hint:''),'e');return;}
    showToast(gradesHiddenNow()?'🔒 الدرجات محجوبة عن المتدربين الآن':'👁️ الدرجات ظاهرة للمتدربين','s');
  }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); }
}
window.grelPanelHTML=grelPanelHTML;window.grelPreview=grelPreview;window.refreshGrelPanel=refreshGrelPanel;
window.grelForce=grelForce;window.saveGradesRel=saveGradesRel;window.setGradesRel=setGradesRel;
/* لافتة للمتدرب تشرح «—» بدل أن يظنّها عطلاً أو صفراً */
function grelNoticeHTML(){
  if(typeof role!=='undefined'&&role!=='s')return '';
  if(!gradesHiddenNow())return '';
  const g=GRADES_REL;
  return `<div class="alert aw" style="margin-bottom:14px"><span class="aicon">🔒</span><div>
    <b>الدرجات لم تُعلَن بعد.</b> ${g.force==='hide'||!g.at?'ستظهر لك فور إعلانها من الإدارة.':`تُعلن: <b>${esc(grelFmt(g.at))}</b>.`}
    <div style="font-size:11.5px;color:var(--muted);margin-top:3px">موادك وغيابك وجدولك تظهر كالمعتاد.</div>
  </div></div>`;
}
window.grelNoticeHTML=grelNoticeHTML;
window.gradesHiddenNow=gradesHiddenNow;window.grelFmt=grelFmt;

function themePanelHTML(){
  const c=THEME_CFG, now=activeTheme();
  const row=k=>{
    const t=THEMES[k], on=!(c.off&&c.off[k]), live=(now===k);
    return `<div class="ccard" style="margin-bottom:8px;border-inline-start:4px solid ${live?'var(--acc-g)':'var(--border)'}">
      <div style="display:flex;align-items:center;gap:11px;flex-wrap:wrap">
        <span style="font-size:20px;line-height:1">${t.emo}</span>
        <div style="flex:1;min-width:140px">
          <div style="font-weight:700;font-size:13.5px">${esc(t.name)}${live?' <span class="pill pg" style="font-size:10px">فعّالة الآن</span>':''}</div>
          <div style="font-size:11.5px;color:var(--muted);margin-top:2px">${esc(themeNextDate(k))}</div>
        </div>
        <label style="display:flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer;margin:0">
          <input type="checkbox" class="thm-on" data-k="${k}" ${on?'checked':''} onchange="themePanelPreview()"> مفعّلة
        </label>
        <button class="btn btn-out btn-sm" onclick="themeForce('${jsq(k)}')">👁️ جرّبها الآن</button>
      </div></div>`;
  };
  return `<label style="display:flex;align-items:center;gap:9px;font-size:13.5px;font-weight:700;cursor:pointer;margin:0 0 12px">
      <input type="checkbox" id="thmMaster" aria-label="تفعيل ثيمات المناسبات" title="تفعيل ثيمات المناسبات" ${c.on?'checked':''} onchange="themePanelPreview()"> تفعيل ثيمات المناسبات
    </label>
    ${c.force?`<div class="alert aw" style="margin-bottom:12px"><span class="aicon">👁️</span>معاينة يدوية مفعّلة: <b>${esc((THEMES[c.force]||{}).name||c.force)}</b> — تبقى ظاهرة للجميع حتى تلغيها.
      <button class="btn btn-out btn-sm" style="margin-top:8px" onclick="themeForce('')">↺ ارجع للتلقائي</button></div>`:''}
    ${THEME_ORDER.map(row).join('')}
    <div class="btn-eq" style="margin-top:12px">
      <button class="btn btn-g" onclick="saveThemeCfg()">💾 احفظ للجميع</button>
      <button class="btn btn-out" onclick="refreshThemePanel()">↺ تراجع</button>
    </div>`;
}
function themePanelRead(){
  const off={};
  document.querySelectorAll('.thm-on').forEach(x=>{ if(!x.checked)off[x.dataset.k]=true; });
  const m=document.getElementById('thmMaster');
  return {on:m?m.checked:true, force:THEME_CFG.force, off};
}
function themePanelPreview(){ setThemeCfg(themePanelRead()); }   // معاينة فورية محلياً
function refreshThemePanel(){
  const box=document.getElementById('thmPanel'); if(box)box.innerHTML=themePanelHTML();
}
function themeForce(k){
  const c=themePanelRead(); c.force=k||'';
  setThemeCfg(c); refreshThemePanel();
  showToast(k?('👁️ معاينة: '+((THEMES[k]||{}).name||k)+' — احفظ ليراها الجميع'):'↺ رجعنا للتلقائي','i');
}
async function saveThemeCfg(){
  const cfg=themePanelRead();
  setThemeCfg(cfg); refreshThemePanel();
  showToast('جاري الحفظ...','i');
  const res=await callWrite('setSetting',{key:'THEME_CFG',value:JSON.stringify(cfg)});
  if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر الحفظ: '+attErrMsg(res.msg,res.hint)+' — الإعداد مطبَّق على جهازك فقط','e');return;}
  showToast('✅ انحفظ — يسري على الجميع عند دخولهم','s');
}
window.themePanelHTML=themePanelHTML;window.themePanelPreview=themePanelPreview;
window.refreshThemePanel=refreshThemePanel;window.themeForce=themeForce;
window.saveThemeCfg=saveThemeCfg;window.themeNextDate=themeNextDate;

function toggleTheme(){
  try{cssColorReset();}catch(e){}
  const body = document.body;
  const isLight = body.classList.contains('light-mode');
  if(isLight){
    body.classList.remove('light-mode');
    LS.setItem('bla_theme','dark');
    document.querySelectorAll('#themeBtn,#themeBtnLogin').forEach(b=>{if(b){b.innerHTML='🌙';b.title='الوضع الفاتح';}});
  } else {
    body.classList.add('light-mode');
    LS.setItem('bla_theme','light');
    document.querySelectorAll('#themeBtn,#themeBtnLogin').forEach(b=>{if(b){b.innerHTML='☀️';b.title='الوضع الداكن';}});
  }
}

// استرجاع الثيم
(function(){
  const saved = LS.getItem('bla_theme');
  if(saved === 'light'){
    document.body.classList.add('light-mode');
    document.addEventListener('DOMContentLoaded',()=>{
      document.querySelectorAll('#themeBtn,#themeBtnLogin').forEach(b=>{if(b)b.innerHTML='☀️';});
    });
  }
})();


// ===== GROUP DETAIL MODAL =====
function showGroupDetail(grp){
  const gs = students.filter(s=>s.grp===grp);
  const gc = allCourses.filter(c=>gs.some(s=>s.id===c.sid));
  const ga = avgPct(gc);
  
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.id='groupModal';
  overlay.innerHTML=`
    <div class="modal" style="max-width:620px;max-height:85vh;overflow-y:auto">
      <div class="modal-title">
        <div>
          <div style="font-size:16px;font-weight:700">📋 الشعبة ${esc(grp)}</div>
          <div style="font-size:12px;color:var(--muted);font-weight:400">${gs.length} متدرب · متوسط ${ga}%</div>
        </div>
        <button class="modal-close" onclick="document.getElementById('groupModal').remove()">✕</button>
      </div>
      <div class="gtable">
        <table>
          <thead><tr><th>الرقم</th><th>الاسم</th><th>التخصص</th><th>الجوال</th></tr></thead>
          <tbody>${gs.map(s=>`<tr onclick="document.getElementById('groupModal').remove();setTimeout(()=>showStudentDetail('${jsq(s.id)}'),100)" style="cursor:pointer">
            <td style="color:var(--muted)">${esc(s.id.toString())}</td><td>${esc(s.name)}</td>
            <td style="color:var(--muted);font-size:12px">${esc(s.spec||'—')}</td>
            <td style="color:var(--muted)">${esc(s.ph||'—')}</td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click',e=>{ if(e.target===overlay) overlay.remove(); });
}

// ربط البطاقات بالتنقل
document.addEventListener('click', function(e){
  const card = e.target && e.target.closest && e.target.closest('[data-nav]');
  if(card){
    /* 🧭 كل بطاقة مؤشر تفتح بيتها والتبويب الصحيح فيه.
       كانت بطاقة «المدربون» تفتح نافذة بقائمة أسماء — معلومة موجودة أصلاً
       في «التقارير»، والصفحة الحقيقية للمدربين صارت «الأشخاص › المدربون». */
    const target = card.dataset.nav, tab = card.dataset.tab||'';
    const KEY={accounts:'_accTab',manage_courses:'_mcTab',attlog:'_trkTab'}[target];
    if(KEY&&tab)window[KEY]=tab;
    showAPage(target, document.getElementById('sn-'+target));
  }
});

document.addEventListener('keydown',e=>{
  // النموذج نفسه يتكفّل بمفتاح Enter الآن (onsubmit) — إبقاء هذا كان يستدعي الدخول مرتين
  if(e.key==='Enter'&&document.getElementById('loginPage').style.display!=='none'
     && !e.target.closest('#loginForm')) doLogin();
});
