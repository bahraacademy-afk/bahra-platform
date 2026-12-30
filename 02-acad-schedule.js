// ===== UTILS =====
// علامات الحرمان القديمة لا تُعرض كتقدير أكاديمي؛ يبقى الغياب ظاهراً في عموده للتنبيه.
function cleanLegacyLetter(v){const x=n0(v);return /محروم|حرمان/.test(x)?'':x;}
function pillClass(p){return p>=80?'pg':p>=60?'py':'pr'}
function fillClass(p){return p>=80?'pf-g':p>=60?'pf-y':'pf-r'}
function ccClass(p){return p>=80?'cc-g':p>=60?'cc-y':'cc-r'}
// ===== منطق المشاكل الفعلية =====
// أداء منخفض: فقط للمواد التي اترصدت درجتها (>0) وليست حالية (لسه ما خلصت)
// أداء منخفض = مادة منتهية ومجموعها أقل من 60 (المواد الحالية تُقاس بالبنود لا بالمجموع الناقص)
function isLowPerf(c){return !isActive(c.status) && c.pct>0 && c.pct<60}
// مادة حالية فيها بند أو أكثر تحت الحد
function hasWeakItems(c){return typeof weakItemsOf==='function' && weakItemsOf(c).length>0;}
// ===== رصد الرسوب (متطلبات) =====
/* ⚠️ كان هنا تناقضٌ يُظهر للمتدرب «٣ مواد راسب فيها» وهو ناجح فيها:
     • الحرف: ['F','f','هـ','ه','راسب','محروم','ر'] يُقارَن بـ L===x، فحرفٌ
       قديم «هـ» بقي في عمود التقدير بعد تصحيح الدرجة إلى ٧٦٪ يجعلها راسبة —
       بينما isPass تنظر للرقم وحده فتعدّها ناجحة. نفس المادة: ناجحة في
       العدّاد، راسبة في التنبيه.
     • الحرف محسوبٌ من الدرجة أصلاً (هـ = أقل من ٦٠)، فهو تابعٌ لا حَكَم.
   القاعدة الآن: الرقم المرصود هو الحَكَم متى وُجد. ويغلبه شيءٌ واحد:
   كلمةٌ كتبها إنسان صراحةً في عمود التقدير («راسب» أو «محروم») — لأنها
   قرار لا حساب. والحروف الآلية تُستعمل فقط حين لا رقم. */
function explicitFailMark(c){
  const L=String((c&&c.letter)||'').replace(/\s+/g,'').trim();
  // «محروم» علامة قديمة لا تُسقط الدرجة الآن؛ القرار الصريح المتبقي هو «راسب» فقط.
  return /راسب/.test(L);
}
let ACAD_CFG={weeksPerHalf:8,passPct:60,gradeAlertPct:60,absWarn1:10,absWarn2:20,absDeprive:25,makeupMaxHours:0};
let INST_CFG={nameAr:'معهد المعرفة والإبداع العالي للتدريب',nameEn:'High Knowledge and Creativity Institute for Training',city:'بحرة'};
let AUTO_CFG={autoCompleteReqs:true,autoExcuseDeduct:true,autoSyncAbs:true,nightSweep:false,lastRun:''};
function setAutoCfg(c){
  if(!c||typeof c!=='object')return;
  AUTO_CFG=Object.assign({},AUTO_CFG,c);
}
function setAcadCfg(c){
  if(!c||typeof c!=='object')return;
  ACAD_CFG={
    weeksPerHalf:Number(c.weeksPerHalf)||8,
    passPct:Number(c.passPct)||60,
    gradeAlertPct:Number(c.gradeAlertPct)||60,
    absWarn1:Number(c.absWarn1)||10,
    absWarn2:Number(c.absWarn2)||20,
    absDeprive:Number(c.absDeprive)||25,
    makeupMaxHours:Number(c.makeupMaxHours)||0
  };
  WEEKS_PER_HALF=ACAD_CFG.weeksPerHalf;
  window._gradeAlertPct=ACAD_CFG.gradeAlertPct;
  if(typeof MAKEUP_MAX_HOURS!=='undefined')MAKEUP_MAX_HOURS=ACAD_CFG.makeupMaxHours;
}
function setInstCfg(c){
  if(!c||typeof c!=='object')return;
  INST_CFG={
    nameAr:String(c.nameAr||'معهد المعرفة والإبداع العالي للتدريب').trim(),
    nameEn:String(c.nameEn||'High Knowledge and Creativity Institute for Training').trim(),
    city:String(c.city||'بحرة').trim()
  };
}
function isFailed(c){
  if(!c)return false;
  const g=parseFloat(c.pct)||0;
  const L=String(c.letter||'').replace(/\s+/g,'').trim();
  if(explicitFailMark(c))return true;              // قرار مكتوب — يغلب كل حساب
  // الغياب لا يُرسّب ولا يصفّر المادة؛ تبقى هذه الدالة متوافقة مع السجلات القديمة.
  if(g>0)return g<(ACAD_CFG.passPct||60);           // رقمٌ مرصود ⇒ هو الحَكَم
  // بلا رقم: الحرف الآلي وحده يقرر
  return ['F','f','هـ','ه','ر'].indexOf(L)>-1;
}
// ===== مستويات الإنذار للغياب =====
function absLevel(abs){
  abs=parseFloat(abs)||0;
  if(abs>=(ACAD_CFG.absDeprive||25))return {key:'deprived',label:'غياب مرتفع',color:'var(--acc-r)',pill:'pr'};
  if(abs>=(ACAD_CFG.absWarn2||20))return {key:'warn2',label:'إنذار ثاني',color:'var(--acc-y)',pill:'pr'};
  if(abs>=(ACAD_CFG.absWarn1||10))return {key:'warn1',label:'إنذار أول',color:'var(--acc-y)',pill:'py'};
  return {key:'ok',label:'منتظم',color:'var(--acc-g)',pill:'pg'};
}
function isDeprived(abs){return (parseFloat(abs)||0)>=(ACAD_CFG.absDeprive||25);}
// غياب عالي للاشعارات: من الإنذار الأول فأكثر
function isHighAbs(c){return (parseFloat(c.abs)||0)>=(ACAD_CFG.absWarn1||10);}
// مشكلة عامة (للعدّ والتلوين)
function hasIssue(c){return isHighAbs(c)||isLowPerf(c);}

// ⭐ دوال توحيد العدّ بالشخص (متدرب فريد) وبالمادة الفعلية بدل ضرب السجلات (طالب × مادة)
function uniqIssueStudentsCount(list){
  return new Set((list||[]).filter(hasIssue).map(c=>String(c.sid||c.id||'')).filter(Boolean)).size;
}
function uniqDeprivedStudentsCount(list){
  return new Set((list||[]).filter(c=>(parseFloat(c.abs)||0)>=(ACAD_CFG.absDeprive||25)).map(c=>String(c.sid||c.id||'')).filter(Boolean)).size;
}
function completedCourseGroups(list){
  // المقرر (مادة × شعبة × نصف) الذي تم رصد درجاته واكتمل
  const map=new Map();
  (list||[]).forEach(c=>{
    const k=(normCode(c.code)||cnk_(c.course))+'|'+String(c.grp||'').replace(/\.0$/,'').trim()+'|'+termKeyOf(c.half||c.term||'');
    if(!map.has(k))map.set(k,{course:c.course,code:c.code,grp:String(c.grp||'').replace(/\.0$/,'').trim(),half:c.half||c.term||'',recs:[]});
    map.get(k).recs.push(c);
  });
  return [...map.values()].filter(g=>{
    const scored=g.recs.filter(r=>(parseFloat(r.pct)||0)>0||!isActive(r.status));
    return scored.length>0 && scored.length>=Math.ceil(g.recs.length*0.5);
  });
}

// ===== حساب ساعات المادة في النصف المجزأ =====
// ساعات الاتصال أسبوعية × 8 أسابيع = إجمالي ساعات النصف المجزأ
let WEEKS_PER_HALF=8;
// كشف التدريب التعاوني (حالة خاصة: ساعات إجمالية مباشرة + خارج الجدول الأسبوعي)
function isCoopTraining(code){
  const cat=catalog.find(c=>normCode(c.code)===normCode(code));
  const name=cat?cat.name:'';
  return /تدريب\s*تعاوني|التعاوني/.test(name);
}
function courseTotalHours(code){
  const cat=catalog.find(c=>normCode(c.code)===normCode(code));
  const hours=cat?parseFloat(cat.hours)||0:0;
  // التدريب التعاوني: الرقم إجمالي مباشر (تدريب ميداني فصل كامل)
  if(isCoopTraining(code))return hours;
  // باقي المواد: ساعات أسبوعية × عدد الأسابيع
  return hours*WEEKS_PER_HALF;
}
// نسبة الغياب = (ساعات الغياب ÷ إجمالي ساعات المادة) × 100
function absHoursToPct(absHours,code){
  const total=courseTotalHours(code);
  if(!total)return 0;
  return Math.min(Math.round((absHours/total)*1000)/10,100); // خانة عشرية واحدة
}
// تحويل تاريخ (YYYY-MM-DD) إلى اسم اليوم بالعربي
function dateToArDay(dateStr){
  try{
    const d=new Date(dateStr+'T00:00:00');
    const map=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    return map[d.getDay()];
  }catch(e){return '';}
}
// عدد حصص مادة معيّنة في يوم أسبوع معيّن (من الجدول المحفوظ، عبر كل الشعب التي يدرسها الطالب)
function courseSessionsOnDay(course,grp,day){
  const target=cnk_(course), wanted=grpKey(grp);
  const countIn=g=>{let n=0;if(g)for(const slot in g){const [d]=slot.split('|');if(d===day&&cnk_(g[slot].course)===target)n++;}return n;};
  // طابِق الشعبة والمادة بعد التوحيد: «4» = «4.0»، واختلاف الهمزة لا يصنع مادة جديدة.
  let count=0;
  for(const gg in schedule)if(grpKey(gg)===wanted)count+=countIn(schedule[gg]);
  if(count===0){for(const gg in schedule){if(grpKey(gg)===wanted)continue;const n=countIn(schedule[gg]);if(n){count=n;break;}}}
  return count;
}

// ===== نظام الغياب (بالأيام · مربوط بالجدول) =====
// كم يوم بالأسبوع فيه حصص لهذه المادة. المفاتيح والمقام مطابقان للخادم.
function courseDaysPerWeek(course,grp){
  const target=cnk_(course), wanted=grpKey(grp);
  const collect=match=>{
    const set=new Set();
    for(const g in schedule){
      if(!match(g))continue;
      const grid=schedule[g]; if(!grid)continue;
      for(const slot in grid){const [d]=slot.split('|');if(cnk_(grid[slot].course)===target)set.add(d);}
    }
    return set;
  };
  let days=collect(g=>grpKey(g)===wanted);
  // احتياطي للسجلات القديمة التي لا تطابق شعبتها: كل الشعب، لا أول شعبة عشوائياً.
  if(!days.size)days=collect(()=>true);
  return days.size;
}
/* ═══════════ 🚨 مقام نسبة الغياب ═══════════
   كان المقام = (أيام المادة في الأسبوع من تبويب «الجدول» الحالي) × ٨،
   بلا أي نظرٍ إلى ترم المادة. وفيه ثلاث علل تجتمع على رقمٍ غلط:
     ① مادةٌ من نصفٍ انتهى ليست في جدول اليوم ⇒ courseDaysPerWeek تُرجع
       صفراً ⇒ المقام يسقط إلى ٨ (يوم/أسبوع)، فغيابان = ٢٥٪ بالضبط —
       أي حرمانٌ من العدم. (هذا ما ظهر لعلي أبو عروق في «ورشة الكترونية».)
     ② لو لم تُطابق الشعبة بحث في «أي شعبة»، فيستعير مقام شعبةٍ أخرى.
     ③ المقام يُقرأ من جدول اليوم، فكل تعديل على جدول هذا النصف يغيّر
       نِسَب غياب أنصافٍ ماضية بأثر رجعي — والنصف المفروض أن ينتهي.
   القاعدة الآن:
     • نصفٌ جارٍ  → المخطَّط (أيام/أسبوع × أسابيع)، ولا يقلّ عمّا انعقد فعلاً.
       (الغياب للتنبيه فقط، ويُعرض على كامل المقرر لا على ما مضى منه.)
     • نصفٌ انتهى → ما انعقد فعلاً من حصص في «قاعدة الغياب» لذلك الترم:
       رقمٌ ثابت لا يتغيّر بعدها مهما تغيّر الجدول. */
let absHeldMap_={};   // "اسم المادة|شعبة|ترم" → عدد الحصص المنعقدة فعلاً
function heldSessions(course,grp,term){
  const gk=grpKey;
  const tk=t=>String(t||'').replace(/\s+/g,'');
  const k=cnk_(course)+'|'+gk(grp)+'|'+tk(term);
  const s=absHeldMap_[k];
  return s?s.size:0;
}
function isCurrentTerm(term){
  if(!term)return true;                       // بلا ترم ⇒ عاملها كالجارية
  try{
    const cur=(typeof currentHalf==='function')?currentHalf():'';
    if(!cur)return true;
    return termKeyOf(term)===termKeyOf(cur);
  }catch(e){return true;}
}
// إجمالي حصص المادة التي تُقاس عليها النسبة
/* isCurrent: حالة السجل نفسه («حالي» ⇒ جارٍ). نمرّرها صراحةً ولا نستنتج
   النصف الجاري عالمياً: لو لم يبقَ في البيانات أي مادة «حالي» سقط
   الاستنتاج على أقدم نصفٍ فعادت نِسَب الماضي تتبع جدول اليوم. حالة الصف
   لا تلتبس، وهي نفسها ما يقرأه الخادم من العمود L. */
function courseTotalDays(course,grp,term,isCurrent){
  const held=heldSessions(course,grp,term);
  const live=(isCurrent===undefined)?isCurrentTerm(term):!!isCurrent;
  if(!live)return held||0;                    // انتهى ⇒ ما انعقد فعلاً، وإلا لا نخمّن
  const dpw=courseDaysPerWeek(course,grp);
  const planned=dpw*(typeof WEEKS_PER_HALF!=='undefined'?WEEKS_PER_HALF:8);
  return Math.max(planned,held);              // جارٍ ⇒ المخطَّط، ولا يقلّ عمّا انعقد
}
// تحويل أيام الغياب إلى نسبة مئوية (غياب يوم=1 · متأخر=0.5)
function absDaysToPct(absDays,course,grp,term){
  const total=courseTotalDays(course,grp,term);
  if(!total)return 0;
  return Math.min(Math.round(absDays/total*1000)/10,100);
}
// تحويل النسبة المئوية إلى أيام غياب (للعرض/التعديل)
function pctToAbsDays(pct,course,grp,term){
  const total=courseTotalDays(course,grp,term);
  return Math.round(pct/100*total*2)/2; // تقريب لأقرب نص يوم
}
/* نصّ النسبة مع ما خلفها — «٢٥٪ (٢ من ٨ حصص)» — فالرقم يصير قابلاً
   للمراجعة بالعين بدل أن يكون نسبةً مجهولة المصدر. */
function absFrac(c){
  if(!c)return '';
  const total=courseTotalDays(c.course,c.grp,c.half||c.term,isActive(c.status));
  if(!total)return '';
  const days=Math.round((parseFloat(c.abs)||0)/100*total*2)/2;
  const n=v=>Number.isInteger(v)?String(v):String(v);
  return `${n(days)} من ${n(total)} حصة`;
}
function absPctTxt(c){
  const p=Math.round(parseFloat(c&&c.abs)||0);
  const f=absFrac(c);
  return f?`${p}% (${f})`:`${p}%`;
}
// ما هي مواد اليوم (حسب الجدول) لمدرب معيّن — تُرجع المواد التي لها حصة اليوم
/* ============================================================
 * 👨‍🏫 المواد التي يدرّسها المدرب — مصدران لا مصدر واحد
 * ------------------------------------------------------------
 * «سجل المقررات» يحمل مدرّباً واحداً لكل صف متدرب. فإن تقاسم ثلاثة
 * مدربين مادة واحدة (مثل «مشروع»)، ظهرت لصاحب الصفوف وحده واختفت عن
 * الاثنين الآخرين — فلا تحضير ولا رصد، مع أنهم يدرّسونها فعلاً.
 * و«الجدول» يحمل مدرّب كل شعبة، والخادم يصرّح للمُجدوَل أصلاً. فنجمع
 * المصدرين: صفوفه + ما هو مُجدوَل لتدريسه.
 * ============================================================ */
