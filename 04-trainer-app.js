// ===== TRAINER APP =====
function buildTrainerApp(){
  const TPAGES=['home','news','attendance','grades','attlog','lesson','students','schedule','library','requests','alerts','attachments'];
  document.getElementById('sidebar').innerHTML=navHTML('t',TPAGES);
  buildMobNav('t',TPAGES);
  showTPage('home',null);
}

function showTPage(pg,el,opts){
  const prevPg=window._curPg&&window._curPg.r==='t'?window._curPg.pg:null;
  const samePage=(prevPg===pg);
  window._curPg={r:'t',pg:pg};
  if(el){document.querySelectorAll('.sitem').forEach(i=>i.className='sitem');el.className='sitem active at'}
  if(window._mobPages){window._mobPages.active=pg;} if(typeof setMobActive==='function')setMobActive(pg);
  const mc=document.getElementById('mcontent');
  const quiet=!!(opts&&opts.quiet);
  const sc=document.scrollingElement||document.documentElement;
  const keepY=(opts&&opts.keepScroll&&sc)?sc.scrollTop:null;
  const paint=()=>{try{
    mc.innerHTML=tPgs[pg]?tPgs[pg]():pageMissing(pg,"showTPage('home',null)");
    renderThemeRibbon();
    if(!quiet)animCards();
    if(currentLang==='en')translateNode(mc);
    if(keepY!=null&&sc)sc.scrollTop=keepY;
  }catch(err){pageErr(mc,err,()=>showTPage(pg,null));}};
  if(quiet){paint();return;}
  mc.innerHTML='<div class="empty"><div class="empty-icon">⏳</div>جاري التحميل...</div>';
  setTimeout(paint,10);
  if(typeof triggerPageSyncOnNav==='function')triggerPageSyncOnNav(pg,opts,samePage);
}
/* صفحة غير معروفة: كانت تُخرج '' فتبقى الشاشة بيضاء بلا تفسير ولا
   طريق للرجوع. الآن رسالة واضحة وزر يعيده لرئيسيته. */
function pageMissing(pg,home){
  return `<div class="empty"><div class="empty-icon">🧭</div>
    <div>هذه الصفحة غير متاحة لدورك</div>
    <div style="font-size:12px;color:var(--muted);margin-top:8px">${esc(String(pg||''))}</div>
    <div style="margin-top:14px"><button class="btn btn-b btn-sm" onclick="${home}">↩︎ الرجوع للرئيسية</button></div>
  </div>`;
}
window.pageMissing=pageMissing;
// عرض خطأ الصفحة بشكل واضح بدل ما تبقى فاضية «معلّقة»
function pageErr(mc,err,retry){
  try{console.error('page render error',err);}catch(_){}
  const msg=String((err&&err.message)||err||'خطأ غير معروف');
  mc.innerHTML='<div class="empty"><div class="empty-icon">⚠️</div>صار خطأ بسيط أثناء فتح الصفحة — جرّب إعادة المحاولة.'
    +'<br><span style="font-size:12px;color:var(--muted);direction:ltr;display:inline-block;margin-top:6px">'+esc(msg)+'</span>'
    +'<br><button class="btn btn-sm btn-b" style="margin-top:12px" onclick="__pgRetry()">🔄 إعادة المحاولة</button></div>';
  window.__pgRetry=function(){try{retry();}catch(e){pageErr(mc,e,retry);}};
}

