// ===== STUDENT DETAIL MODAL =====
// ===== مودال تفاصيل موحّد (لكل البطاقات في كل البوابات) =====
function showDetail(title,icon,html){
  const old=document.getElementById('detailModal');if(old)old.remove();
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.id='detailModal';
  overlay.onclick=e=>{if(e.target===overlay)overlay.remove();};
  overlay.innerHTML=`
    <div class="modal" style="max-width:600px;max-height:85vh;overflow-y:auto">
      <div class="modal-title">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:22px">${icon||'📊'}</span>
          <div style="font-size:16px;font-weight:700">${title}</div>
        </div>
        <button class="modal-close" onclick="document.getElementById('detailModal').remove()">✕</button>
      </div>
      <div>${html}</div>
    </div>`;
  document.body.appendChild(overlay);
}
// صف قائمة بسيط داخل المودال
function detailRow(label,value,color){
  return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-bottom:1px solid var(--border)">
    <span style="font-size:13px;color:var(--muted)">${label}</span>
    <span style="font-size:14px;font-weight:700;color:${color||'var(--text)'}">${value}</span>
  </div>`;
}
// تفاصيل بطاقات تقرير الإداري
function showRepDetail(kind){
  const grps=[...new Set(students.map(s=>s.grp))].filter(Boolean).sort();
  if(kind==='avg'){
    let html='<div style="font-size:13px;color:var(--muted);margin-bottom:12px">متوسط الدرجات لكل شعبة:</div>';
    grps.forEach(g=>{
      const gc=allCourses.filter(c=>students.filter(s=>s.grp===g).map(s=>s.id).includes(c.sid));
      const a=avgScoredNum(gc);
      html+=detailRow('الشعبة '+g,a+'%',a>=70?'var(--green)':a>=60?'var(--gold)':'var(--red)');
    });
    showDetail('متوسط الأداء العام','📊',html);
  }else if(kind==='completed'){
    const comp=completedCourseGroups(allCourses);
    const byGrp={};
    comp.forEach(g=>{byGrp[g.grp]=(byGrp[g.grp]||0)+1;});
    const passRecs=allCourses.filter(c=>(parseFloat(c.pct)||0)>=60).length;
    const excStudents=studentRanking().filter(s=>s.avg>=80).length;
    let html=`<div class="alert ab" style="margin-bottom:12px"><span class="aicon">ℹ️</span>يتم هنا حساب <b>المقررات الفعلية</b> المكتملة الرصد (${comp.length} مقرر/شعبة)، وليس ضرب عدد الطلاب في المواد (${passRecs} سجل طالب ناجح · ${excStudents} متدرب متفوق 80%+).</div>`;
    grps.forEach(g=>html+=detailRow('الشعبة '+g,(byGrp[String(g).replace(/\.0$/,'').trim()]||0)+' مقرر مكتمل','var(--green)'));
    html+=detailRow('إجمالي المقررات المكتملة',comp.length+' مقرر','var(--green)');
    if(comp.length){
      html+='<div style="font-size:12px;color:var(--muted);margin:12px 0 6px;font-weight:700">قائمة المقررات المكتملة:</div>';
      comp.forEach(g=>{
        const avgG=avgScoredNum(g.recs);
        html+=detailRow(`${esc(g.course)} · شعبة ${esc(g.grp||'—')}`,`${g.recs.length} متدرب · متوسط ${avgG}%`,'var(--green)');
      });
    }
    showDetail('المقررات المكتملة الرصد','✅',html);
  }else if(kind==='trainers'){
    const trainers=activeTrainerNames();
    const archived=[...new Set(allCourses.map(c=>c.trainer).filter(Boolean))].filter(t=>!isCurrentTrainer(t));
    let html='<div style="font-size:13px;color:var(--muted);margin-bottom:12px">المدربون الفعّالون (لهم حسابات دخول):</div>';
    trainers.forEach(t=>{
      const tc=allCourses.filter(c=>c.trainer===t);
      const a=avgScoredNum(tc);
      html+=`<div onclick="document.getElementById('detailModal').remove();showTrainerDetail('${jsq(t)}')" style="cursor:pointer">${detailRow(t,a+'% · '+[...new Set(tc.map(c=>c.sid))].length+' متدرب',a>=70?'var(--green)':'var(--gold)')}</div>`;
    });
    if(!trainers.length)html+='<div class="alert ab"><span class="aicon">ℹ️</span>لا يوجد مدربون لهم حسابات دخول بعد</div>';
    if(archived.length)html+=`<div style="font-size:12px;color:var(--muted);margin-top:14px">↩︎ ${archived.length} مدرب في السجلات بدون حساب دخول (أرشيف): ${archived.map(esc).join('، ')}</div>`;
    showDetail('المدربون','👨‍🏫',html);
  }else if(kind==='deprived'){
    // تجميع بالشخص: كل متدرب بطاقة واحدة وبداخلها المواد التي تجاوز فيها 25%
    const dep=allCourses.filter(c=>isDeprived(c.abs));
    const nm=c=>{const st=students.find(s=>s.id===c.sid);return (st?st.name:(c.sname||c.name||c.sid));};
    const byStu=new Map();
    dep.forEach(c=>{
      const sid=String(c.sid||''); if(!sid)return;
      if(!byStu.has(sid))byStu.set(sid,{sid,name:nm(c),grp:String(c.grp||'').replace(/\.0$/,''),items:[]});
      byStu.get(sid).items.push(c);
    });
    let html=byStu.size
      ? `<div class="alert aw"><span class="aicon">⚠️</span><b>${byStu.size} متدرب</b> لديهم غياب ${ACAD_CFG.absDeprive}% أو أكثر (في ${dep.length} سجل مادة) — للمتابعة فقط ولا يوجد حرمان.</div>`
      : `<div class="alert as"><span class="aicon">✅</span>لا يوجد متدربون بغياب مرتفع (${ACAD_CFG.absDeprive}%+)</div>`;
    [...byStu.values()].forEach(S=>{
      html+=`<div class="ccard cc-y" style="margin-bottom:8px;cursor:pointer" onclick="document.getElementById('detailModal').remove();showStudentDetail('${jsq(S.sid)}')">
        <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:800;font-size:13.5px">👤 ${esc(S.name)}</span><span class="pill pr" style="font-size:10.5px">شعبة ${esc(S.grp||'—')} · ${S.items.length} ${S.items.length===1?'مادة':'مواد'}</span></div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:5px">${S.items.map(c=>`${esc(c.course)} (<b style="color:var(--acc-r)">${Math.round(c.abs*10)/10}%</b>)`).join(' · ')}</div>
      </div>`;
    });
    showDetail(`متدربون بغياب مرتفع (${ACAD_CFG.absDeprive}%+)`,'⚠️',html);
  }
}
// ترتيب المتدربين (نفس حساب الداشبورد) — للاستخدام في التفاصيل
function studentRanking(){
  const byStudent={};
  students.forEach(st=>{
    const stCourses=allCourses.filter(c=>c.sid===st.id);
    if(!stCourses.length)return;
    const done=completedCourses(stCourses);
    const sumPct=done.reduce((a,c)=>a+effPct(c),0);     // بالدرجة المحتسبة
    const sumAbs=stCourses.reduce((a,c)=>a+(c.abs||0),0);
    byStudent[st.id]={sid:st.id,name:st.name,grp:st.grp,courses:stCourses,sumPct,sumAbs,nDone:done.length,n:stCourses.length};
  });
  return Object.values(byStudent).map(s=>({
    sid:s.sid,name:s.name,grp:s.grp,coursesCount:s.n,
    avg:s.nDone?Math.round(s.sumPct/s.nDone*10)/10:0,
    gpa:parseFloat(gpaFrom(s.courses)),
    avgAbs:s.n?Math.round(s.sumAbs/s.n):0
  })).sort((a,b)=>b.avg-a.avg||b.gpa-a.gpa);
}
// رابط لفتح تفاصيل متدرب من داخل مودال
function _openStud(sid){return `onclick="document.getElementById('detailModal').remove();showStudentDetail('${jsq(sid)}')" style="cursor:pointer"`;}
// تفاصيل بطاقات "لوحة المؤشرات الشاملة والأوائل"
function showOverallStat(kind){
  const ranked=studentRanking();
  const stRow=s=>`<div ${_openStud(s.sid)}>${detailRow(esc(String(s.name).split(' ').slice(0,3).join(' '))+' · شعبة '+esc(s.grp||'—'),s.avg+'%',s.avg>=70?'var(--green)':s.avg>=60?'var(--gold)':'var(--red)')}</div>`;
  if(kind==='students'){
    let html=`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">كل المتدربين (${ranked.length}) — اضغط للتفاصيل:</div>`;
    ranked.forEach(s=>html+=stRow(s)); showDetail('المتدربون','🎓',html);
  } else if(kind==='courses'){
    const cs=[...new Set(allCourses.map(c=>c.course))];
    let html=`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">المقررات (${cs.length}):</div>`;
    cs.forEach(co=>{const cc=allCourses.filter(c=>c.course===co);const a=avgScoredNum(cc);html+=detailRow(esc(co)+' ('+[...new Set(cc.map(c=>c.sid))].length+' متدرب)',a+'%',a>=70?'var(--green)':a>=60?'var(--gold)':'var(--red)');});
    showDetail('المقررات','📚',html);
  } else if(kind==='trainers'){ showRepDetail('trainers'); }
  else if(kind==='sections'){
    const grps=[...new Set(students.map(s=>s.grp))].filter(Boolean).sort();
    let html=`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">الشعب (${grps.length}):</div>`;
    grps.forEach(g=>{const ss=students.filter(s=>s.grp===g);const rr=ranked.filter(r=>r.grp===g);const a=rr.length?Math.round(rr.reduce((x,r)=>x+r.avg,0)/rr.length):0;html+=detailRow('الشعبة '+esc(g),ss.length+' متدرب · '+a+'%',a>=70?'var(--green)':'var(--gold)');});
    showDetail('الشعب','🏫',html);
  } else if(kind==='avg'){ showRepDetail('avg'); }
  else if(kind==='excellent'){
    const ex=ranked.filter(s=>s.avg>=90);
    let html=ex.length?`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">المتفوقون 90%+ (${ex.length}):</div>`:'<div class="alert ab"><span class="aicon">ℹ️</span>لا يوجد متفوقون بعد</div>';
    ex.forEach(s=>html+=stRow(s)); showDetail('المتفوقون','⭐',html);
  } else if(kind==='pass'){
    const done=allCourses.filter(c=>(parseFloat(c.pct)||0)>0);
    const pass=done.filter(isPass), fail=done.filter(c=>!isPass(c));
    let html=`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">المقررات المرصودة (${done.length}):</div>`;
    html+=detailRow('ناجحة (60%+)',pass.length+' مقرر','var(--green)')+detailRow('راسبة (<60%)',fail.length+' مقرر','var(--red)');
    if(fail.length){html+=`<div style="font-size:12px;color:var(--muted);margin-top:12px">الراسبة:</div>`;fail.forEach(c=>{const nm=c.sname||c.name||c.sid;html+=`<div ${_openStud(c.sid)}>${detailRow(esc(String(nm).split(' ').slice(0,3).join(' '))+' · '+esc(c.course),Math.round(c.pct)+'%','var(--red)')}</div>`;});}
    showDetail('نسبة النجاح','✅',html);
  } else if(kind==='deprived'){ showRepDetail('deprived'); }
  else if(kind==='top10'){
    const n=Math.max(1,Math.ceil(ranked.length*0.1)); const top=ranked.slice(0,n);
    let html=`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">أعلى 10% (${top.length} متدرب):</div>`;
    top.forEach(s=>html+=stRow(s)); showDetail('أعلى 10%','🏅',html);
  } else if(kind==='highabs'){
    const hi=ranked.filter(s=>s.avgAbs>=15);
    let html=hi.length?`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">غياب مرتفع 15%+ (${hi.length}):</div>`:'<div class="alert as"><span class="aicon">✅</span>لا أحد بغياب مرتفع</div>';
    hi.forEach(s=>html+=`<div ${_openStud(s.sid)}>${detailRow(esc(String(s.name).split(' ').slice(0,3).join(' ')),s.avgAbs+'%','var(--red)')}</div>`); showDetail('غياب مرتفع','📉',html);
  } else if(kind==='perfect'){
    const p=ranked.filter(s=>s.avgAbs===0);
    let html=`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">حضور كامل (${p.length}):</div>`;
    p.forEach(s=>html+=`<div ${_openStud(s.sid)}>${detailRow(esc(String(s.name).split(' ').slice(0,3).join(' ')),'0% غياب','var(--green)')}</div>`); showDetail('حضور كامل','✅',html);
  }
}
// تصنيف حالات الاشعارات (نفس منطق صفحة الاشعارات)
function notifClassified(){
  // ⭐ «راسب» فقط بعد اكتمال رصد كل البنود · «ضعيف» = بند أقل من الحد
  const stillFailed=c=>isConfirmedFail(c)&&!allCourses.some(o=>o.sid===c.sid&&normCode(o.code)===normCode(c.code)&&!isFailed(o)&&(parseFloat(o.pct)||0)>=60);
  const out={failed:[],deprived:[],weak:[],highAbs:[]};
  allCourses.forEach(c=>{
    const failed=stillFailed(c), deprived=isDeprivedRec(c);
    const weak=!failed&&weakItemsOf(c).length>0;
    const highAbs=!deprived&&isHighAbs(c);
    if(failed)out.failed.push(c); else if(deprived)out.deprived.push(c); else if(weak)out.weak.push(c);
    if(highAbs&&!deprived)out.highAbs.push(c);
  });
  return out;
}
// طلاب فئة معيّنة من رسم توزيع المعدلات
function showBandStudents(min,max,lbl){
  const ranked=studentRanking().filter(s=>s.avg>=min&&s.avg<max);
  let html=ranked.length?`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">${esc(lbl)} (${ranked.length} متدرب) — اضغط للتفاصيل:</div>`:'<div class="alert ab"><span class="aicon">ℹ️</span>لا يوجد متدربون في هذه الفئة</div>';
  ranked.forEach(s=>html+=`<div ${_openStud(s.sid)}>${detailRow(esc(String(s.name).split(' ').slice(0,3).join(' '))+' · شعبة '+esc(s.grp||'—'),s.avg+'%',s.avg>=70?'var(--green)':s.avg>=60?'var(--gold)':'var(--red)')}</div>`);
  showDetail('توزيع المعدلات — '+lbl,'📈',html);
}
// تفاصيل بطاقات صفحة "الاشعارات الأكاديمية"
function showNotifStat(kind){
  const cl=notifClassified();
  const map={
    all:[allCourses.filter(hasIssue),'متدربون يحتاجون متابعة','👥','var(--acc-b)'],
    fail:[cl.failed,'متدربون راسبون بالدرجة','❌','var(--red)'],
    weak:[cl.weak,'متدربون يحتاجون تحسين','📉','var(--acc-y)'],
    abs:[cl.highAbs,'متدربون بإنذار غياب','⚠️','var(--red)']
  };
  const m=map[kind]||map.fail, list=m[0]||[];
  const byStu=new Map();
  list.forEach(c=>{
    const sid=String(c.sid||''); if(!sid)return;
    const st=students.find(s=>String(s.id)===sid);
    if(!byStu.has(sid))byStu.set(sid,{sid,name:(st&&st.name)||c.sname||c.name||sid,grp:String((st&&st.grp)||c.grp||'—').replace(/\.0$/,''),items:[]});
    const v=(kind==='abs')?`${c.course} (${Math.round(c.abs)}%)`:(kind==='weak')?`${c.course} (${weakItemsText(c,'، ')||Math.round(c.pct)+'%'})`:`${c.course} (${Math.round(c.pct||0)}%)`;
    byStu.get(sid).items.push(v);
  });
  let html=byStu.size?`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">${m[1]} (${byStu.size} متدرب):</div>`:'<div class="alert as"><span class="aicon">✅</span>لا توجد حالات</div>';
  byStu.forEach(s=>{
    html+=`<div ${_openStud(s.sid)}>${detailRow(esc(String(s.name).split(' ').slice(0,3).join(' '))+' · شعبة '+esc(s.grp),s.items.join(' · '),m[3])}</div>`;
  });
  showDetail(m[1],m[2],html);
}
// تفاصيل أداء مدرب
function showTrainerDetail(t){
  const tc=allCourses.filter(c=>c.trainer===t);
  const a=avgScoredNum(tc);
  const courses=[...new Set(tc.map(c=>c.course))];
  window._trName=t; window._trCourses=courses; // للتنقّل في التفاصيل
  const studCount=[...new Set(tc.map(c=>c.sid))].length;
  const alertCount=uniqIssueStudentsCount(tc);
  let html=`<div class="igrid" style="margin-bottom:16px">
    <div class="iitem" onclick="showTrainerSub('students')" style="cursor:pointer"><div class="ilbl">عدد المتدربين ›</div><div class="ival">${studCount}</div></div>
    <div class="iitem" onclick="showTrainerSub('courses')" style="cursor:pointer"><div class="ilbl">عدد المقررات ›</div><div class="ival">${courses.length}</div></div>
    <div class="iitem" onclick="showTrainerSub('avg')" style="cursor:pointer"><div class="ilbl">متوسط الدرجات ›</div><div class="ival" style="color:${a>=70?'var(--green)':a>=60?'var(--gold)':'var(--red)'}">${a}%</div></div>
    <div class="iitem" onclick="showTrainerSub('alerts')" style="cursor:pointer"><div class="ilbl">اشعارات ›</div><div class="ival" style="color:${alertCount?'var(--red)':'var(--green)'}">${alertCount}</div></div>
  </div>
  <div style="font-size:13px;color:var(--muted);margin-bottom:8px">المقررات (اضغط لعرض متدربي المقرر):</div>`;
  courses.forEach((co,i)=>{
    const cc=tc.filter(c=>c.course===co);
    const ca=avgScoredNum(cc);
    html+=`<div onclick="showTrainerCourseStudents(${i})" style="cursor:pointer">${detailRow(esc(co)+' ('+cc.length+' متدرب)',ca+'%',ca>=70?'var(--green)':ca>=60?'var(--gold)':'var(--red)')}</div>`;
  });
  showDetail('المدرب: '+t,'👨‍🏫',html);
}
// رجوع لبطاقة المدرب (بدون تمرير الاسم في onclick لتجنّب مشاكل الاقتباس)
function backToTrainer(){ if(window._trName) showTrainerDetail(window._trName); }
// تفاصيل فرعية لبطاقات المدرب (متدربين/مقررات/متوسط/اشعارات)
function showTrainerSub(kind){
  const t=window._trName; if(!t)return;
  const tc=allCourses.filter(c=>c.trainer===t);
  const back=`<div onclick="backToTrainer()" style="cursor:pointer;color:var(--acc-b);font-size:13px;margin-bottom:12px">← رجوع لبطاقة المدرب</div>`;
  if(kind==='students'){
    const ids=[...new Set(tc.map(c=>c.sid))];
    const rows=ids.map(id=>{const sc=tc.filter(c=>c.sid===id);return {sc,a:avgScoredNum(sc)};}).sort((x,y)=>y.a-x.a);
    let html=back+`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">متدربو ${esc(t)} (${ids.length}):</div>`;
    rows.forEach(o=>{const nm=o.sc[0].sname||o.sc[0].name||o.sc[0].sid;html+=detailRow(esc(String(nm).split(' ').slice(0,3).join(' '))+' · شعبة '+esc(o.sc[0].grp||'—'),o.sc.length+' مقرر · '+o.a+'%',o.a>=70?'var(--green)':o.a>=60?'var(--gold)':'var(--red)');});
    showDetail('متدربو '+t,'👥',html);
  } else if(kind==='courses'||kind==='avg'){
    const courses=window._trCourses||[...new Set(tc.map(c=>c.course))];
    let html=back+`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">مقررات ${esc(t)} (${courses.length}) — اضغط لعرض المتدربين:</div>`;
    courses.forEach((co,i)=>{const cc=tc.filter(c=>c.course===co);const ca=avgScoredNum(cc);
      html+=`<div onclick="showTrainerCourseStudents(${i})" style="cursor:pointer">${detailRow(esc(co)+' ('+cc.length+' متدرب)',ca+'%',ca>=70?'var(--green)':ca>=60?'var(--gold)':'var(--red)')}</div>`;});
    showDetail((kind==='avg'?'متوسط درجات ':'مقررات ')+t,'📚',html);
  } else if(kind==='alerts'){
    const iss=tc.filter(hasIssue);
    const byS=new Map();
    iss.forEach(c=>{
      const sid=String(c.sid||'');
      if(!byS.has(sid))byS.set(sid,{sid,name:c.sname||c.name||sid,grp:c.grp,notes:[]});
      byS.get(sid).notes.push(`${c.course} (${isHighAbs(c)?'غياب '+Math.round(c.abs)+'%':'درجة '+Math.round(c.pct)+'%'})`);
    });
    let html=back+(byS.size?`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">متدربون يحتاجون متابعة (${byS.size} متدرب):</div>`:'<div class="alert as"><span class="aicon">✅</span>لا توجد اشعارات لهذا المدرب</div>');
    byS.forEach(s=>{html+=`<div ${_openStud(s.sid)}>${detailRow(esc(String(s.name).split(' ').slice(0,3).join(' '))+' · شعبة '+esc(s.grp||'—'),s.notes.join(' · '),'var(--red)')}</div>`;});
    showDetail('اشعارات '+t,'⚠️',html);
  }
}
// متدربو مقرر معيّن لهذا المدرب
function showTrainerCourseStudents(i){
  const t=window._trName, co=(window._trCourses||[])[i];
  if(!t||co==null)return;
  const cc=allCourses.filter(c=>c.trainer===t&&c.course===co).slice().sort((x,y)=>y.pct-x.pct);
  const back=`<div onclick="backToTrainer()" style="cursor:pointer;color:var(--acc-b);font-size:13px;margin-bottom:12px">← رجوع لبطاقة المدرب</div>`;
  let html=back+`<div style="font-size:13px;color:var(--muted);margin-bottom:8px">${esc(co)} — المتدربون (${cc.length}):</div>`;
  cc.forEach(c=>{const nm=c.sname||c.name||c.sid;const extra=isHighAbs(c)?' · غياب '+Math.round(c.abs)+'%':'';
    html+=detailRow(esc(String(nm).split(' ').slice(0,3).join(' '))+' · شعبة '+esc(c.grp||'—'),Math.round(c.pct)+'%'+extra,isPass(c)?'var(--green)':'var(--red)');});
  showDetail('مقرر: '+co,'📘',html);
}
// تفاصيل المادة عند المدرب — مقسّمة حسب الشعبة (كل شعبة بمتوسطها) + خطة المتطلب
function showTrainerCourseDetail(course){
  // الدفعات الحالية فقط (السابقة مؤرشفة ولا تظهر هنا)
  const recs=uniqStudents(students.filter(s=>s.course===course&&isActive(s.status)));
  if(!recs.length){showDetail('مقرر: '+course,'📘','<div class="alert ab">لا يوجد متدربون في الدفعة الحالية</div>');return;}
  const code=recs[0]?.code||'';
  // خطة المتطلب من قاعدة المقررات
  const cat=(catalog||[]).find(c=>normCode(c.code)===normCode(code));
  const prereq=cat?cat.prereq:'';
  // تجميع حسب الشعبة
  const grps=[...new Set(recs.map(s=>s.grp||'—'))].sort();
  const overallAvg=avgScoredNum(recs);
  let html=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
    <span style="background:rgba(106,184,247,.12);color:var(--acc-b);border-radius:10px;padding:4px 12px;font-size:12px;font-weight:700">${esc(code)}</span>
    <span style="background:rgba(46,204,113,.12);color:var(--acc-g);border-radius:10px;padding:4px 12px;font-size:12px;font-weight:700">${recs.length} متدرب · ${grps.length} شعبة</span>
    <span style="background:${overallAvg>=70?'rgba(46,204,113,.12)':overallAvg>=60?'rgba(244,199,138,.15)':'rgba(231,76,60,.12)'};color:${overallAvg>=70?'var(--acc-g)':overallAvg>=60?'#f4c78a':'var(--acc-r)'};border-radius:10px;padding:4px 12px;font-size:12px;font-weight:700">متوسط عام ${overallAvg}%</span>
  </div>`;
  if(prereq)html+=`<div style="margin-bottom:16px"><span style="display:inline-block;background:rgba(244,162,97,.15);color:var(--acc-y);border:1px solid rgba(244,162,97,.3);border-radius:10px;padding:5px 12px;font-size:12px;font-weight:700">📌 المتطلب السابق: ${esc(prereq)}</span></div>`;
  // كل شعبة على حدة
  grps.forEach(g=>{
    const gs=recs.filter(s=>(s.grp||'—')===g).slice().sort((a,b)=>b.pct-a.pct);
    const ga=avgScoredNum(gs);
    const gset=ga>=70?{c:'var(--acc-g)',t:'rgba(46,204,113,.15)'}
             :ga>=60?{c:'var(--acc-y)',t:'rgba(244,199,138,.15)'}
                    :{c:'var(--acc-r)',t:'rgba(231,76,60,.15)'};
    html+=`<div style="margin-bottom:18px;background:var(--card,rgba(255,255,255,.03));border:1px solid var(--border);border-radius:12px;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:var(--hdr-strip);border-bottom:1px solid var(--border)">
        <div style="font-weight:800;font-size:14px;color:var(--text)">🏫 الشعبة ${esc(g)} <span style="font-size:11px;color:var(--muted);font-weight:400">(${gs.length} متدرب)</span></div>
        <span style="background:${gset.t};color:${gset.c};border-radius:10px;padding:3px 12px;font-size:13px;font-weight:800">${ga}%</span>
      </div>
      <div style="padding:6px 10px">
        ${gs.map(s=>{const nm=String(s.sname||s.name||s.sid).split(' ').slice(0,3).join(' ');const p=Math.round(s.pct);const ab=Math.round(s.abs)||0;const abTxt=ab>=10?` · <span style="color:${absLevel(s.abs).color}">غياب ${ab}%</span>`:'';
          return `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 6px;border-bottom:1px solid rgba(150,150,150,.08);font-size:13px">
            <span>${esc(nm)}${abTxt}</span>
            <span class="pill ${pillClass(p)}" style="font-size:11px">${p}%</span>
          </div>`;}).join('')}
      </div>
    </div>`;
  });
  showDetail('مقرر: '+course,'📘',html);
}
// تفاصيل بطاقات المدرب
function showTrainerStat(kind){
  if(kind==='students'){
    const ids=[...new Set(students.map(s=>s.sid))];
    let html='<div style="font-size:13px;color:var(--muted);margin-bottom:10px">متدربوك ('+ids.length+'):</div>';
    ids.forEach(id=>{const s=students.find(x=>x.sid===id);html+=detailRow(s.name.split(' ').slice(0,3).join(' '),'الشعبة '+s.grp);});
    showDetail('إجمالي المتدربين','👥',html);
  }else if(kind==='current'){
    const cur=[...new Set(students.filter(s=>isActive(s.status)).map(s=>s.course))];
    let html=cur.length?'<div style="font-size:13px;color:var(--muted);margin-bottom:10px">المقررات الحالية:</div>':'<div class="alert ab">لا توجد مقررات حالية</div>';
    cur.forEach(co=>{const cc=students.filter(s=>s.course===co);const a=avgScoredNum(cc);html+=detailRow(co,cc.length+' متدرب · '+a+'%',a>=70?'var(--green)':'var(--gold)');});
    showDetail('المقررات الحالية','🟢',html);
  }else if(kind==='avg'){
    const crs=[...new Set(students.map(s=>s.course))];
    let html='<div style="font-size:13px;color:var(--muted);margin-bottom:10px">متوسط الدرجات لكل مقرر:</div>';
    crs.forEach(co=>{const cc=students.filter(s=>s.course===co);const a=avgScoredNum(cc);html+=detailRow(co,a+'%',a>=70?'var(--green)':a>=60?'var(--gold)':'var(--red)');});
    showDetail('متوسط الدرجات','📊',html);
  }else if(kind==='alerts'){
    const iss=students.filter(hasIssue);
    let html=iss.length?'<div style="font-size:13px;color:var(--muted);margin-bottom:10px">حالات تحتاج متابعة:</div>':'<div class="alert as"><span class="aicon">✅</span>لا توجد اشعارات</div>';
    iss.forEach(s=>{const r=isHighAbs(s)?'غياب '+Math.round(s.abs)+'%':'درجة '+Math.round(s.pct)+'%';html+=detailRow(s.name.split(' ').slice(0,3).join(' ')+' · '+s.course,r,'var(--red)');});
    showDetail('الاشعارات','⚠️',html);
  }
}
// تفاصيل بطاقات الطالب
function showStudentStat(kind){
  if(['gpa','avg','done'].includes(kind)&&gradesHiddenNow()){showToast('🔒 الدرجات تظهر فور إعلانها','i');return;}
  if(kind==='gpa'){
    let html='<div style="font-size:13px;color:var(--muted);margin-bottom:10px">معدّل كل مقرر (من 5):</div>';
    completedCourses(courses).forEach(c=>{const g=gradeToGPA(c.pct);html+=detailRow(c.course,g.toFixed(2),gpaColor(g));});
    showDetail('المعدّل التراكمي','🏆',html);
  }else if(kind==='avg'){
    let html='<div style="font-size:13px;color:var(--muted);margin-bottom:10px">درجاتك:</div>';
    courses.forEach(c=>{const p=Math.round(c.pct);html+=detailRow(c.course,p+'%',p>=80?'var(--green)':p>=60?'var(--gold)':'var(--red)');});
    showDetail('متوسط الدرجات','📈',html);
  }else if(kind==='current'){
    const cur=courses.filter(c=>isActive(c.status));
    let html=cur.length?'<div style="font-size:13px;color:var(--muted);margin-bottom:10px">موادك الحالية:</div>':'<div class="alert ab">لا توجد مواد حالية</div>';
    cur.forEach(c=>html+=detailRow(c.course,c.trainer||'—'));
    showDetail('المواد الحالية','🟢',html);
  }else if(kind==='done'){
    const past=courses.filter(c=>c.status==='سابق');
    let html='<div style="font-size:13px;color:var(--muted);margin-bottom:10px">المواد المكتملة:</div>';
    past.forEach(c=>{const p=Math.round(c.pct);html+=detailRow(c.course,p+'% · '+(c.letter||''),p>=80?'var(--green)':p>=60?'var(--gold)':'var(--red)');});
    showDetail('المواد المكتملة','✅',html);
  }else if(kind==='alerts'){
    const iss=courses.filter(hasIssue);
    let html=iss.length?'<div style="font-size:13px;color:var(--muted);margin-bottom:10px">مواد تحتاج متابعة:</div>':'<div class="alert as"><span class="aicon">✅</span>لا توجد اشعارات</div>';
    iss.forEach(c=>{const r=isHighAbs(c)?'غياب '+Math.round(c.abs)+'%':'درجة '+Math.round(c.pct)+'%';html+=detailRow(c.course,r,'var(--red)');});
    showDetail('الاشعارات','⚠️',html);
  }
}
// طباعة تقرير الأداء الأكاديمي
function printAcademicReport(){
  const logo=(document.querySelector('link[rel="icon"]')||{}).href||'';
  const today=new Date().toLocaleDateString('en-GB');
  const avg=avgPct(allCourses);
  const grps=[...new Set(students.map(s=>s.grp))].filter(Boolean).sort();
  const trainers=[...new Set(allCourses.map(c=>c.trainer).filter(Boolean))].filter(isCurrentTrainer);
  const secRows=grps.map(g=>{
    const gs=students.filter(s=>s.grp===g);
    const gc=allCourses.filter(c=>gs.map(s=>s.id).includes(c.sid));
    const a=avgScoredNum(gc);
    const pass=gc.length?Math.round(gc.filter(isPass).length/gc.length*100):0;
    return `<tr><td>الشعبة ${g}</td><td>${gs.length}</td><td>${a}%</td><td>${pass}%</td><td>${gc.filter(c=>isDeprived(c.abs)).length}</td></tr>`;
  }).join('');
  const trRows=trainers.map(t=>{
    const tc=allCourses.filter(c=>c.trainer===t);
    const a=avgScoredNum(tc);
    return `<tr><td>${t}</td><td>${[...new Set(tc.map(c=>c.sid))].length}</td><td>${[...new Set(tc.map(c=>c.course))].length}</td><td>${a}%</td><td>${tc.filter(hasIssue).length}</td></tr>`;
  }).join('');
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>تقرير الأداء الأكاديمي</title>
  <style>
  ${PRINT_VARS_}
  @page{size:A4;margin:14mm}*{font-family:'Tajawal','Segoe UI',Arial,sans-serif;box-sizing:border-box}
  body{margin:0;color:#1a2942}
  .hdr{display:flex;align-items:center;gap:16px;border-bottom:3px solid #c9a227;padding-bottom:14px;margin-bottom:18px}
  .hdr img{width:62px;height:62px;border-radius:50%}.hdr .t1{font-size:21px;font-weight:800;color:#0a2348}.hdr .t2{font-size:12px;color:#5a6b85;margin-top:2px}
  .hdr .meta{margin-right:auto;text-align:left;font-size:12px;color:#5a6b85}
  .kpis{display:flex;gap:12px;margin-bottom:22px}
  .kpi{flex:1;border:1px solid #c5cfdd;border-radius:10px;padding:14px;text-align:center}
  .kpi .n{font-size:26px;font-weight:800;color:#0a2348}.kpi .l{font-size:11px;color:#5a6b85;margin-top:3px}
  .sec-title{font-size:16px;font-weight:800;color:#fff;background-color:#0a2348;background-image:linear-gradient(135deg,var(--brand-deep-1,#0a2348),var(--brand-deep-2,#1a3a6b));padding:9px 14px;border-radius:8px;margin:20px 0 12px}
  table{width:100%;border-collapse:collapse;margin-bottom:8px}
  th{background:#0a2348;color:#fff;font-size:12px;padding:8px;border:1px solid #0a2348}
  td{border:1px solid #c5cfdd;padding:7px;text-align:center;font-size:12px}
  tr:nth-child(even) td{background:#f6f8fb}
  .noprint{position:fixed;top:10px;left:10px;background:#0a2348;color:#fff;border:none;padding:10px 20px;border-radius:8px;cursor:pointer;font-weight:700}
  .closebtn{position:fixed;top:10px;right:10px;background:#cf1f2f;color:#fff;border:none;width:44px;height:44px;border-radius:50%;cursor:pointer;font-size:22px;font-weight:700;z-index:100;box-shadow:0 2px 8px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;line-height:1}
  @media print{.noprint{display:none}.closebtn{display:none}}
  </style></head><body>
  <button class="noprint" onclick="window.print()">🖨️ اطبع الآن</button>
  <button class="closebtn" onclick="window.close()" title="إغلاق">✕</button>
  <div class="hdr">${imgSrc(logo)?`<img src="${imgSrc(logo)}" alt="شعار المعهد">`:''}<div><div class="t1">معهد المعرفة والإبداع العالي للتدريب</div><div class="t2">تقرير الأداء الأكاديمي${(()=>{const d=diplomaForGrps(grps);return d?' — '+esc(d):'';})()}</div></div><div class="meta">تاريخ الإصدار: ${today}</div></div>
  <div class="kpis">
    <div class="kpi"><div class="n">${students.length}</div><div class="l">متدرب</div></div>
    <div class="kpi"><div class="n">${avg}%</div><div class="l">متوسط عام</div></div>
    <div class="kpi"><div class="n">${trainers.length}</div><div class="l">مدرب</div></div>
    <div class="kpi"><div class="n">${allCourses.filter(c=>c.pct>=80).length}</div><div class="l">مقرر مكتمل</div></div>
  </div>
  <div class="sec-title">أداء الشعب</div>
  <table><thead><tr><th>الشعبة</th><th>عدد المتدربين</th><th>متوسط الدرجات</th><th>نسبة النجاح</th><th>غياب ${ACAD_CFG.absDeprive}%+</th></tr></thead><tbody>${secRows}</tbody></table>
  <div class="sec-title">أداء المدربين</div>
  <table><thead><tr><th>المدرب</th><th>المتدربون</th><th>المقررات</th><th>متوسط الدرجات</th><th>اشعارات</th></tr></thead><tbody>${trRows}</tbody></table>
  </body></html>`;
  const w=window.open('','_blank');
  if(!w){showToast('فعّل النوافذ المنبثقة','w');return;}
  w.document.write(html);w.document.close();
}