function myTaughtCourses(){
  const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const me=nrm((currentUser&&(currentUser.name||currentUser.sname))||(user&&user.name)||'');
  const map=new Map();                       // nrm(المادة) → {course, code, viaSchedule}
  (students||[]).filter(s=>isActive(s.status)).forEach(s=>{
    const k=nrm(s.course); if(!k)return;
    if(!map.has(k))map.set(k,{course:s.course,code:s.code||'',viaSchedule:false});
  });
  for(const g in (schedule||{})){
    for(const sl in (schedule[g]||{})){
      const c=schedule[g][sl]; if(!c||!schHasTrainer(c.trainer,me))continue;
      const k=nrm(c.course); if(!k)continue;
      if(!map.has(k))map.set(k,{course:c.course,code:c.code||'',viaSchedule:true});
    }
  }
  return [...map.values()];
}
/* الشُعب التي يدرّسها — من صفوفه ومن الجدول معاً */
function myTaughtGroups(){
  const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const me=nrm((currentUser&&(currentUser.name||currentUser.sname))||(user&&user.name)||'');
  const set=new Set();
  (students||[]).filter(s=>isActive(s.status)).forEach(s=>{ if(s.grp)set.add(String(s.grp)); });
  for(const g in (schedule||{})){
    for(const sl in (schedule[g]||{})){
      const c=schedule[g][sl]; if(c&&schHasTrainer(c.trainer,me)&&g)set.add(String(g));
    }
  }
  return [...set].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
}
window.myTaughtCourses=myTaughtCourses;window.myTaughtGroups=myTaughtGroups;

/* ============================================================
 * 🤝 «مُشارِك في التحضير» لا صاحب مادة
 * ------------------------------------------------------------
 * المادة المتقاسَمة (مثل «مشروع»): صاحبها هو مدرّبها في «سجل المقررات» —
 * الرئيسي — وله الدرجات والبنود. ومَن معه في «الجدول» مُشارِك: يحضّر ولا
 * يرصد. والقاعدة نفسها مطبَّقة في الخادم (canWriteCourse_)، فالإخفاء هنا
 * للوضوح لا للحماية: المُشارِك يفهم دوره بدل أن يرصد ثم يُرفض حفظه.
 * ============================================================ */
function nrmName(s){ return String(s||'').replace(/\s+/g,' ').trim(); }
function meName(){ return nrmName((currentUser&&(currentUser.name||currentUser.sname))||(typeof user!=='undefined'&&user&&user.name)||''); }
// أصحاب المادة كما في «سجل المقررات» (عمود المدرب لصفوف المتدربين)
function courseOwnersOf(rows){
  return [...new Set((rows||[]).flatMap(s=>schTrainerList(s.trainer).map(nrmName)).filter(Boolean))];
}
/* مُشارِك = الخادم سلّمني صفوف المادة (لأني مُجدوَل عليها) وصاحبها غيري.
   المادة بلا صاحب مُسجَّل ⇒ لست مُشارِكاً بل مسؤولها (نفس استثناء الخادم). */
function courseParticipation(rows){
  const owners=courseOwnersOf(rows);
  const mine=meName();
  if(typeof role!=='undefined'&&role!=='t')return {participant:false,owners,owner:''};
  const participant=!!owners.length&&!owners.includes(mine);
  return {participant, owners, owner: participant?owners[0]:''};
}
/* حرس الرصد: يمنع المُشارِك مبكراً برسالة تقول مَن يرصد، بدل رفضٍ من الخادم بلا سبب */
function guardOwnerWrite(rows,course){
  const p=courseParticipation(rows);
  if(!p.participant)return true;
  showToast('🤝 أنت مُشارِك في تحضير «'+course+'» — الرصد عند صاحبها '+p.owner,'w');
  return false;
}
window.courseOwnersOf=courseOwnersOf;window.courseParticipation=courseParticipation;window.meName=meName;window.guardOwnerWrite=guardOwnerWrite;

/* ============================================================
 * 📅 التحضير من «الجدول» وحده — وبحدود الشعبة
 * ------------------------------------------------------------
 * مصدران لا مصدر واحد: «الجدول» يقول مَن يحضّر أي شعبة، و«سجل المقررات»
 * يقول مَن يرصد درجاتها. فصاحب المادة لا يحضّر شعبة ليس في جدولها، والمُجدوَل
 * لا يحضّر إلا شعبته. وشعبة ما أحد مُسند لها في الجدول لا تُحضَّر — لكنها
 * تُعرض لصاحبها ببطاقة تقول السبب، لا تختفي بصمت.
 * ============================================================ */
function grpKey(g){
  const raw=String(g==null?'':g).trim();
  const m=raw.match(/[0-9]+(?:\.[0-9]+)?/);
  if(m){const n=Number(m[0]);if(Number.isFinite(n))return String(n);}
  return raw.replace(/\s+/g,' ');
}
// الشُعب المُسندة لهذه المادة في «الجدول» (لأي مدرّب كان)
function scheduledGroupsOf(courseName){
  const out=new Set();
  for(const g in (schedule||{}))
    for(const sl in (schedule[g]||{})){
      const v=schedule[g][sl];
      if(v&&sameCourse(v.course,courseName))out.add(grpKey(g));
    }
  return out;
}
// شُعبي في هذه المادة حسب «الجدول» (ما أُسند لي أنا)
function myScheduledGroupsOf(courseName){
  const me=meName(), out=new Set();
  for(const g in (schedule||{}))
    for(const sl in (schedule[g]||{})){
      const v=schedule[g][sl];
      if(v&&sameCourse(v.course,courseName)&&schHasTrainer(v.trainer,me))out.add(grpKey(g));
    }
  return out;
}
window.grpKey=grpKey;window.scheduledGroupsOf=scheduledGroupsOf;
window.myScheduledGroupsOf=myScheduledGroupsOf;

/* ============================================================
 * 👥 أكثر من مدرّب على حصّة واحدة
 * ------------------------------------------------------------
 * خانة المدرب في «الجدول» كانت اسماً واحداً. صارت تقبل عدة أسماء مفصولة
 * بـ«+» (أو فاصلة عربية/إنجليزية)، وكل قارئ للجدول يفكّها. فالمادة التي
 * يحضرها ثلاثة في الوقت نفسه تُكتب في خلية واحدة بدل ثلاثة صفوف.
 * ============================================================ */
const SCH_SEP=' + ';
function schTrainerList(v){
  return String(v==null?'':v).split(/\s*[+،,]\s*/).map(x=>x.trim()).filter(Boolean);
}
function schTrainerJoin(arr){
  return [...new Set((arr||[]).map(x=>String(x||'').trim()).filter(Boolean))].join(SCH_SEP);
}
// هل هذا الاسم ضمن مدرّبي الخلية؟
function schHasTrainer(cellTrainer,name){
  const nm=nrmName(name);
  return schTrainerList(cellTrainer).some(x=>nrmName(x)===nm);
}
window.schTrainerList=schTrainerList;window.schTrainerJoin=schTrainerJoin;window.schHasTrainer=schHasTrainer;
function todayCoursesForTrainer(trainerName,dayName){
  const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const found=new Map(); // course → {course, grps:Set}
  for(const grp in schedule){
    const g=schedule[grp];
    for(const slot in g){
      const [d]=slot.split('|');
      if(d===dayName && schHasTrainer(g[slot].trainer,trainerName)){
        const c=g[slot].course;
        if(!found.has(c))found.set(c,{course:c,code:g[slot].code,grps:new Set()});
        found.get(c).grps.add(grp);
      }
    }
  }
  return [...found.values()];
}

// ===== المصدر الوحيد للحقيقة: حساب نسب الغياب من تبويب "قاعدة الغياب" =====
// خريطة عامة: مفتاح "sidDigits|codeDigits" → مجموع أيام الغياب
let absenceDaysMap={};        // مفتاح بالرمز: "sid|codeDigits|grp|term" (للسجلات التي فيها رمز)
let absenceDaysMapByName={};  // مفتاح بالاسم: "sid|nameKey|grp|term" (للسجلات القديمة بلا رمز)
let absenceRows=[];           // الصفوف الخام لتبويب "قاعدة الغياب" (لصفحة سجل التحضير)
/* 🚨 مفتاح اسم المادة. كان يزيل المسافات فقط، فـ«دوائر الكترونية» (بلا همزة)
   و«دوائر إلكترونية» مادتان مختلفتان عند النظام وهما واحدة عند الناس:
     • التحضير يطابق اسم «الجدول» باسم «سجل المقررات» ⇒ متدربٌ كُتبت مادته
       بهمزة مختلفة لا يظهر في قائمة التحضير أصلاً («طالب مو طالع»).
     • والغياب يُفهرس بنفس المفتاح ⇒ لو حُفظ التحضير باسمٍ ونُسب للمتدرب
       باسمٍ آخر ظهر غيابه صفراً.
   نوحّد الهمزات والتاء المربوطة والألف المقصورة والتشكيل والتطويل — وهو
   نفس التوحيد المعتمد للتخصصات (arNorm). الاختلافات الإملائية تُدمج،
   والمواد المختلفة فعلاً تبقى مختلفة. */
const cnk_=c=>String(c==null?'':c)
  .replace(/[ً-ْٰـ]/g,'')     // تشكيل وتطويل
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/\s+/g,'').trim();
// تحميل "قاعدة الغياب" وبناء خريطة أيام الغياب لكل طالب/مادة/ترم
async function loadAbsenceBase(){
  try{
    // I:J (المرسل · تاريخ الإرسال) لا يُطلبان إلا إن أرسلهما الخادم — طلب عمودٍ غير موجود يُفشل القراءة
    const wide=((absenceRows||[])[0]||[]).length>8;
    const rows=await fetchSheet('قاعدة الغياب!A:'+(wide?'J':'H')).catch(()=>null);
    // انقطاع القراءة لا يعني أن الغياب صفر: أبقِ آخر بيانات صحيحة بدل تصفير النسب.
    if(!Array.isArray(rows))return;
    buildAbsenceMaps(rows);
  }catch(e){}
}
/* بناء خرائط الغياب من الصفوف — من الشيت أو من النسخة المحفوظة على الجهاز.
   كانت النسخة ترجع الصفوف بلا الخرائط، فأول إعادة حساب تُصفّر نسب الجميع. */
function buildAbsenceMaps(rows){
  try{
    absenceDaysMap={}; absenceDaysMapByName={}; absHeldMap_={};
    absenceRows=rows; // نحتفظ بالصفوف الخام لعرض التحضيرات السابقة
    window._chStartMs=undefined;              // حدود النصف تُحسب من هذه الصفوف
    const onlyDigits=s=>String(s||'').replace(/[^0-9]/g,'');
    // توحيد الشعبة: "شعبة 2" و"2" يصيران "2" — للفصل بين تسجيلات نفس المقرر
    const gk=grpKey;
    const tk=t=>String(t||'').replace(/\s+/g,''); // توحيد اسم الترم (إزالة المسافات)
    // الأعمدة: A=الرقم · B=الاسم · C=المادة · D=رمز · E=شعبة · F=التاريخ · G=الحالة · H=الترم
    for(let i=1;i<rows.length;i++){
      const r=rows[i];
      const sid=onlyDigits(r[0]);
      if(!sid)continue;
      const status=String(r[6]||'').trim();
      /* 📏 المقام: كل تاريخٍ سُجِّل فيه تحضيرٌ لهذه المادة+الشعبة+الترم
         حصةٌ منعقدة — مهما كانت حالة المتدرب فيها (حاضر أو غائب أو معذور).
         هذا عدٌّ لما جرى فعلاً، فيثبت بانتهاء الترم ولا يتبع جدول اليوم. */
      const hcn=cnk_(r[2]), hdt=String(r[5]==null?'':r[5]).trim();
      if(hcn&&hdt){
        const hk=hcn+'|'+gk(r[4])+'|'+tk(r[7]);
        (absHeldMap_[hk]||(absHeldMap_[hk]=new Set())).add(hdt.slice(0,10));
      }
      // الحالات المعروفة وحدها تدخل الحساب. الصف الناقص/الحالة غير المفهومة
      // لا تتحول إلى غياب، والحاضر والمعذور لا يُحسبان.
      if(status!=='غائب'&&status!=='متأخر')continue;
      const days=(status==='متأخر')?0.5:1; // غائب=1 · متأخر=0.5
      // ⭐ نفهرس الغياب دائماً باسم المادة (+الشعبة+الترم) — هذا تعريف «المادة» الذي لا يلتبس.
      //    الرمز قد يكون فارغاً أو مكرَّراً بين مواد مختلفة، فالاعتماد عليه يخلط غياب مادة بأخرى.
      const cn=cnk_(r[2]);
      if(cn){
        const nkey=sid+'|'+cn+'|'+gk(r[4])+'|'+tk(r[7]);
        absenceDaysMapByName[nkey]=(absenceDaysMapByName[nkey]||0)+days;
      }
      // خريطة الرمز = شبكة أمان فقط للسجلات القديمة التي لا تحمل اسم مادة إطلاقاً
      const code=onlyDigits(r[3]);
      if(code&&!cn){
        const key=sid+'|'+code+'|'+gk(r[4])+'|'+tk(r[7]);
        absenceDaysMap[key]=(absenceDaysMap[key]||0)+days;
      }
    }
  }catch(e){}
}
// حساب نسبة الغياب لطالب في مادة من الخريطة (تعتمد على الجدول لإجمالي الأيام)
/* تقدير النسبة بعد معالجة العذر المكتمل — يعدّ صفوف الغياب المطابقة لأيام الطلب،
   وهو نفس ما يفعله الخادم عند الخصم. يرجّع null إن لم يطابق أي صف. */