/* ============ سجل التحضير — باني موحّد عالي الجودة (مدرب: عرض · أدمن: تعديل/حذف) ============ */
window._attFilter={q:'',course:'all'};
function atlDig(s){return String(s||'').replace(/[^0-9]/g,'');}
function atlFmtDate(v){const s=String(v||'').trim();const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(m)return s.slice(0,10);const d=new Date(s);return isNaN(d)?s:(String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear());}
function atlDnum(d){const m=String(d).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);return m?((m[3].length===2?'20'+m[3]:m[3])+m[2].padStart(2,'0')+m[1].padStart(2,'0')):'0';}
const _ATL_COLORS=['#1a7abf','#2ecc71','#9b59b6','#e67e22','#16a085','#2980b9','#8e44ad','#d35400'];
function atlColor(str){let h=0;const s=String(str||'');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return _ATL_COLORS[h%_ATL_COLORS.length];}
function atlInitials(name){const p=String(name||'').trim().split(/\s+/).filter(Boolean);return(((p[0]||'').charAt(0))+((p[1]||'').charAt(0)||'')).trim()||'؟';}
function atlDateBox(date){const m=String(date).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);const dd=m?m[1]:'—';const yy=m?(m[3].length===2?m[3]:m[3].slice(-2)):'';const AR=['','ينا','فبر','مار','أبر','ماي','يون','يول','أغس','سبت','أكت','نوف','ديس'];const mon=m?(AR[parseInt(m[2])]||''):'';return `<div class="atl-datebox"><div class="d">${dd}</div><div class="my">${mon} ${yy}</div></div>`;}
// تاريخ مبسّط بسطر واحد (لعرضه موسّطاً تحت اسم المادة)
function atlDateText(date){const m=String(date).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(!m)return String(date||'');const AR=['','يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];const yy=m[3].length===2?('20'+m[3]):m[3];return `${m[1]} ${AR[parseInt(m[2])]||''} ${yy}`;}
// تاريخ باسم اليوم (لعرض «أي يوم» داخل مجموعة المادة)
function atlDayFull(date){const m=String(date).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);const base=atlDateText(date);if(!m)return base;const yy=m[3].length===2?2000+parseInt(m[3]):parseInt(m[3]);const dt=new Date(yy,parseInt(m[2])-1,parseInt(m[1]));const wd=isNaN(dt.getTime())?'':dt.toLocaleDateString('ar-EG',{weekday:'long'});return (wd?wd+' · ':'')+base;}
/* ترشيح بالنصف المختار — يطبّق على الغياب والتحاضير معاً */
/* 🔎 النصف الجاري = الذي فيه مواد حالتها «حالي»، وإلا أحدث نصف معروف.
   ⚠️ كانت الصفحة تفتح على «كل الأنصاف» فتختلط أنصافُ سنواتٍ في بطاقة
   واحدة: «مشروع · ١٥ يوم» تجمع غياب نصفين. الافتراضي الآن النصف الجاري،
   والرجوع للسابق باختياره من القائمة. */
function currentHalf(){
  const live=new Map();
  (allCourses||[]).forEach(c=>{
    const h=String(c.half||'').trim(); if(!h||h==='غير محدد')return;
    if(!isActive(c.status))return;
    live.set(termKeyOf(h),h);
  });
  if(live.size){
    return [...live.values()].sort((a,b)=>termSortKey(b).localeCompare(termSortKey(a)))[0];
  }
  const all=allHalves();
  return all.length?all[0].raw:'';
}
window.currentHalf=currentHalf;
/* '' = لم يُختَر شيء بعد ⇒ النصف الجاري · '__all__' = كل الأنصاف صراحةً */
const TRK_ALL='__all__';
function trkHalf(){
  const v=window._trkHalf;
  if(v===TRK_ALL)return '';
  if(v===undefined||v===null||v==='')return currentHalf();
  return String(v);
}
window.TRK_ALL=TRK_ALL;
function inTrkHalf(t){
  const h=trkHalf(); if(!h)return true;
  return termKeyOf(t||'')===termKeyOf(h);
}
window.inTrkHalf=inTrkHalf;window.trkHalf=trkHalf;

/* ═══════════ 📋 الطلبات بالنصف المجزأ ═══════════
   الطلب يُكتب وفيه ترمه (العمود AD) منذ إنشائه، لكن الصفحة كانت تعرض
   كل الطلبات منذ أول يوم — فتتراكم طلبات أنصافٍ انتهت فوق طلبات اليوم.
   الافتراضي الآن النصف الجاري، ومختارٌ فوق الصفحة للرجوع لما مضى.
   ⚠️ طلبٌ بلا ترم (أُنشئ قبل العمود) يظهر دائماً حتى لا يختفي عمل قائم —
   و«🔗 ربط الطلبات بأنصافها» في الصيانة يملأ ترمه مرة واحدة. */
function reqHalf(){
  const v=window._reqHalf;
  if(v===TRK_ALL)return '';
  if(v===undefined||v===null||v==='')return currentHalf();
  return String(v);
}
function inReqHalf(r){
  const h=reqHalf(); if(!h)return true;
  const t=String((r&&r.term)||'').trim();
  if(!t)return true;                       // بلا ترم ⇒ لا نُخفيه
  return termKeyOf(t)===termKeyOf(h);
}
function reqNoTermCount(){
  return (requests||[]).filter(r=>!String(r.term||'').trim()).length;
}
/* مختار النصف فوق صفحة الطلبات */
function reqHalfPickerHTML(onchange){
  const halves=allHalves();
  if(halves.length<2&&!reqNoTermCount())return '';
  const cur=window._reqHalf, live=currentHalf();
  const sel=(cur===undefined||cur===null||cur==='')?termKeyOf(live):(cur===TRK_ALL?TRK_ALL:termKeyOf(cur));
  const n=reqNoTermCount();
  const opt=(val,lbl,on)=>`<option value="${esc(val)}" ${on?'selected':''}>${esc(lbl)}</option>`;
  return `<div class="half-pick" style="margin-bottom:12px">
    <label for="reqHalfSel">🗓️ النصف المجزأ</label>
    <select id="reqHalfSel" aria-label="اختيار النصف المجزأ للطلبات" onchange="window._reqHalf=this.value;${onchange}">
      ${halves.map(h=>opt(termKeyOf(h.raw),(termKeyOf(h.raw)===termKeyOf(live)?'🟢 ':'')+h.raw+(h.arc&&!h.live?' · مؤرشف':''),sel===termKeyOf(h.raw))).join('')}
      ${opt(TRK_ALL,'🗂️ كل الأنصاف',sel===TRK_ALL)}
    </select>
    ${n?`<span class="pill py" style="font-size:11px;align-self:center" title="طلبات أُنشئت قبل إضافة عمود الترم — تظهر في كل الأنصاف حتى تُربط">⚠️ ${n} بلا ترم</span>`:''}
  </div>`;
}
window.reqHalf=reqHalf;window.inReqHalf=inReqHalf;
function atlBuildSessions(scopeAll){
  const rows=(typeof absenceRows!=='undefined'&&Array.isArray(absenceRows))?absenceRows:[];
  const gk_=g=>{const d=String(g||'').replace(/[^0-9]/g,'');return d||String(g||'').replace(/\s+/g,' ').trim();};
  // ⭐ نطاق المدرب: فقط مواده هو بالاسم (+الشعبة) فقط. لا نطابق بالرمز إطلاقاً لأن الرمز
  //    قد يكون فارغاً أو مكرَّراً بين مواد مختلفة فيُظهر للمدرب مادة ليست له (مثل الإنجليزي).
  const mineCG=scopeAll?null:new Set(students.map(s=>cnk_(s.course)+'|'+gk_(s.grp)));
  const sessions=new Map();
  for(let i=1;i<rows.length;i++){
    const r=rows[i]; if(!atlDig(r[0]))continue;
    const cname=r[2]||'', codeR=r[3]||'', grpR=gk_(r[4]);
    if(!scopeAll){if(!mineCG.has(cnk_(cname)+'|'+grpR))continue;}
    const date=atlFmtDate(r[5]), grp=String(r[4]||'').trim(), term=String(r[7]||'').trim(), status=String(r[6]||'').trim();
    const key=date+'|'+cnk_(cname)+'|'+grp+'|'+term.replace(/\s+/g,'');
    if(!sessions.has(key))sessions.set(key,{date,course:cname,code:codeR,grp,term,students:[]});
    sessions.get(key).students.push({name:r[1]||'',sid:String(r[0]||''),code:codeR,status:status==='متأخر'?'متأخر':status==='حاضر'?'حاضر':'غائب'});
  }
  let list=[...sessions.values()];
  /* 👤 المرسل وتاريخ الإرسال: عمودان يُعرفان بعنوانيهما لا بموضعهما — إن لم يكتبهما
     الخادم فلا نعرض محتوى عمودٍ آخر على أنه اسم أو تاريخ. ويُعتمد أول إرسال للجلسة. */
  const hdr=(rows[0]||[]).map(h=>String(h||'').trim()), iBy=hdr.indexOf('المرسل'), iAt=hdr.indexOf('تاريخ الإرسال');
  if(iBy>-1||iAt>-1){
    const tms=v=>{const t=new Date(v).getTime();return isNaN(t)?0:t;};
    rows.slice(1).forEach(r=>{
      const S=sessions.get(atlFmtDate(r[5])+'|'+cnk_(r[2]||'')+'|'+String(r[4]||'').trim()+'|'+String(r[7]||'').replace(/\s+/g,''));
      const by=String(r[iBy]||'').trim(), at=String(r[iAt]||'').trim();
      if(S&&(by||at)&&(!S.by&&!S.at||tms(at)<tms(S.at))){S.by=by;S.at=at;}
    });
  }
  // مدرب المادة من سجل المقررات — يُعرض بصفته هذه حين لا يكون المرسل محفوظاً
  const own=new Map(), ok_=(c,g,t)=>cnk_(c)+'|'+gk_(g)+'|'+termKeyOf(t||'');
  (scopeAll?allCourses:students).forEach(c=>{const k=ok_(c.course,c.grp,c.half);if(c.trainer&&!own.has(k))own.set(k,String(c.trainer).trim());});
  list.forEach(s=>{s.owner=own.get(ok_(s.course,s.grp,s.term))||'';});
  // 🔎 النصف المختار وحده — «أشوف غيابات هذا النصف»
  if(trkHalf())list=list.filter(s=>inTrkHalf(s.term));
  list.sort((a,b)=>atlDnum(b.date).localeCompare(atlDnum(a.date)));
  return list;
}
function atlCss(){return `<style>
.atl-wrap{max-width:920px;margin:0 auto}
.atl-toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:16px}
.atl-search{flex:1;min-width:200px;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:12px;padding:0 14px;transition:border-color .2s}
.atl-search:focus-within{border-color:rgba(100,160,220,.4)}
.atl-search input{flex:1;background:transparent;border:none;outline:none;color:var(--text);font-family:inherit;font-size:14px;padding:12px 0}
.atl-select{background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:12px;color:var(--text);font-family:inherit;font-size:13px;padding:12px 14px;cursor:pointer;min-width:150px}
.atl-card{margin-bottom:12px;padding:16px 18px}
.atl-date-line{font-size:13px;font-weight:800;color:var(--blue);background:color-mix(in srgb,var(--brand-1) 10%,transparent);border:1px solid color-mix(in srgb,var(--brand-1) 28%,transparent);border-radius:9px;padding:4px 14px;display:inline-block;margin:0 auto}
.atl-card>summary .cc-name{font-size:16px}
.atl-card>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px}
.atl-card>summary::-webkit-details-marker{display:none}
.atl-chev{transition:transform .25s;color:var(--muted);font-size:13px;flex-shrink:0}
.atl-card[open]>summary .atl-chev{transform:rotate(180deg)}
.atl-datebox{display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,color-mix(in srgb,var(--brand-1) 18%,transparent),color-mix(in srgb,var(--brand-1) 5%,transparent));border:1px solid color-mix(in srgb,var(--brand-1) 22%,transparent);border-radius:12px;padding:7px 10px;min-width:56px;flex-shrink:0}
.atl-datebox .d{font-size:19px;font-weight:800;color:var(--acc-b);line-height:1}
.atl-datebox .my{font-size:10px;color:var(--muted);margin-top:3px;white-space:nowrap}
.atl-card .sent-line{justify-content:center}
.atl-avatar{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff;flex-shrink:0;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.atl-srow{display:flex;align-items:center;gap:10px;padding:9px 2px;border-bottom:1px solid var(--border)}
.atl-srow:last-child{border-bottom:none}
.atl-seg{display:inline-flex;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:9px;overflow:hidden}
.atl-seg button{border:none;background:transparent;color:var(--muted);font-family:inherit;font-size:11px;font-weight:700;padding:6px 12px;cursor:pointer;transition:.15s}
.atl-seg button:hover{color:var(--text)}
.atl-seg button.on-a{background:var(--red);color:#fff}
.atl-seg button.on-l{background:var(--gold);color:#3a2400}
.atl-seg button.on-p{background:var(--green);color:#062a15}
.atl-del{width:31px;height:31px;border-radius:8px;border:1px solid rgba(230,57,70,.3);background:rgba(230,57,70,.08);color:var(--acc-r);cursor:pointer;font-size:13px;display:flex;align-items:center;justify-content:center;transition:.15s}
.atl-del:hover{background:var(--red);color:#fff}
/* مجموعة المادة (المستوى الأول): المادة عنوان مستقل وبداخلها الأيام */
.atl-mat{margin-bottom:14px;padding:0;overflow:hidden}
.atl-mat>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:15px 18px;background:linear-gradient(135deg,color-mix(in srgb,var(--brand-1) 12%,transparent),color-mix(in srgb,var(--brand-1) 3%,transparent))}
.atl-mat>summary::-webkit-details-marker{display:none}
.atl-mat-name{flex:1;min-width:0;font-size:16px;font-weight:800;
  display:flex;align-items:center;gap:7px;flex-wrap:wrap}
/* ⚠️ min-width:auto على عنصر مرن يمنعه من الانكماش دون عرض محتواه،
   فالاسم الطويل يفيض خارج البطاقة على الجوال. */
.atl-mat-txt{min-width:0;overflow-wrap:anywhere;word-break:break-word}
/* الشعبة والنصف جنب اسم المادة — لأن البطاقة صارت لشعبةٍ ونصفٍ بعينهما */
.atl-mat-grp,.atl-mat-trm{font-size:10.5px;font-weight:700;border-radius:9px;padding:2px 9px;
  white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;min-width:0}
.atl-mat-grp{background:color-mix(in srgb,var(--acc-b) 15%,transparent);color:var(--acc-b);
  border:1px solid color-mix(in srgb,var(--acc-b) 30%,transparent)}
.atl-mat-trm{background:color-mix(in srgb,var(--acc-y) 13%,transparent);color:var(--acc-y);
  border:1px solid color-mix(in srgb,var(--acc-y) 28%,transparent)}
@media(max-width:640px){.atl-mat-name{font-size:14px;gap:5px}.atl-mat-grp,.atl-mat-trm{font-size:9.5px;padding:1px 7px}}
.atl-mat-badges{display:flex;gap:6px;align-items:center;flex-shrink:0}
.atl-mat[open]>summary .atl-chev{transform:rotate(180deg)}
.atl-mat-body{padding:12px 14px}
.atl-mat .atl-card{background:rgba(255,255,255,.02)}
.pill.pb{background:color-mix(in srgb,var(--brand-1) 18%,transparent);color:var(--acc-b)}
body.light-mode .pill.pb{background:color-mix(in srgb,var(--brand-1) 10%,transparent)}
</style>`;}
/* scopeAll: هل يرى جلسات كل المعهد (إداري) أم مواده فقط (مدرب)
   canEdit : هل يقدر يعدّل ويحذف — الاثنان كانا متغيّراً واحداً،
             فكان تمكين التعديل للمدرب يفتح له سجلات المعهد كله. */
function renderAttLog(scopeAll,canEdit,bare){
  if(canEdit===undefined)canEdit=scopeAll;
  const list=atlBuildSessions(scopeAll);
  window._attSessions=list; window._attEditable=canEdit; window._attScopeAll=scopeAll; window._attFilter={q:'',course:'all',grp:'all'};
  const editable=canEdit;
  const title=scopeAll?'إدارة سجل الغياب اليومي':'سجل الغياب اليومي';
  const subtitle=scopeAll?'استعرض وعدّل واحذف جلسات التحضير لكل المدربين':'كل جلسات التحضير التي سجّلتها — لموادك والمواد المكلَّف بها';
  const banner=bare?'':`<div class="banner"><div><div class="cc-name" style="font-size:19px">🗂️ ${title}</div><div class="bsub">${subtitle}</div></div>${editable?'<span class="pill pb">وضع الإدارة</span>':'<span class="pill pg">عرض</span>'}</div>`;
  if(!list.length)
    return atlCss()+`<div class="atl-wrap">${banner}<div class="empty"><div class="empty-icon">📭</div>ما فيه تحضيرات مسجّلة بعد<br><span style="font-size:12px">تظهر هنا فور تسجيل أي حضور</span></div></div>`;
  const totalAbs=list.reduce((n,s)=>n+s.students.filter(x=>x.status==='غائب').length,0);
  const totalLate=list.reduce((n,s)=>n+s.students.filter(x=>x.status==='متأخر').length,0);
  const courses=[...new Set(list.map(s=>s.course))].sort((a,b)=>String(a).localeCompare(String(b),'ar'));
  const gk2=g=>String(g||'').replace(/\.0$/,'').trim();
  const grps=[...new Set(list.map(s=>gk2(s.grp)).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const kpi=(icon,num,lbl,cls)=>`<div class="mcard ${cls}"><div style="font-size:20px">${icon}</div><div class="mnum" style="font-size:26px;font-weight:800;margin-top:4px">${num}</div><div class="mlbl">${lbl}</div></div>`;
  const kpis=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:12px;margin-bottom:18px">
    ${kpi('📘',courses.length,'المواد','mc-g')}${kpi('🏫',grps.length,'الشعب','mc-b')}${kpi('🗂️',list.length,'جلسة تحضير','mc-b')}${kpi('🚫',totalAbs,'إجمالي الغياب','mc-r')}${kpi('⏰',totalLate,'إجمالي التأخير','mc-y')}
  </div>`;
  const opts=['<option value="all">📘 كل المواد ('+courses.length+')</option>'].concat(courses.map(c=>`<option value="${esc(cnk_(c))}">${esc(c)}</option>`)).join('');
  const grpOpts=['<option value="all">🏫 كل الشعب ('+grps.length+')</option>'].concat(grps.map(g=>`<option value="${escAttr(g)}">شعبة ${esc(g)}</option>`)).join('');
  const toolbar=`<div class="atl-toolbar">
    <div class="atl-search"><span style="color:var(--muted)">🔍</span><input id="atlSearch" placeholder="ابحث باسم المتدرب أو رقمه أو المادة..." oninput="attlogFilter()"></div>
    <select id="atlGrp" class="atl-select" aria-label="تصفية بالشعبة" title="تصفية بالشعبة" onchange="attlogFilter()">${grpOpts}</select>
    <select id="atlCourse" class="atl-select" aria-label="تصفية بالمادة" title="تصفية بالمادة" onchange="attlogFilter()">${opts}</select>
    <button type="button" class="btn btn-b btn-sm" style="min-height:42px;padding:0 14px" onclick="printDailyAbsenceByCourse()">🖨️ طباعة كشف الغياب</button>
  </div>`;
  return atlCss()+`<div class="atl-wrap">${banner}${kpis}${toolbar}<div id="attlogBody">${attlogCards()}</div></div>`;
}
function attlogCards(){
  const list=window._attSessions||[]; const editable=window._attEditable;
  const f=window._attFilter||{q:'',course:'all'}; const q=String(f.q||'').trim();
  const gkF=g=>String(g||'').replace(/\.0$/,'').trim();
  const filtered=list.filter(s=>{
    if(f.course&&f.course!=='all'&&cnk_(s.course)!==f.course)return false;
    if(f.grp&&f.grp!=='all'&&gkF(s.grp)!==f.grp)return false;
    if(!q)return true;
    const qn=reqNrmName(q);
    if(reqNrmName(s.course).includes(qn))return true;
    return s.students.some(st=>reqNrmName(st.name).includes(qn)||String(st.sid).includes(q));
  });
  if(!filtered.length)return `<div class="empty"><div class="empty-icon">🔍</div>ما فيه نتائج مطابقة للبحث</div>`;
  // بطاقة يوم واحد (المستوى الثاني): التاريخ عنوانها، وتُفتح لعرض أسماء الغياب
  const dayCard=(s)=>{
    const si=list.indexOf(s);
    const absC=s.students.filter(x=>x.status==='غائب').length, lateC=s.students.filter(x=>x.status==='متأخر').length;
    let studs=s.students.map((st,i)=>({st,i})).sort((a,b)=>(a.st.status===b.st.status?0:a.st.status==='غائب'?-1:1));
    const courseMatch=q&&String(s.course).includes(q);
    if(q&&!courseMatch){const qn2=reqNrmName(q);studs=studs.filter(o=>reqNrmName(o.st.name).includes(qn2)||String(o.st.sid).includes(q));}
    const openAttr=q?' open':'';
    const rowsHtml=studs.map(o=>{
      const st=o.st, sti=o.i;   // اللون صار من avatarHTML (ثابت لكل اسم) أو من صورته
      const ctrl=editable?`<div class="atl-seg">
          <button class="${st.status==='حاضر'?'on-p':''}" onclick="event.stopPropagation();admAttSet(${si},${sti},'حاضر')">حاضر</button>
          <button class="${st.status==='متأخر'?'on-l':''}" onclick="event.stopPropagation();admAttSet(${si},${sti},'متأخر')">متأخر</button>
          <button class="${st.status==='غائب'?'on-a':''}" onclick="event.stopPropagation();admAttSet(${si},${sti},'غائب')">غائب</button>
        </div><button class="atl-del" title="حذف السجل" onclick="event.stopPropagation();admAttDelOne(${si},${sti})">🗑️</button>`
        :`<span class="pill ${st.status==='حاضر'?'pg':st.status==='متأخر'?'py':'pr'}">${esc(st.status)}</span>`;
      return `<div class="atl-srow">${avatarHTML(st,34,'atl-avatar')}
        <div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(st.name)}</div><div style="font-size:11px;color:var(--muted)">${esc(st.sid)}</div></div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">${ctrl}</div></div>`;
    }).join('')||'<div style="font-size:12px;color:var(--muted);padding:8px">لا توجد أسماء مطابقة</div>';
    const accent=absC>0?'cc-r':'cc-y';
    return `<details class="ccard atl-card ${accent}"${openAttr}>
      <summary style="flex-direction:column;align-items:stretch;text-align:center;gap:6px">
        <div class="atl-date-line" style="font-size:14px">📅 ${atlDayFull(s.date)}</div>
        ${(s.grp||s.term)?`<div class="cc-meta">${s.grp?`شعبة ${esc(String(s.grp).replace(/\.0$/,''))}`:''}${s.grp&&s.term?' · ':''}${s.term?esc(s.term):''}</div>`:''}
        ${(s.by||s.at)?sentLineHTML(s.by,lpSentAt(s.at),'المرسل','تاريخ الإرسال'):s.owner?sentLineHTML(s.owner,'','مدرب المادة',''):''}
        <div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap"><span class="pill pr">${absC} غياب</span>${lateC?`<span class="pill py">${lateC} تأخير</span>`:''}<span class="atl-chev">▾</span></div>
      </summary>
      <div style="margin-top:12px;border-top:1px solid var(--border);padding-top:4px">${rowsHtml}</div>
      ${editable?`<div class="btn-row" style="margin-top:12px;justify-content:flex-end"><button class="btn btn-sm" style="background:rgba(230,57,70,.12);color:var(--acc-r);border:1px solid rgba(230,57,70,.3)" onclick="admAttDelSession(${si})">🗑️ حذف هذا اليوم</button></div>`:''}
    </details>`;
  };
  // ⭐ المستوى الأول: تجميع حسب المادة — كل مادة عنوان مستقل وبداخلها كل الأيام
  const parseD=d=>{const m=String(d).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);return m?new Date((m[3].length===2?2000+ +m[3]:+m[3]),+m[2]-1,+m[1]).getTime():0;};
  /* 🔒 بطاقة لكل (مادة × شعبة × نصف).
     ⚠️ كان المفتاح اسم المادة وحده، فتجتمع «مشروع» لشعبة ١ وشعبة ٤ ومن
     نصفين مختلفين في بطاقة واحدة: «١٥ يوم» تخلط ما لا يُخلط، والغياب
     المعروض لا يخصّ شعبةً بعينها. */
  const gk2=g=>String(g||'').replace(/\.0$/,'').trim();
  // ⭐ توحيد البطاقة حسب المادة (لكي لا تتكرر نفس المادة عدة مرات لكل شعبة)
  const coursesMap=new Map();
  filtered.forEach(s=>{
    const ck=cnk_(s.course);
    if(!coursesMap.has(ck))coursesMap.set(ck,{ck,course:s.course,grps:new Set(),terms:new Set(),items:[]});
    const C=coursesMap.get(ck);
    if(gk2(s.grp))C.grps.add(gk2(s.grp));
    if(s.term)C.terms.add(String(s.term).trim());
    C.items.push(s);
  });
  window._atlSubGrp=window._atlSubGrp||{};
  return [...coursesMap.values()].sort((a,b)=>String(a.course).localeCompare(String(b.course),'ar')).map(C=>{
    const allItems=C.items.slice().sort((a,b)=>parseD(b.date)-parseD(a.date));
    const grpList=[...C.grps].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
    const activeSub=window._atlSubGrp[C.ck]||'all';
    const items=(activeSub==='all'||!C.grps.has(activeSub))?allItems:allItems.filter(s=>gk2(s.grp)===activeSub);
    const totAbs=items.reduce((a,s)=>a+s.students.filter(x=>x.status==='غائب').length,0);
    const totLate=items.reduce((a,s)=>a+s.students.filter(x=>x.status==='متأخر').length,0);
    const openG=(q||window._atlOpenCk===C.ck)?' open':'';
    const grpChips=grpList.map(g=>`<span class="atl-mat-grp">شعبة ${esc(g)}</span>`).join('');
    const termChips=[...C.terms].slice(0,2).map(t=>`<span class="atl-mat-trm" title="${escAttr(termParts(t).lbl)}">${esc(termShort(t))}</span>`).join('');
    const subTabs=grpList.length>1?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;padding-bottom:10px;border-bottom:1px dashed var(--border);align-items:center">
      <span style="font-size:11.5px;color:var(--muted);font-weight:700">تصفية الشعبة داخل المادة:</span>
      <button type="button" class="rep-tab ${activeSub==='all'?'on':''}" style="padding:4px 11px;font-size:11.5px" onclick="setAtlSubGrp('${jsq(C.ck)}','all')">الكل (${allItems.length} يوم)</button>
      ${grpList.map(g=>{
        const cnt=allItems.filter(s=>gk2(s.grp)===g).length;
        return `<button type="button" class="rep-tab ${activeSub===g?'on':''}" style="padding:4px 11px;font-size:11.5px" onclick="setAtlSubGrp('${jsq(C.ck)}','${jsq(g)}')">شعبة ${esc(g)} (${cnt} يوم)</button>`;
      }).join('')}
      <button type="button" class="btn btn-out btn-sm" style="margin-right:auto;font-size:11px;padding:4px 10px" onclick="printDailyAbsenceByCourse(trkHalf()?termKeyOf(trkHalf()):'__ALL__','${activeSub==='all'?'':jsq(activeSub)}','${jsq(C.ck)}')">🖨️ طباعة هذه المادة</button>
    </div>`:`<div style="display:flex;justify-content:flex-end;margin-bottom:10px"><button type="button" class="btn btn-out btn-sm" style="font-size:11px;padding:4px 10px" onclick="printDailyAbsenceByCourse(trkHalf()?termKeyOf(trkHalf()):'__ALL__','${grpList[0]||''}','${jsq(C.ck)}')">🖨️ طباعة كشف هذه المادة</button></div>`;
    return `<details class="ccard atl-mat"${openG}>
      <summary>
        <div class="atl-mat-name"><span class="atl-mat-txt">📘 ${esc(C.course)}</span>${grpChips}${termChips}</div>
        <div class="atl-mat-badges">${grpList.length>1?`<span class="pill pg">${grpList.length} شعب</span>`:''}<span class="pill pb">${items.length} يوم</span>${totAbs?`<span class="pill pr">${totAbs} غياب</span>`:''}${totLate?`<span class="pill py">${totLate} تأخير</span>`:''}<span class="atl-chev">▾</span></div>
      </summary>
      <div class="atl-mat-body">${subTabs}${items.map(dayCard).join('')}</div>
    </details>`;
  }).join('');
}
function setAtlSubGrp(ck,grp){
  window._atlSubGrp=window._atlSubGrp||{};
  window._atlSubGrp[ck]=grp;
  window._atlOpenCk=ck;
  const host=document.getElementById('attlogBody');
  if(host)host.innerHTML=attlogCards();
}
window.setAtlSubGrp=setAtlSubGrp;
function attlogFilter(){
  const q=(document.getElementById('atlSearch')||{}).value||'';
  const c=(document.getElementById('atlCourse')||{}).value||'all';
  const g=(document.getElementById('atlGrp')||{}).value||'all';
  window._attFilter={q:q,course:c,grp:g};
  const host=document.getElementById('attlogBody');
  if(host)host.innerHTML=attlogCards();
}
window.attlogFilter=attlogFilter;

/* ============ تحضير الدروس الإلكتروني (مدرب: تعبئة/إرسال · أدمن: استعراض) ============ */
const LP_CSS=`
.lp-chips{display:flex;flex-wrap:wrap;gap:6px}
/* بطاقة التحضير: الأزرار كانت flex-shrink:0 فتخنق العنوان في عمود بعرض 48px */
.lp-card{margin-bottom:10px}
.lp-card-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.lp-card-info{min-width:0;flex:1 1 auto}
.lp-card-info .cc-name{overflow-wrap:anywhere;line-height:1.6}
.lp-card-acts{display:flex;gap:6px;flex-shrink:0}
.lp-del{background:rgba(230,57,70,.12);color:var(--acc-r);border:1px solid rgba(230,57,70,.3)}
@media(max-width:700px){
  /* على الجوال: النص فوق والأزرار تحته بعرض كامل */
  .lp-card-row{flex-direction:column;gap:12px}
  .lp-card-acts{width:100%;flex-wrap:wrap}
  .lp-card-acts .btn{flex:1 1 auto;min-height:42px;justify-content:center}
  .lp-card-acts .lp-del{flex:0 0 54px}
}
.lp-chip{display:inline-flex;align-items:center;gap:6px;background:var(--card2,rgba(255,255,255,.04));border:1px solid var(--border);border-radius:9px;padding:6px 10px;font-size:12px;cursor:pointer;transition:.15s;user-select:none;min-height:38px}
.lp-chip input{width:20px;height:20px;accent-color:var(--blue);flex-shrink:0;cursor:pointer}
@media(max-width:820px){
  /* الإصبع تحتاج هدفاً أكبر من مربّع 19px */
  .lp-chip{min-height:44px;padding:8px 12px;font-size:12.5px}
  .lp-chip input{width:22px;height:22px}
}
.lp-chip:hover{border-color:rgba(100,160,220,.4)}
.lp-chip input{accent-color:#1a7abf}   /* الحجم محدَّد أعلاه — كان هذا يعيده لـ15px فيصعب لمسه */
.lp-in{width:100%;min-height:var(--ctl-h);padding:8px 13px;border-radius:var(--ctl-r);box-sizing:border-box;border:1px solid var(--border);background:var(--card2,rgba(255,255,255,.04));color:var(--text);font-family:inherit;font-size:14px}
/* صف التاريخ/الحصة/الشعبة — كان أربعة حقول في سطر واحد فينضغط حقلان إلى 50px */
.lp-srow{display:grid;grid-template-columns:1.4fr 1fr 1fr auto;gap:8px;margin-bottom:8px;align-items:center}
.lp-srow .lp-in{min-width:0}
.lp-srow>.btn{min-width:var(--ctl-h);min-height:var(--ctl-h);display:inline-flex;align-items:center;justify-content:center}
@media(max-width:700px){
  /* على الجوال: التاريخ سطر كامل، ثم الحصة والشعبة جنب بعض مع زر الحذف */
  .lp-srow{grid-template-columns:1fr 1fr auto;gap:8px;
    padding:10px;border:1px solid var(--border);border-radius:12px;background:rgba(255,255,255,.02)}
  .lp-srow .lp-sdate{grid-column:1 / -1}
  /* ‎#mcontent‎ في قاعدة الجوال العامة يحمل مُعرِّفاً فيغلب الأصناف —
     نُطابق نفس الوزن حتى يرتفع الحقل إلى ٤٤ مثل زرّ الحذف جنبه */
  #mcontent .lp-srow .lp-in,.lp-srow .lp-in{font-size:15px;padding:10px 12px;min-height:44px}
  #mcontent .lp-srow>.btn,.lp-srow>.btn{min-width:44px;min-height:44px}
}
.lp-lbl{display:block;font-size:13px;font-weight:700;margin-bottom:6px;color:var(--muted)}
.lp-gt{font-size:12px;font-weight:800;color:var(--acc-b);margin-bottom:6px}`;
function lpChk(cls,items,selected){
  const sel=new Set(String(selected||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean));
  return items.map(t=>`<label class="lp-chip"><input type="checkbox" class="${cls}" value="${esc(t)}" ${sel.has(t)?'checked':''}> ${esc(t)}</label>`).join('');
}
function lpFld(lbl,inner){return `<div style="margin-bottom:12px"><label class="lp-lbl">${lbl}</label>${inner}</div>`;}
// صف تاريخ/حصة/فصل في نموذج التحضير (متعدد التواريخ)
function lpSessionRowHtml(date,period,cls){
  return `<div class="lp-srow">
    <input type="date" class="lp-in lp-sdate" aria-label="تاريخ الدرس" title="تاريخ الدرس" value="${esc(date||'')}" style="color-scheme:light dark">
    <input class="lp-in lp-speriod" placeholder="الحصة" value="${esc(period||'')}">
    <input class="lp-in lp-scls" placeholder="الفصل/الشعبة" value="${esc(cls||'')}">
    <button class="btn btn-sm" style="background:rgba(230,57,70,.12);color:var(--acc-r);border:1px solid rgba(230,57,70,.3)" title="حذف" onclick="const wrap=this.closest('.lp-srow').parentElement;if(wrap&&wrap.querySelectorAll('.lp-srow').length>1)this.closest('.lp-srow').remove();else showToast('لازم تاريخ واحد على الأقل','w')">🗑️</button>
  </div>`;
}
function lpAddSession(){
  const c=document.getElementById('lp_sessions');
  const g=(document.getElementById('lp_grade')||{}).value||'';
  // يرث تاريخ آخر صفّ (أو اليوم) بدل تاريخ أسبوعٍ لم يعد موجوداً
  const rows=c?[...c.querySelectorAll('.lp-sdate')]:[];
  const last=rows.length?(rows[rows.length-1].value||''):'';
  if(c)c.insertAdjacentHTML('beforeend',lpSessionRowHtml(last||todayISO(),'',g));
}
// تفكيك التواريخ المخزّنة: "date~period~cls|date~period~cls" أو تاريخ مفرد قديم
function lpSessions(lp){
  const raw=String(lp.date||'');
  if(raw.indexOf('|')<0 && raw.indexOf('~')<0)
    return raw?[{date:raw,period:lp.period||'',cls:lp.grade||''}]:[];
  return raw.split('|').filter(Boolean).map(seg=>{const a=seg.split('~');return {date:a[0]||'',period:a[1]||'',cls:a[2]||''};});
}
function lpFmtDate(v){const s=String(v||'').trim();const m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${m[3]}/${m[2]}/${m[1]}`:s;}
window.lpAddSession=lpAddSession;
// تنسيق وقت الإرسال بشكل مقروء بدل نص التاريخ الخام من JS
function lpSentAt(v){
  let raw=String(v||'').trim(); if(!raw)return '';
  // اليوم أولاً (19/12/2026) — المتصفح يقرؤها بالشهر أولاً فيقلب التاريخ
  raw=raw.replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?=$|\D)/,(_,d,m,y)=>`${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`);
  const dayOnly=/^\d{4}-\d{2}-\d{2}$/.test(raw);          // بلا وقت ⇒ لا نعرض ساعةً لم تُسجَّل
  const d=new Date(dayOnly?raw+'T00:00:00':raw);
  if(isNaN(d.getTime()))return raw.length>28?raw.slice(0,28)+'…':raw;
  const D=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][d.getDay()];
  const two=n=>String(n).padStart(2,'0');
  if(dayOnly)return `${D} ${two(d.getDate())}/${two(d.getMonth()+1)}/${d.getFullYear()}`;
  let h=d.getHours(); const am=h<12?'ص':'م'; h=h%12||12;
  return `${D} ${two(d.getDate())}/${two(d.getMonth()+1)}/${d.getFullYear()} · ${h}:${two(d.getMinutes())} ${am}`;
}
/* 🚫 المسودة ملكُ صاحبها وحده: لم تُرسَل، فلا تُعرض للإدارة ولا تُعدّ
   ولا تُعتمد. كل قارئٍ إداريّ يمرّ من admPreps() وحده — كان ثلاثة
   قُرّاءٍ يقرؤون lessonPreps مباشرةً (البطاقات، البحث، عدّاد التبويب)
   فظهرت المسودة للإدارة وإن رشّحتها الصفحة في مكانٍ واحد. */