// ===== قالب طباعة موحّد لكل التقارير =====
function reportShell(title,subtitle,bodyHtml){
  const logo=(document.querySelector('link[rel="icon"]')||{}).href||'';
  const today=new Date().toLocaleDateString('en-GB');
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${title}</title>
  <style>
  ${PRINT_VARS_}
  @page{size:A4;margin:14mm}*{font-family:'Tajawal','Segoe UI',Arial,sans-serif;box-sizing:border-box}
  body{margin:0;color:#1a2942}
  .hdr{display:flex;align-items:center;gap:16px;border-bottom:3px solid #c9a227;padding-bottom:14px;margin-bottom:18px}
  .hdr img{width:62px;height:62px;border-radius:50%}.hdr .t1{font-size:21px;font-weight:800;color:#0a2348}.hdr .t2{font-size:12px;color:#5a6b85;margin-top:2px}
  .hdr .meta{margin-right:auto;text-align:left;font-size:12px;color:#5a6b85}
  .kpis{display:flex;gap:12px;margin-bottom:22px;flex-wrap:wrap}
  .kpi{flex:1;min-width:110px;border:1px solid #c5cfdd;border-radius:10px;padding:14px;text-align:center}
  .kpi .n{font-size:24px;font-weight:800;color:#0a2348}.kpi .l{font-size:11px;color:#5a6b85;margin-top:3px}
  .sec-title{font-size:16px;font-weight:800;color:#fff;background-color:#0a2348;background-image:linear-gradient(135deg,var(--brand-deep-1,#0a2348),var(--brand-deep-2,#1a3a6b));padding:9px 14px;border-radius:8px;margin:20px 0 12px}
  table{width:100%;border-collapse:collapse;margin-bottom:8px}
  th{background:#0a2348;color:#fff;font-size:12px;padding:8px;border:1px solid #0a2348}
  td{border:1px solid #c5cfdd;padding:7px;text-align:center;font-size:12px}
  tr:nth-child(even) td{background:#f6f8fb}
  .danger{color:var(--acc-r);font-weight:700}.warn{color:var(--acc-y);font-weight:700}.ok{color:var(--acc-g);font-weight:700}
  .badge{display:inline-block;padding:2px 8px;border-radius:6px;font-size:11px;font-weight:700}
  .b-r{background:#fdecea;color:var(--acc-r)}.b-y{background:#fef5e7;color:var(--acc-y)}.b-g{background:#eafaf1;color:var(--acc-g)}
  .noprint{position:fixed;top:10px;left:10px;background:#0a2348;color:#fff;border:none;padding:10px 20px;border-radius:8px;cursor:pointer;font-weight:700}
  .closebtn{position:fixed;top:10px;right:10px;background:#cf1f2f;color:#fff;border:none;width:44px;height:44px;border-radius:50%;cursor:pointer;font-size:22px;font-weight:700;z-index:100;box-shadow:0 2px 8px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;line-height:1}
  @media print{.noprint{display:none}.closebtn{display:none}}
  .grp-block{page-break-inside:avoid}
  </style></head><body>
  <button class="noprint" onclick="window.print()">🖨️ اطبع الآن</button>
  <button class="closebtn" onclick="window.close()" title="إغلاق">✕</button>
  <div class="hdr">${imgSrc(logo)?`<img src="${imgSrc(logo)}" alt="شعار المعهد">`:''}<div><div class="t1">معهد المعرفة والإبداع العالي للتدريب</div><div class="t2">${subtitle}</div></div><div class="meta">تاريخ الإصدار: ${today}</div></div>
  ${bodyHtml}
  </body></html>`;
}
function openReport(html){
  const w=window.open('','_blank');
  if(!w){showToast('فعّل النوافذ المنبثقة للطباعة','w');return;}
  w.document.write(html);w.document.close();
}
function absBadge(pct){
  const raw=Math.max(0,parseFloat(pct)||0);
  const p=Math.round(raw*10)/10; // لا نحوّل 24.5 إلى «25%» ثم نرفع مستوى التنبيه خطأً
  const k=absLevel(raw).key;
  if(k==='deprived')return `<span class="badge b-r">${p}% غياب مرتفع</span>`;
  if(k==='warn2')return `<span class="badge b-y">${p}% إنذار ثانٍ</span>`;
  if(k==='warn1')return `<span class="badge b-y">${p}% إنذار أول</span>`;
  return `<span class="badge b-g">${p}%</span>`;
}

// ===== إنذارات الغياب: خطاب رسمي + إرسال بالإيميل =====
// المقررات الحالية ذات الغياب المرتفع (≥${ACAD_CFG.absWarn1}%) لمتدرب معيّن
function highAbsCourses(sid){
  const k=sidKey({sid});
  return allCourses.filter(c=>sidKey(c)===k && isActive(c.status) && (parseFloat(c.abs)||0)>=10)
    .sort((a,b)=>(parseFloat(b.abs)||0)-(parseFloat(a.abs)||0));
}
// كل الطلاب الذين لديهم غياب مرتفع في مقرر واحد على الأقل
function studentsHighAbs(){
  return uniqStudents(students)
    .map(s=>({s, courses:highAbsCourses(s.id||s.sid)}))
    .filter(x=>x.courses.length)
    .sort((a,b)=>{
      const ma=Math.max(...a.courses.map(c=>parseFloat(c.abs)||0));
      const mb=Math.max(...b.courses.map(c=>parseFloat(c.abs)||0));
      return mb-ma;
    });
}
// خطاب إنذار رسمي لمتدرب واحد (يجمع كل مواده ذات الغياب المرتفع)
// ترويسة المعهد الرسمية (الشعارين) — مستخرجة من نموذج الإفادة
const INSTITUTE_HEADER="data:image/png;base64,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0ps2dT72aJBKd+7f17dze4BKKh0QZIa3b335y3cW537x3tvvvP/erbv32rdtT+/YefvGjbMffGTbsSd+53fNjf39jx3d//WXJsfuXPzwo0ufnx8bm4i3dx3+8otVy/npu+/+2XvvXL15XSspOFZ8N9HdcejbXx9bmPvT1187M3J938svb9y+I9bd07Zv/52box/+2VsL+eLhr329d9euZH9vx4F9d2/ePPXO+5wZT/3O77Zs2+oTV5oFBLuOHXns29+an56+dPKT0QuXvUJx6JHDxXjiz974xWfvfzpw/IljX/9mrLtz79dfygP99J233vrw3Usj1yNdHY/+6q/karU/ffW16yO3Dz/3pS0H9l++dHnkyvXMtq1GZ+f1G9fH7txJdXZu/fLz2uCRttbhr77sxaLlIOjYPLjj2Sdc6cU39G85+qj25M3LV5cmp/p273YN+8qFKzPjE+Vy+dDXv9p9cFdyeNOBr32tEvi1Wk2RBo6hDx0iI0QAjaQYKKSQ3KUQVk0N7zO77j9ffrkiE6211op+eTGL64k3vvancjM3J0enc/OBQWBxD5QCYlww5KCREVeBjDux/s6+uIjky4W33nt7fn7WMS3OhQaYnph85Sd/+p3v/uHrP33dccxnn3s6m108c/ZcsVgC5IDcV8HIrduXrlzZt3//gYMHTp059Qff/c5/+eM/+eSzTz3fAyDbMqWSH310cnTkTgTgcGvHs1v3tCj0CyXNSHLwUQMyBeBxAxLpZcN4d/zOH174+OzSvI9hKx8BQCFp0sgRAfVq7rswjJ6evo6Ozvb29p6entBeNrT9aTRJ1peJ69lNa0rnNWVuozQJN9v4al76bf7+mkXih+KBhxamzWjKcZwNGzZ0dnZu2LChvb29We7SzHpa85018ODPQV/NbaU18+ehg7ZGVrRmlb157+tHez3LaL3WovGXxlVbA/wa+GTNOK8ZkIfutLlN9NAhav71Ncyuh57ams83V+GNHT3IPWPr97J+TNZ30h44qocd9kMvwXp1xxrRy0NZc+uh3Zq+05o5tp5017imzdeugfSap1A4Pmvw0przXaP9YKxxTUOZ+/30w9VfgaaA+QfWCJon1UNBewOHN5p+D72v/xpsLvq70DOpC98xVI1zJAJUSAAYtuxJQODoskkuoSLQBjKlCTRpIK3YM0/s6E/y/+77byajyeHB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O++80753aGjo1KlT69evLxQKx44d6+jouPPOTUEQ7t+//7nnnqur+0pNTc1LL73c29u7c+fOmprcgQMHn376mSeeeKK9vX3//v1BENx7787581tzudzY2Fh3d/eaNWvq6uqmp6cPHjxop2tXr149cuTIunXrpqenf/rTn7a1td9///1aq+np6Ww26/vBiy/+tLe396677qqvrzty5OgzzzzjOM7ixYt37dp16tSp7du3dXR09PbeGBgYCMOQGbS++UQ1xiQSibVr12azmXPnunfv3uP7waOPfmxoaOjEiZPr1q23zOTatWunTp3eufPe6sYzO8WfN2/eunXr0umU4+h8Pp/L5ZYvX97QUH/+/IVXXnmFiLZu3XLlypWf/OQnHR0dW7duHRsbe+utt8bHx7/whS9UEkiqRdLGGADxfd9eaMePn3jhhRc2bty4fPnynp6eXbt2TU9Pf/zjj547d/7ll19esGDBmjWrESmTyWitSqVCLpdbuXJlXV3dtWvX9u7dWywWP/GJj1+5cu3VV19pbW3dtm0bIu7a9dbrr7/e3Nzc0NDw7rvvNjY2bty4sbe377nnnps7t2nLlq1WBp1IJI4cOfLqq6+uXr16+fLlYRj+8Ic/LBQKq1ev0tqZ1QNEBGFo9uzZe/jwoW3bti1cuGB4eOT5559vaGhYvrzr6NGje/bsveeeu9va2vL5/KuvvlosFtva2nt7bzzzzDONjY2bN9/pOG4YhpOTk2VpfrRlz3O6urpef/31vr6+XG4JM58/f97zvFWrVvT1DTz99LOJRGLr1q0isnv37qee+tFXvvLlRCLxk5/8JAiCLVu21NTkgiCsr6/r6el9+umn6+vrN2/enEolX3nl1YMHD65Zs8ZxXERcsGBBV1dXJpPWWnV3d/f29t5zzz0jI2M/+clPfN+/++67tda7d+9+9tlnn3zyyfr6+jfeeHNqasr2Ml2+fHnv3r21tXXr1q09ePDwW2+9tXnznUuWLB4eHn7hhRdEZOPGja7rznK1rtYgWXYUBIH9ZxCER44c6e3tffDBB5uamlzXfeWV17q7uzdv3tza2jowMPDKK6+0t7dbwnbixIk77rhjZqbw8ssvT01NPfjggzU1NSdOnNi1a1dtbe369et6e28cO3bszjvvLBZLL77404mJiYceeiibzZ4+fXrXrl3JZHLr1s2HDh3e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";
// ===== قالب الخطاب الرسمي (يطابق ترويسة الإفادة) =====
// التاريخ الهجري لليوم (أم القرى)
function hijriToday(){
  try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date());}
  catch(e){return new Date().toLocaleDateString('ar-EG');}
}
function gregToday(){try{return new Date().toLocaleDateString('en-GB');}catch(e){return '';}}

// ===== قالب الخطاب الرسمي الاحترافي (ترويسة المعهد + تاريخ اليوم) =====
function officialLetterDoc(innerHtml,title){
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${title||'مستند رسمي'} - معهد المعرفة والإبداع العالي للتدريب</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
  ${PRINT_VARS_}
  @page{size:A4;margin:14mm 16mm}
  *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{margin:0;color:#141414;font-family:'Cairo','Segoe UI',Arial,sans-serif;background:#fff}
  .sheet{max-width:800px;margin:0 auto;padding:8px 4px}
  .banner{width:100%;display:block}
  .rule{height:3px;background:linear-gradient(90deg,#0a2348 0%,#0a2348 70%,#c9a227 70%,#c9a227 100%);margin:10px 0 4px;border-radius:2px}
  .rule2{height:1px;background:#d9d9d9;margin-bottom:20px}
  .meta{display:flex;justify-content:flex-start;font-size:13px;color:#333;margin-bottom:30px}
  .meta .date{font-weight:600}
  .title-wrap{text-align:center;margin:6px 0 30px}
  .title{display:inline-block;font-family:'Amiri','Cairo',serif;font-size:30px;font-weight:700;color:#0a2348;padding:0 26px 6px;border-bottom:2.5px solid #c9a227}
  .body{font-size:15.5px;line-height:2.35;color:#1a1a1a;text-align:justify}
  .to{font-weight:700;font-size:16px;margin-bottom:20px;color:#0a2348}
  .fillline{display:inline-block;border-bottom:1px dotted #888;min-width:60px}
  table{width:100%;border-collapse:collapse;margin:16px 0}
  th{background:#0a2348;color:#fff;font-size:12.5px;padding:9px;border:1px solid #0a2348}
  td{border:1px solid #c3ccd8;padding:8px;text-align:center;font-size:13px}
  tr:nth-child(even) td{background:#f5f8fc}
  .badge{display:inline-block;padding:3px 10px;border-radius:6px;font-size:11.5px;font-weight:700}
  .b-r{background:#fdecea;color:var(--acc-r)}.b-y{background:#fef5e7;color:#c77c11}.b-g{background:#eafaf1;color:var(--acc-g)}
  .closing{text-align:center;font-weight:700;font-size:16px;margin-top:22px}
  .sign{margin-top:60px;text-align:center;margin-inline-start:auto;width:260px;float:left}
  .sign .role{font-weight:800;font-size:16px;color:#0a2348;margin-bottom:6px}
  .sign .stamp{margin-top:8px;font-size:12px;color:#999;border-top:1px dashed #bbb;padding-top:8px}
  .signs{display:flex;justify-content:space-around;gap:30px;margin-top:60px}
  .signs .sign{float:none;margin:0;width:auto;flex:1;max-width:250px}
  .clearfix{clear:both}
  .noprint{position:fixed;top:12px;left:12px;background:#0a2348;color:#fff;border:none;padding:11px 22px;border-radius:10px;cursor:pointer;font-weight:700;font-family:'Cairo',sans-serif;box-shadow:0 3px 10px color-mix(in srgb,var(--brand-deep-1) 30%,transparent)}
  .closebtn{position:fixed;top:12px;right:12px;background:#cf1f2f;color:#fff;border:none;width:46px;height:46px;border-radius:50%;cursor:pointer;font-size:22px;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,.3)}
  @media print{.noprint,.closebtn{display:none}body{-webkit-print-color-adjust:exact}}
  .grp-block{page-break-inside:avoid;margin-bottom:16px}
  .sec-title{font-weight:800;color:#0a2348;background:#eef3f9;padding:8px 12px;border-radius:8px;margin:14px 0 6px}
  .pagebreak{page-break-after:always;break-after:page}
  </style></head><body>
  <button class="noprint" onclick="window.print()">🖨️ اطبع الآن</button>
  <button class="closebtn" onclick="window.close()">✕</button>
  ${innerHtml}
  </body></html>`;
}
// ورقة رسمية واحدة (ترويسة + عنوان + نص) — لإعادة الاستخدام في المستندات المفردة والمجمّعة
function officialLetterSheet(title,bodyHtml){
  return `<div class="sheet">
    <img class="banner" src="${INSTITUTE_HEADER}" alt="ترويسة المعهد">
    <div class="rule"></div><div class="rule2"></div>
    <div class="meta"><span class="date">التاريخ : ${hijriToday()}</span></div>
    <div class="title-wrap"><span class="title">${title}</span></div>
    <div class="body">${bodyHtml}</div>
  </div>`;
}
// مستند رسمي بورقة واحدة (توافق مع الاستدعاءات القديمة)
function officialLetterShell(title,bodyHtml){
  return officialLetterDoc(officialLetterSheet(title,bodyHtml), title);
}

function buildWarningLetter(sid){
  const st=students.find(s=>String(s.id)===String(sid)||String(s.sid)===String(sid))||{};
  const courses=highAbsCourses(sid);
  const rows=courses.map(c=>`<tr>
      <td style="text-align:right">${esc(c.course)}</td>
      <td>${esc(c.trainer||'—')}</td>
      <td>${absBadge(c.abs)}</td>
    </tr>`).join('');
  const body=`
    <div class="to">المكرم المتدرب / ${esc(st.name||'.....................')} &nbsp; المحترم</div>
    <p style="color:#555;margin-top:-8px;font-size:13.5px">${st.grp?`الشعبة: ${esc(st.grp)}`:''}${(st.id||st.sid)?` &nbsp;·&nbsp; الرقم التدريبي: ${st.id||st.sid}`:''}${st.spec?` &nbsp;·&nbsp; ${esc(st.spec)}`:''}</p>
    <p>السلام عليكم ورحمة الله وبركاته،،</p>
    <p>يفيد معهد المعرفة والإبداع العالي للتدريب بأنه وفقاً لسجلات الحضور والغياب، فقد بلغت نسبة غيابك في المقررات التالية الحدود الموضحة أدناه، وذلك حسب لائحة الحضور والغياب المعتمدة (${ACAD_CFG.absWarn1}% إنذار أول · ${ACAD_CFG.absWarn2}% إنذار ثانٍ · ${ACAD_CFG.absDeprive}% تنبيه غياب مرتفع):</p>
    <table>
      <thead><tr><th>المقرر</th><th>المدرب</th><th>نسبة الغياب والمستوى</th></tr></thead>
      <tbody>${rows||'<tr><td colspan="3">لا يوجد غياب مرتفع</td></tr>'}</tbody>
    </table>
    <p>وعليه نأمل منك تدارك الأمر والانتظام في الحضور، علماً بأنه عند بلوغ نسبة الغياب <b style="color:var(--acc-r)">${ACAD_CFG.absDeprive}%</b> في أي مقرر يظهر تنبيه غياب مرتفع للمتابعة، ولا يؤثر ذلك على الرصد أو احتساب الدرجة، ولك تقديم الأعذار الرسمية عبر المنصة إن وُجدت.</p>
    <div class="closing">وهذه إفادة منا بذلك ،،</div>
    <div class="signs">
      <div class="sign"><div class="role">المشرف الأكاديمي</div><div class="stamp">التوقيع</div></div>
      <div class="sign"><div class="role">ادارة المعهد</div><div class="stamp">التوقيع / الختم الرسمي</div></div>
    </div>
    <div class="clearfix"></div>`;
  return officialLetterShell('إشعار غياب',body);
}
function printWarningLetter(sid){
  if(!sid){showToast('اختر متدرب أولاً','w');return;}
  if(!highAbsCourses(sid).length){showToast('هذا المتدرب ليس لديه غياب مرتفع (10%+)','i');return;}
  openReport(buildWarningLetter(sid));
}
// ===== تنسيق تاريخ الالتحاق (يحوّل صيغة ISO الخام إلى يوم/شهر/سنة نظيف) =====
function fmtJoinDate(v){
  if(v==null) return '';
  const s=String(v).trim();
  if(!s) return '';
  const d=new Date(s);
  if(isNaN(d.getTime())) return s; // ليس تاريخاً — أعده كما هو (مثل نص عادي)
  try{
    const parts=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Riyadh'}).formatToParts(d);
    const g=t=>(parts.find(p=>p.type===t)||{}).value||'';
    return g('day')+'/'+g('month')+'/'+g('year');
  }catch(e){
    const pad=n=>String(n).padStart(2,'0');
    return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear();
  }
}
// ===== ورقة التعريف (الإفادة الرسمية) — تطابق نموذج المعهد =====
/* 📄 إفادة الالتحاق — ولها صيغتان.
   ⚠️ كانت صيغةً واحدة تقول «وهو مازال مستمر ويدرس بالمعهد حتى تاريخه»،
   فتخرج للخرّيج وثيقةٌ تناقض تخرّجه. الآن: من حالته «خرّيج» تُبنى له
   «إفادة تخرّج» بتاريخ التخرّج ومعدّله وتقديره. */
function introLetterFor(p,opts){
  p=p||{}; opts=opts||{};
  const name=p.name||'.....................';
  const id=p.id||p.sid||'.............';
  const spec=p.spec||'الألكترونيات الصناعية والتحكم';
  const joinDate=fmtJoinDate((p.join||'').trim());
  const joinHtml=joinDate?`<b>${joinDate}</b>`:`<span class="fillline">&nbsp;/&nbsp;&nbsp;/&nbsp;</span>`;
  const grad=(opts.grad!=null)?!!opts.grad:(typeof isGradStatus==='function'&&isGradStatus(p.status));
  if(grad){
    const batch=batchTxt(p.gradBatch);
    const list=opts.courses||((typeof user!=='undefined'&&user&&String(user.id)===String(id))?courses:null);
    const gpa=list?gpaDisplay(list):'';
    const avg=list?avgScored(list):null;
    const honor=(avg==null)?'':honorOf(avg);
    const statLine=(gpa&&gpa!=='—')
      ? `<p>وقد أنهى متطلبات الدبلوم بمعدّل تراكمي <b>${esc(gpa)}</b> من <b>5</b>${honor?` وتقدير عام <b>${esc(honor)}</b>`:''}.</p>` : '';
    const body=`
    <div class="to">الى من يهمه الأمر :</div>
    <p>يفيد معهد المعرفة والإبداع العالي للتدريب بأن المتدرب / <b>${esc(name)}</b> &nbsp; برقم تدريبي <b>${esc(String(id))}</b> &nbsp; قد التحق بالمعهد بتاريخ ${joinHtml} فى دبلوم تخصص <b>${esc(spec)}</b> مدته سنتان ونصف، <b>وقد أتمّ الدراسة وتخرّج من المعهد</b>${batch?` ضمن <b>${esc(batch)}</b>`:''} .</p>
    ${statLine}
    <div class="closing">وهذه افادة منا بذلك ،، ونتمنّى له التوفيق والسداد .</div>
    <div class="signs">
      <div class="sign"><div class="role">المشرف الأكاديمي</div><div class="stamp">التوقيع</div></div>
      <div class="sign"><div class="role">ادارة المعهد</div><div class="stamp">التوقيع / الختم الرسمي</div></div>
    </div>
    <div class="clearfix"></div>`;
    return officialLetterShell('افادة تخرّج',body);
  }
  const body=`
    <div class="to">الى من يهمه الأمر :</div>
    <p>يفيد معهد المعرفة والإبداع العالي للتدريب بأن الطالب / <b>${esc(name)}</b> &nbsp; برقم تدريبي <b>${esc(String(id))}</b> &nbsp; قد التحق بالمعهد بتاريخ ${joinHtml} فى دبلوم تخصص <b>${esc(spec)}</b> مدته سنتان ونصف وهو مازال مستمر ويدرس بالمعهد حتى تاريخه .</p>
    <div class="closing">وهذه افادة منا بذلك ،،</div>
    <div class="signs">
      <div class="sign"><div class="role">المشرف الأكاديمي</div><div class="stamp">التوقيع</div></div>
      <div class="sign"><div class="role">ادارة المعهد</div><div class="stamp">التوقيع / الختم الرسمي</div></div>
    </div>
    <div class="clearfix"></div>`;
  return officialLetterShell('افادة',body);
}
function printIntroLetter(p){ openReport(introLetterFor(p)); }
function printMyIntro(){ printIntroLetter(user); }
function printStudentIntro(sid){
  if(!sid){showToast('اختر متدرب أولاً','w');return;}
  // الخرّيجون خارج قائمة النشطين — وهم أكثر من يطلب الإفادة
  const st=(students||[]).concat(graduates||[])
    .find(s=>String(s.id)===String(sid)||String(s.sid)===String(sid));
  if(!st){showToast('متدرب غير موجود','w');return;}
  const list=(allCourses||[]).filter(c=>String(c.sid)===String(st.id));
  printIntroLetter(st,{courses:list.length?list:null});
}
window.printIntroLetter=printIntroLetter;window.printMyIntro=printMyIntro;window.printStudentIntro=printStudentIntro;
// تقرير مجمّع بكل الطلاب المتجاوزين 10% (لكل مادة على حدة)
function printAllWarnings(){
  const list=studentsHighAbs();
  if(!list.length){showToast('لا يوجد طلاب تجاوزوا 10% في المقررات الحالية','s');return;}
  const blocks=list.map(({s,courses})=>{
    const rows=courses.map(c=>`<tr><td style="text-align:right">${esc(c.course)}</td><td>${esc(c.trainer||'—')}</td><td>${absBadge(c.abs)}</td></tr>`).join('');
    return `<div class="grp-block"><div class="sec-title">${esc(s.name)} · شعبة ${esc(s.grp||'—')} · الرقم ${esc(s.id||s.sid||''.toString())}</div>
      <table><thead><tr><th>المقرر</th><th>المدرب</th><th>نسبة الغياب والمستوى</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }).join('');
  const kpis=`<div class="kpis">
    <div class="kpi"><div class="n">${list.length}</div><div class="l">متدرب لديه إنذار</div></div>
    <div class="kpi"><div class="n">${list.filter(x=>x.courses.some(c=>isDeprived(c.abs))).length}</div><div class="l">غياب مرتفع (${ACAD_CFG.absDeprive}%+) — درجاتهم محسوبة</div></div>
    <div class="kpi"><div class="n">${list.reduce((a,x)=>a+x.courses.length,0)}</div><div class="l">إجمالي حالات الغياب</div></div>
  </div>`;
  openReport(reportShell('كشف إنذارات الغياب','كشف إنذارات الغياب للمقررات الحالية',kpis+blocks));
}
// ===== طباعة كل خطابات إنذار الغياب الرسمية (خطاب لكل متجاوز · كل واحد بصفحة) =====
function buildAllWarningLetters(){
  const list=studentsHighAbs();
  if(!list.length)return null;
  const sheets=list.map(({s,courses},i)=>{
    const rows=courses.map(c=>`<tr>
        <td style="text-align:right">${esc(c.course)}</td>
        <td>${esc(c.trainer||'—')}</td>
        <td>${absBadge(c.abs)}</td>
      </tr>`).join('');
    const body=`
      <div class="to">المكرم المتدرب / ${esc(s.name||'.....................')} &nbsp; المحترم</div>
      <p style="color:#555;margin-top:-8px;font-size:13.5px">${s.grp?`الشعبة: ${esc(s.grp)}`:''}${(s.id||s.sid)?` &nbsp;·&nbsp; الرقم التدريبي: ${s.id||s.sid}`:''}${s.spec?` &nbsp;·&nbsp; ${esc(s.spec)}`:''}</p>
      <p>السلام عليكم ورحمة الله وبركاته،،</p>
      <p>يفيد معهد المعرفة والإبداع العالي للتدريب بأنه وفقاً لسجلات الحضور والغياب، فقد بلغت نسبة غيابك في المقررات التالية الحدود الموضحة أدناه، وذلك حسب لائحة الحضور والغياب المعتمدة (${ACAD_CFG.absWarn1}% إنذار أول · ${ACAD_CFG.absWarn2}% إنذار ثانٍ · ${ACAD_CFG.absDeprive}% تنبيه غياب مرتفع):</p>
      <table>
        <thead><tr><th>المقرر</th><th>المدرب</th><th>نسبة الغياب والمستوى</th></tr></thead>
        <tbody>${rows||'<tr><td colspan="3">لا يوجد غياب مرتفع</td></tr>'}</tbody>
      </table>
      <p>وعليه نأمل منك تدارك الأمر والانتظام في الحضور، علماً بأنه عند بلوغ نسبة الغياب <b style="color:var(--acc-r)">${ACAD_CFG.absDeprive}%</b> في أي مقرر يظهر تنبيه غياب مرتفع للمتابعة، ولا يؤثر ذلك على الرصد أو احتساب الدرجة، ولك تقديم الأعذار الرسمية عبر المنصة إن وُجدت.</p>
      <div class="closing">وهذه إفادة منا بذلك ،،</div>
      <div class="signs">
        <div class="sign"><div class="role">المشرف الأكاديمي</div><div class="stamp">التوقيع</div></div>
        <div class="sign"><div class="role">ادارة المعهد</div><div class="stamp">التوقيع / الختم الرسمي</div></div>
      </div>
      <div class="clearfix"></div>`;
    return officialLetterSheet('إشعار غياب',body)+(i<list.length-1?'<div class="pagebreak"></div>':'');
  }).join('');
  return officialLetterDoc(sheets,'خطابات إنذار الغياب');
}
function printAllWarningLetters(){
  const html=buildAllWarningLetters();
  if(!html){showToast('لا يوجد طلاب تجاوزوا 10% في المقررات الحالية','s');return;}
  openReport(html);
}
window.printAllWarningLetters=printAllWarningLetters;
// إرسال خطاب الإنذار بالإيميل للمتدرب عبر Apps Script
// يُعيد true عند الإرسال الفعلي و false خلاف ذلك — حتى يعرف الإرسال الجماعي العدد الحقيقي.
// (كان يبتلع كل الأخطاء ويرجع undefined فيُحسب كل متدرب «ناجحاً» ولو لم يُرسل شيء)
async function sendWarningEmail(sid,quiet){
  if(mailBlocked_(quiet))return false;
  const say=(m,t)=>{ if(!quiet)showToast(m,t); };
  const st=students.find(s=>String(s.id)===String(sid)||String(s.sid)===String(sid))||{};
  if(!st.email||!String(st.email).includes('@')){say('لا يوجد إيميل مسجّل لهذا المتدرب','w');return false;}
  const courses=highAbsCourses(sid);
  if(!courses.length){say('هذا المتدرب ليس لديه غياب مرتفع','i');return false;}
  const maxAbs=Math.max(...courses.map(c=>parseFloat(c.abs)||0));
  const level=absLevel(maxAbs).label;
  const details=courses.map(c=>`${esc(c.course)}~${Math.round(c.abs)}~${absLevel(c.abs).label}`).join('|');
  say('جاري إرسال الإيميل...','i');
  try{
    // ⭐ نرسل الرقم — الخادم يجلب البريد المسجَّل بنفسه (لا يقبل عنواناً من العميل)
    const r=await jsonpCall({action:'sendAbsenceWarning',sid:String(st.id||st.sid||sid),email:st.email,name:st.name||'',grp:st.grp||'',level,details});
    if(r&&r.emailed){say('✅ تم إرسال إشعار الغياب لإيميل المتدرب','s');return true;}
    if(r&&r.status==='ok'){say('⚠️ لم يُرسل — انشر نسخة جديدة من Apps Script (Manage deployments ‹ ✏️ ‹ New version)','w');return false;}
    say('تعذّر الإرسال: '+((r&&r.msg)||'خطأ'),'e');return false;
  }catch(e){say('تعذّر الإرسال — تأكد من نشر Apps Script الجديد','e');return false;}
}
// إرسال جماعي لكل المتجاوزين
async function sendAllWarningEmails(){
  if(mailBlocked_())return;
  const list=studentsHighAbs().filter(x=>x.s.email&&String(x.s.email).includes('@'));
  if(!list.length){showToast('لا يوجد طلاب لديهم إيميل مسجّل وغياب مرتفع','i');return;}
  if(!confirm(`سيتم إرسال إشعار غياب لـ ${list.length} متدرب. متابعة؟`))return;
  let ok=0,fail=0;
  showToast(`جاري الإرسال لـ ${list.length} متدرب...`,'i');
  for(const {s} of list){
    let sent=false;
    try{ sent=await sendWarningEmail(s.id||s.sid,true); }catch(e){ sent=false; }
    if(sent)ok++; else fail++;
    await new Promise(r=>setTimeout(r,400));
  }
  showToast(`تم الإرسال — نجح ${ok}${fail?` · فشل ${fail}`:''}`,ok?(fail?'w':'s'):'e');
}
window.printWarningLetter=printWarningLetter;window.printAllWarnings=printAllWarnings;
window.sendWarningEmail=sendWarningEmail;window.sendAllWarningEmails=sendAllWarningEmails;

// ===== 1) تقرير الغياب الشامل =====
function printAbsenceReport(){
  const grps=[...new Set(students.map(s=>s.grp))].filter(Boolean).sort();
  const deprived=allCourses.filter(c=>isDeprived(c.abs));
  const warn2=allCourses.filter(c=>absLevel(c.abs).key==='warn2');
  const warn1=allCourses.filter(c=>absLevel(c.abs).key==='warn1');
  let body=`<div class="kpis">
    <div class="kpi"><div class="n">${students.length}</div><div class="l">إجمالي المتدربين</div></div>
    <div class="kpi"><div class="n" style="color:var(--acc-r)">${deprived.length}</div><div class="l">غياب مرتفع (≥${ACAD_CFG.absDeprive}%) — بلا حرمان</div></div>
    <div class="kpi"><div class="n" style="color:var(--acc-y)">${warn2.length}</div><div class="l">إنذار ثانٍ (≥${ACAD_CFG.absWarn2}%)</div></div>
    <div class="kpi"><div class="n" style="color:var(--acc-y)">${warn1.length}</div><div class="l">إنذار أول (≥${ACAD_CFG.absWarn1}%)</div></div>
  </div>`;
  grps.forEach(g=>{
    const gs=uniqStudents(students.filter(s=>s.grp===g));
    if(!gs.length)return;
    const rows=gs.map(s=>{
      const sc=allCourses.filter(c=>c.sid===(s.sid||s.id)&&isActive(c.status));
      const maxAbs=sc.length?Math.max(...sc.map(c=>c.abs)):0;
      const worst=sc.find(c=>c.abs===maxAbs);
      return `<tr><td>${esc(s.sid||s.id)}</td><td style="text-align:right">${esc(s.name)}</td><td>${absBadge(maxAbs)}</td><td>${worst&&maxAbs>0?esc(worst.course):'—'}</td><td>${sc.length}</td></tr>`;
    }).join('');
    body+=`<div class="grp-block"><div class="sec-title">📋 الشعبة ${g} (${gs.length} متدرب)</div>
    <table><thead><tr><th>الرقم</th><th>الاسم</th><th>أعلى نسبة غياب</th><th>في مادة</th><th>عدد المواد</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  });
  openReport(reportShell('تقرير الغياب الشامل','تقرير الغياب الشامل لجميع المتدربين',body));
}

// ===== قوائم الشعب: كل شعبة بقائمتها (اسم المتدرب + الرقم الأكاديمي) =====
function printSectionLists(){
  const grps=[...new Set(students.map(s=>s.grp))].filter(Boolean).sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const totalStud=uniqStudents(students).length;
  let body=`<div class="kpis">
    <div class="kpi"><div class="n">${grps.length}</div><div class="l">عدد الشعب</div></div>
    <div class="kpi"><div class="n">${totalStud}</div><div class="l">إجمالي المتدربين</div></div>
  </div>`;
  let any=false;
  grps.forEach(g=>{
    const gs=uniqStudents(students.filter(s=>String(s.grp)===String(g)))
      .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
    if(!gs.length)return;
    any=true;
    const rows=gs.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(String(s.sid||s.id||''))}</td><td style="text-align:right">${esc(s.name||'')}</td></tr>`).join('');
    body+=`<div class="grp-block"><div class="sec-title">🧑‍🤝‍🧑 الشعبة ${esc(String(g))} <span style="font-size:12px;opacity:.85">(${gs.length} متدرب)</span></div>
      <table><thead><tr><th style="width:46px">م</th><th style="width:135px">الرقم الأكاديمي</th><th>اسم المتدرب</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  });
  if(!any)body+='<p style="text-align:center;color:#5a6b85;padding:30px">لا توجد شعب أو متدربون حاليون</p>';
  openReport(reportShell('قوائم الشعب','قائمة كل شعبة بأسماء المتدربين وأرقامهم الأكاديمية',body));
}

// ===== نموذج دفتر تحضير الدروس (فارغ للطباعة · مطابق لنموذج المعهد) =====
function printLessonPrepForm(){
  const dline=(w)=>`<span style="display:inline-block;border-bottom:1px dotted #555;min-width:${w||'60px'};height:14px"></span>`;
  const opt=(t)=>`<tr><td class="ck"></td><td class="ov">${t}</td></tr>`;
  const grpBox=(title,items)=>`<table class="side"><tr><td class="sh" rowspan="${items.length}">${title}</td>${items.map((t,i)=>`${i===0?'':'<tr>'}<td class="ov">${t}</td><td class="ck"></td>${i===0?'':'</tr>'}`).join('')}</table>`;
  // نبنيها بطريقة أوضح: جدول عمودي لكل مجموعة
  const sideGroup=(title,items)=>`
    <table class="side">
      ${items.map((t,i)=>`<tr>${i===0?`<td class="sh" rowspan="${items.length}">${title}</td>`:''}<td class="ov">${t}</td><td class="ck"></td></tr>`).join('')}
    </table>`;
  const attRows=Array.from({length:5},()=>`<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('');
  const body=`
  <div class="lp-top">
    <table class="att">
      <tr><th>اليوم</th><th>التاريخ</th><th>الحصة</th><th>الفصل</th><th>حاضر</th><th>غياب</th><th>جملة</th></tr>
      ${attRows}
    </table>
    <div class="info">
      <div class="row"><b>المادة :</b> ${dline('120px')} &nbsp;&nbsp; <b>الفرع :</b> ${dline('110px')} &nbsp;&nbsp; <b>الصف :</b> ${dline('110px')}</div>
    </div>
  </div>
  <div class="lp-main">
    <div class="lp-left">
      <div class="fld"><b>موضوع الدرس :</b> ${dline('380px')}</div>
      <div class="fld"><b>نواتج التعلم (الأهداف الإجرائية)</b></div>
      <div class="ln">1- ${dline('520px')}</div>
      <div class="ln">2- ${dline('520px')}</div>
      <div class="ln">3- ${dline('520px')}</div>
      <div class="sec">■ <b>التمهيد:</b></div>
      <div class="ln">1- ${dline('520px')}</div>
      <div class="ln">2- ${dline('520px')}</div>
      <div class="sec">■ <b>عرض الدرس:</b></div>
      ${Array.from({length:10},()=>`<div class="ln">${dline('600px')}</div>`).join('')}
      <div class="sec">★ <b>التقويم :</b></div>
      <div class="ln">${dline('600px')}</div>
      <div class="sec">★ <b>الواجب المنزلي:</b></div>
      <div class="ln">1- ${dline('540px')}</div>
      <div class="ln">2- ${dline('540px')}</div>
    </div>
    <div class="lp-right">
      ${sideGroup('أساليب التعليم والتعلم',['محاضرة','مناقشة','استنباطية','عصف ذهني','تعليم تعاوني','اكتشاف','لعب أدوار'])}
      ${sideGroup('مصادر التعلم',['internet','الكتاب المدرسي','المكتبة','سبورة تقليدية','سبورة ذكية'])}
      ${sideGroup('مصادر التعليم والوسائل التعليمية',['موقع الكتروني','عمل لوحات','عمل أبحاث','قراءة مراجع','زيارة ميدانية','لقاءات ومؤتمرات','بريد الكتروني'])}
      ${sideGroup('الأنشطة',['شفوية','تحريرية','متابعة أداء','اختبار','أخرى'])}
    </div>
  </div>`;
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>نموذج تحضير درس</title>
  <style>
  @page{size:A4;margin:10mm}
  *{box-sizing:border-box;font-family:'Tajawal','Segoe UI',Arial,sans-serif}
  body{margin:0;color:#111;background:#fff;font-size:13px}
  .noprint{position:fixed;top:8px;left:8px;background:#0a2348;color:#fff;border:none;padding:9px 18px;border-radius:8px;cursor:pointer;font-weight:700}
  .closebtn{position:fixed;top:8px;right:8px;background:#cf1f2f;color:#fff;border:none;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:20px;font-weight:700}
  @media print{.noprint,.closebtn{display:none}}
  .doc-title{text-align:center;font-weight:800;font-size:18px;margin:6px 0 14px}
  .lp-top{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px}
  .att{border-collapse:collapse;min-width:360px}
  .att th,.att td{border:1px solid #333;padding:5px 8px;text-align:center;font-size:12px}
  .att th{background:#f0f2f5;font-weight:700}
  .att td{height:26px}
  .info{flex:1;border:1px solid #333;border-radius:2px;padding:14px 12px;align-self:stretch}
  .info .row{line-height:2.6}
  .lp-main{display:flex;gap:14px;align-items:flex-start}
  .lp-left{flex:1;border:1px solid #333;padding:12px 14px;min-height:640px}
  .lp-left .fld{margin-bottom:8px;line-height:2.2}
  .lp-left .ln{line-height:2.5}
  .lp-left .sec{margin:12px 0 4px;font-size:13px}
  .lp-right{width:210px;display:flex;flex-direction:column;gap:12px}
  table.side{border-collapse:collapse;width:100%}
  table.side td{border:1px solid #333;font-size:12px;padding:5px 7px}
  table.side .sh{writing-mode:vertical-rl;text-align:center;font-weight:700;background:#f0f2f5;width:26px;white-space:nowrap}
  table.side .ov{text-align:center}
  table.side .ck{width:26px}
  </style></head><body>
  <button class="noprint" onclick="window.print()">🖨️ اطبع الآن</button>
  <button class="closebtn" onclick="window.close()">✕</button>
  <div class="doc-title">نموذج تحضير</div>
  ${body}
  </body></html>`;
  openReport(html);
}
window.printLessonPrepForm=printLessonPrepForm;

/* ============================================================
 * 🎛️ شيت الكنترول — لكل نصف مجزأ على حدة
 * ------------------------------------------------------------
 * كان يطبع «المواد الحالية» فقط، فلا يمكن إخراج شيت لنصف انتهى —
 * وهو بالضبط الوقت الذي يُطلب فيه الكنترول. صار يختار النصف
 * (جارياً كان أو منتهياً أو مؤرشفاً) ويقرأ البنود من الحيّ أو من
 * «أرشيف الدرجات التفصيلية».
 * وكانت ألوانه تستعمل متغيّرات CSS غير معرّفة في نافذة الطباعة
 * (var(--acc-r)/‎var(--brand-deep-1)) فتخرج الترويسة بلا لون
 * و«غ» بلا تمييز — صارت ألواناً صريحة للطباعة.
 * ============================================================ */
const CS_BRAND={deep:'#0a2348',deep2:'#12457e',gold:'#c9a227',red:'#b3261e',green:'#1e7b45',ink:'#1a2942',line:'#6b7a90'};
function csHalves(){
  const m=new Map();
  (allCourses||[]).forEach(c=>{
    const h=String(c.half||'').trim(); if(!h||h==='غير محدد')return;
    const o=m.get(h)||{half:h,n:0,cur:0}; o.n++; if(isActive(c.status))o.cur++; m.set(h,o);
  });
  return [...m.values()].sort((a,b)=>(b.cur-a.cur)||String(a.half).localeCompare(String(b.half),'ar'));
}
/* بنود النصف: من الحيّ، وما لم يوجد يُقرأ من الأرشيف (بعد الأرشفة) */
let CS_ARC_DET=null;
async function csEnsureArchive(){
  if(CS_ARC_DET)return CS_ARC_DET;
  const rows=await fetchSheet('أرشيف الدرجات التفصيلية!A:G').catch(()=>[]);
  CS_ARC_DET=rows.length>1?rows.slice(1).map(r=>({key:String(r[0]||'').trim(),code:String(r[1]||'').trim(),
    cat:String(r[2]||'').trim(),grade:r[3],term:String(r[4]||'').trim()})):[];
  return CS_ARC_DET;
}
function csDetail(key,code,cat,term){
  const live=detailGrade(key,code,cat,term);
  if(live!==''&&live!=null)return live;
  const tk=termKeyOf(term||'');
  const hits=(CS_ARC_DET||[]).filter(x=>x.key===String(key).trim()&&normCode(x.code)===normCode(code)&&x.cat===String(cat).trim());
  if(!hits.length)return '';
  if(tk){ const ex=hits.find(x=>termKeyOf(x.term||'')===tk); if(ex)return ex.grade;
    const bare=hits.find(x=>!termKeyOf(x.term||'')); return bare?bare.grade:''; }
  return hits[0].grade;
}
/* 🏛️ ترويسة الصفحة الكاملة — بالشعار والتاريخ، تتكرّر فوق كل صفحة.
   ⚠️ كانت تُرسم مرة واحدة قبل كل الشعب، وكل شعبة تبدأ صفحةً جديدة،
   فتخرج الشعبة الأولى بالشعار وما بعدها بلا شعار ولا تاريخ إصدار. */
function csPageHead(hLbl){
  const logo=(document.querySelector('link[rel="icon"]')||{}).href||'';
  const today=new Date().toLocaleDateString('en-GB');
  return `<div class="cs-ph">
    ${imgSrc(logo)?`<img src="${imgSrc(logo)}" alt="شعار المعهد">`:''}
    <div class="cs-ph-t">
      <div class="cs-h1">معهد المعرفة والإبداع العالي للتدريب</div>
      <div class="cs-h2">شيت الكنترول · ${esc(hLbl||'')}</div>
    </div>
    <div class="cs-ph-m">تاريخ الإصدار: <b>${esc(today)}</b></div>
  </div>`;
}
window.csPageHead=csPageHead;
function controlShell(bodyHtml,subtitle){
  const logo=(document.querySelector('link[rel="icon"]')||{}).href||'';
  const today=new Date().toLocaleDateString('en-GB');
  const B=CS_BRAND;
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>شيت الكنترول</title>
  <style>
  @page{size:A4 landscape;margin:7mm}
  *{font-family:'Tajawal','Segoe UI',Arial,sans-serif;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{margin:0;color:${B.ink};background:#fff}
  .hdr{display:flex;align-items:center;gap:14px;border-bottom:3px solid ${B.gold};padding-bottom:10px;margin-bottom:6px}
  .hdr img{width:54px;height:54px;border-radius:50%}
  .hdr .t1{font-size:19px;font-weight:800;color:${B.deep};letter-spacing:.2px}
  .hdr .t2{font-size:11.5px;color:#5a6b85;margin-top:3px}
  .hdr .meta{margin-right:auto;text-align:left;font-size:11px;color:#5a6b85;line-height:1.7}
  .hdr .meta b{color:${B.deep}}
  .cs-title{font-weight:800;color:#fff;background:linear-gradient(135deg,${B.deep},${B.deep2});
    padding:8px 13px;border-radius:7px;margin:6px 0 8px;display:flex;justify-content:space-between;align-items:center;gap:10px}
  .cs-title .cs-k{font-size:11px;font-weight:600;opacity:.92}
  /* ترويسة المعهد تتكرّر فوق كل شعبة — كل صفحة مستقلة بذاتها */
  .cs-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;
    border-bottom:2px solid ${B.gold};padding-bottom:5px;margin-top:16px}
  .cs-h1{font-size:13px;font-weight:800;color:${B.deep}}
  .cs-h2{font-size:11px;color:#5a6b85;font-weight:600}
  /* ترويسة كل صفحة: شعار + اسم المعهد + تاريخ الإصدار */
  .cs-ph{display:flex;align-items:center;gap:12px;border-bottom:3px solid ${B.gold};
    padding-bottom:8px;margin-bottom:8px}
  .cs-ph img{width:44px;height:44px;border-radius:50%;flex-shrink:0}
  .cs-ph-t{min-width:0;flex:1}
  .cs-ph-m{margin-right:auto;text-align:left;font-size:10.5px;color:#5a6b85;white-space:nowrap}
  .cs-ph-m b{color:${B.deep}}
  .cs-part{font-size:10.5px;font-weight:700;background:${B.gold};color:${B.deep};
    border-radius:9px;padding:2px 9px;margin-inline-start:6px}
  /* كثافة الجدول بحسب عدد الأعمدة — بدل عرضٍ واحد يُقَصّ عند الكثرة */
  .cs-block.d2 table.cs{font-size:9px}
  .cs-block.d2 table.cs th,.cs-block.d2 table.cs td{padding:2px 2px}
  .cs-block.d2 table.cs td.nm,.cs-block.d2 table.cs th.nm{width:150px;max-width:150px;padding-inline:5px}
  .cs-block.d3 table.cs{font-size:8px}
  .cs-block.d3 table.cs th,.cs-block.d3 table.cs td{padding:1.5px 1px;line-height:1.25}
  .cs-block.d3 table.cs td.nm,.cs-block.d3 table.cs th.nm{width:128px;max-width:128px;padding-inline:4px}
  .cs-block.d3 table.cs th.cgrp{font-size:9px}
  .cs-block{margin-bottom:20px;border:1px solid #dbe2ec;border-radius:10px;padding:10px 12px 14px}
  @media print{.cs-block{border:none;padding:0}}
  .cs-note{font-size:10px;color:#7a5a12;background:#fdf6e3;border:1px solid #e8d9a8;
    border-radius:6px;padding:6px 9px;margin-top:8px}
  table.cs td.lo{color:${B.red}}
  @media print{
    .cs-block{break-after:page;page-break-after:always}
    .cs-block:last-of-type{break-after:auto;page-break-after:auto}
    .cs-block.hidden{display:none}
    table.cs thead{display:table-header-group}
    table.cs tr{break-inside:avoid;page-break-inside:avoid}
    .hdr{break-after:avoid;page-break-after:avoid}
  }
  .cs-block.hidden{display:none}
  .cs-sub{font-size:10px;color:#5a6b85;margin:0 2px 6px;display:none}
  @media print{.cs-sub{display:block}}
  .cs-bar{position:fixed;top:8px;left:58px;display:flex;gap:8px;align-items:center;background:${B.deep};
    padding:7px 12px;border-radius:9px;box-shadow:0 6px 20px rgba(0,0,0,.3);z-index:50}
  .cs-bar label{color:#dbe7f5;font-size:12px;font-weight:700}
  .cs-bar select{font-family:'Tajawal',sans-serif;font-size:12px;padding:5px 8px;border-radius:6px;border:1px solid #2b4a7a;background:#fff;color:${B.deep};font-weight:700}
  .cs-hint{color:${B.gold};font-size:11px;font-weight:700}
  table.cs{width:100%;border-collapse:collapse;font-size:10px}
  table.cs th,table.cs td{border:1px solid ${B.line};padding:3px 4px;text-align:center;line-height:1.35}
  table.cs th{background:${B.deep};color:#fff;font-weight:700}
  table.cs th.cgrp{background:${B.deep2};font-size:11px}
  /* عمود الاسم كان يبتلع كل العرض المتبقي فتضيق أعمدة الدرجات */
  table.cs td.nm,table.cs th.nm{text-align:right;white-space:nowrap;padding-inline:8px;width:172px;max-width:172px;overflow:hidden;text-overflow:ellipsis}
  table.cs .tot{font-weight:800;background:#eef3f9;color:${B.deep}}
  table.cs td.g{color:${B.red};font-weight:700}
  table.cs td.dep{background:#fdecea;color:${B.red};font-weight:800}
  table.cs td.na{background:repeating-linear-gradient(135deg,#eceff4 0 6px,#e3e8ef 6px 12px);color:#9aa7ba;font-weight:700}
  table.cs tbody tr:nth-child(even) td.na{background:repeating-linear-gradient(135deg,#e7ebf1 0 6px,#dde3ec 6px 12px)}
  table.cs .mxr th{background:${B.gold};color:${B.deep};font-weight:700}
  table.cs tbody tr:nth-child(even) td{background:#f6f8fb}
  table.cs tbody tr:nth-child(even) td.tot{background:#e7eef7}
  table.cs tbody tr:nth-child(even) td.dep{background:#fbe2df}
  .cs-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:10px;color:#5a6b85;margin:7px 2px 0}
  .cs-legend span{display:inline-flex;align-items:center;gap:5px}
  .cs-legend i{width:15px;height:12px;border:1px solid ${B.line};display:inline-block;font-style:normal;text-align:center;line-height:11px;font-size:9px;font-weight:700}
  .cs-legend i.lg-g{color:${B.red}}
  .cs-legend i.lg-d{background:#fdecea;color:${B.red}}
  .cs-legend i.lg-n{background:repeating-linear-gradient(135deg,#eceff4 0 6px,#e3e8ef 6px 12px);color:#9aa7ba}
  .cs-stats{display:flex;gap:16px;flex-wrap:wrap;font-size:10.5px;color:#41526d;margin:7px 2px 0;
    border-top:1px dashed #c5cfdd;padding-top:7px}
  .cs-stats b{color:${B.deep}}
  .cs-sign{display:flex;justify-content:space-between;margin-top:26px;font-size:11px;color:#41526d}
  .cs-sign div{text-align:center;min-width:170px}
  .cs-sign u{display:block;margin-top:30px;border-top:1px solid ${B.line};text-decoration:none;padding-top:4px}
  .noprint{position:fixed;top:8px;left:8px;background:${B.deep};color:#fff;border:none;padding:9px 18px;border-radius:9px;cursor:pointer;font-weight:700}
  .closebtn{position:fixed;top:8px;right:8px;background:#cf1f2f;color:#fff;border:none;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:20px;font-weight:700}
  /* الترويسة العلوية للشاشة فقط — صارت تتكرّر داخل كل صفحة عند الطباعة */
  @media print{.noprint,.closebtn,.cs-bar,.hdr{display:none}}
  /* 🛡️ شبكة أمان: لو تجاوز جدولٌ عرضَ الورقة رغم التقسيم، يُصغَّر
     بدل أن تُقَصّ أعمدته بصمت. */
  @media print{
    table.cs{table-layout:auto;max-width:100%}
    .cs-block{overflow:hidden}
  }
  </style></head><body>
  <button class="noprint" onclick="window.print()">🖨️ اطبع الآن</button>
  <button class="closebtn" onclick="window.close()">✕</button>
  <div class="cs-bar noprint">
    <label for="csPick">اطبع:</label>
    <select id="csPick" onchange="csFilter(this.value)"></select>
    <span class="cs-hint">💡 اختر «أفقي / Landscape» في إعدادات الطباعة</span>
  </div>
  <div class="hdr">${imgSrc(logo)?`<img src="${imgSrc(logo)}" alt="شعار المعهد">`:''}<div><div class="t1">معهد المعرفة والإبداع العالي للتدريب</div>
    <div class="t2">${esc(subtitle||'شيت الكنترول — كشف درجات مجمّع لكل شعبة')}</div></div>
    <div class="meta">تاريخ الإصدار: <b>${today}</b></div></div>
  ${bodyHtml}
  <script>
  (function(){
    var blocks=[].slice.call(document.querySelectorAll('.cs-block'));
    var sel=document.getElementById('csPick');
    if(!sel)return;
    var opts='<option value="all">الكل ('+blocks.length+') — كل جدول في صفحة</option>';
    blocks.forEach(function(b,i){
      var lbl=b.getAttribute('data-lbl')||(b.getAttribute('data-grp')?'الشعبة '+b.getAttribute('data-grp'):('جدول '+(i+1)));
      opts+='<option value="'+i+'">'+lbl+' فقط</option>';
    });
    sel.innerHTML=opts;
    window.csFilter=function(v){
      blocks.forEach(function(b,i){ b.classList.toggle('hidden', v!=='all' && String(i)!==String(v)); });
    };
  })();
  <\/script>
  </body></html>`;
}
/* اختيار النصف ثم الطباعة */
function openControlSheet(){
  const halves=csHalves();
  if(!halves.length){ printControlSheet(''); return; }
  document.getElementById('csModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='csModal';
  ov.innerHTML=`<div class="modal" style="max-width:560px">
    <div class="modal-title"><span>🎛️ شيت الكنترول</span>
      <button class="modal-close" onclick="document.getElementById('csModal').remove()">✕</button></div>
    <div class="dlg-hint">كشف درجات مجمّع — لكل شعبة صفحة مستقلة، وكل مادة ببنودها ومجموعها وخانات التوقيع.</div>
    <div class="dlg-field">
      <label for="csHalf">📅 النصف المجزأ</label>
      <select id="csHalf" aria-label="النصف المجزأ" title="النصف المجزأ" onchange="csFillGrps()">
        ${halves.map(h=>`<option value="${escAttr(h.half)}">${esc(fmtTerm(String(h.half).replace(/-/g,' ')))}${h.cur?' · جارٍ':' · منتهٍ'}</option>`).join('')}
      </select>
    </div>
    <div class="dlg-field">
      <label for="csGrp">🏫 الشعبة</label>
      <select id="csGrp" aria-label="الشعبة" title="الشعبة"></select>
    </div>
    <div class="dlg-sum" id="csSum">…</div>
    <div class="dlg-acts">
      <button class="btn btn-out" onclick="document.getElementById('csModal').remove()">إلغاء</button>
      <button class="btn btn-b" onclick="const v=document.getElementById('csHalf').value,gp=document.getElementById('csGrp').value;document.getElementById('csModal').remove();printControlSheet(v,gp)">🖨️ جهّز الشيت</button>
    </div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click',e=>{ if(e.target===ov)ov.remove(); });
  csFillGrps();
}
/* ملخّص ما سيُطبع — ليعرف قبل الضغط لا بعده */
function csSummary(){
  const el=document.getElementById('csSum'); if(!el)return;
  const H=(document.getElementById('csHalf')||{}).value||'';
  const G=(document.getElementById('csGrp')||{}).value||'';
  let recs=(allCourses||[]).filter(c=>!H||String(c.half||'').trim()===H);
  if(G)recs=recs.filter(c=>String(c.grp||'')===String(G));
  const grps=new Set(recs.map(c=>String(c.grp||'')).filter(Boolean));
  const sids=new Set(recs.map(c=>String(c.sid)));
  const crs=new Set(recs.map(c=>normCode(c.code)).filter(Boolean));
  const dep=recs.filter(c=>isDeprived(c.abs)).length;
  if(!recs.length){ el.className='dlg-sum warn'; el.textContent='⚠️ ما فيه سجلات بهذا الاختيار'; return; }
  el.className='dlg-sum';
  el.innerHTML=`<b>${grps.size}</b> شعبة · <b>${sids.size}</b> متدرب · <b>${crs.size}</b> مادة · <b>${recs.length}</b> سجل`
    +(dep?` · <span style="color:var(--acc-y)">${dep} غياب مرتفع — الدرجات محسوبة</span>`:'');
}
window.csSummary=csSummary;
/* شعب هذا النصف وحدها — لا كل شعب المعهد */
function csFillGrps(){
  const H=(document.getElementById('csHalf')||{}).value||'';
  const sel=document.getElementById('csGrp'); if(!sel)return;
  const gs=[...new Set((allCourses||[]).filter(c=>!H||String(c.half||'').trim()===H)
    .map(c=>String(c.grp||'')).filter(Boolean))]
    .sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  sel.innerHTML='<option value="">كل الشعب ('+gs.length+') — كل شعبة في صفحة</option>'
    +gs.map(g=>`<option value="${escAttr(g)}">الشعبة ${esc(g)} فقط</option>`).join('');
  sel.onchange=csSummary;
  csSummary();
}
window.csFillGrps=csFillGrps;
async function printControlSheet(half,onlyGrp){
  const H=String(half==null?'':half).trim();
  const inHalf=c=>!H||String(c.half||'').trim()===H;
  // سجلات النصف المطلوب (أي حالة) — فالشيت يصلح للجاري وللمنتهي
  let recs=(allCourses||[]).filter(inHalf);
  if(onlyGrp)recs=recs.filter(c=>String(c.grp||'')===String(onlyGrp));
  if(!recs.length){showToast('ما فيه سجلات في هذا النصف','w');return;}
  showToast('جاري تجهيز شيت الكنترول...','i');
  await csEnsureArchive().catch(()=>{});
  const grps=[...new Set(recs.map(c=>String(c.grp||'')).filter(Boolean))]
    .sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const hLbl=H?fmtTerm(String(H).replace(/-/g,' ')):'كل الفصول';
  let body='';
  grps.forEach(g=>{
    /* 🔒 عزل تام: كل شيء في هذه الكتلة يُبنى من سجلات هذه الشعبة في هذا
       النصف وحدها — لا من قائمة المتدربين الحالية ولا من شعبة أخرى.
       (متدرب نُقل لشعبة أخرى يبقى في شعبته وقت ذلك النصف.) */
    const gRecs=recs.filter(c=>String(c.grp||'')===String(g));
    const gIds=[...new Set(gRecs.map(c=>String(c.sid)))];
    const gs=gIds.map(id=>{
      const st=(students||[]).find(x=>String(x.id)===id);
      const r=gRecs.find(c=>String(c.sid)===id)||{};
      return {id,name:(st&&st.name)||r.sname||r.name||id};
    }).sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));
    if(!gs.length)return;
    const cmap=new Map();
    gRecs.forEach(c=>{ const k=normCode(c.code); if(!k)return;
      if(!cmap.has(k))cmap.set(k,{code:c.code,course:c.course,cats:rubricFor(c.code)}); });
    /* 🎯 مادة لها بنود لكن لم تُرصد أي درجة بند لأحد في هذه الشعبة وهذا
       النصف كانت تُرسم خمسة أعمدة كلها «غ» — جدار أحمر بلا معلومة،
       والمجموع بجانبه مرصود فعلاً. نطويها إلى عمود «الدرجة» واحد. */
    const courses=[...cmap.values()].map(co=>{
      const cats=co.cats||[];
      const anyItem=cats.length&&gs.some(st=>{
        const c=gRecs.find(x=>String(x.sid)===st.id&&normCode(x.code)===normCode(co.code));
        if(!c)return false;
        return cats.some(ct=>{const v=csDetail(c.key,co.code,ct.cat,c.half||c.term);return v!==''&&v!=null;});
      });
      return {...co, cats: anyItem?cats:[], folded: cats.length&&!anyItem};
    }).sort((a,b)=>String(a.course||a.code).localeCompare(String(b.course||b.code),'ar'));
    if(!courses.length)return;
    /* 📄 تقسيم الشعبة على صفحات حين تكثر الأعمدة.
       ⚠️ كانت كل مواد الشعبة في جدول واحد عرضه 100%: شعبةٌ بأربع مواد
       تتجاوز الثلاثين عموداً، فتخرج الأعمدة اليمنى خارج الورقة وتُقصّ
       عند الطباعة بلا أي تنبيه. الآن تُقسَّم على صفحات تسع كلٌّ منها
       مجموعةَ موادّ كاملةً — ولا تُقَصّ مادة في نصفين أبداً. */
    const nAllCourses=courses.length;
    const CS_MAX_COLS=24;                       // أعمدة بيانات تسعها A4 أفقي بخطٍّ مقروء
    const spanOf=co=>((co.cats||[]).length||1)+1;
    const chunks=[]; let cur=[], curN=0;
    courses.forEach(co=>{
      const n=spanOf(co);
      if(cur.length && curN+n>CS_MAX_COLS){ chunks.push(cur); cur=[]; curN=0; }
      cur.push(co); curN+=n;
    });
    if(cur.length)chunks.push(cur);
    /* 📊 إحصاء الشعبة يُحسب على موادها كلها ويُطبع كما هو في كل صفحة —
       لا على مواد الصفحة وحدها، وإلا صار لكل صفحة «متوسط شعبة» مختلف. */
    const allStats=chunks.reduce((acc,ch)=>{
      const st=csScan(ch);
      acc.dep+=st.dep; acc.miss+=st.miss; acc.pass+=st.pass; acc.fail+=st.fail;
      acc.sum+=st.sum; acc.cnt+=st.cnt; return acc;
    },{dep:0,miss:0,pass:0,fail:0,sum:0,cnt:0});
    chunks.forEach((chunk,ci)=>csEmit(chunk,ci,chunks.length,allStats));

    /* مسحٌ للعدّ فقط — بلا رسم */
    function csScan(courses){
      const o={dep:0,miss:0,pass:0,fail:0,sum:0,cnt:0};
      gs.forEach(st=>{
        courses.forEach(co=>{
          const c=gRecs.find(x=>String(x.sid)===st.id&&normCode(x.code)===normCode(co.code));
          if(!c)return;
          if(isDeprived(c.abs))o.dep++; // تنبيه فقط؛ تُستكمل الدرجة طبيعياً
          const cats=co.cats||[];
          let total='';
          if(cats.length){
            let sum=0,any=false;
            cats.forEach(ct=>{ const v=csDetail(c.key,co.code,ct.cat,c.half||c.term);
              if(v!==''&&v!=null){ sum+=parseFloat(v)||0; any=true; } });
            total=any?(Math.round(sum*10)/10):((parseFloat(c.pct)||0)?Math.round(c.pct):'');
          }else total=(parseFloat(c.pct)||0)?Math.round(c.pct):'';
          if(total===''){ o.miss++; return; }
          const n=parseFloat(total)||0; o.sum+=n; o.cnt++; (n>=60?o.pass++:o.fail++);
        });
      });
      return o;
    }

    function csEmit(courses,ci,nChunks,ST){
    let h1=`<th rowspan="2" style="width:26px">م</th><th rowspan="2" class="nm">اسم المتدرب</th><th rowspan="2" style="width:92px">الرقم التدريبي</th>`;
    let h2='', h3='';
    courses.forEach(co=>{
      const cats=co.cats||[], span=(cats.length||1)+1;
      const enr=gs.filter(st=>gRecs.some(x=>String(x.sid)===st.id&&normCode(x.code)===normCode(co.code))).length;
      const part=(enr<gs.length)?` <span style="font-weight:400;font-size:9px;opacity:.9">(${enr} من ${gs.length})</span>`:'';
      h1+=`<th colspan="${span}" class="cgrp">${esc(co.course||co.code)}${part}</th>`;
      if(cats.length){
        cats.forEach(ct=>{h2+=`<th>${esc(ct.cat)}</th>`;});
        h2+=`<th class="tot">مجموع</th>`;
        cats.forEach(ct=>{h3+=`<th>${ct.max}</th>`;});
        h3+=`<th>${cats.reduce((a,c)=>a+(parseFloat(c.max)||0),0)||100}</th>`;
      }else{ h2+=`<th>الدرجة</th><th class="tot">مجموع</th>`; h3+=`<th>100</th><th>100</th>`; }
    });
    let nDep=0,nMissing=0,nPass=0,nFail=0,sumAll=0,cntAll=0;
    const rows=gs.map((s,i)=>{
      let tds=`<td>${i+1}</td><td class="nm" title="${escAttr(s.name)}">${esc(s.name)}</td><td>${esc(s.id)}</td>`;
      courses.forEach(co=>{
        const c=gRecs.find(x=>String(x.sid)===s.id&&normCode(x.code)===normCode(co.code));
        const cats=co.cats||[];
        if(!c){ tds+=Array((cats.length||1)+1).fill('<td class="na">·</td>').join(''); return; }
        let total='';
        if(cats.length){
          let sum=0,any=false,cells='';
          cats.forEach(ct=>{
            const v=csDetail(c.key,co.code,ct.cat,c.half||c.term);
            if(v!==''&&v!=null){sum+=parseFloat(v)||0;any=true;cells+=`<td>${v}</td>`;}
            else cells+=`<td class="g">غ</td>`;
          });
          total=any?(Math.round(sum*10)/10):((parseFloat(c.pct)||0)?Math.round(c.pct):'');
          tds+=cells;
        }else{
          total=(parseFloat(c.pct)||0)?Math.round(c.pct):'';
          tds+=`<td${total===''?' class="g"':''}>${total!==''?total:'غ'}</td>`;
        }
        if(total===''){ nMissing++; tds+=`<td class="tot">—</td>`; }
        else{ const n=parseFloat(total)||0; sumAll+=n; cntAll++; (n>=60?nPass++:nFail++);
          tds+=`<td class="tot${n<60?' lo':''}">${total}</td>`; }
      });
      return `<tr>${tds}</tr>`;
    }).join('');
    const avgG=cntAll?Math.round(sumAll/cntAll):0;
    const folded=courses.filter(c=>c.folded).map(c=>c.course||c.code);
    const nCols=courses.reduce((a,co)=>a+spanOf(co),0);
    /* كثافة الخط بحسب عدد الأعمدة — الضيق يبقى مقروءاً والواسع يتّسع */
    const dens=nCols<=12?'d1':nCols<=18?'d2':'d3';
    const part=nChunks>1?` <span class="cs-part">الجزء ${ci+1} من ${nChunks}</span>`:'';
    body+=`<div class="cs-block ${dens}" data-grp="${esc(String(g))}">
      ${csPageHead(hLbl)}
      <div class="cs-title"><span>🎛️ الشعبة ${esc(String(g))}${part}</span>
        <span class="cs-k">${gs.length} متدرب · ${courses.length} مادة${nChunks>1?' في هذه الصفحة':''}</span></div>
      <table class="cs"><thead>
        <tr>${h1}</tr>
        <tr>${h2}</tr>
        <tr class="mxr"><th colspan="3" style="text-align:center">الدرجة العظمى ←</th>${h3}</tr>
      </thead><tbody>${rows}</tbody></table>
      <div class="cs-stats">
        <span>متوسط الشعبة: <b>${ST.cnt?Math.round(ST.sum/ST.cnt):0}%</b></span>
        <span>نتائج ناجحة: <b>${ST.pass}</b></span>
        <span>نتائج راسبة: <b>${ST.fail}</b></span>
        <span>غياب مرتفع (${ACAD_CFG.absDeprive}%+): <b>${ST.dep}</b> — بلا أثر على الدرجة</span>
        <span>لم تُرصد: <b>${ST.miss}</b></span>
        <span style="color:#7a8aa0">من ${gs.length} متدرب × ${nAllCourses} مادة${nChunks>1?' (إحصاء الشعبة كاملةً)':''}</span>
      </div>
      <div class="cs-legend">
        <span><i class="lg-g">غ</i> مسجّل ولم تُرصد درجته</span>
        <span>⚠️ الغياب للتنبيه فقط · لا تصفير للدرجات</span>
        <span><i class="lg-n">·</i> غير مسجّل في المادة</span>
      </div>
      ${folded.length?`<div class="cs-note">ℹ️ عُرضت بعمود «الدرجة» فقط لأنها لا تحمل درجات بنود في هذا النصف: ${esc(folded.join('، '))}</div>`:''}
      <div class="cs-sign"><div>مدرّب المادة<u></u></div><div>مشرف التخصص<u></u></div><div>مدير الأكاديمية<u></u></div></div>
      </div>`;
    }
  });
  if(!body){showToast('لا توجد شعب أو درجات لعرضها','w');return;}
  openReport(controlShell(body, 'شيت الكنترول — '+hLbl));
}
window.openControlSheet=openControlSheet;
window.printControlSheet=printControlSheet;

// ===== سجل الغياب اليومي لكل مادة (مع نافذة تحديد النصف المجزأ والشعبة والمادة) =====
function _dailyAbsParsedRows(){
  const rows=(typeof absenceRows!=='undefined'&&Array.isArray(absenceRows))?absenceRows:[];
  const dig=s=>String(s||'').replace(/[^0-9]/g,'');
  const gk=g=>String(g||'').replace(/\.0$/,'').trim();
  const fmt=v=>{const s=String(v||'').trim();const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(m)return s.slice(0,10);const d=new Date(s);return isNaN(d)?s:(String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear());};
  const out=[];
  for(let i=1;i<rows.length;i++){
    const r=rows[i]; const sid=dig(r[0]); if(!sid)continue;
    const cname=String(r[2]||'—').trim(), grp=gk(r[4]), date=fmt(r[5]), status=String(r[6]||'').trim()||'غائب', term=String(r[7]||'').trim();
    out.push({sid,name:r[1]||'',course:cname,ck:cnk_(cname),grp,date,status,term,tk:termKeyOf(term)});
  }
  return out;
}
function printDailyAbsenceByCourse(directHalf,directGrp,directCourse){
  const list=_dailyAbsParsedRows();
  if(!list.length){showToast('لا يوجد سجل غياب يومي بعد','w');return;}
  if(directHalf!==undefined){
    execPrintDailyAbsence(directHalf,directGrp||'',directCourse||'');
    return;
  }
  const curTk=termKeyOf(currentHalf());
  const termMap=new Map();
  list.forEach(x=>{if(x.tk&&!termMap.has(x.tk))termMap.set(x.tk,x.term);});
  (allCourses||[]).forEach(c=>{const tk=termKeyOf(c.half||'');if(tk&&!termMap.has(tk))termMap.set(tk,String(c.half||'').trim());});
  const halves=[...termMap.entries()].sort((a,b)=>termSortKey(b[1]).localeCompare(termSortKey(a[1])));
  const defTk=termMap.has(curTk)?curTk:(halves[0]?halves[0][0]:'');
  document.getElementById('daModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='daModal';
  ov.innerHTML=`<div class="modal" style="max-width:560px">
    <div class="modal-title"><span>🗓️ سجل الغياب اليومي لكل مادة</span>
      <button class="modal-close" onclick="document.getElementById('daModal').remove()">✕</button></div>
    <div class="dlg-hint">حدد النصف المجزأ والشعبة والمادة التي تريد طباعة سجل غيابها اليومي بدل طباعة كل المواد دفعة واحدة.</div>
    <div class="dlg-field">
      <label for="daHalf">📅 النصف المجزأ</label>
      <select id="daHalf" onchange="daFillFilters()">
        ${halves.map(([tk,raw])=>`<option value="${escAttr(tk)}" ${tk===defTk?'selected':''}>${esc(fmtTerm(String(raw).replace(/-/g,' ')))}${tk===curTk?' · النصف الجاري':''}</option>`).join('')}
        <option value="__ALL__">📚 كل الأنصاف</option>
      </select>
    </div>
    <div class="dlg-field">
      <label for="daGrp">🏫 الشعبة</label>
      <select id="daGrp" onchange="daFillCourses()"></select>
    </div>
    <div class="dlg-field">
      <label for="daCourse">📘 المادة</label>
      <select id="daCourse" onchange="daSummary()"></select>
    </div>
    <div class="dlg-sum" id="daSum">…</div>
    <div class="dlg-acts">
      <button class="btn btn-out" onclick="document.getElementById('daModal').remove()">إلغاء</button>
      <button class="btn btn-b" onclick="const h=document.getElementById('daHalf').value,g=document.getElementById('daGrp').value,c=document.getElementById('daCourse').value;document.getElementById('daModal').remove();execPrintDailyAbsence(h,g,c)">🖨️ عرض وطباعة السجل</button>
    </div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove();});
  daFillFilters();
}
function daFillFilters(){
  const list=_dailyAbsParsedRows();
  const h=(document.getElementById('daHalf')||{}).value||'';
  const rows=list.filter(x=>!h||h==='__ALL__'||x.tk===h);
  const grps=[...new Set(rows.map(x=>x.grp).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const gSel=document.getElementById('daGrp');
  if(gSel){
    gSel.innerHTML=`<option value="">كل الشعب (${grps.length})</option>`+grps.map(g=>`<option value="${escAttr(g)}">الشعبة ${esc(g)}</option>`).join('');
  }
  daFillCourses();
}
function daFillCourses(){
  const list=_dailyAbsParsedRows();
  const h=(document.getElementById('daHalf')||{}).value||'';
  const g=(document.getElementById('daGrp')||{}).value||'';
  const rows=list.filter(x=>(!h||h==='__ALL__'||x.tk===h)&&(!g||x.grp===g));
  const cmap=new Map();
  rows.forEach(x=>{if(!cmap.has(x.ck))cmap.set(x.ck,x.course);});
  const cList=[...cmap.entries()].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),'ar'));
  const cSel=document.getElementById('daCourse');
  if(cSel){
    cSel.innerHTML=`<option value="">كل المواد (${cList.length})</option>`+cList.map(([ck,cn])=>`<option value="${escAttr(ck)}">${esc(cn)}</option>`).join('');
  }
  daSummary();
}
function daSummary(){
  const el=document.getElementById('daSum'); if(!el)return;
  const list=_dailyAbsParsedRows();
  const h=(document.getElementById('daHalf')||{}).value||'';
  const g=(document.getElementById('daGrp')||{}).value||'';
  const c=(document.getElementById('daCourse')||{}).value||'';
  const rows=list.filter(x=>(!h||h==='__ALL__'||x.tk===h)&&(!g||x.grp===g)&&(!c||x.ck===c));
  if(!rows.length){el.className='dlg-sum warn';el.textContent='⚠️ لا توجد سجلات غياب مطابقة لهذا الاختيار';return;}
  const blocks=new Set(rows.map(x=>x.ck+'|'+x.grp));
  const dates=new Set(rows.map(x=>x.date));
  const studs=new Set(rows.map(x=>x.sid));
  el.className='dlg-sum';
  el.innerHTML=`سيتم تجهيز <b>${blocks.size}</b> كشف مادة/شعبة · <b>${studs.size}</b> متدرب · <b>${dates.size}</b> يوم مسجّل`;
}
function execPrintDailyAbsence(halfTk,onlyGrp,onlyCk){
  const list=_dailyAbsParsedRows().filter(x=>(!halfTk||halfTk==='__ALL__'||x.tk===halfTk)&&(!onlyGrp||x.grp===onlyGrp)&&(!onlyCk||x.ck===onlyCk));
  if(!list.length){showToast('لا توجد سجلات مطابقة للاختيار','w');return;}
  const dnum=d=>{const m=String(d).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);return m?((m[3].length===2?'20'+m[3]:m[3])+m[2].padStart(2,'0')+m[1].padStart(2,'0')):'0';};
  const blocks=new Map(); // key = ck|grp -> {course, grp, term, dates:Set, studs:Map}
  list.forEach(r=>{
    const k=r.ck+'|'+r.grp;
    if(!blocks.has(k))blocks.set(k,{course:r.course,grp:r.grp,term:r.term,dates:new Set(),studs:new Map()});
    const B=blocks.get(k); B.dates.add(r.date);
    if(!B.studs.has(r.sid))B.studs.set(r.sid,{sid:r.sid,name:r.name,byDate:{}});
    B.studs.get(r.sid).byDate[r.date]=r.status;
  });
  let body='';
  [...blocks.values()].sort((a,b)=>String(a.course).localeCompare(String(b.course),'ar')||String(a.grp).localeCompare(String(b.grp),'ar',{numeric:true})).forEach(C=>{
    const dates=[...C.dates].sort((a,b)=>dnum(a).localeCompare(dnum(b)));
    const studs=[...C.studs.values()].sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));
    const head=`<th style="width:26px">م</th><th class="nm">الاسم</th><th style="width:80px">الرقم</th>${dates.map(d=>`<th class="dt">${esc(d)}</th>`).join('')}<th>غياب</th><th>تأخير</th><th>عذر</th>`;
    const trs=studs.map((s,i)=>{
      let absN=0,lateN=0,excN=0;
      const cells=dates.map(d=>{const st=s.byDate[d];
        if(st==='غائب'){absN++;return '<td class="g">غ</td>';}
        if(st==='متأخر'){lateN++;return '<td class="l">ت</td>';}
        if(st==='معذور'){excN++;return '<td style="color:#2563eb;font-weight:700">ع</td>';}
        if(st==='حاضر')return '<td class="p">✓</td>';
        return '<td></td>';}).join('');
      return `<tr><td>${i+1}</td><td class="nm">${esc(s.name)}</td><td>${esc(s.sid)}</td>${cells}<td class="g">${absN||''}</td><td class="l">${lateN||''}</td><td style="color:#2563eb;font-weight:700">${excN||''}</td></tr>`;
    }).join('');
    const grpTxt=C.grp?` — شعبة ${C.grp}`:'';
    const trmTxt=C.term?` · ${fmtTerm(String(C.term).replace(/-/g,' '))}`:'';
    const lbl=`${C.course}${grpTxt}`;
    body+=`<div class="cs-block" data-lbl="${escAttr(lbl)}"><div class="cs-title"><span>📉 ${esc(C.course)}${esc(grpTxt)} <small style="font-weight:500;opacity:.9">${esc(trmTxt)}</small></span><span style="font-size:11px;opacity:.9">(${dates.length} يوم · ${studs.length} متدرب)</span></div>
      <table class="cs"><thead><tr>${head}</tr></thead><tbody>${trs}</tbody></table>
      <div style="font-size:10px;color:#5a6b85;margin-top:4px">غ = غائب · ت = متأخر · ع = معذور · ✓ = حاضر</div></div>`;
  });
  openReport(controlShell(body,'سجل الغياب اليومي المجمّع حسب النصف المجزأ والمادة والشعبة'));
}
window.printDailyAbsenceByCourse=printDailyAbsenceByCourse;window.daFillFilters=daFillFilters;window.daFillCourses=daFillCourses;window.daSummary=daSummary;window.execPrintDailyAbsence=execPrintDailyAbsence;

// ===== 2) تقرير الدرجات المفصّل (لكل شعبة/مادة) =====
function printGradesReport(){
  const grps=[...new Set(students.map(s=>s.grp))].filter(Boolean).sort();
  let body=`<div class="kpis">
    <div class="kpi"><div class="n">${students.length}</div><div class="l">متدرب</div></div>
    <div class="kpi"><div class="n">${allCourses.filter(isPass).length}</div><div class="l">ناجح</div></div>
    <div class="kpi"><div class="n" style="color:var(--acc-r)">${allCourses.filter(c=>c.pct<60&&c.pct>0).length}</div><div class="l">راسب</div></div>
    <div class="kpi"><div class="n">${[...new Set(allCourses.map(c=>c.course))].filter(Boolean).length}</div><div class="l">مادة</div></div>
  </div>`;
  grps.forEach(g=>{
    const gs=students.filter(s=>s.grp===g);
    const sids=gs.map(s=>s.id);
    const courses=[...new Set(allCourses.filter(c=>sids.includes(c.sid)&&isActive(c.status)).map(c=>c.course))].filter(Boolean);
    if(!courses.length)return;
    body+=`<div class="sec-title">📋 الشعبة ${g}</div>`;
    courses.forEach(course=>{
      const cc=allCourses.filter(c=>sids.includes(c.sid)&&c.course===course&&isActive(c.status));
      const uniq=uniqStudents(cc.map(c=>{const st=students.find(s=>s.id===c.sid);return{...c,sid:c.sid,name:st?st.name:c.sname,grp:g};}));
      const rows=uniq.map(c=>{
        const st=students.find(s=>s.id===c.sid);
        const grade=Math.round(c.pct);
        const cls=grade>=60?'ok':(grade>0?'danger':'');
        return `<tr><td>${c.sid}</td><td style="text-align:right">${esc(st?st.name:c.sname||'')}</td><td class="${cls}">${grade}%</td><td>${esc(c.letter||'—')}</td><td>${grade>=60?'ناجح':(grade>0?'راسب':'—')}</td></tr>`;
      }).join('');
      const avg=avgPct(uniq);
      body+=`<div class="grp-block" style="margin-bottom:14px"><div style="font-weight:700;color:#0a2348;padding:6px 0">📚 ${esc(course)} <span style="font-size:11px;color:#5a6b85">(متوسط: ${avg}%)</span></div>
      <table><thead><tr><th>الرقم</th><th>الاسم</th><th>الدرجة</th><th>التقدير</th><th>الحالة</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    });
  });
  openReport(reportShell('تقرير الدرجات المفصّل','كشف الدرجات المفصّل لكل شعبة ومادة',body));
}

// ===== 3) تقرير طالب فردي (كشف كامل) =====
function printStudentReport(sid){
  const st=students.find(s=>s.id===sid);
  if(!st){showToast('الطالب غير موجود','w');return;}
  const sc=allCourses.filter(c=>c.sid===sid);
  const current=sc.filter(c=>isActive(c.status));
  const avg=avgPct(sc);
  const gpa=gpaFrom(sc);
  const maxAbs=current.length?Math.max(...current.map(c=>c.abs)):0;
  let body=`<div class="kpis">
    <div class="kpi"><div class="n">${gpaDisplay(sc)}</div><div class="l">المعدل التراكمي /5</div></div>
    <div class="kpi"><div class="n">${avgPctDisplay(sc)}</div><div class="l">متوسط الدرجات</div></div>
    <div class="kpi"><div class="n">${sc.length}</div><div class="l">إجمالي المواد</div></div>
    <div class="kpi"><div class="n">${absBadge(maxAbs)}</div><div class="l">أعلى غياب</div></div>
  </div>
  <div class="sec-title">بيانات المتدرب</div>
  <table><tbody>
    <tr><th style="width:30%">الاسم</th><td style="text-align:right">${esc(st.name)}</td></tr>
    <tr><th>الرقم الأكاديمي</th><td>${st.id}</td></tr>
    <tr><th>الشعبة</th><td>${esc(st.grp)}</td></tr>
    <tr><th>التخصص</th><td style="text-align:right">${esc(st.spec||'—')}</td></tr>
    <tr><th>الجوال</th><td>${esc(st.ph||'—'.toString())}</td></tr>
    <tr><th>البريد</th><td>${st.email||'—'}</td></tr>
  </tbody></table>`;
  if(current.length){
    const rows=current.map(c=>
      `<tr><td style="text-align:right">${esc(c.course)}</td><td>${esc(c.code||'—')}</td><td class="${c.pct>=60?'ok':c.pct>0?'danger':''}">${Math.round(c.pct)}%</td><td>${esc(c.letter||'—')}</td><td>${absBadge(c.abs)}</td></tr>`).join('');
    body+=`<div class="sec-title">المواد الحالية (${current.length})</div>
    <table><thead><tr><th>المادة</th><th>الرمز</th><th>الدرجة</th><th>التقدير</th><th>الغياب</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  const prev=sc.filter(c=>!isActive(c.status));
  if(prev.length){
    const rows=prev.map(c=>
      `<tr><td style="text-align:right">${esc(c.course)}</td><td>${esc(c.code||'—')}</td><td class="${c.pct>=60?'ok':c.pct>0?'danger':''}">${Math.round(c.pct)}%</td><td>${esc(c.letter||'—')}</td><td>${c.pct>=60?'ناجح':'راسب'}</td></tr>`).join('');
    body+=`<div class="sec-title">المواد السابقة (${prev.length})</div>
    <table><thead><tr><th>المادة</th><th>الرمز</th><th>الدرجة</th><th>التقدير</th><th>الحالة</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  openReport(reportShell('كشف درجات المتدرب','كشف المتدرب الكامل — '+st.name,body));
}

// ===== 4) تقرير الأعذار والطلبات =====
function printRequestsReport(){
  const reqs=(requests||[]).slice(),done=reqs.filter(r=>reqFinal(r)==='مكتمل'),open=reqs.filter(r=>['جديد','قيد المعالجة'].includes(reqFinal(r))),closed=reqs.filter(r=>['مغلق','ملغي'].includes(reqFinal(r)));
  const statusOf=r=>{const f=reqFinal(r),cls=f==='مكتمل'?'b-g':f==='ملغي'?'b-r':'b-y';return `<span class="badge ${cls}">${esc(f)}</span>`;};
  const rows=reqs.sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(r=>`<tr><td>${esc(fmtDateAr(r.date))||'—'}</td><td style="text-align:right">${esc(r.sname||'')}</td><td>${esc(r.grp||r.location||'')}</td><td>${esc((REQ_CATS[reqCat(r)]||{}).label||r.type)}</td><td>${esc(r.priority||'عادية')}</td><td>${esc(r.assignedTo||'—')}</td><td>${statusOf(r)}</td></tr>`).join('');
  const body=`<div class="kpis"><div class="kpi"><div class="n">${reqs.length}</div><div class="l">إجمالي الطلبات</div></div><div class="kpi"><div class="n" style="color:var(--acc-g)">${done.length}</div><div class="l">مكتملة</div></div><div class="kpi"><div class="n" style="color:var(--acc-y)">${open.length}</div><div class="l">قيد المتابعة</div></div><div class="kpi"><div class="n">${closed.length}</div><div class="l">مغلقة أو ملغاة</div></div></div><div class="sec-title">سجل الطلبات وبلاغات الصيانة</div><table><thead><tr><th>التاريخ</th><th>مقدم الطلب</th><th>الشعبة / الموقع</th><th>النوع</th><th>الأولوية</th><th>المسند إليه</th><th>الحالة</th></tr></thead><tbody>${rows||'<tr><td colspan="7" style="text-align:center">لا توجد طلبات</td></tr>'}</tbody></table>`;
  openReport(reportShell('تقرير الطلبات والمتابعة','تقرير الطلبات وبلاغات الصيانة',body));
}
function showStudentDetail(sid){
  const onlyD=x=>String(x||'').replace(/[^0-9]/g,'');
  const sidD=onlyD(sid);
  let st=(students||[]).find(s=>s.id&&onlyD(s.id)===sidD);
  if(!st){
    const trRow=(students||[]).find(s=>onlyD(s.sid)===sidD)||(allCourses||[]).find(c=>onlyD(c.sid)===sidD)||(requests||[]).find(r=>onlyD(r.sid)===sidD);
    if(!trRow){showToast('بيانات المتدرب غير متوفرة في هذا العرض','w');return;}
    st={id:sidD||sid,name:trRow.name||trRow.sname||'متدرب',grp:trRow.grp||'—',spec:trRow.spec||trRow.reqSpec||'—',ph:trRow.ph||'—',email:trRow.email||'—',cert:trRow.cert||'',photo:trRow.photo||''};
  }
  const stCourses=(allCourses&&allCourses.length)?allCourses.filter(c=>onlyD(c.sid)===sidD):((students||[]).filter(c=>c.course&&onlyD(c.sid)===sidD));
  const avg=avgPct(stCourses);
  
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.id='studentModal';
  overlay.innerHTML=`
    <div class="modal" style="max-width:560px;max-height:85vh;overflow-y:auto">
      <div class="modal-title">
        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1">
          ${avatarHTML(st,44)}
          <div style="min-width:0">
            <div style="font-size:15.5px;font-weight:700;line-height:1.45">${esc(st.name)}</div>
            <div style="font-size:12px;color:var(--muted);font-weight:400;line-height:1.5">الشعبة ${esc(st.grp)} · ${esc(st.spec)}</div>
          </div>
        </div>
        <button class="modal-close" onclick="document.getElementById('studentModal').remove()">✕</button>
      </div>
      
      <div class="igrid" style="margin-bottom:16px">
        <div class="iitem"><div class="ilbl">الرقم الأكاديمي</div><div class="ival">${st.id}</div></div>
        <div class="iitem"><div class="ilbl">الجوال</div><div class="ival">${esc(st.ph||'—'.toString())}</div></div>
        <div class="iitem"><div class="ilbl">المعدّل التراكمي</div><div class="ival" style="color:${gpaColor(gpaFrom(stCourses))};font-weight:700">${gpaDisplay(stCourses)} <span style="font-size:11px;color:var(--muted);font-weight:400">/ 5</span></div></div>
        <!-- «٠٪» توحي أنه حصل صفراً؛ الصحيح «—» حين لا توجد درجة محتسبة -->
        <div class="iitem"><div class="ilbl">متوسط الدرجات</div><div class="ival" style="color:${!scoredCount(stCourses)?'var(--muted)':avg>=70?'var(--green)':avg>=60?'var(--gold)':'var(--red)'}">${avgPctDisplay(stCourses)}</div></div>
      </div>
      ${achBadgesHTML(stCourses,st,true)}

      <div class="ccard ${st.cert&&st.cert.startsWith('http')?'cc-g':'cc-y'}" style="margin-bottom:16px;padding:18px">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:${st.cert&&st.cert.startsWith('http')?'14px':'0'}">
          <span style="font-size:22px">🏅</span>
          <div style="flex:1">
            <div style="font-size:14px;font-weight:700">الشهادة الإلكترونية</div>
            <div style="font-size:11px;color:var(--muted)">${st.cert&&st.cert.startsWith('http')?'الشهادة متوفرة وجاهزة':'لم يتم رفع الشهادة بعد'}</div>
          </div>
        </div>
        ${st.cert&&st.cert.startsWith('http')?`
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <a href="${escUrl(st.cert)}" target="_blank" class="btn btn-g btn-sm" style="text-decoration:none;flex:1;text-align:center">🔗 فتح الشهادة</a>
          <button class="btn btn-b btn-sm" onclick="copyText_('${jsq(st.cert)}','تم نسخ الرابط')" style="flex:1">📋 نسخ الرابط</button>
        </div>
        <div title="${escAttr(st.cert)}" style="padding:9px 12px;background:var(--card2-soft);border-radius:8px;font-size:11.5px;color:var(--muted);direction:ltr;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(st.cert)}</div>
        `:''}
      </div>
      
      <div class="stitle">المقررات (${stCourses.length})</div>
      ${stCourses.length?stCourses.map(c=>{
        const p=Math.round(c.pct);
        // الغياب للتنبيه فقط: الدرجة الظاهرة هي نفسها المحسوبة في المتوسط والمعدل.
        return `<div class="ccard cc-b" style="margin-bottom:8px;padding:14px 16px">
          <div class="cc-top" style="margin-bottom:8px">
            <div><div class="cc-name" style="font-size:13px">${esc(c.course)}</div><div class="cc-meta">${esc(c.trainer||'—')}</div></div>
            <span class="pill ${pillClass(p)}">${p}%</span>
          </div>
          <div class="prog"><div class="pfill ${fillClass(p)}" style="width:${p}%"></div></div>
          <div style="display:flex;gap:12px;margin-top:6px;font-size:11px;color:var(--muted);flex-wrap:wrap">
            <span>الدرجة المحتسبة: ${p}%</span>
            <span>غياب: ${Math.round((parseFloat(c.abs)||0)*10)/10}% — للتنبيه فقط</span>
          </div>
        </div>`;
      }).join(''):'<div class="empty">لا توجد مقررات</div>'}
      <button class="btn btn-b" style="width:100%;margin-top:16px" onclick="printStudentReport('${jsq(sid)}')">🖨️ اطبع كشف الطالب الكامل</button>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click',e=>{ if(e.target===overlay) overlay.remove(); });
}

// ===== COURSE DETAIL MODAL =====
function showCourseDetail(courseName,mode){
  mode=mode||'current'; // افتراضياً: الطلاب الحاليون
  const allRecs=allCourses.filter(c=>c.course===courseName);
  const currentRecs=allRecs.filter(c=>isActive(c.status)); // المسجّلون في الترم الحالي
  const pastRecs=allRecs.filter(c=>!isActive(c.status));
  // نعرض الحاليين افتراضياً؛ ولو ما فيه حاليين نرجع للكل حتى لا تكون النافذة فارغة
  const cs=(mode==='current'&&currentRecs.length)?currentRecs:(mode==='all'?allRecs:(currentRecs.length?currentRecs:allRecs));
  const avg=avgPct(cs);
  const trainer=cs[0]?.trainer||'—';
  const cn=courseName;   // التهريب يتم عند الاستخدام بـjsq
  const hasBoth=currentRecs.length&&pastRecs.length;
  const showingCurrent=(cs===currentRecs);

  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.id='courseModal';
  overlay.innerHTML=`
    <div class="modal" style="max-width:660px;max-height:88vh;overflow-y:auto">
      <div class="modal-title">
        <div>
          <div style="font-size:16px;font-weight:700">📚 ${courseName}</div>
          <div style="font-size:12px;color:var(--muted);font-weight:400">المدرب: ${trainer} · ${cs.length} متدرب · متوسط ${avg}% ${showingCurrent?'· <span style="color:var(--acc-g)">الحاليون</span>':(pastRecs.length&&!currentRecs.length?'· <span style="color:var(--muted)">أرشيف</span>':'')}</div>
        </div>
        <button class="modal-close" onclick="document.getElementById('courseModal').remove()">✕</button>
      </div>
      
      <div class="metrics" style="margin-bottom:16px">
        <div class="mcard mc-b"><div class="micon">👥</div><div class="mnum cb">${cs.length}</div><div class="mlbl">متدرب</div></div>
        <div class="mcard mc-g"><div class="micon">✅</div><div class="mnum cg">${cs.filter(isPass).length}</div><div class="mlbl">ناجح</div></div>
        <div class="mcard mc-r"><div class="micon">❌</div><div class="mnum cr">${cs.filter(c=>isFailed(c)).length}</div><div class="mlbl">راسب بالدرجة</div></div>
      </div>
      ${hasBoth?`<div style="display:flex;gap:8px;margin-bottom:14px">
        <button onclick="document.getElementById('courseModal').remove();showCourseDetail('${jsq(cn)}','current')" style="flex:1;padding:9px;border:1px solid ${showingCurrent?'var(--acc-g)':'var(--border)'};border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;background:${showingCurrent?'rgba(46,204,113,.15)':'transparent'};color:${showingCurrent?'var(--acc-g)':'var(--muted)'}">🟢 الحاليون (${currentRecs.length})</button>
        <button onclick="document.getElementById('courseModal').remove();showCourseDetail('${jsq(cn)}','all')" style="flex:1;padding:9px;border:1px solid ${!showingCurrent?'#6ab8f7':'var(--border)'};border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;background:${!showingCurrent?'rgba(106,184,247,.15)':'transparent'};color:${!showingCurrent?'var(--acc-b)':'var(--muted)'}">📋 الكل (${allRecs.length})</button>
      </div>`:''}
      <div class="gtable">
        ${(()=>{
          // تجميع الطلاب حسب الشعبة
          const grps=[...new Set(cs.map(c=>c.grp))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
          const rowFor=c=>{
            const st=students.find(s=>s.id===c.sid);
            const dispName=st?st.name:(c.sname||c.sid);
            const p=Math.round(c.pct);
            const status=isFailed(c)?'<span style="color:var(--acc-r)">راسب بالدرجة</span>':p>=60?'<span style="color:var(--acc-g)">ناجح</span>':'<span style="color:var(--muted)">—</span>';
            return `<tr onclick="document.getElementById('courseModal').remove();setTimeout(()=>showStudentDetail('${jsq(c.sid)}'),100)" style="cursor:pointer">
              <td>${dispName.split(' ').slice(0,3).join(' ')}</td>
              <td><span class="pill ${p>=60?'pg':'pr'}">${p}%</span></td>
              <td style="color:${isDeprived(c.abs)?'var(--red)':'var(--muted)'}">${Math.round(c.abs)}%</td>
              <td>${status}</td>
            </tr>`;
          };
          return grps.map(g=>{
            const gc=cs.filter(c=>c.grp===g);
            const gAvg=avgPct(gc);
            return `<div style="display:flex;align-items:center;justify-content:space-between;margin:14px 2px 8px;padding:8px 12px;background:rgba(106,184,247,.1);border-radius:8px">
                <span style="font-size:13px;font-weight:800;color:var(--acc-b)">🏫 شعبة ${g}</span>
                <span style="font-size:11px;color:var(--muted)">${gc.length} متدرب · متوسط ${gAvg}%</span>
              </div>
              <table>
                <thead><tr><th>الاسم</th><th>الإنجاز</th><th>الغياب</th><th>الحالة</th></tr></thead>
                <tbody>${gc.map(rowFor).join('')}</tbody>
              </table>`;
          }).join('');
        })()}
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click',e=>{ if(e.target===overlay) overlay.remove(); });
}

// ===== ADD USER MODAL =====
function showAddUser(type){
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';
  overlay.id='addUserModal';
  const isStudent = type==='student';
  overlay.innerHTML=`
    <div class="modal" style="max-width:480px">
      <div class="modal-title">
        <div>${isStudent?'🎓 إضافة متدرب جديد':'👨‍🏫 إضافة مدرب جديد'}</div>
        <button class="modal-close" onclick="document.getElementById('addUserModal').remove()">✕</button>
      </div>
      <div class="mform-group"><label>الاسم الكامل *</label><input type="text" id="nu-name" placeholder="أدخل الاسم الكامل"></div>
      ${isStudent?`
        <div class="mform-group"><label>الرقم الأكاديمي *</label><input type="text" id="nu-id" placeholder="مثال: 331692"></div>
        <div class="mform-group"><label>الشعبة *</label><select id="nu-grp"><option value="1">الشعبة 1</option><option value="2">الشعبة 2</option><option value="3">الشعبة 3</option></select></div>
        <div class="mform-group"><label>التخصص</label><input type="text" id="nu-spec" placeholder="مثال: تقنية الألكترونيات الصناعية وتحكم"></div>
      `:`
        <div class="mform-group"><label>الرقم الوظيفي *</label><input type="text" id="nu-id" placeholder="مثال: 1806328"></div>
        <div class="mform-group"><label>التخصص</label><input type="text" id="nu-spec" placeholder="مثال: هندسة الكترونيات وتحكم"></div>
      `}
      <div class="mform-group"><label>رقم الجوال *</label><input type="text" id="nu-ph" placeholder="05xxxxxxxx"></div>
      <div class="mform-group"><label>البريد الإلكتروني</label><input type="email" id="nu-email" placeholder="example@email.com"></div>
      <div class="btn-row" style="justify-content:flex-end;margin-top:8px">
        <button class="btn btn-out" onclick="document.getElementById('addUserModal').remove()">إلغاء</button>
        <button class="btn ${isStudent?'btn-r':'btn-b'}" onclick="submitNewUser('${jsq(type)}')">إضافة ✓</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click',e=>{ if(e.target===overlay) overlay.remove(); });
}

async function submitNewUser(type){
  const name=document.getElementById('nu-name').value.trim();
  const id=document.getElementById('nu-id').value.trim();
  const ph=document.getElementById('nu-ph').value.trim();
  const email=document.getElementById('nu-email')?.value.trim()||'';
  const spec=document.getElementById('nu-spec')?.value.trim()||'';
  const grp=document.getElementById('nu-grp')?.value||'';
  
  if(!name||!id||!ph){showToast('يرجى ملء الحقول المطلوبة','w');return}
  
  showToast('جاري الإضافة...','i');
  
  const records=[{type,name,id,ph,email,spec,grp,pw:ph,title:type==='admin'?'إداري':'',level:type==='admin'?'مشرف':''}];
  try{
    let r=null;
    try{ r=await withRetry(()=>postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'addUser',records}),2); }
    catch(_){ r=await jsonpCall({action:'addUser',data:JSON.stringify(records)}); }
    if(!r||(r.status&&r.status!=='ok')){ showToast('❌ تعذّرت الإضافة: '+attErrMsg(r&&r.msg,r&&r.hint),'e'); return; }
    showToast(`✅ تمت إضافة ${name} بنجاح`,'s');
    document.getElementById('addUserModal')?.remove();
    if(user.role==='a'){ await loadAdmin().catch(()=>{}); showAPage('accounts',document.getElementById('sn-accounts')); }
  }catch(e){
    showToast('تعذر الإضافة — جرب مرة أخرى','e');
  }
}