function excusePreviewDays(r,cc){
  const onlyDigits=x=>String(x||'').replace(/[^0-9]/g,'');
  const gk=grpKey;
  const dk=v=>{ if(!v&&v!==0)return '';
    if(v instanceof Date)return isNaN(v)?'':new Date(v.getTime()-v.getTimezoneOffset()*60000).toISOString().slice(0,10);
    const t=String(v).trim();
    if(/^\d{4}-\d{2}-\d{2}$/.test(t))return t;
    const m=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if(m)return m[3]+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0');
    const p=new Date(t); return isNaN(p)?t:new Date(p.getTime()-p.getTimezoneOffset()*60000).toISOString().slice(0,10); };
  const want={}; let nWant=0;
  String(r.exDates||'').split(/[,،]/).forEach(x=>{const k=dk(x.trim()); if(k){want[k]=true;nWant++;}});
  const sid=onlyDigits(r.sid), cn=cnk_(cc.course), grp=gk(r.grp||cc.grp);
  let days=0, hit=0;
  (absenceRows||[]).slice(1).forEach(row=>{
    if(onlyDigits(row[0])!==sid)return;
    if(cnk_(row[2])!==cn)return;
    if(grp&&gk(row[4])&&gk(row[4])!==grp)return;
    if(nWant&&!want[dk(row[5])])return;
    const st=String(row[6]||'').trim();
    if(st!=='غائب'&&st!=='متأخر')return;
    days+=(st==='متأخر')?0.5:1; hit++;
  });
  return {days,hit};
}
function excusePreviewPct(r,cc){
  const {days,hit}=excusePreviewDays(r,cc);
  if(!hit)return null;                       // لا يوجد غياب مسجّل في تلك الأيام
  const cur=absPctFromBase(cc.sid,cc.code,cc.course,cc.grp,cc.half,isActive(cc.status));
  const total=courseTotalDays(cc.course,cc.grp,cc.half||cc.term,isActive(cc.status))||heldSessions(cc.course,cc.grp,cc.half||cc.term)||(typeof WEEKS_PER_HALF!=='undefined'?WEEKS_PER_HALF:8);
  return Math.max(0,Math.round(Math.max(0,cur-days/total*100)*10)/10);
}
function absPctFromBase(sid,code,course,grp,term,isCurrent){
  const onlyDigits=s=>String(s||'').replace(/[^0-9]/g,'');
  const gk=grpKey;
  const tk=t=>String(t||'').replace(/\s+/g,'');
  // ⭐ الغياب يُحسب لكل مادة على حدة عبر اسم المادة (+الشعبة+الترم) — لا يختلط بمواد اليوم الأخرى
  const nkey=onlyDigits(sid)+'|'+cnk_(course)+'|'+gk(grp)+'|'+tk(term);
  let absDays=absenceDaysMapByName[nkey];
  // شبكة أمان للسجلات القديمة بلا اسم مادة فقط: نطابق بالرمز إن لم يوجد أي غياب مطابق للاسم
  if(absDays===undefined){
    const key=onlyDigits(sid)+'|'+onlyDigits(code)+'|'+gk(grp)+'|'+tk(term);
    absDays=absenceDaysMap[key]||0;
  }
  if(!absDays)return 0; // ⭐ لا يوجد غياب لهذه المادة بالاسم = 0% دائماً
  /* ⚠️ الاحتياطي القديم كان «لو المادة غير مجدولة افترض ٨ حصص» — وهو
     الذي صنع حرماناً من العدم لمواد الأنصاف الماضية (ليست في جدول اليوم
     ⇒ المقام ٨ ⇒ غيابان = ٢٥٪). المقام الآن مشدودٌ إلى ترم المادة نفسها،
     والاحتياطي الأخير = ما انعقد فعلاً، فلا نقسم على رقمٍ متخيَّل. */
  let total=courseTotalDays(course,grp,term,isCurrent);
  if(!total) total=heldSessions(course,grp,term);
  if(!total) return 0;   // لا جدول ولا حصص منعقدة ⇒ لا نخترع نسبة
  return Math.min(Math.round(absDays/total*1000)/10,100);
}
function excuseHoursFromDates(course,grp,dates){
  const perHour=schedConfig.periodHours||2;
  let totalHrs=0;
  const breakdown=[];
  (dates||[]).forEach(dt=>{
    const day=dateToArDay(dt);
    const sessions=courseSessionsOnDay(course,grp,day);
    const hrs=Math.round(sessions*perHour*10)/10;
    totalHrs=Math.round((totalHrs+hrs)*10)/10;
    breakdown.push({date:dt,day,sessions,hrs});
  });
  return {totalHrs,breakdown};
}
// توحيد رمز المقرر: بلا مسافات/تشكيل + توحيد الألف والياء والتاء المربوطة و«.0»
function normCode(c){return String(c==null?'':c).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\.0+$/,'').replace(/[\s\u200f\u200e_-]+/g,'').trim().toLowerCase()}
// ===== المواد العلمية المرتبطة بالمقرر (مستدامة — محفوظة مع المقرر في الخطة) =====
// الصيغة المخزّنة: كل مادة "العنوان @@ الرابط"، والمواد مفصولة بـ " ||| "
function parseMaterials(str){
  return String(str||'').split('|||').map(x=>x.trim()).filter(Boolean).map(x=>{
    const i=x.indexOf('@@');
    if(i>-1)return {title:x.slice(0,i).trim(),url:x.slice(i+2).trim()};
    return {title:'',url:x.trim()};
  }).filter(m=>m.url);
}
function serializeMaterials(arr){
  return (arr||[]).filter(m=>m&&m.url).map(m=>(m.title?m.title+' @@ ':'')+m.url).join(' ||| ');
}
// جلب المواد العلمية لمقرر من الخطة (نظري + عملي) بالمطابقة على الرمز
/* 🔗 رابط المحاضرة عن بُعد
   ⚠️ الرابط يُقرأ من الشيت ويُعرض للمتدربين لينقروه — فلا نقبل إلا http/https.
   مخطّط مثل javascript: كان سيُنفَّذ في متصفّح كل من ضغطه. */
function safeUrl(u){
  u=String(u==null?'':u).trim();
  if(!u)return '';
  if(!/^https?:\/\//i.test(u)){
    if(/^[a-z][a-z0-9+.-]*:/i.test(u))return '';
    u='https://'+u;
  }
  return u.slice(0,500);
}
function courseLink(code){
  const cat=(catalog||[]).find(c=>normCode(c.code)===normCode(code));
  return safeUrl(cat&&cat.link);
}
/* زر «انضم للمحاضرة» — يظهر فقط للمواد الحالية التي لها رابط */
function joinBtnHTML(c,small){
  if(!isActive(c.status))return '';
  const u=courseLink(c.code); if(!u)return '';
  return `<a href="${escAttr(u)}" target="_blank" rel="noopener noreferrer"
    class="btn btn-b ${small?'btn-sm':''} join-btn" style="text-decoration:none;margin-top:10px;width:100%"
    onclick="event.stopPropagation()">📹 انضم للمحاضرة</a>`;
}
/* المدرب يضبط رابط غرفته بنفسه — الخادم يسمح له بتعديل مقرراته فقط */
function openCourseLink(code,courseName){
  const cur=courseLink(code);
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='lnkModal';
  ov.innerHTML=`<div class="modal" style="max-width:520px">
    <div class="modal-title"><span>📹 رابط المحاضرة عن بُعد</span><button class="modal-close" onclick="document.getElementById('lnkModal').remove()">✕</button></div>
    <div style="font-size:13px;font-weight:700;margin:4px 0 2px">${esc(courseName||code||'')}</div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:12px">${esc(code||'')}</div>
    <input id="lnkUrl" value="${escAttr(cur)}" placeholder="zoom.us/j/… أو teams/meet"
      style="width:100%;padding:11px 13px;border:1px solid var(--border);border-radius:10px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px;direction:ltr;text-align:left">
    <div class="alert ab" style="margin:12px 0;font-size:12.5px"><span class="aicon">💡</span>رابط ثابت لغرفتك. كل متدرب مسجّل في المقرر يشوف زر «📹 انضم للمحاضرة» في بطاقة مادته وفي جدول اليوم وقت الحصة. اتركه فارغاً لإخفائه.</div>
    <div class="btn-eq">
      <button class="btn btn-g" onclick="saveCourseLink('${jsq(code)}')">💾 حفظ</button>
      <button class="btn btn-out" onclick="document.getElementById('lnkModal').remove()">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  setTimeout(()=>document.getElementById('lnkUrl')?.focus(),150);
}
async function saveCourseLink(code){
  const raw=(document.getElementById('lnkUrl')||{}).value||'';
  const link=safeUrl(raw);
  if(raw.trim()&&!link){showToast('❌ رابط غير صالح — لازم يبدأ بـ https://','e');return;}
  showToast('جاري الحفظ...','i');
  const res=await callWrite('updateCourse',{records:[{code:code,oldCode:code,link:link}]});
  if(res&&res.status&&res.status!=='ok'){
    showToast('❌ تعذّر الحفظ: '+attErrMsg(res.msg,res.hint),'e');return;
  }
  // حدّث النسخة المحلية فوراً فيظهر الزر بلا انتظار
  const cat=(catalog||[]).find(c=>normCode(c.code)===normCode(code));
  if(cat)cat.link=link;
  document.getElementById('lnkModal')?.remove();
  showToast(link?'✅ انحفظ الرابط — صار يظهر للمتدربين':'✅ أُزيل الرابط','s');
  try{ if(role==='t')buildTrainerApp(); else if(role==='a')showAPage('manage_courses',document.getElementById('sn-manage_courses')); }catch(e){}
}
window.safeUrl=safeUrl;window.courseLink=courseLink;window.joinBtnHTML=joinBtnHTML;
window.openCourseLink=openCourseLink;window.saveCourseLink=saveCourseLink;

function getCourseMaterials(code){
  const cat=(catalog||[]).find(c=>normCode(c.code)===normCode(code));
  return {
    theory: cat?parseMaterials(cat.matTheory):[],
    practical: cat?parseMaterials(cat.matPractical):[]
  };
}
// عنصر عرض واحد للمادة: رابط قابل للضغط لو يبدأ بـ http، وإلا نص عادي (اسم مرجع)
function matChipHTML(m){
  const isLink=/^https?:\/\//i.test(m.url||'');
  const label=m.title||(isLink?'فتح المادة':m.url);
  if(isLink)return `<a href="${escUrl(m.url)}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;background:rgba(46,204,113,.12);color:var(--acc-g);border:1px solid rgba(46,204,113,.3);border-radius:14px;padding:5px 12px;font-size:12px;font-weight:600">📄 ${esc(label)}</a>`;
  return `<span style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.05);color:var(--text);border:1px solid var(--border);border-radius:14px;padding:5px 12px;font-size:12px">📄 ${esc(label)}${m.title&&m.url&&m.title!==m.url?` — ${esc(m.url)}`:''}</span>`;
}
// مفتاح موحّد للطالب: يحوّل الأرقام العربية ويزيل الرموز/المسافات لمنع التكرار
function sidKey(s){
  // ⭐ إصلاح: بيانات طلاب الإداري تستخدم حقل id بينما سجلات المقررات تستخدم sid — نقبل الاثنين
  const raw=String((s&&(s.sid||s.id))||'');
  const en=raw.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const digits=en.replace(/\D/g,'').trim();
  return digits||raw.replace(/\s+/g,'').trim();
}
// فحص موحّد لحالة "حالي" (يتسامح مع المسافات والتشكيل والصيغ المختلفة)
function isActive(status){
  const s=String(status||'').replace(/\s+/g,'').replace(/[ًٌٍَُِّْ]/g,'').trim();
  return s==='حالي'||s==='حالى'||s.startsWith('حالي');
}
// إزالة تكرار الطلاب في مادة: طالب واحد لكل رقم أكاديمي.
// عند وجود تسجيل سابق وحالي لنفس المادة نختار «الحالي» أولاً؛ كان اختيار
// أول صف ثم فلترة الحالة لاحقاً يُخفي الطالب من التحضير رغم تسجيله الحالي.
function uniqStudents(arr){
  const map=new Map();
  arr.forEach(s=>{
    const k=sidKey(s), old=map.get(k);
    if(!old){map.set(k,s);return;}
    const curActive=isActive(s.status), oldActive=isActive(old.status);
    if((curActive&&!oldActive)||
       (curActive===oldActive&&s.grp&&old.grp&&String(s.grp)<String(old.grp)))map.set(k,s);
  });
  return [...map.values()];
}

// ===== مولّد الجدول الأوتوماتيكي =====
// ساعات الاتصال الأسبوعية لمادة (من قاعدة المقررات حسب الرمز)
function weeklyHours(code){
  const cat=catalog.find(c=>normCode(c.code)===normCode(code));
  return cat?(parseFloat(cat.hours)||0):0;
}
// تنسيق الوقت (رقم عشري لساعة بصيغة 12)
function fmtTime(h){
  h=((h%24)+24)%24;
  let hr=Math.floor(h), mn=Math.round((h-hr)*60);
  if(mn===60){hr++;mn=0;}
  const ampm=hr<12?'ص':'م';
  let h12=hr%12; if(h12===0)h12=12;
  return `${h12}:${String(mn).padStart(2,'0')} ${ampm}`;
}
// وقت الحصة رقم p (تبدأ من 0) — مع تخطّي وقت الاستراحة الثابت (12-1 ظهراً)
function periodTime(p){
  let s=schedConfig.startHour+p*schedConfig.periodHours;
  // الاستراحة ثابتة: إذا تجاوزت الحصة وقت بداية الاستراحة، تنزاح بمقدار مدتها
  const bStart=schedConfig.breakStart||12;  // بداية الاستراحة (12 ظهراً)
  const bHrs=schedConfig.breakHours||1;     // مدة الاستراحة (ساعة)
  if(schedConfig.breakStart&&s>=bStart)s+=bHrs;
  const e=s+schedConfig.periodHours;
  return fmtTime(s)+' - '+fmtTime(e);
}
// وقت الاستراحة الثابت (12-1 ظهراً افتراضياً)
function breakTime(){
  const s=schedConfig.breakStart||12;
  return fmtTime(s)+' - '+fmtTime(s+(schedConfig.breakHours||1));
}
// تحديد الحصة التي تأتي الاستراحة بعدها (للعرض في الجدول)
function breakAfterPeriod(){
  if(!schedConfig.breakStart)return -1;
  const bStart=schedConfig.breakStart;
  for(let p=0;p<schedConfig.periodsPerDay;p++){
    const pEnd=schedConfig.startHour+(p+1)*schedConfig.periodHours;
    if(pEnd>=bStart)return p; // الاستراحة بعد هذه الحصة
  }
  return schedConfig.periodsPerDay-1;
}
// يجلب المواد الحالية لشعبة + مدربيها + يحسب عدد الحصص الأسبوعية
// بادئة مفتاح جدول الطالب المخصّص (يُخزَّن مكان الشعبة في تبويب «الجدول»)
const STU_PREFIX='ط#';
function isStuKey(g){return String(g||'').startsWith(STU_PREFIX);}
function stuIdOf(g){return String(g||'').slice(STU_PREFIX.length);}
// «102» و«102.0» شعبة واحدة — الشيت يعيد الرقم أحياناً بكسر عشري
function schGrpKey(g){return isStuKey(g)?String(g).trim():String(g==null?'':g).replace(/\.0+$/,'').trim();}
// جدول شعبة من «الجدول» مهما كان شكل رقمها
function schedOfGrp(grp){
  const k=schGrpKey(grp);
  if(schedule[k])return schedule[k];
  for(const g in schedule)if(schGrpKey(g)===k)return schedule[g];
  return {};
}
function schKeyName(g){
  if(!isStuKey(g))return String(g);
  const s=(students||[]).find(x=>sidEq_(x.id||x.sid,stuIdOf(g)));
  return '👤 '+((s&&s.name)||stuIdOf(g));
}
function schGrpsLabel(gs){
  const L=(gs||[]).filter(Boolean);
  const grp=L.filter(g=>!isStuKey(g)).sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const stu=L.filter(isStuKey).map(schKeyName);
  return [grp.length?(grp.length>1?'الشعب ':'الشعبة ')+grp.join(' و '):''].concat(stu).filter(Boolean).join(' · ');
}
/* ✏️ تعديلات على الجدول لم تُحفظ بعد. التحديث التلقائي كان يعيد قراءة الشيت
   فيمسح جدولاً كاملاً بُني باليد قبل الضغط على «حفظ». */