function prepIsDraft(lp){return String((lp&&lp.prepStatus)||'').replace(/\s+/g,'').trim()==='مسودة';}
function admPreps(){return (lessonPreps||[]).filter(x=>inTrkHalf(x.term)&&!prepIsDraft(x));}
window.prepIsDraft=prepIsDraft; window.admPreps=admPreps;
function prepStatusPill(lp){
  const st=lp.prepStatus||'مرسل للإدارة';
  if(st==='مغلق بنهاية النصف')return '<span class="pill py">مغلق ومؤرشف</span>';
  if(st==='مسودة')return '<span class="pill" style="background:rgba(150,150,150,.16);color:var(--muted);border:1px solid var(--border)">💾 مسودة — لم تُرسل</span>';
  if(st==='مرسل للإدارة')return '<span class="pill pb">مرسل للإدارة</span>';
  return '<span class="pill" style="background:rgba(150,150,150,.12);color:var(--muted);border:1px solid var(--border)">'+esc(st)+' · سجل تاريخي</span>';
}
/* 👤 الاسم الكامل للمرسل: من دليل المدربين برقمه، وإلا الاسم المحفوظ مع التحضير. */
function lpSender(lp){
  const id=atlDig(lp&&lp.tid);
  const hit=id?(trainersDB||[]).find(t=>atlDig(t.id)===id):null;
  return String((hit&&hit.name)||(lp&&lp.tname)||'').trim();
}
/* وقت الإرسال الفعلي — والمسودة وقت حفظها. */
function lpWhen(lp){
  const parts=String(lp.sentAt||'').split(' · عُدّل ');     // الخادم يُلحق كل تعديل بعد التاريخ الأول
  return lpSentAt(prepIsDraft(lp)?parts[parts.length-1]:(lp.submittedAt||parts[0]));
}
function sentLineHTML(name,when,lblName,lblWhen){
  return `<div class="cc-meta sent-line">${name?`<span>👤 ${lblName}: <b>${esc(name)}</b></span>`:''}${when?`<span>🕔 ${lblWhen}: <b>${esc(when)}</b></span>`:''}</div>`;
}
window.lpSender=lpSender;
function lessonCard(lp,showTrainer,canDelete){
  const closed=lp.prepStatus==='مغلق بنهاية النصف', editable=canDelete&&!closed;
  return `<div class="ccard lp-card ${lp.prepStatus==='معتمد'?'cc-g':lp.prepStatus==='مصعد للمدير'?'cc-r':''}">
    <div class="lp-card-row">
      <div class="lp-card-info"><div class="cc-name">📚 ${esc(lp.material||'—')}${lp.topic?` — ${esc(lp.topic)}`:''}</div>
        ${(()=>{const ss=lpSessions(lp);const first=ss[0]?lpFmtDate(ss[0].date):'—';const more=ss.length>1?` (+${ss.length-1} تاريخ)`:'';return `<div class="cc-meta">${lp.grade?`شعبة ${esc(lp.grade)} · `:''}📅 ${esc(first)}${more}</div>`;})()}
        ${prepIsDraft(lp)?sentLineHTML(lpSender(lp),lpWhen(lp),'المدرب','تاريخ الحفظ'):sentLineHTML(lpSender(lp),lpWhen(lp)||'غير مسجّل','المرسل','تاريخ الإرسال')}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px">${prepStatusPill(lp)}</div>
        ${lp.reviewer?`<div class="cc-meta">المراجع: ${esc(lp.reviewer)}${lp.reviewedAt?' · '+esc(lpSentAt(lp.reviewedAt)):''}</div>`:''}
        ${lp.reviewNote?`<div style="font-size:12px;color:var(--acc-y);margin-top:5px">📌 ${esc(lp.reviewNote)}</div>`:''}
        ${lp.execution?`<div style="font-size:12px;color:${lp.prepStatus==='معتمد'?'var(--acc-g)':'var(--acc-y)'};margin-top:5px">✓ ${esc(lp.execution)}</div>`:''}
      </div>
      <div class="lp-card-acts">
        <button class="btn btn-sm btn-b" onclick="viewLessonPrep('${jsq(lp.id)}')">👁️ عرض/طباعة</button>
        ${(editable&&prepIsDraft(lp))?`<button class="btn btn-sm btn-b" onclick="sendDraftPrep('${jsq(lp.id)}')" title="يرسلها للإدارة كما هي">📤 إرسال الآن</button>`:''}
        ${editable?`<button class="btn btn-sm btn-out" onclick="editLessonPrep('${jsq(lp.id)}')">✏️ تعديل</button>`:''}
        ${editable?`<button class="btn btn-sm lp-del" onclick="delLessonPrep('${jsq(lp.id)}')">🗑️</button>`:''}
      </div>
    </div></div>`;
}
/* 🚫 أُزيلت lpNextWeekStart: ما عاد النموذج يسأل عن بداية أسبوع. */
// شعب المادة المختارة فقط — لا تخلط شعب بقية المواد في تحضير المدرب.
function myTaughtGroupsForCourse(material){
  const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const target=nrm(material), me=meName(), set=new Set();
  (students||[]).filter(s=>isActive(s.status)&&nrm(s.course)===target).forEach(s=>{if(s.grp)set.add(String(s.grp));});
  for(const g in (schedule||{}))for(const sl in (schedule[g]||{})){
    const c=schedule[g][sl];
    if(c&&nrm(c.course)===target&&schHasTrainer(c.trainer,me)&&g)set.add(String(g));
  }
  return [...set].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
}
function lpGradeChanged(){
  const g=String((document.getElementById('lp_grade')||{}).value||'');
  document.querySelectorAll('#lp_sessions .lp-scls').forEach(x=>{x.value=g;});
}
function lpCourseChanged(){
  const mat=String((document.getElementById('lp_material')||{}).value||'');
  const grade=document.getElementById('lp_grade');if(!grade)return;
  const groups=myTaughtGroupsForCourse(mat), selected=groups.length===1?groups[0]:'';
  grade.innerHTML='<option value="">— اختر الشعبة —</option>'+groups.map(g=>`<option value="${escAttr(g)}" ${g===selected?'selected':''}>${esc(g)}</option>`).join('');
  lpGradeChanged();
}
/* 🚫 أُزيلت lpDateInWeek: ما عاد للتحضير أسبوعٌ تُقاس عليه الحصص. */
function lessonFormPage(){
  const myCourses=myTaughtCourses().map(x=>x.course);
  const myGrps=myTaughtGroupsForCourse(myCourses[0]||'');
  const defaultGrp=myGrps.length===1?myGrps[0]:'';
  /* 🚫 أُزيل حقل «بداية الأسبوع»: ما عاد التحضير مقيّداً بأسبوع. أول
     صفّ تاريخٍ يبدأ باليوم، والأسبوع يُشتق لاحقاً من أبكر حصة. */
  const dv=todayISO(), prepTerm=currentHalf()||'';
  const mine=lessonPreps||[];
  /* المسودة ليست «مُرسلاً»: تُعدّ وتُعرض على حِدة في عدّاد الترويسة. */
  const drafts=mine.filter(prepIsDraft);
  const sentPreps=mine.filter(x=>!prepIsDraft(x));
  const banner=`<div class="banner"><div><div class="cc-name" style="font-size:19px">📝 تحضير الدروس</div><div class="bsub">عبّئ نموذج التحضير وأرسله للإدارة — وتقدر تطبعه</div></div><span class="pill pb">${sentPreps.length} تحضير مُرسل</span>${drafts.length?`<span class="pill" style="background:rgba(150,150,150,.16);color:var(--muted);border:1px solid var(--border)">💾 ${drafts.length} مسودة</span>`:''}</div>`;
  const form=termIsLocked(prepTerm)?`<div class="ccard cc-y" style="padding:18px"><div class="cc-name">🔒 التحضير مغلق لهذا النصف</div><div class="alert aw" style="margin-top:10px"><span class="aicon">🏁</span>انتهى النصف المجزأ ولا يمكن تقديم تحاضير؛ تفتح مع بداية النصف التالي</div></div>`:`<div class="ccard" style="padding:18px">
    <div class="alert ab" style="margin-bottom:12px"><span class="aicon">🗓️</span>تحضير أسبوعي موحد — يعتمده المشرف بعد ربطه بحضور الحصص.</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
      ${lpFld('المادة',`<select id="lp_material" class="lp-in" aria-label="المادة" title="المادة" onchange="lpCourseChanged()">${myCourses.map(c=>`<option>${esc(c)}</option>`).join('')||'<option></option>'}</select>`)}
      ${lpFld('الفرع/التخصص',`<input id="lp_branch" class="lp-in" placeholder="اختياري">`)}
      ${lpFld('الصف/الشعبة',`<select id="lp_grade" class="lp-in" aria-label="الصف" title="الصف" onchange="lpGradeChanged()"><option value="">— اختر الشعبة —</option>${myGrps.map(g=>`<option value="${escAttr(g)}" ${g===defaultGrp?'selected':''}>${esc(g)}</option>`).join('')}</select>`)}
    </div>
    ${lpFld('التواريخ والحصص <span style="font-weight:400;color:var(--muted)">(تتبع الشعبة الأساسية)</span>',
      `<div id="lp_sessions">${lpSessionRowHtml(dv,'',defaultGrp)}</div>
       <button class="btn btn-sm btn-out" onclick="lpAddSession()" style="margin-top:4px">➕ إضافة تاريخ</button>`)}
    ${lpFld('موضوع الدرس',`<input id="lp_topic" class="lp-in" aria-label="موضوع الدرس" title="موضوع الدرس">`)}
    ${lpFld('نواتج التعلم (الأهداف الإجرائية)',`<textarea id="lp_outcomes" rows="3" class="lp-in" placeholder="اكتب كل هدف في سطر"></textarea>`)}
    ${lpFld('التمهيد',`<textarea id="lp_intro" rows="2" class="lp-in" aria-label="التمهيد" title="التمهيد"></textarea>`)}
    ${lpFld('عرض الدرس',`<textarea id="lp_present" rows="6" class="lp-in" aria-label="عرض الدرس" title="عرض الدرس"></textarea>`)}
    ${lpFld('التقويم',`<textarea id="lp_eval" rows="2" class="lp-in" aria-label="التقويم" title="التقويم"></textarea>`)}
    ${lpFld('الواجب المنزلي',`<textarea id="lp_homework" rows="2" class="lp-in" aria-label="الواجب المنزلي" title="الواجب المنزلي"></textarea>`)}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:6px">
      <div><div class="lp-gt">أساليب التعليم والتعلم</div><div class="lp-chips">${lpChk('lp-m',LP_METHODS)}</div></div>
      <div><div class="lp-gt">مصادر التعلم</div><div class="lp-chips">${lpChk('lp-s',LP_SOURCES)}</div></div>
      <div><div class="lp-gt">الوسائل التعليمية</div><div class="lp-chips">${lpChk('lp-w',LP_MEDIA)}</div></div>
      <div><div class="lp-gt">الأنشطة</div><div class="lp-chips">${lpChk('lp-a',LP_ACTS)}</div></div>
    </div>
    <div class="btn-row" style="margin-top:16px">
      <button class="btn btn-b" onclick="submitLessonPrep()">📤 إرسال للإدارة</button>
      <button class="btn btn-g" onclick="submitLessonPrep(true)" title="يحفظه باسمك بلا أن يصل الإدارة — ترجع له وتكمله وترسله متى شئت">💾 حفظ كمسودة</button>
      <button class="btn btn-out" onclick="printLessonPrepForm()">🖨️ نموذج فارغ للطباعة</button>
    </div>
  </div>`;
  const list=(drafts.length?`<div class="stitle" style="margin-top:22px">💾 مسودّاتي (${drafts.length}) <span style="font-weight:400;color:var(--muted);font-size:11px">— محفوظة عندك ولم تصل الإدارة</span></div>`+drafts.map(lp=>lessonCard(lp,false,true)).join(''):'')
    +(sentPreps.length?`<div class="stitle" style="margin-top:22px">تحاضيري المُرسلة (${sentPreps.length})</div>`+sentPreps.map(lp=>lessonCard(lp,false,true)).join('')
      :(drafts.length?'':`<div class="empty" style="margin-top:20px"><div class="empty-icon">📭</div>ما أرسلت أي تحضير بعد</div>`));
  return `<style>${LP_CSS}</style>`+banner+form+list;
}
function adminLessonsPage(bare){
  // 🔎 النصف المختار وحده — تحاضير هذا النصف لا كل ما في الورقة
  /* 🚫 المسودة لم تُرسَل — لا تظهر للإدارة إطلاقاً. */
  const list=admPreps();
  const received=list.filter(x=>x.prepStatus==='مرسل للإدارة').length;
  const banner=bare?'':`<div class="banner"><div><div class="cc-name" style="font-size:19px">📚 تحاضير المدربين</div><div class="bsub">يصل التحضير مباشرةً بعد إرساله · الإغلاق والأرشفة في نهاية النصف</div></div><span class="pill pb">${received} مرسل للإدارة</span></div>`;
  if(!list.length)return `<style>${LP_CSS}</style>`+banner+`<div class="empty" style="margin-top:20px"><div class="empty-icon">📭</div>${trkHalf()?'ما فيه تحاضير في هذا النصف':'ما وصل أي تحضير بعد'}</div>`;
  const trainers=[...new Set(list.map(lpSender).filter(Boolean))];
  const opts=['<option value="all">كل المدربين</option>'].concat(trainers.map(t=>`<option value="${esc(t)}">${esc(t)}</option>`)).join('');
  const toolbar=`<div class="ctl-row">
    <input id="lpSearch" class="lp-in" style="flex:1 1 220px" placeholder="🔍 ابحث بالمادة أو الموضوع أو المدرب..." oninput="admLessonsFilter()">
    <select id="lpTrainer" class="lp-in" aria-label="تصفية بالمدرب" title="تصفية بالمدرب" style="flex:0 1 220px" onchange="admLessonsFilter()">${opts}</select>
    <button class="btn btn-out" id="lpAllBtn" data-open="0" onclick="lpToggleAll(this.dataset.open!=='1')">▾ افتح الكل</button>
  </div>`;
  return `<style>${LP_CSS}</style>`+banner+toolbar+`<div id="lessonsBody">${admLessonsCards()}</div>`;
}
function admLessonsCards(){
  const q=String((document.getElementById('lpSearch')||{}).value||'').trim();
  const tf=String((document.getElementById('lpTrainer')||{}).value||'all');
  let list=admPreps();
  if(tf&&tf!=='all')list=list.filter(x=>lpSender(x)===tf);
  if(q)list=list.filter(x=>[x.material,x.topic,lpSender(x),x.grade].some(v=>String(v||'').includes(q)));
  if(!list.length)return `<div class="empty"><div class="empty-icon">🔍</div>ما فيه نتائج مطابقة</div>`;
  /* 🔒 مجموعة لكل (مادة × صف × نصف) — كما في سجل الغياب.
     ⚠️ كان التجميع باسم المادة وحده، فتحاضير شعبتين أو نصفين تُعدّ
     مجموعةً واحدة: «الرياضيات · ١٠ تحضير» وهي لصفوف وأنصاف مختلفة. */
  const gk3=g=>String(g||'').replace(/\.0$/,'').trim();
  const groups=new Map();
  list.forEach(lp=>{
    const m=String(lp.material||'—').trim()||'—';
    const k=m+'|'+gk3(lp.grade)+'|'+termKeyOf(lp.term||'');
    if(!groups.has(k))groups.set(k,{mat:m,grp:gk3(lp.grade),term:String(lp.term||'').trim(),items:[]});
    groups.get(k).items.push(lp);
  });
  return [...groups.values()].sort((a,b)=>
      String(a.mat).localeCompare(String(b.mat),'ar')
      || String(a.grp).localeCompare(String(b.grp),'ar',{numeric:true})
      || termSortKey(b.term).localeCompare(termSortKey(a.term))
    ).map(g=>{
    const m=g.mat, items=g.items;
    return `<div style="margin-bottom:14px;border:1px solid var(--border);border-radius:12px;overflow:hidden;background:var(--card,rgba(255,255,255,.02))">
      <div role="button" tabindex="0" aria-expanded="false" onclick="lpToggleGroup(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();lpToggleGroup(this)}" style="display:flex;align-items:center;gap:10px;padding:13px 16px;cursor:pointer;background:rgba(106,184,247,.08);border-bottom:1px solid var(--border)">
        <span class="lp-chev" style="color:var(--acc-b);font-size:13px">▸</span>
        <span style="font-weight:700;font-size:15px;color:var(--acc-b)">📚 ${esc(m)}</span>
        ${g.grp?`<span class="atl-mat-grp">صف ${esc(g.grp)}</span>`:''}
        ${g.term?`<span class="atl-mat-trm" title="${escAttr(termParts(g.term).lbl)}">${esc(termShort(g.term))}</span>`:''}
        <span class="pill pb" style="margin-inline-start:auto;font-size:11px">${items.length} تحضير</span>
      </div>
      <div hidden style="padding:12px">${items.map(lp=>lessonCard(lp,true,true)).join('')}</div>
    </div>`;
  }).join('');
}
function lpToggleGroup(head){
  const b=head.nextElementSibling; if(!b)return;
  b.hidden=!b.hidden;
  head.setAttribute('aria-expanded', b.hidden?'false':'true');
  const c=head.querySelector('.lp-chev'); if(c)c.textContent=b.hidden?'▸':'▾';
}
function lpToggleAll(open){
  document.querySelectorAll('#lessonsBody [aria-expanded]').forEach(h=>{
    const b=h.nextElementSibling; if(!b)return;
    b.hidden=!open; h.setAttribute('aria-expanded',open?'true':'false');
    const c=h.querySelector('.lp-chev'); if(c)c.textContent=open?'▾':'▸';
  });
  const t=document.getElementById('lpAllBtn');
  if(t){ t.dataset.open=open?'1':'0'; t.textContent=open?'▸ اقفل الكل':'▾ افتح الكل'; }
}
window.lpToggleGroup=lpToggleGroup; window.lpToggleAll=lpToggleAll;
function admLessonsFilter(){const h=document.getElementById('lessonsBody');if(h)h.innerHTML=admLessonsCards();const t=document.getElementById('lpAllBtn');if(t){t.dataset.open='0';t.textContent='▾ افتح الكل';}}
/* 📤 إرسال مسودة محفوظة كما هي — بلا فتح النموذج من جديد. */
async function sendDraftPrep(id){
  const lp=(lessonPreps||[]).find(x=>String(x.id)===String(id));
  if(!lp){showToast('ما لقيت المسودة','w');return;}
  if(lp.prepStatus!=='مسودة'){showToast('هذا التحضير مُرسَل أصلاً','i');return;}
  if(!confirm('إرسال المسودة للإدارة كما هي؟\n'+(lp.material||'')+(lp.grade?' · شعبة '+lp.grade:'')))return;
  const sess=lpSessions(lp);
  const obj={id:lp.id,material:lp.material,branch:lp.branch||'',grade:lp.grade,
    date:sess.map(x=>[x.date,x.period||'',x.cls||''].join('~')).join('|'),period:'',
    weekStart:lp.weekStart||'',term:lp.term||currentHalf()||'',
    topic:lp.topic||'',outcomes:lp.outcomes||'',intro:lp.intro||'',present:lp.present||'',
    eval:lp.eval||'',homework:lp.homework||'',methods:lp.methods||'',sources:lp.sources||'',
    media:lp.media||'',activities:lp.activities||'',draft:false};
  showToast('جاري الإرسال...','i');
  try{
    const res=await callWrite('saveLessonPrep',obj);
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر الإرسال: '+attErrMsg(res.msg,res.hint),'e');return;}
    showToast('✅ تم إرسال التحضير للإدارة','s');
    await loadLessonPreps();
    showTPage('lesson',document.getElementById('sn-lesson'));
  }catch(e){showToast('تعذّر الإرسال — جرب مرة أخرى','e');}
}
window.sendDraftPrep=sendDraftPrep;
/* draft=true ⇒ حفظٌ بلا إرسال: يبقى عند صاحبه ولا يصل الإدارة. */
async function submitLessonPrep(draft){
  const g=id=>String((document.getElementById(id)||{}).value||'').trim();
  const chk=cls=>[...document.querySelectorAll('.'+cls+':checked')].map(x=>x.value).join('، ');
  // اجمع التواريخ المتعددة وسلسلها في حقل واحد: date~period~cls|...
  const sess=[...document.querySelectorAll('#lp_sessions .lp-srow')].map(r=>({
    date:(r.querySelector('.lp-sdate')||{}).value||'',
    period:((r.querySelector('.lp-speriod')||{}).value||'').trim(),
    cls:((r.querySelector('.lp-scls')||{}).value||'').trim()
  })).filter(x=>x.date||x.period||x.cls);
  const serial=sess.map(x=>[x.date,x.period,x.cls].join('~')).join('|');
  /* الأسبوع يُشتق من أبكر حصة — يبقى العمود مفيداً للتجميع والأرشفة
     بلا أن يُطالَب المدرّب بإدخاله. */
  const _wk=sess.map(x=>x.date).filter(Boolean).sort()[0]||'';
  const obj={material:g('lp_material'),branch:g('lp_branch'),grade:g('lp_grade'),date:serial,period:'',weekStart:_wk,term:currentHalf()||'',topic:g('lp_topic'),outcomes:g('lp_outcomes'),intro:g('lp_intro'),present:g('lp_present'),eval:g('lp_eval'),homework:g('lp_homework'),methods:chk('lp-m'),sources:chk('lp-s'),media:chk('lp-w'),activities:chk('lp-a')};
  /* 🚫 المدرّب يرسل كما يشاء: الإلزامي ما يربط التحضير بشيء حقيقي فقط. */
  if(!obj.material||!obj.grade||!obj.date){showToast('أكمل المادة والشعبة وتاريخاً واحداً على الأقل','w');return;}
  if(sess.some(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x.date))){showToast('كل حصة تحتاج تاريخاً صحيحاً','w');return;}
  if(termIsLocked(obj.term)){showToast('انتهى النصف المجزأ ولا يمكن تقديم تحاضير','w');return;}
  obj.draft=!!draft;
  showToast(draft?'جاري الحفظ...':'جاري الإرسال...','i');
  try{
    // 🔁 معرّف من العميل — إعادة المحاولة بعد تأخّر الرد لا ترفع التحضير مرتين
    if(!obj.id&&!obj.newId)obj.newId='LP-'+Date.now()+'-'+Math.floor(Math.random()*1000);
    const res=await callWrite('saveLessonPrep',obj);
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر '+(draft?'الحفظ':'الإرسال')+': '+attErrMsg(res.msg,res.hint),'e');return;}
    showToast(draft?'💾 حُفظ كمسودة — ترجع له وتكمله وترسله متى شئت':'✅ تم إرسال التحضير للإدارة','s');
    await loadLessonPreps();
    showTPage('lesson',document.getElementById('sn-lesson'));
  }catch(e){showToast('تعذّر الإرسال — جرب مرة أخرى','e');}
}
async function delLessonPrep(id){
  if(!confirm('حذف هذا التحضير نهائياً؟'))return;
  showToast('جاري الحذف...','i');
  try{
    const res=await jsonpCall({action:'deleteLessonPrep',data:JSON.stringify({id:id})});
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر الحذف: '+attErrMsg(res.msg,res.hint),'e');return;}
    lessonPreps=lessonPreps.filter(x=>String(x.id)!==String(id)); // تحديث فوري
    showToast('✅ تم الحذف','s');
    if(user&&user.role==='a')showAPage('lessons',document.getElementById('sn-lessons'));
    else showTPage('lesson',document.getElementById('sn-lesson'));
    loadLessonPreps().catch(()=>{}); // مزامنة صامتة
  }catch(e){showToast('تعذّر الحذف — جرب مرة أخرى','e');}
}
function viewLessonPrep(id){
  const lp=lessonPreps.find(x=>String(x.id)===String(id));
  if(!lp){showToast('التحضير غير موجود','w');return;}
  openReport(buildLessonDoc(lp));
}
// ✏️ نافذة تعديل التحضير (للإداري ولصاحب التحضير) — معرّفات مستقلة تجنّباً للتكرار
function editLessonPrep(id){
  const lp=lessonPreps.find(x=>String(x.id)===String(id));
  if(!lp){showToast('التحضير غير موجود','w');return;}
  const sessions=lpSessions(lp);
  const sessRows=(sessions.length?sessions:[{date:'',period:'',cls:lp.grade||''}]).map(s=>lpSessionRowHtml(s.date,s.period,s.cls)).join('');
  document.getElementById('lpEditModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='lpEditModal';
  ov.innerHTML=`<div class="modal-box" style="max-width:640px;width:100%;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:18px;padding:20px;max-height:90vh;overflow-y:auto">
    <style>${LP_CSS}</style>
    <div class="modal-title" style="display:flex;align-items:center;margin-bottom:14px">✏️ تعديل التحضير${lpSender(lp)?` — ${esc(lpSender(lp))}`:''}
      <button class="modal-close" style="margin-inline-start:auto;background:none;border:none;color:var(--muted);font-size:20px;cursor:pointer" onclick="this.closest('.modal-overlay').remove()">✕</button>
    </div>
    <input type="hidden" id="e_id" value="${escAttr(lp.id)}">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">
      ${lpFld('المادة',`<input id="e_material" class="lp-in" value="${escAttr(lp.material)}">`)}
      ${lpFld('الفرع/التخصص',`<input id="e_branch" class="lp-in" value="${escAttr(lp.branch)}">`)}
      ${lpFld('الصف/الشعبة',`<input id="e_grade" class="lp-in" value="${escAttr(lp.grade)}">`)}
    </div>
    ${lpFld('التواريخ والحصص',`<div id="e_sessions">${sessRows}</div><button class="btn btn-sm btn-out" type="button" onclick="document.getElementById('e_sessions').insertAdjacentHTML('beforeend', lpSessionRowHtml('','',''))" style="margin-top:4px">➕ إضافة تاريخ</button>`)}
    ${lpFld('موضوع الدرس',`<input id="e_topic" class="lp-in" value="${escAttr(lp.topic)}">`)}
    ${lpFld('نواتج التعلم',`<textarea id="e_outcomes" rows="3" class="lp-in">${esc(lp.outcomes)}</textarea>`)}
    ${lpFld('التمهيد',`<textarea id="e_intro" rows="2" class="lp-in">${esc(lp.intro)}</textarea>`)}
    ${lpFld('عرض الدرس',`<textarea id="e_present" rows="5" class="lp-in">${esc(lp.present)}</textarea>`)}
    ${lpFld('التقويم',`<textarea id="e_eval" rows="2" class="lp-in">${esc(lp.eval)}</textarea>`)}
    ${lpFld('الواجب المنزلي',`<textarea id="e_homework" rows="2" class="lp-in">${esc(lp.homework)}</textarea>`)}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-top:6px">
      <div><div class="lp-gt">أساليب التعليم والتعلم</div><div class="lp-chips">${lpChk('e-m',LP_METHODS,lp.methods)}</div></div>
      <div><div class="lp-gt">مصادر التعلم</div><div class="lp-chips">${lpChk('e-s',LP_SOURCES,lp.sources)}</div></div>
      <div><div class="lp-gt">الوسائل التعليمية</div><div class="lp-chips">${lpChk('e-w',LP_MEDIA,lp.media)}</div></div>
      <div><div class="lp-gt">الأنشطة</div><div class="lp-chips">${lpChk('e-a',LP_ACTS,lp.activities)}</div></div>
    </div>
    <div class="btn-row" style="margin-top:16px">
      ${prepIsDraft(lp)
        ? `<button class="btn btn-g" type="button" onclick="saveLessonEdit(true)">💾 حفظ كمسودة</button>
           <button class="btn btn-b" type="button" onclick="saveLessonEdit(false)">📤 حفظ وإرسال</button>`
        : `<button class="btn btn-b" type="button" onclick="saveLessonEdit()">💾 حفظ التعديلات</button>`}
      <button class="btn btn-out" type="button" onclick="this.closest('.modal-overlay').remove()">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
}
/* draft: true ⇒ تبقى مسودة · false ⇒ تُرسل · undefined ⇒ تحضيرٌ مُرسَل
   أصلاً يُعدَّل كما كان. تعديلُ مسودةٍ بلا تحديد كان يرسلها بلا قصد. */
async function saveLessonEdit(draft){
  const box=document.getElementById('lpEditModal'); if(!box)return;
  const g=id=>String((box.querySelector('#'+id)||{}).value||'').trim();
  const chk=cls=>[...box.querySelectorAll('.'+cls+':checked')].map(x=>x.value).join('، ');
  const sess=[...box.querySelectorAll('#e_sessions .lp-srow')].map(r=>({
    date:(r.querySelector('.lp-sdate')||{}).value||'',
    period:((r.querySelector('.lp-speriod')||{}).value||'').trim(),
    cls:((r.querySelector('.lp-scls')||{}).value||'').trim()
  })).filter(x=>x.date||x.period||x.cls);
  const serial=sess.map(x=>[x.date,x.period,x.cls].join('~')).join('|');
  const _ewk=sess.map(x=>x.date).filter(Boolean).sort()[0]||'';
  const obj={id:g('e_id'),material:g('e_material'),branch:g('e_branch'),grade:g('e_grade'),date:serial,period:'',weekStart:_ewk,topic:g('e_topic'),outcomes:g('e_outcomes'),intro:g('e_intro'),present:g('e_present'),eval:g('e_eval'),homework:g('e_homework'),methods:chk('e-m'),sources:chk('e-s'),media:chk('e-w'),activities:chk('e-a')};
  if(!obj.material||!obj.grade||!obj.date){showToast('أكمل المادة والشعبة وتاريخاً واحداً على الأقل','w');return;}
  if(draft!==undefined)obj.draft=!!draft;
  showToast(draft===true?'جاري الحفظ...':'جاري حفظ التعديلات...','i');
  try{
    const res=await callWrite('saveLessonPrep',obj);
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر الحفظ: '+attErrMsg(res.msg,res.hint),'e');return;}
    showToast(draft===true?'💾 حُفظت المسودة — ما زالت عندك ولم تصل الإدارة':'✅ تم حفظ التعديلات','s');
    box.remove();
    await loadLessonPreps();
    if(user&&user.role==='a')showAPage('lessons',document.getElementById('sn-lessons'));
    else showTPage('lesson',document.getElementById('sn-lesson'));
  }catch(e){showToast('تعذّر الحفظ — جرب مرة أخرى','e');}
}
window.editLessonPrep=editLessonPrep;window.saveLessonEdit=saveLessonEdit;

// مستند تحضير مُعبّأ قابل للطباعة (مطابق للنموذج)
function buildLessonDoc(lp){
  const v=x=>esc(x||'');
  const multi=x=>String(x||'').split(/\r?\n/).filter(s=>s.trim()).map(s=>`<div class="ln">${esc(s)}</div>`).join('')||'<div class="ln">&nbsp;</div>';
  const sel=s=>new Set(String(s||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean));
  const mS=sel(lp.methods),sS=sel(lp.sources),wS=sel(lp.media),aS=sel(lp.activities);
  const sideGroup=(title,items,set)=>`<table class="side">${items.map((t,i)=>`<tr>${i===0?`<td class="sh" rowspan="${items.length}">${title}</td>`:''}<td class="ov">${t}</td><td class="ck">${set.has(t)?'✔':''}</td></tr>`).join('')}</table>`;
  const ss=lpSessions(lp);
  const sessRows=(ss.length?ss:[{date:'',period:'',cls:''}]).map(x=>`<tr><td>${esc(lpFmtDate(x.date))}</td><td>${esc(x.period||'')}</td><td>${esc(x.cls||lp.grade||'')}</td></tr>`).join('');
  const body=`
  <div class="lp-top">
    <table class="att"><tr><th>المدرب</th><th>المادة</th><th>الفرع</th><th>الصف</th></tr>
      <tr><td>${v(lpSender(lp))}</td><td>${v(lp.material)}</td><td>${v(lp.branch)}</td><td>${v(lp.grade)}</td></tr>
    </table>
    <table class="att" style="margin-top:8px"><tr><th>التاريخ</th><th>الحصة</th><th>الفصل/الشعبة</th></tr>${sessRows}</table>
  </div>
  <div class="lp-main">
    <div class="lp-left">
      <div class="fld"><b>موضوع الدرس :</b> ${v(lp.topic)}</div>
      <div class="fld"><b>نواتج التعلم (الأهداف الإجرائية) :</b></div>${multi(lp.outcomes)}
      <div class="sec">■ <b>التمهيد:</b></div>${multi(lp.intro)}
      <div class="sec">■ <b>عرض الدرس:</b></div>${multi(lp.present)}
      <div class="sec">★ <b>التقويم :</b></div>${multi(lp.eval)}
      <div class="sec">★ <b>الواجب المنزلي:</b></div>${multi(lp.homework)}
    </div>
    <div class="lp-right">
      ${sideGroup('أساليب التعليم والتعلم',LP_METHODS,mS)}
      ${sideGroup('مصادر التعلم',LP_SOURCES,sS)}
      ${sideGroup('مصادر التعليم والوسائل التعليمية',LP_MEDIA,wS)}
      ${sideGroup('الأنشطة',LP_ACTS,aS)}
    </div>
  </div>`;
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>تحضير درس — ${v(lp.material)}</title>
  <style>
  @page{size:A4;margin:10mm}
  *{box-sizing:border-box;font-family:'Tajawal','Segoe UI',Arial,sans-serif}
  body{margin:0;color:#111;background:#fff;font-size:13px}
  .noprint{position:fixed;top:8px;left:8px;background:#0a2348;color:#fff;border:none;padding:9px 18px;border-radius:8px;cursor:pointer;font-weight:700}
  .closebtn{position:fixed;top:8px;right:8px;background:#cf1f2f;color:#fff;border:none;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:20px;font-weight:700}
  @media print{.noprint,.closebtn{display:none}}
  .doc-title{text-align:center;font-weight:800;font-size:18px;margin:6px 0 6px}
  .doc-sub{text-align:center;color:#555;font-size:12px;margin-bottom:12px}
  .lp-top{margin-bottom:12px}
  .att{border-collapse:collapse;width:100%}
  .att th,.att td{border:1px solid #333;padding:6px 8px;text-align:center;font-size:12px}
  .att th{background:#0a2348;color:#fff}
  .lp-main{display:flex;gap:14px;align-items:flex-start}
  .lp-left{flex:1;border:1px solid #333;padding:12px 14px;min-height:640px}
  .lp-left .fld{margin-bottom:8px;line-height:2}
  .lp-left .ln{line-height:1.9;border-bottom:1px dotted #ccc;padding:3px 2px;min-height:20px}
  .lp-left .sec{margin:12px 0 4px;font-weight:700;color:#0a2348}
  .lp-right{width:220px;display:flex;flex-direction:column;gap:12px}
  table.side{border-collapse:collapse;width:100%}
  table.side td{border:1px solid #333;font-size:12px;padding:5px 7px}
  table.side .sh{writing-mode:vertical-rl;text-align:center;font-weight:700;background:#f0f2f5;width:26px;white-space:nowrap}
  table.side .ov{text-align:center}
  table.side .ck{width:26px;text-align:center;color:var(--acc-g);font-weight:800}
  </style></head><body>
  <button class="noprint" onclick="window.print()">🖨️ اطبع الآن</button>
  <button class="closebtn" onclick="window.close()">✕</button>
  <div class="doc-title">نموذج تحضير درس</div>
  <div class="doc-sub">معهد المعرفة والإبداع العالي للتدريب · ${prepIsDraft(lp)?'مسودة لم تُرسل':'المرسل: '+v(lpSender(lp))+' · تاريخ الإرسال: '+v(lpWhen(lp)||'غير مسجّل')}</div>
  ${body}
  </body></html>`;
  return html;
}
window.submitLessonPrep=submitLessonPrep;window.delLessonPrep=delLessonPrep;window.viewLessonPrep=viewLessonPrep;window.admLessonsFilter=admLessonsFilter;

const tPgs={
  news:()=>newsFeedHTML(),
  lesson:()=>lessonFormPage(),
  library:()=>buildLibrary(null, true),
  // ===== سجل التحضير (المدرب) — عرض فقط =====
  attlog:()=>renderAttLog(false,true),   // مواده فقط — ويقدر يعدّل ويحذف فيها
  requests:()=>requestsDashboardHTML(),
  schedule:()=>{
    // جدول المدرب: نجمع كل حصصه من كل الشعب — مع دمج الشعب المشتركة
    const tSched={};
    for(const grp in schedule){
      for(const slot in schedule[grp]){
        const c=schedule[grp][slot];
        const nrm=s=>n0(s).replace(/\s+/g,' ').trim();
        if(nrm(c.trainer)===nrm(user.name)){
          // إذا فيه حصة بنفس الوقت ونفس المادة، نجمع الشعب
          if(tSched[slot]&&nrm(tSched[slot].course)===nrm(c.course)){
            tSched[slot].grps.push(grp);
            if(c.room&&!tSched[slot].rooms.includes(c.room))tSched[slot].rooms.push(c.room);
          }else{
            tSched[slot]={course:c.course,grps:[grp],rooms:c.room?[c.room]:[]};
          }
        }
      }
    }
    const has=Object.keys(tSched).length>0;
    const usedDays=DAYS.filter(d=>Object.keys(tSched).some(s=>s.startsWith(d+'|')));
    const days=usedDays.length?usedDays:DAYS;
    const maxP=Math.max(1,...Object.keys(tSched).map(s=>parseInt(s.split('|')[1])+1));
    const P=has?maxP:5;
    const cell=(day,p)=>{
      const c=tSched[day+'|'+p];
      if(!c)return '<td class="sch-cell"><span class="sch-empty">—</span></td>';
      const grpLabel=c.grps.length>1?`الشعب ${c.grps.sort().join(' و ')}`:`الشعبة ${c.grps[0]}`;
      const roomLabel=c.rooms.join(' / ');
      return `<td class="sch-cell filled"><div class="sch-item-v"><div class="sch-course">${esc(c.course)}</div><div class="sch-trainer">${grpLabel}</div>${roomLabel?`<div class="sch-room-tag">${roomLabel}</div>`:''}</div></td>`;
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
    // هل المدرب عنده حصص في الجدول العام؟ (لو لا، يعني ما عنده مواد مسندة)
    const teachesAny=Object.values(schedule).some(g=>Object.values(g).some(c=>{
      const nrm=s=>n0(s).replace(/\s+/g,' ').trim();
      return nrm(c.trainer)===nrm(user.name);
    }));
    const emptyMsg=teachesAny
      ? '<div class="empty"><div class="empty-icon">📅</div><div>لم يُعتمد الجدول بعد</div><div style="font-size:12px;color:var(--muted);margin-top:8px">سيظهر جدولك هنا عند اعتماده من الإدارة</div></div>'
      : '<div class="empty"><div class="empty-icon">📭</div><div>ما عندك جدول حالياً</div><div style="font-size:12px;color:var(--muted);margin-top:8px">لأنه ما عندك مواد مسندة في الجدول · راجع الإدارة لو تتوقع غير ذلك</div></div>';
    return `
    <div class="stitle">📅 جدولي الأسبوعي</div>
    ${has?`
    <div class="alert ab"><span class="aicon">🗓️</span>جدول حصصك الأسبوعي عبر كل الشعب</div>
    <div class="sch-wrap"><table class="sch-table">
      <thead><tr><th>اليوم</th>${headCells}</tr></thead>
      <tbody>${days.map(d=>`<tr><td class="sch-pnum">${d}</td>${rowCells(d)}</tr>`).join('')}</tbody>
    </table></div>`:emptyMsg}`;
  },
  home:()=>{
    const crs=[...new Set(students.map(s=>s.course))];
    const avg=avgScoredNum(students);
    const warns=students.filter(hasIssue).length;
    // تحديد حالة المقرر: حالي إذا فيه ولو متدرب واحد حالته "حالي"
    const courseStatus=course=>{
      const ss=students.filter(s=>sameCourse(s.course,course));
      return ss.some(s=>isActive(s.status))?'حالي':(ss.some(s=>(String(s.status||'').replace(/\s+/g,'')==='مستقبلي'))?'مستقبلي':'سابق');
    };
    const currentCrs=crs.filter(c=>courseStatus(c)==='حالي');
    const pastCrs=crs.filter(c=>courseStatus(c)!=='حالي');
    const courseCard=(course,faded)=>{
      const ss=uniqStudents(students.filter(s=>s.course===course));
      const a=avgScoredNum(ss);
      const grpCount=new Set(ss.map(s=>s.grp)).size;
      return `<div class="ccard ${faded?'cc-b':'cc-g'}" onclick="showTrainerCourseDetail('${jsq(course)}')" style="cursor:pointer${faded?';opacity:.6':''}">
        <div class="cc-top"><div><div class="cc-name">${course}</div><div class="cc-meta">${ss.length} متدرب · ${grpCount>1?grpCount+' شعب · ':''}${ss[0]?.code||''}</div></div><span class="pill ${pillClass(a)}">${a}%</span></div>
        <div class="prog"><div class="pfill ${faded?'pf-b':'pf-g'}" style="width:${a}%"></div></div>
        ${(!faded)?`<div class="ctl-row" style="margin:10px 0 0" onclick="event.stopPropagation()">
          ${(function(){const u=courseLink(ss[0]&&ss[0].code);
            return u?`<a href="${escAttr(u)}" target="_blank" rel="noopener noreferrer" class="btn btn-b btn-sm" style="text-decoration:none;flex:1">📹 ابدأ المحاضرة</a>`:''})()}
          <button class="btn btn-out btn-sm" style="flex:1" onclick="openCourseLink('${jsq((ss[0]&&ss[0].code)||'')}','${jsq(course)}')">🔗 رابط المحاضرة</button>
        </div>`:''}
      </div>`;
    };
    return `
    <div class="banner"><div><div class="btitle">مرحباً، ${esc(user.name.split(' ')[0])} 👨‍🏫</div><div class="bsub">${esc(user.spec)}</div></div><div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end"><div class="bpill bp-b">مدرب</div><button class="btn btn-out btn-sm" onclick="openChangePassword(false)">🔐 تغيير الرمز</button></div></div>
    ${pinnedNewsBanner()}
    <div class="metrics">
      <div class="mcard mc-b" onclick="showTrainerStat('students')" style="cursor:pointer"><div class="micon">👥</div><div class="mnum cb" data-target="${[...new Set(students.map(s=>s.sid))].length}">${[...new Set(students.map(s=>s.sid))].length}</div><div class="mlbl">إجمالي المتدربين</div></div>
      <div class="mcard mc-g" onclick="showTrainerStat('current')" style="cursor:pointer"><div class="micon">🟢</div><div class="mnum cg" data-target="${currentCrs.length}">${currentCrs.length}</div><div class="mlbl">مقررات حالية</div></div>
      <div class="mcard mc-r" onclick="showTrainerStat('avg')" style="cursor:pointer"><div class="micon">📊</div><div class="mnum ${avg>=70?'cg':avg>=60?'cy':'cr'}" data-target="${avg}" data-suffix="%">${avg}%</div><div class="mlbl">متوسط الدرجات</div></div>
      <div class="mcard mc-y" onclick="showTrainerStat('alerts')" style="cursor:pointer"><div class="micon">⚠️</div><div class="mnum cy" data-target="${warns}">${warns}</div><div class="mlbl">اشعارات</div></div>
    </div>
    <div class="stitle">🟢 مقرراتك الحالية ${currentCrs.length?`(${currentCrs.length})`:''}</div>
    ${currentCrs.length?currentCrs.map(c=>courseCard(c,false)).join(''):'<div class="alert ab"><span class="aicon">📭</span>لا توجد مقررات حالية الآن</div>'}
    ${pastCrs.length?`
    <div class="stitle" style="margin-top:24px;opacity:.7">⚪ مقررات سابقة (${pastCrs.length})</div>
    <div class="alert" style="background:rgba(150,150,150,.08);border:1px solid rgba(150,150,150,.2);color:var(--muted)"><span class="aicon">📋</span>مقررات مكتملة سابقاً — للأرشيف فقط</div>
    ${pastCrs.map(c=>courseCard(c,true)).join('')}`:''}`;
  },
  students:()=>{
    const view=window._clsView||'current';
    const curCrs=[...new Set(students.filter(s=>isActive(s.status)).map(s=>s.course))].length;
    const oldCrs=[...new Set(students.filter(s=>!isActive(s.status)).map(s=>s.course))].length;
    const tbtn=(id,lbl,n)=>`<button class="tterm ${view===id?'active':''}" onclick="window._clsView='${jsq(id)}';showTPage('students',document.getElementById('sn-students'))" style="padding:9px 16px;border-radius:10px;border:1px solid var(--border);cursor:pointer;font-family:inherit;font-size:13px;font-weight:700;background:${view===id?'linear-gradient(135deg,var(--brand-1),var(--brand-2))':'var(--card2,rgba(255,255,255,.04))'};color:${view===id?'#fff':'var(--text)'}">${lbl} (${n})</button>`;
    const tabs=`<div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">${tbtn('current','🟢 الحالية',curCrs)}${tbtn('archived','🗄️ السابقة (المؤرشفة)',oldCrs)}</div>`;
    const isArch=view==='archived';
    const pool=students.filter(s=>isArch?!isActive(s.status):isActive(s.status));
    const crs=[...new Set(pool.map(s=>s.course))];
    if(!crs.length)
      return `<div class="stitle">قوائم الفصول</div>${tabs}<div class="empty"><div class="empty-icon">📭</div>${isArch?'ما فيه فصول سابقة مؤرشفة':'ما فيه فصول حالية'}</div>`;
    const body=crs.map(course=>{
      const ss=uniqStudents(pool.filter(s=>s.course===course));
      const term=ss[0]&&ss[0].half&&ss[0].half!=='غير محدد'?ss[0].half:'';
      return `<div style="margin-bottom:24px">
        <div style="font-size:14px;font-weight:700;margin-bottom:10px;color:var(--acc-b)">📚 ${esc(course)} <span style="color:var(--muted);font-weight:400">(${ss.length} متدرب)</span>${term?` <span class="pill ${isArch?'py':'pg'}" style="font-size:11px">${esc(fmtTerm(term))}</span>`:''}${isArch?' <span class="pill" style="font-size:11px;background:rgba(150,150,150,.15);color:var(--muted);border:1px solid rgba(150,150,150,.25)">مؤرشف</span>':''}</div>
        <div class="gtable"><table>
          <thead><tr><th>الرقم</th><th>الاسم</th><th>الشعبة</th><th>الإنجاز</th><th>الغياب</th></tr></thead>
          <tbody>${ss.map(s=>`<tr>
            <td style="color:var(--muted)">${s.sid}</td><td>${esc(s.name)}</td><td>${esc(s.grp)}</td>
            <td><span class="pill ${pillClass(Math.round(s.pct))}">${Math.round(s.pct)}%</span></td>
            <td style="color:${absLevel(s.abs).color}" title="${absLevel(s.abs).label}">${Math.round(s.abs)}%</td>
          </tr>`).join('')}</tbody>
        </table></div>
      </div>`;
    }).join('');
    return `<div class="stitle">قوائم الفصول</div>${tabs}${body}`;
  },
  attendance:()=>{
    // ⭐ تاريخ التحضير قابل للاختيار (افتراضياً اليوم) — يسمح بالتحضير لأيام سابقة
    const selVal=window._attSelDate||'';
    let today=selVal?new Date(selVal+'T00:00:00'):new Date();
    if(isNaN(today.getTime())){today=new Date();window._attSelDate='';}
    const todayName=DAYS[today.getDay()===0?0:(today.getDay()<=4?today.getDay():-1)]; // 0=أحد..4=خميس
    const isWeekend=(today.getDay()===5||today.getDay()===6); // جمعة/سبت
    const dateStr=today.toLocaleDateString('en-GB');
    const dayLabel=today.toLocaleDateString('ar-EG',{weekday:'long'});
    const pad=n=>String(n).padStart(2,'0');
    const inputVal=today.getFullYear()+'-'+pad(today.getMonth()+1)+'-'+pad(today.getDate());
    const isToday=!selVal;
    const dateBar=`<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;padding:12px 14px;background:var(--card2,rgba(255,255,255,.04));border:1px solid var(--border);border-radius:12px">
      <span style="font-weight:700">📅 تاريخ التحضير:</span>
      <input type="date" aria-label="تاريخ التحضير" title="تاريخ التحضير" value="${inputVal}" onchange="window._attSelDate=this.value;showTPage('attendance',null)" style="padding:9px 12px;border-radius:10px;border:1px solid var(--border);background:var(--card,rgba(255,255,255,.03));color:var(--text);font-family:inherit;font-size:14px;color-scheme:light dark">
      <span class="pill ${isToday?'pg':'py'}">${isToday?'اليوم':'تاريخ سابق'} · ${dayLabel}</span>
      ${!isToday?`<button class="btn btn-sm btn-out" onclick="window._attSelDate='';showTPage('attendance',null)">↩︎ رجوع لليوم</button>`:''}
    </div>`;
    const header=`<div class="stitle">تسجيل الحضور والغياب</div>`+dateBar;
    // عطلة نهاية الأسبوع
    if(isWeekend){
      return header+`<div class="empty"><div class="empty-icon">🕌</div>${dayLabel} — عطلة نهاية الأسبوع، لا توجد حصص. تقدر تختار تاريخاً آخر من الأعلى.</div>`;
    }
    // ⭐ المواد تُعرض حسب تسجيل المتدربين (سجل المقررات) لا الجدول فقط —
    //    يضمن ظهور المواد المشتركة بين عدة مدربين والمواد غير المجدولة.
    const myName=(currentUser&&(currentUser.name||currentUser.sname))||'';
    /* ⚠️ كانت تُسوّي المسافات فقط، فاسم المادة في «الجدول» لا يطابق اسمها في
       «سجل المقررات» إن اختلفت همزة أو تاء مربوطة — فيختفي المتدرب من
       قائمة التحضير بلا رسالة. نستعمل نفس مفتاح المادة المعتمد. */
    const nrmC=c=>cnk_(c);
    /* 📅 المصدر الوحيد للتحضير هو «الجدول»: مواد اليوم المُسندة لي، وكل مادة
       بشُعبها المُسندة لي وحدها. صاحب المادة لا يحضّر شعبة ليست في جدوله،
       والمُجدوَل لا يحضّر إلا شعبته. (الدرجات شيء آخر — لصاحب المادة.) */
    const _cmap=new Map(); // nrmC(course) → {course, code, grps:Set}
    todayCoursesForTrainer(myName,todayName).forEach(tc=>{
      if(isCoopTraining(tc.code))return;     // ⛔ التدريب التعاوني ميداني — لا يُحضَّر
      const k=nrmC(tc.course); if(!k)return;
      _cmap.set(k,_cmap.get(k)||{course:tc.course,code:tc.code||''});
    });
    /* 🤝 ومواد أُضفتُ مشاركاً في تحضيرها عند التسجيل — تظهر كل يوم، لأنها
       ليست مرتبطة بحصة في الجدول بل بشراكة على المادة نفسها. */
    (coTrainers||[]).forEach(c=>{
      if(nrmName(c.name)!==meName())return;
      const k=nrmC(c.course); if(!k)return;
      if(isCoopTraining(c.code))return;
      if(!_cmap.has(k))_cmap.set(k,{course:c.course,code:c.code||''});
    });
    const todayCourses=[..._cmap.values()];
    if(!todayCourses.length){
      return header+`<div class="alert ab"><span class="aicon">📅</span>التحضير يتبع «الجدول» — تظهر لك مواد اليوم المُسندة لك فيه</div>
      <div class="empty"><div class="empty-icon">📭</div>ما عندك مواد للتحضير اليوم (${dayLabel})</div>`;
    }
    return header+`
    <div class="alert ab"><span class="aicon">✅</span>مواد اليوم للتحضير — سجّل لكل متدرب: <strong>حاضر / متأخر / غائب</strong> · <strong>غائب = يوم كامل · متأخر = نص يوم</strong></div>
    ${todayCourses.map(tc=>{
      const course=tc.course, code=attCourseCode(course,tc.code||'');
      /* 👥 كل متدرب نُزّلت له المادة يظهر بالاسم الموحّد أو بالرمز.
         والأهم: نزيل التكرار بعد اختيار «الحالي»، حتى لا يحجب سجلٌ سابق
         قديم تسجيلَ الطالب الحالي عند وجود صفين له في المادة نفسها. */
      const _matched=attCourseStudents(course,code,false);
      const ssAll=uniqStudents(_matched);
      const ssDedup=uniqStudents(_matched.filter(s=>isActive(s.status)));
      /* 🔎 «عندي طالب مو طالع» — الأسباب الثلاثة التي تُسقط متدرباً بصمت،
         نكتبها بأسمائها بدل أن يبحث عنها بالتخمين:
           ① حالته ليست «حالي» في سجل المقررات.
           ② مُسجَّل في المادة مرتين (نسخة واحدة تُعرض).
           ③ اسم المادة في صفّه لا يطابق اسمها في الجدول أصلاً. */
      const _dropStatus=ssAll.filter(s=>!isActive(s.status));
      const _dupCount=Math.max(0,_matched.length-ssAll.length);
      const _shown=new Set(ssDedup.map(s=>String(s.sid||s.id)));
      const _elsewhere=(students||[]).filter(s=>isActive(s.status)&&!_shown.has(String(s.sid||s.id))
        &&String(s.course||'').trim()&&nrmC(s.course)!==nrmC(course)
        &&(String(s.code||'')&&code&&normCode(s.code)===normCode(code)));
      const missHTML=(_dropStatus.length||_dupCount||_elsewhere.length)?`
        <details class="att-miss"><summary>🔎 ما ظهر لك متدرب؟ (${_dropStatus.length+_dupCount+_elsewhere.length})</summary>
          ${_dropStatus.length?`<div class="am-row">⏸️ <b>${_dropStatus.length}</b> حالتهم ليست «حالي» في سجل المقررات — ${_dropStatus.slice(0,6).map(s=>esc(String(s.name||s.sname||s.sid))+' («'+esc(s.status||'فارغة')+'»)').join('، ')}${_dropStatus.length>6?' …':''}</div>`:''}
          ${_dupCount?`<div class="am-row">👯 <b>${_dupCount}</b> صفّ مكرّر لنفس المتدرب في هذه المادة — يُعرض مرة واحدة</div>`:''}
          ${_elsewhere.length?`<div class="am-row">✍️ <b>${_elsewhere.length}</b> رمزهم «${esc(code)}» لكن اسم المادة في صفّهم مكتوب مختلفاً: ${[...new Set(_elsewhere.map(s=>s.course))].slice(0,3).map(esc).join('، ')} — وحّد الاسم في «سجل المقررات»</div>`:''}
          ${role==='a'?`<button class="btn btn-out btn-sm" style="margin-top:8px" onclick="openCourseProbe('${jsq(course)}')">🔍 افحص المادة بالتفصيل</button>`:''}
        </details>`:'';
      if(!ssDedup.length){
        // 🔎 بدل صفحة فاضية بلا تفسير: نقول له أين الخلل بالضبط
        const past=ssAll.length-ssDedup.length;
        const near=uniqStudents((students||[]).filter(s=>isActive(s.status)))
          .map(s=>s.course).filter(Boolean);
        const similar=[...new Set(near)].filter(c=>nrmC(c)!==nrmC(course)&&
          (nrmC(c).indexOf(nrmC(course))>-1||nrmC(course).indexOf(nrmC(c))>-1));
        return `<div class="ccard cc-y" style="margin-bottom:18px">
          <div style="font-size:14px;font-weight:700;color:var(--acc-y)">📚 ${esc(course)} — ما فيه متدربون للتحضير</div>
          <div style="font-size:12.5px;color:var(--muted);margin-top:7px;line-height:1.85">
            ${past?`فيه <b>${past}</b> متدرب في هذه المادة لكن حالتهم «سابق» — المواد السابقة لا تُحضَّر.`
                 :`المادة مسندة لك في الجدول، لكن ما وصلك أي متدرب مسجّل فيها.`}
            ${similar.length?`<div style="margin-top:6px">⚠️ عندك مادة باسم قريب: <b>${similar.slice(0,2).map(esc).join('، ')}</b> — تأكّد أن الاسم مكتوب بنفس الصيغة في «الجدول» و«سجل المقررات».</div>`:''}
            ${(!past&&!similar.length)?`<div style="margin-top:6px">السبب أحد اثنين: <b>الشعبة التي أُسندت لك في الجدول ما فيها متدربون مسجّلون</b> في هذه المادة، أو هم مسجّلون باسم مدرّب آخر.</div>
            ${role==='a'?`<button class="btn btn-out btn-sm" style="margin-top:9px" onclick="openCourseProbe('${jsq(course)}')">🔍 افحص المادة — وين متدربوها</button>`
                        :`<div style="margin-top:6px">أرسل للإدارة: «${esc(course)}» مُسندة لي في الجدول بلا متدربين — تُفحص من «إدارة المقررات ← 🔍 فحص مادة».</div>`}`:''}
          </div>${missHTML}</div>`;
      }
      const grp=ssDedup[0]?.grp||'';
      /* 👥 مادة مشتركة: صفوفها باسم مدرّب آخر (صاحب المادة) وأنا مُجدوَل
         عليها في «الجدول». نوضّح ذلك حتى لا يظن أحد أنه يحضّر مادة غيره. */
      const _prt=courseParticipation(ssDedup);
      const _owners=_prt.owners, _shared=_prt.participant;
      const totalDays=courseTotalDays(course,grp,'',true);   // التحضير يجري الآن ⇒ المخطَّط
      const dpw=courseDaysPerWeek(course,grp);
      return `<div style="margin-bottom:24px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding:8px;background:rgba(106,184,247,.1);border-radius:6px">
          <div style="font-size:14px;font-weight:700;color:var(--acc-b)">📚 ${esc(course)} <span style="font-size:11px;color:var(--muted);font-weight:400">(${ssDedup.length} متدرب)</span>${_shared?`<span class="pill py" style="font-size:10.5px;margin-inline-start:7px" title="التحضير لك حسب الجدول · صاحب المادة في سجل المقررات: ${escAttr(_owners.join('، '))} — الدرجات عنده">🤝 مُشارِك في التحضير · صاحبها ${esc(_owners[0])}</span>`:''}</div>
          ${ssDedup.some(s=>attMarks[amKey(course,s.sid)])?`<span style="font-size:11px;background:#ffd700;padding:3px 8px;border-radius:4px;color:#000;font-weight:700">⚠️ ${ssDedup.filter(s=>attMarks[amKey(course,s.sid)]).length} علامة معلقة</span>`:''}
        </div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:12px">${totalDays?`📊 ${dpw} يوم/أسبوع × ${WEEKS_PER_HALF} أسابيع = <strong>${totalDays} يوم</strong> إجمالي · تنبيه الغياب المرتفع عند ${Math.ceil(totalDays*0.25*2)/2} أيام (25%) — بلا حرمان`:`ℹ️ المادة غير مجدولة بالكامل — تُحسب النسبة من الحصص المسجلة فعلاً، والغياب للتنبيه فقط`}</div>
        ${missHTML}
        <div class="att-grid">
          ${ssDedup.map(s=>{const mk=attMarks[amKey(course,s.sid)];const idb=amId(course,s.sid);return `<div class="att-card">
            <div class="att-name">${esc(s.name.split(' ').slice(0,3).join(' '))}</div>
            <div class="att-id">${s.sid} · شعبة ${esc(String(s.grp||'').replace(/\.0$/,''))} · غياب حالي <span style="color:${absLevel(s.abs).color}" title="${escAttr(absFrac(s)||'')}">${Math.round(s.abs)}%</span>${(()=>{const f=absFrac(s);return f?` <span style="opacity:.62">(${esc(f)})</span>`:'';})()}</div>
            <div class="att-marks">
              <button class="amk amk-p${mk==='present'?' on':''}" id="${idb}-present" onclick="setMark('${jsq(course)}','${jsq(s.sid)}','present')">✓ حاضر</button>
              <button class="amk amk-l${mk==='late'?' on':''}" id="${idb}-late" onclick="setMark('${jsq(course)}','${jsq(s.sid)}','late')">⏰ متأخر</button>
              <button class="amk amk-a${mk==='absent'?' on':''}" id="${idb}-absent" onclick="setMark('${jsq(course)}','${jsq(s.sid)}','absent')">✕ غائب</button>
            </div>
          </div>`;}).join('')}
        </div>
        <div class="btn-row">
          <button class="btn btn-out btn-sm" onclick="markAll('${jsq(course)}','present','${jsq(code)}')">✓ تعليم الكل حاضر</button>
          ${ssDedup.some(s=>attMarks[amKey(course,s.sid)])?`<button class="btn btn-sm" style="background:#f4c78a;color:#000;font-weight:700" onclick="if(confirm('🗑️ هل تريد مسح جميع العلامات للمادة: ${jsq(course)}؟')){clearMarks('${jsq(course)}')}">🔄 مسح</button>`:''}
          <button class="btn btn-b" onclick="saveSessionV2('${jsq(course)}','${jsq(code)}','${jsq(grp)}','${jsq(dateStr)}')">💾 حفظ غياب اليوم</button>
        </div>
      </div>`;
    }).join('')}`;
  },
  grades:()=>{
    const allCrs=[...new Set(students.map(s=>s.course))];
    const crs=allCrs.filter(c=>students.filter(s=>s.course===c).some(s=>isActive(s.status)));
    return `
    <div class="stitle">رصد الدرجات والتقييم</div>
    <div class="alert ab"><span class="aicon">📝</span>رصد درجات <strong style="margin:0 4px">المقررات الحالية</strong> فقط</div>
    ${crs.length?crs.map(course=>{
      const ss=students.filter(s=>sameCourse(s.course,course)&&isActive(s.status));
      if(!ss.length)return '';
      const code=ss[0]?.code||'';
      const rub=rubricFor(code);
      const rubTotal=rub.reduce((a,x)=>a+x.max,0);
      const cid='rb_'+cidOf(code);
      // 🤝 مُشارِك في التحضير: يرى الدرجات ولا يرصدها — صاحب المادة هو الرئيسي
      const prt=courseParticipation(ss);
      const ro=prt.participant;
      // رأس الجدول: عمود لكل بند + المجموع (إن وُجدت بنود)، وإلا عمود واحد
      const gradeHead=rub.length
        ? rub.map(r=>`<th>${esc(r.cat)}<br><small>/${r.max}</small></th>`).join('')+'<th>المجموع<br><small>/100</small></th>'
        : '<th>تقييم المدرب<br><small>/100</small></th>';
      return `<div class="grade-sec">
        <div class="sec-head">
          <div class="sec-title" style="color:var(--acc-b)">📚 ${course}${rub.length?` <span style="font-size:11px;color:var(--muted)">(${rub.length} بنود · مجموع ${rubTotal}/100)</span>`:''}${ro?`<span class="pill py" style="font-size:10.5px;margin-inline-start:7px">🤝 مُشارِك في التحضير</span>`:''}</div>
          ${ro?'':`<button class="btn btn-out btn-sm" onclick='openRubricSetup("${jsq(code)}","${jsq(course)}")'>⚙️ إعداد بنود الدرجات</button>`}
        </div>
        ${ro?`<div class="alert aw ro-note" style="margin-bottom:8px"><span class="aicon">🤝</span><div>أنت <strong>مُشارِك في تحضير</strong> هذه المادة حسب الجدول — تحضّرها وتتابع درجاتها، والرصد عند صاحبها <strong>${esc(prt.owner)}</strong>.<div style="font-size:11.5px;color:var(--muted);margin-top:3px">لو لازم ترصد أنت: الإدارة تسجّل المادة باسمك في «سجل المقررات»، أو تصدر لك تكليفاً بنطاق «درجات».</div></div></div>`:''}
        ${rub.length&&rubTotal!==100&&!ro?`<div class="alert aw" style="margin-bottom:8px"><span class="aicon">⚠️</span>مجموع البنود ${rubTotal} (يُفضّل أن يساوي 100)</div>`:''}
        <div class="gtable"><table>
          <thead><tr><th>الاسم</th><th>الغياب%</th>${gradeHead}</tr></thead>
          <tbody>${ss.map(s=>{
            const sk=String(s.key);
            let cells;
            if(rub.length){
              cells=rub.map((r,ri)=>{
                const val=detailGrade(s.key,code,r.cat,s.half||s.term);
                return `<td><input class="grade-input rbin ${cid}" data-key="${esc(sk)}" data-cat="${esc(String(r.cat))}" data-max="${r.max}" type="number" min="0" max="${r.max}" placeholder="/${r.max}" ${ro?'disabled':''}${ro?' title="الرصد عند صاحب المادة"':''} value="${val}" oninput="rbSum('${jsq(cid)}','${jsq(sk)}')"></td>`;
              }).join('')+`<td><b class="rbtot" id="tot-${cid}-${esc(sk)}" style="color:var(--acc-g)">${rbInitTotal(s.key,code,rub,s.half||s.term)}</b></td>`;
            }else{
              cells=`<td><input class="grade-input" type="number" min="0" max="100" placeholder="0-100" ${ro?'disabled title="الرصد عند صاحب المادة"':''} value="${ro?(s.pct>0?s.pct:''):(gradesData[s.key]||'')}" onchange="gradesData['${jsq(sk)}']=this.value"></td>`;
            }
            return `<tr>
              <td>${esc(s.name.split(' ').slice(0,3).join(' '))}</td>
              <td style="color:${absLevel(s.abs).color}">${Math.round((parseFloat(s.abs)||0)*10)/10}%${(parseFloat(s.abs)||0)>=25?' <span style="font-size:10px" title="غياب مرتفع للتنبيه فقط">⚠️</span>':''}</td>
              ${cells}
            </tr>`;
          }).join('')}</tbody>
        </table>
        </div>
        <div class="sec-foot">${ro
          ? `<button class="btn btn-out" onclick="showTPage('attendance',document.getElementById('sn-attendance'))">✅ اذهب لتحضير ${esc(course)}</button>`
          : `<button class="btn btn-g" onclick="${rub.length?`saveDetailGrades('${jsq(code)}','${jsq(course)}')`:`saveGrades('${jsq(course)}')`}">💾 حفظ درجات ${course}</button>`}</div>
      </div>`;
      /* ⬆️ كان الوسم مفتوحاً: كل مادة تتعشّش داخل التي قبلها، فتتداخل الحدود
         وتتدرّج البطاقات كالسلّم (19px ونقص 38px عرضاً لكل مادة). */
    }).join(''):'<div class="empty"><div class="empty-icon">📝</div>لا توجد مقررات حالية لرصد الدرجات</div>'}`;
  },
  alerts:()=>{
    const hi=students.filter(isHighAbs);
    const lo=students.filter(isLowPerf);
    const wk=students.filter(s=>!isLowPerf(s)&&hasWeakItems(s));   // ⭐ بنود تحت الحد (أثناء الترم)
    const nm=n=>String(n||'').split(' ').slice(0,3).join(' ');
    const grps=[...new Set([...hi,...lo,...wk].map(s=>s.grp))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
    const none=(!hi.length&&!lo.length&&!wk.length);
    return `
    <div class="stitle">الاشعارات والمتابعة</div>
    <div class="alert ab"><span class="aicon">ℹ️</span>أثناء الترم يُقاس المتدرب على <b>كل بند وحده</b> — البند الذي أقل من <b>${gradeAlertPct()}%</b> من درجته يظهر هنا. «أداء منخفض» لا تظهر إلا للمواد المنتهية.</div>
    ${none?'<div class="alert as"><span class="aicon">✅</span>جميع المتدربين بحالة جيدة — لا توجد اشعارات</div>':
      grps.map(g=>{
        const gHi=hi.filter(s=>String(s.grp)===String(g));
        const gLo=lo.filter(s=>String(s.grp)===String(g));
        const gWk=wk.filter(s=>String(s.grp)===String(g));
        if(!gHi.length&&!gLo.length&&!gWk.length)return '';
        return `<div style="background:var(--card,rgba(255,255,255,.03));border:1px solid var(--border);border-radius:12px;padding:16px;margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--border)">
            <span style="font-size:15px;font-weight:800;color:var(--acc-b)">🏫 شعبة ${esc(g)}</span>
            <span style="font-size:11px;background:rgba(231,76,60,.15);color:var(--acc-r);padding:3px 10px;border-radius:12px;font-weight:700">${gHi.length+gLo.length+gWk.length} حالة</span>
          </div>
          ${gHi.length?`<div style="font-size:12px;font-weight:700;color:var(--acc-y);margin:8px 0 6px">⚠️ غياب عالي (${gHi.length})</div>
            ${gHi.map(s=>`<div class="alert aw"><span class="aicon">👤</span>${esc(nm(s.name))} — غياب ${Math.round(s.abs)}% في ${esc(s.course)}</div>`).join('')}`:''}
          ${gWk.length?`<div style="font-size:12px;font-weight:700;color:var(--acc-y);margin:8px 0 6px">📉 بنود تحتاج تحسين (${gWk.length})</div>
            ${gWk.map(s=>`<div class="alert aw" style="border-color:rgba(255,138,60,.3)"><span class="aicon">📉</span><div><b>${esc(nm(s.name))}</b> — ${esc(s.course)}<div style="font-size:11.5px;color:var(--muted);margin-top:2px">${esc(weakItemsText(s,' · '))}</div></div></div>`).join('')}`:''}
          ${gLo.length?`<div style="font-size:12px;font-weight:700;color:var(--acc-r);margin:8px 0 6px">🔴 أداء منخفض — مادة منتهية (${gLo.length})</div>
            ${gLo.map(s=>`<div class="alert ad"><span class="aicon">📉</span>${esc(nm(s.name))} — درجة ${Math.round(s.pct)}% في ${esc(s.course)}</div>`).join('')}`:''}
        </div>`;
      }).join('')}`;
  },
  attachments:()=>`
    <div class="stitle">رفع المرفقات للمتدربين</div>
    <div class="alert ab"><span class="aicon">📎</span>ارفع المواد العلمية والملفات لكل مقرر</div>
    ${[...new Set(students.map(s=>s.course))].map(course=>`
    <div class="ccard cc-b" style="margin-bottom:14px">
      <div class="cc-name" style="margin-bottom:12px">📚 ${course}</div>
      <div class="upload-zone" id="uz-${domId(course)}" onclick="triggerUpload('${jsq(course)}')" ondragover="this.classList.add('drag');event.preventDefault()" ondragleave="this.classList.remove('drag')" ondrop="handleDrop(event,'${jsq(course)}')">
        📂 اضغط أو اسحب الملفات هنا للرفع
      </div>
      <input type="file" id="fu-${domId(course)}" style="display:none" multiple onchange="handleFiles(event,'${jsq(course)}')">
      <div class="file-list" id="fl-${domId(course)}">
        ${(()=>{const L=attListFor(course);return L.length?L.map(a=>attItemHTML(a,true,course)).join(''):'<div class="fi-empty">ما فيه ملفات مرفوعة لهذا المقرر بعد</div>';})()}
      </div>
    </div>`).join('')||'<div class="empty">لا توجد مقررات</div>'}`
};

// عند إدخال ساعات الغياب: احسب النسبة وحدّثها فورياً
function onAbsHours(sid,code,val){
  if(!attendanceData[sid])attendanceData[sid]={};
  attendanceData[sid].hours=val;
  attendanceData[sid].code=code;
  const hours=parseFloat(val)||0;
  const pct=absHoursToPct(hours,code);
  const lv=absLevel(pct);
  const el=document.getElementById('ap-'+sid);
  if(el){
    el.style.color=lv.color;
    el.textContent=val!==''?`${pct}% · ${lv.label}`:'';
  }
}

// ===== تسجيل الحضور (حاضر/متأخر/غائب) =====
let attMarks={};
let attCurrentCourse=null; // تتبّع المادة الحالية لتجنب التضارب
// ⭐ مفتاح العلامة لكل (مادة + طالب) — يمنع أن يغيب الطالب على اليوم كامل بدل المادة الواحدة
const amKey=(course,sid)=>cnk_(course)+'::'+String(sid);
const amId=(course,sid)=>('mk-'+cnk_(course)+'-'+String(sid)).replace(/[^\w؀-ۿ-]/g,'_');
function setMark(course,sid,mark){
  attMarks[amKey(course,sid)]=mark;
  const idb=amId(course,sid);
  ['present','late','absent'].forEach(k=>{const b=document.getElementById(idb+'-'+k);if(b)b.classList.remove('on');});
  const b=document.getElementById(idb+'-'+mark);if(b)b.classList.add('on');
}
/* اسم المادة قد يأتي من «الجدول» أو من «سجل المقررات»، وقد يختلف بمسافة
   أو بهمزة. كل ما يصله اسم مادة من الخارج يطابق به لا بـ===. */
function sameCourse(a,b){ return _nk(a)===_nk(b) || String(a||'').replace(/\s+/g,' ').trim()===String(b||'').replace(/\s+/g,' ').trim(); }
window.sameCourse=sameCourse;
/* 🔗 مصدر واحد لقائمة التحضير: الاسم الموحّد أو رمز المقرر.
   الجدول لا يخزّن الرمز، لذلك نستكمله من قاعدة المقررات عند الحاجة.
   بهذا يظهر كل متدرب نُزّلت له المادة حتى لو اختلف اسمها قليلاً بين
   «الجدول» و«سجل المقررات»، وتستخدم القائمة نفسها العرض والتعليم والحفظ. */
function attCourseCode(course,code){
  if(normCode(code))return String(code);
  const hit=(catalog||[]).find(c=>sameCourse(c.name,course));
  return hit?String(hit.code||''):'';
}
function attCourseStudents(course,code,activeOnly){
  const ck=normCode(attCourseCode(course,code));
  return (students||[]).filter(s=>{
    if(activeOnly&&!isActive(s.status))return false;
    const byName=sameCourse(s.course,course);
    const byCode=!!(ck&&normCode(s.code)===ck);
    return byName||byCode;
  });
}
function markAll(course,mark,code){
  uniqStudents(attCourseStudents(course,code,true)).forEach(s=>setMark(course,s.sid,mark));
}
// مسح علامات مادة واحدة فقط (لا يمس علامات المواد الأخرى المعلّقة)
function clearMarks(course){
  const pre=cnk_(course)+'::';
  Object.keys(attMarks).forEach(k=>{if(k.indexOf(pre)===0)delete attMarks[k];});
  showTPage('attendance',null);
}
window.clearMarks=clearMarks;
// ترجمة رسائل خطأ الخادم إلى عربي واضح للمستخدم
function attErrMsg(msg,hint){
  const m=String(msg||'');
  if(m==='forbidden-course') return (hint||'لست مدرّب هذه المادة ولا مكلَّفاً بها') + ' — تأكد أن اسمك في «سجل المقررات» يطابق اسم دخولك، أو أن التكليف يشمل نطاق «تحضير».';
  if(m==='forbidden') return 'لا تملك صلاحية هذه العملية.';
  if(m==='unauthorized') return 'انتهت صلاحية جلسة الدخول — سجّل خروج ثم دخول من جديد.';
  const known={
    'request-validation':'تحقق من الحقول الإلزامية وحد إعادة الساعات وإغلاق النصف',
    'reason-required':'سبب الرفض أو الإرجاع إلزامي',
    'term-locked':'أُغلق هذا النصف بقرار الإدارة؛ تفتح الطلبات مع بداية النصف التالي',
    /* 🚫 أُلغي قيد «قبل بداية الأسبوع» نهائياً. لو ردّ الخادم بهذا الرمز
       فنسخته قديمة — نقول السبب الحقيقي بدل تكرار الموعد الملغى. */
    'prep-week':'⚠️ الخادم عندك ينفّذ نسخة قديمة من Code.gs — انشرها (Deploy ← Manage deployments ← ✏️ ← New version)، فالموعد هذا أُلغي',
    'attendance-required':'لا يُعتمد التحضير قبل تسجيل حضور الحصة',
    'prep-closed':'التحضير مغلق بنهاية النصف ولا يمكن تعديله أو حذفه',
    'rate-limited':'عمليات كثيرة في وقتٍ قصير — انتظر دقائق ثم أعد المحاولة',
    'upload-too-big':'الملف أكبر من الحدّ المسموح',
    'upload-empty':'الملف فارغ أو لم يُقرأ',
    'prep-draft':'هذا تحضيرٌ محفوظ كمسودة ولم يُرسَل بعد',
    'cutoff-not-reached':'تعذّر إغلاق النصف',
    'director-only':'هذا القرار لمدير الأكاديمية فقط'
  };
  return hint||known[m]||m||'خطأ غير معروف من الخادم';
}
// حفظ حضور اليوم: غائب=حصة كاملة، متأخر=نصف حصة (تأخيرين=غياب)
async function saveSession(course,code,sessionHrs){
  let total=courseTotalHours(code);
  // لو المادة مالها ساعات في قاعدة المقررات: نستخدم تقدير افتراضي
  // (افتراض 4 ساعات أسبوعية × عدد الأسابيع) عشان الغياب يُحسب ولا يتوقف
  if(!total){
    total=(4)*(typeof WEEKS_PER_HALF!=='undefined'?WEEKS_PER_HALF:8);
    showToast('⚠️ المادة مالها ساعات بالقاعدة — استُخدم تقدير افتراضي','w');
  }
  // كل سجلات الطلاب الحاليين بهذه المادة (تشمل الشعب المتعددة)
  const allRecs=uniqStudents(attCourseStudents(course,code,true));
  // العلامة لكل طالب موحّد (بمفتاح الرقم الأكاديمي)
  const markByKey={};
  allRecs.forEach(s=>{const mk=attMarks[s.sid];if(mk)markByKey[sidKey(s)]=mk;});
  const records=[];
  let marked=0, absC=0, lateC=0;
  const counted=new Set(); // إحصاء كل طالب مرة واحدة بالعدّاد
  allRecs.forEach(s=>{
    const k=sidKey(s);
    const mk=markByKey[k];
    if(!mk)return;
    if(!counted.has(k)){counted.add(k);marked++;if(mk==='absent')absC++;else if(mk==='late')lateC++;}
    let add=0;
    if(mk==='absent')add=sessionHrs;
    else if(mk==='late')add=sessionHrs/2;
    if(add>0){
      const curHrs=(parseFloat(s.abs)||0)/100*total;
      const newPct=Math.min(Math.round((curHrs+add)/total*1000)/10,100);
      s.abs=newPct;
      // حفظ في كل سجل للطالب بهذه المادة (شعب متعددة → كلها تتحدّث)
      records.push({key:s.key,sid:s.sid,code:s.code,grp:s.grp,absence:newPct});
    }
  });
  if(!marked){showToast('سجّل حضور المتدربين أولاً','w');return;}
  showToast('جاري حفظ الحضور...','i');
  try{
    if(records.length){
      // إرسال عبر JSONP عشان نقرأ الرد ونعرف كم سجل تحدّث فعلياً
      const res=await callWrite('saveAttendance',{records});
      // فحص حالة الرد أولاً: لو رفض الخادم نعرض السبب الحقيقي بدل نجاح وهمي
      if(res && res.status && res.status!=='ok'){
        showToast('❌ الخادم رفض الحفظ: '+attErrMsg(res.msg,res.hint),'e');
        return;
      }
      const upd=(res&&typeof res.updated!=='undefined')?res.updated:null;
      if(upd!==null && upd===0){
        // ما تحدّث ولا سجل → المفتاح/الرقم ما تطابق بالشيت
        showToast('⚠️ ما تحدّث أي سجل بالشيت — تأكد من بيانات الطلاب','e');
        return;
      }
      showToast(`✅ تم حفظ الحضور — ${absC} غياب · ${lateC} تأخير`+(upd!==null?` (${upd} سجل)`:''),'s');
    }else{
      showToast(`✅ تم حفظ الحضور — ${absC} غياب · ${lateC} تأخير`,'s');
    }
    attMarks={}; // مسح الحضور بعد الحفظ الناجح
    attCurrentCourse=null;
    showTPage('attendance',null);
  }catch(e){showToast('تعذر الحفظ — جرب مرة أخرى','e');}
}

// ===== حفظ الغياب الجديد (بالأيام · مربوط بالجدول) =====
async function saveSessionV2(course,code,grp,dateStr){
  if(!courseTotalDays(course,grp,'',true))
    showToast('ℹ️ المادة غير مجدولة — سيُعتمد عدد الحصص المسجلة فعلاً','i');
  // طلاب هذه المادة (الحاليون) — نفس قائمة العرض بالاسم الموحّد أو الرمز
  const allRecs=uniqStudents(attCourseStudents(course,code,true));
  const markByKey={};
  allRecs.forEach(s=>{const mk=attMarks[amKey(course,s.sid)];if(mk)markByKey[sidKey(s)]=mk;});
  const dailyLog=[];  // المصدر الوحيد للحساب: سجل يومي لكل متدرب وحالته
  let marked=0, absC=0, lateC=0;
  const counted=new Set();
  allRecs.forEach(s=>{
    const k=sidKey(s);
    const mk=markByKey[k];
    if(!mk)return;
    if(!counted.has(k)){counted.add(k);marked++;if(mk==='absent')absC++;else if(mk==='late')lateC++;}
    const sCode=s.code||code, sGrp=s.grp||grp;
    dailyLog.push({sid:s.sid,name:s.name,course,code:sCode,grp:sGrp,date:dateStr,
      status:mk==='absent'?'غائب':mk==='late'?'متأخر':'حاضر',
      days:mk==='absent'?1:mk==='late'?0.5:0,term:s.half||''});
  });
  if(!marked){showToast('سجّل حضور المتدربين أولاً','w');return;}
  showToast('جاري حفظ غياب اليوم...','i');
  try{
    // قاعدة الغياب هي المصدر الوحيد. الخادم يحدّث صف اليوم ثم يزامن النسبة.
    // لا نرسل نسبة محسوبة من المتصفح بعده: ذلك كان يضيف غياب اليوم مرة ثانية
    // عند إعادة حفظ التحضير نفسه، فيرفع النسبة بلا غياب جديد.
    const resD=await callWrite('saveDailyAbsence',{records:dailyLog});
    if(resD && resD.status && resD.status!=='ok'){
      showToast('❌ الخادم رفض حفظ الغياب: '+attErrMsg(resD.msg,resD.hint),'e');return;
    }
    await loadAbsenceBase();
    recomputeAbsPct();
    showToast(`✅ تم حفظ غياب ${dateStr} — ${absC} غياب · ${lateC} تأخير`,'s');
    // ⭐ نمسح علامات هذه المادة فقط — تبقى علامات المواد الأخرى المعلّقة كما هي
    const pre=cnk_(course)+'::';
    Object.keys(attMarks).forEach(k=>{if(k.indexOf(pre)===0)delete attMarks[k];});
    attCurrentCourse=null;
    // أعيدت قراءة قاعدة الغياب وحساب النسبة منها، فالعرض لا يضاعف غياب اليوم.
    showTPage('attendance',null);
    // إعادة تحميل صامتة لمزامنة أي تغييرات أخرى
    setTimeout(()=>{if(typeof loadTrainer==='function')loadTrainer().catch(()=>{});},3000);
  }catch(e){showToast('تعذر الحفظ — جرب مرة أخرى','e');}
}

async function saveAttendance(course){
  const ss=students.filter(s=>sameCourse(s.course,course));
  const records=[];
  ss.forEach(s=>{
    const d=attendanceData[s.sid];
    if(d&&d.hours!==''&&d.hours!=null){
      const hours=parseFloat(d.hours)||0;
      const absence=absHoursToPct(hours,s.code); // النسبة المحسوبة
      records.push({key:s.key,sid:s.sid,code:s.code,course:s.course,grp:s.grp,term:s.term,absence});  // ⭐ بدون code/grp كان الخادم يقع على صف خاطئ لو الطالب مسجّل بنفس المادة في شعبتين
    }
  });
  if(!records.length){showToast('لم تُدخل أي ساعات غياب','w');return}
  showToast('جاري الحفظ...','i');
  try{
    const r=await callWrite('saveAttendance',{records});
    if(r&&r.status==='ok') showToast('✅ تم حفظ الحضور في الشيت','s');
    else showToast('❌ الخادم رفض الحفظ: '+attErrMsg((r&&(r.hint||r.msg))||''),'e');
  }catch(e){
    const em=String(e&&e.message||'');
    showToast(em?'❌ تعذر حفظ الحضور: '+attErrMsg(em):'تعذر الحفظ — جرب مرة أخرى','e');
  }
}

// ===== نظام بنود الدرجات التفصيلية =====
// حساب المجموع الأولي لطالب من درجاته المحفوظة
function rbInitTotal(key,code,rub,term){
  let sum=0,any=false;
  rub.forEach(r=>{const v=detailGrade(key,code,r.cat,term);if(v!==''){sum+=parseFloat(v)||0;any=true;}});
  return any?Math.round(sum*10)/10:'—';
}
// إعادة حساب مجموع صف طالب عند الإدخال
function rbSum(cid,sk){
  let sum=0,any=false;
  document.querySelectorAll('.'+cid+'[data-key="'+sk+'"]').forEach(inp=>{
    const max=parseFloat(inp.dataset.max)||0;
    let v=parseFloat(inp.value);
    if(!isNaN(v)){if(v>max){v=max;inp.value=max;}if(v<0){v=0;inp.value=0;}sum+=v;any=true;}
  });
  const tot=document.getElementById('tot-'+cid+'-'+sk);
  if(tot){const t=Math.round(sum*10)/10;tot.textContent=any?t:'—';tot.style.color=t>=60?'var(--acc-g)':t>0?'var(--acc-r)':'#999';}
}
// فتح نافذة إعداد بنود الدرجات
function openRubricSetup(code,course){
  const rub=rubricFor(code);
  const items=rub.length?rub.map(r=>({cat:r.cat,max:r.max})):[{cat:'',max:''}];
  const old=document.getElementById('rubModal');if(old)old.remove();
  const m=document.createElement('div');
  m.id='rubModal';m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  m.innerHTML=`<div style="background:var(--bg,#0a1628);border:1px solid var(--border);border-radius:16px;max-width:480px;width:100%;max-height:88vh;overflow-y:auto;padding:22px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <div style="font-size:17px;font-weight:800;color:var(--text)">⚙️ بنود درجات: ${esc(course)}</div>
      <button onclick="document.getElementById('rubModal').remove()" style="background:none;border:none;color:var(--muted);font-size:22px;cursor:pointer">✕</button>
    </div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:14px">حدّد اسم كل بند ودرجته القصوى · المجموع يجب أن يساوي <b>100</b></div>
    <div id="rubItems">${items.map((it,i)=>rubRow(it,i)).join('')}</div>
    <button class="btn btn-out btn-sm" style="width:100%;margin:8px 0" onclick="rubAddRow()">➕ إضافة بند</button>
    <div id="rubTotalBar" style="text-align:center;font-weight:800;padding:8px;border-radius:8px;margin:8px 0"></div>
    <input type="hidden" id="rubCode" value="${esc(code)}"><input type="hidden" id="rubCourse" value="${esc(course)}">
    <div style="display:flex;gap:10px;margin-top:8px">
      <button class="btn btn-b" style="flex:1" onclick="saveRubricSetup()">💾 حفظ البنود</button>
      <button class="btn btn-out" onclick="document.getElementById('rubModal').remove()">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(m);
  rubUpdateTotal();
}
function rubRow(it,i){
  return `<div class="rub-row" style="display:flex;gap:8px;margin-bottom:8px;align-items:center">
    <input class="rub-cat" placeholder="اسم البند (مثل: واجب)" value="${esc(it.cat||'')}" oninput="rubUpdateTotal()" style="flex:2;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:13px">
    <input class="rub-max" type="number" min="0" max="100" placeholder="الدرجة" value="${it.max||''}" oninput="rubUpdateTotal()" style="flex:1;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:13px">
    <button onclick="this.closest('.rub-row').remove();rubUpdateTotal()" style="background:rgba(231,76,60,.15);color:var(--acc-r);border:none;width:34px;height:34px;border-radius:8px;cursor:pointer;font-size:16px;flex-shrink:0">🗑️</button>
  </div>`;
}
function rubAddRow(){document.getElementById('rubItems').insertAdjacentHTML('beforeend',rubRow({cat:'',max:''}));rubUpdateTotal();}
function rubUpdateTotal(){
  let sum=0;document.querySelectorAll('#rubItems .rub-max').forEach(i=>sum+=parseFloat(i.value)||0);
  const bar=document.getElementById('rubTotalBar');if(!bar)return;
  const ok=sum===100;
  bar.textContent='المجموع: '+sum+' / 100'+(ok?' ✅':' (يجب أن يساوي 100)');
  bar.style.background=ok?'rgba(46,204,113,.15)':'rgba(231,76,60,.12)';
  bar.style.color=ok?'var(--acc-g)':'var(--acc-r)';
}
async function saveRubricSetup(){
  const code=document.getElementById('rubCode').value;
  const rows=[...document.querySelectorAll('#rubItems .rub-row')];
  const items=[];
  for(const r of rows){
    const cat=r.querySelector('.rub-cat').value.trim();
    const max=parseFloat(r.querySelector('.rub-max').value)||0;
    if(cat&&max>0)items.push({cat,max});
  }
  if(!items.length){showToast('أضف بنداً واحداً على الأقل','w');return;}
  const total=items.reduce((a,x)=>a+x.max,0);
  if(total!==100){showToast('مجموع البنود يجب أن يساوي 100 (حالياً '+total+')','w');return;}
  showToast('جاري حفظ البنود...','i');
  try{
    // 🤝 اسم المادة يلزم الخادم ليعرف صاحبها (المُشارِك في الجدول لا يضع البنود)
    const course=String((document.getElementById('rubCourse')||{}).value||'');
    const r=await callWrite('saveRubric',{code,course,items});
    if(r&&r.status!=='ok'&&r.ok!==true){showToast('تعذّر الحفظ'+(r.hint?' — '+r.hint:''),'e');return;}
    document.getElementById('rubModal').remove();
    showToast('✅ تم حفظ بنود الدرجات','s');
    await loadRubrics();
    if(user.role==='t')showTPage('grades',document.getElementById('sn-grades'));
    else showAPage('grades',document.getElementById('sn-grades'));
  }catch(e){showToast('تعذّر الاتصال بالخادم','e');}
}
// حفظ الدرجات التفصيلية
async function saveDetailGrades(code,course){
  const ss=students.filter(s=>sameCourse(s.course,course)&&isActive(s.status));
  if(!guardOwnerWrite(ss,course))return;
  const rub=rubricFor(code);
  const cid='rb_'+cidOf(code);
  const details=[],totals=[];
  ss.forEach(s=>{
    const sk=String(s.key);
    let sum=0,any=false;
    rub.forEach(r=>{
      const inp=document.querySelector('.'+cid+'[data-key="'+sk+'"][data-cat="'+CSS.escape(String(r.cat))+'"]');
      const v=inp?inp.value:'';
      if(v!==''&&v!=null){const g=parseFloat(v)||0;details.push({key:s.key,cat:r.cat,grade:g});sum+=g;any=true;}
    });
    if(any)totals.push({key:s.key,sid:s.sid,grp:s.grp,total:Math.round(sum*10)/10});
  });
  if(!details.length){showToast('أدخل درجة واحدة على الأقل','w');return;}
  showToast('جاري حفظ درجات '+course+'...','i');
  try{
    // الترم يُرسل ليفصل بنود هذا النصف عن بنود نصف سابق بنفس المفتاح
    const termD=String((ss[0]||{}).half||(ss[0]||{}).term||'').trim();
    const payload={token:SESSION.token,action:'saveDetailGrades',code,grp:(ss[0]||{}).grp,term:termD,details,totals};
    // ⭐ POST يقرأ الرد ولا يتقيّد بطول الرابط (يناسب كثرة البنود/الطلاب) — و JSONP احتياطي
    let r=null;
    try{ r=await withRetry(()=>postJSONRead(SCRIPT_URL,payload),2); }
    catch(_){ r=await jsonpCall({action:'saveDetailGrades',data:JSON.stringify({code,grp:(ss[0]||{}).grp,term:termD,details,totals})}); }
    if(!r||(r.status&&r.status!=='ok')){showToast('❌ تعذّر حفظ درجات '+course+': '+attErrMsg(r&&r.msg,r&&r.hint),'e');return;}
    const n=(r&&typeof r.updated!=='undefined')?r.updated:details.length;
    if(n===0){ showToast('⚠️ ما تطابق أي طالب في «'+course+'» — تأكد أنك مدرّب المادة وأن الشعبة صحيحة','w'); return; }
    showToast('✅ تم حفظ درجات '+course+' ('+n+' طالب)','s');
    await loadRubrics();
    if(typeof loadTrainer==='function')setTimeout(()=>loadTrainer().catch(()=>{}),2500);
  }catch(e){showToast('تعذّر الاتصال بالخادم — جرّب مرة أخرى','e');}
}
async function saveGrades(course){
  const ss=students.filter(s=>sameCourse(s.course,course)&&isActive(s.status));
  if(!guardOwnerWrite(ss,course))return;
  const records=[];
  ss.forEach(s=>{
    const grade=gradesData[s.key];
    if(grade!==undefined&&grade!==''){
      records.push({key:s.key,sid:s.sid,code:s.code,grp:s.grp,grade:parseFloat(grade)||0});
    }
  });
  if(!records.length){showToast('لم تُدخل أي درجات','w');return;}
  showToast('جاري حفظ درجات '+course+'...','i');
  try{
    // ⭐ POST يقرأ الرد ولا يتقيّد بطول الرابط (يناسب الفصول الكبيرة) — و JSONP احتياطي
    let r=null;
    try{ r=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'saveGrades',records}),2); }
    catch(_){ r=await jsonpCall({action:'saveGrades',data:JSON.stringify(records)}); }
    if(!r||(r.status&&r.status!=='ok')){
      showToast('❌ تعذّر حفظ درجات '+course+': '+attErrMsg(r&&r.msg,r&&r.hint),'e');return;
    }
    const n=(r&&typeof r.updated!=='undefined')?r.updated:records.length;
    if(n===0){
      showToast('⚠️ ما تطابق أي طالب في «'+course+'» — تأكد أنك مدرّب المادة وأن الشعبة صحيحة','w');return;
    }
    // تحديث فوري بالذاكرة ليظهر الحفظ مباشرة
    ss.forEach(s=>{const g=gradesData[s.key];if(g!==undefined&&g!=='')s.pct=parseFloat(g)||0;});
    showToast('✅ تم حفظ درجات '+course+' ('+n+' طالب) — الغياب لا يؤثر على الرصد','s');
    // مزامنة صامتة بعد ثوانٍ (الكتابة بالشيت قد تتأخر)
    setTimeout(()=>{if(typeof loadTrainer==='function')loadTrainer().catch(()=>{});},2500);
  }catch(e){showToast('تعذّر الاتصال بالخادم — جرّب مرة أخرى','e');}
}

function triggerUpload(course){
  document.getElementById('fu-'+domId(course))?.click();
}

/* ============================================================
 *  📎 المرفقات — رفع حقيقي إلى Drive وتخزين في تبويب «مرفقات المقررات»
 *  (كانت تُنشئ رابطاً مؤقتاً في ذاكرة المتصفح فقط، فتختفي عند التحديث
 *   ولا يراها المتدرب إطلاقاً رغم ظهور رسالة «تم الرفع بنجاح»)
 * ============================================================ */
const ATT_MAX_MB=18;
function fileIcon(n){
  const e=String(n||'').split('.').pop().toLowerCase();
  if(['pdf'].includes(e))return '📕';
  if(['doc','docx'].includes(e))return '📘';
  if(['xls','xlsx','csv'].includes(e))return '📗';
  if(['ppt','pptx'].includes(e))return '📙';
  if(['png','jpg','jpeg','gif','webp','bmp','svg'].includes(e))return '🖼️';
  if(['mp4','mov','avi','mkv','webm'].includes(e))return '🎬';
  if(['mp3','wav','m4a','ogg'].includes(e))return '🎵';
  if(['zip','rar','7z'].includes(e))return '🗜️';
  return '📄';
}
function fmtSize(b){
  const n=parseFloat(b)||0;
  if(n<1024)return n+' بايت';
  if(n<1048576)return (n/1024).toFixed(0)+' ك.ب';
  return (n/1048576).toFixed(1)+' م.ب';
}
function attKey(course){ return normCode(course); }
function attListFor(course){
  const k=attKey(course);
  return (attachments||[]).filter(a=>attKey(a.course)===k||(a.code&&normCode(a.code)===normCode(course)));
}
async function handleFiles(event,course){
  const fls=Array.from(event.target.files||[]);
  event.target.value='';                       // حتى يقبل نفس الملف لو أُعيد اختياره
  await uploadAttachments(fls,course);
}
async function handleDrop(event,course){
  event.preventDefault();
  event.currentTarget.classList.remove('drag');
  await uploadAttachments(Array.from(event.dataTransfer.files||[]),course);
}
async function uploadAttachments(fls,course){
  if(!fls.length)return;
  const rec=(students||[]).find(x=>x.course===course)||(allCourses||[]).find(x=>x.course===course);
  const code=rec?rec.code:'';
  const zone=document.getElementById('uz-'+domId(course));
  let done=0,failed=0;
  for(const f of fls){
    if(f.size>ATT_MAX_MB*1048576){ showToast(`«${f.name}» أكبر من ${ATT_MAX_MB} م.ب`,'w'); failed++; continue; }
    if(zone)zone.innerHTML=`<span class="uz-spin"></span> جاري رفع «${esc(f.name)}» (${done+1}/${fls.length})…`;
    try{
      const b64=await new Promise((res,rej)=>{
        const r=new FileReader();
        r.onload=()=>res(String(r.result).split(',')[1]);
        r.onerror=()=>rej(new Error('read'));
        r.readAsDataURL(f);
      });
      const up=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'uploadFile',
        fileData:b64,fileName:f.name,mime:f.type||'application/octet-stream'}),2);
      if(!up||up.status!=='ok'||!up.url)throw new Error((up&&up.msg)||'تعذّر الرفع');
      const sv=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'saveAttachment',
        code:code,course:course,name:f.name,url:up.url,mime:f.type||'',size:f.size}),2);
      if(!sv||sv.status!=='ok')throw new Error((sv&&sv.msg)||'تعذّر الحفظ');
      attachments.push({id:sv.id,code:code,course:course,name:f.name,url:up.url,
        mime:f.type||'',size:f.size,by:(user&&user.name)||'',uid:(user&&user.id)||'',date:''});
      done++;
    }catch(e){ failed++; showToast(`تعذّر رفع «${f.name}» — ${e.message||''}`,'e'); }
  }
  if(zone)zone.innerHTML='📂 اضغط أو اسحب الملفات هنا للرفع';
  refreshFileList(course);
  if(done)showToast(done===1?'تم رفع الملف ✅':`تم رفع ${done} ملفات ✅`,'s');
  if(!done&&failed)showToast('ما تم رفع أي ملف','e');
}
async function delFile(course,id,name){
  if(!confirm(`حذف «${name}»؟`))return;
  try{
    const r=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'deleteAttachment',id:id}),2);
    if(!r||r.status!=='ok')throw new Error((r&&r.msg)==='forbidden'?'ما عندك صلاحية حذف هذا الملف':'تعذّر الحذف');
    attachments=(attachments||[]).filter(a=>a.id!==id);
    refreshFileList(course);
    showToast('تم الحذف','s');
  }catch(e){ showToast(e.message||'تعذّر الحذف','e'); }
}
function attItemHTML(a,canDel,course){
  return `<div class="file-item">
    <span class="fi-ic">${fileIcon(a.name)}</span>
    <a class="fi-name" href="${escUrl(a.url)}" target="_blank" rel="noopener" title="${escAttr(a.name)}">${esc(a.name)}</a>
    <span class="fi-size">${a.size?fmtSize(a.size):''}</span>
    <a class="fi-dl" href="${escUrl(a.url)}" target="_blank" rel="noopener" title="فتح/تنزيل">⬇️</a>
    ${canDel?`<button class="fi-del" onclick="delFile('${jsq(course)}','${jsq(a.id)}','${jsq(a.name)}')" title="حذف">✕</button>`:''}
  </div>`;
}
function refreshFileList(course){
  const fl=document.getElementById('fl-'+domId(course));
  if(!fl)return;
  const list=attListFor(course);
  const canDel=(role==='a'||role==='t');
  fl.innerHTML=list.length?list.map(a=>attItemHTML(a,canDel,course)).join('')
    :'<div class="fi-empty">ما فيه ملفات مرفوعة لهذا المقرر بعد</div>';
}