let _schedDirty=false, _schedVer=0, _schedLoaded=false;
function schTouch(){ _schedDirty=true; _schedVer++; }
window.schTouch=schTouch;
function coursesForSchedule(grp){
  const seen={};
  const list=[];
  const _isStu=isStuKey(grp), _sid=_isStu?stuIdOf(grp):null;
  allCourses.forEach(c=>{
    if(_isStu){ if(!sidEq_(c.sid,_sid))return; } else { if(schGrpKey(c.grp)!==schGrpKey(grp))return; }
    if(!isActive(c.status))return;
    if(isCoopTraining(c.code))return; // التدريب التعاوني ميداني — خارج الجدول الأسبوعي
    const key=normCode(c.code)||c.course;
    if(seen[key])return;
    seen[key]=1;
    const weekly=weeklyHours(c.code); // ساعات الاتصال الأسبوعية من القاعدة
    const sess=Math.max(1,Math.round(weekly/schedConfig.periodHours)||1);
    list.push({code:c.code,course:c.course,trainer:c.trainer||'—',weekly,sessions:Math.min(sess,DAYS.length)});
  });
  return list;
}
// التحقق من تعارض المدرب في نفس اليوم+الحصة عبر كل الشعب
function trainerBusy(grp,day,period,trainer,course){
  if(!trainer||trainer==='—')return false;
  const cn=cnk_(course);
  const names=schTrainerList(trainer);        // «أحمد + سالم» = مدربان لا اسمٌ واحد
  const slot=day+'|'+period;
  for(const g in schedule){
    if(g===grp)continue;
    const cell=schedule[g]&&schedule[g][slot];
    // السماح فقط إذا كان نفس المدرب ينادي نفس المادة (sections من نفس المادة)
    if(cell&&names.some(n=>schHasTrainer(cell.trainer,n))){
      if(cnk_(cell.course)!==cn)return true; // تعارض: مادة مختلفة
    }
  }
  return false;
}
// التحقق من تعارض المعمل في نفس اليوم+الحصة عبر كل الشعب
// السماح بنفس القاعة فقط إذا كانت شعب مدمجة (نفس مادة + نفس مدرب)
function labBusy(grp,day,period,room,course,trainer){
  if(!room)return false;
  const slot=day+'|'+period;
  for(const g in schedule){
    if(g===grp)continue;
    const cell=schedule[g]&&schedule[g][slot];
    if(cell&&cell.room===room){
      // إذا كانت شعب مدمجة (نفس مادة + نفس مدرب) → مسموح مشاركة القاعة
      if(course&&trainer&&cnk_(cell.course)===cnk_(course)&&schTrainerList(trainer).some(n=>schHasTrainer(cell.trainer,n)))continue;
      return true; // قاعة محجوزة بمادة/مدرب مختلف
    }
  }
  return false;
}
// اختيار أول معمل متاح لخانة
function freeLab(grp,day,period){
  for(const lab of LABS){if(!labBusy(grp,day,period,lab))return lab;}
  return LABS[0];
}
// الأيام الفعّالة حسب الإعداد
function activeDays(){return DAYS.slice(0,Math.min(schedConfig.daysCount||DAYS.length,DAYS.length));}

/* ═══════════ الجدول × التخصّصات ═══════════
   كل شعبة تخصّص واحد (المعتمد عند المعهد). فبدل ما يكون اسم الدبلوم
   مكتوباً بيدي في الطباعة — ويطلع غلط أول ما ينضاف تخصص جديد — نقرأه
   من تخصّص متدربي الشعبة نفسها. وإن اختلطت الشعبة (بيانات قديمة) نأخذ
   الأغلب ونبيّن البقية، ولا نكذب على الورقة.                        */
function specOfGrp(g){
  if(isStuKey(g)){
    const s=(students||[]).find(x=>String(x.id)===String(stuIdOf(g)));
    return String((s&&s.spec)||'').trim();
  }
  const cnt={};
  (students||[]).forEach(s=>{
    if(String(s.grp).replace(/\.0$/,'')!==String(g).replace(/\.0$/,''))return;
    const sp=String(s.spec||'').trim(); if(sp)cnt[sp]=(cnt[sp]||0)+1;
  });
  const ks=Object.keys(cnt);
  return ks.length?ks.sort((a,b)=>cnt[b]-cnt[a])[0]:'';
}
// كل تخصصات شعبة (للكشف عن الشعب المختلطة)
function specsOfGrp(g){
  const seen=new Map();
  (students||[]).forEach(s=>{
    if(String(s.grp).replace(/\.0$/,'')!==String(g).replace(/\.0$/,''))return;
    const sp=String(s.spec||'').trim(); if(sp&&!seen.has(specKey(sp)))seen.set(specKey(sp),sp);
  });
  return [...seen.values()];
}
// اسم الدبلوم للعنوان — بلا تكرار كلمة «دبلوم»
function diplomaOf(spec){
  const t=String(spec||'').trim();
  if(!t)return '';
  return /^(دبلوم|برنامج)/.test(t)?t:('دبلوم '+t);
}
// التخصصات الموجودة فعلاً في الشعب (لا سجل التخصصات كله)
function schedSpecs(){
  const seen=new Map();
  (students||[]).forEach(s=>{
    const sp=String(s.spec||'').trim();
    if(sp&&!seen.has(specKey(sp)))seen.set(specKey(sp),sp);
  });
  return [...seen.values()].sort((a,b)=>a.localeCompare(b,'ar'));
}
// شعب تخصّص معيّن (فارغ = كل الشعب)
function grpsOfSpec(spec){
  const k=specKey(spec||'');
  return [...new Set((students||[])
    .filter(s=>!k||specKey(s.spec||'')===k)
    .map(s=>String(s.grp||'').replace(/\.0$/,'')))].filter(Boolean)
    .sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
}
// عنوان الدبلوم لمجموعة شعب — واحد إن اتفقت، وإلا عدّدها
function diplomaForGrps(gs){
  const seen=new Map();
  (gs||[]).forEach(g=>{const sp=specOfGrp(g); if(sp&&!seen.has(specKey(sp)))seen.set(specKey(sp),sp);});
  const L=[...seen.values()];
  if(!L.length)return '';
  if(L.length===1)return diplomaOf(L[0]);
  return L.map(diplomaOf).join(' · ');
}
// توليد جدول لشعبة واحدة — تعبئة مضغوطة من الأحد + أوقات مبكرة + أيام أقل
function generateScheduleFor(grp){
  const courses=coursesForSchedule(grp);
  const grid={};
  const P=schedConfig.periodsPerDay;
  const days=activeDays();
  // بناء قائمة حصص بترتيب round-robin (حصة من كل مادة بالتناوب)
  const queue=[];
  const maxSess=Math.max(0,...courses.map(c=>c.sessions));
  for(let r=0;r<maxSess;r++){
    courses.forEach(c=>{if(r<c.sessions)queue.push(c);});
  }
  // الخانات بالترتيب: الأحد أولاً ثم الأبكر فالأبكر
  const slots=[];
  for(const d of days){for(let p=0;p<P;p++){slots.push({day:d,p});}}
  // تتبّع آخر يوم استُخدم لكل مادة (تجنّب حصتين بنفس اليوم إن أمكن)
  const courseDayCount={};
  queue.forEach(c=>{
    let bestSlot=null;
    let fallback=null;
    // مرّ على الخانات بالترتيب، اختر أول خانة متاحة تحقق الشروط
    for(const s of slots){
      const slot=s.day+'|'+s.p;
      if(grid[slot])continue;
      // فحص تعارض المدرب عالمياً: مسموح فقط إذا كان يعلّم نفس المادة (شعب مدمجة)
      let trainerConflict=false;
      trainerConflict=trainerBusy(grp,s.day,s.p,c.trainer,c.course);
      if(trainerConflict)continue; // تخطّ هذه الخانة — المدرب مشغول بمادة مختلفة
      const dk=c.code+'|'+s.day;
      if(courseDayCount[dk]){if(!fallback)fallback=s;continue;}
      bestSlot=s;break;
    }
    const chosen=bestSlot||fallback;
    if(chosen){
      const slot=chosen.day+'|'+chosen.p;
      if(!grid[slot]){
        // محاولة استخدام نفس القاعة إذا كانت الشعبة المدمجة بنفس المادة/الوقت
        let room=null;
        for(const og in schedule){
          if(og===grp)continue;
          const oc=schedule[og]&&schedule[og][slot];
          if(oc&&cnk_(oc.course)===cnk_(c.course)&&oc.room&&schTrainerList(c.trainer).some(n=>schHasTrainer(oc.trainer,n))){
            room=oc.room;break; // نفس القاعة للشعب المدمجة
          }
        }
        if(!room)room=freeLab(grp,chosen.day,chosen.p);
        grid[slot]={code:c.code,course:c.course,trainer:c.trainer,room};
        courseDayCount[c.code+'|'+chosen.day]=(courseDayCount[c.code+'|'+chosen.day]||0)+1;
      }
    }
  });
  schedule[grp]=grid;
  return grid;
}
// توليد كل الشعب (يحترم تعارض المدرب والمعمل عالمياً)
function generateAllSchedules(){
  const grps=[...new Set(students.map(s=>String(s.grp||'').replace(/\.0$/,'')))].filter(Boolean).sort();
  // جداول الطلاب المخصّصة تبقى — «توليد كل الشعب» لا يخصّها
  const keep={};
  Object.keys(schedule||{}).filter(isStuKey).forEach(k=>{keep[k]=schedule[k];});
  schedule=keep;
  grps.forEach(g=>generateScheduleFor(g));
}
// توليد شعب تخصّص واحد فقط — لا يمسّ جداول التخصصات الأخرى،
// ويحترم تعارض المدرب والقاعة معها لأن schedule الباقي ما زال موجوداً.
function generateSpecSchedules(spec){
  const gs=grpsOfSpec(spec);
  gs.forEach(g=>{ delete schedule[g]; });
  if(gs.length)schTouch();
  gs.forEach(g=>generateScheduleFor(g));
  return gs;
}
// توليد بضغطة زر
function genSchedule(grp){
  if(!coursesForSchedule(grp).length){showToast('ما فيه مواد حالية '+(isStuKey(grp)?'لهذا المتدرب':'للشعبة '+grp)+' — لا شيء لتوليده','w');return;}
  schTouch();
  generateScheduleFor(grp);
  showToast(isStuKey(grp)?'تم توليد جدول الطالب':'تم توليد جدول الشعبة '+grp,'s');
  schRepaint(grp);
}
// توليد كل الشعب بضغطة زر
function genAllSchedule(){
  generateAllSchedules(); schTouch();
  showToast('تم توليد جدول كل الشعب','s');
  schReflow();
}
// توليد تخصّص كامل بضغطة زر
function genSpecSchedule(spec){
  const gs=generateSpecSchedules(spec);
  if(!gs.length){showToast('ما فيه شعب في تخصص '+spec,'w');return;}
  showToast(`تم توليد جداول ${spec} (${gs.length} شعبة)`,'s');
  schReflow();
}
// ===== حفظ وقراءة الجدول من الشيت =====
// حفظ الجدول كله في تبويب "جدول الحصص"
async function saveSchedule(){
  /* الحفظ يستبدل تبويب «الجدول» كاملاً — فلو لم تكتمل قراءته أولاً لمسح
     كل الشعب التي لم تظهر على الشاشة. */
  if(!_schedLoaded||window._fromSnap){
    showToast('الجدول الحالي لم يكتمل تحميله من الخادم — اضغط «تحديث» ثم احفظ','w'); return;
  }
  const _ver=_schedVer;
  const records=[];
  for(const grp in schedule){
    for(const slot in schedule[grp]){
      const c=schedule[grp][slot];
      const [day,p]=slot.split('|');
      records.push({grp,day,period:(parseInt(p)+1),time:periodTime(parseInt(p)),course:c.course,trainer:c.trainer||'',room:c.room||''});
    }
  }
  const filledGrps=Object.keys(schedule).filter(g=>schedule[g]&&Object.keys(schedule[g]).length);
  // حفظ مباشر بدون تأكيد — الشعب الفاضية تظهر "ما عندك جدول" للطالب/المدرب
  showToast('جاري حفظ الجدول...','i');
  try{
    // ⭐ POST يقرأ الرد — لا نُظهر نجاحاً وهمياً بعد جهد بناء جدول كامل
    let r=null;
    try{ r=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'saveSchedule',records,config:schedConfig}),2); }
    catch(e){
      const data=JSON.stringify({records,config:schedConfig});
      if(encodeURIComponent(data).length>JSONP_MAX_DATA)      // أطول من أن يُرسل بالرابط
        r={status:'error',msg:'تعذّر الاتصال بالخادم',hint:writeFailHint(e)+' — تعديلاتك باقية على الشاشة'};
      else r=await jsonpCall({action:'saveSchedule',data});
    }
    if(!r||(r.status&&r.status!=='ok')){ showToast('❌ تعذّر حفظ الجدول: '+attErrMsg(r&&r.msg,r&&r.hint),'e'); return; }
    if(_ver===_schedVer)_schedDirty=false;          // لم يُعدَّل أثناء الإرسال
    showToast(`✅ تم حفظ الجدول (${filledGrps.length} شعبة · ${(r&&r.saved!==undefined)?r.saved:records.length} حصة) — يقدر الطلاب والمدربين يشوفونه`,'s');
  }catch(e){showToast('تعذر الحفظ — جرب مرة أخرى','e');}
}
// قراءة الجدول المحفوظ من الشيت
// الأعمدة: A=الشعبة B=اليوم C=الحصة D=الوقت E=المادة F=المدرب G=القاعة
// تحميل بنود الدرجات والدرجات التفصيلية
async function loadRubrics(){
  const [rub,det]=await Promise.all([
    fetchSheet('بنود الدرجات!A:D').catch(()=>[]),
    fetchSheet('درجات تفصيلية!A:E').catch(()=>[])   // E = الترم (يفصل الأنصاف)
  ]);
  rubrics={};
  for(let i=1;i<rub.length;i++){
    const r=rub[i]; const code=n0(r[0]); if(!code)continue;
    const k=normCode(code);
    if(!rubrics[k])rubrics[k]=[];
    rubrics[k].push({cat:n0(r[1]),max:parseFloat(r[2])||0,order:parseInt(n0(r[3]))||99});
  }
  for(const k in rubrics)rubrics[k].sort((a,b)=>a.order-b.order);
  gradeDetails=[];
  for(let i=1;i<det.length;i++){
    const r=det[i]; if(!n0(r[0]))continue;
    gradeDetails.push({key:n0(r[0]),code:n0(r[1]),cat:n0(r[2]),grade:n0(r[3])===''?'':num(r[3]),term:n0(r[4])});
  }
}
// بنود مادة معيّنة (بالرمز)
function rubricFor(code){return rubrics[normCode(code)]||[];}
/* درجة طالب في بند معيّن.
   ⚠️ المفاتيح القديمة تتكرّر بين الأنصاف (كانت «رمز-رقم» بلا نصف)، فصفّان
   لنصفين مختلفين يحملان المفتاح نفسه. نرجّح الصف الذي ترمه يطابق نصف
   السجل؛ والصفوف القديمة بلا ترم تُقبل كاحتياطي فقط. */
function dgMatch(x,key,code,cat){
  return String(x.key).trim()===String(key).trim()
      && normCode(x.code)===normCode(code)
      && String(x.cat).trim()===String(cat).trim();
}
function detailGrade(key,code,cat,term){
  const tk=termKeyOf(term||'');
  const hits=(gradeDetails||[]).filter(x=>dgMatch(x,key,code,cat));
  if(!hits.length)return '';
  if(tk){
    const exact=hits.find(x=>termKeyOf(x.term||'')===tk);
    if(exact)return exact.grade;
    const bare=hits.find(x=>!termKeyOf(x.term||''));
    if(bare)return bare.grade;
    return '';                        // بنود نصف آخر لا تُعرض هنا
  }
  return hits[0].grade;
}

/* ============================================================
 *  📊 تقييم المتدرب حسب بنود الدرجات (لا حسب مجموع ناقص)
 *  ------------------------------------------------------------
 *  المشكلة: قبل نهاية الترم يكون المرصود بنداً أو بندين فقط،
 *  فيظهر المجموع (مثلاً 38) وكأنه رسوب ويُرسل للمتدرب إيميل «راسب»
 *  وهو أصلاً ما رُصدت له بقية البنود.
 *  الحل: نقارن كل بند بدرجته القصوى. البند الذي أقل من الحد
 *  (60% افتراضياً) = «بند يحتاج تحسين»، و«راسب» لا تُطلق إلا بعد
 *  اكتمال رصد كل البنود.
 * ============================================================ */
const GRADE_ALERT_DEFAULT=60;
function gradeAlertPct(){
  const v=parseFloat(window._gradeAlertPct);
  return (v>0&&v<=100)?v:GRADE_ALERT_DEFAULT;
}
// حالة المتدرب في مادة حسب بنودها
function rubricStanding(rec){
  const rub=rubricFor(rec.code);
  const th=gradeAlertPct();
  if(!rub.length){
    return {hasRubric:false,items:[],graded:0,total:0,complete:!isActive(rec.status),weak:[],earned:0,possible:0,pctOfGraded:null};
  }
  const items=rub.map(r=>{
    const raw=detailGrade(rec.key,rec.code,r.cat,rec.half||rec.term);
    const has=(raw!==''&&raw!==null&&raw!==undefined);
    const max=parseFloat(r.max)||0;
    const val=parseFloat(raw)||0;
    const pct=(has&&max>0)?Math.round(val/max*1000)/10:null;
    return {cat:r.cat,max,val,has,pct,weak:(has&&max>0&&pct<th)};
  });
  const graded=items.filter(x=>x.has);
  const earned=graded.reduce((a,x)=>a+x.val,0);
  const possible=graded.reduce((a,x)=>a+x.max,0);
  return {
    hasRubric:true,items,graded:graded.length,total:items.length,
    complete:(items.length>0&&graded.length===items.length),
    weak:items.filter(x=>x.weak),
    earned,possible,
    pctOfGraded:possible>0?Math.round(earned/possible*100):null
  };
}
// هل اكتمل رصد درجات المادة؟ (لا نسمّيه راسباً قبل ذلك)
function isFinalGraded(rec){
  if(!isActive(rec.status))return true;             // مادة سابقة = مرصودة
  const st=rubricStanding(rec);
  if(st.hasRubric)return st.complete;
  return false;                                      // حالية بلا بنود → لا نحكم عليها
}
// راسب فعلي: اكتمل الرصد والمجموع أقل من 60 (أو الحرفي راسب)
function isConfirmedFail(rec){ return isFinalGraded(rec)&&isFailed(rec); }
// بنود تحتاج تحسين (للمواد الحالية فقط)
function weakItemsOf(rec){
  if(!isActive(rec.status))return [];
  const st=rubricStanding(rec);
  return st.hasRubric?st.weak:[];
}
// نص مختصر للبنود الضعيفة: «الواجبات 8/20 (40%)»
function weakItemsText(rec,sep){
  return weakItemsOf(rec).map(w=>`${w.cat} ${w.val}/${w.max} (${Math.round(w.pct)}%)`).join(sep||' · ');
}
async function loadSchedule(){
  const [rows,cfg]=await Promise.all([
    fetchSheet('الجدول!A:G').catch(()=>null),
    fetchSheet('إعدادات_الجدول!A:B').catch(()=>[])
  ]);
  if(!Array.isArray(rows))return;      // فشلت القراءة ⇒ أبقِ المعروض
  if(_schedDirty)return;               // تعديلات لم تُحفظ ⇒ لا تُمسح بالتحديث
  _schedLoaded=true;
  schedule={};
  for(let i=1;i<rows.length;i++){
    const r=rows[i];
    if(!n0(r[0])||!n0(r[1]))continue;
    const grp=schGrpKey(n0(r[0])), day=n0(r[1]), p=(parseInt(n0(r[2]))||1)-1;
    const slot=day+'|'+p;
    if(!schedule[grp])schedule[grp]={};
    schedule[grp][slot]={course:n0(r[4]),trainer:n0(r[5]),room:n0(r[6])};
  }
  // تحميل إعدادات الجدول المحفوظة (الاستراحة، الأوقات...) إن وُجدت
  if(cfg&&cfg.length>1){
    const map={};
    for(let i=1;i<cfg.length;i++){if(n0(cfg[i][0]))map[n0(cfg[i][0])]=cfg[i][1];}
    const num=(k,d)=>map[k]!==undefined&&map[k]!==''?parseFloat(map[k]):d;
    schedConfig={
      periodsPerDay:num('periodsPerDay',5),
      periodHours:num('periodHours',2),
      startHour:num('startHour',8),
      daysCount:num('daysCount',5),
      breakStart:num('breakStart',12),
      breakHours:num('breakHours',1)
    };
  }
}
// ===== تقرير الجدول القابل للطباعة =====
// جداول المدربين: {مدرب: {يوم|حصة: {course,grp,room}}}
function buildTrainerSchedules(){
  const res={}, names={};
  // الشعب أولاً ثم الجداول المخصّصة: المتدرب الذي يحضر مع شعبته لا يُعدّ حصة ثانية
  const keys=Object.keys(schedule||{}).sort((a,b)=>isStuKey(a)-isStuKey(b));
  for(const grp of keys){
    for(const slot in schedule[grp]){
      const c=schedule[grp][slot];
      schTrainerList(c.trainer).forEach(t=>{
        if(t==='—')return;
        const nk=nrmName(t); const nm=names[nk]||(names[nk]=t);
        if(!res[nm])res[nm]={};
        // دمج الشعب: نفس وقت + نفس مادة → نجمع الشعب
        const ex=res[nm][slot];
        if(!ex){ res[nm][slot]={course:c.course,grps:[grp],rooms:c.room?[c.room]:[]}; return; }
        const same=cnk_(ex.course)===cnk_(c.course);
        if(same&&isStuKey(grp))return;
        if(!same&&!ex.course.split(' / ').some(x=>cnk_(x)===cnk_(c.course)))ex.course+=' / '+c.course;  // تعارض: يظهران معاً
        if(!ex.grps.includes(grp))ex.grps.push(grp);
        if(c.room&&!ex.rooms.includes(c.room))ex.rooms.push(c.room);
      });
    }
  }
  return res;
}
// جداول القاعات: {قاعة: {يوم|حصة: {course,grps,trainer}}}
function buildRoomSchedules(){
  const res={};
  const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
  for(const grp in schedule){
    for(const slot in schedule[grp]){
      const c=schedule[grp][slot];
      const room=c.room||'غير محدد';
      if(!res[room])res[room]={};
      // دمج الشعب: نفس وقت + نفس مادة + نفس مدرب → نجمع الشعب
      const ex=res[room][slot];
      if(ex&&nrm(ex.course)===nrm(c.course)&&nrm(ex.trainer)===nrm(c.trainer)){
        if(!ex.grps.includes(grp))ex.grps.push(grp);
      }else{
        res[room][slot]={course:c.course,grps:[grp],trainer:c.trainer};
      }
    }
  }
  return res;
}
// بناء جدول HTML من شبكة + دالة عرض الخلية (مع عمود الاستراحة)
// لون مميز لكل مدرب (ثابت حسب الاسم) — لتلوين خانات الجدول في الطباعة
const TRAINER_COLORS=['#1a7abf','#e67e22','#27ae60','#8e44ad','#c0392b','#16a085','#d4a017','#2c3e50','#e84393','#00857a','#6c5ce7','#a0522d','#0984e3','#b8860b'];
function trainerColor(name){
  const s=String(name||'').trim();
  if(!s||s==='—')return '#8894a8';
  let h=0; for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  return TRAINER_COLORS[h%TRAINER_COLORS.length];
}

/* ═════════ 🖨️ متغيّرات الورق ═════════
   🚨 كل مستند طباعة هنا يُفتح بـ window.open + document.write، أي مستند
      جديد فاضٍ لا يرث :root من الموقع. وكل CSS فيه يستعمل var(--…) كان
      يسقط: .sec-title (أبيض على تدرّج ساقط ⇒ أبيض على ورقة بيضاء = عنوان
      مختفٍ)، وشارات .danger/.warn/.ok التي تفقد لونها فتضيع دلالتها.
      نحقن هذه القيم في كل مستند مطبوع — وهي قيم مناسبة للورق الأبيض،
      لا ألوان الشاشة الداكنة.                                        */
const PRINT_VARS_=`:root{--brand-deep-1:#0a2348;--brand-deep-2:#1a3a6b;--gold:#c9a227;
  --acc-y:#8a6508;--acc-r:#b3121f;--acc-g:#116b3a;--acc-b:#0f5e94;
  --green:#116b3a;--red:#b3121f;--muted:#5a6b85;--text:#1a2942;--border:#c5cfdd}
/* ⚠️ اللون الصلب بخاصية مستقلة (background-color) لا بالاختصار: اختصار
   background لاحق يصفّر اللون الصلب، فيبقى النص بلا خلفية إن سقط التدرّج. */
.sec-title{background-color:#0a2348}`;
function schReportTable(grid,cellRender){
  const days=activeDays();
  const P=schedConfig.periodsPerDay;
  const bAfter=breakAfterPeriod();
  const showBreak=bAfter>=0&&bAfter<P-1;
  const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
  // رؤوس الأعمدة مع إدراج عمود الاستراحة
  const head='<tr><th class="hc">اليوم</th>'+[...Array(P).keys()].map(p=>{
    const th=`<th>الحصة ${p+1}<br><small>${periodTime(p)}</small></th>`;
    return (p===bAfter&&showBreak)?th+`<th class="brk">☕<br><small>${breakTime()}</small></th>`:th;
  }).join('')+'</tr>';
  const body=days.map(d=>{
    let cells='';
    let p=0;
    while(p<P){
      const c=grid[d+'|'+p];
      if(!c){
        cells+='<td class="e">—</td>';
        if(p===bAfter&&showBreak)cells+='<td class="brk-cell">☕</td>';
        p++; continue;
      }
      // دمج الحصص المتتالية لنفس المادة (ونفس المدرب) — فقط للخلايا المفردة (لا الجدول العام متعدد المواد)
      let span=1;
      const mergeable=c&&!Array.isArray(c)&&c.course;
      if(mergeable){
        while(p+span<P){
          const nx=grid[d+'|'+(p+span)];
          const same=nx&&!Array.isArray(nx)&&nrm(nx.course)===nrm(c.course)&&nrm(nx.trainer||'')===nrm(c.trainer||'');
          const stopAtBreak=showBreak&&(p+span-1)===bAfter; // لا تدمج عبر الاستراحة
          if(!same||stopAtBreak)break;
          span++;
        }
      }
      const spanAttr=span>1?` colspan="${span}"`:'';
      cells+=`<td class="f"${spanAttr}>${cellRender(c)}</td>`;
      const lastP=p+span-1;
      if(showBreak&&lastP===bAfter)cells+='<td class="brk-cell">☕</td>';
      p+=span;
    }
    return `<tr><td class="tc">${d}</td>${cells}</tr>`;
  }).join('');
  return `<table class="rt">${head}${body}</table>`;
}
// طباعة التقرير الكامل
// نافذة خيارات طباعة الجدول — تختار ماذا تطبع
/* ═══════════ 🗑️ حذف الجدول — كامل أو شعبة محددة ═══════════
   الحذف من الذاكرة وحده ما يكفي: الطلاب والمدربون يقرأون تبويب «الجدول»
   من الشيت. فالحفظ بعد الحذف هو ما يُنزل الحذف عليهم فعلاً — والخادم
   يمسح التبويب كاملاً ثم يكتب ما بقي، فحذف شعبة واحدة يبقي البقية. */
function schedFilledKeys(){
  return Object.keys(schedule||{}).filter(g=>schedule[g]&&Object.keys(schedule[g]).length);
}
function openSchedDelete(){
  const keys=schedFilledKeys();
  if(!keys.length){showToast('ما فيه جدول لحذفه','w');return;}
  const grps=keys.filter(g=>!isStuKey(g)).sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const stus=keys.filter(isStuKey);
  const nameOf=k=>{
    if(!isStuKey(k))return 'الشعبة '+k;
    const s=(students||[]).find(x=>String(x.id)===String(stuIdOf(k)));
    return '👤 '+((s&&s.name)||stuIdOf(k));
  };
  const cnt=k=>Object.keys(schedule[k]||{}).length;
  const old=document.getElementById('schDelModal');if(old)old.remove();
  const m=document.createElement('div');
  m.id='schDelModal';m.className='modal-overlay';
  m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  const row=k=>`<label class="prt-chip"><input type="checkbox" class="del-sec" value="${esc(k)}"><span>${esc(nameOf(k))} <b style="opacity:.7">(${cnt(k)} حصة)</b></span></label>`;
  m.innerHTML=`<div style="background:var(--bg,#0a1628);border:1px solid var(--border);border-radius:16px;max-width:520px;width:100%;max-height:88vh;overflow-y:auto;padding:22px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <div style="font-size:18px;font-weight:800;color:var(--acc-r)">🗑️ حذف الجدول</div>
      <button onclick="document.getElementById('schDelModal').remove()" aria-label="إغلاق" title="إغلاق" style="background:none;border:none;color:var(--muted);font-size:22px;cursor:pointer">✕</button>
    </div>
    <label class="prt-row"><input type="radio" name="delMode" value="all" checked onchange="schDelMode()"><span>🧹 حذف الجدول كاملاً (${keys.length} جدول · ${keys.reduce((a,k)=>a+cnt(k),0)} حصة)</span></label>
    <label class="prt-row"><input type="radio" name="delMode" value="some" onchange="schDelMode()"><span>🎯 حذف جداول محددة فقط</span></label>
    <div id="del_secBox" style="display:none;flex-wrap:wrap;gap:6px;margin:0 28px 10px;padding:8px;background:var(--card2);border-radius:8px">
      <div style="width:100%;font-size:11px;color:var(--muted);margin-bottom:4px">حدّد الجداول التي تريد حذفها:</div>
      ${grps.map(row).join('')}${stus.map(row).join('')}
    </div>
    <label class="prt-row" style="margin-top:6px"><input type="checkbox" id="del_push" checked><span>☁️ انشر الحذف للشيت فوراً (يختفي عن الطلاب والمدربين)</span></label>
    <div class="alert aw" style="margin:10px 0 0"><span class="aicon">⚠️</span>الحذف لا يُسترجع — لو أزلت علامة النشر فالحذف يبقى في المتصفح فقط حتى تضغط «💾 حفظ الجدول».</div>
    <div style="display:flex;gap:10px;margin-top:16px">
      <button class="btn btn-r" style="flex:1" onclick="doSchedDelete()">🗑️ احذف</button>
      <button class="btn btn-out" onclick="document.getElementById('schDelModal').remove()">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(m);
}
function schDelMode(){
  const some=document.querySelector('#schDelModal input[name="delMode"][value="some"]');
  const box=document.getElementById('del_secBox');
  if(box)box.style.display=(some&&some.checked)?'flex':'none';
}
async function doSchedDelete(){
  const mode=(document.querySelector('#schDelModal input[name="delMode"]:checked')||{}).value||'all';
  const push=!!(document.getElementById('del_push')||{}).checked;
  let targets;
  if(mode==='all')targets=schedFilledKeys();
  else{
    targets=[...document.querySelectorAll('#schDelModal .del-sec:checked')].map(x=>x.value);
    if(!targets.length){showToast('حدّد جدولاً واحداً على الأقل','w');return;}
  }
  const lbl=mode==='all'?'كل الجداول':targets.map(k=>isStuKey(k)?'جدول طالب':'الشعبة '+k).join('، ');
  const nSlots=targets.reduce((a,k)=>a+Object.keys(schedule[k]||{}).length,0);
  if(!confirm(`⚠️ حذف ${lbl}\n${nSlots} حصة ستُمسح نهائياً.\n\nمتأكد؟`))return;
  targets.forEach(k=>{delete schedule[k];}); schTouch();
  document.getElementById('schDelModal')?.remove();
  showToast(`🗑️ تم حذف ${lbl}`,'s');
  schReflow();
  if(push)await saveSchedule();
  else showToast('ℹ️ الحذف في المتصفح فقط — اضغط «💾 حفظ الجدول» لينزل على الشيت','i');
}
window.openSchedDelete=openSchedDelete;window.doSchedDelete=doSchedDelete;window.schDelMode=schDelMode;

function openSchedPrintOptions(){
  if(!Object.keys(schedule).length||!Object.values(schedule).some(g=>Object.keys(g).length)){
    showToast('ولّد الجدول أولاً','w');return;
  }
  const grps=Object.keys(schedule).filter(g=>Object.keys(schedule[g]).length)
    .sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  // التخصصات الموجودة فعلاً في الشعب التي لها جدول
  const prtSpecs=(()=>{const m=new Map();grps.forEach(g=>{const sp=specOfGrp(g);if(sp&&!m.has(specKey(sp)))m.set(specKey(sp),sp);});return [...m.values()].sort((a,b)=>a.localeCompare(b,'ar'));})();
  const trainers=Object.keys(buildTrainerSchedules()).sort();
  const old=document.getElementById('schPrintModal');if(old)old.remove();
  const m=document.createElement('div');
  m.id='schPrintModal';m.className='modal-overlay';m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  m.innerHTML=`<div style="background:var(--bg,#0a1628);border:1px solid var(--border);border-radius:16px;max-width:520px;width:100%;max-height:88vh;overflow-y:auto;padding:22px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <div style="font-size:18px;font-weight:800;color:var(--text)">🖨️ خيارات طباعة الجدول</div>
      <button onclick="document.getElementById('schPrintModal').remove()" style="background:none;border:none;color:var(--muted);font-size:22px;cursor:pointer">✕</button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <div style="font-size:13px;color:var(--muted)">اختر الأقسام التي تريد طباعتها:</div>
      <button class="btn btn-out btn-sm" onclick="schPrintToggleAll()" id="prt_allBtn">✅ تحديد الكل</button>
    </div>
    <label class="prt-row"><input type="checkbox" id="prt_general" checked><span>📊 الجدول العام الشامل (كل الشعب)</span></label>

    ${prtSpecs.length>1?`<label class="prt-row"><input type="checkbox" id="prt_spec" onchange="document.getElementById('prt_spBox').style.display=this.checked?'flex':'none'"><span>🎓 اطبع تخصصاً معيّناً فقط</span></label>
    <div id="prt_spBox" style="display:none;flex-wrap:wrap;gap:6px;margin:0 28px 10px;padding:8px;background:var(--card2);border-radius:8px">
      <div style="width:100%;font-size:11px;color:var(--muted);margin-bottom:4px">كل تخصّص يطلع بصفحاته وبعنوان دبلومه:</div>
      ${prtSpecs.map(sp=>`<label class="prt-chip"><input type="checkbox" class="prt-sp" value="${esc(sp)}"><span>${esc(sp)}</span></label>`).join('')}
    </div>`:''}

    <label class="prt-row"><input type="checkbox" id="prt_sections" checked onchange="document.getElementById('prt_secBox').style.display=this.checked?'flex':'none'"><span>📋 جداول الشعب (كل شعبة على حدة)</span></label>
    <div id="prt_secBox" style="display:flex;flex-wrap:wrap;gap:6px;margin:0 28px 10px;padding:8px;background:var(--card2);border-radius:8px">
      <div style="width:100%;font-size:11px;color:var(--muted);margin-bottom:4px">حدّد شعباً معيّنة (أو اترك الكل):</div>
      ${grps.map(g=>{const sp=specOfGrp(g);return `<label class="prt-chip"><input type="checkbox" class="prt-sec" value="${esc(String(g))}"><span>شعبة ${esc(String(g))}${sp?` <b style="opacity:.65;font-weight:600">· ${esc(sp)}</b>`:''}</span></label>`;}).join('')}
    </div>

    <label class="prt-row"><input type="checkbox" id="prt_trainers" onchange="document.getElementById('prt_trnBox').style.display=this.checked?'flex':'none'"><span>👨‍🏫 جداول المدربين</span></label>
    <div id="prt_trnBox" style="display:none;flex-wrap:wrap;gap:6px;margin:0 28px 10px;padding:8px;background:var(--card2);border-radius:8px">
      <div style="width:100%;font-size:11px;color:var(--muted);margin-bottom:4px">حدّد مدرّباً معيّناً (أو اترك الكل):</div>
      ${trainers.map(t=>`<label class="prt-chip"><input type="checkbox" class="prt-trn" value="${esc(t)}"><span style="color:${trainerColor(t)}">${esc(t)}</span></label>`).join('')}
    </div>

    <label class="prt-row"><input type="checkbox" id="prt_rooms"><span>🏫 جداول القاعات والمعامل</span></label>

    <div style="display:flex;gap:10px;margin-top:18px">
      <button class="btn btn-b" style="flex:1" onclick="doSchedPrint()">🖨️ طباعة المختار</button>
      <button class="btn btn-out" onclick="document.getElementById('schPrintModal').remove()">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(m);
}
function schPrintToggleAll(){
  const boxes=['prt_general','prt_sections','prt_trainers','prt_rooms'].map(id=>document.getElementById(id));
  const allOn=boxes.every(b=>b&&b.checked);
  boxes.forEach(b=>{if(b){b.checked=!allOn;b.dispatchEvent(new Event('change'));}});
  const btn=document.getElementById('prt_allBtn');if(btn)btn.textContent=allOn?'✅ تحديد الكل':'⬜ إلغاء الكل';
}
function doSchedPrint(){
  const g=id=>document.getElementById(id);
  const opts={
    general:g('prt_general').checked,
    sections:g('prt_sections').checked,
    trainers:g('prt_trainers').checked,
    rooms:g('prt_rooms').checked,
    secList:[...document.querySelectorAll('.prt-sec:checked')].map(c=>c.value),
    trnList:[...document.querySelectorAll('.prt-trn:checked')].map(c=>c.value),
    specList:(g('prt_spec')&&g('prt_spec').checked)?[...document.querySelectorAll('.prt-sp:checked')].map(c=>c.value):[]
  };
  if(!opts.general&&!opts.sections&&!opts.trainers&&!opts.rooms){showToast('اختر قسماً واحداً على الأقل','w');return;}
  document.getElementById('schPrintModal').remove();
  printScheduleReport(opts);
}
async function printScheduleReport(opts){
  // الافتراضي: اطبع كل شي (توافق مع الاستدعاء القديم)
  opts=opts||{general:true,sections:true,trainers:true,rooms:true,secList:[],trnList:[]};
  if(!Object.keys(schedule).length||!Object.values(schedule).some(g=>Object.keys(g).length)){
    showToast('ولّد الجدول أولاً','w');return;
  }
  const logo=(document.querySelector('link[rel="icon"]')||{}).href||'';
  const today=new Date().toLocaleDateString('en-GB');
  // الترم الحالي تلقائياً: من الصفوف النشطة فقط (حالتها "حالي" في عمود L)
  let term='';
  try{
    const cr=await fetchSheet('سجل المقررات!A:L').catch(()=>[]);
    const termCount={};
    for(let i=1;i<cr.length;i++){
      const row=cr[i]||[];
      const half=String(row[10]||'').trim();   // عمود K = النصف المجزأ (الترم)
      const status=String(row[11]||'').trim(); // عمود L = الحالة
      // نحسب فقط الصفوف الحالية النشطة
      if(half && half!=='غير محدد' && isActive(status)){
        termCount[half]=(termCount[half]||0)+1;
      }
    }
    term=Object.keys(termCount).sort((a,b)=>termCount[b]-termCount[a])[0]||'';
  }catch(e){}
  // احتياطي: من البيانات المحمّلة في الذاكرة (النشطة فقط)
  if(!term){
    const termSources=[];
    if(typeof students!=='undefined'&&students.length)termSources.push(...students);
    if(typeof allCourses!=='undefined'&&allCourses.length)termSources.push(...allCourses);
    if(typeof courses!=='undefined'&&courses.length)termSources.push(...courses);
    const tc={};
    termSources.forEach(s=>{const h=(s.half||'').trim();if(h&&h!=='غير محدد'&&isActive(s.status))tc[h]=(tc[h]||0)+1;});
    term=Object.keys(tc).sort((a,b)=>tc[b]-tc[a])[0]||'';
  }
  term=term.replace(/-/g,' ').trim(); // "ترم صيفي-2025/2026" → "ترم صيفي 2025/2026"
  let allGrps=Object.keys(schedule).filter(g=>Object.keys(schedule[g]).length).sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  // ⭐ ترشيح بالتخصّص أولاً — كل تخصّص يطلع بصفحاته وبعنوان دبلومه هو
  if(opts.specList&&opts.specList.length){
    allGrps=allGrps.filter(g=>opts.specList.some(sp=>specKey(sp)===specKey(specOfGrp(g))));
  }
  // تطبيق اختيار الشعب المطلوبة (فارغ = الكل)
  let grps=(opts.secList&&opts.secList.length)?allGrps.filter(g=>opts.secList.includes(g)):allGrps;
  // رتّب الشعب بالتخصّص ثم بالرقم — حتى تطلع شعب كل دبلوم متتابعة في الملف
  grps=grps.slice().sort((a,b)=>{
    const sa=specOfGrp(a)||'￿', sb=specOfGrp(b)||'￿';
    const bySpec=String(sa).localeCompare(String(sb),'ar');
    return bySpec!==0?bySpec:String(a).localeCompare(String(b),'ar',{numeric:true});
  });
  if(!grps.length){showToast('ما فيه شعب مطابقة لاختيارك','w');return;}
  // 1) جداول الشعب — كل شعبة قسم مستقل، وعنوانها يحمل دبلومها
  const secItems=grps.map(g=>({spec:specOfGrp(g),html:`<div class="sec-title">📋 ${esc(schGrpsLabel([g]))}${specOfGrp(g)?` <span class="st-sub">${esc(diplomaOf(specOfGrp(g)))}</span>`:''}</div><div class="block">${schReportTable(schedule[g],c=>`<div style="border-right:4px solid ${trainerColor(c.trainer)};border-radius:3px;padding-right:5px"><b>${esc(c.course)}</b><span style="color:${trainerColor(c.trainer)};font-weight:700">${esc(c.trainer||'')}</span><i>${esc(c.room||'')}</i></div>`)}</div>`}));
  // 2) جداول المدربين — كل مدرب قسم مستقل — مع دمج الشعب المشتركة
  const tSched=buildTrainerSchedules();
  const grpLbl=c=>esc(schGrpsLabel(c.grps&&c.grps.length?c.grps:[c.grp]));
  const trKeys=(opts.trnList&&opts.trnList.length)?Object.keys(tSched).filter(t=>opts.trnList.includes(t)):Object.keys(tSched);
  const trItems=trKeys.map(t=>`<div class="sec-title" style="background:linear-gradient(135deg,${trainerColor(t)},#0a2348)">👨‍🏫 المدرب: ${esc(t)}</div><div class="block">${schReportTable(tSched[t],c=>`<div style="border-right:4px solid ${trainerColor(t)};border-radius:3px;padding-right:5px"><b>${esc(c.course)}</b><span>${grpLbl(c)}</span><i>${esc((c.rooms&&c.rooms.join(' / '))||c.room||'')}</i></div>`)}</div>`);
  // 3) جداول القاعات — كل قاعة قسم مستقل — مع دمج الشعب المشتركة
  const rSched=buildRoomSchedules();
  const rmItems=Object.keys(rSched).map(r=>`<div class="sec-title">🏫 ${esc(r)}</div><div class="block">${schReportTable(rSched[r],c=>`<div style="border-right:4px solid ${trainerColor(c.trainer)};border-radius:3px;padding-right:5px"><b>${esc(c.course)}</b><span>${grpLbl(c)}</span><i style="color:${trainerColor(c.trainer)};font-weight:700">${esc(c.trainer||'')}</i></div>`)}</div>`);
  // 4) الجدول العام الشامل (كل الشعب في جدول واحد)
  const generalGrid={};
  for(const g of grps){
    for(const slot in schedule[g]){
      const c=schedule[g][slot];
      if(!generalGrid[slot])generalGrid[slot]=[];
      // دمج: نفس مادة+مدرب في نفس الوقت → نجمع الشعب
      const ex=generalGrid[slot].find(x=>x.course===c.course&&x.trainer===c.trainer);
      if(ex){if(!ex.grps.includes(g))ex.grps.push(g);}
      else generalGrid[slot].push({course:c.course,trainer:c.trainer,room:c.room,grps:[g]});
    }
  }
  const genCell=arr=>arr.map(c=>`<div style="border-right:4px solid ${trainerColor(c.trainer)};border-radius:3px;padding-right:5px"><b>${esc(c.course)}</b><span>${esc(schGrpsLabel(c.grps))}</span><i style="color:${trainerColor(c.trainer)};font-weight:700">${esc(c.trainer||'')}${c.room?' · '+esc(c.room):''}</i></div>`).join('<hr style="border:none;border-top:1px dashed #d5dce6;margin:4px 0">');
  const genHtml=`<div class="block">${schReportTable(generalGrid,genCell)}</div>`;
  // مفتاح ألوان المدربين
  const allTrainers=[...new Set(Object.values(schedule).flatMap(g=>Object.values(g).map(c=>c.trainer)).filter(t=>t&&t!=='—'))].sort();
  const trainerLegend=allTrainers.length?`<div class="tlegend">${allTrainers.map(t=>`<span class="tl-item"><span class="tl-dot" style="background:${trainerColor(t)}"></span>${esc(t)}</span>`).join('')}</div>`:'';
  // ⭐ ترويسة صفحة متكررة — اسم الدبلوم يتبع تخصّص صفحتها، لا نصّاً ثابتاً.
  //    كان مكتوباً «دبلوم تقنية الإلكترونيات الصناعية والتحكم» في كل ورقة،
  //    فأول ما ينضاف تخصّص ثانٍ تطلع جداوله بعنوان دبلوم غيره.
  const allSpecDip=diplomaForGrps(grps);
  const pgHdr=sp=>{
    const dip=sp?diplomaOf(sp):allSpecDip;
    return `<div class="pg-hdr">${imgSrc(logo)?`<img src="${imgSrc(logo)}" alt="شعار المعهد">`:''}<div><div class="t1">معهد المعرفة والإبداع العالي للتدريب</div><div class="t2">الجدول الدراسي${dip?' — '+esc(dip):''}</div>${term?`<div class="t3">📅 ${term}</div>`:''}</div><div class="meta">تاريخ الإصدار: ${today}</div></div>`;
  };
  // تجميع الأقسام المختارة — كل عنصر (شعبة/مدرب/قاعة) في صفحة مستقلة بترويسة كاملة
  const parts=[];
  if(opts.general)parts.push({spec:'',html:`<div class="sec-title">📊 الجدول العام الشامل${allSpecDip?` <span class="st-sub">${esc(allSpecDip)}</span>`:''}</div>${genHtml}`});
  if(opts.sections)secItems.forEach(h=>parts.push(h));
  if(opts.trainers)trItems.forEach(h=>parts.push({spec:'',html:h}));
  if(opts.rooms)rmItems.forEach(h=>parts.push({spec:'',html:h}));
  if(!parts.length){showToast('اختر قسماً واحداً على الأقل للطباعة','w');return;}
  // نفصل الأقسام بفاصل صفحة + ترويسة (عدا الأول)
  const sectionsHtml=parts.map((p,i)=>i===0?p.html:`<div class="page-break"></div>${pgHdr(p.spec)}${p.html}`).join('');
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>تقرير الجدول الدراسي</title>
  <style>
  /* 🚨 نافذة الطباعة مستند جديد فاضٍ — لا يرث :root من الموقع.
     كانت .sec-title مكتوبة بـ var(--brand-deep-1) ولونها #fff، والمتغيّر
     غير معرّف هنا فالخلفية تسقط شفافة ويبقى نصٌّ أبيض على ورقة بيضاء:
     هذا سبب اختفاء «📋 الشعبة ٢» من المطبوعات. وكذلك var(--acc-y) في
     الترم وخانة الاستراحة واسم القاعة. نعرّفها هنا بقيم ثابتة مناسبة
     للورق الأبيض — ولا نترك متغيّراً بلا تعريف في هذا المستند. */
  ${PRINT_VARS_}
  @page{size:A4 landscape;margin:8mm}
  *{font-family:'Tajawal','Segoe UI',Arial,sans-serif;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .st-sub{font-size:12px;font-weight:600;opacity:.92;margin-right:8px;padding-right:8px;border-right:1px solid rgba(255,255,255,.45)}
  table.rt{table-layout:fixed}
  .tlegend{display:flex;flex-wrap:wrap;gap:6px 14px;padding:10px 14px;background:#f6f8fb;border:1px solid #dde3ec;border-radius:8px;margin-bottom:16px}
  .tl-item{display:flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:#0a2348}
  .tl-dot{width:12px;height:12px;border-radius:50%;display:inline-block;flex-shrink:0}
  body{margin:0;color:#1a2942;background:#fff}
  .hdr{display:flex;align-items:center;gap:16px;border-bottom:3px solid #c9a227;padding-bottom:14px;margin-bottom:18px}
  .hdr img{width:64px;height:64px;border-radius:50%}
  .hdr .t1{font-size:22px;font-weight:800;color:#0a2348}
  .hdr .t2{font-size:13px;color:#5a6b85;margin-top:2px}
  .hdr .t3{font-size:12px;color:var(--acc-y,#8a6508);font-weight:700;margin-top:3px}
  .hdr .meta{margin-right:auto;text-align:left;font-size:12px;color:#5a6b85}
  /* ⚠️ اللون الصلب أولاً ثم التدرّج: لو سقط التدرّج لأي سبب تبقى الخلفية
     كحلية ويبقى العنوان مقروءاً — لا نصّ أبيض على ورقة بيضاء مرة ثانية. */
  .sec-title{font-size:18px;font-weight:800;color:#fff;background-color:#0a2348;background-image:linear-gradient(135deg,var(--brand-deep-1,#0a2348),var(--brand-deep-2,#1a3a6b));padding:10px 16px;border-radius:8px;margin:24px 0 14px;page-break-after:avoid}
  .block{margin-bottom:20px}
  table.rt thead{display:table-header-group}
  table.rt tr{page-break-inside:avoid}
  .block h3{font-size:15px;font-weight:700;color:#0a2348;margin:0 0 8px;padding-right:6px;border-right:4px solid #c9a227}
  table.rt{width:100%;border-collapse:collapse;margin-bottom:6px}
  table.rt th{background:#0a2348;color:#fff;font-size:12px;font-weight:700;padding:8px 4px;border:1px solid #0a2348;text-align:center}
  table.rt th.hc{background:#c9a227;width:90px}
  table.rt th.brk{background:#c9a227;width:46px;font-size:11px}
  table.rt th.brk small{font-size:8px;font-weight:500}
  table.rt td.brk-cell{background:#fdf6e3;color:var(--acc-y,#8a6508);font-weight:700;width:46px;font-size:14px}
  table.rt td{border:1px solid #c5cfdd;padding:6px 4px;text-align:center;vertical-align:middle;font-size:11px;height:52px}
  table.rt td.tc{background:#f0f3f8;font-weight:700;color:#0a2348;font-size:11px;width:90px}
  table.rt td.tc small{font-weight:500;color:#7a8aa3;font-size:9px}
  table.rt td.f{background:#fbf8ef}
  table.rt td.f b{display:block;color:#0a2348;font-size:11px;font-weight:700;line-height:1.3}
  table.rt td.f span{display:block;color:#5a6b85;font-size:9px;margin-top:2px}
  table.rt td.f i{display:block;color:var(--acc-y,#8a6508);font-size:9px;font-style:normal;margin-top:1px}
  table.rt td.e{color:#cfd6e0}
  .page-break{page-break-before:always}
  /* ترويسة كاملة تتكرر أعلى كل قسم/صفحة */
  .pg-hdr{display:flex;align-items:center;gap:16px;border-bottom:3px solid #c9a227;padding-bottom:14px;margin-bottom:18px}
  .pg-hdr img{width:64px;height:64px;border-radius:50%}
  .pg-hdr .t1{font-size:22px;font-weight:800;color:#0a2348}
  .pg-hdr .t2{font-size:13px;color:#5a6b85;margin-top:2px}
  .pg-hdr .t3{font-size:12px;color:var(--acc-y,#8a6508);font-weight:700;margin-top:3px}
  .pg-hdr .meta{margin-right:auto;text-align:left;font-size:12px;color:#5a6b85}
  @media print{
    .noprint{display:none}
  }
  .noprint{position:fixed;top:10px;left:10px;background:#0a2348;color:#fff;border:none;padding:10px 20px;border-radius:8px;cursor:pointer;font-size:14px;font-weight:700;z-index:99}
  .closebtn{position:fixed;top:10px;right:10px;background:#cf1f2f;color:#fff;border:none;width:44px;height:44px;border-radius:50%;cursor:pointer;font-size:22px;font-weight:700;z-index:100;box-shadow:0 2px 8px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;line-height:1}
  @media print{.closebtn{display:none}}
  </style></head><body>
  <button class="noprint" onclick="window.print()">🖨️ اطبع الآن</button>
  <button class="closebtn" onclick="window.close()" title="إغلاق">✕</button>
  <div class="noprint" style="position:fixed;top:56px;left:10px;background:#c9a227;color:#000;padding:8px 14px;border-radius:8px;font-size:12px;font-weight:700;max-width:220px;z-index:99">⚠️ اختر الاتجاه: <u>أفقي Landscape</u></div>
  <div class="hdr">
    ${imgSrc(logo)?`<img src="${imgSrc(logo)}" alt="شعار المعهد">`:''}
    <div><div class="t1">معهد المعرفة والإبداع العالي للتدريب</div><div class="t2">الجدول الدراسي${allSpecDip?' — '+esc(allSpecDip):''}</div>${term?`<div class="t3">📅 ${esc(term)}</div>`:''}</div>
    <div class="meta">تاريخ الإصدار: ${today}<br>الدوام: ${fmtTime(schedConfig.startHour)} · ${schedConfig.periodsPerDay} حصص</div>
  </div>
  ${trainerLegend}
  ${sectionsHtml}
  </body></html>`;
  const w=window.open('','_blank');
  if(!w){showToast('فعّل النوافذ المنبثقة للطباعة','w');return;}
  w.document.write(html);
  w.document.close();
}
// سحب وإفلات لتعديل الجدول يدوياً
function schDrag(e,grp,slot){e.dataTransfer.setData('text',grp+'::'+slot)}
function schDrop(e,grp,toSlot){
  e.preventDefault();
  const data=e.dataTransfer.getData('text');
  // ===== سحب مادة من القائمة الجانبية =====
  if(data.indexOf('PAL::')===0){
    const src=window._schPalCourse;
    if(!src)return;
    const [toDay,toP]=toSlot.split('|');
    // فحص التعارض — تحذير فقط (لا يمنع)
    let warn='';
    if(src.trainer&&src.trainer!=='—'&&trainerBusy(grp,toDay,toP,src.trainer,src.course))
      warn=`⚠️ تنبيه: المدرب ${src.trainer} عنده مادة أخرى في نفس الوقت (تم الوضع مع التعارض)`;
    if(!schedule[grp])schedule[grp]={};
    schTouch();
    schedule[grp][toSlot]={course:src.course,code:src.code,trainer:src.trainer,room:(LABS&&LABS[0])||''};
    showToast(warn||'✅ تمت إضافة المادة للحصة',warn?'w':'s');
    schRepaint(grp);
    return;
  }
  // ===== نقل داخل الجدول =====
  const [fromGrp,fromSlot]=data.split('::');
  if(fromGrp!==String(grp)||fromSlot===toSlot)return; // نفس الشعبة فقط
  const g=schedule[grp];
  if(!g||!g[fromSlot])return;
  const moving=g[fromSlot];
  const target=g[toSlot];
  const [toDay,toP]=toSlot.split('|');
  // فحص التعارضات — تحذير فقط (لا يمنع النقل)
  let warn='';
  if(moving.trainer&&moving.trainer!=='—'&&trainerBusy(grp,toDay,toP,moving.trainer,moving.course))
    warn=`⚠️ تعارض: المدرب ${moving.trainer} مشغول بمادة أخرى في نفس الوقت (تم النقل)`;
  else if(moving.room&&labBusy(grp,toDay,toP,moving.room,moving.course,moving.trainer))
    warn=`⚠️ تعارض: المعمل ${moving.room} محجوز في نفس الوقت (تم النقل)`;
  // تبديل أو نقل
  schTouch();
  if(target){g[fromSlot]=target;}else{delete g[fromSlot];}
  g[toSlot]=moving;
  showToast(warn||'✅ تم نقل الحصة بنجاح',warn?'w':'s');
  schRepaint(grp);
}
// سحب مادة من القائمة الجانبية
function schPalDrag(e,grp,code){
  const list=coursesForSchedule(grp);
  const c=list.find(x=>normCode(x.code)===normCode(code));
  window._schPalCourse=c?{course:c.course,code:c.code,trainer:c.trainer}:null;
  e.dataTransfer.setData('text','PAL::'+grp+'::'+code);
  e.dataTransfer.effectAllowed='copy';
}
function schClear(grp,slot){
  if(!schedule[grp]||!schedule[grp][slot])return;
  const c=schedule[grp][slot];
  if(!confirm(`⚠️ هل تريد حذف: ${c.course}\nالمدرب: ${c.trainer||'—'}\n\nسيتم حذفها من الجدول بشكل نهائي`))return;
  delete schedule[grp][slot]; schTouch();
  showToast('✅ تم حذف الحصة من الجدول','s');
  schRepaint(grp);
}
// تغيير معمل خانة مع تنبيه التعارض
/* 👥 مدربو الحصّة — المادة الواحدة قد يحضرها أكثر من مدرّب في الوقت نفسه
   (كالمشروع والورش). نختارهم هنا بدل تكرار صفوف في الجدول. */
function openSchTrainers(grp,slot){
  const c=(schedule[grp]||{})[slot]; if(!c){showToast('الحصة فاضية','w');return;}
  const cur=new Set(schTrainerList(c.trainer).map(nrmName));
  const [day,p]=String(slot).split('|');
  const list=(trainersDB||[]).filter(t=>String(t.name||'').trim());
  const old=document.getElementById('schTrModal'); if(old)old.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='schTrModal';
  ov.onclick=e=>{ if(e.target===ov)ov.remove(); };
  const row=t=>{
    const on=cur.has(nrmName(t.name));
    // تعارض: عنده مادة أخرى بنفس الوقت
    const busy=!on&&typeof trainerBusy==='function'&&trainerBusy(grp,day,p,t.name,c.course);
    return `<label class="sch-tr-row">
      <input type="checkbox" class="sch-tr-cb" value="${escAttr(t.name)}" ${on?'checked':''}>
      <span style="flex:1;min-width:0">${esc(t.name)}${t.spec?`<span style="font-size:11px;color:var(--muted)"> · ${esc(t.spec)}</span>`:''}</span>
      ${busy?'<span class="pill py" style="font-size:10px">مشغول هذا الوقت</span>':''}
    </label>`;
  };
  ov.innerHTML=`<div class="modal" style="max-width:520px;max-height:86vh;overflow-y:auto">
    <div class="modal-title"><span>👥 مدربو الحصّة</span>
      <button class="modal-close" onclick="document.getElementById('schTrModal').remove()">✕</button></div>
    <div style="font-size:12.5px;color:var(--muted);margin:4px 0 12px;line-height:1.75">
      <b style="color:var(--text)">${esc(c.course)}</b> · الشعبة ${esc(String(grp))} · ${esc(day)} الحصة ${(+p)+1}<br>
      اختر مدرّباً أو أكثر — كلهم يحضّرون هذه المادة، والدرجات تبقى لصاحبها في «سجل المقررات».
    </div>
    <div id="schTrList">${list.length?list.map(row).join(''):'<div class="empty">ما فيه مدربون مسجّلون</div>'}</div>
    <div class="btn-eq" style="margin-top:14px">
      <button class="btn btn-g" onclick="saveSchTrainers('${jsq(grp)}','${jsq(slot)}')">💾 اعتمد</button>
      <button class="btn btn-out" onclick="document.getElementById('schTrModal').remove()">إلغاء</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
}
function saveSchTrainers(grp,slot){
  const c=(schedule[grp]||{})[slot]; if(!c)return;
  const picked=[...document.querySelectorAll('#schTrModal .sch-tr-cb:checked')].map(x=>x.value);
  c.trainer=schTrainerJoin(picked); schTouch();
  document.getElementById('schTrModal')?.remove();
  showToast(picked.length
    ? `✅ ${picked.length} مدرّب على «${c.course}» — احفظ الجدول ليسري`
    : '⚠️ الحصة بلا مدرّب — ما يظهر لها تحضير عند أحد','s');
  schRepaint(grp);
}
window.openSchTrainers=openSchTrainers;window.saveSchTrainers=saveSchTrainers;

function schSetRoom(grp,slot,room){
  if(!schedule[grp]||!schedule[grp][slot])return;
  const [day,p]=slot.split('|');
  const c=schedule[grp][slot];
  if(labBusy(grp,day,p,room,c.course,c.trainer)){
    showToast('⛔ المعمل محجوز بمادة أخرى بنفس الوقت','e');
    schRepaint(grp);return;
  }
  schedule[grp][slot].room=room; schTouch();
}
function gradeToGPA(g){
  g=parseFloat(g)||0;
  if(g>=95)return 5.00;
  if(g>=90)return 4.75;
  if(g>=85)return 4.50;
  if(g>=80)return 4.00;
  if(g>=75)return 3.50;
  if(g>=70)return 3.00;
  if(g>=65)return 2.50;
  if(g>=60)return 2.00;
  return 1.00;
}
// ⭐ المقررات المكتملة فقط (المواد السابقة التي رُصدت لها درجات) — تُستثنى المواد الحالية من حساب المعدل
// المنطق: مثل الجامعات، الترم الحالي ما يُحسب في المعدل التراكمي حتى ترصد درجاته النهائية
/* المكتملة المحتسبة: انتهت ولها درجة مرصودة.
   هذه الدالة مصدر المعدّل التراكمي والترتيب وحدهما.
   المادة التي انتهت بلا درجة لا تدخل المعدّل كأنها صفر،
   والغياب لا يصفّر الدرجة ولا يغيّر احتسابها. */
function completedCourses(list){return (list||[]).filter(c=>!isActive(c.status)&&isScored(c));}
function hasCompleted(list){return completedCourses(list).length>0;}
// متوسط الدرجات من المكتملة فقط (رقم، 0 لو ما فيه مكتمل)
/* ⚠️ كان يحسب من «المواد المكتملة» فقط. والمعهد في منتصف الترم تكون كل
   مواده «حالي» — فلا مكتمل أصلاً، فيرجع صفراً، فتظهر «متوسط الدرجات ٠٪»
   في كل الشاشات بينما الدرجات مرصودة فعلاً. صار يحسب من كل مادة رُصدت
   درجتها، حالية كانت أو سابقة. (المعدّل التراكمي gpaFrom يبقى على
   المكتملة وحدها — هذا هو العرف الأكاديمي الصحيح.) */
function avgPct(list){ return avgScoredNum(list); }
/* ============================================================
 * 📊 تعريف واحد لـ«المتوسط»
 * ------------------------------------------------------------
 * كان المتوسط يُحسب بطريقتين مختلفتين في المنصة:
 *   • avgPct → المواد المكتملة فقط، فيتجاهل الترم الحالي كله.
 *   • متوسط خام في ٢٠ موضعاً → يقسم على كل الصفوف، فمادة لم تُرصد
 *     درجتها بعد تدخل في الحساب كأنها صفر وتسحب المتوسط لأسفل.
 * لذلك ظهر مدرّب متوسطه ٣٨٪ ومواده المعروضة ٨٢٪ و٨٦٪ و٤١٪.
 * القاعدة الآن: يُحسب المتوسط من المواد التي **رُصدت** درجتها فقط —
 * حالية كانت أو سابقة — وما لم يُرصد لا يُحسب صفراً بل يُستثنى،
 * وإن لم يُرصد شيء تُعرض «—» لا «٠٪».
 * ============================================================ */
/* الدرجة المحتسبة هي الدرجة المرصودة فعلاً؛ الغياب لا يصفّرها.
   الرسوب الصريح المكتوب في التقدير يُوحَّد مع النتيجة الرقمية حتى
   لا تظهر المادة ناجحة في شاشة وراسبة في أخرى. */
function effPct(c){ return explicitFailMark(c)?0:(parseFloat(c&&c.pct)||0); }
const isScored=c=>(parseFloat(c&&c.pct)||0)>0;
/* اختبار النجاح موحّد في جميع الشاشات، ولا علاقة له بنسبة الغياب. */
/* ناجح = ليس راسباً أصلاً + درجته المحتسبة ٦٠ فأكثر.
   ربطُها بـisFailed يمنع عودة التناقض: لا يمكن أن تكون المادة ناجحة
   وراسبة في آنٍ مهما تغيّرت القواعد لاحقاً. */
function isPass(c){ return !isFailed(c) && effPct(c)>=(ACAD_CFG.passPct||60); }
window.effPct=effPct;window.isPass=isPass;
function scoredOf(list){return (list||[]).filter(isScored);}
function scoredCount(list){return scoredOf(list).length;}
function avgScored(list){
  const d=scoredOf(list);
  if(!d.length)return null;                       // لا شيء مرصود — ليس صفراً
  return Math.round(d.reduce((a,c)=>a+effPct(c),0)/d.length);   // بالدرجة المحتسبة
}
function avgScoredNum(list){const v=avgScored(list);return v===null?0:v;}   // للأشرطة والترتيب
function avgScoredTxt(list){const v=avgScored(list);return v===null?'—':v+'%';}
window.isScored=isScored;window.avgScored=avgScored;window.avgScoredTxt=avgScoredTxt;
window.avgScoredNum=avgScoredNum;window.scoredCount=scoredCount;
// متوسط الدرجات للعرض (يظهر — لو ما فيه مواد مكتملة)
function avgPctDisplay(list){ return avgScoredTxt(list); }   // «—» حين لا شيء مرصود، لا «٠٪»

function gpaFrom(list){
  const done=completedCourses(list); // المواد المكتملة فقط
  if(!done.length)return '0.00';
  const sum=done.reduce((a,c)=>a+gradeToGPA(effPct(c)),0);   // بالدرجة المحتسبة
  return (sum/done.length).toFixed(2);
}
// المعدل للعرض (يظهر — لو ما خلّص ولا مادة)
function gpaDisplay(list){return hasCompleted(list)?gpaFrom(list):'—';}
// (كان يوجد تعريفان لـgpaColor والثاني يلغي الأول بصمت — أُبقي تعريف واحد بمقياس 5.00 أدناه)
// تحويل الدرجة لنقاط المعدل (من 5) حسب نظام التدريب التقني
function gpaPoint(g){
  if(g>=95)return 5.0;
  if(g>=90)return 4.75;
  if(g>=85)return 4.5;
  if(g>=80)return 4.0;
  if(g>=75)return 3.5;
  if(g>=70)return 3.0;
  if(g>=65)return 2.5;
  if(g>=60)return 2.0;
  return 1.0;
}
// حساب المعدل التراكمي من 5 لقائمة مقررات
function calcGPA(list){
  const done=completedCourses(list); // المواد المكتملة فقط
  if(!done.length)return 0;
  const sum=done.reduce((a,c)=>a+gpaPoint(effPct(c)),0);     // بالدرجة المحتسبة
  return (sum/done.length).toFixed(2);
}
// لون المعدل من 5
// ⭐ لون المعدّل — مقياس 5.00 (gradeToGPA أقصاها 5.00 وكل الواجهات تعرض «/5»)
function gpaColor(g){g=parseFloat(g)||0;return g>=4.5?'var(--acc-g)':g>=3.5?'var(--acc-b)':g>=2.5?'var(--acc-y)':'var(--acc-r)'}
/* التقدير العام من متوسط الدرجات — نفس حدود الأكاديمية (٩٠/٨٠/٧٠/٦٠) */
function honorOf(n){n=parseFloat(n)||0;return n>=90?'ممتاز':n>=80?'جيد جداً':n>=70?'جيد':n>=60?'مقبول':'—';}
function honorTxt(list){const a=avgScored(list);return a==null?'—':honorOf(a);}
window.honorOf=honorOf;window.honorTxt=honorTxt;
function animCards(){
  setTimeout(()=>{
    document.querySelectorAll('.mcard').forEach((el,i)=>{el.classList.add('anim-scale','d'+(Math.min(i+1,6)));});
    document.querySelectorAll('.ccard').forEach((el,i)=>{el.classList.add('anim-up','d'+(Math.min(i+1,6)));});
    document.querySelectorAll('.iitem').forEach((el,i)=>{el.classList.add('anim-up','d'+(Math.min(i+1,6)));});
    document.querySelectorAll('.alert').forEach((el,i)=>{el.classList.add('anim-right','d'+(Math.min(i+1,6)));});
    document.querySelectorAll('.banner').forEach(el=>el.classList.add('anim-up'));
    initScrollObs();
    animNums();
  },50);
}

function initScrollObs(){
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')});
  },{threshold:.1,rootMargin:'0px 0px -30px 0px'});
  document.querySelectorAll('.anim-up,.anim-scale,.anim-right').forEach(el=>obs.observe(el));
}

function animNums(){
  document.querySelectorAll('.mnum[data-target]').forEach(el=>{
    const tgt=parseInt(el.dataset.target)||0;
    const suf=el.dataset.suffix||'';
    let cur=0,step=Math.max(1,Math.ceil(tgt/30));
    const t=setInterval(()=>{
      cur=Math.min(cur+step,tgt);
      el.textContent=cur+suf;
      if(cur>=tgt)clearInterval(t);
    },40);
  });
}

function showToast(msg,type='i'){
  const tc=document.getElementById('toastContainer');
  const t=document.createElement('div');
  const icons={i:'ℹ️',s:'✅',e:'❌',w:'⚠️'};
  t.className=`toast toast-${type}`;
  t.innerHTML=`<span class="toast-icon">${icons[type]||'ℹ️'}</span><span>${esc(msg)}</span>`;
  tc.appendChild(t);
  setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300)},3500);
}

function initParticles(){
  const bg=document.querySelector('.bg-layer');
  if(!bg||bg.querySelector('.part'))return;
  for(let i=0;i<8;i++){
    const p=document.createElement('div');
    p.className='part';
    const s=Math.random()*3+1;
    p.style.cssText=`position:absolute;width:${s}px;height:${s}px;border-radius:50%;left:${Math.random()*100}%;background:rgba(${Math.random()>.5?'230,57,70':'26,122,191'},${Math.random()*.3+.1});animation:particleRise ${Math.random()*15+10}s linear ${Math.random()*10}s infinite`;
    bg.appendChild(p);
  }
}

// ===== نافذة عامة لعرض قائمة (إشعارات / حالات) =====
function renderListModal(title,items,emptyMsg){
  if(!items.length){showToast(emptyMsg,'s');return}
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.innerHTML=`<div class="modal mlist">
    <div class="modal-title">${title} <span style="font-size:12px;font-weight:600;color:var(--muted);margin-inline-start:auto;margin-inline-end:10px">${items.length}</span><button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button></div>
    <div class="modal-body">${items.map(a=>`<div class="alert ${a.type}"><span class="aicon">${a.icon}</span>${a.msg}</div>`).join('')}</div>
    <div class="btn-row" style="flex-shrink:0;margin-top:14px;padding-top:14px;border-top:1px solid var(--border)"><button class="btn btn-out btn-sm" onclick="this.closest('.modal-overlay').remove()">إغلاق</button></div>
  </div>`;
  document.body.appendChild(overlay);
}

/* ═══════════ 📅 تاريخ مقروء من أي شكل ═══════════
   ⚠️ الشيت يرجّع التاريخ كائنَ Date فيُطبع «2026-09-12T21:00:00.000Z» في
      وجه المتدرب. ودالة atlDateText تفهم dd/mm/yyyy فقط. هذه تفهم
      الثلاثة: ISO، وdd/mm/yyyy، والنص كما هو. */
const AR_MONTHS_=['','يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function dateParts_(v){
  const s=String(v==null?'':v).trim();
  if(!s)return null;
  let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);                       // ISO
  if(m)return {y:+m[1],mo:+m[2],d:+m[3]};
  m=s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);               // dd/mm/yyyy
  if(m){const y=m[3].length===2?2000+(+m[3]):+m[3];return {y,mo:+m[2],d:+m[1]};}
  return null;
}
function fmtDateAr(v){
  const p=dateParts_(v);
  if(!p)return String(v==null?'':v).trim();
  return `${p.d} ${AR_MONTHS_[p.mo]||p.mo} ${p.y}`;
}
function dateMs_(v){
  const p=dateParts_(v);
  if(!p)return NaN;
  const t=Date.UTC(p.y,p.mo-1,p.d);
  return isNaN(t)?NaN:t;
}
/* بداية النصف الجاري — من تواريخ تحضير النصف نفسه (قاعدة الغياب:
   F=التاريخ · H=الترم). هذه حدودٌ من بياناتك لا رقمٌ اخترعته. */
function currentHalfStartMs(){
  if(window._chStartMs!==undefined)return window._chStartMs;
  let out=NaN;
  try{
    const cur=(typeof currentHalf==='function')?currentHalf():'';
    const ck=cur?termKeyOf(cur):'';
    if(ck&&Array.isArray(absenceRows)&&absenceRows.length>1){
      for(let i=1;i<absenceRows.length;i++){
        const r=absenceRows[i]||[];
        if(termKeyOf(r[7])!==ck)continue;
        const t=dateMs_(r[5]);
        if(!isNaN(t)&&(isNaN(out)||t<out))out=t;
      }
    }
  }catch(e){}
  window._chStartMs=out;
  return out;
}
// ===== الإشعارات: أشياء تحتاج إجراء الآن (طلبات وأعذار معلّقة حسب الصلاحية) =====
/* ⚠️ كانت تعرض كل طلبات المتدرب منذ الأزل حتى المنتهية منها،
   من سبتمبر تظل في الجرس بعد انتهاء نصفها. الطلب المُغلَق خبرٌ انتهى
   مفعوله بانتهاء نصفه، والمعلّق وحده هو الذي ما زال ينتظر. */
function reqIsClosed_(f){return ['مكتمل','مغلق','ملغي','ملغى','مغلق بنهاية النصف','معتمد','مرفوض'].includes(f);}
function reqInCurrentHalf_(r){
  const start=currentHalfStartMs(),t=dateMs_(r&&r.date);
  if(isNaN(t))return true;if(!isNaN(start))return t>=start;return (Date.now()-t)<=45*864e5;
}
function getNotifications(){
  const list=[];if(!requests||!requests.length)return list;
  if(user.role==='a'){
    requests.filter(r=>reqFinal(r)==='جديد'&&(user.role==='a'||reqCat(r)==='صيانة')).slice(0,30).forEach(r=>list.push({type:'aw',icon:reqCat(r)==='صيانة'?'🔧':'📩',msg:`${esc((REQ_CATS[reqCat(r)]||{}).label||r.type||'طلب')} جديد — ${esc(r.sname||'')}${r.location?' · '+esc(r.location):''}`}));
    return list;
  }
  requests.filter(r=>String(r.sid)===String(user.id)).forEach(r=>{
    const f=reqFinal(r),lbl=(REQ_CATS[reqCat(r)]||{}).label||r.type,dt=r.date?' · '+esc(fmtDateAr(r.date)):'';
    if(reqIsClosed_(f)&&!reqInCurrentHalf_(r))return;
    if(f==='مكتمل')list.push({type:'as',icon:'✅',msg:`اكتمل طلبك: ${esc(lbl)}${dt}`});
    else if(f==='مغلق'||f==='ملغي')list.push({type:'ab',icon:'✓',msg:`${f==='مغلق'?'أُغلق':'أُلغي'} طلبك: ${esc(lbl)}${dt}`});
    else if(f==='قيد المعالجة')list.push({type:'aw',icon:'🛠️',msg:`${esc(f)}: ${esc(lbl)}${dt}${r.notes?' — '+esc(r.notes):''}`});
    else list.push({type:'ab',icon:'📨',msg:`تم استلام طلبك: ${esc(lbl)}${dt}`});
  });
  return list;
}
function showNotifs(){
  renderListModal('🔔 الإشعارات',getNotifications(),'لا توجد إشعارات جديدة');
}

// ===== الحالات التي تحتاج مراجعة: مؤشرات أكاديمية (غياب عالٍ / درجات منخفضة) =====
function getReviewCases(){
  const list=[];
  const src=user.role==='s'?courses:allCourses;
  const sidOf=c=>String(c.sid||c.id||(user.role==='s'?user.id:'')).replace(/[^0-9]/g,'');
  const ckey=c=>normCode(c.code)||cnk_(c.course);
  if(user.role==='s'){
    const done=new Set();
    src.forEach(c=>{
      const k=ckey(c); if(done.has(k))return;
      const issues=[];
      if(isHighAbs(c))issues.push(`غياب ${Math.round(c.abs)}%`);
      if(isLowPerf(c))issues.push(`درجة ${Math.round(c.pct)}%`);
      if(issues.length){
        done.add(k);
        list.push({type:isLowPerf(c)?'ad':'aw',icon:isLowPerf(c)?'📉':'⚠️',msg:`${esc(c.course)} — ${issues.join(' · ')}`});
      }
    });
    return list;
  }
  // ⭐ للمدرب والإداري: تجميع الحالات بالشخص (المتدرب) بدل تكرار الاسم لكل مادة
  const byStu=new Map();
  const seenCourse=new Set();
  src.forEach(c=>{
    const sid=sidOf(c); if(!sid)return;
    const ck=sid+'|'+ckey(c);
    if(seenCourse.has(ck))return;
    const hi=isHighAbs(c), lo=isLowPerf(c);
    if(!hi&&!lo)return;
    seenCourse.add(ck);
    if(!byStu.has(sid)){
      const st=students.find(s=>String(s.id)===sid);
      byStu.set(sid,{sid,name:(st&&st.name)||c.sname||c.name||sid,grp:String((st&&st.grp)||c.grp||'').replace(/\.0$/,''),items:[],severe:false});
    }
    const S=byStu.get(sid);
    if(lo||isDeprived(c.abs))S.severe=true;
    const tags=[];
    if(hi)tags.push(`غياب ${Math.round(c.abs)}%`);
    if(lo)tags.push(`درجة ${Math.round(c.pct)}%`);
    S.items.push(`${esc(c.course)} (${tags.join('، ')})`);
  });
  [...byStu.values()].sort((a,b)=>b.items.length-a.items.length||String(a.name).localeCompare(String(b.name),'ar')).forEach(S=>{
    const grpLbl=S.grp?` · شعبة ${esc(S.grp)}`:'';
    list.push({
      type:S.severe?'ad':'aw',
      icon:S.severe?'🚨':'⚠️',
      sid:S.sid,
      msg:`<b>${esc(S.name)}</b>${grpLbl} <span class="pill ${S.severe?'pr':'py'}" style="font-size:10px;margin-inline:4px">${S.items.length} ${S.items.length===1?'مادة':'مواد'}</span><div style="font-size:11.5px;color:var(--muted);margin-top:3px">${S.items.join(' · ')}</div>`
    });
  });
  return list;
}

function showReviewCases(){
  renderListModal('⚠️ الحالات التي تحتاج مراجعة',getReviewCases(),'لا توجد حالات تحتاج مراجعة');
}

// توافق خلفي: أي استدعاء قديم لـ getAlerts يرجع الحالات
function getAlerts(){return getReviewCases();}

// ===== تحديث عدّادات الأزرار (إشعارات + حالات) =====
function updateNotifBadges(){
  try{
    const nb=document.getElementById('notifBadge');
    const rb=document.getElementById('reviewBadge');
    if(nb){const n=getNotifications().length;nb.textContent=n>99?'99+':n;nb.style.display=n?'flex':'none';}
    if(rb){const r=getReviewCases().length;rb.textContent=r>99?'99+':r;rb.style.display=r?'flex':'none';}
    updateFabDot();
  }catch(e){}
}
window.showReviewCases=showReviewCases;
window.updateNotifBadges=updateNotifBadges;

