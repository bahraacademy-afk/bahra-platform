// ===== ADMIN APP =====
function buildAdminApp(){
  /* 🧭 ١٣ بنداً في ٦ أقسام بدل ١٦ مسطحة — و«المتدربون» اندمجت في «الحسابات»
     و«المقررات» في «إدارة المقررات» و«التحاضير» في «سجل الغياب». */
  const APAGES=['overview','news','community','accounts','graduates','manage_courses','schedule','library','assigns','exams',
                'attlog','requests','alerts','reports','dashboard','maintenance','settings'];
  document.getElementById('sidebar').innerHTML=navHTML('a',APAGES);
  buildMobNav('a',APAGES);
  showAPage('overview',null);
}

/* 🧭 اختصار ينقل لبيت الإجراء بدل نسخة ثانية منه.
   كان نفس الزر مكتوباً في صفحتين أو ثلاث، فتتغيّر إحداها وتبقى الأخرى. */
function goAdmin(pg,key,tab){
  try{ if(key)window[key]=tab; showAPage(pg,document.getElementById('sn-'+pg)); }catch(e){}
}
window.goAdmin=goAdmin;
/* 🔀 صفحات اندمجت في غيرها — كل رابط قديم (بطاقة لوحة المتابعة، اقتراح
   المساعد، زر داخل صفحة) يصل إلى بيته الجديد وتُفتح التبويبة الصحيحة،
   بدل ما ينكسر أو يفتح صفحة فاضية. */
const A_MERGED={
  all_students:{pg:'accounts',  key:'_accTab', tab:'student'},
  all_courses: {pg:'manage_courses', key:'_mcTab', tab:'current'},
  lessons:     {pg:'attlog',    key:'_trkTab', tab:'lessons'}
};
/* opts.quiet  = إعادة بناء بلا تفريغ الصفحة وبلا إعادة تشغيل أنميشن الدخول.
   opts.keepScroll = أرجِع موضع التمرير مكانه بعد البناء.
   ⚠️ الوضع الافتراضي (بلا opts) يُفرّغ #mcontent ثم يبنيه بعد 10ms ويُشغّل
      animCards — وهذا منطقيّ عند الانتقال بين الصفحات، لكنه كارثة داخل
      الجدول: كل سحبة أو حذف كان يهدم الصفحة كاملة، يقفز بالتمرير من
      الشعبة الرابعة إلى مكان آخر، ويعيد fadeUp بطول ثانية على كل بطاقة.
      القياس قبل الإصلاح: ٨١٠ms حتى تستقر الحركة، والتمرير ٢٤٠ ← ٢٠٥٦. */
function showAPage(pg,el,opts){
  const prevPg=window._curPg&&window._curPg.r==='a'?window._curPg.pg:null;
  const samePage=(prevPg===pg);
  window._curPg={r:'a',pg:pg};
  const mg=A_MERGED[pg];
  if(mg){ window[mg.key]=mg.tab; pg=mg.pg; el=document.getElementById('sn-'+pg); }
  if(el){document.querySelectorAll('.sitem').forEach(i=>i.className='sitem');el.className='sitem active aa'}
  if(window._mobPages){window._mobPages.active=pg;} if(typeof setMobActive==='function')setMobActive(pg);
  const mc=document.getElementById('mcontent');
  const quiet=!!(opts&&opts.quiet);
  const sc=document.scrollingElement||document.documentElement;
  const keepY=(opts&&opts.keepScroll&&sc)?sc.scrollTop:null;
  const paint=()=>{try{
    mc.innerHTML=aPgs[pg]?aPgs[pg]():pageMissing(pg,"showAPage('overview',null)");
    renderThemeRibbon(); markPainted_();
    if(!quiet)animCards();
    if(currentLang==='en')translateNode(mc);
    if(keepY!=null&&sc)sc.scrollTop=keepY;
    if(pg==='overview')setTimeout(()=>renderKPI('all',null),60);
    if(pg==='maintenance'&&!(opts&&opts.skipAutoSync))setTimeout(refreshSystemHealth,60);
  }catch(err){pageErr(mc,err,()=>showAPage(pg,null));}};
  if(quiet){paint();return;}
  mc.innerHTML='';setTimeout(paint,10);
  if(typeof triggerPageSyncOnNav==='function')triggerPageSyncOnNav(pg,opts,samePage);
}
/* إعادة بناء صفحة الجدول بهدوء (تغيير إعداد / مرشّح / وضع) */
function schReflow(){showAPage('schedule',null,{quiet:true,keepScroll:true});}
/* ⭐ إعادة رسم شعبة واحدة فقط — بلا هدم الصفحة وبلا أنميشن وبلا قفزة تمرير.
   هذا هو مسار كل تعديل داخل الجدول: سحب، نقل، حذف حصة، تغيير قاعة. */
function schRepaint(grp){
  const host=document.querySelector('.sch-sec[data-grp="'+String(grp).replace(/["\\]/g,'\\$&')+'"]');
  if(!host||typeof window._schSecHTML!=='function'){schReflow();return;}
  const sc=document.scrollingElement||document.documentElement;
  const y=sc?sc.scrollTop:null;
  try{ host.innerHTML=window._schSecHTML(grp); }
  catch(e){ schReflow(); return; }
  if(currentLang==='en'&&typeof translateNode==='function')translateNode(host);
  if(y!=null&&sc){
    sc.scrollTop=y;
    // وتأكيد بعد إطار: لو ثبّت متصفحٌ التمرير من تلقائه نرجعه مكانه
    requestAnimationFrame(()=>{ if(Math.abs(sc.scrollTop-y)>1)sc.scrollTop=y; });
  }
}
// معالج مباشر لزر شاشة العرض (event delegation — يعمل حتى لو onclick inline فشل)
document.addEventListener('click',function(e){
  const btn=e.target.closest&&e.target.closest('#tvModeBtn');
  if(btn){e.preventDefault();if(typeof openTVMode==='function')openTVMode();}
},true);

// ===== KPI لكل شعبة =====
function computeKPI(grp){
  // grp = 'all' أو رقم الشعبة
  const gs = grp==='all' ? students : students.filter(s=>s.grp===grp);
  const ids = new Set(gs.map(s=>s.id));
  const gc = allCourses.filter(c=>ids.has(c.sid));
  const traineeCount = gs.length;
  const avg = avgPct(gc);
  // نسبة إكمال الخطة = مواد كل متدرب ÷ مواد خطة تخصّصه هو (لا كل الكتالوج)
  // ⚠️ كانت المقام = الكتالوج كاملاً، فتُحسب على متدرب الإلكترونيات
  //    مواد الميكانيكا وتنزل نسبته بلا ذنب.
  let planTotal = catalog.length;
  if(!planTotal){
    // احتياطي: أكبر عدد مواد أخذها متدرب = الخطة الكاملة
    const cnt0={}; allCourses.forEach(c=>cnt0[c.sid]=(cnt0[c.sid]||0)+1);
    planTotal = Math.max(1, ...Object.values(cnt0).concat([1]));
  }
  const cnt={}; gc.forEach(c=>cnt[c.sid]=(cnt[c.sid]||0)+1);
  const planCache={};
  const planOf=s=>{
    if(!catalog.length)return planTotal;
    const k=specKey(s&&s.spec||'');
    if(planCache[k]==null)planCache[k]=planForSpec(s&&s.spec).length||planTotal;
    return planCache[k];
  };
  const compVals = gs.map(s=>isGradStatus(s.status)?1:Math.min((cnt[s.id]||0)/planOf(s),1));
  const completionRate = compVals.length?Math.round(compVals.reduce((a,b)=>a+b,0)/compVals.length*100):0;
  // نسبة التفوق = المواد بدرجة 80%+
  const excellenceRate = gc.length?Math.round(gc.filter(c=>c.pct>=80).length/gc.length*100):0;
  const passRate = gc.length?Math.round(gc.filter(isPass).length/gc.length*100):0;
  const avgAbs = gc.length?Math.round(gc.reduce((a,c)=>a+c.abs,0)/gc.length):0;
  const alerts = uniqIssueStudentsCount(gc);
  const gpa = gpaFrom(gc);
  return {traineeCount,avg,completionRate,excellenceRate,passRate,avgAbs,alerts,courseCount:gc.length,gpa,planTotal};
}

function renderKPI(grp,btn){
  if(btn){document.querySelectorAll('#kpiTabs .tterm').forEach(b=>b.classList.remove('active'));btn.classList.add('active');}
  const el=document.getElementById('kpiContent');
  if(!el)return;
  const color=v=>v>=80?'var(--green)':v>=60?'var(--gold)':'var(--red)';
  const fillCol=v=>v>=80?'linear-gradient(90deg,#1a7344,#2ecc71)':v>=60?'linear-gradient(90deg,#a85f0c,#f4a261)':'linear-gradient(90deg,#c1121f,#e63946)';

  if(grp==='all'){
    // مقارنة الشعب الثلاث جنباً إلى جنب
    const grps=[...new Set(students.map(s=>s.grp))].sort();
    const data=grps.map(g=>({g,...computeKPI(g)}));
    const metrics=[
      {key:'avg',lbl:'متوسط الدرجات',suf:'%'},
      {key:'completionRate',lbl:'نسبة إكمال الخطة',suf:'%'},
      {key:'passRate',lbl:'نسبة النجاح',suf:'%'}
    ];
    let html='<div class="kpi-wrap">';
    // بطاقات إجمالية سريعة لكل شعبة
    html+='<div class="kpi-cards">';
    data.forEach(d=>{
      html+=`<div class="kpi-card"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:${fillCol(d.avg)}"></div>
        <div class="kpi-val" style="color:${gpaColor(d.gpa)}">${d.gpa}<span style="font-size:12px;color:var(--muted)">/5</span></div>
        <div class="kpi-lbl">الشعبة ${d.g} · ${d.traineeCount} متدرب · ${d.avg}%</div></div>`;
    });
    html+='</div>';
    // أشرطة مقارنة لكل مؤشر
    metrics.forEach(m=>{
      html+=`<div style="font-size:12px;color:var(--muted);margin:14px 0 8px;font-weight:700">${m.lbl}</div>`;
      data.forEach(d=>{
        const v=d[m.key];
        html+=`<div class="kpi-bar-row">
          <div class="kpi-bar-label">الشعبة ${d.g}</div>
          <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(v,100)}%;background:${fillCol(v)}"><span class="kpi-bar-val">${v}${m.suf}</span></div></div>
        </div>`;
      });
    });
    // إشعارات لكل شعبة
    html+='<div style="font-size:12px;color:var(--muted);margin:14px 0 8px;font-weight:700">الحالات الحرجة (إشعارات)</div>';
    data.forEach(d=>{
      const mx=Math.max(...data.map(x=>x.alerts),1);
      const w=Math.round(d.alerts/mx*100);
      html+=`<div class="kpi-bar-row">
        <div class="kpi-bar-label">الشعبة ${d.g}</div>
        <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.max(w,d.alerts?12:0)}%;background:linear-gradient(90deg,#c1121f,#e63946)"><span class="kpi-bar-val">${d.alerts}</span></div></div>
      </div>`;
    });
    html+='</div>';
    el.innerHTML=html;
  } else {
    // شعبة واحدة — مؤشرات تفصيلية + قياس دائري
    const k=computeKPI(grp);
    const gaugeR=52,circ=2*Math.PI*gaugeR;
    const dash=circ*(1-k.avg/100);
    const gcol=color(k.avg);
    el.innerHTML=`<div class="kpi-wrap">
      <div style="display:flex;align-items:center;gap:24px;flex-wrap:wrap;justify-content:center;margin-bottom:8px">
        <div class="kpi-gauge">
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="${gaugeR}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"/>
            <circle cx="70" cy="70" r="${gaugeR}" fill="none" stroke="${gcol}" stroke-width="12" stroke-linecap="round"
              stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90 70 70)"
              style="transition:stroke-dashoffset 1.4s cubic-bezier(.16,1,.3,1)" id="gaugeArc"/>
            <text x="70" y="64" text-anchor="middle" font-size="30" font-weight="900" fill="${gcol}" font-family="Tajawal">${k.avg}%</text>
            <text x="70" y="86" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="Tajawal">متوسط الدرجات</text>
          </svg>
        </div>
        <div class="kpi-cards" style="flex:1;min-width:240px;margin-bottom:0">
          <div class="kpi-card"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:var(--purple)"></div><div class="kpi-val" style="color:${gpaColor(k.gpa)}">${k.gpa}<span style="font-size:11px;color:var(--muted)">/5</span></div><div class="kpi-lbl">المعدّل التراكمي</div></div>
          <div class="kpi-card"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:var(--blue)"></div><div class="kpi-val cb" style="color:var(--acc-b)">${k.traineeCount}</div><div class="kpi-lbl">متدرب</div></div>
          <div class="kpi-card"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:${fillCol(k.passRate)}"></div><div class="kpi-val" style="color:${color(k.passRate)}">${k.passRate}%</div><div class="kpi-lbl">نسبة النجاح</div></div>
          <div class="kpi-card"><div style="position:absolute;top:0;left:0;right:0;height:2px;background:${k.alerts?'var(--red)':'var(--green)'}"></div><div class="kpi-val" style="color:${k.alerts?'var(--red)':'var(--green)'}">${k.alerts}</div><div class="kpi-lbl">حالات حرجة</div></div>
        </div>
      </div>
      <div style="font-size:12px;color:var(--muted);margin:16px 0 10px;font-weight:700">مؤشرات تفصيلية — الشعبة ${esc(grp)}</div>
      ${[{l:'متوسط الدرجات',v:k.avg,s:'%'},{l:'نسبة إكمال الخطة',v:k.completionRate,s:'%'},{l:'نسبة النجاح',v:k.passRate,s:'%'},{l:'متوسط الغياب',v:k.avgAbs,s:'%',inv:true}].map(m=>`
        <div class="kpi-bar-row">
          <div class="kpi-bar-label">${m.l}</div>
          <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${Math.min(m.v,100)}%;background:${m.inv?(m.v>20?'linear-gradient(90deg,#c1121f,#e63946)':'linear-gradient(90deg,#1a7344,#2ecc71)'):fillCol(m.v)}"><span class="kpi-bar-val">${m.v}${m.s}</span></div></div>
        </div>`).join('')}
    </div>`;
    // تحريك القياس الدائري
    setTimeout(()=>{const arc=document.getElementById('gaugeArc');if(arc)arc.style.strokeDashoffset=dash;},100);
  }
}

// ===== التحديث المباشر (live) للداشبورد =====
window._liveDash=window._liveDash||false;
window._liveDashTimer=window._liveDashTimer||null;
async function refreshDash(){
  try{
    clearSheetMemCache();                    // وإلا قرأ «المباشر» نسخة الدقيقة الماضية
    await bootThenLoad({requireBoot:true});
    if(document.getElementById('dashUpdated')&&!isUserEditingOrModalOpen()){
      showAPage('dashboard',document.getElementById('sn-dashboard'),{quiet:true,keepScroll:true,skipAutoSync:true});
    }
  }catch(e){}
}
function toggleLiveDash(btn){
  window._liveDash=!window._liveDash;
  if(window._liveDash){
    // تحديث كل 30 ثانية
    window._liveDashTimer=setInterval(()=>{
      // فقط لو الداشبورد لا يزال معروضاً
      if(document.getElementById('dashUpdated'))refreshDash();
      else stopLiveDash();
    },30000);
  }else{
    stopLiveDash();
  }
  showAPage('dashboard',document.getElementById('sn-dashboard'));
}
function stopLiveDash(){
  window._liveDash=false;
  if(window._liveDashTimer){clearInterval(window._liveDashTimer);window._liveDashTimer=null;}
}

// ===== إدارة المقررات (الخطة الدراسية) =====
function courseModal(mode,data){
  data=data||{};
  const f=(id,lbl,val,ph)=>`<div style="margin-bottom:12px"><label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">${lbl}</label><input id="crs_${id}" value="${escAttr(val||'')}" placeholder="${ph||''}" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px"></div>`;
  // ⭐ تجهيز التخصصات كمصفوفة (نفصل على | أو , أو ؛)
  window._crsSpecs=String(data.specs||'').split(/[|,؛;]/).map(x=>x.trim()).filter(Boolean);
  /* 🎓 الاختيار من سجل التخصصات — كانت كتابة حرّة باقتراحات، فتتسلّل
     الأخطاء الإملائية وتصير تخصصات وهمية. */
  const regSpecs=(typeof allSpecs==='function')?allSpecs(true):[];
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';overlay.id='crsModal';
  overlay.innerHTML=`<div class="modal" style="max-width:460px;max-height:88vh;overflow-y:auto">
    <div class="modal-title"><span>${mode==='edit'?'✏️ تعديل مقرر':'➕ إضافة مقرر'}</span><button class="modal-close" onclick="document.getElementById('crsModal').remove()">✕</button></div>
    <div style="padding:8px 0">
      ${f('code','رمز المقرر *',data.code,'مثال: الكت 101')}
      ${f('name','اسم المقرر *',data.name,'مثال: سلامة صناعية')}
      ${f('term','الفصل التدريبي',data.term,'مثال: الفصل التدريبي الأول')}
      ${f('units','عدد الوحدات',data.units)}
      ${f('hours','عدد الساعات',data.hours)}
      ${f('prereq','📌 المتطلب السابق',data.prereq,'مثال: الكت 101 / ريض 121 — اتركه فارغاً إن لا يوجد')}
      <div style="margin-bottom:12px">
        <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">التخصصات (يمكن أكثر من تخصص)</label>
        ${regSpecs.length?`<div style="border:1px solid var(--border);border-radius:10px;padding:7px 10px;max-height:168px;overflow:auto;margin-bottom:8px">
          ${regSpecs.map(sp=>`<label class="tap-lbl" style="display:flex;gap:9px;align-items:center;padding:6px 2px;font-size:13px;cursor:pointer">
            <input type="checkbox" class="crs_spec_chk" value="${escAttr(sp.name)}"${(window._crsSpecs||[]).some(x=>specKey(x)===specKey(sp.name))?' checked':''} onchange="crsSyncSpecs()" style="width:17px;height:17px;cursor:pointer"> ${esc(sp.name)}${sp.reg?'':' <span class="pill py" style="font-size:10.5px">غير مسجّل</span>'}
          </label>`).join('')}
        </div>`:`<div class="alert aw" style="margin-bottom:8px;font-size:12px"><span class="aicon">🎓</span>ما فيه تخصصات مسجّلة — أضفها من «الإعدادات ← تخصصات المعهد» ثم أشّر عليها هنا.</div>`}
        <div id="crsSpecChips" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px"></div>
        <div style="font-size:11px;color:var(--muted);margin-top:6px">💡 بلا تأشير = المقرر <b>عام</b> يصلح لكل التخصصات</div>
        ${role==='a'?`<button type="button" class="btn btn-out btn-sm" style="margin-top:8px" onclick="document.getElementById('crsModal').remove();openSpecs()">🎓 إدارة التخصصات ↗</button>`:''}
      </div>
      <div style="margin-bottom:12px">
        <label style="display:block;font-size:12px;color:var(--acc-b);font-weight:700;margin-bottom:6px">📘 المادة العلمية — نظري</label>
        <div id="crsMatTheoryList" style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px"></div>
        <div style="display:flex;gap:6px">
          <input id="crs_matTheoryTitle" placeholder="الاسم (اختياري)" style="flex:1;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:13px">
          <input id="crs_matTheoryUrl" placeholder="الرابط" onkeydown="if(event.key==='Enter'){event.preventDefault();crsAddMat('theory');}" style="flex:2;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:13px">
          <button type="button" onclick="crsAddMat('theory')" class="btn btn-b btn-sm">➕</button>
        </div>
      </div>
      <div style="margin-bottom:12px">
        <label style="display:block;font-size:12px;color:var(--acc-y);font-weight:700;margin-bottom:6px">🔧 المادة العلمية — عملي</label>
        <div id="crsMatPracticalList" style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px"></div>
        <div style="display:flex;gap:6px">
          <input id="crs_matPracticalTitle" placeholder="الاسم (اختياري)" style="flex:1;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:13px">
          <input id="crs_matPracticalUrl" placeholder="الرابط" onkeydown="if(event.key==='Enter'){event.preventDefault();crsAddMat('practical');}" style="flex:2;padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:13px">
          <button type="button" onclick="crsAddMat('practical')" class="btn btn-b btn-sm">➕</button>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:6px">💡 الرابط من Google Drive أو أي رابط — يبقى مربوطاً بالمقرر دائماً</div>
      </div>
    </div>
    <div style="margin-bottom:12px">
      <label style="display:block;font-size:12px;color:var(--acc-b);font-weight:700;margin-bottom:6px">📹 رابط المحاضرة عن بُعد</label>
      <input id="crs_link" value="${escAttr(data.link||'')}" placeholder="zoom.us/j/… أو teams/meet — يُترك فارغاً = بلا حضور عن بُعد"
        style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:13px;direction:ltr;text-align:left">
      <div style="font-size:11px;color:var(--muted);margin-top:6px;line-height:1.7">💡 رابط ثابت للمقرر (غرفة المدرب). يظهر للمتدربين المسجّلين كزر «📹 انضم للمحاضرة» في بطاقة المادة وفي جدول اليوم وقت الحصة فقط.</div>
    </div>
    <input type="hidden" id="crs_oldCode" value="${escAttr(data.code||'')}">
    <div style="display:flex;gap:10px;margin-top:12px">
      <button class="btn btn-out" style="flex:1" onclick="document.getElementById('crsModal').remove()">إلغاء</button>
      <button class="btn btn-b" style="flex:1" onclick="saveCourse('${jsq(mode)}')">${mode==='edit'?'حفظ التعديل':'إضافة'}</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
  renderCrsSpecs();
  // ⭐ تجهيز المواد العلمية (نظري + عملي)
  window._crsMatTheory=parseMaterials(data.matTheory||'');
  window._crsMatPractical=parseMaterials(data.matPractical||'');
  renderCrsMats('theory');renderCrsMats('practical');
}
// ===== إدارة روابط المادة العلمية (نظري/عملي) =====
function renderCrsMats(type){
  const box=document.getElementById(type==='theory'?'crsMatTheoryList':'crsMatPracticalList');if(!box)return;
  const mats=(type==='theory'?window._crsMatTheory:window._crsMatPractical)||[];
  box.innerHTML=mats.length?mats.map((m,i)=>`<div style="display:flex;align-items:center;gap:8px;background:rgba(46,204,113,.1);border:1px solid rgba(46,204,113,.3);border-radius:8px;padding:8px 10px">
      <span style="font-size:15px">📄</span>
      <div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:600;color:var(--text)">${esc(m.title||'مادة علمية')}</div><div style="font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escUrl(m.url)}</div></div>
      <span onclick="crsRemoveMat('${jsq(type)}',${i})" style="cursor:pointer;color:var(--acc-r);font-weight:800">✕</span>
    </div>`).join(''):'<span style="font-size:11px;color:var(--muted)">لا توجد مواد بعد</span>';
}
function crsAddMat(type){
  const pre=type==='theory'?'matTheory':'matPractical';
  const t=document.getElementById('crs_'+pre+'Title'),u=document.getElementById('crs_'+pre+'Url');
  const url=(u?u.value:'').trim();if(!url){showToast('الصق رابط المادة أولاً','w');return;}
  const key=type==='theory'?'_crsMatTheory':'_crsMatPractical';
  window[key]=window[key]||[];
  window[key].push({title:(t?t.value:'').trim(),url});
  if(t)t.value='';if(u)u.value='';
  renderCrsMats(type);
}
function crsRemoveMat(type,i){
  const key=type==='theory'?'_crsMatTheory':'_crsMatPractical';
  (window[key]||[]).splice(i,1);renderCrsMats(type);
}
window.crsAddMat=crsAddMat;window.crsRemoveMat=crsRemoveMat;
// ===== إدارة رقائق التخصصات =====
function renderCrsSpecs(){
  const box=document.getElementById('crsSpecChips');if(!box)return;
  const specs=window._crsSpecs||[];
  box.innerHTML=specs.length?specs.map((sp,i)=>`<span style="display:inline-flex;align-items:center;gap:6px;background:rgba(46,204,113,.15);color:var(--acc-g);border:1px solid rgba(46,204,113,.35);border-radius:14px;padding:4px 10px;font-size:12px;font-weight:600">${esc(sp)}<span onclick="crsRemoveSpec(${i})" style="cursor:pointer;font-weight:800;opacity:.8">✕</span></span>`).join(''):'<span style="font-size:11px;color:var(--muted)">لا توجد تخصصات — المقرر عام</span>';
}
/* التأشير هو المصدر — ونُبقي crsAddSpec للتوافق مع أي نداء قديم */
function planSpecFilter(v){
  const tb=document.querySelector('#mcontent [data-listwrap] tbody'); if(!tb)return;
  const k=specKey(v); let shown=0, real=0;
  tb.querySelectorAll('tr').forEach(tr=>{
    if(tr.hasAttribute('data-empty'))return;
    real++;
    const sp=String(tr.dataset.sp||'');
    const hit=!v || (v==='__gen__' ? sp==='__gen__'
      : sp.split('|').some(x=>specKey(x)===k));
    tr.style.display=hit?'':'none'; if(hit)shown++;
  });
  const c=document.getElementById('planCount');
  if(c)c.textContent=v?('('+shown+' من '+real+' مقرر)'):('('+real+' مقرر)');
  /* تخصّصٌ مسجّل بلا مقررات يُفرِغ الجدول — نقول له لماذا بدل جدول خاوٍ */
  let note=document.getElementById('planSpecNote');
  if(v&&!shown){
    if(!note){ note=document.createElement('div'); note.id='planSpecNote';
      note.className='alert ab'; note.style.margin='10px 0';
      tb.closest('[data-listwrap]').insertBefore(note,tb.closest('.gtable')); }
    note.innerHTML='<span class="aicon">🎓</span><div><b>ما فيه مقرر مرتبط بـ«'+esc(v==='__gen__'?'عامة':v)+'» بعد</b>'
      +'<div style="font-size:12px;color:var(--muted);margin-top:4px">اربط المقررات بهذا التخصص من زر التعديل ✏️ في صف كل مقرر، أو احذفه من «🎓 التخصصات» إن ما عاد مستعملاً.</div></div>';
  }else if(note){ note.remove(); }
}
window.planSpecFilter=planSpecFilter;
function crsSyncSpecs(){
  window._crsSpecs=[...document.querySelectorAll('.crs_spec_chk:checked')].map(c=>c.value);
  renderCrsSpecs();
}
window.crsSyncSpecs=crsSyncSpecs;
function crsAddSpec(val){
  val=String(val||'').trim();if(!val)return;
  window._crsSpecs=window._crsSpecs||[];
  if(!window._crsSpecs.some(x=>x===val))window._crsSpecs.push(val);
  const inp=document.getElementById('crs_specInput');if(inp)inp.value='';
  renderCrsSpecs();
}
function crsRemoveSpec(i){
  (window._crsSpecs||[]).splice(i,1);
  renderCrsSpecs();
}
window.crsAddSpec=crsAddSpec;window.crsRemoveSpec=crsRemoveSpec;
function addCourse(){courseModal('add',{});}
function editCourse(data){courseModal('edit',data);}
async function saveCourse(mode){
  const g=id=>{const el=document.getElementById('crs_'+id);return el?el.value.trim():'';};
  // ⭐ ضم أي نص متبقٍ في خانة الإدخال ثم تجميع التخصصات بفاصل |
  const pending=g('specInput');if(pending)crsAddSpec(pending);
  const specs=(window._crsSpecs||[]).join(' | ');
  // ضم أي رابط متبقٍ في الخانتين
  const pt=g('matTheoryUrl');if(pt){window._crsMatTheory=window._crsMatTheory||[];window._crsMatTheory.push({title:g('matTheoryTitle'),url:pt});}
  const pp=g('matPracticalUrl');if(pp){window._crsMatPractical=window._crsMatPractical||[];window._crsMatPractical.push({title:g('matPracticalTitle'),url:pp});}
  const matTheory=serializeMaterials(window._crsMatTheory||[]);
  const matPractical=serializeMaterials(window._crsMatPractical||[]);
  const link=safeUrl(g('link'));
  if(g('link')&&!link){showToast('❌ رابط المحاضرة غير صالح — لازم يبدأ بـ https://','e');return;}
  const rec={code:g('code'),name:g('name'),term:g('term'),units:g('units'),hours:g('hours'),specs,matTheory,matPractical,prereq:g('prereq'),link};
  if(mode==='edit')rec.oldCode=g('oldCode');
  if(!rec.code||!rec.name){showToast('الرمز واسم المقرر مطلوبان','w');return;}
  showToast(mode==='edit'?'جاري حفظ التعديل...':'جاري الإضافة...','i');
  try{
    const action=mode==='edit'?'updateCourse':'addCourse';
    const r=await callWrite(action,{records:[rec]});
    if(r && r.status!=='ok' && r.ok!==true){
      const m=(r.hint||r.msg||'');
      showToast(m==='forbidden'?'ما عندك صلاحية (الإداري فقط)':m==='unauthorized'?'انتهت الجلسة — سجّل خروج ودخول':'تعذّر الحفظ'+(m?' — '+m:''),'e');
      return;
    }
    document.getElementById('crsModal')?.remove();
    showToast(mode==='edit'?'✅ تم حفظ التعديل':'✅ تمت الإضافة','s');
    loadAdmin().then(()=>showAPage('manage_courses',document.getElementById('sn-manage_courses'))).catch(()=>{});
  }catch(e){showToast('تعذّر الاتصال بالخادم — تأكد من نشر Apps Script','e');}
}
async function deleteCourse(code,name){
  if(!confirm(`⚠️ هل تريد حذف المقرر: ${name}؟\nملاحظة: هذا يحذفه من الخطة فقط، ولا يحذف تسجيلات الطلاب.`))return;
  showToast('جاري الحذف...','i');
  try{
    let rd=null;
    try{ rd=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'deleteCourse',records:[{code}]}); }
    catch(_){ rd=await jsonpCall({action:'deleteCourse',data:JSON.stringify([{code}])}); }
    if(!rd||(rd.status&&rd.status!=='ok')){ showToast('❌ تعذّر الحذف: '+attErrMsg(rd&&rd.msg,rd&&rd.hint),'e'); return; }
    if(rd.deleted===0){ showToast('⚠️ لم يُعثر على المقرر في الخطة','w'); return; }
    catalog=catalog.filter(c=>normCode(c.code)!==normCode(code)); // تحديث فوري
    showToast('✅ تم الحذف','s');
    showAPage('manage_courses',document.getElementById('sn-manage_courses'));
    loadAdmin().catch(()=>{}); // مزامنة صامتة
  }catch(e){showToast('تعذّر الحذف — جرب مرة أخرى','e');}
}
/* 🗑️ إلغاء مادة أُضيفت بالخطأ: حذف تسجيلاتها الحالية فقط.
   تبقى المادة في الخطة الدراسية، وتبقى سجلاتها السابقة محفوظة. */
async function deleteCurrentCourse(code,course){
  if(window._deletingCurrentCourse)return;
  const isTarget=c=>code&&normCode(c.code)===normCode(code)
    ?true:(!code&&sameCourse(c.course,course));
  const targets=(allCourses||[]).filter(c=>isActive(c.status)&&isTarget(c));
  if(!confirm(`⚠️ حذف المادة الحالية «${course}»؟\n\nسيُحذف تسجيلها الحالي من ${targets.length} متدرب/سجل.\nلن تُحذف المادة من الخطة الدراسية، ولن تتأثر السجلات السابقة.\n\nلا يمكن التراجع بعد الحذف.`))return;
  window._deletingCurrentCourse=true;
  showToast('جاري حذف المادة الحالية...','i');
  try{
    const r=await callWrite('deleteCurrentCourse',{records:[{code:code||'',course:course||''}]});
    if(!r||(r.status&&r.status!=='ok')){
      showToast('❌ تعذّر الحذف: '+attErrMsg(r&&r.msg,r&&r.hint),'e');return;
    }
    if(!r.deleted){showToast('⚠️ لم تُوجد تسجيلات حالية لهذه المادة','w');return;}
    allCourses=(allCourses||[]).filter(c=>!(isActive(c.status)&&isTarget(c)));
    showToast(`✅ تم حذف المادة الحالية (${r.deleted} تسجيل)`,'s');
    showAPage('manage_courses',document.getElementById('sn-manage_courses'));
    loadAdmin().catch(()=>{});
  }catch(e){showToast('تعذّر الحذف — جرب مرة أخرى','e');}
  finally{window._deletingCurrentCourse=false;}
}
window.deleteCurrentCourse=deleteCurrentCourse;
// تحديد/إلغاء كل طلاب شعبة
function toggleGrpStudents(grp,checked){
  // مقارنة لا مُحدِّد CSS: «102.0» أو شعبة فيها مسافة كانت تكسره فلا يُحدَّد أحد
  const cls='grp-'+grp;
  document.querySelectorAll('.enr-student-cb').forEach(cb=>{ if(cb.className.indexOf(cls)>-1&&(' '+cb.className+' ').indexOf(' '+cls+' ')>-1)cb.checked=checked; });
  updateEnrCounts();
}
// تحديث عدّادات المحددين
function updateEnrCounts(){
  const st=document.querySelectorAll('.enr-student-cb:checked').length;
  const cr=document.querySelectorAll('.enr-course-cb:checked').length;
  const se=document.getElementById('stCount');if(se)se.textContent='('+st+' محدد)';
  const ce=document.getElementById('crsCount');if(ce)ce.textContent='('+cr+' محدد)';
  applyPrereqLocks();
}
// ===== فحص المتطلبات السابقة عند التسجيل الجماعي =====
// حالة مادة معيّنة لطالب معيّن: none | current | passed | failed
/* قاعدة واحدة تحكم الحالة — لا تُكرَّر: كل مَن يحتاجها (الشارة، القفل،
   التسجيل الجماعي) يمرّ من هنا، فلا تتفرّق النسخ وتختلف النتائج. */
function enrStateFromRecs(recs){
  if(!recs||!recs.length)return 'none';
  if(recs.some(c=>isActive(c.status)))return 'current'; // مسجّل حالياً
  /* ⚠️ كان أي سجل سابق غير «راسب» يُعدّ اجتيازاً. و‎isFailed‎ تشترط درجة > 0،
     فالمادة السابقة التي لم تُرصد درجتها إطلاقاً كانت تُحسب «اجتازها» ويُتخطّى
     المتدرب بصمت عند إعادة التسجيل. فصلناها: «بلا درجة مرصودة» حالة مستقلة
     تُعاد كالراسب، لأن المادة لم تكتمل أصلاً. */
  const graded=c=>((parseFloat(c.pct)||0)>0)||String(c.letter||'').trim()!=='';
  if(recs.some(c=>graded(c)&&!isFailed(c)))return 'passed';   // اجتاز محاولة مرصودة
  if(recs.every(c=>!graded(c)))return 'ungraded';             // سابقة بلا درجة إطلاقاً
  return 'failed';                                            // رُصدت ورسب → يعيدها
}
// حالة مادة معيّنة لطالب معيّن: none | current | passed | ungraded | failed
function studentCourseState(sid, code){
  return enrStateFromRecs((allCourses||[]).filter(c=>String(c.sid)===String(sid)&&normCode(c.code)===normCode(code)));
}
/* 📇 فهرس (متدرب|رمز) ← سجلاته — مسحة واحدة على allCourses بدل مسحة لكل
   خلية. الشارات تُحسب عند كل تغيير تحديد، فبلا فهرس تصير العملية
   (مواد × متدربين × كل السجلات) وتتجمّد الصفحة في الشُعب الكبيرة. */
function enrRecIdx(sids){
  const want=new Set((sids||[]).map(x=>String(x)));
  const m=new Map();
  (allCourses||[]).forEach(c=>{
    const s=String(c.sid); if(!want.has(s))return;
    const k=s+'|'+normCode(c.code);
    const a=m.get(k); if(a)a.push(c); else m.set(k,[c]);
  });
  return m;
}
function enrStateIdx(idx,sid,code){
  return enrStateFromRecs(idx?idx.get(String(sid)+'|'+normCode(code)):null);
}
// اسم مختصر للعرض في التلميح
function enrShortName(sid){
  const s=(students||[]).find(x=>String(x.id)===String(sid));
  return s?String(s.name||sid).split(' ').slice(0,2).join(' '):String(sid);
}
/* 🎯 حالة المادة بالنسبة للمحددين وحدهم — هذا قلب العلّة: كانت الشارة
   تُحسب مرّة واحدة وقت الرسم على الشعبة كلها، فمادةٌ اجتازها المحدَّد
   بدرجة مرصودة تبقى «باقية · N يحتاجها» (وN هم غيره) فيظنّها لم تُدرَّس له. */
function enrSelState(code,sids,idx){
  const need=[],cur=[],ps=[];
  (sids||[]).forEach(sid=>{
    const st=enrStateIdx(idx,sid,code), nm=enrShortName(sid);
    if(st==='passed')ps.push(nm); else if(st==='current')cur.push(nm); else need.push(nm);
  });
  const cut=a=>a.slice(0,3).join('، ')+(a.length>3?' و'+(a.length-3)+' غيرهم':'');
  const tip=[need.length?'يحتاجها: '+cut(need):'',
             cur.length?'مسجّل حالياً: '+cut(cur):'',
             ps.length?'اجتازها: '+cut(ps):''].filter(Boolean).join(' · ');
  return {st:need.length?'remaining':(cur.length?'current':'done'),
          need:need.length,cur:cur.length,passed:ps.length,tip:tip};
}
/* شارة واحدة لمستويين: الشعبة كلها (of=0) أو المحددون (of=عددهم) */
function enrBadgeHTML(st,need,of){
  const B='font-size:10px;color:#fff;padding:2px 8px;border-radius:10px;font-weight:700;white-space:nowrap';
  const many=of>1;
  if(st==='done')    return '<span class="enr-badge" style="'+B+';background:#2ecc71">✓ '+(of?(many?'اجتازوها':'اجتازها'):'منتهية')+'</span>';
  if(st==='current') return '<span class="enr-badge" style="'+B+';background:#6ab8f7">▶ '+(of?(many?'مسجّلون فيها':'مسجّل فيها'):'حالية')+'</span>';
  const n=(of&&need<of)?' · '+need+' من '+of+' محدد':(need?' · '+need+' يحتاجها':'');
  return '<span class="enr-badge" style="'+B+';background:var(--muted)">باقية'+n+'</span>';
}
// تطبيع نص لمطابقة رموز المواد (أرقام + حروف عربي/لاتيني فقط)
function normTok(s){ return String(s||'').replace(/[^0-9\u0600-\u06FFa-zA-Z]/g,'').toLowerCase(); }
// هل اجتاز المتدرب (sid) المادة المطلوبة في نص المتطلب؟
function studentPassedPrereq(sid, prereq){
  if(!prereq||!String(prereq).trim())return true; // لا يوجد متطلب → مسموح
  // المواد التي أخذها المتدرب سابقاً ونجح فيها
  const passed=(allCourses||[]).filter(c=>String(c.sid)===String(sid)&&!isActive(c.status)&&!isFailed(c));
  // نفصل المتطلبات المتعددة (/ ، , ؛ +)
  // «/» و«،» و«,» = بدائل (يكفي أحدها) · «+» و« و » = شرط اجتماع (لازم كلها)
  const groups=String(prereq).split(/[\/،,؛]/).map(x=>x.trim()).filter(Boolean);
  if(!groups.length)return true;
  // يُعتبر مستوفياً إذا نجح في مادة تطابق أياً من المتطلبات
  // ⭐ مطابقة دقيقة: كل الأرقام الواردة في المتطلب لازم توجد، والاسم يُقارَن على حِدَة
  //    عن الرمز — المنطق القديم كان يدمجهما ويطابق بـincludes، فيعتبر «إلكترونيات 2»
  //    مستوفياً لمتطلب «إلكترونيات 1» لأن رمزها يحتوي الرقم 1.
  const onePart=(part)=>{
    const nums=(part.match(/\d+/g)||[]);
    const alpha=normTok(part.replace(/\d+/g,''));
    if(!nums.length&&!alpha)return true;
    return passed.some(pc=>{
      const codeN=normTok(pc.code), nameN=normTok(pc.course);
      // الرقم: يطابق رمز المادة أو اسمها كوحدة كاملة (وليس كجزء من رقم آخر)
      const numOK=nums.every(n=>{
        const re=new RegExp('(^|[^0-9])'+n+'([^0-9]|$)');
        return re.test(normTok(pc.code))||re.test(normTok(pc.course));
      });
      // الاسم: أحد الطرفين يحتوي الآخر (يسمح بـ«رياضيات» مقابل «الرياضيات»)
      const alphaOK=!alpha||(!!nameN&&(nameN.includes(alpha)||alpha.includes(nameN)))||(!!codeN&&codeN.includes(alpha));
      return numOK&&alphaOK;
    });
  };
  // يكفي أن تتحقّق مجموعة واحدة، لكن كل أجزاء المجموعة (المفصولة بـ+ أو و) لازم تتحقّق
  return groups.some(gp=>{
    const parts=gp.split(/\+|\sو\s/).map(x=>x.trim()).filter(Boolean);
    if(!parts.length)return true;
    return parts.every(onePart);
  });
}
/* قفل صناديق المواد وتحديث شاراتها حسب المتدربين المحددين
   — المتطلب السابق غير مستوفى ⇒ 🔒
   — المحددون كلهم اجتازوها أو مسجّلون فيها ⇒ لا شيء يُسجَّل، فتُقفل وتُعلَن
     «✓ اجتازها / ▶ مسجّل فيها» بدل «باقية» الكاذبة. وهذا يوافق ما يفعله
     enrollBatch أصلاً: يتخطّى passed وcurrent، فكان يقول «ما انسجّل شي». */
function applyPrereqLocks(){
  const sids=[...document.querySelectorAll('.enr-student-cb:checked')].map(c=>c.value);
  const idx=sids.length?enrRecIdx(sids):null;
  document.querySelectorAll('.enr-course-cb').forEach(cb=>{
    const code=(cb.value||'').split('|')[0];
    const cat=(catalog||[]).find(c=>normCode(c.code)===normCode(code));
    const prereq=cat?cat.prereq:'';
    const wrap=cb.closest('label');
    const old=wrap?wrap.querySelector('.prereq-lock'):null; if(old)old.remove();
    // 🎯 الشارة: على المحددين إن وُجدوا، وإلا تعود لحالة الشعبة المحفوظة
    let satisfied=false;
    if(wrap){
      const bd=wrap.querySelector('.enr-badge');
      if(bd){
        if(sids.length){
          const sel=enrSelState(code,sids,idx);
          bd.outerHTML=enrBadgeHTML(sel.st,sel.need,sids.length);
          satisfied=(sel.need===0);
          if(sel.tip)wrap.setAttribute('title',sel.tip); else wrap.removeAttribute('title');
        }else{
          bd.outerHTML=enrBadgeHTML(wrap.dataset.gst||'remaining',parseInt(wrap.dataset.gneed||'0',10)||0,0);
          wrap.removeAttribute('title');
        }
      }
    }
    let blocked=false, missing='';
    if(prereq && sids.length){
      // مقفلة إذا وُجد متدرب واحد على الأقل لم يستوفِ المتطلب
      for(const sid of sids){ if(!studentPassedPrereq(sid,prereq)){ blocked=true; missing=prereq; break; } }
    }
    cb.disabled=blocked||satisfied;
    if(cb.disabled)cb.checked=false;
    if(blocked){
      if(wrap){
        wrap.style.opacity='.55';
        const tag=document.createElement('span');
        tag.className='prereq-lock';
        tag.style.cssText='font-size:10px;background:rgba(231,76,60,.15);color:var(--acc-r);border:1px solid rgba(231,76,60,.35);border-radius:10px;padding:2px 8px;font-weight:700;white-space:nowrap';
        tag.textContent='🔒 المتطلب: '+missing;
        wrap.appendChild(tag);
      }
    }else if(wrap){ wrap.style.opacity=satisfied?'.6':''; }
  });
  /* ترويسة «المواد الباقية (8)» كانت تعدّ الشعبة كلها، فتناقض الشارات:
     ثماني مواد «متاحة للتسجيل» وستٌّ منها مقفلة لأن المحدَّد اجتازها.
     صارت تقول كم مادة تُفتح للمحددين فعلاً من أصل مواد الشعبة. */
  const hd=document.getElementById('enrAvailHead');
  if(hd){
    const tot=parseInt(hd.dataset.n||'0',10)||document.querySelectorAll('.enr-course-cb').length;
    if(!sids.length){ hd.textContent='🆕 المواد الباقية ('+tot+') — متاحة للتسجيل'; }
    else{
      const open=[...document.querySelectorAll('.enr-course-cb')].filter(c=>!c.disabled).length;
      hd.textContent=sids.length===1
        ? '🆕 متاح لـ'+enrShortName(sids[0])+': '+open+' من '+tot
        : '🆕 متاح للمحددين ('+sids.length+'): '+open+' من '+tot;
    }
  }
  updateEnrCountsRaw();
}
// تحديث العدّاد فقط (بدون إعادة استدعاء القفل لتفادي التكرار اللانهائي)
function updateEnrCountsRaw(){
  const cr=document.querySelectorAll('.enr-course-cb:checked').length;
  const ce=document.getElementById('crsCount');if(ce)ce.textContent='('+cr+' محدد)';
}
// ربط التحديث بأي تغيير في الصناديق
document.addEventListener('change',function(e){
  if(e.target&&(e.target.classList.contains('enr-student-cb')||e.target.classList.contains('enr-course-cb')))updateEnrCounts();
});
// التسجيل الجماعي: كل طالب محدد × كل مقرر محدد
// تنسيق عرض الفصل: القيم المخزّنة تبقى «ترم ...» لكن يُعرض للمستخدم «الفصل ...»
/* عرض اسم الفصل بصيغة واحدة مهما كُتب في الشيت.
   ⚠️ كانت تتعامل مع «ترم أول» وحدها، فبيانات مكتوبة «ترم2 نصف2 2025/2026»
   تظهر كما هي في شيت الكنترول وفي كل مكان — غير مفهومة ولا موحّدة. */
const _TORD={'1':'الأول','2':'الثاني','3':'الثالث','أول':'الأول','اول':'الأول','ثاني':'الثاني','ثان':'الثاني','ثالث':'الثالث'};
function fmtTerm(v){
  let t=String(v==null?'':v).trim();
  if(!t)return '';
  // صيغ مضغوطة: ترم2 · نصف2 · ت2ن1
  t=t.replace(/ترم\s*([123])/g,(m,d)=>'الفصل التدريبي '+_TORD[d])
     .replace(/نصف\s*([123])/g,(m,d)=>'النصف المجزأ '+_TORD[d])
     .replace(/(^|\s)ت([123])\s*ن([123])(?=\s|$|-)/g,(m,a,x,y)=>a+'الفصل التدريبي '+_TORD[x]+' · النصف المجزأ '+_TORD[y]);
  /* 📛 المصطلح المعتمد: «الفصل التدريبي الأول» و«النصف المجزأ الأول».
     ⚠️ العرض وحده يتغيّر — القيم المخزّنة في الشيت تبقى «ترم أول … ·
     النصف الأول» كما هي، وإلا ما طابقت السجلات القديمة عند إنهاء
     النصف وأرشفته ومطابقة مفاتيحه. */
  t=t.replace('ترم أول','الفصل التدريبي الأول')
     .replace('ترم ثاني','الفصل التدريبي الثاني')
     .replace('ترم ثالث','الفصل التدريبي الثالث')
     .replace('ترم صيفي','الفصل التدريبي الصيفي')
     .replace(/(^|\s)ترم(\s)/g,'$1الفصل التدريبي$2');
  // «النصف الأول» المجرّد يصير «النصف المجزأ الأول» — وبلا تكرار الصفة
  t=t.replace(/النصف\s+(?!المجزأ)(الأول|الاول|الثاني|الثالث)/g,'النصف المجزأ $1');
  // «الفصل التدريبي الأول-2026/2027» → «… 2026/2027»
  t=t.replace(/(الفصل التدريبي\s+[^\s-]+)-(?=\d{4})/,'$1 ');
  // فاصل واضح بين الفصل والنصف إذا جاءا متلاصقين
  t=t.replace(/(الفصل التدريبي\s+\S+)\s+(النصف\s+)/,'$1 · $2');
  // لا تتضاعف الصفة مهما مرّت الدالة على النص مرتين
  t=t.replace(/الفصل التدريبي التدريبي/g,'الفصل التدريبي')
     .replace(/النصف المجزأ المجزأ/g,'النصف المجزأ');
  return t.replace(/\s{2,}/g,' ').trim();
}
// إنهاء النصف المجزأ: تحويل كل مواده لسابق
/* 🏁 إنهاء نصف مجزأ — عملية لا رجعة فيها بضغطة واحدة، فتُعاين قبل التنفيذ.
   كانت الواجهة تعلن أرشفة غياب وتحاضير وطلبات لا يفعلها الخادم إطلاقاً —
   أزلناها وصرنا نعرض ما يحدث فعلاً: كم مادة ستُنهى، وكم منها بلا درجة. */
/* ============================================================
 * 📦 أرشفة النصف المجزأ — خطوة ثانية بعد الإنهاء
 * ------------------------------------------------------------
 * «إنهاء النصف» يحوّل المواد لـ«سابق» فقط؛ التحاضير والغياب اليومي
 * والطلبات المنتهية والدرجات التفصيلية تبقى في التبويبات الحيّة
 * فتكبر بلا حدّ. الأرشفة **تنقلها لا تحذفها** — تبقى للرجوع والطباعة.
 * عمليتان منفصلتان بقصد: لو وقفت إحداهما تعرف أين أنت.
 * ============================================================ */
const ARC_PARTS=[
  {k:'preps',   lbl:'تحاضير المدربين',     ico:'📚', note:'ما تاريخ درسه اليوم أو قبله · المستقبلي يبقى'},
  {k:'absence', lbl:'سجل الغياب اليومي',   ico:'🗂️', note:'جلسات هذا النصف وحده · نِسب الغياب تبقى في سجل المقررات'},
  {k:'requests',lbl:'الطلبات المنتهية',    ico:'📋', note:'المكتمل والمغلق والملغي · قيد المتابعة يبقى · الصيانة لا تُؤرشف'},
  {k:'details', lbl:'الدرجات التفصيلية',   ico:'📝', note:'بنود هذا النصف · المجموع النهائي يبقى في سجل المقررات'}
];
function arcPickedParts(){
  const o={}; let any=false;
  document.querySelectorAll('.arc-part:checked').forEach(c=>{o[c.value]=true;any=true;});
  return any?o:null;
}
function arcHalvesList(){
  /* الأنصاف المنتهية أولاً (هي المرشّحة للأرشفة) ثم الباقي */
  const m=new Map();
  (allCourses||[]).forEach(c=>{
    const h=String(c.half||'').trim(); if(!h||h==='غير محدد')return;
    const o=m.get(h)||{half:h,n:0,cur:0}; o.n++; if(isActive(c.status))o.cur++; m.set(h,o);
  });
  return [...m.values()].sort((a,b)=>(a.cur-b.cur)||String(a.half).localeCompare(String(b.half),'ar'));
}
function openArchiveHalf(preTerm){
  if(role!=='a'){showToast('الأرشفة من الإدارة','w');return;}
  const halves=arcHalvesList();
  if(!halves.length){showToast('ما فيه أنصاف مجزأة في سجل المقررات','w');return;}
  const sel=preTerm&&halves.some(h=>h.half===preTerm)?preTerm:(halves[0]||{}).half;
  document.getElementById('arcModal')?.remove();
  const ov=document.createElement('div');
  /* الصنف الصحيح modal-overlay: «overlay» وحدها بلا تنسيق إطلاقاً،
     فتنزل النافذة في ذيل الصفحة بلا تمركز ولا خلفية. */
  ov.className='modal-overlay'; ov.id='arcModal';
  ov.innerHTML=`<div class="modal" style="max-width:620px">
    <div class="modal-title"><span>📦 أرشفة النصف المجزأ</span>
      <button class="modal-close" onclick="document.getElementById('arcModal').remove()">✕</button></div>
    <div style="font-size:12.5px;color:var(--muted);margin-bottom:12px">تُنقل بيانات النصف المنتهي إلى تبويبات أرشيف — <b>لا تُحذف</b>، وتقدر ترجع لها وتطبعها من «📦 الأرشيف». الهدف: يخفّ النظام ويصير أسرع.</div>
    <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:5px">النصف المجزأ</label>
    <select id="arcTerm" aria-label="النصف المجزأ" title="النصف المجزأ" onchange="arcPreview()" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:9px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px;margin-bottom:14px">
      ${halves.map(h=>`<option value="${escAttr(h.half)}"${h.half===sel?' selected':''}>${esc(fmtTerm(String(h.half).replace(/-/g,' ')))} — ${h.n} مادة${h.cur?` · ⚠️ ${h.cur} ما زالت حالية`:' · منتهٍ'}</option>`).join('')}
    </select>
    <div style="display:grid;gap:7px;margin-bottom:12px">
      ${ARC_PARTS.map(x=>`<label class="prt-row" style="margin:0"><input type="checkbox" class="arc-part" value="${escAttr(x.k)}" checked onchange="arcPreview()">
        <span style="flex:1"><b>${x.ico} ${esc(x.lbl)}</b><div style="font-size:11px;color:var(--muted);font-weight:400">${esc(x.note)}</div></span>
        <span class="arc-n" data-k="${escAttr(x.k)}" style="font-size:12px;font-weight:800;color:var(--acc-b);min-width:58px;text-align:left">…</span></label>`).join('')}
    </div>
    <div id="arcMsg" style="font-size:12px;margin-bottom:12px;color:var(--muted)">جاري المعاينة…</div>
    <div style="display:flex;gap:9px">
      <button class="btn btn-out" style="flex:1" onclick="document.getElementById('arcModal').remove()">إلغاء</button>
      <button class="btn btn-b" id="arcGo" style="flex:2" disabled onclick="runArchiveHalf()">📦 أرشف الآن</button>
    </div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click',e=>{ if(e.target===ov)ov.remove(); });
  arcPreview();
}
let _arcPv=null;
async function arcPreview(){
  const term=document.getElementById('arcTerm')?.value||'';
  const msg=document.getElementById('arcMsg'), go=document.getElementById('arcGo');
  _arcPv=null; if(go)go.disabled=true;
  document.querySelectorAll('.arc-n').forEach(x=>x.textContent='…');
  if(!term){ if(msg)msg.textContent='اختر نصفاً'; return; }
  if(msg){msg.style.color='var(--muted)';msg.textContent='جاري المعاينة…';}
  const parts=arcPickedParts();
  if(!parts){ if(msg){msg.style.color='var(--acc-y)';msg.textContent='اختر جزءاً واحداً على الأقل';} return; }
  const r=await callWrite('archiveHalf',{records:[{term,dry:true,parts}]},{dry:true}).catch(()=>null);
  if(!r||r.status!=='ok'){
    if(msg){msg.style.color='var(--acc-r)';msg.textContent='تعذّرت المعاينة: '+attErrMsg(r&&r.msg,r&&r.hint);}
    return;
  }
  _arcPv=r;
  let tot=0;
  ARC_PARTS.forEach(x=>{
    const el=document.querySelector('.arc-n[data-k="'+x.k+'"]'); if(!el)return;
    const p=(r.parts||{})[x.k];
    if(!p){el.textContent='—';return;}
    if(p.missing){el.textContent='لا تبويب';el.style.color='var(--muted)';return;}
    tot+=p.moved; el.textContent=p.moved+' صف'; el.style.color=p.moved?'var(--acc-b)':'var(--muted)';
  });
  if(r.curInHalf>0){
    if(msg){msg.style.color='var(--acc-r)';
      msg.innerHTML='⚠️ هذا النصف ما زال فيه <b>'+r.curInHalf+'</b> مادة «حالي» — أنهِ النصف أولاً من «🏁 إنهاء النصف المجزأ» ثم أرشفه.';}
    return;
  }
  if(!tot){ if(msg){msg.style.color='var(--acc-g)';msg.textContent='✅ ما فيه صفوف للأرشفة في هذا النصف — مؤرشف سلفاً أو فاضٍ.';} return; }
  if(msg){msg.style.color='var(--text)';
    msg.innerHTML='سيُنقل <b>'+tot+'</b> صفاً إلى الأرشيف. تقدر ترجع لها من «📦 الأرشيف» في أي وقت.';}
  if(go)go.disabled=false;
}
async function runArchiveHalf(){
  const term=document.getElementById('arcTerm')?.value||'';
  const parts=arcPickedParts();
  if(!term||!parts||!_arcPv){showToast('أعد المعاينة أولاً','w');return;}
  const tot=Object.values(_arcPv.parts||{}).reduce((a,p)=>a+((p&&p.moved)||0),0);
  if(!confirm('أرشفة «'+fmtTerm(String(term).replace(/-/g,' '))+'»\n\nسيُنقل '+tot+' صفاً إلى تبويبات الأرشيف.\nلا شيء يُحذف — وتقدر تستعرضها من «📦 الأرشيف».\n\nمتابعة؟'))return;
  const go=document.getElementById('arcGo'); if(go){go.disabled=true;go.textContent='⏳ جاري الأرشفة…';}
  showToast('جاري أرشفة النصف — لا تغلق الصفحة','i');
  const r=await callWrite('archiveHalf',{records:[{term,parts}]},{tries:2}).catch(()=>null);
  if(!r||r.status!=='ok'){
    showToast('❌ تعذّرت الأرشفة: '+attErrMsg(r&&r.msg,r&&r.hint),'e');
    if(go){go.disabled=false;go.textContent='📦 أرشف الآن';}
    return;
  }
  const lines=ARC_PARTS.filter(x=>(r.parts||{})[x.k]&&r.parts[x.k].moved)
    .map(x=>x.ico+' '+x.lbl+': '+r.parts[x.k].moved);
  document.getElementById('arcModal')?.remove();
  showToast('✅ تمت الأرشفة — '+(lines.join(' · ')||'ما فيه صفوف'),'s');
  try{ await loadAdmin(); }catch(_){}
  try{ const act=document.querySelector('#sidebar .sitem.active');
    if(act&&act.id)showAPage(act.id.replace('sn-',''),act); }catch(_){}
}
window.openArchiveHalf=openArchiveHalf;window.arcPreview=arcPreview;window.runArchiveHalf=runArchiveHalf;

/* ============================================================
 * 📦 الأرشيف — الرجوع لما أُرشف
 * ============================================================ */
const ARC_VIEW=[
  /* ⚠️ أضيف عمود «الترم» لتحضير الدروس، فصار «النصف المؤرشف» في العمود U (20)
     لا T (19). صفوفٌ أُرشفت قبل ذلك ما زال نصفها في 19 — fb يقرأ الاثنين. */
  {k:'preps',   tab:'أرشيف التحاضير',           range:'أرشيف التحاضير!A:V',           lbl:'تحاضير المدربين', ico:'📚',
   cols:[{i:2,h:'المدرب'},{i:3,h:'المادة'},{i:5,h:'الصف'},{i:6,h:'التاريخ'},{i:7,h:'الحصة'},{i:8,h:'الموضوع'}], termCol:20, fb:19},
  {k:'absence', tab:'أرشيف الغياب',             range:'أرشيف الغياب!A:J',             lbl:'سجل الغياب',     ico:'🗂️',
   cols:[{i:0,h:'الرقم'},{i:1,h:'الاسم'},{i:2,h:'المادة'},{i:4,h:'الشعبة'},{i:5,h:'التاريخ'},{i:6,h:'الحالة'}], termCol:8},
  /* ⚠️ «طلبات الخدمات» اتسعت إلى ٣٠ عموداً (A:AD)، والأرشفة تُلحق عمودَي
     «النصف المؤرشف» و«تاريخ الأرشفة» بعد آخر عمود — فصار النصف في AE (30)
     لا U (20). والصفوف التي أُرشفت قبل الاتساع ما زال نصفها في 20، فـfb
     يقرأ الاثنين (arcTermAt تختار ما يشبه الترم). */
  {k:'requests',tab:'أرشيف الطلبات',            range:'أرشيف الطلبات!A:AH',           lbl:'الطلبات',        ico:'📋',
   cols:[{i:0,h:'رقم الطلب'},{i:2,h:'الاسم'},{i:4,h:'النوع'},{i:6,h:'التاريخ'},{i:9,h:'الحالة'}], termCol:30, fb:20},
  {k:'details', tab:'أرشيف الدرجات التفصيلية',  range:'أرشيف الدرجات التفصيلية!A:G',  lbl:'الدرجات التفصيلية', ico:'📝',
   cols:[{i:0,h:'مفتاح الطالب'},{i:1,h:'رمز المادة'},{i:2,h:'البند'},{i:3,h:'الدرجة'}], termCol:5}
];
let ARCHIVE={};            // {k:[rows...]} بلا ترويسة
async function loadArchive(force){
  if(ARCHIVE._at && !force && (Date.now()-ARCHIVE._at)<120000) return ARCHIVE;
  const out={_at:Date.now()};
  for(const v of ARC_VIEW){
    const rows=await fetchSheet(v.range).catch(()=>[]);
    out[v.k]=rows.length>1?rows.slice(1):[];
  }
  ARCHIVE=out; return ARCHIVE;
}
/* نصف الصف المؤرشف — مع الرجوع للعمود القديم لصفوف أُرشفت قبل التحديث */
function arcTermAt(r,v){
  const at=i=>String(r[i]==null?'':r[i]).trim();
  /* ⚠️ لا يكفي «إن كان فارغاً خذ السابق»: الصف المؤرشف بالشكل القديم
     (١٩ عموداً) يضع «تاريخ الأرشفة» في موضع «النصف» الجديد — فيصير
     النصف تاريخاً ولا يُطابق شيئاً. نميّز بالشكل لا بالفراغ. */
  const looksTerm=t=>!!t&&(/ترم|نصف/.test(t)||/\d{4}\s*\/\s*\d{2,4}/.test(t));
  const t=at(v.termCol);
  if(looksTerm(t))return t;
  if(v.fb!=null){ const f=at(v.fb); if(looksTerm(f))return f; }
  return t||(v.fb!=null?at(v.fb):'');
}
function arcTermsOf(a){
  const m=new Map();
  ARC_VIEW.forEach(v=>{ (a[v.k]||[]).forEach(r=>{
    const t=arcTermAt(r,v); if(!t)return;
    const o=m.get(t)||{term:t,n:0}; o.n++; m.set(t,o); }); });
  /* ⚠️ الترتيب النصّي يضع «ترم ثاني-2025/2026» قبل «ترم أول-2026/2027»،
     فيفتح الأرشيف على أقدم نصف لا أحدثه. الترتيب بالسنة ثم الترم ثم النصف. */
  return [...m.values()].sort((x,y)=>termSortKey(y.term).localeCompare(termSortKey(x.term)));
}
async function openArchiveBrowser(preTerm){
  document.getElementById('arcViewModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='arcViewModal';
  ov.innerHTML=`<div class="modal" style="max-width:900px"><div class="modal-title"><span>📦 الأرشيف</span>
    <button class="modal-close" onclick="document.getElementById('arcViewModal').remove()">✕</button></div>
    <div class="empty"><div class="empty-icon">⏳</div>جاري تحميل الأرشيف…</div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click',e=>{ if(e.target===ov)ov.remove(); });
  const a=await loadArchive(true).catch(()=>({}));
  const terms=arcTermsOf(a);
  if(!terms.length){
    ov.querySelector('.modal').innerHTML=`<div class="modal-title"><span>📦 الأرشيف</span>
      <button class="modal-close" onclick="document.getElementById('arcViewModal').remove()">✕</button></div>
      <div class="empty"><div class="empty-icon">📭</div>ما فيه شيء مؤرشف بعد
      <div style="font-size:12px;margin-top:8px">تظهر هنا بيانات كل نصف بعد «📦 أرشفة النصف»</div></div>`;
    return;
  }
  window._arcT=(preTerm&&terms.some(t=>t.term===preTerm))?preTerm:terms[0].term;
  window._arcV=window._arcV||'preps';
  window._arcTerms=terms;
  arcRender();
}
function arcRender(){
  const ov=document.getElementById('arcViewModal'); if(!ov)return;
  const terms=window._arcTerms||[], t=window._arcT, k=window._arcV||'preps';
  const v=ARC_VIEW.find(x=>x.k===k)||ARC_VIEW[0];
  const rowsOf=vv=>(ARCHIVE[vv.k]||[]).filter(r=>arcTermAt(r,vv)===t);
  const rows=rowsOf(v);
  ov.querySelector('.modal').innerHTML=`<div class="modal-title"><span>📦 الأرشيف</span>
    <button class="modal-close" onclick="document.getElementById('arcViewModal').remove()">✕</button></div>
    <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:5px">النصف المؤرشف</label>
    <select id="arcVT" aria-label="النصف المؤرشف" title="النصف المؤرشف" onchange="window._arcT=this.value;arcRender()" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:9px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px;margin-bottom:12px">
      ${terms.map(x=>`<option value="${escAttr(x.term)}"${x.term===t?' selected':''}>${esc(fmtTerm(String(x.term).replace(/-/g,' ')))} — ${x.n} صف</option>`).join('')}
    </select>
    <div class="pg-tabs" role="tablist">${ARC_VIEW.map(x=>`<button class="pg-tab${x.k===k?' on':''}" role="tab" aria-selected="${x.k===k?'true':'false'}" onclick="window._arcV='${jsq(x.k)}';arcRender()"><span>${x.ico}</span><span>${esc(x.lbl)}</span><span class="pg-tab-n">${rowsOf(x).length}</span></button>`).join('')}</div>
    <div data-listwrap>
      ${searchBoxHTML('ابحث في الأرشيف…')}
      <div class="gtable" style="max-height:50vh;overflow:auto"><table>
        <thead><tr>${v.cols.map(c=>`<th>${esc(c.h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.length?rows.map(r=>`<tr>${v.cols.map(c=>`<td>${esc(String(r[c.i]==null?'':r[c.i]))}</td>`).join('')}</tr>`).join('')
          :`<tr data-empty><td colspan="${v.cols.length}" style="text-align:center;color:var(--muted)">ما فيه صفوف في هذا الجزء لهذا النصف</td></tr>`}</tbody>
      </table></div></div>
    <div style="font-size:11.5px;color:var(--muted);margin-top:10px">💡 الأرشيف للقراءة والطباعة — البيانات محفوظة في تبويبات «أرشيف …» داخل ملف Google Sheets نفسه، ويقدر شيت الكنترول يقرأ منها.</div>`;
}
window.openArchiveBrowser=openArchiveBrowser;window.arcRender=arcRender;window.loadArchive=loadArchive;
window.arcTermAt=arcTermAt;window.arcTermsOf=arcTermsOf;

/* ============================================================
 * 🔎 مختار النصف — «أروح لأي نصف وأشوف كل ما يخصّه»
 * ------------------------------------------------------------
 * النصف يُكتب في الورقة نصّاً واحداً: «ترم أول-2026/2027 · النصف الأول».
 * هنا نفكّه إلى سنة وترم ونصف ليُرتَّب ويُبحث فيه، ونجمع كل الأنصاف
 * المعروفة: الجارية (المقررات والغياب والتحاضير) والمؤرشفة.
 * ============================================================ */
function termParts(t){
  const raw=String(t==null?'':t).trim();
  const flat=raw.replace(/-/g,' ').replace(/\s+/g,' ');
  const year=(flat.match(/(\d{4}\s*\/\s*\d{2,4})/)||[])[1];
  const ord=x=>/ثالث/.test(x)?'3':/ثان/.test(x)?'2':/أول|اول/.test(x)?'1':(x.match(/\d/)||[''])[0];
  const half=(flat.match(/النصف\s*([^\s·]+)/)||[])[1]||'';
  const term=(flat.match(/ترم\s*([^\s·]+)/)||[])[1]||'';
  return {raw, year:(year||'').replace(/\s+/g,''), term:ord(term), half:ord(half),
          lbl:fmtTerm(flat)};
}
/* ترتيب تنازلي: الأحدث سنةً ثم ترماً ثم نصفاً */
/* تسمية مختصرة للنصف — «ف١ن١ 2026/2027».
   ⚠️ التسمية الكاملة «الفصل التدريبي الأول 2026/2027 · النصف المجزأ الأول»
   تتجاوز ٢٣٠px فتفيض من بطاقة المادة على الجوال. الكاملة تبقى في title. */
const AR_D_=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
function termShort(t){
  const p=termParts(t);
  const d=v=>String(v||'').replace(/\d/g,x=>AR_D_[+x]);
  const bits=[];
  if(p.term)bits.push('ف'+d(p.term));
  if(p.half)bits.push('ن'+d(p.half));
  const head=bits.join('');
  return (head?head+' ':'')+(p.year||'')||p.lbl||String(t||'');
}
window.termShort=termShort;
function termSortKey(t){
  const p=termParts(t);
  const y=(p.year.match(/^(\d{4})/)||['','0000'])[1];
  return y+'·'+(p.term||'0')+'·'+(p.half||'0');
}
/* كل الأنصاف المعروفة للنظام — جارية ومؤرشفة */
function allHalves(){
  const m=new Map();
  const add=(t,k)=>{
    const raw=String(t==null?'':t).trim();
    if(!raw||raw==='غير محدد')return;
    const key=termKeyOf(raw);
    const o=m.get(key)||{raw,live:false,arc:false,n:0};
    o[k]=true; o.n++; if(!o.raw)o.raw=raw; m.set(key,o);
  };
  (allCourses||[]).forEach(c=>add(c.half,'live'));
  (typeof courses!=='undefined'?courses:[]).forEach(c=>add(c.half,'live'));
  if(role==='t')(students||[]).forEach(c=>add(c.half,'live'));
  if(typeof absenceRows!=='undefined'&&Array.isArray(absenceRows))
    for(let i=1;i<absenceRows.length;i++)add(absenceRows[i][7],'live');
  (lessonPreps||[]).forEach(p=>add(p.term,'live'));
  ARC_VIEW.forEach(v=>(ARCHIVE[v.k]||[]).forEach(r=>add(arcTermAt(r,v),'arc')));
  return [...m.values()].sort((a,b)=>termSortKey(b.raw).localeCompare(termSortKey(a.raw)));
}
/* قائمة مجمّعة بالسنة — «من يوم ما اختاره أشوف كل شي يخص هذا النصف» */
function halfPickerHTML(id,cur,onchange,allLbl,allVal){
  const hs=allHalves();
  if(!hs.length)return '';
  /* ⚠️ القيمة الفارغة صارت تعني «النصف الجاري» لا «الكل» — فخيار الكل
     يحتاج قيمةً صريحة، وإلا عاد اختياره إلى الجاري بصمت. */
  const AV=(allVal==null)?'':String(allVal);
  const byYear=new Map();
  hs.forEach(h=>{ const y=termParts(h.raw).year||'بلا سنة';
    (byYear.get(y)||byYear.set(y,[]).get(y)).push(h); });
  const opt=h=>`<option value="${escAttr(h.raw)}"${termKeyOf(h.raw)===termKeyOf(cur||'')?' selected':''}>`
    +`${esc(termParts(h.raw).lbl)}${h.arc&&!h.live?' — 📦 مؤرشف':''}</option>`;
  const groups=[...byYear.entries()].map(([y,list])=>
    `<optgroup label="${escAttr(y)}">${list.map(opt).join('')}</optgroup>`).join('');
  return `<div class="half-pick">
    <label for="${escAttr(id)}">🔎 النصف المجزأ</label>
    <select id="${escAttr(id)}" onchange="${onchange}">
      <option value="${escAttr(AV)}"${String(cur||'')===AV?' selected':''}>${esc(allLbl||'كل الأنصاف')}</option>${groups}
    </select>
  </div>`;
}
function trkHalfSet(v){
  window._trkHalf=String(v||'');
  showAPage('attlog',document.getElementById('sn-attlog'));
}
window.termParts=termParts;window.termSortKey=termSortKey;window.allHalves=allHalves;
window.halfPickerHTML=halfPickerHTML;window.trkHalfSet=trkHalfSet;

/* 📦 تبويب «المؤرشف» داخل متابعة التدريب — بدل نافذة الصيانة.
   يُحمّل الأرشيف أول مرة فقط ثم يرسم نفسه. */
function trkArchivePage(){
  if(!ARCHIVE._at){
    setTimeout(()=>{ loadArchive(true).then(()=>{
      if((window._trkTab||'')==='arc')showAPage('attlog',document.getElementById('sn-attlog'));
    }).catch(()=>{
      const el=document.getElementById('trkArcBody');
      if(el)el.innerHTML='<div class="empty"><div class="empty-icon">⚠️</div>تعذّر تحميل الأرشيف — تأكد من نشر الخادم</div>';
    }); },30);
    return `<div id="trkArcBody" class="empty"><div class="empty-icon">⏳</div>جاري تحميل الأرشيف…</div>`;
  }
  const h=trkHalf();
  const terms=arcTermsOf(ARCHIVE);
  if(!terms.length)
    return `<div class="empty"><div class="empty-icon">📭</div>ما فيه شيء مؤرشف بعد
      <div style="font-size:12px;color:var(--muted);margin-top:8px">بعد إنهاء النصف، أرشفه من «الصيانة ← 📦 أرشفة النصف» فتنتقل تحاضيره وغيابه وطلباته هنا</div></div>`;
  // النصف المختار من فوق الصفحة، وإلا أحدث نصف مؤرشف
  const t=(h&&terms.some(x=>termKeyOf(x.term)===termKeyOf(h)))?terms.find(x=>termKeyOf(x.term)===termKeyOf(h)).term
         :(h?'':terms[0].term);
  if(h&&!t)
    return `<div class="alert ab"><span class="aicon">📭</span>«${esc(termParts(h).lbl)}» ما أُرشف بعد — بياناته ما زالت في التبويبين الآخرين</div>`;
  const k=window._arcV||'preps';
  const v=ARC_VIEW.find(x=>x.k===k)||ARC_VIEW[0];
  const rowsOf=vv=>(ARCHIVE[vv.k]||[]).filter(r=>arcTermAt(r,vv)===t);
  const rows=rowsOf(v);
  return `<div class="alert as" style="margin-bottom:12px"><span class="aicon">📦</span>
      <div><b>${esc(termParts(t).lbl)}</b> — مؤرشف
      <div style="font-size:11.5px;color:var(--muted);margin-top:3px">للقراءة والطباعة · البيانات في تبويبات «أرشيف …» داخل ملف Google Sheets</div></div>
      <button class="btn btn-out btn-sm" onclick="loadArchive(true).then(()=>showAPage('attlog',document.getElementById('sn-attlog')))">🔄 تحديث</button></div>
    <div class="pg-tabs" role="tablist">${ARC_VIEW.map(x=>`<button class="pg-tab${x.k===k?' on':''}" role="tab" aria-selected="${x.k===k?'true':'false'}" onclick="window._arcV='${jsq(x.k)}';showAPage('attlog',document.getElementById('sn-attlog'))"><span>${x.ico}</span><span>${esc(x.lbl)}</span><span class="pg-tab-n">${rowsOf(x).length}</span></button>`).join('')}</div>
    <div data-listwrap>
      ${searchBoxHTML('ابحث في المؤرشف…')}
      <div class="gtable"><table>
        <thead><tr>${v.cols.map(c=>`<th>${esc(c.h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.length?rows.map(r=>`<tr>${v.cols.map(c=>`<td>${esc(String(r[c.i]==null?'':r[c.i]))}</td>`).join('')}</tr>`).join('')
          :`<tr data-empty><td colspan="${v.cols.length}" style="text-align:center;color:var(--muted)">ما فيه صفوف في هذا الجزء لهذا النصف</td></tr>`}</tbody>
      </table></div></div>`;
}
window.trkArchivePage=trkArchivePage;

/* 🔗 ربط التحاضير القديمة بأنصافها — معاينة ثم تنفيذ.
   التحاضير المكتوبة قبل وجود عمود «الترم» لا نصف لها، فلا تُؤرشف
   ولا تظهر عند اختيار نصف. هذا يملأها من سجل المقررات. */
async function linkPrepTerms(){
  if(role!=='a'){showToast('هذا الإجراء للإدارة','w');return;}
  showToast('جاري فحص التحاضير...','i');
  let pv=null;
  try{ pv=await callWrite('linkPrepTerms',{records:[{dry:true}]},{dry:true}); }catch(e){ pv=null; }
  const rp=pv&&pv.report;
  if(!pv||(pv.status&&pv.status!=='ok')||!rp){
    showToast('تعذّر الفحص — تأكد من نشر نسخة الخادم الجديدة','e'); return;
  }
  if(rp.missing){ showToast('تبويب «تحضير الدروس» غير موجود','w'); return; }
  if(!rp.total){ showToast('ما فيه تحاضير مسجّلة','w'); return; }
  if(!rp.linked){
    showToast(rp.already===rp.total
      ? `✅ كل التحاضير (${rp.total}) مربوطة بأنصافها أصلاً`
      : `ما قدرت أربط أياً من ${rp.failed} تحضيراً — أسماء موادها لا تطابق سجل المقررات`,
      rp.already===rp.total?'s':'w');
    return;
  }
  const lines=['🔗 ربط التحاضير بأنصافها','',
    `• ${rp.linked} تحضيراً سيُربط بنصفه`,
    rp.already?`• ${rp.already} مربوطة أصلاً — لن تتغيّر`:'',
    rp.failed?`• ${rp.failed} تعذّر ربطها (المادة غير موجودة في سجل المقررات، أو موجودة في أكثر من نصف)`:'',
    '',
    ...(rp.terms||[]).slice(0,8).map(x=>`   ${termParts(x.term).lbl} — ${x.n}`),
    rp.failed&&(rp.misses||[]).length?'\nتعذّر ربط مثل: '+rp.misses.join('، '):'',
    '','يُكتب الترم في عمود جديد ولا يُمسّ شيء آخر. متابعة؟'
  ].filter(Boolean);
  if(!confirm(lines.join('\n')))return;
  showToast('جاري الربط...','i');
  let res=null;
  try{ res=await callWrite('linkPrepTerms',{records:[{}]},{tries:2}); }catch(e){ res=null; }
  const rr=res&&res.report;
  if(!res||(res.status&&res.status!=='ok')||!rr){ showToast('تعذّر الربط — حاول مرة أخرى','e'); return; }
  showToast(`✅ رُبط ${rr.linked} تحضيراً بأنصافه`+(rr.failed?` · ${rr.failed} تعذّر`:''),'s');
  try{ await loadLessonPreps(); }catch(e){}
  try{ saveDataSnapshot(); }catch(e){}
  try{ const act=document.querySelector('#sidebar .sitem.active');
    if(act&&act.id)showAPage(act.id.replace('sn-',''),act); }catch(e){}
}
window.linkPrepTerms=linkPrepTerms;

/* 🔗 ربط الطلبات القديمة بأنصافها — نفس فكرة التحاضير.
   الطلب الجديد يحمل ترمه منذ إنشائه؛ أما ما سبق عمود الترم فبلا نصف،
   فلا يُؤرشف مع نصفه ولا يرشّحه المختار. هذا يملأه مرة واحدة. */
async function linkReqTerms(){
  if(role!=='a'){showToast('هذا الإجراء للإدارة','w');return;}
  showToast('جاري فحص الطلبات...','i');
  let pv=null;
  try{ pv=await callWrite('linkReqTerms',{records:[{dry:true}]},{dry:true}); }catch(e){ pv=null; }
  const rp=pv&&pv.report;
  if(!pv||(pv.status&&pv.status!=='ok')||!rp){
    showToast('تعذّر الفحص — تأكد من نشر نسخة الخادم الجديدة','e'); return;
  }
  if(rp.missing){ showToast('تبويب «طلبات الخدمات» غير موجود','w'); return; }
  if(!rp.total){ showToast('ما فيه طلبات مسجّلة','w'); return; }
  if(!rp.linked){
    showToast(rp.already===rp.total
      ? `✅ كل الطلبات (${rp.total}) مربوطة بأنصافها أصلاً`
      : `ما قدرت أربط أياً من ${rp.failed} طلباً — ما لقيت لأصحابها مواد في سجل المقررات`,
      rp.already===rp.total?'s':'w');
    return;
  }
  const lines=['🔗 ربط الطلبات بأنصافها','',
    `• ${rp.linked} طلباً سيُربط بنصفه`,
    rp.already?`• ${rp.already} مربوطة أصلاً — لن تتغيّر`:'',
    rp.failed?`• ${rp.failed} تعذّر ربطها (صاحب الطلب بلا مواد، أو مواده في أكثر من نصف)`:'',
    '',
    ...(rp.terms||[]).slice(0,8).map(x=>`   ${termParts(x.term).lbl} — ${x.n}`),
    rp.failed&&(rp.misses||[]).length?'\nتعذّر ربط مثل: '+rp.misses.join('، '):'',
    '','يُكتب الترم في عمود جديد ولا يُمسّ شيء آخر. متابعة؟'
  ].filter(Boolean);
  if(!confirm(lines.join('\n')))return;
  showToast('جاري الربط...','i');
  let res=null;
  try{ res=await callWrite('linkReqTerms',{records:[{}]},{tries:2}); }catch(e){ res=null; }
  const rr=res&&res.report;
  if(!res||(res.status&&res.status!=='ok')||!rr){ showToast('تعذّر الربط — حاول مرة أخرى','e'); return; }
  showToast(`✅ رُبط ${rr.linked} طلباً بأنصافه`+(rr.failed?` · ${rr.failed} تعذّر`:''),'s');
  try{ await loadRequests(); }catch(e){}
  try{ saveDataSnapshot(); }catch(e){}
  try{ const act=document.querySelector('#sidebar .sitem.active');
    if(act&&act.id)showAPage(act.id.replace('sn-',''),act); }catch(e){}
}
window.linkReqTerms=linkReqTerms;

async function endTerm(){
  const term=document.getElementById('endTermSel')?.value;
  if(!term){showToast('اختر النصف المجزأ','w');return;}
  const termLbl=fmtTerm(String(term).replace(/-/g,' '));
  showToast('جاري فحص النصف قبل إنهائه...','i');
  // ① معاينة: الخادم يحسب بلا أن يغيّر شيئاً
  let pv=null;
  try{ pv=await jsonpCall({action:'endTerm',data:JSON.stringify([{term,dry:true}])}); }catch(_){}
  if(!pv||pv.status!=='ok'){
    showToast('تعذّر فحص النصف — تأكد من نشر نسخة الخادم الجديدة','e'); return;
  }
  if(!pv.willEnd){
    showToast(`ℹ️ ما فيه مواد جارية في «${termLbl}»`+(pv.already?` — ${pv.already} منتهية أصلاً`:''),'w');
    return;
  }
  const who=(pv.who||[]).join('، ');
  const hv=pv.halves||[];
  const lines=[`⚠️ إنهاء النصف المجزأ: ${termLbl}`,'',
    `• ${pv.willEnd} مادة جارية ستتحول إلى «سابق»`];
  // مفتاح يشمل أكثر من نصف = ينهيها كلها. لا يحدث بصمت.
  if(hv.length>1)lines.push('',
    `🔴 هذا الاختيار يشمل ${hv.length} أنصاف وليس نصفاً واحداً:`,
    ...hv.slice(0,4).map(x=>`   — ${fmtTerm(String(x).replace(/-/g,' '))}`),
    hv.length>4?`   — و${hv.length-4} غيرها`:'',
    '   ستنتهي كلها معاً.');
  if(pv.already)  lines.push(`• ${pv.already} مادة منتهية أصلاً — لن تتأثر`);
  if(pv.ungraded) lines.push('',
    `🔴 ${pv.ungraded} منها بلا درجة مرصودة — ستُحفظ سابقة بصفر`,
    who?`   مثل: ${who}${pv.ungraded>(pv.who||[]).length?' وغيرهم':''}`:'',
    '   ارصد درجاتهم أولاً؛ الغياب لا يقفل الرصد ولا يصفّر الدرجة.');
  lines.push('','هذه العملية لا رجعة فيها. متابعة؟');
  if(!confirm(lines.filter(x=>x!==undefined).join('\n')))return;
  showToast('جاري إنهاء النصف المجزأ...','i');
  try{
    const res=await jsonpCall({action:'endTerm',data:JSON.stringify([{term}])});
    if(!res||res.status!=='ok'){
      showToast('❌ تعذّر الإنهاء'+(res&&res.hint?' — '+res.hint:''),'e'); return;
    }
    const n=res.updated||0;
    showToast(`✅ تم إنهاء «${termLbl}» — ${n} مادة إلى سابق`
      +(res.ungraded?` · ${res.ungraded} بلا درجة`:''),'s');
    if(res.ungraded)setTimeout(()=>showToast(
      `ℹ️ ${res.ungraded} مادة حُفِظت بلا درجة — تلقاها في «تسجيل جماعي» بوسم «بلا درجة مرصودة» لو احتجت إعادتها`,'i'),1600);
    loadAdmin().then(()=>showAPage('manage_courses',document.getElementById('sn-manage_courses'))).catch(()=>{});
  }catch(e){
    showToast('⚠️ انقطع الردّ أثناء الإنهاء — نحدّث البيانات، تأكد من حالة المواد قبل الإعادة','w');
    window._dirtySync=true; scheduleAutoRefresh_(1500);
  }
}
window.endTerm=endTerm;

// إخفاء النصف المجزأ للترم الصيفي (ما ينقسم)، وإظهاره للتروم العادية
function toggleHalfField(){
  const term=document.getElementById('enr_term')?.value||'';
  const wrap=document.getElementById('halfFieldWrap');
  if(!wrap)return;
  const isSummer=term.includes('صيفي');
  wrap.style.display=isSummer?'none':'';
}
window.toggleHalfField=toggleHalfField;

async function enrollBatch(){
  const sids=[...document.querySelectorAll('.enr-student-cb:checked')].map(c=>c.value);
  const crs=[...document.querySelectorAll('.enr-course-cb:checked')].map(c=>c.value);
  const trainer=document.getElementById('enr_trainer')?.value||'';
  const term=document.getElementById('enr_term')?.value||'';
  // الترم الصيفي ما له نصف مجزأ
  const half=term.includes('صيفي')?'':(document.getElementById('enr_half')?.value||'');
  if(!sids.length){showToast('اختر متدرباً واحداً على الأقل','w');return;}
  if(!crs.length){
    /* لا يكفي «اختر مقرراً»: لو كانت كل المواد مقفلة على المحددين فالسبب
       أنهم اجتازوها أو مسجّلون فيها أو ينقصهم متطلب — نقوله بدل ما يبحث. */
    const all=[...document.querySelectorAll('.enr-course-cb')];
    const open=all.filter(c=>!c.disabled).length;
    if(all.length&&!open){
      const who=sids.length===1?enrShortName(sids[0]):(sids.length+' محددين');
      showToast('⚠️ ما فيه مادة متاحة لـ'+who+' — كل المواد الباقية إمّا اجتازها أو مسجّل فيها أو ينقصه متطلبها','w');
    }else showToast('اختر مقرراً واحداً على الأقل'+(open?' من المواد المتاحة ('+open+')':''),'w');
    return;
  }
  /* 🔐 بلا مدرّب يصير السجل بلا صاحب: ما يظهر لأحد في التحضير ولا يقدر أحد
     يرصد درجاته — وهي نفس الورطة التي تُشخَّص لاحقاً بـ«فحص مادة». نمنعها هنا. */
  if(!String(trainer).trim()){
    showToast('⚠️ اختر المدرب أولاً — السجل بلا مدرّب ما يظهر لأحد في التحضير ولا يُرصد','w');
    document.getElementById('enr_trainer')?.focus();
    return;
  }
  // 🔎 نبني السجلات أولاً ثم نعرض التفصيل في التأكيد — لا تخطٍّ صامت
  const records=[];let lockedSkip=0;
  const skip={current:0,passed:0}, redo={failed:0,ungraded:0};
  const egs={current:[],passed:[],locked:[]};
  sids.forEach(sid=>{
    const st=students.find(s=>s.id===sid);if(!st)return;
    const nm=String(st.name||sid).split(' ').slice(0,2).join(' ');
    crs.forEach(cv=>{
      const [code,course]=cv.split('|');
      const cat=(catalog||[]).find(c=>normCode(c.code)===normCode(code));
      if(cat&&cat.prereq&&!studentPassedPrereq(sid,cat.prereq)){lockedSkip++;if(egs.locked.length<3)egs.locked.push(nm);return;}
      const state=studentCourseState(sid,code);
      if(state==='current'){skip.current++;if(egs.current.length<3)egs.current.push(nm);return;}
      if(state==='passed'){skip.passed++;if(egs.passed.length<3)egs.passed.push(nm);return;}
      if(state==='failed')redo.failed++;
      if(state==='ungraded')redo.ungraded++;
      records.push({sid,name:st.name,grp:st.grp,code,course,trainer,term,half,status:'حالي'});
    });
  });
  const skipped=skip.current+skip.passed;
  if(records.length){
    const lines=[`سيتم تسجيل ${records.length} تسجيل (${sids.length} متدرب × ${crs.length} مقرر).`,
      `الفصل التدريبي: ${fmtTerm(term)}${half?' · '+half:''}`];
    if(redo.failed)   lines.push(`• ${redo.failed} إعادة لراسب`);
    if(redo.ungraded) lines.push(`• ${redo.ungraded} مادة سابقة بلا درجة مرصودة — تُعاد لأنها لم تكتمل`);
    if(skip.current)  lines.push(`• يُتخطّى ${skip.current} مسجّل حالياً`);
    if(skip.passed)   lines.push(`• يُتخطّى ${skip.passed} اجتازها بدرجة مرصودة`);
    if(lockedSkip)    lines.push(`• 🔒 ${lockedSkip} مقفلة بمتطلب غير مستوفى`);
    if(!confirm(lines.join('\n')+'\n\nهل تريد المتابعة؟'))return;
  }
  if(!records.length){
    const why=[];
    if(skip.current) why.push(`${skip.current} مسجّل حالياً${egs.current.length?' ('+egs.current.join('، ')+(skip.current>egs.current.length?' وغيرهم':'')+')':''}`);
    if(skip.passed)  why.push(`${skip.passed} اجتازها بدرجة مرصودة${egs.passed.length?' ('+egs.passed.join('، ')+(skip.passed>egs.passed.length?' وغيرهم':'')+')':''}`);
    if(lockedSkip)   why.push(`🔒 ${lockedSkip} مقفلة بمتطلب غير مستوفى${egs.locked.length?' ('+egs.locked.join('، ')+')':''}`);
    showToast('⚠️ ما انسجّل شي — '+(why.join(' · ')||'ما فيه ما يُسجَّل'),'w');
    if(why.length>1||skip.passed)setTimeout(()=>showToast('ℹ️ «اجتازها» تعني أن له سجلاً سابقاً بدرجة. لإعادة تسجيله احذف السجل القديم أو سجّله بفصل مختلف.','i'),1400);
    return;
  }
  showToast(`جاري تسجيل ${records.length} تسجيل...`,'i');
  try{
    // ⭐ نرسل على دفعات ونتحقّق من رد كل دفعة — كان يعلن النجاح حتى لو رفض الخادم،
    //    ولو فشلت دفعة في المنتصف ما كان أحد يعرف كم تسجيل نجح فعلاً.
    let done=0;
    for(let i=0;i<records.length;i+=40){
      const batch=records.slice(i,i+40);
      let rb=null;
      try{ rb=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'enrollStudent',records:batch}); }
      catch(_){ rb=await jsonpCall({action:'enrollStudent',data:JSON.stringify(batch)}); }
      if(!rb||(rb.status&&rb.status!=='ok')){
        showToast(`❌ توقّف التسجيل بعد ${done} من ${records.length}: `+attErrMsg(rb&&rb.msg,rb&&rb.hint),'e');
        if(done)loadAdmin().then(()=>showAPage('manage_courses',document.getElementById('sn-manage_courses'))).catch(()=>{});
        return;
      }
      done+=batch.length;
    }
    /* 🤝 المشاركون في التحضير — بعد نجاح التسجيل، لكل مادة مختارة على حدة.
       نبلّغ عن فشلها صراحةً: التسجيل نجح لكن الشراكة ما انحفظت، وفرقٌ مهم. */
    const coNames=[...document.querySelectorAll('.enr-co-cb:checked')].map(c=>c.value);
    let coOk=0, coFail=[];
    if(coNames.length){
      for(const cv of crs){
        const [code,course]=cv.split('|');
        try{
          const rc=await callWrite('saveCoTrainers',{code,course,grp:selGrpOf(),owner:trainer,names:coNames});
          if(rc&&(rc.status==='ok'||rc.ok===true))coOk++; else coFail.push(course);
        }catch(_){ coFail.push(course); }
      }
    }
    showToast(`✅ تم تسجيل ${done} تسجيل`
      +(redo.ungraded?` · ${redo.ungraded} إعادة لمادة بلا درجة`:'')
      +(redo.failed?` · ${redo.failed} إعادة لراسب`:'')
      +(skipped?` · تخطّى ${skipped}`:'')+(lockedSkip?` · 🔒 ${lockedSkip} بمتطلب`:'')
      +(coOk?` · 🤝 ${coNames.length} مشارك في التحضير`:''),'s');
    if(coFail.length)setTimeout(()=>showToast('⚠️ التسجيل تمّ، لكن ما انحفظ المشاركون في: '+coFail.join('، ')+' — أعد تحديدهم','w'),1500);
    Promise.all([loadAdmin(),loadCoTrainers().catch(()=>{})])
      .then(()=>showAPage('manage_courses',document.getElementById('sn-manage_courses'))).catch(()=>{});
  }catch(e){
    /* الدفعة قد تكون وصلت والردّ تأخّر: نعيد قراءة السجل ليرى ما سُجِّل فعلاً،
       و«مسجّل حالياً» يُتخطّى تلقائياً عند الإعادة فلا يتكرّر أحد. */
    showToast('⚠️ انقطع الردّ أثناء التسجيل — نحدّث السجل الآن، راجعه ثم أعد لمن لم يُسجَّل','w');
    window._dirtySync=true; scheduleAutoRefresh_(1500);
  }
}
// الشعبة المختارة حالياً في صفحة التسجيل الجماعي
function selGrpOf(){ return String(window._enrGrp||''); }
/* 🤝 مربّعات المدربين المشاركين — نستبعد صاحب المادة منها (هو الرئيسي لا مشارك) */
function enrCoBoxes(owner){
  const ow=nrmName(owner);
  const list=(trainersDB||[]).filter(t=>nrmName(t.name)&&nrmName(t.name)!==ow);
  if(!list.length)return '<div style="font-size:12px;color:var(--muted)">ما فيه مدربون غير صاحب المادة</div>';
  return list.map(t=>`<label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;padding:3px">
    <input type="checkbox" class="enr-co-cb" value="${escAttr(t.name)}" style="cursor:pointer">${esc(t.name)}</label>`).join('');
}
// عند تغيير صاحب المادة نعيد بناء القائمة (ونحفظ ما كان محدداً)
function enrCoList(){
  const box=document.getElementById('enr_co'); if(!box)return;
  const was=new Set([...box.querySelectorAll('.enr-co-cb:checked')].map(c=>c.value));
  box.innerHTML=enrCoBoxes(document.getElementById('enr_trainer')?.value||'');
  box.querySelectorAll('.enr-co-cb').forEach(c=>{ if(was.has(c.value))c.checked=true; });
}
window.enrCoBoxes=enrCoBoxes;window.enrCoList=enrCoList;
window.toggleGrpStudents=toggleGrpStudents;window.updateEnrCounts=updateEnrCounts;window.enrollBatch=enrollBatch;

// ===== إدارة الحسابات (إضافة/تعديل/حذف) =====
/* 🎓 التخصص يُختار من السجل — كان حقلاً نصّياً حرّاً فتتكاثر الأسماء
   المتشابهة ولا تنطبق تصفية التخصص على أحد. */
function specField(cur){
  const list=(typeof allSpecs==='function')?allSpecs(true):[];
  const c=String(cur||'').trim();
  const sel="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px";
  if(!list.length)
    return `<div style="margin-bottom:12px"><label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">التخصص</label>
      <input id="acc_spec" value="${escAttr(c)}" placeholder="أضف التخصصات من «الإعدادات ← تخصصات المعهد»" style="${sel}"></div>`;
  const known=list.some(x=>specKey(x.name)===specKey(c));
  return `<div style="margin-bottom:12px"><label for="acc_spec" style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">التخصص</label>
    <select id="acc_spec" style="${sel}">
      <option value=""${!c?' selected':''}>— بلا تخصص —</option>
      ${list.map(x=>`<option value="${escAttr(x.name)}"${specKey(x.name)===specKey(c)?' selected':''}>${esc(x.name)}${x.reg?'':' (غير مسجّل)'}</option>`).join('')}
      ${(c&&!known)?`<option value="${escAttr(c)}" selected>${esc(c)} (غير مسجّل)</option>`:''}
    </select></div>`;
}
function accountFormFields(type,data,mode){
  data=data||{};
  const f=(id,lbl,val,ph)=>`<div style="margin-bottom:12px"><label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">${lbl}</label><input id="acc_${id}" value="${escAttr(val||'')}" placeholder="${ph||''}" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px"></div>`;
  if(type==='student'){
    const idHint=mode==='edit'
      ?`<div id="acc_id_hint" style="font-size:11px;color:var(--muted);margin:-8px 0 12px;line-height:1.6">🔗 تغييره هنا يتعدّل في كل مكان تلقائياً — سجل المقررات والدرجات · قاعدة الغياب · طلبات الخدمات</div>`
      :'';
    return f('id','الرقم الأكاديمي *',data.id)+idHint+f('name','الاسم الكامل *',data.name)+f('grp','الشعبة',data.grp)+specField(data.spec)+f('ph','الجوال',data.ph)+f('email','البريد الإلكتروني',data.email)+f('pw','الرمز السري (للدخول)',data.pw,'يُترك فارغاً = الجوال')+photoField(data);
  }
  if(type==='trainer')return f('id','الرقم الوظيفي *',data.id)+f('name','الاسم الكامل *',data.name)+specField(data.spec)+f('ph','الجوال',data.ph)+f('email','البريد الإلكتروني',data.email)+f('pw','الرمز السري (للدخول)',data.pw,'يُترك فارغاً = الجوال');
  // admin — مشرف تخصص (لكل تخصص مشرفه يوافق على طلباته)، أو مدير الأكاديمية (المشرف العام) الذي يشرف على الكل ويعتمد نهائياً
  const specOpts=((typeof allSpecs==='function')?allSpecs(true):[]).map(x=>x.name);
  const selStyle="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px";
  return f('id','الرقم الوظيفي *',data.id)+f('name','الاسم الكامل *',data.name)+f('title','المسمى الوظيفي',data.title)+f('ph','الجوال',data.ph)+f('email','البريد الإلكتروني',data.email)+f('pw','الرمز السري *',data.pw)+
    `<div style="margin-bottom:12px"><label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">الصلاحية</label><select id="acc_level" style="${selStyle}"><option value="مشرف"${data.level==='مشرف'?' selected':''}>مشرف تخصص</option><option value="مدير"${(data.level||'').includes('مدير')?' selected':''}>مدير الأكاديمية (مشرف عام)</option></select></div>`+
    (function(){
      const cur=specListOf(data.spec);
      const chk=(v,lbl)=>`<label class="tap-lbl" style="display:flex;gap:8px;align-items:center;padding:6px 4px;font-size:13px;cursor:pointer"><input type="checkbox" class="acc_spec_chk" value="${esc(v)}"${cur.indexOf(v)>-1?' checked':''} style="width:17px;height:17px;cursor:pointer"> ${esc(lbl)}</label>`;
      return `<div style="margin-bottom:12px"><label style="display:block;font-size:12px;color:var(--muted);margin-bottom:4px">التخصصات التي يشرف عليها (للمشرف — يمكن اختيار أكثر من تخصص)</label>
        <div style="border:1px solid var(--border);border-radius:8px;padding:6px 10px;max-height:170px;overflow:auto">
          ${chk('جميع الدبلومات','جميع التخصصات (كل الدبلومات)')}
          <div style="height:1px;background:var(--border);margin:4px 0"></div>
          ${specOpts.map(sp=>chk(sp,sp)).join('')||'<div style="font-size:12px;color:var(--muted)">لا توجد تخصصات مسجّلة بعد</div>'}
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:4px">مشرف التخصص يعتمد طلبات تخصصاته فقط · المدير يشرف على الجميع تلقائياً (يُترك بدون تحديد)</div>
      </div>`;
    })();
}
/* 📷 حقل الصورة الشخصية — للمتدرب وحده في «الأشخاص».
   تُحفظ في العمود L فور الرفع (نداء مستقل لا يلمس بقية الصف)،
   فلو أغلق النافذة بلا «حفظ التعديل» تبقى الصورة محفوظة. */
function photoField(data){
  data=data||{};
  const cur=safeUrl(data.photo||'');
  return `<div style="margin-bottom:12px">
    <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:6px">الصورة الشخصية (اختياري)</label>
    <div class="ph-row">
      <span id="acc_ph_prev">${avatarHTML({name:data.name||'',photo:cur,id:data.id},56)}</span>
      <input type="hidden" id="acc_photo" value="${escAttr(cur)}">
      <input type="file" id="acc_photo_file" accept="image/*" style="display:none" onchange="accPhotoPick(this)">
      <button type="button" class="btn btn-out btn-sm" onclick="document.getElementById('acc_photo_file').click()">📤 رفع صورة</button>
      ${cur?`<button type="button" class="btn btn-sm" style="background:#cf1f2f;color:#fff" onclick="accPhotoClear()">🗑️ إزالة</button>`:''}
    </div>
    <div id="acc_ph_note" style="font-size:11px;color:var(--muted);margin-top:6px">
      تظهر في قائمة الأوائل ولوحة تخرّجه وبطاقة التهنئة · الحد 5 ميجا · تُحفظ فور الرفع</div>
  </div>`;
}
async function accPhotoPick(inp){
  const f=inp&&inp.files&&inp.files[0]; if(!f)return;
  inp.value='';
  if(!/^image\//i.test(f.type||'')){showToast('اختر ملف صورة','w');return;}
  if(f.size>5*1024*1024){showToast('حجم الصورة كبير (الحد 5 ميجا)','w');return;}
  const sid=(document.getElementById('acc_oldid')||{}).value||(document.getElementById('acc_id')||{}).value||'';
  if(!String(sid).trim()){showToast('اكتب الرقم الأكاديمي أولاً ثم ارفع الصورة','w');return;}
  const note=document.getElementById('acc_ph_note');
  if(note)note.innerHTML='<span style="color:var(--acc-b)">⏳ جاري رفع الصورة...</span>';
  let up=null;
  try{ up=await uploadOne(f); }catch(e){ up=null; }
  /* ⚠️ up.url هو رابط صفحة الملف في Drive لا رابط صورة — <img src> عليه
     يفشل دائماً. up.img هو الرابط المباشر للصورة (thumbnail). */
  const picUrl=(up&&(up.img||up.url))||'';
  if(!picUrl){
    if(note)note.innerHTML='<span style="color:var(--acc-r)">❌ تعذّر رفع الصورة — تأكد من نشر الخادم</span>';
    showToast('تعذّر رفع الصورة','e'); return;
  }
  await accPhotoSave(sid, picUrl);
}
function accPhotoClear(){
  const sid=(document.getElementById('acc_oldid')||{}).value||(document.getElementById('acc_id')||{}).value||'';
  if(!String(sid).trim()){showToast('لا يوجد حساب محدّد','w');return;}
  if(!confirm('إزالة الصورة الشخصية؟'))return;
  accPhotoSave(sid,'');
}
async function accPhotoSave(sid,url){
  const note=document.getElementById('acc_ph_note');
  if(note)note.innerHTML='<span style="color:var(--acc-b)">⏳ جاري الحفظ...</span>';
  let res=null;
  try{ res=await callWrite('setUserPhoto',{records:[{id:sid,url:url}]}); }catch(e){ res=null; }
  if(!res||(res.status&&res.status!=='ok')){
    if(note)note.innerHTML='<span style="color:var(--acc-r)">❌ تعذّر الحفظ'+(res&&res.hint?' — '+esc(res.hint):'')+'</span>';
    showToast('تعذّر حفظ الصورة','e'); return;
  }
  if(res.updated===0){
    if(note)note.innerHTML='<span style="color:var(--acc-y)">⚠️ لم يُعثر على السجل — احفظ الحساب أولاً ثم ارفع الصورة</span>';
    return;
  }
  const saved=String(res.url||url||'');
  // حدّث الذاكرة المحلية فوراً — لا ننتظر إعادة تحميل كل القاعدة
  const dgp=x=>String(x==null?'':x).replace(/[^0-9]/g,'');
  (students||[]).concat(graduates||[]).forEach(s=>{ if(dgp(s.id)===dgp(sid))s.photo=saved; });
  if(user&&dgp(user.id)===dgp(sid)){ user.photo=saved; try{LS.setItem('bla_user',JSON.stringify(user));}catch(e){} }
  const hid=document.getElementById('acc_photo'); if(hid)hid.value=saved;
  const prev=document.getElementById('acc_ph_prev');
  if(prev)prev.innerHTML=avatarHTML({name:(document.getElementById('acc_name')||{}).value||'',photo:saved,id:sid},56);
  if(note)note.innerHTML=saved?'<span style="color:var(--acc-g)">✅ تم حفظ الصورة</span>'
                              :'<span style="color:var(--muted)">تمت إزالة الصورة</span>';
  showToast(saved?'✅ تم حفظ الصورة':'تمت إزالة الصورة','s');
  try{ saveDataSnapshot(); }catch(e){}
}
window.photoField=photoField;window.accPhotoPick=accPhotoPick;
window.accPhotoClear=accPhotoClear;window.accPhotoSave=accPhotoSave;

function accountModal(type,mode,data){
  const tLbl=type==='student'?'المتدرب':type==='trainer'?'المدرب':'الإداري';
  const title=(mode==='edit'?'✏️ تعديل ':'➕ إضافة ')+tLbl;
  const overlay=document.createElement('div');
  overlay.className='modal-overlay';overlay.id='accModal';
  overlay.innerHTML=`<div class="modal" style="max-width:480px;max-height:88vh;overflow-y:auto">
    <div class="modal-title"><span>${title}</span><button class="modal-close" onclick="document.getElementById('accModal').remove()">✕</button></div>
    <div style="padding:8px 0"><input type="hidden" id="acc_oldid" value="${esc((data&&data.id)||'')}">${accountFormFields(type,data,mode)}</div>
    <div style="display:flex;gap:10px;margin-top:12px">
      <button class="btn btn-out" style="flex:1" onclick="document.getElementById('accModal').remove()">إلغاء</button>
      <button class="btn btn-b" style="flex:1" onclick="saveAccount('${jsq(type)}','${jsq(mode)}')">${mode==='edit'?'حفظ التعديل':'إضافة'}</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
}
function addAccount(type){accountModal(type,'add',{});}
function editAccount(type,data){
  if(window._fromSnap){showToast('انتظر اكتمال تحديث البيانات ثم افتح التعديل','w');return;}
  accountModal(type,'edit',data);
}
async function saveAccount(type,mode){
  const g=id=>{const el=document.getElementById('acc_'+id);return el?el.value.trim():'';};
  const rec={type,id:g('id'),name:g('name'),ph:g('ph'),email:g('email'),oldId:g('oldid')||g('id')};
  if(type==='student'){rec.grp=g('grp');rec.spec=g('spec');rec.pw=g('pw');}
  else if(type==='trainer'){rec.spec=g('spec');rec.pw=g('pw');}
  else{rec.title=g('title');rec.pw=g('pw');rec.level=g('level');rec.spec=[...document.querySelectorAll('.acc_spec_chk:checked')].map(c=>c.value).join('، ');}
  if(!rec.id||!rec.name){showToast('الرقم والاسم مطلوبان','w');return;}
  if(type==='admin'&&!rec.pw){showToast('الرمز السري مطلوب للإداري','w');return;}
  const dg=x=>String(x==null?'':x).replace(/[^0-9]/g,'');
  const idChanged=mode==='edit'&&dg(rec.oldId)!==dg(rec.id)&&!!dg(rec.oldId);
  // ⭐ تغيير الرقم الأكاديمي للمتدرب = يتعدّل في كل مكان (مركزي · سجل المقررات · الغياب · الطلبات · الدرجات التفصيلية)
  let cascade=null;
  if(type==='student'&&idChanged){
    const oldId=dg(rec.oldId), newId=dg(rec.id);
    if(!newId){showToast('الرقم الأكاديمي لازم يكون أرقاماً','w');return;}
    if(newId.length<4&&!confirm(`الرقم «${newId}» قصير — متأكد إنه صحيح؟`))return;
    const owner=(students||[]).find(s=>dg(s.id)===newId&&dg(s.id)!==oldId);
    if(owner){showToast('❌ الرقم '+newId+' مسجّل على '+String(owner.name||'').split(' ').slice(0,2).join(' ')+' — اختر رقماً غيره','e');return;}
    if(!confirm(`سيتغيّر الرقم الأكاديمي لـ${rec.name}:\n\n   ${oldId}  ←  ${newId}\n\n`
      +`ويُحدَّث معه في: القاعدة المركزية · سجل المقررات والدرجات · قاعدة الغياب · طلبات الخدمات · الدرجات التفصيلية.\n\n`
      +`هل أخذت نسخة احتياطية؟`))return;
    showToast('جاري تحديث الرقم في كل التبويبات...','i');
    try{
      const rc=await callWrite('updateTraineeNumbers',{records:[{oldId,newId}]});
      if(!rc||(rc.status&&rc.status!=='ok')){showToast('❌ تعذّر تحديث الرقم: '+attErrMsg(rc&&rc.msg,rc&&rc.hint)+' — ما تغيّر شيء','e');return;}
      cascade=(rc&&rc.result)||{};
    }catch(e){showToast('❌ تعذّر تحديث الرقم — ما تغيّر شيء، جرّب مرة أخرى','e');return;}
    // صار الرقم الجديد هو مفتاح الصف في المركزي — فبقية الحقول تُحفظ عليه بنفس الصيغة المكتوبة في التبويبات
    rec.id=newId; rec.oldId=newId;
  }
  showToast(mode==='edit'?'جاري حفظ التعديل...':'جاري الإضافة...','i');
  try{
    const action=mode==='edit'?'updateUser':'addUser';
    const res=await callWrite(action,{records:[rec]});
    // تحقّق من النتيجة الحقيقية
    if(res&&res.status&&res.status!=='ok'){
      showToast('❌ تعذّر الحفظ: '+attErrMsg(res.msg,res.hint)+(cascade?' — الرقم تغيّر فعلاً، أعد حفظ باقي البيانات':''),'e');
      if(cascade)loadAdmin().catch(()=>{});
      return;
    }
    if(mode==='edit'&&res&&res.updated===0){
      showToast('⚠️ لم يُعثر على السجل — تأكد من الرقم الأصلي','w');
      if(cascade)loadAdmin().catch(()=>{});
      return;
    }
    document.getElementById('accModal')?.remove();
    if(cascade)showToast(`✅ تم حفظ التعديل · 🔗 الرقم تحدّث في كل مكان — مركزي ${cascade.central||0} · سجل ${cascade.records||0} · غياب ${cascade.absence||0} · طلبات ${cascade.requests||0}`,'s');
    else showToast(mode==='edit'?'✅ تم حفظ التعديل':'✅ تمت الإضافة','s');
    loadAdmin().then(()=>showAPage('accounts',document.getElementById('sn-accounts'))).catch(()=>{});
  }catch(e){showToast('تعذّر الحفظ — جرب مرة أخرى'+(cascade?' (لكن الرقم تحدّث)':''),'e');}
}
async function deleteAccount(type,id,name){
  const tLbl=type==='student'?'المتدرب':type==='trainer'?'المدرب':'الإداري';
  if(!confirm(`⚠️ هل تريد حذف ${tLbl}: ${name}؟\nلا يمكن التراجع عن هذا الإجراء.`))return;
  showToast('جاري الحذف...','i');
  try{
    let ra=null;
    try{ ra=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'deleteUser',records:[{type,id}]}); }
    catch(_){ ra=await jsonpCall({action:'deleteUser',data:JSON.stringify([{type,id}])}); }
    if(!ra||(ra.status&&ra.status!=='ok')){ showToast('❌ تعذّر الحذف: '+attErrMsg(ra&&ra.msg,ra&&ra.hint),'e'); return; }
    if(ra.deleted===0){ showToast('⚠️ لم يُعثر على الحساب','w'); return; }
    // تحديث فوري محلياً ثم مزامنة صامتة بالخلفية
    const od=x=>String(x||'').replace(/[^0-9]/g,'');
    if(type==='student'){students=students.filter(s=>od(s.id)!==od(id));allCourses=allCourses.filter(c=>od(c.sid)!==od(id));}
    else if(type==='trainer'){trainersDB=trainersDB.filter(s=>od(s.id)!==od(id));}
    else{adminsDB=adminsDB.filter(s=>od(s.id)!==od(id));}
    showToast('✅ تم الحذف','s');
    showAPage('accounts',document.getElementById('sn-accounts'));
    loadAdmin().catch(()=>{});
  }catch(e){showToast('تعذّر الحذف — جرب مرة أخرى','e');}
}
window.addAccount=addAccount;window.editAccount=editAccount;window.deleteAccount=deleteAccount;window.saveAccount=saveAccount;

/* ============ أداة تحديث الأرقام التدريبية بالجملة (قائمة 2026/2027) ============ */
/* 🔒 كانت هنا قائمة أسماء متدربين وأرقامهم مكتوبة داخل الملف — والموقع
   عام فيقرؤها أي زائر. تُلصق القائمة الآن من الإكسل وقت الحاجة ولا تُحفظ في الكود. */
// مفتاح اسم متسامح: يزيل التشكيل و«بن/بنت» والألقاب والفراغات ويوحّد الحروف
function _nk(v){
  let t=String(v||'').trim();
  t=t.replace(/[ً-ْـ]/g,'');
  t=t.replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه');
  t=t.replace(/(^|\s)(بن|بنت|ال|آل|أل)(\s|$)/g,' ');
  t=t.replace(/[\s.\/\\_\-]+/g,'');
  return t;
}
/* ============================================================
 *  🔢 تحديث الأرقام التدريبية — الأرقام الجديدة تأتي منك
 *  ⚠️ كانت الأداة تقرأ من قائمة مكتوبة داخل الملف (لقطة قديمة من
 *  ٢٠٢٦/٢٠٢٧). بعد ما أدخلت الأرقام الجديدة بنفسك صارت القائمة
 *  تحمل القديم، فتقترح إرجاع الجديد إلى القديم — عكس المطلوب.
 *  الآن تلصق الأرقام الجديدة وتُعاين قبل التطبيق، بلا تعديل كود.
 * ============================================================ */
const od_=x=>String(x==null?'':x).replace(/[^0-9]/g,'');

/* يقرأ ما تلصقه: كل سطر «مُعرِّف ⇥ الرقم الجديد».
   المعرّف إمّا اسم المتدرب أو رقمه الحالي — نكتشفه تلقائياً. */
function parseNumPaste(txt){
  const out=[], bad=[];
  String(txt||'').split(/\r?\n/).forEach((line,i)=>{
    const raw=line.trim(); if(!raw)return;
    // الفاصل: جدولة أو فاصلة أو فاصلة منقوطة أو مسافتان فأكثر
    const parts=raw.split(/\t|[,،;]|\s{2,}/).map(x=>x.trim()).filter(Boolean);
    let key='', num='';
    if(parts.length>=2){ key=parts[0]; num=od_(parts[parts.length-1]); }
    else{
      // سطر بمسافة واحدة: آخر كلمة رقم → الباقي هو المعرّف
      const m=raw.match(/^(.*\S)\s+(\d[\d\s-]*)$/);
      if(m){ key=m[1].trim(); num=od_(m[2]); }
    }
    if(!key||!num){ bad.push({line:i+1,text:raw.slice(0,40)}); return; }
    out.push({key, num, byId:/^\d+$/.test(od_(key))&&od_(key).length>=4&&!/[^\d\s-]/.test(key)});
  });
  return {rows:out, bad};
}

/* يطابق ما لصقته بالمتدربين الحاليين ويبني جدول المعاينة */
function buildNumPairs(pasted){
  const seen=new Set();
  const cur=students.filter(s=>{const id=od_(s.id); if(!id||seen.has(id))return false; seen.add(id); return true;});
  const byId={}, byName={};
  (pasted||[]).forEach(r=>{ if(r.byId) byId[od_(r.key)]=r.num; else byName[_nk(r.key)]=r.num; });
  // الأرقام المستعملة حالياً — لكشف التصادم
  const used={}; cur.forEach(s=>{ used[od_(s.id)]=s.name; });
  const pairs=[];
  cur.forEach(s=>{
    const oldId=od_(s.id);
    const hit = byId[oldId] || byName[_nk(s.name)] || '';
    if(!hit){ pairs.push({name:s.name, oldId, newId:'', matched:false, changed:false, warn:''}); return; }
    const newId=od_(hit);
    const changed=newId!==oldId;
    let warn='';
    if(newId.length<4) warn='رقم قصير — تأكد منه';
    else if(changed && used[newId] && used[newId]!==s.name) warn='هذا الرقم لمتدرب آخر: '+used[newId];
    pairs.push({name:s.name, oldId, newId, matched:true, changed, warn});
  });
  // أرقام لصقتها ولم تطابق أحداً
  const noMatch=[];
  (pasted||[]).forEach(r=>{
    const hitId=r.byId && used[od_(r.key)];
    const hitNm=!r.byId && cur.some(s=>_nk(s.name)===_nk(r.key));
    if(!hitId && !hitNm) noMatch.push(r.key);
  });
  return {pairs, noMatch};
}

function updNumStudents(){
  const seen=new Set();
  return students.filter(s=>{const id=od_(s.id); if(!id||seen.has(id))return false; seen.add(id); return true;})
    .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
}
function openUpdateNumbers(){
  document.getElementById('updNumModal')?.remove();
  // كل متدرب صف قابل للتعديل — رقمه الجديد يبدأ مساوياً لرقمه الحالي
  window._updNum = updNumStudents().map(s=>({name:s.name, grp:s.grp||'', oldId:od_(s.id), newId:od_(s.id)}));
  const overlay=document.createElement('div');
  overlay.className='modal-overlay'; overlay.id='updNumModal';
  overlay.innerHTML=`<div class="modal mlist" style="max-width:900px">
    <div class="modal-title">🔢 تحديث الأرقام التدريبية
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button></div>
    <div class="alert ab" style="margin-bottom:10px"><span class="aicon">✏️</span>
      عدّل رقم أي متدرب مباشرة في الجدول — كل المتدربين معروضون.
      وإن كانت عندك قائمة جاهزة، الصقها في «لصق جماعي» لتعبئة الأرقام دفعة واحدة.</div>
    <div class="ctl-row" style="margin-bottom:8px">
      <input id="updNumSearch" placeholder="🔍 ابحث باسم المتدرب أو رقمه..." oninput="renderUpdNumRows()" style="flex:1 1 220px">
      <button class="btn btn-out" onclick="toggleNumPaste()">📋 لصق جماعي</button>
      <button class="btn btn-out" onclick="resetUpdNums()">↺ تراجع عن التعديلات</button>
    </div>
    <div id="updNumPasteBox" hidden>
      <div style="font-size:12px;color:var(--muted);margin-bottom:6px">سطر لكل متدرب: <b>الاسم</b> ثم الرقم الجديد، أو <b>الرقم الحالي</b> ثم الرقم الجديد — الفاصل جدولة أو فاصلة (انسخ عمودين من الإكسل مباشرة).</div>
      <textarea id="updNumPaste" placeholder="اسم المتدرب كاملاً&#9;7001234&#10;7000001&#9;7005678" style="width:100%;min-height:96px;padding:11px 13px;border:1px solid var(--border);border-radius:10px;background:var(--card2);color:var(--text);font-family:'Tajawal',sans-serif;font-size:13.5px;box-sizing:border-box;direction:rtl"></textarea>
      <div class="ctl-row" style="margin:8px 0 10px">
        <button class="btn btn-b" onclick="applyNumPaste()">⬇️ عبّئ الأرقام من اللصق</button>
      </div>
    </div>
    <div id="updNumHead"></div>
    <div class="modal-body" style="max-height:48vh"><div class="gtable"><table style="font-size:12.5px">
      <thead><tr><th style="width:44px">تحديث</th><th>الاسم</th><th style="width:110px">الرقم الحالي</th><th style="width:130px">الرقم الجديد</th><th style="width:150px">الحالة</th></tr></thead>
      <tbody id="updNumBody"></tbody></table></div></div>
    <div class="alert aw" style="margin-top:10px"><span class="aicon">⚠️</span>خذ نسخة احتياطية من الشيت قبل التطبيق (ملف ← إنشاء نسخة). التغيير يشمل الأرقام والدرجات والغياب والطلبات.</div>
    <div class="btn-row" style="margin-top:10px;justify-content:flex-end">
      <button class="btn btn-out" onclick="this.closest('.modal-overlay').remove()">إلغاء</button>
      <button class="btn btn-b" onclick="applyUpdateNumbers()">✅ تطبيق التحديث</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
  renderUpdNumRows();
}
function toggleNumPaste(){
  const b=document.getElementById('updNumPasteBox'); if(!b)return;
  b.hidden=!b.hidden;
  if(!b.hidden)setTimeout(()=>document.getElementById('updNumPaste')?.focus(),60);
}
function resetUpdNums(){
  (window._updNum||[]).forEach(r=>{ r.newId=r.oldId; });
  renderUpdNumRows();
}
/* حالة الصف: تغيير · بلا تغيير · تحذير (رقم قصير أو يخص متدرباً آخر) */
function updNumState(r, rows){
  if(!r.newId) return {kind:'warn', msg:'الرقم فارغ'};
  if(r.newId===r.oldId) return {kind:'same', msg:''};
  if(r.newId.length<4) return {kind:'warn', msg:'رقم قصير — تأكد منه'};
  const owner=rows.find(x=>x!==r && x.oldId===r.newId);
  if(owner) return {kind:'warn', msg:'رقم '+owner.name.split(' ').slice(0,2).join(' ')};
  const dup=rows.find(x=>x!==r && x.newId===r.newId && x.newId!==x.oldId);
  if(dup) return {kind:'warn', msg:'مكرّر مع '+dup.name.split(' ').slice(0,2).join(' ')};
  return {kind:'change', msg:''};
}
function renderUpdNumRows(){
  const rows=window._updNum||[];
  const q=String((document.getElementById('updNumSearch')||{}).value||'').trim();
  const body=document.getElementById('updNumBody'); if(!body)return;
  const shown=q?rows.filter(r=>r.name.includes(q)||r.oldId.includes(q)||r.newId.includes(q)):rows;
  body.innerHTML=shown.map(r=>{
    const i=rows.indexOf(r), st=updNumState(r,rows);
    const col=st.kind==='change'?'var(--acc-g)':st.kind==='warn'?'var(--acc-r)':'var(--muted)';
    const badge=st.kind==='change'?'<span class="pill pg">تغيير</span>'
      :st.kind==='warn'?`<span class="pill pr">⚠️ ${esc(st.msg)}</span>`
      :'<span class="pill" style="background:rgba(150,150,150,.15);color:var(--muted)">بلا تغيير</span>';
    return `<tr>
      <td style="text-align:center">${st.kind==='change'
        ? `<input type="checkbox" class="updnum-cb" data-idx="${i}" checked style="width:18px;height:18px;accent-color:#1a7abf">`
        : st.kind==='warn' ? `<input type="checkbox" class="updnum-cb" data-idx="${i}" style="width:18px;height:18px;accent-color:var(--acc-r)">` : '—'}</td>
      <td style="font-weight:600">${esc(r.name)}${r.grp?` <span style="color:var(--muted);font-size:11px">· شعبة ${esc(String(r.grp))}</span>`:''}</td>
      <td style="text-align:center;color:var(--muted)">${esc(r.oldId)}</td>
      <td style="text-align:center"><input class="updnum-new" data-idx="${i}" value="${esc(r.newId)}" inputmode="numeric"
          oninput="updNumEdit(${i},this.value)"
          style="width:112px;text-align:center;padding:7px;border:1px solid var(--border);border-radius:8px;background:var(--card2);color:${col};font-weight:700"></td>
      <td style="text-align:center;font-size:11px">${badge}</td></tr>`;
  }).join('')||'<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:14px">ما فيه نتائج</td></tr>';
  const head=document.getElementById('updNumHead');
  if(head){
    const ch=rows.filter(r=>updNumState(r,rows).kind==='change').length;
    const wr=rows.filter(r=>updNumState(r,rows).kind==='warn').length;
    head.innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <span class="pill pg">${ch} تغيير</span>
      ${wr?`<span class="pill pr">${wr} تحذير</span>`:''}
      <span class="pill" style="background:rgba(150,150,150,.15);color:var(--muted)">${rows.length-ch-wr} بلا تغيير</span>
      ${q?`<span class="pill pb">معروض ${shown.length} من ${rows.length}</span>`:''}
    </div>${wr?'<div class="alert ad" style="margin-bottom:8px"><span class="aicon">⚠️</span>صفوف فيها تحذير غير محدّدة — راجعها قبل أن تحدّدها بنفسك.</div>':''}`;
  }
}
function updNumEdit(i,val){
  const rows=window._updNum||[]; if(!rows[i])return;
  rows[i].newId=od_(val);
  // نحدّث الحالة والعدّادات بلا إعادة رسم (حتى لا يقفز مؤشر الكتابة)
  const st=updNumState(rows[i],rows);
  const inp=document.querySelector(`.updnum-new[data-idx="${i}"]`);
  if(inp){ inp.style.color=st.kind==='change'?'var(--acc-g)':st.kind==='warn'?'var(--acc-r)':'var(--muted)';
    const tr=inp.closest('tr');
    if(tr){
      const cell=tr.querySelectorAll('td')[4];
      cell.innerHTML=st.kind==='change'?'<span class="pill pg">تغيير</span>'
        :st.kind==='warn'?`<span class="pill pr">⚠️ ${esc(st.msg)}</span>`
        :'<span class="pill" style="background:rgba(150,150,150,.15);color:var(--muted)">بلا تغيير</span>';
      const box=tr.querySelectorAll('td')[0];
      const was=box.querySelector('.updnum-cb');
      if(st.kind==='same'){ box.innerHTML='—'; }
      else if(!was){ box.innerHTML=`<input type="checkbox" class="updnum-cb" data-idx="${i}" ${st.kind==='change'?'checked':''} style="width:18px;height:18px;accent-color:${st.kind==='warn'?'var(--acc-r)':'#1a7abf'}">`; }
      else { was.style.accentColor=st.kind==='warn'?'var(--acc-r)':'#1a7abf'; if(st.kind==='change')was.checked=true; }
    }
  }
  const rowsAll=rows, ch=rowsAll.filter(r=>updNumState(r,rowsAll).kind==='change').length;
  const wr=rowsAll.filter(r=>updNumState(r,rowsAll).kind==='warn').length;
  const head=document.getElementById('updNumHead');
  if(head){ const p=head.querySelectorAll('.pill');
    if(p[0])p[0].textContent=ch+' تغيير';
    if(p.length>1&&/تحذير|بلا تغيير/.test(p[1].textContent))p[1].textContent=wr?(wr+' تحذير'):((rowsAll.length-ch)+' بلا تغيير'); }
}
/* اللصق يعبّئ الحقول في الجدول بدل أن يستبدله */
function applyNumPaste(){
  const txt=(document.getElementById('updNumPaste')||{}).value||'';
  if(!txt.trim()){ showToast('الصق الأرقام أولاً','w'); return; }
  const {rows:pasted,bad}=parseNumPaste(txt);
  const rows=window._updNum||[];
  const byId={}, byName={};
  pasted.forEach(r=>{ if(r.byId) byId[od_(r.key)]=r.num; else byName[_nk(r.key)]=r.num; });
  let filled=0; const noMatch=[];
  rows.forEach(r=>{
    const hit=byId[r.oldId]||byName[_nk(r.name)];
    if(hit){ r.newId=od_(hit); filled++; }
  });
  pasted.forEach(r=>{
    const hit=r.byId ? rows.some(x=>x.oldId===od_(r.key)) : rows.some(x=>_nk(x.name)===_nk(r.key));
    if(!hit)noMatch.push(r.key);
  });
  renderUpdNumRows();
  let msg=`عُبّئ ${filled} رقماً`;
  if(noMatch.length)msg+=` · ${noMatch.length} ما طابق`;
  if(bad.length)msg+=` · ${bad.length} سطر غير مفهوم`;
  showToast((noMatch.length||bad.length)?('⚠️ '+msg):('✅ '+msg),(noMatch.length||bad.length)?'w':'s');
  if(noMatch.length)setTimeout(()=>showToast('ما طابق: '+noMatch.slice(0,4).join('، '),'i'),900);
}
async function applyUpdateNumbers(){
  const rows=window._updNum||[];
  const recs=[...document.querySelectorAll('.updnum-cb:checked')].map(cb=>rows[+cb.dataset.idx]).filter(Boolean)
    .filter(r=>r.oldId&&r.newId&&r.oldId!==r.newId)
    .map(r=>({oldId:r.oldId,newId:r.newId}));
  if(!recs.length){showToast('ما فيه أرقام محددة للتحديث','w');return;}
  const seenNew={};
  for(const r of recs){
    if(seenNew[r.newId]){showToast('⚠️ الرقم '+r.newId+' مكرّر في الدفعة — صحّحه أولاً','e');return;}
    seenNew[r.newId]=true;
  }
  if(!confirm(`سيتم تحديث ${recs.length} رقم تدريبي في كل التبويبات (درجات/غياب/طلبات).\n\n`
    +recs.slice(0,8).map(r=>`• ${r.oldId} ← ${r.newId}`).join('\n')+(recs.length>8?`\n… و${recs.length-8} غيرها`:'')
    +`\n\nهل أخذت نسخة احتياطية؟`))return;
  showToast('جاري تحديث الأرقام...','i');
  try{
    const res=await callWrite('updateTraineeNumbers',{records:recs});
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر التحديث: '+attErrMsg(res.msg,res.hint),'e');return;}
    const r=(res&&res.result)||{};
    showToast(`✅ تم تحديث ${recs.length} رقم — مركزي ${r.central||0} · سجل ${r.records||0} · غياب ${r.absence||0}`,'s');
    document.getElementById('updNumModal')?.remove();
    await loadAdmin().catch(()=>{});
    showAPage('accounts',document.getElementById('sn-accounts'));
  }catch(e){showToast('تعذّر التحديث — جرب مرة أخرى','e');}
}
window.renderUpdNumRows=renderUpdNumRows;window.updNumEdit=updNumEdit;window.applyNumPaste=applyNumPaste;
window.toggleNumPaste=toggleNumPaste;window.resetUpdNums=resetUpdNums;

window.openUpdateNumbers=openUpdateNumbers;window.applyUpdateNumbers=applyUpdateNumbers;

/* ============================================================
 * 🔗 ربط بيانات متدرب انفصلت عن رقمه
 * ------------------------------------------------------------
 * إذا تغيّر الرقم الأكاديمي في القاعدة المركزية وحدها — مثلاً عند تعديل
 * الحساب بنسخة قديمة من المنصة — تبقى مواده ودرجاته وغيابه وطلباته مسجّلة
 * تحت الرقم القديم، فتختفي من شاشاته كأنها ضاعت. هي موجودة، لكن منفصلة.
 * هذه الأداة تكشف كل رقم له بيانات ولا حساب له، وتعرض الاسم المكتوب في تلك
 * الصفوف، وتقترح صاحبه من الحسابات بمطابقة الاسم، ثم تنقل البيانات لرقمه
 * الحالي بنفس المسار المجرَّب (updateTraineeNumbers).
 * ============================================================ */
function relinkScan(){
  const dg=x=>String(x==null?'':x).replace(/[^0-9]/g,'');
  // الأرقام التي لها حساب فعلاً (نشط أو خرّيج)
  const known={};
  (students||[]).concat(graduates||[]).forEach(s=>{ const d=dg(s.id); if(d)known[d]=true; });
  /* ⚠️ «طلبات الخدمات» تحفظ رقم مُقدّم الطلب أياً كان دوره — فرقم المدرب أو
     الإداري يظهر في نفس العمود. لولا هذا الاستثناء لظهر كل موظّف قدّم طلباً
     كأنه «متدرب بيانات منفصلة»، وربطه كان يحوّل طلباته إلى متدرب آخر. */
  const staff={};
  (trainersDB||[]).concat(adminsDB||[]).forEach(s=>{ const d=dg(s.id); if(d)staff[d]=true; });
  const orph={};
  const add=(id,name,kind)=>{
    const d=dg(id); if(!d||known[d]||staff[d])return;
    const o=orph[d]||(orph[d]={id:d,names:{},courses:0,absence:0,requests:0});
    o[kind]++;
    const n=String(name||'').trim(); if(n)o.names[n]=(o.names[n]||0)+1;
  };
  (allCourses||[]).forEach(c=>add(c.sid,c.sname,'courses'));
  (absenceRows||[]).forEach((r,i)=>{ if(i)add(r[0],r[1],'absence'); });   // A=الرقم · B=الاسم
  // الطلب وحده ليس دليلاً: الطلبات القديمة قد لا تحمل دور مُقدّمها، فنقبل
  // الطلب إن كان دوره «متدرب» صراحةً، ولا نبني عليه بطاقة بمفرده (تحت).
  (requests||[]).forEach(q=>{ if(!q.reqRole||q.reqRole==='s')add(q.sid,q.sname,'requests'); });
  // الاسم الأكثر تكراراً + اقتراح صاحبه من الحسابات
  const list=Object.values(orph).map(o=>{
    const name=Object.keys(o.names).sort((a,b)=>o.names[b]-o.names[a])[0]||'';
    let guess='';
    if(name){
      const k=_nk(name);
      const exact=(students||[]).filter(s=>_nk(s.name)===k);
      if(exact.length===1)guess=dg(exact[0].id);
      else if(!exact.length){
        // مطابقة بأول ثلاث كلمات (الأسماء تُكتب أحياناً بـ«بن» وأحياناً بدونها)
        const k3=_nk(name.split(/\s+/).slice(0,3).join(' '));
        const near=(students||[]).filter(s=>_nk(s.name.split(/\s+/).slice(0,3).join(' '))===k3);
        if(near.length===1)guess=dg(near[0].id);
      }
    }
    return {...o,name,guess,total:o.courses+o.absence+o.requests};
  });
  /* المواد والغياب وحدها دليل على أن الرقم رقم متدرب. الطلب بلا مواد ولا غياب
     غالباً موظّف أو شخص خارج القائمة — فلا نعرضه كبطاقة تُربط بضغطة؛ ومن
     يعرف رقمه القديم يقدر يربطه من «الربط اليدوي». */
  return list.filter(o=>o.courses||o.absence).sort((a,b)=>b.total-a.total);
}
function relinkTargetOptions(sel){
  const dg=x=>String(x==null?'':x).replace(/[^0-9]/g,'');
  const opts=[...new Map((students||[]).map(s=>[dg(s.id),s])).values()]
    .filter(s=>dg(s.id))
    .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
  return '<option value="">— اختر صاحب البيانات —</option>'+
    opts.map(s=>`<option value="${escAttr(dg(s.id))}"${dg(s.id)===dg(sel)?' selected':''}>${esc(s.name)} — ${esc(dg(s.id))}${s.grp?' · شعبة '+esc(s.grp):''}</option>`).join('');
}
function openRelinkTrainee(){
  const list=relinkScan();
  window._relink=list;
  const card=(o,i)=>`
    <div class="ccard ${o.guess?'cc-g':'cc-r'}" style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
        <div>
          <div class="cc-name">${o.name?esc(o.name):'<span style="color:var(--muted)">بلا اسم مسجّل</span>'}</div>
          <div style="font-size:12px;color:var(--muted);margin-top:3px">بياناته مسجّلة تحت الرقم <b style="color:var(--acc-r)">${esc(o.id)}</b> — وما فيه حساب بهذا الرقم</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${o.courses?`<span class="pill pb">${o.courses} مادة</span>`:''}
          ${o.absence?`<span class="pill py">${o.absence} صف غياب</span>`:''}
          ${o.requests?`<span class="pill pg">${o.requests} طلب</span>`:''}
        </div>
      </div>
      <div class="ctl-row" style="margin:10px 0 0">
        <select id="relinkSel${i}" style="flex:1 1 220px;min-width:0;font-size:13px">${relinkTargetOptions(o.guess)}</select>
        <button class="btn btn-b btn-sm" onclick="applyRelink(${i})">🔗 اربط البيانات</button>
      </div>
      ${o.guess?'<div style="font-size:11.5px;color:var(--acc-g);margin-top:6px">✓ اقترحناه بمطابقة الاسم — تأكّد قبل الربط</div>'
               :'<div style="font-size:11.5px;color:var(--acc-y);margin-top:6px">⚠️ ما قدرنا نطابق الاسم — اختر صاحبه بنفسك</div>'}
    </div>`;
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='relinkModal';
  ov.innerHTML=`<div class="modal" style="max-width:720px;max-height:90vh;overflow-y:auto">
    <div class="modal-title"><span>🔗 ربط بيانات منفصلة عن رقمها</span><button class="modal-close" onclick="document.getElementById('relinkModal').remove()">✕</button></div>
    <div class="alert ab" style="margin:6px 0 14px;font-size:12.5px"><span class="aicon">ℹ️</span>
      لو تغيّر الرقم الأكاديمي في قاعدة الحسابات وحدها، تبقى المواد والدرجات والغياب والطلبات تحت الرقم القديم فتختفي من شاشات المتدرب. هنا تظهر كل البيانات التي بلا حساب — تربطها بصاحبها فترجع كاملة.
      <div style="margin-top:7px">⚠️ وقد يكون السبب أن المتدرب <b>بلا حساب أصلاً</b> — عندها أضِفه من «الحسابات» بنفس رقمه، ولا تربطه بأحد.</div></div>
    ${list.length?list.map(card).join(''):
      '<div class="alert as" style="margin:0"><span class="aicon">✅</span>ما فيه بيانات منفصلة — كل المواد والغياب والطلبات مرتبطة بحسابات موجودة.</div>'}
    <div class="stitle" style="margin:22px 0 8px">✍️ ربط يدوي</div>
    <div style="font-size:12.5px;color:var(--muted);margin-bottom:10px">تعرف الرقم القديم بنفسك؟ اكتبه هنا واختر صاحبه — يفيدك لو كانت البيانات ما ظهرت فوق.</div>
    <div class="ctl-row" style="margin-bottom:0">
      <input id="relinkOld" placeholder="الرقم القديم" inputmode="numeric" style="flex:1 1 130px;min-width:0;font-size:14px">
      <select id="relinkNew" style="flex:1 1 220px;min-width:0;font-size:13px">${relinkTargetOptions('')}</select>
      <button class="btn btn-b btn-sm" onclick="applyRelinkManual()">🔗 اربط</button>
    </div>
    <div class="alert ab" style="margin-top:16px;font-size:12.5px"><span class="aicon">🔎</span>
      متدرب بعينه ما تظهر درجاته؟ <b>«فحص متدرب»</b> يبحث باسمه ورقمه معاً ويقول لك بالضبط: بياناته تحت رقم آخر، أو هو غير مسجّل في المواد أصلاً.
      <button class="btn btn-out btn-sm" style="margin-top:9px" onclick="document.getElementById('relinkModal').remove();openTraineeProbe()">🔎 افحص متدرباً</button></div>
  </div>`;
  document.body.appendChild(ov);
}
async function relinkRun(oldId,newId,label){
  const dg=x=>String(x==null?'':x).replace(/[^0-9]/g,'');
  oldId=dg(oldId); newId=dg(newId);
  if(!oldId||!newId){showToast('حدّد الرقم القديم وصاحب البيانات','w');return;}
  if(oldId===newId){showToast('الرقمان واحد — ما فيه شي يُنقل','w');return;}
  const owner=(students||[]).find(s=>dg(s.id)===oldId);
  if(owner){showToast('❌ الرقم '+oldId+' له حساب فعلاً ('+String(owner.name||'').split(' ').slice(0,2).join(' ')+') — استعمل «تحديث الأرقام التدريبية»','e');return;}
  // رقم موظّف: طلباته تحمل رقمه، وربطه ينقلها لمتدرب — نمنعه
  const stf=(trainersDB||[]).concat(adminsDB||[]).find(s=>dg(s.id)===oldId);
  if(stf){showToast('❌ '+oldId+' رقم '+String(stf.name||'').split(' ').slice(0,2).join(' ')+' (من الكادر) — طلباته ليست بيانات متدرب','e');return;}
  const grad=(graduates||[]).find(s=>dg(s.id)===oldId);
  if(grad){showToast('❌ الرقم '+oldId+' لخرّيج ('+String(grad.name||'').split(' ').slice(0,2).join(' ')+') — بياناته في الأرشيف وليست منفصلة','e');return;}
  const tgt=(students||[]).find(s=>dg(s.id)===newId);
  if(!tgt){showToast('❌ ما فيه حساب بالرقم '+newId,'e');return;}
  if(!confirm(`ستُنقل البيانات المسجّلة تحت ${oldId}${label?' ('+label+')':''}\nإلى حساب: ${tgt.name} — ${newId}\n\nتشمل: سجل المقررات والدرجات · قاعدة الغياب · طلبات الخدمات · الدرجات التفصيلية.\n\nهل أخذت نسخة احتياطية؟`))return;
  showToast('جاري ربط البيانات...','i');
  try{
    const res=await callWrite('updateTraineeNumbers',{records:[{oldId:oldId,newId:newId}]});
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر الربط: '+attErrMsg(res.msg,res.hint),'e');return;}
    const r=(res&&res.result)||{};
    const moved=(r.records||0)+(r.absence||0)+(r.requests||0)+(r.details||0);
    if(!moved){showToast('⚠️ ما انتقل شي — غالباً البيانات المعروضة قديمة. حدّث الصفحة وأعد المحاولة','w');return;}
    showToast(`✅ رجعت بيانات ${String(tgt.name||'').split(' ').slice(0,2).join(' ')} — سجل ${r.records||0} · غياب ${r.absence||0} · طلبات ${r.requests||0}`,'s');
    document.getElementById('relinkModal')?.remove();
    await loadAdmin().catch(()=>{});
    showAPage('accounts',document.getElementById('sn-accounts'));
  }catch(e){showToast('تعذّر الربط — جرب مرة أخرى','e');}
}
function applyRelink(i){
  const o=(window._relink||[])[i]; if(!o)return;
  const sel=document.getElementById('relinkSel'+i);
  relinkRun(o.id,(sel&&sel.value)||'',o.name);
}
function applyRelinkManual(){
  const o=(document.getElementById('relinkOld')||{}).value||'';
  const n=(document.getElementById('relinkNew')||{}).value||'';
  relinkRun(o,n,'');
}
window.openRelinkTrainee=openRelinkTrainee;window.applyRelink=applyRelink;
window.applyRelinkManual=applyRelinkManual;window.relinkScan=relinkScan;

/* ============================================================
 * 🔎 فحص متدرب — وين بياناته بالضبط؟
 * ------------------------------------------------------------
 * «ما تظهر درجاته» له سببان مختلفان تماماً والعلاج مختلف:
 *   ١) بياناته موجودة تحت رقم آخر  → تُربط برقمه الحالي.
 *   ٢) ما هو مسجّل في أي مقرر أصلاً → يُسجَّل من «إدارة المقررات».
 * الفرق لا يُعرف بالنظر للشاشة، فنفحص بالرقم **وبالاسم** معاً:
 * البحث بالاسم هو الذي يكشف الصفوف المسجّلة تحت رقم قديم.
 * ============================================================ */
function traineeProbe(uid){
  const dg=x=>String(x==null?'':x).replace(/[^0-9]/g,'');
  const id=dg(uid);
  const me=(students||[]).concat(graduates||[]).find(s=>dg(s.id)===id);
  if(!me)return null;
  const myKey=_nk(me.name);
  const key3=n=>_nk(String(n||'').split(/\s+/).slice(0,3).join(' '));
  const sameName=n=>{const k=_nk(n); return k&&(k===myKey||key3(n)===key3(me.name));};
  // تحت رقمه الحالي
  const mine={
    courses:(allCourses||[]).filter(c=>dg(c.sid)===id),
    absence:(absenceRows||[]).filter((r,i)=>i&&dg(r[0])===id),
    requests:(requests||[]).filter(q=>dg(q.sid)===id),
    details:(gradeDetails||[]).filter(d=>String(d.key).split('#')[0].split('-').slice(1).some(x=>x.trim()===id))
  };
  // صفوف تحمل اسمه تحت أرقام أخرى  ← المفتاح لكشف الرقم القديم
  const other={};
  const mark=(sid,kind)=>{
    const d=dg(sid); if(!d||d===id)return;
    (other[d]||(other[d]={id:d,courses:0,absence:0,requests:0}))[kind]++;
  };
  (allCourses||[]).forEach(c=>{ if(sameName(c.sname))mark(c.sid,'courses'); });
  (absenceRows||[]).forEach((r,i)=>{ if(i&&sameName(r[1]))mark(r[0],'absence'); });
  (requests||[]).forEach(q=>{ if((!q.reqRole||q.reqRole==='s')&&sameName(q.sname))mark(q.sid,'requests'); });
  const others=Object.values(other).map(o=>{
    const acc=(students||[]).concat(graduates||[]).find(s=>dg(s.id)===o.id);
    const staff=(trainersDB||[]).concat(adminsDB||[]).find(s=>dg(s.id)===o.id);
    return {...o, total:o.courses+o.absence+o.requests,
            holder:acc?acc.name:(staff?staff.name:''), holderKind:acc?'trainee':(staff?'staff':'none'),
            safe: !acc && !staff ? true : (acc ? sameName(acc.name) : false)};
  }).sort((a,b)=>b.total-a.total);
  return {me, id, mine, others,
          nMine:mine.courses.length+mine.absence.length+mine.requests.length};
}
function openTraineeProbe(preId){
  const dg=x=>String(x==null?'':x).replace(/[^0-9]/g,'');
  const opts=[...new Map((students||[]).map(s=>[dg(s.id),s])).values()].filter(s=>dg(s.id))
    .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='probeModal';
  ov.innerHTML=`<div class="modal" style="max-width:680px;max-height:90vh;overflow-y:auto">
    <div class="modal-title"><span>🔎 فحص متدرب — وين بياناته؟</span><button class="modal-close" onclick="document.getElementById('probeModal').remove()">✕</button></div>
    <div class="ctl-row" style="margin:6px 0 14px">
      <select id="probeSel" onchange="runTraineeProbe()" style="flex:1 1 260px;min-width:0;font-size:13px">
        <option value="">— اختر المتدرب —</option>
        ${opts.map(s=>`<option value="${escAttr(dg(s.id))}"${dg(s.id)===dg(preId||'')?' selected':''}>${esc(s.name)} — ${esc(dg(s.id))}${s.grp?' · شعبة '+esc(s.grp):''}</option>`).join('')}
      </select>
    </div>
    <div id="probeOut"><div style="color:var(--muted);font-size:13px;padding:10px">اختر متدرباً لعرض كل ما هو مسجّل باسمه أو برقمه.</div></div>
  </div>`;
  document.body.appendChild(ov);
  if(preId)runTraineeProbe();
}
function runTraineeProbe(){
  const box=document.getElementById('probeOut'); if(!box)return;
  const id=(document.getElementById('probeSel')||{}).value||'';
  if(!id){box.innerHTML='<div style="color:var(--muted);font-size:13px;padding:10px">اختر متدرباً.</div>';return;}
  const r=traineeProbe(id);
  if(!r){box.innerHTML='<div class="alert ad"><span class="aicon">⚠️</span>ما لقينا هذا الحساب.</div>';return;}
  window._probe=r;
  const num=(n,l)=>`<div style="flex:1;min-width:92px;text-align:center;padding:10px 6px;background:var(--card2-soft);border:1px solid var(--border);border-radius:10px">
    <div style="font-size:21px;font-weight:900;color:${n?'var(--acc-g)':'var(--acc-r)'}">${n}</div>
    <div style="font-size:11.5px;color:var(--muted);margin-top:2px">${l}</div></div>`;
  const courseNames=[...new Set(r.mine.courses.map(c=>c.course).filter(Boolean))];
  let html=`<div style="font-weight:800;font-size:15px;margin-bottom:2px">${esc(r.me.name)}</div>
    <div style="font-size:12.5px;color:var(--muted);margin-bottom:12px">${esc(r.id)}${r.me.grp?' · شعبة '+esc(r.me.grp):''}${r.me.spec?' · '+esc(r.me.spec):''}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
      ${num(r.mine.courses.length,'مادة')}${num(r.mine.absence.length,'صف غياب')}
      ${num(r.mine.details.length,'درجة بند')}${num(r.mine.requests.length,'طلب')}
    </div>`;
  if(courseNames.length)html+=`<div style="font-size:12.5px;color:var(--muted);margin-bottom:12px">📚 ${courseNames.map(esc).join(' · ')}</div>`;

  if(r.others.length){
    html+=`<div class="stitle" style="margin:16px 0 8px">⚠️ صفوف باسمه تحت أرقام أخرى</div>`;
    r.others.forEach((o,i)=>{
      const bits=[o.courses?o.courses+' مادة':'',o.absence?o.absence+' صف غياب':'',o.requests?o.requests+' طلب':''].filter(Boolean).join(' · ');
      html+=`<div class="ccard ${o.safe?'cc-y':'cc-r'}" style="margin-bottom:8px">
        <div style="font-weight:700;font-size:13.5px">الرقم <span style="color:var(--acc-r)">${esc(o.id)}</span> — ${esc(bits)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px">${
          o.holderKind==='none'?'ما فيه حساب بهذا الرقم — غالباً رقمه القديم'
          :o.holderKind==='staff'?'الرقم لـ'+esc(o.holder)+' من الكادر — لا تربطه'
          :'الرقم لحساب آخر: '+esc(o.holder)+(o.safe?' (نفس الاسم — غالباً حساب مكرّر)':' — اسم مختلف، لا تربطه')}</div>
        ${o.safe?`<button class="btn btn-b btn-sm" style="margin-top:9px" onclick="probeRelink(${i})">🔗 انقل هذه البيانات إلى ${esc(r.id)}</button>`:''}
      </div>`;
    });
  }
  if(!r.mine.courses.length){
    html+=r.others.length
      ? `<div class="alert aw" style="margin-top:14px"><span class="aicon">💡</span><b>الخلاصة:</b> ما هو مسجّل في أي مقرر برقمه الحالي، لكن فيه صفوف باسمه تحت رقم آخر — انقلها من الزر فوق وترجع درجاته وغيابه.</div>`
      : `<div class="alert ad" style="margin-top:14px"><span class="aicon">📭</span><b>الخلاصة:</b> ما هو مسجّل في أي مقرر — لا برقمه ولا باسمه تحت رقم آخر. يعني درجاته ما ضاعت، هو ببساطة <b>لم يُسجَّل في المواد بعد</b>.
        <div style="margin-top:7px">سجّله من <b>«إدارة المقررات ← تسجيل المتدربين»</b>، واختر مواد شعبته.</div>
        <button class="btn btn-b btn-sm" style="margin-top:9px" onclick="document.getElementById('probeModal').remove();showAPage('manage_courses',document.getElementById('sn-manage_courses'))">📖 افتح إدارة المقررات</button></div>`;
  }else if(!r.others.length){
    html+=`<div class="alert as" style="margin-top:14px"><span class="aicon">✅</span><b>الخلاصة:</b> كل بياناته مرتبطة برقمه الحالي — ما فيه شي منفصل.
      ${r.mine.details.length?'':'<div style="margin-top:6px">لكن ما فيه درجات بنود مرصودة بعد — الرصد يتم من صفحة المدرب «الدرجات».</div>'}</div>`;
  }
  box.innerHTML=html;
}
function probeRelink(i){
  const r=window._probe; if(!r)return;
  const o=r.others[i]; if(!o||!o.safe)return;
  document.getElementById('probeModal')?.remove();
  relinkRun(o.id,r.id,r.me.name);
}
window.openTraineeProbe=openTraineeProbe;window.runTraineeProbe=runTraineeProbe;
window.probeRelink=probeRelink;window.traineeProbe=traineeProbe;

/* ============================================================
 * 🔍 فحص مادة — وين متدربوها ومَن يدرّسها
 * ------------------------------------------------------------
 * «ما فيه متدربون للتحضير» له ثلاثة أسباب مختلفة تماماً وعلاجها مختلف:
 *   ① الجدول يُسند شعبة لمدرّب، وتلك الشعبة ما فيها تسجيل أصلاً.
 *   ② فيها تسجيل لكن باسم مدرّب آخر في سجل المقررات.
 *   ③ فيها تسجيل ولا أحد مُسند لها في الجدول.
 * هذه الشاشة تعرض الثلاثة صفاً صفاً فيعرف الإداري ماذا يصلح بالضبط.
 * ============================================================ */
function courseProbe(courseName){
  const nrm=s=>String(s||'').replace(/\s+/g,' ').trim();
  const gkey=g=>String(g==null?'':g).replace(/[^0-9]/g,'')||nrm(g);
  const rows=(allCourses||[]).filter(c=>sameCourse(c.course,courseName));
  const byGrp={};
  rows.forEach(c=>{
    const g=gkey(c.grp)||'—';
    const o=byGrp[g]||(byGrp[g]={grp:c.grp||'—',ids:new Set(),trainers:{},active:0,past:0});
    o.ids.add(String(c.sid));
    const t=nrm(c.trainer)||'(بلا مدرّب)';
    o.trainers[t]=(o.trainers[t]||0)+1;
    if(isActive(c.status))o.active++; else o.past++;
  });
  // مَن هو مُسند لهذه المادة في «الجدول»، ولأي شعبة وأي أيام
  const sched={};
  for(const g in (schedule||{})){
    for(const sl in (schedule[g]||{})){
      const v=schedule[g][sl]; if(!v||!sameCourse(v.course,courseName))continue;
      const k=gkey(g)||'—';
      const o=sched[k]||(sched[k]={grp:g,trainers:{}});
      const day=String(sl).split('|')[0]||'';
      const tl=schTrainerList(v.trainer);        // قد تحمل الخلية عدة مدربين
      (tl.length?tl:['(بلا مدرّب)']).forEach(t=>{
        (o.trainers[t]||(o.trainers[t]=new Set())).add(day);
      });
    }
  }
  const keys=[...new Set([...Object.keys(byGrp),...Object.keys(sched)])]
    .sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  return keys.map(k=>{
    const e=byGrp[k], s=sched[k];
    const recTrainers=e?Object.keys(e.trainers):[];
    const schTrainers=s?Object.keys(s.trainers):[];
    let state,fix;
    if(!e||!e.ids.size){ state='لا تسجيل'; fix='سجّل المتدربين في هذه المادة والشعبة من «تسجيل جماعي»'; }
    else if(!schTrainers.length){ state='بلا مدرّب في الجدول'; fix='أسند المادة لمدرّب في «الجدول» ليظهر له التحضير'; }
    else if(!e.active){ state='كلهم سابق'; fix='المواد السابقة لا تُحضَّر — لا شيء يُصلح'; }
    else if(recTrainers.some(t=>schTrainers.includes(t))){ state='مطابق'; fix=''; }
    else { state='مختلف'; fix='الجدول يُسندها لـ«'+schTrainers.join('، ')+'» وسجل المقررات باسم «'+recTrainers.join('، ')+'» — يصل التحضير للمُجدوَل بعد نشر الخادم الجديد'; }
    return {grp:(e&&e.grp)||(s&&s.grp)||k, n:e?e.ids.size:0, active:e?e.active:0, past:e?e.past:0,
            recTrainers, schTrainers, days:s?Object.fromEntries(Object.entries(s.trainers).map(([t,d])=>[t,[...d]])):{},
            state, fix};
  });
}
function openCourseProbe(preCourse){
  const names=[...new Set((allCourses||[]).map(c=>c.course).filter(Boolean))]
    .sort((a,b)=>String(a).localeCompare(String(b),'ar'));
  const fromSched=new Set();
  for(const g in (schedule||{}))for(const sl in (schedule[g]||{})){const v=schedule[g][sl];if(v&&v.course)fromSched.add(v.course);}
  const all=[...new Set([...names,...fromSched])].sort((a,b)=>String(a).localeCompare(String(b),'ar'));
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='crsProbeModal';
  ov.innerHTML=`<div class="modal" style="max-width:760px;max-height:90vh;overflow-y:auto">
    <div class="modal-title"><span>🔍 فحص مادة — وين متدربوها ومَن يدرّسها</span><button class="modal-close" onclick="document.getElementById('crsProbeModal').remove()">✕</button></div>
    <div class="alert ab" style="margin:6px 0 14px;font-size:12.5px"><span class="aicon">ℹ️</span>
      «ما فيه متدربون للتحضير» يصير لثلاثة أسباب: الشعبة بلا تسجيل · أو مسجّلة باسم مدرّب آخر · أو ما أحد مُسند لها في الجدول. هنا تشوف كل شعبة وسببها.</div>
    <div class="ctl-row" style="margin-bottom:0">
      <select id="crsProbeSel" onchange="runCourseProbe()" style="flex:1 1 260px;min-width:0;font-size:13px">
        <option value="">— اختر المادة —</option>
        ${all.map(c=>`<option value="${escAttr(c)}"${c===preCourse?' selected':''}>${esc(c)}</option>`).join('')}
      </select>
    </div>
    <div id="crsProbeOut" style="margin-top:14px"><div style="color:var(--muted);font-size:13px;padding:10px">اختر مادة.</div></div>
  </div>`;
  document.body.appendChild(ov);
  if(preCourse)runCourseProbe();
}
function runCourseProbe(){
  const box=document.getElementById('crsProbeOut'); if(!box)return;
  const cn=(document.getElementById('crsProbeSel')||{}).value||'';
  if(!cn){box.innerHTML='<div style="color:var(--muted);font-size:13px;padding:10px">اختر مادة.</div>';return;}
  const rows=courseProbe(cn);
  if(!rows.length){box.innerHTML='<div class="alert aw"><span class="aicon">📭</span>ما فيه تسجيل ولا جدول لهذه المادة إطلاقاً.</div>';return;}
  const pill=st=>st==='مطابق'?'<span class="pill pg">مطابق</span>'
    :st==='كلهم سابق'?'<span class="pill" style="background:rgba(150,150,150,.15);color:var(--muted)">كلهم سابق</span>'
    :`<span class="pill pr">${esc(st)}</span>`;
  box.innerHTML=rows.map(r=>`
    <div class="ccard ${r.state==='مطابق'?'cc-g':r.state==='كلهم سابق'?'cc-b':'cc-r'}" style="margin-bottom:9px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div style="font-weight:700;font-size:13.5px">الشعبة ${esc(r.grp)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${r.n?`<span class="pill pb">${r.n} متدرب</span>`:''}
          ${r.past?`<span class="pill" style="background:rgba(150,150,150,.15);color:var(--muted)">${r.past} سابق</span>`:''}
          ${pill(r.state)}
        </div>
      </div>
      <div style="font-size:12.5px;color:var(--muted);margin-top:7px;line-height:1.9">
        <div>📋 في سجل المقررات: <b style="color:var(--text)">${r.recTrainers.length?r.recTrainers.map(esc).join('، '):'—'}</b></div>
        <div>📅 في الجدول: <b style="color:var(--text)">${r.schTrainers.length?r.schTrainers.map(t=>esc(t)+(r.days[t]&&r.days[t].length?` (${r.days[t].map(esc).join('، ')})`:'')).join(' · '):'—'}</b></div>
        ${r.fix?`<div style="margin-top:5px;color:var(--acc-y)">🔧 ${esc(r.fix)}</div>`:''}
        ${r.grp&&r.grp!=='—'?`<div style="margin-top:8px"><button class="btn btn-out btn-sm" onclick="enrollFromProbe('${jsq(cn)}','${jsq(r.grp)}')">🔗 سجّل الشعبة ${esc(r.grp)} في ${esc(cn)}</button></div>`:''}
      </div>
    </div>`).join('')
    +`<div class="btn-eq" style="margin-top:14px">
       <button class="btn btn-b" onclick="enrollFromProbe('${jsq(cn)}','${jsq((rows[0]||{}).grp||'')}')">🔗 تسجيل جماعي</button>
       <button class="btn btn-out" onclick="document.getElementById('crsProbeModal').remove();showAPage('schedule',document.getElementById('sn-schedule'))">📅 افتح الجدول</button>
     </div>`;
}
/* 🔗 الانتقال من «فحص مادة» للتسجيل الجماعي — كان يفتح الصفحة فاضية على أول
   شعبة، فيضيع عن المستخدم أي مادة وأي شعبة كان يفحص. الآن نحمل الاثنين
   ونحدّد المادة وكل متدربي الشعبة جاهزين للتسجيل. */
function enrollFromProbe(course,grp){
  document.getElementById('crsProbeModal')?.remove();
  window._mcTab='enroll';
  if(grp&&grp!=='—')window._enrGrp=String(grp);
  window._enrPre={course:String(course||'')};
  showAPage('manage_courses',document.getElementById('sn-manage_courses'));
}
window.enrollFromProbe=enrollFromProbe;
window.openCourseProbe=openCourseProbe;window.runCourseProbe=runCourseProbe;window.courseProbe=courseProbe;

/* ============ تخريج دفعة + كشف التخرّج + قائمة الخريجين ============ */
function gradActiveStudents(){
  return [...new Map(students.map(s=>[s.id,s])).values()];
}
function openGraduateBatch(){
  const active=gradActiveStudents();
  const grps=[...new Set(active.map(s=>s.grp).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b)));
  const specs=[...new Set(active.map(s=>String(s.spec||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
  const fld="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px";
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='gradModal';
  ov.innerHTML=`<div class="modal" style="max-width:640px;max-height:90vh;overflow-y:auto">
    <div class="modal-title"><span>🎓 تخريج دفعة</span><button class="modal-close" onclick="document.getElementById('gradModal').remove()">✕</button></div>
    <div class="alert ab" style="margin:6px 0 14px"><span class="aicon">ℹ️</span>يُعلَّم المختارون «خرّيج» وتُنقل بياناتهم (المقررات والدرجات والغياب والطلبات) إلى الأرشيف — يخفّ النظام ويبقى سجلّهم للرجوع وإصدار الكشوف.</div>
    <div class="mform-group"><label>اسم الدفعة</label><input id="grad_batch" placeholder="مثال: دفعة 2027" value="دفعة ${new Date().getFullYear()}" style="${fld}"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
      <select id="grad_grp" onchange="gradFilter()" style="${fld};flex:1;min-width:130px"><option value="">كل الشعب</option>${grps.map(g=>`<option value="${esc(g)}">شعبة ${esc(g)}</option>`).join('')}</select>
      <select id="grad_spec" onchange="gradFilter()" style="${fld};flex:1;min-width:130px"><option value="">كل التخصصات</option>${specs.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <label style="display:flex;gap:6px;align-items:center;font-size:13px;cursor:pointer"><input type="checkbox" id="grad_all" onclick="gradToggleAll(this.checked)"> تحديد كل الظاهر</label>
      <span id="grad_count" style="font-size:12px;color:var(--muted)">0 مختار</span>
    </div>
    <div id="grad_list" style="border:1px solid var(--border);border-radius:10px;max-height:320px;overflow:auto"></div>
    <div style="display:flex;gap:10px;margin-top:16px">
      <button class="btn btn-out" style="flex:1" onclick="document.getElementById('gradModal').remove()">إلغاء</button>
      <button class="btn btn-g" style="flex:1" onclick="applyGraduateBatch()">🎓 تخريج المختارين</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  gradFilter();
}
function gradFilter(){
  const g=(document.getElementById('grad_grp')||{}).value||'';
  const sp=(document.getElementById('grad_spec')||{}).value||'';
  const active=gradActiveStudents()
    .filter(s=>(!g||String(s.grp)===g)&&(!sp||String(s.spec||'').trim()===sp))
    .sort((a,b)=>String(a.grp).localeCompare(String(b.grp))||String(a.name).localeCompare(b.name,'ar'));
  const list=document.getElementById('grad_list');
  if(!list)return;
  list.innerHTML=active.length?active.map(s=>`<label style="display:flex;gap:10px;align-items:center;padding:9px 12px;border-bottom:1px solid var(--border);cursor:pointer;font-size:13px">
    <input type="checkbox" class="grad_chk" value="${esc(s.id.toString())}" onchange="gradCount()">
    <span style="font-weight:600">${esc(s.name)}</span>
    <span style="color:var(--muted);font-size:12px;margin-inline-start:auto">${esc(s.id.toString())} · شعبة ${esc(s.grp||'—')} · ${esc(s.spec||'—')}</span>
  </label>`).join(''):'<div style="padding:16px;text-align:center;color:var(--muted);font-size:13px">لا يوجد متدربون مطابقون</div>';
  const allc=document.getElementById('grad_all');if(allc)allc.checked=false;
  gradCount();
}
function gradToggleAll(ch){document.querySelectorAll('.grad_chk').forEach(c=>c.checked=ch);gradCount();}
function gradCount(){const n=document.querySelectorAll('.grad_chk:checked').length;const el=document.getElementById('grad_count');if(el)el.textContent=n+' مختار';}
async function applyGraduateBatch(){
  const sids=[...document.querySelectorAll('.grad_chk:checked')].map(c=>c.value);
  if(!sids.length){showToast('اختر متدرباً واحداً على الأقل','w');return;}
  const batch=(document.getElementById('grad_batch').value||'دفعة').trim();
  if(!confirm(`تأكيد تخريج ${sids.length} متدرب ضمن «${batch}»؟\nستُنقل بياناتهم إلى الأرشيف ويختفون من القوائم النشطة (سجلّهم يبقى للرجوع).`))return;
  showToast('جاري التخريج والأرشفة...','i');
  try{
    const res=await jsonpCall({action:'graduateBatch',data:JSON.stringify({sids:sids,batch:batch})});
    if(res&&res.status==='ok'){
      /* 🚨 كانت الأرشفة تفشل صامتةً فيُقال «تم التخريج وأرشفة بياناتهم»
         ثم يُفتح كشف التخرّج فارغاً. الآن العدد الحقيقي والسبب يظهران. */
      const arcN=parseInt(res.archived,10)||0;
      if(res.archiveError)
        showToast('⚠️ تم تخريج '+res.graduated+' لكن تعذّرت أرشفة سجلاتهم: '+res.archiveError,'e');
      else if(!arcN)
        showToast('⚠️ تم تخريج '+res.graduated+' ولم يُؤرشف أي سجلّ — كشف التخرّج سيظهر فارغاً','w');
      else showToast('✅ تم تخريج '+res.graduated+' متدرب وأرشفة '+arcN+' سجلّاً','s');
      document.getElementById('gradModal')?.remove();
      _gradArc=null;                       // الأرشيف تغيّر — أعد قراءته
      await loadAdmin().catch(()=>{});
      showAPage('graduates',document.getElementById('sn-graduates'));
    }else{showToast('تعذّر التخريج — تأكد من نشر الخادم','e');}
  }catch(e){showToast('تعذّر الاتصال — حاول مرة أخرى','e');}
}
// قائمة الخريجين + كشف التخرّج
function openGraduatesList(){
  const grads=[...graduates].sort((a,b)=>String(b.gradBatch||'').localeCompare(String(a.gradBatch||''))||String(a.name).localeCompare(b.name,'ar'));
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='gradsModal';
  ov.innerHTML=`<div class="modal" style="max-width:640px;max-height:90vh;overflow-y:auto">
    <div class="modal-title"><span>🎓 الخريجون (${grads.length})</span><button class="modal-close" onclick="document.getElementById('gradsModal').remove()">✕</button></div>
    ${grads.length?`<div style="border:1px solid var(--border);border-radius:10px;overflow:hidden">${grads.map(s=>`
      <div style="display:flex;gap:10px;align-items:center;padding:11px 13px;border-bottom:1px solid var(--border)">
        ${avatarHTML(s,38)}
        <div style="flex:1"><div style="font-weight:600;font-size:14px">${esc(s.name)}</div>
          <div style="font-size:12px;color:var(--muted)">${esc(s.id.toString())} · ${esc(s.spec||'—')}${s.gradBatch?' · '+esc(s.gradBatch):''}</div></div>
        <button class="btn btn-b btn-sm" onclick="printGraduateTranscript('${jsq(s.id.toString())}')">🖨️ كشف تخرّج</button>
      </div>`).join('')}</div>`
    :'<div class="empty"><div class="empty-icon">🎓</div>لا يوجد خريجون بعد</div>'}
  </div>`;
  document.body.appendChild(ov);
}
async function printGraduateTranscript(sid){
  showToast('جاري تجهيز كشف التخرّج...','i');
  const st=graduates.find(s=>String(s.id)===String(sid))||students.find(s=>String(s.id)===String(sid))||{id:sid,name:'',spec:''};
  let arc=[];
  try{ arc=await fetchSheet('أرشيف المقررات!A:M'); }catch(e){ arc=[]; }
  // صفوف هذا الخرّيج (العمود B = الرقم) مع إزالة التكرار حسب المفتاح (العمود A)
  const seen={},rows=[];
  for(let i=1;i<arc.length;i++){
    const r=arc[i]; if(!r||dg(r[1])!==dg(sid))continue;
    const k=n0(r[0]); if(seen[k])continue; seen[k]=1;
    // نحتفظ بالرقم والنصف لضمان مطابقة السجل المؤرشف الصحيح
    rows.push({sid:n0(r[1]),course:n0(r[5]),code:n0(r[4]),grp:n0(r[3]),pct:num(r[7]),abs:num(r[8]),letter:cleanLegacyLetter(r[9]),term:n0(r[10])});
  }
  if(!rows.length){showToast('لا توجد بيانات مؤرشفة لهذا الخرّيج بعد','w');return;}
  /* 🚨 ثلاثة أخطاءٍ كانت هنا، وكلها تُجمِّل الكشف:
     • المعدّل كان يستبعد كل مقرر درجته صفر (c.pct>0)، فالراسب بصفر
       يختفي من الحساب ويتخرّج بمعدّلٍ لا يعكس رسوبه.
     • «المجتازة» كانت pct>=60 وحدها، فمقرّرٌ مرصودٌ «راسب» بدرجة ٧٠
       يُعدّ مجتازاً — والمنصة كلها تحكم بـisFailed لا بالرقم وحده.
     • الصفر كان يُطبع «—» فيبدو كأن الدرجة لم تُرصد.
     الآن الحساب واحدٌ في الكشف والصفحة معاً عبر gxStats. */
  const stt=gxStats(rows);
  const avg=stt.avg, passed=stt.passed, done=rows.filter(c=>c.pct>0);
  const grade=n=>gxGrade(n);
  const body=`
    <div style="text-align:center;margin-bottom:18px">
      <div style="font-size:22px;font-weight:800;color:#0a2348">كشف تخرّج المتدرّب</div>
      <div style="color:var(--acc-y);font-weight:700;letter-spacing:1px">معهد المعرفة والإبداع العالي للتدريب</div>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:13px">
      <tr><td style="padding:6px 10px;border:1px solid #c5cfdd;background:#f4f7fb;font-weight:700;width:120px">الاسم</td><td style="padding:6px 10px;border:1px solid #c5cfdd">${esc(st.name||'')}</td>
          <td style="padding:6px 10px;border:1px solid #c5cfdd;background:#f4f7fb;font-weight:700;width:120px">الرقم التدريبي</td><td style="padding:6px 10px;border:1px solid #c5cfdd">${esc(String(sid))}</td></tr>
      <tr><td style="padding:6px 10px;border:1px solid #c5cfdd;background:#f4f7fb;font-weight:700">التخصص</td><td style="padding:6px 10px;border:1px solid #c5cfdd">${esc(st.spec||'—')}</td>
          <td style="padding:6px 10px;border:1px solid #c5cfdd;background:#f4f7fb;font-weight:700">الدفعة</td><td style="padding:6px 10px;border:1px solid #c5cfdd">${esc(st.gradBatch||'—')}</td></tr>
    </table>
    <table style="width:100%;border-collapse:collapse;font-size:12.5px">
      <thead><tr>
        <th style="padding:8px;border:1px solid #0a2348;background:#0a2348;color:#fff">#</th>
        <th style="padding:8px;border:1px solid #0a2348;background:#0a2348;color:#fff;text-align:right">المقرر</th>
        <th style="padding:8px;border:1px solid #0a2348;background:#0a2348;color:#fff">الفصل التدريبي</th>
        <th style="padding:8px;border:1px solid #0a2348;background:#0a2348;color:#fff">الدرجة</th>
        <th style="padding:8px;border:1px solid #0a2348;background:#0a2348;color:#fff">الغياب</th>
        <th style="padding:8px;border:1px solid #0a2348;background:#0a2348;color:#fff">التقدير</th>
      </tr></thead>
      <tbody>${rows.map((c,i)=>`<tr>
        <td style="padding:6px 8px;border:1px solid #c5cfdd;text-align:center">${i+1}</td>
        <td style="padding:6px 8px;border:1px solid #c5cfdd;text-align:right">${esc(c.course)}</td>
        <td style="padding:6px 8px;border:1px solid #c5cfdd;text-align:center">${esc(fmtTerm(c.term)||'—')}</td>
        <td style="padding:6px 8px;border:1px solid #c5cfdd;text-align:center;font-weight:700${isFailed(c)?';color:#b3121f':''}">${esc(String(effPct(c)))}</td>
        <td style="padding:6px 8px;border:1px solid #c5cfdd;text-align:center">${esc(String(Math.round((parseFloat(c.abs)||0)*10)/10))}%</td>
        <td style="padding:6px 8px;border:1px solid #c5cfdd;text-align:center">${isFailed(c)?'غير مجتاز':grade(effPct(c))}</td>
      </tr>`).join('')}</tbody>
    </table>
    <table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:13px">
      <tr>
        <td style="padding:8px 10px;border:1px solid #c5cfdd;background:#f4f7fb;font-weight:700;text-align:center">عدد المقررات</td>
        <td style="padding:8px 10px;border:1px solid #c5cfdd;text-align:center">${rows.length}</td>
        <td style="padding:8px 10px;border:1px solid #c5cfdd;background:#f4f7fb;font-weight:700;text-align:center">المجتازة</td>
        <td style="padding:8px 10px;border:1px solid #c5cfdd;text-align:center">${passed}</td>
        <td style="padding:8px 10px;border:1px solid #c5cfdd;background:#f4f7fb;font-weight:700;text-align:center">المعدل العام</td>
        <td style="padding:8px 10px;border:1px solid #c5cfdd;text-align:center;font-weight:800;color:#0a2348">${stt.graded?avg+' — '+grade(avg):'—'}</td>
      </tr>
    </table>
    <div style="display:flex;justify-content:space-between;margin-top:44px;font-size:13px;color:#1a2942">
      <div style="text-align:center">مدير الأكاديمية<br><br>............................</div>
      <div style="text-align:center">ختم المعهد<br><br>............................</div>
    </div>`;
  if(typeof openReport==='function'&&typeof reportShell==='function'){
    openReport(reportShell('كشف تخرّج — '+(st.name||sid),'كشف تخرّج',body));
  }else{
    const w=window.open('','_blank');
    w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>كشف تخرّج</title></head><body style="font-family:Tajawal,Arial,sans-serif;max-width:800px;margin:20px auto;padding:0 20px">'+body+'<div style="text-align:center;margin-top:24px" class="no-print"><button onclick="print()">🖨️ طباعة</button></div></body></html>');
    w.document.close();
  }
}

/* ═══════════════ 🎓 الخريجون — سجلٌّ كامل، لا قائمة أسماء ═══════════════
   كان الخريجون نافذةً صغيرة: اسمٌ ورقمٌ وزرُّ كشف. والبيانات كلها موجودة
   في «أرشيف المقررات» ولا أحد يراها. هذه الصفحة تقرأ الأرشيف مرةً واحدة
   وتبني منه كل شيء: الإحصاءات، والتصفية، وملفَّ كل خرّيج، والتصدير.

   ⚠️ حسابُ المعدّل والاجتياز هنا هو نفسه المستعمل في كل المنصة
   (isFailed/effPct) — لا نسخةٌ ثانية تختلف عنه بصمت. */
const GRAD_ARC_RANGE='أرشيف المقررات!A:M';
let _gradArc=null, _gradArcErr='', _gradArcBusy=false;
async function gxLoad(force){
  if(_gradArc&&!force)return _gradArc;
  if(_gradArcBusy)return _gradArc||[];
  _gradArcBusy=true; _gradArcErr='';
  try{ _gradArc=await fetchSheet(GRAD_ARC_RANGE)||[]; }
  catch(e){ _gradArc=null; _gradArcErr=String(e&&e.message||e||'تعذّرت القراءة'); }
  _gradArcBusy=false;
  return _gradArc||[];
}
/* صفوف خرّيجٍ واحد من الأرشيف — بلا تكرارٍ لنفس المفتاح */
function gxRows(sid){
  const arc=_gradArc||[], seen={}, out=[];
  for(let i=1;i<arc.length;i++){
    const r=arc[i]; if(!r||dg(r[1])!==dg(sid))continue;
    const k=n0(r[0]); if(k){ if(seen[k])continue; seen[k]=1; }
    out.push({key:n0(r[0]),sid:n0(r[1]),name:n0(r[2]),grp:n0(r[3]),code:n0(r[4]),
      course:n0(r[5]),trainer:n0(r[6]),pct:num(r[7]),abs:num(r[8]),
      letter:cleanLegacyLetter(r[9]),term:n0(r[10]),status:n0(r[11]),batch:n0(r[12])});
  }
  out.sort((a,b)=>termSortKey(a.term).localeCompare(termSortKey(b.term))
    ||String(a.course).localeCompare(String(b.course),'ar'));
  return out;
}
/* ساعات المقرر من الخطة الدراسية — للمعدّل الموزون حين تُعرف */
function gxHours(c){
  const k=cnk_(c&&c.course), code=String((c&&c.code)||'').trim();
  const hit=(catalog||[]).find(x=>String(x.code||'').trim()===code)
         ||(catalog||[]).find(x=>cnk_(x.name||x.course)===k);
  const h=parseFloat(hit&&hit.hours)||0;
  return h>0?h:0;
}
/* 🚨 الحساب الموحّد. ثلاثة أخطاءٍ كانت هنا في كشف التخرّج:
   • المقرر بدرجة صفر كان يُستبعد من المعدّل، فيتخرّج بمعدّلٍ لا يراه رسوبه.
   • «المجتازة» كانت pct>=60 وحدها، فمقرّرٌ مكتوبٌ «راسب» بدرجة ٧٠ يُعدّ مجتازاً.
   • الصفر كان يُطبع «—» فيبدو كأن الدرجة لم تُرصد أصلاً. */
function gxStats(rows){
  const n=rows.length;
  const passed=rows.filter(c=>isPass(c)).length;
  const failed=rows.filter(c=>isFailed(c)).length;
  const graded=rows.filter(c=>String(c.letter||'').trim()!==''||(parseFloat(c.pct)||0)>0||isFailed(c));
  const sum=graded.reduce((a,c)=>a+effPct(c),0);
  const avg=graded.length?Math.round(sum/graded.length*10)/10:0;
  let wSum=0,wTot=0,anyH=false;
  graded.forEach(c=>{const h=gxHours(c); if(h){anyH=true; wSum+=effPct(c)*h; wTot+=h;}});
  const wavg=(anyH&&wTot)?Math.round(wSum/wTot*10)/10:null;
  const absAvg=n?Math.round(rows.reduce((a,c)=>a+(parseFloat(c.abs)||0),0)/n*10)/10:0;
  const terms=[...new Set(rows.map(c=>String(c.term||'').trim()).filter(Boolean))];
  return {n,passed,failed,graded:graded.length,avg,wavg,absAvg,terms:terms.length,
          grade:graded.length?gxGrade(avg):'—'};
}
function gxGrade(v){
  const n=parseFloat(v)||0;
  return n>=90?'ممتاز':n>=80?'جيد جداً':n>=70?'جيد':n>=60?'مقبول':'راسب';
}
function gxGradeCls(g){
  return g==='ممتاز'?'pg':g==='جيد جداً'?'pb':g==='جيد'?'pb':g==='مقبول'?'py':'pr';
}
/* كل الخريجين مع إحصاءاتهم — يُعاد بناؤه بعد تحميل الأرشيف */
function gxAll(){
  return (graduates||[]).map(s=>{
    const rows=_gradArc?gxRows(s.id):[];
    return Object.assign({},s,{_rows:rows,_st:gxStats(rows)});
  });
}
function gxBatches(){ return [...new Set((graduates||[]).map(s=>String(s.gradBatch||'').trim()).filter(Boolean))].sort().reverse(); }
function gxSpecs(){ return [...new Set((graduates||[]).map(s=>String(s.spec||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar')); }
function gxVal(id){ return String((document.getElementById(id)||{}).value||'').trim(); }
function gxFiltered(){
  const q=gxVal('gxQ'), b=gxVal('gxBatch'), sp=gxVal('gxSpec'), gr=gxVal('gxGrade'), so=gxVal('gxSort')||'batch';
  let list=gxAll();
  /* ⚠️ كان البحث بالاسم يرجّع الجميع: أرقام الاستعلام تُستخرج بـreplace،
     فكلمةٌ بلا أرقام تصير نصّاً فارغاً، و'801'.includes('') صحيحٌ دائماً. */
  if(q){
    const nq=q.replace(/\s+/g,''), dq=nq.replace(/[^0-9]/g,'');
    list=list.filter(s=>String(s.name||'').replace(/\s+/g,'').includes(nq)
                     || (!!dq && dg(s.id).includes(dq)));
  }
  if(b)list=list.filter(s=>String(s.gradBatch||'').trim()===b);
  if(sp)list=list.filter(s=>String(s.spec||'').trim()===sp);
  if(gr)list=list.filter(s=>s._st.grade===gr);
  const cf=gxVal('gxCert');
  if(cf==='no')list=list.filter(s=>!gxCert(s));
  else if(cf==='yes')list=list.filter(s=>!!gxCert(s));
  const cmp={
    batch:(a,b2)=>String(b2.gradBatch||'').localeCompare(String(a.gradBatch||''))||String(a.name).localeCompare(b2.name,'ar'),
    name:(a,b2)=>String(a.name).localeCompare(b2.name,'ar'),
    avgD:(a,b2)=>b2._st.avg-a._st.avg,
    avgA:(a,b2)=>a._st.avg-b2._st.avg,
    id:(a,b2)=>String(a.id).localeCompare(String(b2.id),'en',{numeric:true})
  }[so]||((a,b2)=>0);
  return list.sort(cmp);
}
function gxBar(label,n,max,color){
  const w=max?Math.max(2,Math.round(n/max*100)):0;
  return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:12px">
    <div style="flex:0 0 110px;color:var(--muted);text-align:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${escAttr(label)}">${esc(label)}</div>
    <div style="flex:1;background:rgba(127,127,127,.14);border-radius:6px;height:14px;overflow:hidden">
      <div style="width:${w}%;height:100%;background:${color};border-radius:6px"></div></div>
    <div style="flex:0 0 34px;text-align:center;font-weight:700">${n}</div></div>`;
}
function gxCharts(list){
  const by=(fn)=>{const m={};list.forEach(s=>{const k=fn(s)||'—';m[k]=(m[k]||0)+1;});return m;};
  const mkBlock=(title,map,color,order)=>{
    const ks=order||Object.keys(map).sort((a,b)=>map[b]-map[a]);
    const max=Math.max(1,...ks.map(k=>map[k]||0));
    return `<div style="flex:1 1 260px;min-width:240px;border:1px solid var(--border);border-radius:12px;padding:13px">
      <div style="font-weight:700;font-size:13px;margin-bottom:9px">${title}</div>
      ${ks.filter(k=>map[k]).map(k=>gxBar(k,map[k],max,color)).join('')||'<div style="color:var(--muted);font-size:12px">لا بيانات</div>'}</div>`;
  };
  const GR=['ممتاز','جيد جداً','جيد','مقبول','راسب','—'];
  return `<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px">
    ${mkBlock('🏅 توزيع التقديرات',by(s=>s._st.grade),'linear-gradient(90deg,#2e9e5b,#6ab8f7)',GR)}
    ${mkBlock('🎓 الخريجون لكل دفعة',by(s=>String(s.gradBatch||'').trim()),'linear-gradient(90deg,#6ab8f7,#1a3a6b)')}
    ${mkBlock('🧭 الخريجون لكل تخصص',by(s=>String(s.spec||'').trim()),'linear-gradient(90deg,#c9a227,#f4a261)')}
  </div>`;
}
function gxTiles(list){
  const withD=list.filter(s=>s._st.graded>0);
  const avg=withD.length?Math.round(withD.reduce((a,s)=>a+s._st.avg,0)/withD.length*10)/10:0;
  const top=withD.slice().sort((a,b)=>b._st.avg-a._st.avg)[0];
  const tile=(n,l,sub)=>`<div class="mcard" style="flex:1 1 150px;min-width:140px;text-align:center;padding:15px">
    <div class="mnum" style="font-size:25px;font-weight:800;color:var(--acc-b)">${n}</div>
    <div style="font-size:12px;color:var(--muted);margin-top:3px">${l}</div>
    ${sub?`<div style="font-size:11px;color:var(--muted);opacity:.8;margin-top:2px">${sub}</div>`:''}</div>`;
  return `<div style="display:flex;gap:11px;flex-wrap:wrap;margin-bottom:16px">
    ${tile(list.length,'خرّيج معروض')}
    ${tile(gxBatches().length,'دفعة')}
    ${tile(gxSpecs().length,'تخصص')}
    ${(()=>{const n=list.filter(x=>gxCert(x)).length;
      return tile(n+' / '+list.length,'شهادة مرفوعة',n<list.length?(list.length-n)+' بلا رابط':'الكل مكتمل');})()}
    ${tile(avg||'—','متوسط المعدل العام',withD.length?`من ${withD.length} سجلّ مكتمل`:'لم يُقرأ الأرشيف بعد')}
    ${top?tile(top._st.avg,'أعلى معدل',esc(top.name)):''}
  </div>`;
}
function gxRowHtml(s){
  const st=s._st, g=st.grade;
  return `<tr>
    <td style="text-align:start;padding:9px 10px">
      <div style="display:flex;align-items:center;gap:9px">${avatarHTML(s,32)}
        <div><div style="font-weight:700;font-size:13px">${esc(s.name)}</div>
          <div style="font-size:11px;color:var(--muted)">${esc(String(s.id))}</div></div></div></td>
    <td>${esc(s.spec||'—')}</td>
    <td>${esc(s.gradBatch||'—')}</td>
    <td>${st.n||'—'}</td>
    <td>${st.n?`<span style="color:var(--acc-g);font-weight:700">${st.passed}</span>${st.failed?` · <span style="color:var(--acc-r);font-weight:700">${st.failed}</span>`:''}`:'—'}</td>
    <td style="font-weight:800">${st.graded?st.avg:'—'}</td>
    <td>${st.graded?`<span class="pill ${gxGradeCls(g)}">${esc(g)}</span>`:'<span style="color:var(--muted)">بلا سجلّ</span>'}</td>
    <td>${gxCertCell(s)}</td>
    <td style="white-space:nowrap">
      <button class="btn btn-sm btn-b" onclick="gxProfile('${jsq(String(s.id))}')">📄 الملف</button>
      <button class="btn btn-sm btn-out" onclick="printGraduateTranscript('${jsq(String(s.id))}')">🖨️ كشف</button></td></tr>`;
}
function gxTable(list){
  if(!list.length)return `<div class="empty" style="margin-top:18px"><div class="empty-icon">🔍</div>ما فيه خرّيج مطابق</div>`;
  return `<div style="overflow-x:auto;border:1px solid var(--border);border-radius:12px">
  <table style="width:100%;border-collapse:collapse;font-size:12.5px">
    <thead><tr style="background:rgba(106,184,247,.10)">
      <th style="padding:10px;text-align:start">الخرّيج</th><th style="padding:10px">التخصص</th>
      <th style="padding:10px">الدفعة</th><th style="padding:10px">المقررات</th>
      <th style="padding:10px" title="المجتازة · غير المجتازة">مجتاز · راسب</th>
      <th style="padding:10px">المعدل</th><th style="padding:10px">التقدير</th>
      <th style="padding:10px" title="رابط الشهادة الإلكترونية">الشهادة</th><th style="padding:10px">إجراءات</th>
    </tr></thead><tbody>${list.map(gxRowHtml).join('')}</tbody></table></div>`;
}
function gxBody(){
  const list=gxFiltered();
  return gxTiles(list)+gxCharts(list)
    +`<div style="font-size:12px;color:var(--muted);margin:0 2px 7px">يُعرض ${list.length} من ${(graduates||[]).length} خرّيجاً</div>`
    +gxTable(list);
}
function gxApply(){ const h=document.getElementById('gxBody'); if(h)h.innerHTML=gxBody(); }
function gxReset(){ ['gxQ','gxBatch','gxSpec','gxGrade','gxCert'].forEach(i=>{const e=document.getElementById(i);if(e)e.value='';}); gxApply(); }
async function gxRefresh(){
  const h=document.getElementById('gxBody'); if(h)h.innerHTML='<div class="empty" style="margin-top:18px"><div class="sp"></div>جاري قراءة أرشيف المقررات...</div>';
  await gxLoad(true); gxApply(); gxWarn();
  showToast(_gradArcErr?'تعذّرت قراءة الأرشيف':'تم تحديث سجلات الخريجين',_gradArcErr?'e':'s');
}
function gxWarn(){
  const w=document.getElementById('gxWarn'); if(!w)return;
  if(_gradArcErr){ w.style.display='block';
    w.innerHTML=`<span class="aicon">⚠️</span>تعذّرت قراءة «أرشيف المقررات» — تُعرض الأسماء بلا درجات. (${esc(_gradArcErr)})`;
    return; }
  const noRec=(graduates||[]).length&&_gradArc&&gxAll().filter(s=>!s._st.n).length;
  if(noRec){ w.style.display='block';
    w.innerHTML=`<span class="aicon">📦</span>${noRec} خرّيجاً بلا سجلّ في الأرشيف — تخرّجوا قبل تفعيل الأرشفة، أو لم تُؤرشف أنصافهم بعد.`;
    return; }
  w.style.display='none';
}
/* 📄 ملف الخرّيج: سجلّه كاملاً بلا مغادرة الصفحة */
function gxProfile(sid){
  const s=(graduates||[]).find(x=>String(x.id)===String(sid))
       ||(students||[]).find(x=>String(x.id)===String(sid));
  if(!s){showToast('ما لقيت الخرّيج','w');return;}
  const rows=_gradArc?gxRows(sid):[], st=gxStats(rows);
  const byTerm={};
  rows.forEach(c=>{const k=String(c.term||'—').trim()||'—';(byTerm[k]=byTerm[k]||[]).push(c);});
  const terms=Object.keys(byTerm).sort((a,b)=>termSortKey(a).localeCompare(termSortKey(b)));
  const kpi=(n,l)=>`<div style="flex:1 1 96px;min-width:92px;text-align:center;border:1px solid var(--border);border-radius:10px;padding:10px">
    <div style="font-size:19px;font-weight:800;color:var(--acc-b)">${n}</div>
    <div style="font-size:11px;color:var(--muted);margin-top:2px">${l}</div></div>`;
  const courseRow=c=>{
    const f=isFailed(c), p=effPct(c);
    return `<tr>
      <td style="padding:6px 9px;text-align:start">${esc(c.course||'—')}${c.code?`<span style="color:var(--muted);font-size:11px"> · ${esc(c.code)}</span>`:''}</td>
      <td style="padding:6px 9px;text-align:center;font-weight:700;color:${f?'var(--acc-r)':'inherit'}">${esc(String(p))}</td>
      <td style="padding:6px 9px;text-align:center">${esc(c.letter||'—')}</td>
      <td style="padding:6px 9px;text-align:center">${esc(String(Math.round((parseFloat(c.abs)||0)*10)/10))}%</td>
      <td style="padding:6px 9px;text-align:center">${f?'<span class="pill pr">غير مجتاز</span>':'<span class="pill pg">مجتاز</span>'}</td></tr>`;
  };
  document.getElementById('gxProfModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='gxProfModal';
  ov.innerHTML=`<div class="modal" style="max-width:760px;width:100%;max-height:92vh;overflow-y:auto">
    <div class="modal-title"><span>📄 ملف الخرّيج</span>
      <button class="modal-close" onclick="document.getElementById('gxProfModal').remove()">✕</button></div>
    <div style="display:flex;gap:13px;align-items:center;margin-bottom:14px">${avatarHTML(s,58)}
      <div><div style="font-weight:800;font-size:17px">${esc(s.name)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:3px">${esc(String(s.id))} · ${esc(s.spec||'—')}${s.gradBatch?' · دفعة '+esc(s.gradBatch):''}</div></div></div>
    <div style="display:flex;gap:9px;flex-wrap:wrap;margin-bottom:14px">
      ${kpi(st.n||'—','مقرر')}${kpi(st.passed,'مجتاز')}${kpi(st.failed,'غير مجتاز')}
      ${kpi(st.graded?st.avg:'—','المعدل العام')}
      ${kpi(st.wavg!=null?st.wavg:'—','موزون بالساعات')}
      ${kpi(st.absAvg+'%','متوسط الغياب')}</div>
    ${st.n?terms.map(t=>`<div class="stitle" style="margin-top:12px">${esc(fmtTerm(t)||t)}</div>
      <div style="overflow-x:auto;border:1px solid var(--border);border-radius:10px">
      <table style="width:100%;border-collapse:collapse;font-size:12px">
        <thead><tr style="background:rgba(106,184,247,.10)">
          <th style="padding:8px;text-align:start">المقرر</th><th style="padding:8px">الدرجة</th>
          <th style="padding:8px">الحرفية</th><th style="padding:8px">الغياب</th><th style="padding:8px">الحالة</th>
        </tr></thead><tbody>${byTerm[t].map(courseRow).join('')}</tbody></table></div>`).join('')
      :`<div class="alert aw"><span class="aicon">📦</span>ما فيه سجلّ مؤرشف لهذا الخرّيج${_gradArcErr?' (تعذّرت قراءة الأرشيف)':''}</div>`}
    ${(()=>{const u=gxCert(s);return `<div class="alert ${u?'as':'aw'}" style="margin-top:12px"><span class="aicon">${u?'🎖️':'📭'}</span>
      ${u?`الشهادة الإلكترونية مرفوعة — <a href="${escUrl(u)}" target="_blank" rel="noopener noreferrer" style="color:var(--acc-b)">🔗 فتحها</a>`
         :'ما فيه رابط شهادة إلكترونية لهذا الخرّيج بعد'}
      <button class="btn btn-out btn-sm" style="margin-inline-start:8px" onclick="document.getElementById('gxProfModal').remove();gxCertEditor()">${u?'✏️ تعديل الرابط':'➕ إضافة رابط'}</button></div>`;})()}
    <div class="btn-row" style="margin-top:16px">
      <button class="btn btn-b" onclick="printGraduateTranscript('${jsq(String(s.id))}')">🖨️ كشف التخرّج</button>
      <button class="btn btn-out" onclick="document.getElementById('gxProfModal').remove()">إغلاق</button></div>
  </div>`;
  document.body.appendChild(ov);
}
/* ⬇️ تصدير المعروض — CSV بترميز BOM حتى يفتح في Excel العربي سليماً */
function gxExport(){
  const list=gxFiltered();
  if(!list.length){showToast('ما فيه صفوف للتصدير','w');return;}
  const head=['الرقم التدريبي','الاسم','التخصص','الدفعة','عدد المقررات','المجتازة','غير المجتازة',
              'المعدل العام','المعدل الموزون','التقدير','متوسط الغياب %','عدد الأنصاف','رابط الشهادة'];
  const esc2=v=>{const s=String(v==null?'':v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
  const body=list.map(s=>[s.id,s.name,s.spec||'',s.gradBatch||'',s._st.n,s._st.passed,s._st.failed,
    s._st.graded?s._st.avg:'',s._st.wavg!=null?s._st.wavg:'',s._st.graded?s._st.grade:'',
    s._st.absAvg,s._st.terms,gxCert(s)].map(esc2).join(','));
  const csv='﻿'+[head.map(esc2).join(',')].concat(body).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='الخريجون-'+new Date().toISOString().slice(0,10)+'.csv';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);
  showToast('⬇️ نُزِّل ملف '+list.length+' خرّيجاً','s');
}
/* 🖨️ كشف الدفعة — بترويسة المعهد وشعاره */
function gxPrintBatch(){
  const list=gxFiltered();
  if(!list.length){showToast('ما فيه خريجون للطباعة','w');return;}
  const b=gxVal('gxBatch'), sp=gxVal('gxSpec');
  const withD=list.filter(s=>s._st.graded>0);
  const avg=withD.length?Math.round(withD.reduce((a,s)=>a+s._st.avg,0)/withD.length*10)/10:0;
  const body=`<div class="kpis">
      <div class="kpi"><div class="n">${list.length}</div><div class="l">خرّيج</div></div>
      <div class="kpi"><div class="n">${avg||'—'}</div><div class="l">متوسط المعدل</div></div>
      <div class="kpi"><div class="n">${[...new Set(list.map(s=>s.spec||'—'))].length}</div><div class="l">تخصص</div></div>
      <div class="kpi"><div class="n">${[...new Set(list.map(s=>s.gradBatch||'—'))].length}</div><div class="l">دفعة</div></div></div>
    <div class="sec-title">كشف الخريجين${b?' — دفعة '+esc(b):''}${sp?' — '+esc(sp):''}</div>
    <table><thead><tr><th>#</th><th>الرقم التدريبي</th><th>الاسم</th><th>التخصص</th><th>الدفعة</th>
      <th>المقررات</th><th>المجتازة</th><th>المعدل</th><th>التقدير</th></tr></thead>
      <tbody>${list.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(String(s.id))}</td>
        <td style="text-align:right">${esc(s.name)}</td><td>${esc(s.spec||'—')}</td>
        <td>${esc(s.gradBatch||'—')}</td><td>${s._st.n||'—'}</td><td>${s._st.n?s._st.passed:'—'}</td>
        <td><b>${s._st.graded?s._st.avg:'—'}</b></td><td>${s._st.graded?esc(s._st.grade):'—'}</td></tr>`).join('')}</tbody></table>
    <div style="display:flex;justify-content:space-between;margin-top:40px;font-size:13px">
      <div style="text-align:center">مدير الأكاديمية<br><br>............................</div>
      <div style="text-align:center">ختم المعهد<br><br>............................</div></div>`;
  openReport(reportShell('كشف الخريجين','سجل الخريجين',body));
}
function gxPage(){
  const bOpts=['<option value="">كل الدفعات</option>'].concat(gxBatches().map(x=>`<option value="${escAttr(x)}">${esc(x)}</option>`)).join('');
  const sOpts=['<option value="">كل التخصصات</option>'].concat(gxSpecs().map(x=>`<option value="${escAttr(x)}">${esc(x)}</option>`)).join('');
  const gOpts=['<option value="">كل التقديرات</option>'].concat(['ممتاز','جيد جداً','جيد','مقبول','راسب'].map(x=>`<option value="${escAttr(x)}">${esc(x)}</option>`)).join('');
  const banner=`<div class="banner"><div><div class="btitle">🎓 الخريجون</div>
    <div class="bsub">سجلّ كل خرّيج ودرجاته ومعدّله — من أرشيف المقررات</div></div>
    <span class="pill pb">${(graduates||[]).length} خرّيج</span></div>`;
  const tools=`<div class="ctl-row">
      <input id="gxQ" class="lp-in" style="flex:1 1 200px" placeholder="🔍 ابحث بالاسم أو الرقم..." oninput="gxApply()">
      <select id="gxBatch" class="lp-in" aria-label="الدفعة" title="الدفعة" style="flex:0 1 160px" onchange="gxApply()">${bOpts}</select>
      <select id="gxSpec" class="lp-in" aria-label="التخصص" title="التخصص" style="flex:0 1 190px" onchange="gxApply()">${sOpts}</select>
      <select id="gxGrade" class="lp-in" aria-label="التقدير" title="التقدير" style="flex:0 1 140px" onchange="gxApply()">${gOpts}</select>
      <select id="gxCert" class="lp-in" aria-label="الشهادة" title="رابط الشهادة" style="flex:0 1 150px" onchange="gxApply()">
        <option value="">الشهادة: الكل</option><option value="no">بلا رابط شهادة</option>
        <option value="yes">له رابط شهادة</option></select>
      <select id="gxSort" class="lp-in" aria-label="الترتيب" title="الترتيب" style="flex:0 1 160px" onchange="gxApply()">
        <option value="batch">الأحدث دفعةً</option><option value="avgD">الأعلى معدلاً</option>
        <option value="avgA">الأقل معدلاً</option><option value="name">الاسم</option>
        <option value="id">الرقم التدريبي</option></select>
      <button class="btn btn-out btn-sm" onclick="gxReset()">↺ تفريغ</button>
    </div>
    <div class="pg-acts"><span class="pg-acts-lbl">إجراءات</span>
      <button class="btn btn-b btn-sm" onclick="gxExport()">⬇️ تصدير Excel</button>
      <button class="btn btn-out btn-sm" onclick="gxCertEditor()" title="إضافة أو تعديل رابط الشهادة الإلكترونية لكل خرّيج">🔗 روابط الشهادات</button>
      <button class="btn btn-out btn-sm" onclick="gxPrintBatch()">🖨️ طباعة الكشف</button>
      <button class="btn btn-out btn-sm" onclick="gxRefresh()">🔄 تحديث من الأرشيف</button>
      <button class="btn btn-out btn-sm" onclick="openGraduateBatch()">🎓 تخريج دفعة</button>
    </div>
    <div class="alert aw" id="gxWarn" style="display:none"></div>`;
  if(!(graduates||[]).length)
    return banner+`<div class="empty" style="margin-top:20px"><div class="empty-icon">🎓</div>لا يوجد خريجون بعد
      <div style="margin-top:12px"><button class="btn btn-b btn-sm" onclick="openGraduateBatch()">🎓 تخريج دفعة</button></div></div>`;
  /* الأرشيف يُقرأ مرة واحدة ثم تُملأ الصفحة — لا ننتظره قبل الرسم */
  if(!_gradArc&&!_gradArcBusy)setTimeout(async()=>{await gxLoad();gxApply();gxWarn();},40);
  return banner+tools+`<div id="gxBody">${_gradArc?gxBody()
    :'<div class="empty" style="margin-top:18px"><div class="sp"></div>جاري قراءة أرشيف المقررات...</div>'}</div>`;
}

/* ═══════════ 🔗 روابط الشهادات الإلكترونية ═══════════
   الشهادة في المنصة رابطٌ يرفعه الإداري لكل خرّيج (العمود G)، ويفتحه
   المتدرب من سجلّه. وكان لا يُعدَّل إلا من صفحة الحسابات حسابًا حسابًا،
   فلا أحد يعرف مَن بقي بلا شهادة. الآن: عمودٌ في صفحة الخريجين يقول
   مَن له رابط، ومحرِّرٌ واحدٌ يُدخل الدفعة كلها ويحفظها بنداءٍ واحد. */
function gxCert(s){ const u=String((s&&s.cert)||'').trim(); return /^https?:\/\//i.test(u)?u:''; }
function gxCertCell(s){
  const u=gxCert(s);
  if(!u)return '<span style="color:var(--muted);font-size:11px">—</span>';
  return `<a href="${escUrl(u)}" target="_blank" rel="noopener noreferrer"
    class="pill pg" style="text-decoration:none;font-size:11px">🔗 فتح</a>`;
}
/* محرِّر الروابط: صفٌّ لكل خرّيج معروض، ويُحفظ المتغيّر وحده */
function gxCertEditor(){
  const list=gxFiltered();
  if(!list.length){showToast('ما فيه خريجون معروضون','w');return;}
  const rows=list.map(s=>`<tr data-id="${escAttr(String(s.id))}">
    <td style="padding:7px 9px;border-bottom:1px solid var(--border);white-space:nowrap">
      <div style="font-weight:600;font-size:12.5px">${esc(s.name)}</div>
      <div style="font-size:11px;color:var(--muted)">${esc(String(s.id))}${s.gradBatch?' · '+esc(s.gradBatch):''}</div></td>
    <td style="padding:7px 9px;border-bottom:1px solid var(--border)">
      <input class="lp-in gx-cert" dir="ltr" style="width:100%;font-size:11.5px;font-family:ui-monospace,monospace"
        placeholder="https://..." value="${escAttr(gxCert(s))}"></td>
    <td style="padding:7px 9px;border-bottom:1px solid var(--border);text-align:center">${gxCertCell(s)}</td>
  </tr>`).join('');
  document.getElementById('gxCertModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='gxCertModal';
  ov.innerHTML=`<div class="modal mlist" style="max-width:740px;width:100%">
    <div class="modal-title"><span>🔗 روابط الشهادات (${list.length})</span>
      <button class="modal-close" onclick="document.getElementById('gxCertModal').remove()">✕</button></div>
    <div class="alert ab" style="margin-bottom:10px"><span class="aicon">ℹ️</span>
      الصق رابط شهادة كل خرّيج (درايف أو أي رابط http/https). الفارغ يمسح الرابط.
      يُحفظ المتغيّر وحده.</div>
    <div id="gxCertErr" class="alert ad" style="display:none"></div>
    <div class="modal-body" style="max-height:52vh;overflow-y:auto">
      <table style="width:100%;border-collapse:collapse;font-size:12.5px">
        <thead><tr style="background:rgba(106,184,247,.10)">
          <th style="padding:8px 9px;text-align:start">الخرّيج</th>
          <th style="padding:8px 9px;text-align:start">رابط الشهادة</th>
          <th style="padding:8px 9px">الحالي</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
    <div class="btn-row" style="margin-top:13px">
      <button class="btn btn-b" id="gxCertSave">💾 حفظ الروابط</button>
      <button class="btn btn-out" onclick="document.getElementById('gxCertModal').remove()">إغلاق</button></div>
  </div>`;
  document.body.appendChild(ov);
  document.getElementById('gxCertSave').onclick=gxCertSave;
}
function gxCertErr(msg){
  const e=document.getElementById('gxCertErr'); if(!e)return;
  if(!msg){e.style.display='none';return;}
  e.style.display='block'; e.innerHTML='<span class="aicon">⚠️</span>'+esc(msg);
}
async function gxCertSave(){
  const box=document.getElementById('gxCertModal'); if(!box)return;
  const recs=[], bad=[];
  box.querySelectorAll('tbody tr').forEach(tr=>{
    const id=tr.getAttribute('data-id')||'';
    const v=String((tr.querySelector('.gx-cert')||{}).value||'').trim();
    const s=(graduates||[]).find(x=>String(x.id)===id);
    const cur=gxCert(s||{});
    if(v&&!/^https?:\/\//i.test(v)){ bad.push(id); return; }
    if(v!==cur)recs.push({id:id,url:v});
  });
  if(bad.length){ gxCertErr('رابط غير مقبول (لازم يبدأ بـ http أو https) للأرقام: '+bad.join('، ')); return; }
  gxCertErr('');
  if(!recs.length){ showToast('ما فيه تغيير','i'); return; }
  const btn=document.getElementById('gxCertSave');
  if(btn){btn.disabled=true;btn.textContent='جاري الحفظ...';}
  try{
    const r=await callWrite('setCertUrl',{records:recs});
    if(!r||(r.status&&r.status!=='ok')){
      gxCertErr('تعذّر الحفظ: '+attErrMsg(r&&r.msg,r&&r.hint));
      if(btn){btn.disabled=false;btn.textContent='💾 حفظ الروابط';}
      return;
    }
    /* تحديثٌ فوريّ محلياً حتى لا ينتظر قراءةً كاملة */
    recs.forEach(x=>{
      (students||[]).forEach(s=>{ if(String(s.id)===String(x.id))s.cert=x.url; });
      (graduates||[]).forEach(s=>{ if(String(s.id)===String(x.id))s.cert=x.url; });
    });
    box.remove();
    gxApply();
    const miss=(r.missing||[]).length;
    showToast(miss?`✅ حُفظ ${r.updated||recs.length} رابطاً — وما لقيت ${miss} رقماً في قاعدة المتدربين`
                  :`✅ حُفظ ${r.updated||recs.length} رابطاً`, miss?'w':'s');
  }catch(e){
    gxCertErr('تعذّر الاتصال بالخادم — أعد المحاولة');
    if(btn){btn.disabled=false;btn.textContent='💾 حفظ الروابط';}
  }
}
window.gxCert=gxCert;window.gxCertEditor=gxCertEditor;window.gxCertSave=gxCertSave;window.gxCertCell=gxCertCell;
window.gxApply=gxApply;window.gxReset=gxReset;window.gxRefresh=gxRefresh;window.gxProfile=gxProfile;
window.gxExport=gxExport;window.gxPrintBatch=gxPrintBatch;window.gxStats=gxStats;window.gxRows=gxRows;
window.gxFiltered=gxFiltered;window.gxGrade=gxGrade;window.gxLoad=gxLoad;window.gxPage=gxPage;
window.openGraduateBatch=openGraduateBatch;window.gradFilter=gradFilter;window.gradToggleAll=gradToggleAll;window.gradCount=gradCount;window.applyGraduateBatch=applyGraduateBatch;window.openGraduatesList=openGraduatesList;window.printGraduateTranscript=printGraduateTranscript;

// ===== شاشة العرض (TV Mode) — ملء الشاشة للعرض على شاشة كبيرة مع صور الطلاب والتبديل بين الشعب =====
window._tvTimer=null;
window._tvGrp='all';
window._tvAutoRotate=false;
function setTVGrp(g){
  window._tvGrp=g||'all';
  const tv=document.getElementById('tvMode');
  if(tv&&tv.style.display!=='none'){
    tv.innerHTML='<button class="tv-close" onclick="closeTVMode()" title="خروج (ESC)">✕</button>'+buildTVContent();
  }
}
function toggleTVAutoRotate(){
  window._tvAutoRotate=!window._tvAutoRotate;
  if(window._tvRotTimer){clearInterval(window._tvRotTimer);window._tvRotTimer=null;}
  if(window._tvAutoRotate){
    window._tvRotTimer=setInterval(()=>{
      const tv=document.getElementById('tvMode');
      if(!tv||tv.style.display==='none'){clearInterval(window._tvRotTimer);return;}
      const grps=['all'].concat([...new Set(students.map(s=>String(s.grp||'').replace(/\.0$/,'')))].filter(Boolean).sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true})));
      const idx=grps.indexOf(window._tvGrp||'all');
      window._tvGrp=grps[(idx+1)%grps.length];
      tv.innerHTML='<button class="tv-close" onclick="closeTVMode()" title="خروج (ESC)">✕</button>'+buildTVContent();
    },12000);
  }
  setTVGrp(window._tvGrp||'all');
}
window.setTVGrp=setTVGrp;
window.toggleTVAutoRotate=toggleTVAutoRotate;

function buildTVContent(){
  const allGrps=[...new Set(students.map(s=>String(s.grp||'').replace(/\.0$/,'')))].filter(Boolean).sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const curGrp=(window._tvGrp&&window._tvGrp!=='all'&&allGrps.includes(String(window._tvGrp)))?String(window._tvGrp):'all';
  const poolStudents=curGrp==='all'?students:students.filter(s=>String(s.grp||'').replace(/\.0$/,'')===curGrp);
  const byStudent={};
  poolStudents.forEach(st=>{
    const k=sidKey({sid:st.id});
    const stCourses=allCourses.filter(c=>sidKey(c)===k);
    if(!stCourses.length)return;
    const done=completedCourses(stCourses);
    const sumPct=done.reduce((a,c)=>a+effPct(c),0);
    const sumAbs=stCourses.reduce((a,c)=>a+(c.abs||0),0);
    byStudent[st.id]={sid:st.id,photo:st.photo||'',spec:st.spec||'',name:st.name,grp:String(st.grp||'').replace(/\.0$/,''),courses:stCourses,sumPct,sumAbs,nDone:done.length,n:stCourses.length};
  });
  let ranked=Object.values(byStudent).map(s=>({
    sid:s.sid,photo:s.photo,spec:s.spec,name:s.name,grp:s.grp,
    avg:s.nDone?Math.round(s.sumPct/s.nDone*10)/10:0,
    gpa:parseFloat(gpaFrom(s.courses)),
    avgAbs:s.n?Math.round(s.sumAbs/s.n):0
  })).sort((a,b)=>b.avg-a.avg||b.gpa-a.gpa);
  ranked.forEach((s,i)=>s.rank=i+1);
  const top3=ranked.slice(0,3);
  const poolCourses=curGrp==='all'?allCourses:allCourses.filter(c=>String(c.grp||'').replace(/\.0$/,'')===curGrp);
  const totStudents=poolStudents.length;
  const totCourses=[...new Set(poolCourses.map(c=>c.course))].filter(Boolean).length;
  const totTrainers=activeTrainerNames().length||[...new Set(poolCourses.map(c=>c.trainer).filter(Boolean))].length;
  const grpsCount=allGrps.length;
  const avgAll=avgPct(poolCourses);
  const excellentCount=ranked.filter(s=>s.avg>=90).length;
  const passRate=ranked.length?Math.round(ranked.filter(s=>s.avg>=60).length/ranked.length*100):0;
  const podiumOrder=[top3[1],top3[0],top3[2]].filter(Boolean);
  const podiumH={1:150,2:115,3:92};
  const podiumC={1:'#ffd700',2:'#cbd5e1',3:'#d99058'};
  const nm=n=>String(n||'').split(' ').slice(0,3).join(' ');
  const bands=[
    {lbl:'ممتاز 90+',min:90,max:101,c:'var(--acc-g)'},
    {lbl:'جيد جداً 80-89',min:80,max:90,c:'var(--acc-b)'},
    {lbl:'جيد 70-79',min:70,max:80,c:'var(--acc-y)'},
    {lbl:'مقبول 60-69',min:60,max:70,c:'var(--acc-y)'},
    {lbl:'أقل من 60',min:0,max:60,c:'var(--acc-r)'}
  ];
  const counts=bands.map(b=>ranked.filter(s=>s.avg>=b.min&&s.avg<b.max).length);
  const maxC=Math.max(1,...counts);
  const chartBars=bands.map((b,i)=>{
    const h=Math.round(counts[i]/maxC*92);
    return `<div style="display:flex;flex-direction:column;align-items:center;flex:1;gap:.4vh">
      <div style="font-size:1.7vh;font-weight:900;color:${b.c}">${counts[i]}</div>
      <div style="width:64%;height:${h}px;min-height:6px;background-color:${cssColor(b.c)};background-image:linear-gradient(180deg,${cssColor(b.c)},${cssColorFade(b.c,55)});border-radius:6px 6px 0 0;box-shadow:0 4px 12px rgba(0,0,0,.25)"></div>
      <div style="font-size:1.2vh;color:#d0dcf0;text-align:center;font-weight:700;line-height:1.2">${b.lbl}</div>
    </div>`;
  }).join('');
  return `
  <div class="tv-head">
    <div class="tv-head-brand">
      <img src="${(document.querySelector('link[rel="icon"]')||{}).href||''}" class="tv-logo" alt="شعار المعهد">
      <div>
        <div class="tv-title">معهد المعرفة والإبداع العالي للتدريب</div>
        <div class="tv-sub">🏆 لوحة الشرف والإحصائيات ${curGrp==='all'?'— جميع الشعب':'— الشعبة '+esc(curGrp)} · <span id="tvClock">${new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</span> · <span style="color:var(--acc-g);font-weight:800"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#2ecc71;animation:pulse 1.5s infinite;margin-left:4px"></span>مباشر</span></div>
      </div>
    </div>
    <div class="tv-tabs">
      <button type="button" class="tv-tab ${curGrp==='all'?'on':''}" onclick="setTVGrp('all')">🌐 كل الشعب (${students.length})</button>
      ${allGrps.map(g=>`<button type="button" class="tv-tab ${curGrp===g?'on':''}" onclick="setTVGrp('${jsq(g)}')">🏫 شعبة ${esc(g)}</button>`).join('')}
      <button type="button" class="tv-tab ${window._tvAutoRotate?'on':''}" onclick="toggleTVAutoRotate()" title="تبديل تلقائي بين الشعب كل 12 ثانية">🔄 ${window._tvAutoRotate?'إيقاف التناوب':'تناوب تلقائي'}</button>
    </div>
  </div>
  <div class="tv-stats">
    <div class="tv-stat"><div class="tv-snum">${totStudents}</div><div class="tv-slbl">🎓 المتدربون</div></div>
    <div class="tv-stat"><div class="tv-snum">${totCourses}</div><div class="tv-slbl">📚 المقررات</div></div>
    <div class="tv-stat"><div class="tv-snum">${totTrainers}</div><div class="tv-slbl">👨‍🏫 المدربون</div></div>
    <div class="tv-stat"><div class="tv-snum">${grpsCount}</div><div class="tv-slbl">🏫 الشعب</div></div>
    <div class="tv-stat"><div class="tv-snum" style="color:${avgAll>=80?'var(--acc-g)':avgAll>=60?'#ffd700':'var(--acc-r)'}">${avgAll}%</div><div class="tv-slbl">📊 متوسط الإنجاز</div></div>
    <div class="tv-stat"><div class="tv-snum" style="color:var(--acc-g)">${passRate}%</div><div class="tv-slbl">✅ نسبة النجاح</div></div>
    <div class="tv-stat"><div class="tv-snum" style="color:#ffd700">${excellentCount}</div><div class="tv-slbl">⭐ المتفوقون (90%+)</div></div>
  </div>
  <div class="tv-body3">
    <div class="tv-col">
      <div class="tv-section-title"><span>🏆 منصة التتويج</span><span style="font-size:1.35vh;color:#b8c5d8;font-weight:600">${curGrp==='all'?'الأوائل على مستوى الأكاديمية':'أوائل الشعبة '+esc(curGrp)}</span></div>
      <div class="tv-podium">
        ${podiumOrder.map(s=>{
          const r=s.rank, h=podiumH[r]||110, clr=podiumC[r]||'#ffd700';
          const avSize=r===1?86:72;
          return `<div class="tv-pod-col r${r}">
            <div class="tv-pod-av-wrap">
              ${r===1?'<span class="tv-pod-crown">👑</span>':''}
              ${avatarHTML({id:s.sid,sid:s.sid,name:s.name,photo:s.photo},avSize)}
              <span class="tv-pod-badge">${r===1?'🥇':r===2?'🥈':'🥉'}</span>
            </div>
            <div class="tv-pod-name">${esc(nm(s.name))}</div>
            <div class="tv-pod-info">شعبة ${esc(s.grp)} · <b style="color:#ffd700">${s.avg}%</b></div>
            <div class="tv-pod-bar" style="height:${h}px;background:linear-gradient(180deg,${clr},${clr}cc);box-shadow:0 -6px 26px ${clr}55">
              <span class="tv-pod-rank">${r}</span>
              <span class="tv-pod-gpa">GPA ${s.gpa.toFixed(2)}</span>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="tv-section-title" style="margin-top:1.2vh;margin-bottom:.6vh"><span>📈 توزيع المعدلات</span></div>
      <div style="display:flex;align-items:flex-end;gap:.6vw;height:13.5vh;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.06);border-radius:14px;padding:1.2vh .8vw">${chartBars}</div>
    </div>
    <div class="tv-col">
      <div class="tv-section-title"><span>📋 قائمة الشرف والترتيب العام</span><span style="font-size:1.35vh;color:#b8c5d8;font-weight:600">أعلى ${Math.min(14,ranked.length)} متدرباً</span></div>
      <div class="tv-list">
        ${ranked.slice(0,14).map(s=>`<div class="tv-row${s.rank<=3?' tv-row-top':''}">
          <div class="tv-rank">${s.rank<=3?['🥇','🥈','🥉'][s.rank-1]:s.rank}</div>
          <div class="tv-row-av">${avatarHTML({id:s.sid,sid:s.sid,name:s.name,photo:s.photo},42)}</div>
          <div class="tv-name-wrap">
            <div class="tv-name">${esc(nm(s.name))}</div>
            <div class="tv-grp">شعبة ${esc(s.grp)} · GPA ${s.gpa.toFixed(2)}</div>
          </div>
          <div class="tv-avg" style="color:${s.avg>=80?'var(--acc-g)':s.avg>=60?'#ffd700':'var(--acc-r)'}">${s.avg}%</div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}
function openTVMode(){
  // ⭐ حاجز يمنع الاستدعاء المزدوج (onclick المباشر + المعالج الاحتياطي) الذي كان يخرّب ملء الشاشة
  if(window._tvBusy)return;
  window._tvBusy=true;
  setTimeout(()=>{window._tvBusy=false;},700);
  try{
    // ⭐ إزالة شاشة البداية نهائياً حتى لا تغطي شاشة العرض (نفس طبقة z-index سابقاً)
    const sp=document.getElementById('splash');if(sp)sp.remove();
    let tv=document.getElementById('tvMode');
    if(!tv){
      tv=document.createElement('div');
      tv.id='tvMode';
      tv.className='tv-mode';
      document.body.appendChild(tv);
    }
    let content='';
    try{content=buildTVContent();}
    catch(err){content='<div style="color:#fff;text-align:center;padding:40px">تعذّر تحميل شاشة العرض<br><small style="color:#b8c5d8">'+err.message+'</small></div>';}
    tv.innerHTML='<button class="tv-close" onclick="closeTVMode()" title="خروج (ESC)">✕</button>'+content;
    tv.style.display='flex';
    // ملء الشاشة الحقيقي (اختياري تماماً — الشاشة تظهر كطبقة كاملة حتى لو فشل ملء الشاشة)
    setTimeout(()=>{
      try{
        const rq=tv.requestFullscreen||tv.webkitRequestFullscreen||tv.msRequestFullscreen;
        if(rq){const p=rq.call(tv);if(p&&p.catch)p.catch(()=>{});}
      }catch(e){}
    },50);
    // تحديث تلقائي كل 30 ثانية
    if(window._tvTimer)clearInterval(window._tvTimer);
    window._tvTimer=setInterval(async()=>{
      if(!document.getElementById('tvMode')||tv.style.display==='none'){clearInterval(window._tvTimer);return;}
      try{clearSheetMemCache();await bootThenLoad({requireBoot:true});tv.innerHTML='<button class="tv-close" onclick="closeTVMode()" title="خروج (ESC)">✕</button>'+buildTVContent();}catch(e){}
    },30000);
    document.addEventListener('keydown',tvEscHandler);
  }catch(e){
    if(typeof showToast==='function')showToast('تعذّر فتح شاشة العرض: '+e.message,'e');
  }
}
function tvEscHandler(e){if(e.key==='Escape')closeTVMode();}
function closeTVMode(){
  const tv=document.getElementById('tvMode');
  if(tv)tv.style.display='none';
  if(window._tvTimer){clearInterval(window._tvTimer);window._tvTimer=null;}
  document.removeEventListener('keydown',tvEscHandler);
  try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});}catch(e){}
}
// ربط صريح بـ window لضمان وصول onclick إليها
window.openTVMode=openTVMode;
window.closeTVMode=closeTVMode;
window.buildTVContent=buildTVContent;
console.log('%c✅ شاشة العرض جاهزة - النسخة الجديدة v51','color:var(--acc-g);font-size:14px;font-weight:bold');

/* يعيد حساب نسبة الغياب في كل القوائم من خريطة «قاعدة الغياب» الحالية.
   مصدر واحد لكل الأدوار — لا نسخة محفوظة ولا حساب موازٍ. */
function recomputeAbsPct(){
  try{
    if(typeof allCourses!=='undefined')allCourses.forEach(s=>{s.abs=absPctFromBase(s.sid,s.code,s.course,s.grp,s.half,isActive(s.status));});
    if(typeof courses!=='undefined'&&Array.isArray(courses))courses.forEach(s=>{s.abs=absPctFromBase(s.sid,s.code,s.course,s.grp,s.half,isActive(s.status));});
    // ⭐ للإداري، students = سجل المتدربين (بلا sid/code/course) فتصفيرها يفسد القوائم
    if(user&&user.role!=='a'&&typeof students!=='undefined')students.forEach(s=>{s.abs=absPctFromBase(s.sid,s.code,s.course,s.grp,s.half,isActive(s.status));});
  }catch(e){}
}
window.recomputeAbsPct=recomputeAbsPct;

// ===== أدوات تعديل/حذف سجل التحضير (للأدمن) =====
async function admAttReload(){
  await loadAbsenceBase();
  recomputeAbsPct();
  // إعادة بناء الجلسات وتحديث القائمة فقط (نحافظ على الفلتر والبحث)
  const host=document.getElementById('attlogBody');
  if(host && typeof atlBuildSessions==='function'){
    window._attSessions=atlBuildSessions(window._attScopeAll===true);   // نحافظ على نطاق الدور بعد التعديل
    host.innerHTML=attlogCards();
  }else{
    showAPage('attlog',document.getElementById('sn-attlog'));
  }
}
async function admAttSet(si,sti,newStatus){
  const s=(window._attSessions||[])[si]; if(!s)return; const st=s.students[sti]; if(!st)return;
  if(st.status===newStatus)return;
  showToast('جاري التعديل...','i');
  try{
    const rec={sid:st.sid,name:st.name,course:s.course,code:st.code||s.code||'',grp:s.grp,date:s.date,status:newStatus,term:s.term||''};
    const res=await callWrite('saveDailyAbsence',{records:[rec]});
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر التعديل: '+attErrMsg(res.msg,res.hint),'e');return;}
    showToast('✅ تم تعديل الحالة','s'); await admAttReload();
  }catch(e){showToast('تعذّر التعديل — جرب مرة أخرى','e');}
}
async function admAttDelOne(si,sti){
  const s=(window._attSessions||[])[si]; if(!s)return; const st=s.students[sti]; if(!st)return;
  if(!confirm('حذف تحضير: '+st.name+' — '+s.course+' ('+s.date+')؟'))return;
  await admAttDelete([{sid:st.sid,code:st.code||s.code||'',course:s.course,date:s.date,term:s.term||''}]);
}
async function admAttDelSession(si){
  const s=(window._attSessions||[])[si]; if(!s)return;
  if(!confirm('حذف الجلسة كاملة: '+s.course+' — '+s.date+' ('+s.students.length+' سجل)؟'))return;
  await admAttDelete(s.students.map(st=>({sid:st.sid,code:st.code||s.code||'',course:s.course,date:s.date,term:s.term||''})));
}
async function deleteAbsenceRecs_(recs){
  let deleted=0;
  const parts=[]; let cur=[];
  recs.forEach(r=>{ cur.push(r); if(encodeURIComponent(JSON.stringify(cur)).length>JSONP_MAX_DATA&&cur.length>1){cur.pop();parts.push(cur);cur=[r];} });
  if(cur.length)parts.push(cur);
  for(const p of parts){
    const r=await jsonpCall({action:'deleteDailyAbsence',data:JSON.stringify(p)});
    if(r&&r.status&&r.status!=='ok')return Object.assign({},r,deleted?{hint:(r.hint||r.msg||'')+' — حُذف '+deleted+' سجلاً قبل التوقف'}:{});
    deleted+=(r&&+r.deleted)||0;
  }
  return {status:'ok',deleted};
}
async function admAttDelete(recs){
  showToast('جاري الحذف...','i');
  try{
    // دفعات: حذف جلسة كاملة برابط واحد كان يتجاوز طوله المسموح فيفشل
    const res=await deleteAbsenceRecs_(recs);
    if(res&&res.status&&res.status!=='ok'){showToast('❌ تعذّر الحذف: '+attErrMsg(res.msg,res.hint),'e');return;}
    showToast('✅ تم الحذف ('+((res&&res.deleted)||0)+' سجل)','s'); await admAttReload();
  }catch(e){showToast('تعذّر الحذف — جرب مرة أخرى','e');}
}
window.admAttSet=admAttSet;window.admAttDelOne=admAttDelOne;window.admAttDelSession=admAttDelSession;

/* 📚 جسم تبويب «المواد الحالية» — كان صفحة «المقررات» المستقلة */
function coursesCurrentBody(){
    // المواد الحالية فقط (المسجّل فيها طلاب نشطون هذا الترم)
    const active=allCourses.filter(c=>isActive(c.status));
    // تجميع حسب المادة
    const byCourse={};
    active.forEach(c=>{
      const k=c.course;
      if(!byCourse[k])byCourse[k]={course:k,code:c.code,trainer:c.trainer,students:[],grps:new Set()};
      byCourse[k].students.push(c);
      if(c.grp)byCourse[k].grps.add(c.grp);
    });
    const courses=Object.values(byCourse);
    if(!courses.length)return `<div class="empty"><div class="empty-icon">📭</div>لا توجد مقررات حالية — ما فيه متدربون مسجّلون في هذا الفصل التدريبي<div style="font-size:12px;margin-top:10px">سجّلهم من تبويب «🔗 تسجيل جماعي»</div></div>`;
    // ملخّص علوي
    const totStudents=new Set(active.map(c=>c.sid)).size;
    const avgAll=avgPct(active);
    return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
      <div class="stitle" style="margin:0">📚 المواد الحالية (${courses.length} مقرر · ${totStudents} متدرب)</div>
      <span class="pill ${pillClass(avgAll)}">متوسط ${avgAll}%</span>
    </div>
    <div data-listwrap>
    ${searchBoxHTML('ابحث عن مقرر أو رمز أو مدرب...')}
    <div class="gtable"><table>
      <thead><tr><th>المقرر</th><th>الرمز</th><th>المدرب</th><th>الشعب</th><th>عدد المتدربين</th><th>متوسط الدرجات</th><th>متوسط الغياب</th><th>غياب ${ACAD_CFG.absDeprive}%+</th><th>إجراءات</th></tr></thead>
      <tbody>${courses.map(c=>{
        const n=c.students.length;
        const avg=avgScoredNum(c.students);
        const avgAbs=Math.round(c.students.reduce((a,s)=>a+(s.abs||0),0)/n);
        const banned=c.students.filter(s=>isDeprived(s.abs)).length;
        const grpsLbl=[...c.grps].sort().join('، ');
        return `<tr style="cursor:pointer" onclick="showCourseDetail('${jsq(c.course)}')">
          <td style="font-weight:700;color:var(--acc-b)">${esc(c.course)}</td>
          <td>${esc(c.code||'-')}</td>
          <td>${esc(c.trainer||'—')}</td>
          <td>${grpsLbl||'-'}</td>
          <td style="text-align:center;font-weight:700">${n}</td>
          <td><span class="pill ${pillClass(avg)}">${avg}%</span></td>
          <td><span style="color:${isDeprived(avgAbs)?'var(--red)':avgAbs>=15?'var(--gold)':'var(--muted)'}">${avgAbs}%</span></td>
          <td style="text-align:center">${banned?`<span style="color:var(--acc-r);font-weight:700">${banned}</span>`:'0'}</td>
          <td><button type="button" class="btn btn-sm" style="background:#cf1f2f;color:#fff;white-space:nowrap" title="حذف تسجيلات هذه المادة الحالية، مع بقاء الخطة والسجلات السابقة" aria-label="حذف المادة الحالية ${escAttr(c.course)}" onclick="event.stopPropagation();deleteCurrentCourse('${jsq(c.code)}','${jsq(c.course)}')">🗑️ حذف المادة الحالية</button></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div></div>
    <div style="font-size:12px;color:var(--muted);margin-top:10px">💡 اضغط على أي مقرر لعرض تفاصيل المتدربين المسجّلين فيه</div>`;
  }

/* 🧷 شريط تبويبات واحد لكل الصفحات المدموجة — شكل موحّد بدل تنسيق مكتوب
   بيد كل صفحة على حدة. items=[{id,lbl,icon,n}] */
function pgTabs(pageId,stateKey,active,items){
  return '<div class="pg-tabs" role="tablist">'+(items||[]).map(it=>{
    const on=String(active)===String(it.id);
    return `<button class="pg-tab${on?' on':''}" role="tab" aria-selected="${on?'true':'false'}" `
      +`onclick="window.${jsq(stateKey)}='${jsq(it.id)}';showAPage('${jsq(pageId)}',document.getElementById('sn-${jsq(pageId)}'))">`
      +`<span>${it.icon||''}</span><span>${esc(it.lbl)}</span>`
      +(it.n!=null?`<span class="pg-tab-n">${esc(String(it.n))}</span>`:'')+`</button>`;
  }).join('')+'</div>';
}
/* صف الإجراءات العلوي — عنوان صغير ثم الأزرار، بدل أزرار متناثرة */
function pgActs(label,html){
  if(!String(html||'').trim())return '';
  return `<div class="pg-acts"><span class="pg-acts-lbl">${esc(label||'إجراءات')}</span>${html}</div>`;
}
const aPgs={
  // 🎓 الخريجون — صفحةٌ كاملة بدل نافذةٍ فيها أسماء
  graduates:()=>gxPage(),
  news:()=>adminNewsPage(),
  library:()=>buildLibrary(null, true),
  // ===== سجل التحضير (أدمن) — عرض + تعديل + حذف =====
  /* 🗂️ «متابعة التدريب» — دمج «سجل الغياب اليومي» و«تحاضير المدربين».
     الاثنان متابعة يومية لعمل المدرب، وكانا بندين منفصلين في القائمة. */
  attlog:()=>{
    const tab=window._trkTab||'att';
    const h=trkHalf();
    const body=(tab==='arc')?trkArchivePage()
             :(tab==='lessons')?adminLessonsPage(true)
             :renderAttLog(true,true,true);
    const nPrep=admPreps().length;
    /* 🔎 مختار النصف فوق الصفحة: الغياب والتحاضير يتبعانه معاً،
       فيرى «كل ما يخصّ هذا النصف» من مكان واحد بلا نوافذ. */
    /* ما يُحدَّد في القائمة هو الاختيار الخام: «الكل» صراحةً أو النصف المحسوب */
    const pickVal=(window._trkHalf===TRK_ALL)?TRK_ALL:h;
    const pick=halfPickerHTML('trkHalfSel',pickVal,'trkHalfSet(this.value)','📚 كل الأنصاف (الجارية والمؤرشفة)',TRK_ALL);
    const isCur=h&&termKeyOf(h)===termKeyOf(currentHalf());
    const note=h
      ?`<div class="half-note">تعرض الآن <b>${esc(termParts(h).lbl)}</b> وحده${isCur?' — النصف الجاري':' · نصفٌ سابق'}
        ${isCur?'':`<button class="btn btn-b btn-sm" onclick="trkHalfSet('')">↩︎ الرجوع للنصف الجاري</button>`}
        <button class="btn btn-out btn-sm" onclick="trkHalfSet('${TRK_ALL}')">عرض كل الأنصاف</button></div>`
      :`<div class="half-note">تعرض الآن <b>كل الأنصاف معاً</b> — الجارية والسابقة مختلطة
        <button class="btn btn-b btn-sm" onclick="trkHalfSet('')">↩︎ الرجوع للنصف الجاري</button></div>`;
    return `<div class="banner"><div><div class="btitle">🗂️ متابعة التدريب</div><div class="bsub">جلسات التحضير اليومية وتحاضير المدربين — استعراض وتعديل وطباعة</div></div><span class="pill pb">وضع الإدارة</span></div>`
      +pick+note
      +pgTabs('attlog','_trkTab',tab,[
        {id:'att',lbl:'سجل الغياب اليومي',icon:'🗂️'},
        {id:'lessons',lbl:'تحاضير المدربين',icon:'📚',n:nPrep},
        {id:'arc',lbl:'المؤرشف',icon:'📦'}])
      +body;
  },
  manage_courses:()=>{
    const tab=window._mcTab||'plan';
    const tabBtn=(id,lbl,icon)=>`<button onclick="window._mcTab='${jsq(id)}';showAPage('manage_courses',document.getElementById('sn-manage_courses'))" style="flex:1;padding:12px;border:none;border-radius:10px;cursor:pointer;font-size:14px;font-weight:700;background:${tab===id?'linear-gradient(135deg,var(--brand-deep-1),var(--brand-deep-2))':'rgba(255,255,255,.05)'};color:${tab===id?'#fff':'var(--text)'};transition:all .2s">${icon} ${lbl}</button>`;
    let body='';
    if(tab==='plan'){
      // إدارة الخطة الدراسية (المقررات)
      const specChip=sp=>String(sp||'').split(/[|,؛;]/).map(x=>x.trim()).filter(Boolean).map(x=>`<span style="display:inline-block;background:rgba(106,184,247,.12);color:var(--acc-b);border-radius:10px;padding:2px 8px;font-size:10px;margin:1px">${esc(x)}</span>`).join('')||'<span style="color:var(--muted);font-size:11px">عام</span>';
      const matBadge=c=>{const n=parseMaterials(c.matTheory).length,p=parseMaterials(c.matPractical).length;const parts=[];if(n)parts.push('📘'+n);if(p)parts.push('🔧'+p);return parts.length?`<span style="background:rgba(46,204,113,.15);color:var(--acc-g);border-radius:10px;padding:2px 8px;font-size:10px">${parts.join(' ')}</span>`:'<span style="color:var(--muted);font-size:11px">—</span>';};
      /* 🎓 تصفية الخطة بالتخصص — صفٌّ واحد لكل مقرر، وdata-sp تُستعمل
         في التصفية الفورية بلا إعادة رسم الصفحة. */
      const rows=catSort(catalog).map(c=>`<tr data-sp="${escAttr(libSpecList(c.specs).join('|')||'__gen__')}">
        <td style="font-weight:600">${esc(c.code)}</td><td>${esc(c.name)}</td><td>${esc(fmtTerm(c.term))||'-'}</td><td>${c.units||'-'}</td><td>${c.hours||'-'}</td><td>${c.prereq?`<span style="background:rgba(244,162,97,.15);color:var(--acc-y);border-radius:10px;padding:2px 8px;font-size:10px">📌 ${esc(c.prereq)}</span>`:'<span style="color:var(--muted);font-size:11px">—</span>'}</td><td>${specChip(c.specs)}</td><td>${matBadge(c)}</td>
        <td><button onclick='editCourse(${jsonAttr(c)})' class="btn btn-out btn-sm">✏️</button> <button onclick='deleteCourse("${jsq(c.code)}","${jsq(c.name)}")' class="btn btn-sm" style="background:#cf1f2f;color:#fff">🗑️</button></td>
      </tr>`).join('')||`<tr data-empty><td colspan="9" style="text-align:center;color:var(--muted)">لا توجد مقررات في الخطة</td></tr>`;
      // التروم الموجودة فعلاً في سجل المقررات (النشطة فقط)
      /* ⚠️ كانت تُسقط النصف وتُبقي الترم وحده «لتجميع النصفين» — والزر اسمه
         «إنهاء النصف المجزأ». فالمطابقة في الخادم بالاحتواء تُنهي النصفين
         معاً: تُنهي الأول فينتهي الثاني وهو ما زال جارياً. نعرض كل نصف
         على حدة كما تفعل صفحة الصيانة، فيصير الزر يفعل ما يقوله. */
      const activeTerms=[...new Set(allCourses.filter(c=>isActive(c.status))
        .map(c=>String(c.half||'').trim()).filter(t=>t&&t!=='غير محدد'))].sort();
      const termOpts=activeTerms.map(t=>{
        const n=allCourses.filter(c=>isActive(c.status)&&String(c.half||'').trim()===t).length;
        return `<option value="${escAttr(t)}">${esc(fmtTerm(t.replace(/-/g,' ')))} — ${n} مادة</option>`;
      }).join('');
      body=`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px">
        <div class="stitle" style="margin:0">📖 الخطة الدراسية <span id="planCount">(${(catalog||[]).length} مقرر)</span></div>
        ${(function(){const L=(typeof allSpecs==='function')?allSpecs(false):[];
          if(!L.length)return '';
          const gen=(catalog||[]).filter(c=>!libSpecList(c.specs).length).length;
          const cnt=x=>(catalog||[]).filter(c=>libSpecList(c.specs).some(y=>specKey(y)===specKey(x.name))).length;
          /* 🎓 المستعمل أولاً، وغير المستعمل في مجموعة مستقلة.
             ⚠️ كانت التخصصات بـ(٠) مقرر مبعثرةً وسط القائمة فتبدو
             خياراتٍ حقيقية، والضغط عليها يُفرِغ الجدول بلا تفسير. */
          const used=L.filter(x=>cnt(x)>0), idle=L.filter(x=>cnt(x)===0);
          const opt=x=>`<option value="${escAttr(x.name)}">${esc(x.name)} (${cnt(x)})</option>`;
          return `<select id="planSpec" aria-label="تصفية بالتخصص" title="تصفية بالتخصص" onchange="planSpecFilter(this.value)" style="padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--card,rgba(255,255,255,.04));color:var(--text);font-size:13px;max-width:280px">
            <option value="">🎓 كل التخصصات (${(catalog||[]).length})</option>
            ${used.length?`<optgroup label="تخصصات لها مقررات">${used.map(opt).join('')}</optgroup>`:''}
            ${gen?`<optgroup label="غير مرتبط بتخصص"><option value="__gen__">🌐 عامة — لكل التخصصات (${gen})</option></optgroup>`:''}
            ${idle.length?`<optgroup label="مسجّلة بلا مقررات بعد">${idle.map(opt).join('')}</optgroup>`:''}
          </select>`;})()}
      </div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:12px">💡 كل مقرر يمكن ربطه بأكثر من تخصص من زر التعديل ✏️ — واتركه فارغاً ليصلح لكل التخصصات</div>
      <div data-listwrap>
      ${searchBoxHTML('ابحث عن مقرر أو رمز...')}
      <div class="gtable"><table>
        <thead><tr><th>الرمز</th><th>اسم المقرر</th><th>الفصل التدريبي</th><th>الوحدات</th><th>الساعات</th><th>المتطلب</th><th>التخصصات</th><th>المادة العلمية</th><th>إجراءات</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div></div>
      <!-- 🏁 عملية نهاية فصل: أسفل الصفحة لا أعلاها — كانت تتصدّر الخطة اليومية -->
      <div style="background:linear-gradient(135deg,rgba(231,76,60,.08),rgba(201,162,39,.06));border:1px solid rgba(231,76,60,.25);border-radius:12px;padding:16px;margin-bottom:20px">
        <div style="font-size:14px;font-weight:700;margin-bottom:6px;color:var(--text)">🏁 إنهاء نصف مجزأ</div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:12px">عند انتهاء النصف المجزأ، حوّل كل مواده إلى "سابق" (منتهية) بضغطة — تنتقل للتاريخ الأكاديمي وتخرج من المواد الحالية</div>
        ${activeTerms.length?`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
          <div style="flex:1;min-width:200px">
            <label style="display:block;font-size:11px;color:var(--muted);margin-bottom:4px">اختر النصف المجزأ المنتهي</label>
            <select id="endTermSel" aria-label="اختر الفصل التدريبي" title="الفصل التدريبي" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px">${termOpts}</select>
          </div>
          <button class="btn" style="background:#cf1f2f;color:#fff;font-weight:700" onclick="endTerm()">🏁 إنهاء النصف المجزأ</button>
        </div>`:'<div style="color:var(--muted);font-size:12px">لا توجد أنصاف مجزأة نشطة · الأنصاف المنتهية تُؤرشف من الزر أدناه</div>'}
        <!-- 📦 خطوة ثانية مستقلة: الإنهاء يحوّل الحالة، والأرشفة تنقل البيانات -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px dashed var(--border)">
          <button class="btn btn-out btn-sm" onclick="linkPrepTerms()">🔗 ربط التحاضير بأنصافها</button>
          <button class="btn btn-out btn-sm" onclick="linkReqTerms()" title="يملأ عمود الترم للطلبات التي أُنشئت قبل إضافته، فتُؤرشف مع نصفها ويرشّحها المختار">🔗 ربط الطلبات بأنصافها</button>
          <button class="btn btn-out btn-sm" onclick="openArchiveHalf()">📦 أرشفة نصف منتهٍ</button>
          <button class="btn btn-out btn-sm" onclick="goAdmin('attlog','_trkTab','arc')">🗄️ استعرض الأرشيف</button>
          <span style="font-size:11.5px;color:var(--muted);align-self:center">الترتيب: اربط التحاضير بأنصافها أولاً (مرة واحدة للقديم)، ثم أنهِ النصف، ثم أرشفه — تنتقل بياناته للأرشيف وتبقى للرجوع</span>
        </div>
      </div>`;
    }else if(tab==='current'){
      body=coursesCurrentBody();
    }else{
      // ===== تسجيل جماعي ذكي (بفلتر الشعبة وحالة المواد) =====
      const seen=new Set();
      const uniqStudents2=students.filter(s=>{if(seen.has(s.id))return false;seen.add(s.id);return true;});
      const grps=[...new Set(uniqStudents2.map(s=>s.grp))].filter(Boolean).sort();
      const trOpts=(trainersDB||[]).map(tr=>`<option value="${esc(tr.name)}">${esc(tr.name)}</option>`).join('');
      const selGrp=window._enrGrp||(grps[0]||'');
      window._enrGrp=selGrp;
      // طلاب الشعبة المختارة
      const gStudents=uniqStudents2.filter(s=>s.grp===selGrp);
      // حالة كل مقرر لهذه الشعبة: نحسب من سجل المقررات
      // منتهية = اجتازها الكل · حالية = فيها سجل حالي · باقية = ما تسجّلت أو فيها راسب يعيدها
      const grpRecords=allCourses.filter(c=>c.grp===selGrp);
      const gStudentIds=gStudents.map(s=>s.id);
      /* ⚠️ كانت الحاجة تُحسب بسرد الحالات التي «تحتاج» (none/failed) — فأي حالة
         جديدة تسقط بصمت في «منتهية»، و«منتهية» تُرسَم بلا مربّع اختيار فتصير
         المادة غير قابلة للتسجيل أصلاً. وهذا ما حصل مع «مشروع»: تسعة سجلات
         سابقة بلا درجة مرصودة (ungraded) ظهرت «✓ منتهية» فما انسجّل شي.
         قلبنا القاعدة: «منتهية» فقط لمن اجتازها الكل — وكل ما عداه يحتاجها.
         والأولوية للحاجة: شعبة فيها سجل حالي وفيها مَن لم يُسجَّل تبقى قابلة
         للتسجيل (enrollBatch يتخطّى المسجّل حالياً وحده). */
      /* ⚠️ كان القرار يخلط مصدرين: «الحاجة» تُحسب من سجلات المتدرب كلها
         (studentCourseState) بينما الحالة تُقرَّر من سجلات هذه الشعبة وحدها.
         فمادةٌ أخذها كل متدربي الشعبة تحت شعبة أخرى تعطي: لا أحد يحتاجها +
         لا سجل في هذه الشعبة ⇒ «باقية · 0 يحتاجها»، فتظهر متاحة للتسجيل
         وهي منتهية فعلاً. القرار الآن من المتدربين أنفسهم لا من الصفوف. */
      const gIdx=enrRecIdx(gStudentIds);
      const courseInfo=code=>{
        const states=gStudentIds.map(sid=>enrStateIdx(gIdx,sid,code));
        const needs=states.filter(x=>x!=='passed'&&x!=='current').length;
        if(!gStudentIds.length)   return {st:'remaining', need:0};   // شعبة بلا متدربين
        if(needs)                 return {st:'remaining', need:needs};
        // لا أحد يحتاجها: حالية إن كان أحدهم مسجّلاً فيها الآن، وإلا منتهية
        return {st: states.some(x=>x==='current')?'current':'done', need:0};
      };
      /* 🎓 مواد تخصّص الشعبة وحدها.
         ⚠️ كان يُعرض الكتالوج كاملاً، فشعبةُ إلكترونيات تُعرض عليها مواد
         الكهرباء بأسماء متشابهة («التدريب التعاوني-1» و«التدريب التعاوني (1)»
         برمزين مختلفين) فيسهل تسجيلها في مادة تخصّصٍ آخر. */
      const gSpecs=[...new Set(gStudents.map(s=>String(s.spec||'').trim()).filter(Boolean))];
      const enrSpecAll='__all__';
      /* تخصصات هذه الشعبة فعلاً + «الكل» للحالات الاستثنائية (مادة من خارج التخصص) */
      let enrSpec=window._enrSpec;
      if(enrSpec===undefined||enrSpec===null||(enrSpec!==enrSpecAll&&!gSpecs.some(x=>specKey(x)===specKey(enrSpec))))
        enrSpec=gSpecs.length?gSpecs[0]:enrSpecAll;
      window._enrSpec=enrSpec;
      const inEnrSpec=c=>{
        if(enrSpec===enrSpecAll)return true;
        const L=libSpecList(c.specs);
        if(!L.length||L.indexOf('جميع الدبلومات')>-1)return true;     // مقرر عام
        return L.some(x=>specKey(x)===specKey(enrSpec));
      };
      const specCount=sp=>catalog.filter(c=>{
        if(sp===enrSpecAll)return true;
        const L=libSpecList(c.specs);
        if(!L.length||L.indexOf('جميع الدبلومات')>-1)return true;
        return L.some(x=>specKey(x)===specKey(sp));
      }).length;
      const enrSpecTabs=(gSpecs.length>1||(gSpecs.length===1&&specCount(gSpecs[0])<catalog.length))
        ? `<div class="pg-tabs" role="tablist" style="margin-bottom:12px">
            ${gSpecs.map(sp=>`<button class="pg-tab${specKey(sp)===specKey(enrSpec)?' on':''}" role="tab" aria-selected="${specKey(sp)===specKey(enrSpec)}" onclick="window._enrSpec=${JSON.stringify(sp).replace(/"/g,'&quot;')};showAPage('manage_courses',document.getElementById('sn-manage_courses'))"><span>🎓</span><span>${esc(sp)}</span><span class="pg-tab-n">${specCount(sp)}</span></button>`).join('')}
            <button class="pg-tab${enrSpec===enrSpecAll?' on':''}" role="tab" aria-selected="${enrSpec===enrSpecAll}" onclick="window._enrSpec='${enrSpecAll}';showAPage('manage_courses',document.getElementById('sn-manage_courses'))" title="يعرض الكتالوج كاملاً — للحالات الاستثنائية"><span>📚</span><span>كل المواد</span><span class="pg-tab-n">${catalog.length}</span></button>
          </div>` : '';
      // تصنيف المقررات — مواد التخصص المختار وحدها
      const catCourses=catSort(catalog).filter(inEnrSpec).map(c=>({...c,...courseInfo(c.code)}));
      const done=catCourses.filter(c=>c.st==='done');
      const current=catCourses.filter(c=>c.st==='current');
      const remaining=catCourses.filter(c=>c.st==='remaining');
      // أزرار اختيار الشعبة
      const grpTabs=grps.map(g=>`<button onclick="window._enrGrp='${jsq(g)}';showAPage('manage_courses',document.getElementById('sn-manage_courses'))" style="padding:8px 18px;border:none;border-radius:20px;cursor:pointer;font-size:13px;font-weight:700;background:${selGrp===g?'linear-gradient(135deg,var(--brand-deep-1),var(--brand-deep-2))':'rgba(255,255,255,.05)'};color:${selGrp===g?'#fff':'var(--text)'}">🏫 الشعبة ${g}</button>`).join('');
      // صندوق مقرر (حسب الحالة)
      /* data-gst/data-gneed = حالة الشعبة المحفوظة، تُستعاد عند إلغاء التحديد
         لأن applyPrereqLocks تعيد بناء الشارة على المحددين. */
      /* عند «كل المواد» نبيّن تخصّص كل مقرر — وإلا التبس «التدريب التعاوني (1)»
         بـ«التدريب التعاوني-1» وهما مادتان لتخصّصين مختلفين */
      const enrSpecChip=c=>{
        const L=libSpecList(c.specs);
        if(!L.length||L.indexOf('جميع الدبلومات')>-1)
          return ' <span class="enr-sp gen">🌐 عام</span>';
        const mine=L.some(x=>gSpecs.some(g=>specKey(g)===specKey(x)));
        return ' '+L.map(x=>`<span class="enr-sp${mine?'':' other'}">${esc(x)}</span>`).join('');
      };
      const crsBox=(c,selectable)=>{
        return `<label data-gst="${escAttr(String(c.st||'remaining'))}" data-gneed="${escAttr(String(c.need||0))}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;cursor:${selectable?'pointer':'default'};padding:8px;border:1px solid var(--border);border-radius:8px;${!selectable?'opacity:.6':''}">
          <span style="display:flex;align-items:center;gap:8px">${selectable?`<input type="checkbox" class="enr-course-cb" value="${esc(c.code)}|${esc(c.name)}" style="cursor:pointer">`:''}<span><b>${esc(c.code)}</b> · ${esc(c.name)}${enrSpec===enrSpecAll?enrSpecChip(c):''}</span></span>
          ${enrBadgeHTML(c.st,c.need,0)}
        </label>`;
      };
      body=`
      <div class="stitle">🔗 تسجيل جماعي ذكي</div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:14px">💡 اختر الشعبة لترى المواد المنتهية والحالية والباقية، ثم سجّل المتدربين في المواد الباقية · 🎯 عند تحديد متدرب تتحوّل الشارات إليه وحده: ما اجتازه يظهر «✓ اجتازها» وما هو مسجّل فيه «▶ مسجّل فيها» وتُقفل، وما بقي عليه يبقى متاحاً · 🔒 والمواد التي لم يجتز متطلبها السابق تُقفل كذلك</div>
      <div style="display:flex;gap:8px;margin-bottom:18px;flex-wrap:wrap">${grpTabs}</div>
      ${enrSpecTabs}
      ${enrSpec!==enrSpecAll?`<div style="font-size:11.5px;color:var(--muted);margin:-6px 0 12px">🎓 تُعرض مواد <b>${esc(enrSpec)}</b> والمواد العامة — مواد التخصصات الأخرى مخفيّة لئلا تُسجَّل بالخطأ</div>`:`<div class="alert aw" style="margin-bottom:12px"><span class="aicon">⚠️</span>تعرض الآن <b>كل مواد الكتالوج</b> بما فيها مواد تخصصات أخرى — تأكّد من الرمز قبل التسجيل</div>`}

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px" class="enr-grid">
        <div style="background:var(--card,rgba(255,255,255,.03));border:1px solid var(--border);border-radius:12px;padding:16px">
          <div style="font-size:14px;font-weight:700;margin-bottom:12px;color:var(--text)">👥 متدربو الشعبة ${selGrp} <span id="stCount" style="font-size:11px;color:var(--acc-b)">(0 محدد)</span></div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;padding:6px 10px;background:rgba(106,184,247,.1);border-radius:6px">
            <input type="checkbox" aria-label="تحديد كل متدربي الشعبة" onchange="document.querySelectorAll('.enr-student-cb').forEach(c=>c.checked=this.checked);updateEnrCounts()" id="grpAll" style="width:18px;height:18px;cursor:pointer">
            <label for="grpAll" class="tap-lbl" style="font-weight:700;color:var(--acc-b);cursor:pointer;font-size:13px">تحديد كل الشعبة (${gStudents.length})</label>
          </div>
          <div style="max-height:320px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px">
            ${gStudents.map(s=>`<label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;padding:4px"><input type="checkbox" class="enr-student-cb" value="${escAttr(String(s.id==null?'':s.id))}" style="cursor:pointer">${esc(String(s.name||'—').split(' ').slice(0,3).join(' '))}</label>`).join('')||'<div style="color:var(--muted)">لا يوجد متدربون بهذه الشعبة</div>'}
          </div>
        </div>
        <div style="background:var(--card,rgba(255,255,255,.03));border:1px solid var(--border);border-radius:12px;padding:16px">
          <div style="font-size:14px;font-weight:700;margin-bottom:12px;color:var(--text)">📚 مواد الشعبة ${selGrp} <span id="crsCount" style="font-size:11px;color:var(--acc-b)">(0 محدد)</span></div>
          <div style="max-height:340px;overflow-y:auto">
            ${remaining.length?`<div style="font-size:12px;font-weight:700;color:var(--text);margin:4px 0 6px"><span id="enrAvailHead" data-n="${remaining.length}">🆕 المواد الباقية (${remaining.length}) — متاحة للتسجيل</span>
              <button class="btn btn-out btn-sm" style="margin-right:8px" onclick="document.querySelectorAll('.enr-course-cb').forEach(c=>{if(!c.disabled)c.checked=true});updateEnrCounts()">تحديد الكل</button></div>
            <div style="display:grid;gap:5px;margin-bottom:14px">${remaining.map(c=>crsBox(c,true)).join('')}</div>`:'<div style="color:var(--acc-g);font-size:12px;margin-bottom:12px">✅ كل المواد مسجّلة لهذه الشعبة</div>'}
            ${current.length?`<div style="font-size:12px;font-weight:700;color:var(--acc-b);margin:4px 0 6px">▶ المواد الحالية (${current.length})</div>
            <div style="display:grid;gap:5px;margin-bottom:14px">${current.map(c=>crsBox(c,false)).join('')}</div>`:''}
            ${done.length?`<div style="font-size:12px;font-weight:700;color:var(--acc-g);margin:4px 0 6px">✓ المواد المنتهية (${done.length})</div>
            <div style="display:grid;gap:5px">${done.map(c=>crsBox(c,false)).join('')}</div>`:''}
          </div>
        </div>
      </div>
      <div style="background:var(--card,rgba(255,255,255,.03));border:1px solid var(--border);border-radius:12px;padding:16px;margin-top:16px;max-width:500px">
        <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:6px">👨‍🏫 صاحب المادة — الرئيسي (له التحضير والدرجات)</label>
        <select id="enr_trainer" aria-label="صاحب المادة — المدرب الرئيسي" title="صاحب المادة — المدرب الرئيسي" onchange="enrCoList()" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px;margin-bottom:14px"><option value="">— اختر المدرب —</option>${trOpts}</select>
        <!-- 🤝 معه مدربون يحضّرون في الوقت نفسه · والدرجات تبقى لصاحب المادة -->
        <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:6px">🤝 مدربون مشاركون في التحضير <span style="font-size:11px">(اختياري · يحضّرون معه ولا يرصدون)</span></label>
        <div id="enr_co" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:5px;max-height:150px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;padding:9px;margin-bottom:14px">${enrCoBoxes('')}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
          <div>
            <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:6px">📅 الفصل التدريبي</label>
            <select id="enr_term" aria-label="الفصل التدريبي" title="الفصل التدريبي" onchange="toggleHalfField()" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px">
              <option value="ترم صيفي-2025/2026">الفصل التدريبي الصيفي 2025/2026</option>
              <option value="ترم أول-2026/2027">الفصل التدريبي الأول 2026/2027</option>
              <option value="ترم ثاني-2026/2027">الفصل التدريبي الثاني 2026/2027</option>
              <option value="ترم صيفي-2026/2027">الفصل التدريبي الصيفي 2026/2027</option>
              <option value="ترم أول-2027/2028">الفصل التدريبي الأول 2027/2028</option>
              <option value="ترم ثاني-2027/2028">الفصل التدريبي الثاني 2027/2028</option>
              <option value="ترم صيفي-2027/2028">الفصل التدريبي الصيفي 2027/2028</option>
            </select>
          </div>
          <div id="halfFieldWrap">
            <label style="display:block;font-size:12px;color:var(--muted);margin-bottom:6px">📖 النصف المجزأ</label>
            <select id="enr_half" aria-label="النصف المجزأ" title="النصف المجزأ" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--card,rgba(255,255,255,.03));color:var(--text);font-size:14px">
              <option value="النصف الأول">النصف المجزأ الأول</option>
              <option value="النصف الثاني">النصف المجزأ الثاني</option>
            </select>
          </div>
        </div>
        <button class="btn btn-b" style="width:100%;font-size:15px;padding:14px" onclick="enrollBatch()">🔗 تسجيل المحددين دفعة واحدة</button>
      </div>`;
      // 🔗 قادم من «فحص مادة»: نحدّد المادة وكل متدربي الشعبة بدل ما يفتحها فاضية
      if(window._enrPre){
        const pre=window._enrPre; window._enrPre=null;
        const hit=catCourses.find(c=>sameCourse(c.name,pre.course));
        /* ⏱️ كان مؤقّتاً ثابتاً يسابق رسم الصفحة: لو تأخّر الرسم انتهى المؤقّت
           قبل وجود المربّعات، فتُفتح الصفحة بلا تحديد ويظهر «اختر متدرباً».
           ننتظر ظهورها فعلاً (حتى ثانيتين) بدل التخمين. */
        const apply=(tries)=>{
          const boxes=document.querySelectorAll('.enr-course-cb');
          if(!boxes.length && tries>0){ setTimeout(()=>apply(tries-1),60); return; }
          let picked=false;
          document.querySelectorAll('.enr-course-cb').forEach(cb=>{
            if(sameCourse(String(cb.value).split('|')[1],pre.course)){cb.checked=true;picked=true;}
          });
          if(picked){
            document.querySelectorAll('.enr-student-cb').forEach(cb=>{cb.checked=true;});
            const ga=document.getElementById('grpAll'); if(ga)ga.checked=true;
          }
          updateEnrCounts();
          if(!picked){
            // ما ظهرت في «الباقية» — نقول السبب بدل ما يبحث عنها
            const why=!hit?'غير موجودة في الخطة الدراسية — أضفها من «الخطة الدراسية» أولاً'
              :hit.st==='current'?'كل متدربي الشعبة '+selGrp+' مسجّلون فيها حالياً'
              :hit.st==='done'?'اجتازها كل متدربي الشعبة '+selGrp
              :'ما فيه متدربون في الشعبة '+selGrp;
            showToast('ℹ️ «'+pre.course+'» ما هي متاحة للتسجيل: '+why,'w');
          }
        };
        setTimeout(()=>apply(32),40);
      }
    }
    /* 📖 «المقررات» — دمج صفحة «المقررات» (عرض المواد الحالية) مع
       «إدارة المقررات» (الخطة + التسجيل). كانتا صفحتين لموضوع واحد،
       و«فحص مادة» كان مكرراً هنا وفي صفحة الحسابات. */
    const nCur=new Set((allCourses||[]).filter(c=>isActive(c.status)).map(c=>c.course)).size;
    return `
    <div class="banner"><div><div class="btitle">📖 المقررات</div><div class="bsub">المواد الحالية والخطة الدراسية وتسجيل المتدربين — يدعم تخصصات متعددة</div></div></div>
    ${pgTabs('manage_courses','_mcTab',tab,[
      {id:'current',lbl:'المواد الحالية',icon:'📚',n:nCur},
      {id:'plan',lbl:'الخطة الدراسية',icon:'📖',n:(catalog||[]).length},
      {id:'enroll',lbl:'تسجيل جماعي',icon:'🔗'}])}
    ${pgActs('إجراءات',`<button class="btn btn-out" onclick="openCourseProbe()">🔍 فحص مادة — وين متدربوها ومَن يدرّسها</button>`
      +(tab==='plan'?`<button class="btn btn-out" onclick="goAdmin('settings')" title="بيتها: الإعدادات ← تخصصات المعهد">🎓 التخصصات ↗</button><button class="btn btn-b" onclick="addCourse()">➕ إضافة مقرر</button>`:''))}
    ${body}`;
  },
  /* 👥 «الأشخاص» — دمج صفحتَي «المتدربون» و«إدارة الحسابات».
     كانتا تعرضان الجدول نفسه: واحدة للقراءة وفيها زرّا إضافة، والأخرى
     للتعديل والحذف وفيها الأدوات. فصار زر «إضافة متدرب» في مكانين،
     و«إضافة مدرب» في صفحة المتدربين. الآن: بيت واحد بثلاث تبويبات. */
  accounts:()=>{
    const t=window._accTab||'student';
    const seen=new Set();
    const uniqSt=(students||[]).filter(s=>{if(seen.has(s.id))return false;seen.add(s.id);return true;})
                               .filter(s=>!isGradStatus(s.status));
    // بناء صفوف الجدول حسب النوع
    let rows='',cols='',filters='';
    const actBtns=(kind,s)=>`<button onclick='editAccount(${JSON.stringify(kind)},${jsonAttr(s)})' class="btn btn-out btn-sm" title="تعديل" aria-label="تعديل ${esc(s.name)}">✏️</button> <button onclick='deleteAccount(${JSON.stringify(kind)},"${jsq(s.id)}","${jsq(s.name)}")' class="btn btn-sm" style="background:#cf1f2f;color:#fff" title="حذف" aria-label="حذف ${esc(s.name)}">🗑️</button>`;
    if(t==='student'){
      cols=`<th>الرقم</th><th>الاسم</th><th>الشعبة</th><th>التخصص</th><th>الجوال</th><th>البريد</th><th>إجراءات</th>`;
      // الاسم يفتح ملف المتدرب — كانت هذه ميزة صفحة «المتدربون» وحدها
      rows=uniqSt.map(s=>`<tr data-g="${escAttr(String(s.grp||''))}" data-sp="${escAttr(String(s.spec||'').trim())}">
        <td style="color:var(--muted)">${esc(s.id.toString())}</td>
        <td><button class="lnk-cell lnk-av" onclick="showStudentDetail('${jsq(String(s.id))}')" title="افتح ملف المتدرب">${avatarHTML(s,26)}<span class="lnk-nm">${esc(s.name)}</span></button></td>
        <td>${esc(s.grp||'-')}</td><td>${esc(s.spec||'-')}</td><td>${esc(s.ph||'-')}</td><td style="font-size:11px">${esc(s.email||'-')}</td>
        <td>${actBtns('student',s)}</td>
      </tr>`).join('')||`<tr data-empty><td colspan="7" style="text-align:center;color:var(--muted)">لا يوجد متدربون</td></tr>`;
      const specs=[...new Set(uniqSt.map(s=>String(s.spec||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
      const grps=[...new Set(uniqSt.map(s=>String(s.grp||'').trim()).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
      filters=`<select data-filter="sp" aria-label="تصفية بالتخصص" title="التخصص" onchange="filterListSel(this)"><option value="">كل التخصصات</option>${specs.map(sp=>`<option value="${escAttr(sp)}">${esc(sp)}</option>`).join('')}</select>
        <select data-filter="g" aria-label="تصفية بالشعبة" title="الشعبة" onchange="filterListSel(this)"><option value="">كل الشعب</option>${grps.map(g=>`<option value="${escAttr(String(g))}">الشعبة ${esc(String(g))}</option>`).join('')}</select>`;
    }else if(t==='trainer'){
      cols=`<th>الرقم</th><th>الاسم</th><th>التخصص</th><th>الجوال</th><th>البريد</th><th>إجراءات</th>`;
      rows=(trainersDB||[]).map(s=>`<tr data-sp="${escAttr(String(s.spec||'').trim())}">
        <td style="color:var(--muted)">${esc(s.id.toString())}</td><td style="font-weight:600">${esc(s.name)}</td><td>${esc(s.spec||'-')}</td><td>${esc(s.ph||'-')}</td><td style="font-size:11px">${esc(s.email||'-')}</td>
        <td>${actBtns('trainer',s)}</td>
      </tr>`).join('')||`<tr data-empty><td colspan="6" style="text-align:center;color:var(--muted)">لا يوجد مدربون</td></tr>`;
      const specs=[...new Set((trainersDB||[]).map(s=>String(s.spec||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
      if(specs.length)filters=`<select data-filter="sp" aria-label="تصفية بالتخصص" title="التخصص" onchange="filterListSel(this)"><option value="">كل التخصصات</option>${specs.map(sp=>`<option value="${escAttr(sp)}">${esc(sp)}</option>`).join('')}</select>`;
    }else{
      cols=`<th>الرقم</th><th>الاسم</th><th>المسمى</th><th>الصلاحية</th><th>التخصص</th><th>الجوال</th><th>إجراءات</th>`;
      rows=(adminsDB||[]).map(s=>`<tr>
        <td style="color:var(--muted)">${esc(s.id.toString())}</td><td style="font-weight:600">${esc(s.name)}</td><td>${esc(s.title||'-')}</td>
        <td>${(s.level&&String(s.level).includes('مدير'))?'<span class="pill py">مدير (مشرف عام)</span>':'<span class="pill pb">مشرف تخصص</span>'}</td>
        <td>${(s.level&&String(s.level).includes('مدير'))?'<span class="pill pg">جميع التخصصات</span>':specListHtml(s.spec)}</td>
        <td style="color:var(--muted)">${esc(s.ph||'-')}</td>
        <td>${actBtns('admin',s)}</td>
      </tr>`).join('')||`<tr data-empty><td colspan="7" style="text-align:center;color:var(--muted)">لا يوجد إداريون</td></tr>`;
    }
    const tLbl=t==='student'?'المتدرب':t==='trainer'?'المدرب':'الإداري';
    const nRelink=(typeof relinkScan==='function')?relinkScan().length:0;
    /* أدوات المتدربين — بيتها هنا وحدها. «فحص مادة» انتقلت لصفحة المقررات. */
    const acts=(t==='student'?`
        <button class="btn btn-out" onclick="openTraineeProbe()">🔎 فحص متدرب</button>
        <button class="btn btn-out" onclick="openUpdateNumbers()">🔢 تحديث الأرقام التدريبية</button>
        <button class="btn ${nRelink?'btn-r':'btn-out'}" onclick="openRelinkTrainee()">🔗 ${nRelink?'بيانات منفصلة ('+nRelink+')':'ربط بيانات منفصلة'}</button>
        <button class="btn btn-out" onclick="openGraduatesList()">🎓 الخريجون (${graduates.length})</button>
        <button class="btn btn-g" onclick="openGraduateBatch()">🎓 تخريج دفعة</button>`:'')
      +`<button class="btn btn-b" onclick='addAccount("${jsq(t)}")'>➕ إضافة ${tLbl}</button>`;
    return `
    <div class="banner"><div><div class="btitle">👥 الأشخاص</div><div class="bsub">المتدربون والمدربون والإداريون — الإضافة والتعديل والحذف في مكان واحد</div></div></div>
    ${pgTabs('accounts','_accTab',t,[
      {id:'student',lbl:'المتدربون',icon:'🎓',n:uniqSt.length},
      {id:'trainer',lbl:'المدربون',icon:'👨‍🏫',n:(trainersDB||[]).length},
      {id:'admin',lbl:'الإداريون',icon:'⚙️',n:(adminsDB||[]).length}])}
    ${pgActs('إجراءات',acts)}
    <div data-listwrap>
    <div class="search-row">
      ${searchBoxHTML('ابحث بالاسم أو الرقم أو البريد...')}
      ${filters}
    </div>
    <div class="gtable"><table>
      <thead><tr>${cols}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div></div>`;
  },
  dashboard:()=>{
    // ===== حساب معدّل كل طالب =====
    // نعتمد على الطلاب المسجّلين في students (الحاليون)، ونجيب مقرراتهم من allCourses بالمطابقة بالرقم الأكاديمي
    // (نفس طريقة صفحة المتدربين showStudentDetail التي تعمل بشكل صحيح)
    const byStudent={};
    students.forEach(st=>{
      const stCourses=allCourses.filter(c=>c.sid===st.id);
      if(!stCourses.length)return;
      const done=completedCourses(stCourses); // المعدل من المكتملة فقط
      const sumPct=done.reduce((a,c)=>a+effPct(c),0);   // بالدرجة المحتسبة
      const sumAbs=stCourses.reduce((a,c)=>a+(c.abs||0),0);
      byStudent[st.id]={sid:st.id,name:st.name,grp:st.grp,courses:stCourses,sumPct,sumAbs,nDone:done.length,n:stCourses.length};
    });
    let ranked=Object.values(byStudent).map(s=>({
      sid:s.sid,name:s.name,grp:s.grp,coursesCount:s.n,
      avg:s.nDone?Math.round(s.sumPct/s.nDone*10)/10:0,
      gpa:parseFloat(gpaFrom(s.courses)),
      avgAbs:s.n?Math.round(s.sumAbs/s.n):0
    })).sort((a,b)=>b.avg-a.avg||b.gpa-a.gpa);
    // إعطاء رتبة (مع التعادل)
    ranked.forEach((s,i)=>{s.rank=i+1;});
    const top3=ranked.slice(0,3);
    // للإحصائيات: كل المقررات
    const actives=allCourses;
    // ===== معطيات عامة =====
    const totStudents=students.length;
    const totCourses=[...new Set(allCourses.map(c=>c.course))].length;
    const totTrainers=activeTrainerNames().length;
    const grps=[...new Set(students.map(s=>s.grp))].sort();
    const avgAll=avgPct(actives);
    const bannedCount=uniqDeprivedStudentsCount(actives);
    const excellentCount=ranked.filter(s=>s.avg>=90).length;
    const passCount=actives.filter(isPass).length;
    const passRate=actives.length?Math.round(passCount/actives.length*100):0;
    // ميداليات
    const medal=r=>r===1?'🥇':r===2?'🥈':r===3?'🥉':`<span style="font-weight:800;color:var(--muted)">${r}</span>`;
    const podiumOrder=[top3[1],top3[0],top3[2]].filter(Boolean); // فضي-ذهبي-برونزي
    const podiumH=[130,170,105];
    const podiumC=['#c0c0c0','#ffd700','#cd7f32'];
    return `
    <div class="banner"><div><div class="btitle">📈 لوحة المؤشرات الشاملة والأوائل</div><div class="bsub">${esc(user.title)} — ${esc(user.name)}</div></div>
      <button id="tvModeBtn" onclick="try{openTVMode()}catch(e){alert('خطأ: '+e.message)}" style="background:linear-gradient(135deg,#c9a227,#e0b83a);color:#0a2348;border:none;padding:10px 24px;border-radius:24px;cursor:pointer;font-size:14px;font-weight:800;box-shadow:0 4px 16px rgba(201,162,39,.35);display:flex;align-items:center;gap:8px;transition:transform .2s" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">🖥️ شاشة العرض</button>
    </div>

    <div class="stitle">📊 معطيات الأكاديمية</div>
    <div class="metrics">
      <div class="mcard mc-b" onclick="showOverallStat('students')" style="cursor:pointer"><div class="micon">🎓</div><div class="mnum cb" data-target="${totStudents}">${totStudents}</div><div class="mlbl">المتدربون</div></div>
      <div class="mcard mc-g" onclick="showOverallStat('courses')" style="cursor:pointer"><div class="micon">📚</div><div class="mnum cg" data-target="${totCourses}">${totCourses}</div><div class="mlbl">المقررات</div></div>
      <div class="mcard mc-y" onclick="showOverallStat('trainers')" style="cursor:pointer"><div class="micon">👨‍🏫</div><div class="mnum cy" data-target="${totTrainers}">${totTrainers}</div><div class="mlbl">المدربون</div></div>
      <div class="mcard mc-b" onclick="showOverallStat('sections')" style="cursor:pointer"><div class="micon">🏫</div><div class="mnum cb" data-target="${grps.length}">${grps.length}</div><div class="mlbl">الشعب</div></div>
      <div class="mcard ${avgAll>=80?'mc-g':avgAll>=60?'mc-y':'mc-r'}" onclick="showOverallStat('avg')" style="cursor:pointer"><div class="micon">📊</div><div class="mnum ${avgAll>=80?'cg':avgAll>=60?'cy':'cr'}" data-target="${avgAll}" data-suffix="%">${avgAll}%</div><div class="mlbl">متوسط الإنجاز</div></div>
      <div class="mcard mc-g" onclick="showOverallStat('excellent')" style="cursor:pointer"><div class="micon">⭐</div><div class="mnum cg" data-target="${excellentCount}">${excellentCount}</div><div class="mlbl">متفوقون (90%+)</div></div>
      <div class="mcard ${passRate>=70?'mc-g':'mc-y'}" onclick="showOverallStat('pass')" style="cursor:pointer"><div class="micon">✅</div><div class="mnum ${passRate>=70?'cg':'cy'}" data-target="${passRate}" data-suffix="%">${passRate}%</div><div class="mlbl">نسبة النجاح</div></div>
      <div class="mcard ${bannedCount?'mc-r':'mc-g'}" onclick="showOverallStat('deprived')" style="cursor:pointer"><div class="micon">⚠️</div><div class="mnum ${bannedCount?'cr':'cg'}" data-target="${bannedCount}">${bannedCount}</div><div class="mlbl">غياب مرتفع (${ACAD_CFG.absDeprive}%+) · درجاتهم محسوبة</div></div>
    </div>

    <div class="stitle">📊 التحليل البياني</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:8px" class="dash-charts">
      ${(()=>{
        // توزيع الدرجات على فئات
        const bands=[
          {lbl:'ممتاز 90+',min:90,max:101,c:'var(--acc-g)'},
          {lbl:'جيد جداً 80-89',min:80,max:90,c:'var(--acc-b)'},
          {lbl:'جيد 70-79',min:70,max:80,c:'var(--acc-y)'},
          {lbl:'مقبول 60-69',min:60,max:70,c:'var(--acc-y)'},
          {lbl:'ضعيف <60',min:0,max:60,c:'var(--acc-r)'}
        ];
        const counts=bands.map(b=>ranked.filter(s=>s.avg>=b.min&&s.avg<b.max).length);
        const maxC=Math.max(1,...counts);
        /* 🚨 كانت الأعمدة غيرَ مرئية كلياً: التدرّج كان
           linear-gradient(180deg, var(--acc-g), var(--acc-g)aa) — ولصق
           «aa» على var() لا ينتج لوناً، ووقفةٌ واحدة فاسدة تُبطل التدرّج
           كلّه فيسقط background ويبقى العمود شفافاً. فكانت الأرقام
           والعناوين وحدها تظهر معلّقةً في الفراغ. الآن color-mix،
           ومعها background-color وحدها حتى لا يُخلي العمودَ عجزُ
           دالةٍ واحدة. */
        const bars=bands.map((b,i)=>{
          const h=Math.round(counts[i]/maxC*130);
          return `<div onclick="showBandStudents(${b.min},${b.max},'${jsq(b.lbl)}')" style="display:flex;flex-direction:column;align-items:center;flex:1;gap:4px;cursor:pointer">
            <div style="font-size:12px;font-weight:700;color:${cssColor(b.c)}">${counts[i]}</div>
            <div style="width:70%;height:${h}px;min-height:4px;background-color:${cssColor(b.c)};background-image:linear-gradient(180deg,${cssColor(b.c)},${cssColorFade(b.c,62)});border-radius:5px 5px 0 0;transition:height .6s"></div>
            <div style="font-size:9px;color:var(--muted);text-align:center;line-height:1.2">${b.lbl}</div>
          </div>`;
        }).join('');
        return `<div style="background:var(--card,rgba(255,255,255,.03));border:1px solid var(--border);border-radius:12px;padding:14px">
          <div style="font-size:13px;font-weight:700;margin-bottom:12px;color:var(--text)">📈 توزيع المعدلات <span style="font-size:11px;color:var(--muted);font-weight:400">(اضغط أي عمود)</span></div>
          <div style="display:flex;align-items:flex-end;gap:6px;height:170px">${bars}</div>
        </div>`;
      })()}
      ${(()=>{
        // مؤشرات تحليلية سريعة
        const totRanked=ranked.length||1;
        const topAvg=ranked.length?Math.round(ranked.slice(0,Math.ceil(totRanked*0.1)).reduce((a,s)=>a+s.avg,0)/Math.ceil(totRanked*0.1)):0;
        const median=ranked.length?ranked[Math.floor(ranked.length/2)].avg:0;
        const highAbsCount=ranked.filter(s=>s.avgAbs>=15).length;
        const perfectAtt=ranked.filter(s=>s.avgAbs===0).length;
        const rows=[
          ['🏅','معدّل أعلى 10%',topAvg+'%','var(--acc-g)','top10'],
          ['📊','الوسيط (median)',median+'%','var(--acc-b)',''],
          ['📉','غياب مرتفع (15%+)',highAbsCount+' متدرب',highAbsCount?'var(--acc-r)':'var(--acc-g)','highabs'],
          ['✅','حضور كامل',perfectAtt+' متدرب','var(--acc-g)','perfect'],
          ['🎯','إجمالي المصنّفين',totRanked+' متدرب','var(--acc-y)','students']
        ];
        return `<div style="background:var(--card,rgba(255,255,255,.03));border:1px solid var(--border);border-radius:12px;padding:14px">
          <div style="font-size:13px;font-weight:700;margin-bottom:10px;color:var(--text)">🎯 مؤشرات تحليلية</div>
          ${rows.map(r=>`<div ${r[4]?`onclick="showOverallStat('${jsq(r[4])}')"`:''} style="display:flex;align-items:center;justify-content:space-between;padding:8px 4px;border-bottom:1px solid var(--border)${r[4]?';cursor:pointer':''}">
            <div style="display:flex;align-items:center;gap:8px"><span style="font-size:16px">${r[0]}</span><span style="font-size:12px;color:var(--muted)">${r[1]}${r[4]?' ›':''}</span></div>
            <span style="font-size:14px;font-weight:800;color:${r[3]}">${r[2]}</span>
          </div>`).join('')}
        </div>`;
      })()}
    </div>

    ${top3.length?`
    <div class="stitle">🏆 منصة تتويج الأوائل (عام)</div>
    <div style="display:flex;justify-content:center;align-items:flex-end;gap:12px;margin:24px 0 8px;padding:20px 10px;background:linear-gradient(135deg,rgba(201,162,39,.08),rgba(106,184,247,.06));border-radius:16px">
      ${podiumOrder.map((s,i)=>{
        const realRank=s.rank;const h=podiumH[i];const clr=podiumC[i];
        return `<div style="display:flex;flex-direction:column;align-items:center;flex:1;max-width:180px">
          <div style="position:relative;margin-bottom:4px">
            ${avatarHTML({name:s.name,id:s.sid},realRank===1?64:54,'pod-av')}
            <span style="position:absolute;bottom:-4px;inset-inline-start:-6px;font-size:22px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))">${realRank===1?'🥇':realRank===2?'🥈':'🥉'}</span>
          </div>
          <div style="font-weight:700;font-size:13px;text-align:center;margin-bottom:2px;color:var(--text)">${esc(s.name.split(' ').slice(0,2).join(' '))}</div>
          <div style="font-size:11px;color:var(--muted);margin-bottom:6px">شعبة ${esc(s.grp)} · ${s.avg}%</div>
          <div style="width:100%;height:${h}px;background:linear-gradient(180deg,${clr},${clr}bb);border-radius:8px 8px 0 0;display:flex;align-items:flex-start;justify-content:center;padding-top:8px;box-shadow:0 -2px 12px ${clr}55">
            <span style="font-size:26px;font-weight:900;color:#1a1a1a;text-shadow:0 1px 2px rgba(255,255,255,.45)">${realRank}</span>
          </div>
        </div>`;
      }).join('')}
    </div>`:''}

    <div class="stitle">📋 الترتيب الكامل (كل الأكاديمية)</div>
    <div class="gtable"><table>
      <thead><tr><th>الترتيب</th><th>الاسم</th><th>الشعبة</th><th>المعدّل %</th><th>GPA /5</th><th>المقررات</th><th>متوسط الغياب</th></tr></thead>
      <tbody>${ranked.map(s=>`<tr${s.rank<=3?' style="background:rgba(201,162,39,.06)"':''}>
        <td>${medal(s.rank)}</td>
        <td style="font-weight:${s.rank<=3?'700':'500'}"><span style="display:inline-flex;align-items:center;gap:8px">${avatarHTML({name:s.name,id:s.sid},28)}<span>${esc(s.name)}</span></span></td>
        <td>شعبة ${esc(s.grp)}</td>
        <td><span class="pill ${pillClass(s.avg)}">${s.avg}%</span></td>
        <td><span style="font-weight:700;color:${gpaColor(s.gpa)}">${s.gpa.toFixed(2)}</span></td>
        <td>${s.coursesCount}</td>
        <td><span style="color:${isDeprived(s.avgAbs)?'var(--red)':s.avgAbs>=15?'var(--gold)':'var(--muted)'}">${s.avgAbs}%</span></td>
      </tr>`).join('')||'<tr><td colspan="7" style="text-align:center;color:var(--muted)">لا يوجد متدربون نشطون</td></tr>'}</tbody>
    </table></div>

    <div class="stitle">🥇 أوائل كل شعبة</div>
    ${grps.map(g=>{
      const gRanked=ranked.filter(s=>s.grp===g).slice(0,3);
      if(!gRanked.length)return '';
      return `<div style="margin-bottom:16px">
        <div style="font-size:14px;font-weight:700;color:var(--acc-b);margin-bottom:8px;padding:6px 12px;background:rgba(106,184,247,.1);border-radius:6px">🏫 الشعبة ${g}</div>
        <div class="gtable"><table>
          <thead><tr><th>الترتيب</th><th>الاسم</th><th>المعدّل %</th><th>GPA /5</th></tr></thead>
          <tbody>${gRanked.map((s,i)=>`<tr>
            <td>${i===0?'🥇':i===1?'🥈':'🥉'}</td>
            <td style="font-weight:${i===0?'700':'500'}"><span style="display:inline-flex;align-items:center;gap:8px">${avatarHTML({name:s.name,id:s.sid},28)}<span>${esc(s.name)}</span></span></td>
            <td><span class="pill ${pillClass(s.avg)}">${s.avg}%</span></td>
            <td><span style="font-weight:700;color:${gpaColor(s.gpa)}">${s.gpa.toFixed(2)}</span></td>
          </tr>`).join('')}</tbody>
        </table></div>
      </div>`;
    }).join('')}`;
  },
  overview:()=>{
    const tot=students.length,crs=[...new Set(allCourses.map(c=>c.course))].length;
    const trainers=activeTrainerNames().length;
    const avg=avgPct(allCourses);
    const warns=uniqIssueStudentsCount(allCourses);
    const grps=[...new Set(students.map(s=>s.grp))];
    return `
    <div class="banner"><div><div class="btitle">لوحة المتابعة المركزية ⚙️</div><div class="bsub">${esc(user.title)} — ${esc(user.name)}</div></div><div class="bpill bp-y" style="text-align:center">${user.level==='director'?'المشرف العام · إشراف كامل':(user.spec&&user.spec!=='جميع الدبلومات'?'مشرف تخصص · '+esc(user.spec):'مشرف')}</div></div>
    <div class="metrics">
      <div class="mcard mc-b" data-nav="accounts" data-tab="student" style="cursor:pointer"><div class="micon">🎓</div><div class="mnum cb" data-target="${tot}">${tot}</div><div class="mlbl">المتدربون</div></div>
      <div class="mcard mc-g" data-nav="manage_courses" data-tab="current" style="cursor:pointer"><div class="micon">📚</div><div class="mnum cg" data-target="${crs}">${crs}</div><div class="mlbl">المقررات</div></div>
      <div class="mcard mc-y" data-nav="accounts" data-tab="trainer" style="cursor:pointer"><div class="micon">👨‍🏫</div><div class="mnum cy" data-target="${trainers}">${trainers}</div><div class="mlbl">المدربون</div></div>
      <div class="mcard mc-r" data-nav="reports" style="cursor:pointer"><div class="micon">📊</div><div class="mnum ${avg>=80?'cg':avg>=60?'cy':'cr'}" data-target="${avg}" data-suffix="%">${avg}%</div><div class="mlbl">متوسط الدرجات</div></div>
    </div>
    ${warns?`<div class="alert ad"><span class="aicon">🔴</span>${warns} متدرب يحتاج متابعة فورية</div>`:''}
    <div class="stitle">📊 مؤشرات الأداء</div>
    <div class="term-tabs" id="kpiTabs">
      <button class="tterm active" onclick="renderKPI('all',this)">كل الشعب</button>
      ${grps.map(g=>`<button class="tterm" onclick="renderKPI('${jsq(g)}',this)">الشعبة ${esc(g)}</button>`).join('')}
    </div>
    <div id="kpiContent"></div>
    <div class="stitle">توزيع المتدربين حسب التخصص والشعبة</div>
    ${(()=>{
      // تخصص كل شعبة = الأكثر تكراراً بين طلابها
      const specOf=g=>{const ss=students.filter(s=>String(s.grp)===String(g));const cnt={};ss.forEach(s=>{const sp=String(s.spec||'').trim()||'غير محدد';cnt[sp]=(cnt[sp]||0)+1;});let best='غير محدد',n=-1;for(const k in cnt)if(cnt[k]>n){n=cnt[k];best=k;}return best;};
      const bySpec={};
      grps.forEach(g=>{const sp=specOf(g);(bySpec[sp]=bySpec[sp]||[]).push(g);});
      const specNames=Object.keys(bySpec).sort((a,b)=>a.localeCompare(b,'ar'));
      const rowFor=g=>{
        const gs=students.filter(s=>s.grp===g);
        const gc=allCourses.filter(c=>gs.some(s=>s.id===c.sid));
        const ga=avgPct(gc), ggpa=gpaFrom(gc), gw=uniqIssueStudentsCount(gc);
        return `<tr data-grp="${g}" onclick="showGroupDetail(this.dataset.grp)" style="cursor:pointer"><td>الشعبة ${esc(String(g))}</td><td>${gs.length}</td><td><span style="font-weight:700;color:${gpaColor(ggpa)}">${ggpa}</span></td><td><span class="pill ${pillClass(ga)}">${ga}%</span></td><td>${gw?`<span class="pill pr">${gw}</span>`:'<span class="pill pg">0</span>'}</td></tr>`;
      };
      return specNames.map(sp=>{
        const gg=bySpec[sp].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
        const cnt=new Set(students.filter(s=>gg.includes(s.grp)).map(s=>s.id)).size;
        return `<div style="margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 14px;background:var(--hdr-strip);border:1px solid var(--border);border-radius:10px;margin-bottom:8px">
            <div style="font-weight:800;color:var(--acc-b);font-size:14px">🎓 ${esc(sp)}</div>
            <span class="pill pb" style="flex-shrink:0">${gg.length} شعبة · ${cnt} متدرب</span>
          </div>
          <div class="gtable"><table>
            <thead><tr><th>الشعبة</th><th>عدد المتدربين</th><th>المعدّل /5</th><th>متوسط الدرجات</th><th>إشعارات</th></tr></thead>
            <tbody>${gg.map(rowFor).join('')}</tbody>
          </table></div>
        </div>`;
      }).join('');
    })()}`;
  },

  schedule:()=>{
    const allGrpsRaw=[...new Set(students.map(s=>String(s.grp||'').replace(/\.0$/,'')))].filter(Boolean)
      .sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
    // ⭐ مرشّح التخصّص: كل شعبة تخصّص واحد، فالترشيح يعزل التخصصات عن بعضها
    const specList=schedSpecs();
    let schSpec=window._schedSpec||'';
    if(schSpec&&!specList.some(x=>specKey(x)===specKey(schSpec)))schSpec='';
    window._schedSpec=schSpec;
    const grps=schSpec?grpsOfSpec(schSpec):allGrpsRaw;
    let cur=window._schedGrp||'all';
    if(cur!=='all'&&!grps.includes(String(cur)))cur='all';   // الشعبة خارج التخصّص المختار
    window._schedGrp=cur;
    const isAll=cur==='all';
    // ⭐ وضع الإعداد: 'grp' جدول شعبة · 'stu' جدول طالب مخصّص
    const schMode=window._schedMode||'grp';
    const schStu=window._schedStu||'';
    const stuKey=STU_PREFIX+schStu;
    const P=schedConfig.periodsPerDay;
    const days=activeDays();
    // خلية الجدول لشعبة معينة
    const cell=(g,day,p)=>{
      const grid=schedule[g]||{};
      const slot=day+'|'+p;
      const c=grid[slot];
      return `<td class="sch-cell ${c?'filled':''}" 
        ondragover="event.preventDefault()" ondrop="schDrop(event,'${jsq(g)}','${jsq(slot)}')"
        onclick="${c?`schClear('${jsq(g)}','${jsq(slot)}')`:''}">
        ${c?`<div class="sch-item" draggable="true" ondragstart="schDrag(event,'${jsq(g)}','${jsq(slot)}')">
          <div class="sch-course">${esc(c.course)}</div>
          <div class="sch-trainer">${(()=>{const L=schTrainerList(c.trainer);
            return L.length?L.map(esc).join('<br>'):'<span style="opacity:.6">— بلا مدرّب —</span>';})()}</div>
          <button class="sch-tr-btn" onclick="event.stopPropagation();openSchTrainers('${jsq(g)}','${jsq(slot)}')"
            title="مدربو هذه الحصة">👥 ${schTrainerList(c.trainer).length||0}</button>
          <select class="sch-room" aria-label="القاعة" title="القاعة" onclick="event.stopPropagation()" onchange="schSetRoom('${jsq(g)}','${jsq(slot)}',this.value)">
            ${LABS.includes(c.room)?'':`<option value="${escAttr(c.room||'')}" selected>${esc(c.room||'— بلا قاعة —')}</option>`}${LABS.map(l=>`<option value="${l}" ${c.room===l?'selected':''}>${l}</option>`).join('')}
          </select>
        </div>`:'<span class="sch-empty">+</span>'}
      </td>`;
    };
    // جدول شعبة واحدة (HTML)
    const tableFor=(g)=>{
      // تسمية العنوان: شعبة أو اسم طالب حسب نوع المفتاح
      const _stu=isStuKey(g)?(students.find(x=>String(x.id)===String(stuIdOf(g)))||{}):null;
      const gLbl=_stu?('الطالب '+esc(_stu.name||stuIdOf(g))):('الشعبة '+g);
      const cListInfo=coursesForSchedule(g);
      const placedCount=Object.keys(schedule[g]||{}).length;
      const neededCount=cListInfo.reduce((a,c)=>a+c.sessions,0);
      const bAfter=breakAfterPeriod(); // الحصة التي تأتي بعدها الاستراحة
      // بناء رؤوس الأعمدة مع إدراج عمود الاستراحة
      const headCells=[...Array(P).keys()].map(p=>{
        const th=`<th>الحصة ${p+1}<div class="sch-time" style="font-size:9px;margin-top:2px">${periodTime(p)}</div></th>`;
        return (p===bAfter&&bAfter>=0&&bAfter<P-1)?th+`<th class="sch-break-col" style="background:var(--gold);color:#000;width:50px">☕<div style="font-size:8px;margin-top:2px">${breakTime()}</div></th>`:th;
      }).join('');
      // بناء خلايا كل يوم مع إدراج خلية الاستراحة
      const rowCells=(g,d)=>[...Array(P).keys()].map(p=>{
        const c=cell(g,d,p);
        return (p===bAfter&&bAfter>=0&&bAfter<P-1)?c+`<td class="sch-break-col" style="background:rgba(201,162,39,.15);text-align:center;color:var(--acc-y);font-weight:700;font-size:10px">☕</td>`:c;
      }).join('');
      // عدّ الحصص الموزّعة لكل مادة (لمعرفة المتبقي)
      const placedByCode={};
      // بالاسم: تبويب «الجدول» لا يحفظ الرمز، فكان العدّاد يعود «0» بعد كل تحميل
      Object.values(schedule[g]||{}).forEach(c=>{const k=cnk_(c.course);placedByCode[k]=(placedByCode[k]||0)+1;});
      const palette=cListInfo.length?`
        <div class="sch-palette">
          <div class="sch-pal-title">📚 مواد ${gLbl} — اسحبها للحصص</div>
          ${cListInfo.map(c=>{
            const k=cnk_(c.course);
            const placed=placedByCode[k]||0;
            const remaining=Math.max(0,c.sessions-placed);
            const done=remaining===0;
            return `<div class="sch-pal-card ${done?'pal-done':''}" draggable="true" ondragstart="schPalDrag(event,'${jsq(g)}','${jsq(String(c.code))}')">
              <div class="sch-pal-name">${esc(c.course)}</div>
              <div class="sch-pal-meta">${esc(c.trainer)}</div>
              <div class="sch-pal-count ${done?'pc-done':remaining<c.sessions?'pc-part':'pc-none'}">${done?'✅ مكتملة':`${placed}/${c.sessions} حصة`}</div>
            </div>`;
          }).join('')}
        </div>`:'';
      // اسم الدبلوم من تخصّص الشعبة نفسها — يتحدّث وحده لو انضاف تخصص جديد
      const _sps=_stu?[String(_stu.spec||'').trim()].filter(Boolean):specsOfGrp(g);
      const specLine=_sps.length?`<span class="sch-spec-tag" title="تخصّص ${esc(_sps.join(' · '))}">🎓 ${esc(diplomaOf(_sps[0]))}${_sps.length>1?` <b style="color:var(--acc-y)">+${_sps.length-1} تخصص آخر</b>`:''}</span>`:'';
      return `
      ${isAll?`<div class="stitle" style="margin-top:20px">📋 ${gLbl} ${specLine}</div>`:(specLine?`<div class="sch-spec-row">${specLine}</div>`:'')}
      ${cListInfo.length?`<div class="alert ab"><span class="aicon">📚</span>${gLbl}: ${cListInfo.length} مواد حالية · تحتاج ${neededCount} حصة · ${placedCount} موزّعة</div>`:'<div class="alert aw"><span class="aicon">⚠️</span>لا توجد مواد حالية لـ '+gLbl+' (تأكد من حالة المواد = حالي)</div>'}
      <div class="sch-layout">
        ${palette}
        <div class="sch-wrap"><table class="sch-table">
          <thead><tr><th>اليوم</th>${headCells}</tr></thead>
          <tbody>${days.map(d=>`<tr><td class="sch-pnum">${d}</td>${rowCells(g,d)}</tr>`).join('')}</tbody>
        </table></div>
      </div>`;
    };
    // ⭐ يُستعمل في schRepaint لإعادة رسم شعبة واحدة بلا هدم الصفحة.
    //   الإغلاق يحمل إعدادات هذه الرسمة (الحصص/الأيام/الاستراحة)، ولو تغيّر
    //   إعداد فالمسار يمرّ على schReflow فيُعاد بناء الإغلاق من جديد.
    window._schSecHTML=tableFor;
    const secWrap=g=>`<div class="sch-sec" data-grp="${esc(String(g))}">${tableFor(g)}</div>`;
    const genBtn=(schMode==='stu')
      ? (schStu?`<button class="btn btn-b" onclick="genSchedule('${jsq(stuKey)}')">⚡ ولّد جدول الطالب</button>`:'')
      : (isAll
          ? (schSpec
              ? `<button class="btn btn-b" onclick="genSpecSchedule('${jsq(schSpec)}')">⚡ ولّد تخصص ${esc(schSpec)}</button>`
              : `<button class="btn btn-b" onclick="genAllSchedule()">⚡ ولّد كل الشعب</button>`)
          : `<button class="btn btn-b" onclick="genSchedule('${jsq(cur)}')">⚡ ولّد الجدول</button>`);
    // منتقي: شعبة (وضع الشعبة) أو طالب (وضع الطالب)
    const selectorCfg=(schMode==='stu')
      ? `<div class="sch-cfg"><label>الطالب</label>
          <select onchange="window._schedStu=this.value;schReflow()">
            <option value="">— اختر طالباً —</option>
            ${students.slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar')).map(s=>`<option value="${esc(String(s.id))}" ${String(s.id)===schStu?'selected':''}>${esc(s.name)} · ${esc(String(s.id))}${s.grp?' · شعبة '+esc(String(s.grp).replace(/\.0$/,'')):''}</option>`).join('')}
          </select>
        </div>`
      : `${specList.length>1?`<div class="sch-cfg"><label>التخصّص</label>
          <select aria-label="اختيار التخصّص" title="اعرض شعب تخصّص واحد فقط" onchange="window._schedSpec=this.value;window._schedGrp='all';schReflow()">
            <option value="" ${!schSpec?'selected':''}>🎓 كل التخصصات</option>
            ${specList.map(sp=>`<option value="${esc(sp)}" ${specKey(sp)===specKey(schSpec)?'selected':''}>${esc(sp)} (${grpsOfSpec(sp).length} شعبة)</option>`).join('')}
          </select>
        </div>`:''}
        <div class="sch-cfg"><label>الشعبة</label>
          <select aria-label="اختيار الشعبة" title="اختيار الشعبة" onchange="window._schedGrp=this.value;schReflow()">
            ${grps.map(g=>`<option value="${g}" ${g===cur?'selected':''}>الشعبة ${g}</option>`).join('')}
            <option value="all" ${isAll?'selected':''}>🏫 ${schSpec?'كل شعب التخصّص':'كل الشعب'}</option>
          </select>
        </div>`;
    return `
    <div class="banner"><div><div class="btitle">📅 مولّد الجدول الأوتوماتيكي</div><div class="bsub">تعبئة ذكية من الأحد · أوقات مبكرة · قابل للتعديل بالسحب</div></div></div>
    <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
      <button class="btn btn-sm ${schMode==='grp'?'btn-b':'btn-out'}" onclick="window._schedMode='grp';schReflow()">📋 جدول شعبة</button>
      <button class="btn btn-sm ${schMode==='stu'?'btn-b':'btn-out'}" onclick="window._schedMode='stu';schReflow()">👤 جدول طالب مخصّص</button>
    </div>
    ${schMode==='stu'?`<div class="alert ab" style="margin-bottom:10px"><span class="aicon">👤</span>اختر طالباً وابنِ له جدولاً خاصاً — يظهر له بدل جدول شعبته. المواد المعروضة هي مواد الطالب المسجّلة.</div>`:''}
    <div class="sch-controls">
      ${selectorCfg}
      <div class="sch-cfg"><label>عدد الأيام</label>
        <input type="number" aria-label="عدد أيام الأسبوع" title="عدد أيام الأسبوع" min="1" max="5" value="${schedConfig.daysCount}" onchange="schedConfig.daysCount=parseInt(this.value)||5;schTouch();schReflow()"></div>
      <div class="sch-cfg"><label>حصص باليوم</label>
        <input type="number" aria-label="عدد الحصص في اليوم" title="عدد الحصص في اليوم" min="1" max="8" value="${P}" onchange="schedConfig.periodsPerDay=parseInt(this.value)||5;schTouch();schReflow()"></div>
      <div class="sch-cfg"><label>ساعة الحصة</label>
        <input type="number" aria-label="مدة الحصة بالساعات" title="مدة الحصة بالساعات" min="1" max="6" step="0.5" value="${schedConfig.periodHours}" onchange="schedConfig.periodHours=parseFloat(this.value)||2;schTouch();schReflow()"></div>
      <div class="sch-cfg"><label>بداية الدوام</label>
        <input type="number" aria-label="ساعة البداية" title="ساعة البداية" min="6" max="14" step="0.5" value="${schedConfig.startHour}" onchange="schedConfig.startHour=parseFloat(this.value)||8;schTouch();schReflow()"></div>
      <div class="sch-cfg"><label>بداية الاستراحة</label>
        <input type="number" min="9" max="15" step="0.5" value="${schedConfig.breakStart}" title="وقت بداية الاستراحة (12 = الظهر)" onchange="schedConfig.breakStart=parseFloat(this.value)||12;schTouch();schReflow()"></div>
      <div class="sch-cfg"><label>مدة الاستراحة (ساعة)</label>
        <input type="number" aria-label="مدة الاستراحة بالساعات" title="مدة الاستراحة بالساعات" min="0.5" max="3" step="0.5" value="${schedConfig.breakHours}" onchange="schedConfig.breakHours=parseFloat(this.value)||1;schTouch();schReflow()"></div>
      ${genBtn}
      <button class="btn btn-g" onclick="saveSchedule()">💾 حفظ الجدول</button>
      <button class="btn btn-out" onclick="openSchedPrintOptions()">🖨️ طباعة تقرير</button>
      <button class="btn btn-r" onclick="openSchedDelete()" title="حذف الجدول كاملاً أو شعبة محددة">🗑️ حذف الجدول</button>
    </div>
    ${schMode==='stu'
      ? (schStu?secWrap(stuKey):`<div class="empty"><div class="empty-icon">👤</div>اختر طالباً من الأعلى لإنشاء جدول مخصّص له</div>`)
      : (isAll
          ? (grps.length?grps.map(secWrap).join(''):`<div class="empty"><div class="empty-icon">🎓</div>لا توجد شعب في هذا التخصّص</div>`)
          : secWrap(cur))}
    <div style="font-size:12px;color:var(--muted);margin-top:10px">💡 اسحب مادة من القائمة الجانبية إلى أي حصة · اسحب حصة لخانة ثانية للنقل · اضغط على خانة معبّأة لحذفها · التعارض يظهر كتنبيه فقط ولا يمنعك</div>`;
  },
  requests:()=>requestsDashboardHTML(),
  alerts:()=>{
    const active=allCourses;
    const stillFailed=c=>isConfirmedFail(c)&&!allCourses.some(o=>o.sid===c.sid&&normCode(o.code)===normCode(c.code)&&!isFailed(o)&&(parseFloat(o.pct)||0)>=60);
    // ⭐ تجميع الحالات بالشخص (المتدرب) حتى لا يتكرر نفس المتدرب في 5 مواد अलग-अलग
    const stuMap=new Map();
    const failSids=new Set(), weakSids=new Set(), absSids=new Set();
    active.forEach(c=>{
      const failed=stillFailed(c);
      const deprived=isDeprivedRec(c);
      const wItems=failed?[]:weakItemsOf(c);
      const weak=!failed&&wItems.length>0;
      const highAbs=isHighAbs(c);
      if(!failed&&!deprived&&!weak&&!highAbs)return;
      const sid=String(c.sid||''); if(!sid)return;
      if(failed)failSids.add(sid);
      if(weak)weakSids.add(sid);
      if(highAbs)absSids.add(sid);
      if(!stuMap.has(sid)){
        const st=students.find(s=>String(s.id)===sid);
        stuMap.set(sid,{sid,name:(st&&st.name)||c.sname||c.name||sid,grp:String((st&&st.grp)||c.grp||'—').replace(/\.0$/,''),half:c.half||c.term||'غير محدد',items:[]});
      }
      const S=stuMap.get(sid);
      S.items.push({course:c.course,trainer:c.trainer,half:c.half||c.term||'غير محدد',failed,weak,highAbs,pct:c.pct,abs:c.abs,weakTxt:weak?weakItemsText(c,' · '):''});
    });
    const stuList=[...stuMap.values()].sort((a,b)=>String(a.grp).localeCompare(String(b.grp),'ar',{numeric:true})||b.items.length-a.items.length||String(a.name).localeCompare(String(b.name),'ar'));
    const filterGrp=window._alrtGrp||'all';
    const grps=[...new Set(stuList.map(s=>s.grp).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
    const shown=filterGrp==='all'?stuList:stuList.filter(s=>s.grp===filterGrp);
    const stuCard=s=>{
      const fCnt=s.items.filter(x=>x.failed).length, wCnt=s.items.filter(x=>x.weak).length, aCnt=s.items.filter(x=>x.highAbs).length;
      return `<div class="ccard" style="margin-bottom:12px;padding:14px 16px;border-right:4px solid ${fCnt?'var(--acc-r)':aCnt?'var(--acc-y)':'var(--acc-b)'}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <div onclick="showStudentDetail('${jsq(s.sid)}')" style="cursor:pointer;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="font-size:15px;font-weight:800;color:var(--text)">👤 ${esc(s.name)}</span>
            <span class="pill pb" style="font-size:11px">شعبة ${esc(s.grp)}</span>
            <span style="font-size:11.5px;color:var(--muted)">(${esc(s.sid)})</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${fCnt?`<span class="pill pr">${fCnt} راسب</span>`:''}
            ${wCnt?`<span class="pill py">${wCnt} تحسين</span>`:''}
            ${aCnt?`<span class="pill py">${aCnt} غياب</span>`:''}
            <button class="btn btn-out btn-sm" style="padding:3px 10px;font-size:11px" onclick="showStudentDetail('${jsq(s.sid)}')">بطاقة المتدرب ←</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px">
          ${s.items.map(it=>{
            const badges=[];
            if(it.failed)badges.push(`<span style="color:var(--acc-r);font-weight:700">❌ راسب (${Math.round(it.pct||0)}%)</span>`);
            if(it.weak)badges.push(`<span style="color:var(--acc-y);font-weight:700">📉 ${esc(it.weakTxt||'يحتاج تحسين')}</span>`);
            if(it.highAbs)badges.push(`<span style="color:#f4c78a;font-weight:700">⚠️ غياب ${Math.round(it.abs||0)}% (${absLevel(it.abs).label})</span>`);
            return `<div style="padding:8px 11px;border-radius:9px;background:rgba(255,255,255,.03);border:1px solid var(--border);font-size:12px">
              <div style="font-weight:700;color:var(--acc-b);margin-bottom:3px">📘 ${esc(it.course)} <span style="font-weight:400;color:var(--muted);font-size:11px">· ${esc(it.trainer||'—')}</span></div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:11.5px">${badges.join(' · ')}</div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    };
    return `
    <div class="banner"><div><div class="btitle">🔔 الإشعارات وحالات المتابعة (بالشخص)</div><div class="bsub">كل متدرب في بطاقة واحدة تجمع كل مواده وتنبيهاته — دون تكرار الاسم</div></div><span class="pill pb">${stuList.length} متدرب</span></div>
    <div class="metrics" style="margin-bottom:20px">
      <div class="mcard mc-b" onclick="showNotifStat('all')" style="cursor:pointer"><div class="micon">👥</div><div class="mnum cb">${stuList.length}</div><div class="mlbl">إجمالي المتدربين للمتابعة</div></div>
      <div class="mcard mc-r" onclick="showNotifStat('fail')" style="cursor:pointer"><div class="micon">❌</div><div class="mnum cr">${failSids.size}</div><div class="mlbl">متدرب راسب (متطلبات)</div></div>
      <div class="mcard mc-y" onclick="showNotifStat('weak')" style="cursor:pointer"><div class="micon">📉</div><div class="mnum cy">${weakSids.size}</div><div class="mlbl">متدرب يحتاج تحسين</div></div>
      <div class="mcard mc-y" onclick="showNotifStat('abs')" style="cursor:pointer"><div class="micon">⚠️</div><div class="mnum cy">${absSids.size}</div><div class="mlbl">متدرب بإنذار غياب</div></div>
    </div>
    <div class="alert ab" style="margin-bottom:14px"><span class="aicon">ℹ️</span>الأرقام أعلاه تمثّل <b>عدد المتدربين (الأشخاص)</b> وليس عدد المواد المضروبة. اضغط على أي متدرب لفتح ملفه الكامل.</div>
    ${mailSwitchHTML()}
    <div class="btn-eq" style="margin-bottom:14px">
      <button class="btn btn-b" onclick="previewPerfNotices()">👁️ معاينة رسائل التحسين</button>
      <button class="btn btn-g" onclick="sendPerfNotices()">📧 أرسل رسائل التحسين للمتدربين</button>
      <button class="btn btn-out" onclick="clearPrematureAlerts(true)">🧹 تنبيهات «درجة منخفضة» أُرسلت بالخطأ</button>
    </div>
    <div class="rep-tabs" style="margin-bottom:14px">
      <button type="button" class="rep-tab ${filterGrp==='all'?'on':''}" onclick="window._alrtGrp='all';showAPage('alerts',document.getElementById('sn-alerts'))">كل الشعب (${stuList.length} متدرب)</button>
      ${grps.map(g=>`<button type="button" class="rep-tab ${filterGrp===g?'on':''}" onclick="window._alrtGrp='${jsq(g)}';showAPage('alerts',document.getElementById('sn-alerts'))">شعبة ${esc(g)} (${stuList.filter(s=>s.grp===g).length})</button>`).join('')}
    </div>
    ${shown.length?shown.map(stuCard).join(''):'<div class="alert as"><span class="aicon">✅</span>ممتاز! لا توجد حالات تحتاج متابعة</div>'}`;
  },
  reports:()=>{
    const tot=students.length;
    const avg=avgPct(allCourses);
    const completed=completedCourseGroups(allCourses).length;
    const deprived=uniqDeprivedStudentsCount(allCourses);
    const allTrainers=[...new Set(allCourses.map(c=>c.trainer).filter(Boolean))];
    const current=allTrainers.filter(isCurrentTrainer);
    const old=allTrainers.filter(t=>!isCurrentTrainer(t));
    const rowFor=(t,faded)=>{
      const tc=allCourses.filter(c=>c.trainer===t);
      const ta=avgScored(tc), tn=scoredCount(tc);
      const tw=uniqIssueStudentsCount(tc);
      return `<tr onclick="showTrainerDetail('${jsq(t)}')" style="cursor:pointer${faded?';opacity:.6':''}"><td>${esc(t)}${faded?' <span style="font-size:10px;color:var(--muted)">(سابق)</span>':''}</td><td>${[...new Set(tc.map(c=>c.sid))].length}</td><td>${ta===null?'<span class="pill" style="background:rgba(150,150,150,.15);color:var(--muted)" title="ما رُصدت أي درجة بعد">—</span>':`<span class="pill ${pillClass(ta)}" title="محسوب من ${tn} سجل مرصود من ${tc.length}">${ta}%</span>`}</td><td>${tw?'<span class="pill pr" title="عدد المتدربين الذين لديهم تنبيه">'+tw+' متدرب</span>':'<span class="pill pg">0</span>'}</td></tr>`;
    };
    return `<div class="stitle">تقارير الأداء الأكاديمي</div>
    <div class="alert ab"><span class="aicon">👆</span>اضغط على أي بطاقة أو صف لعرض التفاصيل الكاملة</div>
    <div class="metrics">
      <div class="mcard mc-y" onclick="showRepDetail('avg')" style="cursor:pointer"><div class="micon">📊</div><div class="mnum cy">${avg}%</div><div class="mlbl">متوسط عام</div></div>
      <div class="mcard mc-g" onclick="showRepDetail('completed')" style="cursor:pointer"><div class="micon">✅</div><div class="mnum cg">${completed}</div><div class="mlbl">مقررات مكتملة الرصد</div></div>
      <div class="mcard mc-b" onclick="showRepDetail('trainers')" style="cursor:pointer"><div class="micon">👨‍🏫</div><div class="mnum cb">${current.length}</div><div class="mlbl">مدرب حالي</div></div>
      <div class="mcard mc-r" onclick="showRepDetail('deprived')" style="cursor:pointer"><div class="micon">⚠️</div><div class="mnum cr">${deprived}</div><div class="mlbl">متدرب بغياب مرتفع (${ACAD_CFG.absDeprive}%+)</div></div>
    </div>
    <div class="stitle">🟢 المدربون الحاليون (${current.length}) <span style="font-size:12px;color:var(--muted);font-weight:400">(اضغط للتفاصيل)</span></div>
    <div class="gtable"><table><thead><tr><th>المدرب</th><th>عدد المتدربين</th><th>متوسط الدرجات</th><th>إشعارات</th></tr></thead><tbody>${current.length?current.map(t=>rowFor(t,false)).join(''):'<tr><td colspan="4" style="text-align:center;color:var(--muted)">لا يوجد مدربون حاليون</td></tr>'}</tbody></table></div>
    ${old.length?`
    <div class="stitle" style="margin-top:24px;opacity:.7">⚪ مدربون سابقون (${old.length})</div>
    <div class="alert" style="background:rgba(150,150,150,.08);border:1px solid rgba(150,150,150,.2);color:var(--muted)"><span class="aicon">📋</span>مدربون من سجلات سابقة — غير نشطين حالياً (للأرشيف)</div>
    <div class="gtable"><table><thead><tr><th>المدرب</th><th>عدد المتدربين</th><th>متوسط الدرجات</th><th>إشعارات</th></tr></thead><tbody>${old.map(t=>rowFor(t,true)).join('')}</tbody></table></div>`:''}
    <div class="stitle" style="margin-top:26px">🖨️ مركز التقارير والطباعة والسجلات</div>
    <div class="alert ab"><span class="aicon">📄</span>جميع التقارير القابلة للطباعة والسجلات الإدارية في مكان واحد — اختر التصنيف أو افتح التقرير مباشرة</div>
    <div class="rep-tabs" id="repCatTabs">
      <button type="button" class="rep-tab on" onclick="filterRepTiles('all',this)">الكل (11)</button>
      <button type="button" class="rep-tab" onclick="filterRepTiles('perf',this)">📊 الأداء والدرجات</button>
      <button type="button" class="rep-tab" onclick="filterRepTiles('att',this)">📉 الحضور والغياب</button>
      <button type="button" class="rep-tab" onclick="filterRepTiles('adm',this)">📋 الطلبات والإدارة</button>
      <button type="button" class="rep-tab" onclick="filterRepTiles('logs',this)">📜 السجلات والتواصل</button>
    </div>
    <div class="rep-grid" id="repTilesGrid">
      <div class="rep-tile" data-rcat="perf"><div class="rep-tile-top"><div class="rep-tile-ico">📊</div><div><div class="rep-tile-title">تقرير الأداء العام</div><div class="rep-tile-desc">ملخص نسب النجاح والمتوسطات وإحصاءات المقررات والمدربين.</div></div></div><div class="rep-tile-ft"><span class="pill pb">PDF / طباعة</span><button class="btn btn-b btn-sm" onclick="printAcademicReport()">🖨️ عرض التقرير</button></div></div>
      <div class="rep-tile" data-rcat="perf"><div class="rep-tile-top"><div class="rep-tile-ico g">📝</div><div><div class="rep-tile-title">تقرير الدرجات المفصّل</div><div class="rep-tile-desc">توزيع درجات المتدربين في كل مقرر مع التقدير وحالة الاجتياز.</div></div></div><div class="rep-tile-ft"><span class="pill pg">PDF / طباعة</span><button class="btn btn-b btn-sm" onclick="printGradesReport()">🖨️ عرض التقرير</button></div></div>
      <div class="rep-tile" data-rcat="perf"><div class="rep-tile-top"><div class="rep-tile-ico p">🎛️</div><div><div class="rep-tile-title">شيت الكنترول (لكل نصف)</div><div class="rep-tile-desc">كشف الدرجات النهائي الشامل لكل نصف مجزأ (جارٍ أو منتهٍ).</div></div></div><div class="rep-tile-ft"><span class="pill pp">تفاعلي / PDF</span><button class="btn btn-b btn-sm" onclick="openControlSheet()">🎛️ فتح الكنترول</button></div></div>
      <div class="rep-tile" data-rcat="att"><div class="rep-tile-top"><div class="rep-tile-ico r">📉</div><div><div class="rep-tile-title">تقرير الغياب الشامل</div><div class="rep-tile-desc">كشف نسب الغياب لجميع المقررات والمتجاوزين للحدود النظامية.</div></div></div><div class="rep-tile-ft"><span class="pill pr">PDF / طباعة</span><button class="btn btn-b btn-sm" onclick="printAbsenceReport()">🖨️ عرض التقرير</button></div></div>
      <div class="rep-tile" data-rcat="att"><div class="rep-tile-top"><div class="rep-tile-ico y">🗓️</div><div><div class="rep-tile-title">سجل الغياب اليومي لكل مادة</div><div class="rep-tile-desc">تفصيل أيام الحضور والغياب والتأخر والأعذار لكل مقرر وشعبة.</div></div></div><div class="rep-tile-ft"><span class="pill py">PDF / طباعة</span><button class="btn btn-b btn-sm" onclick="printDailyAbsenceByCourse()">🖨️ عرض السجل</button></div></div>
      <div class="rep-tile" data-rcat="adm"><div class="rep-tile-top"><div class="rep-tile-ico">📋</div><div><div class="rep-tile-title">تقرير الأعذار والطلبات</div><div class="rep-tile-desc">حصر طلبات أعذار الغياب والطلبات الإدارية وحالة اعتمادها.</div></div></div><div class="rep-tile-ft"><span class="pill pb">PDF / طباعة</span><button class="btn btn-b btn-sm" onclick="printRequestsReport()">🖨️ عرض التقرير</button></div></div>
      <div class="rep-tile" data-rcat="adm"><div class="rep-tile-top"><div class="rep-tile-ico g">🧑‍🤝‍🧑</div><div><div class="rep-tile-title">قوائم الشعب</div><div class="rep-tile-desc">كشوف أسماء وأرقام المتدربين مرتّبة حسب الشعبة والتخصص.</div></div></div><div class="rep-tile-ft"><span class="pill pg">PDF / طباعة</span><button class="btn btn-b btn-sm" onclick="printSectionLists()">🖨️ عرض القوائم</button></div></div>
      <div class="rep-tile" data-rcat="adm"><div class="rep-tile-top"><div class="rep-tile-ico p">📝</div><div><div class="rep-tile-title">نموذج تحضير الدروس</div><div class="rep-tile-desc">نموذج رسمي مطبوع لمتابعة تحضير الحصص والتنفيذ التدريبي.</div></div></div><div class="rep-tile-ft"><span class="pill pp">PDF / طباعة</span><button class="btn btn-b btn-sm" onclick="printLessonPrepForm()">🖨️ عرض النموذج</button></div></div>
      <div class="rep-tile" data-rcat="logs"><div class="rep-tile-top"><div class="rep-tile-ico">📧</div><div><div class="rep-tile-title">سجل الإيميلات الإداري</div><div class="rep-tile-desc">لوحة متابعة الرسائل المرسلة والفاشلة مع البحث والتصدير CSV.</div></div></div><div class="rep-tile-ft"><span class="pill pb">سجل حيّ</span><button class="btn btn-b btn-sm" onclick="showEmailLog()">📜 فتح السجل</button></div></div>
      <div class="rep-tile" data-rcat="logs"><div class="rep-tile-top"><div class="rep-tile-ico y">📊</div><div><div class="rep-tile-title">تقرير تغطية الإيميلات</div><div class="rep-tile-desc">فحص المتدربين الذين لديهم بريد مسجّل ومن ينقصهم بريد للإنذارات.</div></div></div><div class="rep-tile-ft"><span class="pill py">فحص فوري</span><button class="btn btn-b btn-sm" onclick="showEmailCoverage()">👁️ فحص التغطية</button></div></div>
      <div class="rep-tile" data-rcat="logs"><div class="rep-tile-top"><div class="rep-tile-ico r">📜</div><div><div class="rep-tile-title">سجل الإجراءات الحساسة</div><div class="rep-tile-desc">توثيق من قام بالإجراء ومتى على مستوى الإدارة والنظام.</div></div></div><div class="rep-tile-ft"><span class="pill pr">سجل التدقيق</span><button class="btn btn-b btn-sm" onclick="showAuditLog()">📜 فتح السجل</button></div></div>
    </div>
    <div class="stitle" style="margin-top:8px">👤 تقرير طالب فردي</div>
    <div class="ctl-row">
      <select id="rep-student" aria-label="اختر المتدرب للتقرير" title="المتدرب">
        <option value="">— اختر المتدرب —</option>
        ${uniqStudents(students).sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(s=>`<option value="${esc(s.id||s.sid.toString())}">${esc(s.name)} (${s.sid||s.id||''}) · شعبة ${esc(s.grp)}</option>`).join('')}
      </select>
      <button class="btn btn-b" onclick="(function(){const v=document.getElementById('rep-student').value;if(!v){showToast('اختر متدرب أولاً','w');return}printStudentReport(v)})()">🖨️ اطبع كشف الطالب</button>
      <button class="btn" style="background:#0a7d34;color:#fff" onclick="(function(){const v=document.getElementById('rep-student').value;if(!v){showToast('اختر متدرب أولاً','w');return}printStudentIntro(v)})()">📄 اطبع إفادة تعريف</button>
    </div>
    <div class="stitle" style="margin-top:24px">⚠️ إنذارات الغياب (10%+)</div>
    <div class="alert aw"><span class="aicon">📩</span>خطاب إنذار رسمي قابل للطباعة، مع خيار إرساله مباشرة لإيميل المتدرب — حسب التدرّج (${ACAD_CFG.absWarn1}% إنذار أول · ${ACAD_CFG.absWarn2}% ثانٍ · ${ACAD_CFG.absDeprive}% غياب مرتفع — بلا حرمان)</div>
    <div class="ctl-row">
      <select id="warn-student" aria-label="اختر المتدرب للإنذار" title="المتدرب">
        <option value="">— اختر متدرب لديه غياب مرتفع —</option>
        ${studentsHighAbs().map(({s,courses})=>`<option value="${esc(s.id||s.sid.toString())}">${esc(s.name)} · شعبة ${esc(s.grp||'—')} · ${courses.length} مقرر · أعلى ${Math.round(Math.max(...courses.map(c=>parseFloat(c.abs)||0)))}%</option>`).join('')||'<option value="" disabled>لا يوجد طلاب تجاوزوا 10%</option>'}
      </select>
      <button class="btn btn-b" onclick="printWarningLetter(document.getElementById('warn-student').value)">🖨️ اطبع الخطاب</button>
      <button class="btn" style="background:#0a7d34;color:#fff" onclick="sendWarningEmail(document.getElementById('warn-student').value)">📧 أرسل بالإيميل</button>
    </div>
    <div class="btn-eq">
      <button class="btn btn-b" onclick="printAllWarningLetters()">🖨️ طباعة كل خطابات الإنذار</button>
      <button class="btn btn-out" onclick="printAllWarnings()">📋 كشف كل الإنذارات (طباعة)</button>
      <button class="btn" style="background:#0a7d34;color:#fff" onclick="sendAllWarningEmails()">📨 إرسال جماعي لكل المتجاوزين</button>
    </div>`;
  },
    settings:()=>{
    const totSt=students.length;
    const totCr=[...new Set(allCourses.map(c=>c.course))].length;
    const totTr=[...new Set(allCourses.map(c=>c.trainer).filter(Boolean))].length;
    const reqCnt=Object.keys((REQ_FLOW&&REQ_FLOW.cats)||{}).filter(k=>REQ_FLOW.cats[k]&&REQ_FLOW.cats[k].on!==false).length;
    const curCat=window._setCat||'all';
    const showCat=cat=>(curCat==='all'||curCat===cat)?'':'display:none';
    return `<div class="banner"><div><div class="btitle">⚙️ مركز إعدادات النظام</div><div class="bsub">جميع قواعد المنصة، البريد، الدرجات، الطلبات، والهوية في مكان واحد ومربوطة تلقائياً بالخادم</div></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px" id="setCatTabs">
      <button type="button" class="rep-tab ${curCat==='all'?'on':''}" onclick="filterSettingsCat('all',this)">📋 الكل</button>
      <button type="button" class="rep-tab ${curCat==='auto'?'on':''}" onclick="filterSettingsCat('auto',this)">⚡ الأتمتة الذكية</button>
      <button type="button" class="rep-tab ${curCat==='acad'?'on':''}" onclick="filterSettingsCat('acad',this)">🎓 القواعد الأكاديمية والدرجات</button>
      <button type="button" class="rep-tab ${curCat==='mail'?'on':''}" onclick="filterSettingsCat('mail',this)">📧 البريد والتنبيهات</button>
      <button type="button" class="rep-tab ${curCat==='flow'?'on':''}" onclick="filterSettingsCat('flow',this)">🔀 الطلبات والتخصصات</button>
      <button type="button" class="rep-tab ${curCat==='sys'?'on':''}" onclick="filterSettingsCat('sys',this)">🏛️ الهوية والمظهر والحساب</button>
    </div>

    <div class="rep-card set-card" data-scat="auto" style="margin-bottom:14px;${showCat('auto')};border-color:rgba(16,185,129,.35)">
      <div class="rep-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <div class="rep-title">⚡ مركز الأتمتة الذكية</div>
        <span class="pill pg">🟢 الأتمتة الفورية نشطة</span>
      </div>
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">كل العمليات الروتينية تعمل تلقائياً في الخلفية بدون تدخل يدوي: اعتماد الطلبات وخصم الأعذار ومزامنة نسب الغياب والدرجات، مع خيار الصيانة الليلية الصامتة (بدون إيميلات).</div>
      <div id="autoHubPanel">${autoHubPanelHTML()}</div>
    </div>

    <div class="rep-card set-card" data-scat="acad" style="margin-bottom:14px;${showCat('acad')}">
      <div class="rep-header"><div class="rep-title">🎓 القواعد الأكاديمية والحضور والدرجات</div></div>
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">أي تعديل تحفظه هنا ينعكس فوراً على حسابات الغياب، حالات الرسوب والنجاح، وتنبيهات المتابعة في الخادم والواجهة لجميع الأدوار.</div>
      <div id="acadCfgPanel">${acadCfgPanelHTML()}</div>
    </div>

    <div class="rep-card set-card" data-scat="acad" style="margin-bottom:14px;${showCat('acad')}">
      <div class="rep-header"><div class="rep-title">🔒 موعد إظهار الدرجات</div></div>
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">في وقت الاختبارات النهائية تُحجب الدرجات عن المتدربين حتى الموعد الذي تحدّده — ويبقون يرون موادهم وغيابهم وجدولهم. الحجب يتم في الخادم: القيم لا تُرسَل أصلاً، والمدربون والإدارة يرونها دائماً.</div>
      <div id="grelPanel">${grelPanelHTML()}</div>
    </div>

    <div class="rep-card set-card" data-scat="mail" style="margin-bottom:14px;${showCat('mail')}">
      <div class="rep-header"><div class="rep-title">📧 مركز البريد والتنبيهات الصباحية</div></div>
      ${mailSwitchHTML()}
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">تحكّم كامل بأنواع الرسائل، إيقاف إيميلات 6 صباحاً، استبعاد مدير الأكاديمية من النسخ CC، فحص التغطية، ومراقبة سجل الإرسال. الدخول بخطوتين: <b style="color:var(--acc-g)">معطّل (دخول مباشر)</b></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-g" onclick="openMailSettings()">📧 فتح لوحة إعدادات البريد</button>
        <button class="btn btn-out" onclick="showEmailLog()">📜 سجل الإيميلات</button>
        <button class="btn btn-out" onclick="showEmailCoverage()">📊 تغطية الإيميلات</button>
        <button class="btn btn-out" onclick="goAdmin('alerts')">🔔 صفحة الإشعارات ↗</button>
      </div>
    </div>

    <div class="rep-card set-card" data-scat="flow" style="margin-bottom:14px;${showCat('flow')}">
      <div class="rep-header"><div class="rep-title">📋 أنواع الطلبات ومسارات الاعتماد</div></div>
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">تعديل أسماء الطلبات وأيقوناتها وترتيب جهات الاعتماد وصلاحيات القبول والرفض أو إيقاف أي نوع. الأنواع المفعّلة الآن: <b>${reqCnt}</b></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-b" onclick="openReqFlow()">⚙️ إدارة أنواع الطلبات والمسارات</button>
        <button class="btn btn-out" onclick="goAdmin('requests')">📋 فتح صفحة الطلبات ↗</button>
      </div>
    </div>

    <div class="rep-card set-card" data-scat="flow" style="margin-bottom:14px;${showCat('flow')}">
      <div class="rep-header"><div class="rep-title">🎓 تخصصات المعهد</div></div>
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">القائمة المعتمدة التي يُختار منها تخصص كل مقرر ومتدرب ومدرب. تعديل اسم تخصص هنا يصحّحه في النظام كله.</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button class="btn btn-b" onclick="openSpecs()">🎓 إدارة التخصصات</button>
        <span style="font-size:12px;color:var(--muted)">المسجّلة الآن: <b>${(typeof specsDB!=='undefined'?specsDB.length:0)}</b>${(function(){const u=(typeof allSpecs==='function')?allSpecs(false).filter(x=>!x.reg).length:0;return u?` · <span style="color:var(--acc-y)">${u} غير مسجّل</span>`:'';})()}</span>
      </div>
    </div>

    <div class="rep-card set-card" data-scat="sys" style="margin-bottom:14px;${showCat('sys')}">
      <div class="rep-header"><div class="rep-title">🏛️ هوية المعهد والتقارير</div></div>
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">الاسم الرسمي بالعربية والإنجليزية والمدينة الظاهرة في المنصة والتقارير المطبوعة.</div>
      <div id="instCfgPanel">${instCfgPanelHTML()}</div>
    </div>

    <div class="rep-card set-card" data-scat="sys" style="margin-bottom:14px;${showCat('sys')}">
      <div class="rep-header"><div class="rep-title">🎉 ثيمات المناسبات والمظهر الشخصي</div></div>
      <div style="font-size:12.5px;color:var(--muted);margin:2px 0 12px;line-height:1.75">تتبدّل ألوان المنصة مع المناسبة تلقائياً بتقويم أم القرى وتسري على الجميع، بينما المظهر الشخصي يخصّ جهازك وحسابك.</div>
      <div style="margin-bottom:12px"><button class="btn btn-out btn-sm" onclick="openThemePick()">🎨 تغيير مظهر ألواني الشخصي</button></div>
      <div id="thmPanel">${themePanelHTML()}</div>
    </div>

    <div class="rep-card set-card" data-scat="sys" style="margin-bottom:14px;${showCat('sys')}">
      <div class="rep-header"><div class="rep-title">⚙️ الحساب والاتصال بالخادم والإحصائيات</div></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px">
        <div class="iitem"><div class="ilbl">الإداري</div><div class="ival">${esc(user.name)}</div></div>
        <div class="iitem"><div class="ilbl">الصلاحية</div><div class="ival">${esc(user.title)}</div></div>
        <div class="iitem"><div class="ilbl">المتدربون / المقررات / المدربون</div><div class="ival">${totSt} · ${totCr} · ${totTr}</div></div>
      </div>
      <div class="iitem" style="margin-bottom:12px"><div class="ilbl">معرف الشيت (Google Sheets)</div><div class="ival" style="font-size:12px;word-break:break-all">${SID}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-out" onclick="openChangePassword(false)">🔐 تغيير الرمز السري</button>
        <button class="btn btn-out" onclick="apiUrlPanel()">🔧 إعداد رابط الخادم</button>
        <button class="btn btn-out" onclick="goAdmin('maintenance')">🧰 الانتقال إلى صيانة النظام ↗</button>
      </div>
    </div>`;
  },
  maintenance:()=>{
    const activeTerms=[...new Set(allCourses.filter(c=>isActive(c.status)).map(c=>c.half).filter(t=>t&&t!=='غير محدد'))];
    const termOpts=activeTerms.map(t=>{
      const n=allCourses.filter(c=>isActive(c.status)&&String(c.half||'').trim()===t).length;
      return `<option value="${escAttr(t)}">${esc(fmtTerm(String(t).replace(/-/g,' ')))} — ${n} مادة</option>`;
    }).join('');
    const cadence=[['شهرياً','نسخة احتياطية كاملة للملف — من هذه الصفحة'],['نهاية كل نصف مجزأ','① المقررات › الخطة الدراسية › «إنهاء النصف» ثم ② «📦 أرشفة نصف منتهٍ»'],['نهاية كل دبلوم','الأشخاص › المتدربون › «تخريج دفعة»'],['سنوياً','نقل تبويبات الأرشيف لملف منفصل'],['مرّة واحدة','إلزام تغيير كلمة المرور (مفعّل ✓)']];
    return `
    <div class="banner"><div><div class="btitle">🧰 صيانة النظام</div><div class="bsub">فحص صحة النظام والعمليات الدورية — بضغطة واحدة</div></div></div>
    <div class="stitle">🔍 صحة النظام</div>
    <div id="sysHealth"><div style="color:var(--muted);font-size:13px;padding:10px">⏳ جاري الفحص...</div></div>
    ${apiCustomBanner()}
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 16px;margin:12px 0;border-radius:16px;border:1px solid rgba(15,157,88,.28);background:linear-gradient(135deg,rgba(15,157,88,.09),rgba(15,157,88,.02))">
      <div><div style="font-weight:800;font-size:14.5px">⚡ الأتمتة والصيانة الشاملة بضغطة واحدة</div><div style="font-size:12px;color:var(--muted);margin-top:2px">يخلّص الطلبات العالقة، يطبّق الأعذار المكتملة، يحذف المكررات، يزامن نسب الغياب، ويقلّم الفراغ تلقائياً.</div></div>
      <button class="btn btn-g" onclick="runFullAutomationUI()">⚡ تشغيل الأتمتة الشاملة الآن</button>
    </div>
    <div class="btn-grid" style="margin:10px 0 4px"><button class="btn btn-out" onclick="refreshSystemHealth()">🔄 إعادة الفحص</button><button class="btn btn-out" onclick="repairSheets()">🛠️ إصلاح التبويبات</button><button class="btn btn-out" onclick="repairKeys(true)">🔑 فحص المفاتيح</button><button class="btn btn-out" onclick="showAuditLog()" title="من فعل ماذا ومتى — الإجراءات الحساسة">📜 سجل الإجراءات</button><button class="btn btn-out" onclick="hashPasswords()" title="يحوّل الرموز المكتوبة نصّاً في الورقة إلى صيغةٍ مُجزَّأة — الدخول لا ينكسر">🔐 تأمين الرموز القديمة</button><button class="btn btn-out" onclick="aiPingTest()">🤖 فحص المساعد الذكي</button><button class="btn btn-out" onclick="trimGrid()">✂️ تقليم الفراغ (تسريع)</button><button class="btn btn-out" onclick="syncAbsence()">📉 مزامنة نسب الغياب</button><button class="btn btn-out" onclick="fixStuckRequestsUI()">⚡ تخليص الطلبات المعلّقة</button><button class="btn btn-out" onclick="reapplyExcuses()">🔁 تطبيق الأعذار المكتملة</button><button class="btn btn-out" onclick="dedupeRequests()">🧹 طلبات مكرّرة</button><button class="btn btn-out" onclick="goAdmin('accounts','_accTab','student')" title="بيتها: الأشخاص › المتدربون">🔗 ربط بيانات منفصلة ↗</button><button class="btn btn-out" onclick="perfProbe()">🩺 قياس سرعة الخادم</button><button class="btn btn-out" onclick="apiUrlPanel()" title="رابط نشر Apps Script الذي تخاطبه هذه الصفحة">🔧 إعداد الاتصال بالخادم</button><button class="btn btn-out" onclick="showEmailLog()">📜 سجل الإيميلات</button><button class="btn btn-out" onclick="showEmailCoverage()">📊 تغطية الإيميلات</button></div>
    <div class="alert ab" style="margin-top:8px;font-size:12.5px"><span class="aicon">💡</span>«إصلاح التبويبات» يوسّع أعمدة التبويبات الضيقة في Google Sheets · «فحص المفاتيح» يعرض السجلات التي مفتاحها لا يطابق الرقم الأكاديمي الحالي (يحدث بعد تحديث الأرقام) ويصلحها بضغطة.</div>

    <div class="stitle" style="margin-top:26px">🛠️ العمليات الدورية</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      <div class="ccard cc-b">
        <div class="cc-name">🗓️ نهاية كل نصف مجزأ</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">حوّل مواد النصف المجزأ إلى «سابق» وأرشف الغياب والتحاضير والطلبات، ليبدأ نصف نظيف.</div>
        <!-- 🏠 بيت العملية: المقررات › الخطة الدراسية. هنا تذكير لا نسخة ثانية -->
        ${activeTerms.length?`<button class="btn btn-out btn-sm" onclick="goAdmin('manage_courses','_mcTab','plan')">🏁 افتح الخطة لإنهاء نصف (${activeTerms.length}) ↗</button>`
          :'<div style="color:var(--muted);font-size:12px">لا توجد أنصاف مجزأة نشطة</div>'}
      </div>
      <div class="ccard cc-g">
        <div class="cc-name">🎓 نهاية كل دبلوم</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">خرّج الدفعة المنتهية: تعليمهم «خرّيج» ونقل بياناتهم للأرشيف وإصدار الكشوف.</div>
        <!-- 🏠 بيت العملية: الأشخاص › المتدربون -->
        <button class="btn btn-out btn-sm" onclick="goAdmin('accounts','_accTab','student')">🎓 افتح المتدربين للتخريج ↗</button>
      </div>
      <div class="ccard cc-y">
        <div class="cc-name">💾 شهرياً — نسخة احتياطية</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">نسخة كاملة تحميك من أي خطأ أو حذف. دقيقتان من Google Sheets.</div>
        <button class="btn btn-out btn-sm" onclick="showBackupSteps()">📋 عرض الخطوات</button>
      </div>
      <div class="ccard cc-b">
        <div class="cc-name">📦 نهاية كل نصف — أرشفة البيانات</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">بعد إنهاء النصف انقل تحاضيره وغيابه اليومي وطلباته المنتهية ودرجاته التفصيلية للأرشيف — تبقى للرجوع والطباعة ويخفّ الحيّ.</div>
        <!-- 🏠 بيت العملية: المقررات › الخطة الدراسية -->
        <div style="display:flex;gap:7px;flex-wrap:wrap">
          <button class="btn btn-out btn-sm" onclick="goAdmin('manage_courses','_mcTab','plan')">📦 افتح الخطة للأرشفة ↗</button>
          <button class="btn btn-out btn-sm" onclick="showArchiveSteps()">📋 نقل الأرشيف لملف منفصل (سنوياً)</button>
        </div>
      </div>
    </div>

    <div class="stitle" style="margin-top:26px">📧 الإيميلات</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      <div class="ccard cc-b">
        <div class="cc-name">📊 تغطية الإيميلات</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">كم متدرب ناقصه إيميل (الإنذارات لا تصله بدون إيميل).</div>
        <button class="btn btn-out btn-sm" onclick="showEmailCoverage()">👁️ افحص الآن</button>
      </div>
      <div class="ccard cc-b">
        <div class="cc-name">🗒️ سجل الإيميلات المرسلة</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">آخر ما أرسله النظام (لمن ومتى ونجح/فشل).</div>
        <button class="btn btn-out btn-sm" onclick="showEmailLog()">📜 عرض السجل</button>
      </div>
      <div class="ccard cc-y" style="grid-column:1/-1">
        <div class="cc-name">📉 حد تنبيه البنود</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">البند الذي تقل درجة المتدرب فيه عن هذه النسبة من درجته القصوى تُرسل له رسالة «حسّن درجتك». مثال: بند الواجب 20 درجة والحد 60% ← رسالة لمن أقل من 12. الحد الحالي: <b>${gradeAlertPct()}%</b></div>
        <div class="btn-grid" style="margin-bottom:0">
          <button class="btn btn-out" onclick="setGradeAlertPct()">⚙️ غيّر الحد</button>
          <!-- 🏠 بيت الإرسال: صفحة الإشعارات. هنا ضبط الحد وحده -->
          <button class="btn btn-out" onclick="goAdmin('alerts')">🔔 المعاينة والإرسال في «الإشعارات» ↗</button>
        </div>
      </div>
      <div class="ccard cc-g" style="grid-column:1/-1">
        <div class="cc-name">⚙️ إعدادات البريد — تحكّم كامل</div>
        <div style="font-size:12.5px;color:var(--muted);margin:6px 0 10px">من هنا تقرّر: أي رسالة تُرسل، مَن يوضع في النسخة CC والنسخة المخفية BCC، اسم المرسل والرد عليه، بادئة الموضوع والتذييل، أيام لا يُرسل فيها، وحدّ يومي. الحالة: <b id="reqEmState">…</b></div>
        <button class="btn btn-g" onclick="openMailSettings()">📧 افتح إعدادات البريد</button>
      </div>
    </div>
    <div class="alert ab" style="margin-top:12px"><span class="aicon">💡</span>الحد اليومي للإرسال: حساب Gmail عادي ~١٠٠ رسالة/يوم · حساب Workspace ~١٥٠٠. تابع «رصيد الإيميل اليوم» بالأعلى قبل الإرسال الجماعي.</div>

    <div class="stitle" style="margin-top:26px">📅 جدول الصيانة</div>
    <div class="ccard cc-b" style="padding:0;overflow:hidden">
      ${cadence.map((r,i)=>`<div style="display:grid;grid-template-columns:130px 1fr;${i?'border-top:1px solid var(--border)':''}"><div style="padding:11px 14px;font-weight:600;font-size:13px;background:rgba(150,150,150,.05)">${r[0]}</div><div style="padding:11px 14px;color:var(--muted);font-size:13px">${r[1]}</div></div>`).join('')}
    </div>`;
  }
};
// فحص تغطية الإيميلات + سجل الإيميلات
function showEmailCoverage(){
  const act=[...new Map(students.map(s=>[s.id,s])).values()];
  const miss=act.filter(s=>!s.email||!String(s.email).includes('@'));
  const have=act.length-miss.length;
  const pct=act.length?Math.round(have/act.length*100):0;
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='emCovModal';
  ov.innerHTML=`<div class="modal" style="max-width:520px;max-height:88vh;overflow-y:auto">
    <div class="modal-title"><span>📊 تغطية الإيميلات</span><button class="modal-close" onclick="document.getElementById('emCovModal').remove()">✕</button></div>
    <div style="display:flex;gap:12px;margin:6px 0 14px">
      <div class="mcard" style="flex:1;text-align:center;padding:14px"><div style="font-size:12px;color:var(--muted)">لديهم إيميل</div><div style="font-size:20px;font-weight:800;color:var(--acc-g)">${have}</div></div>
      <div class="mcard" style="flex:1;text-align:center;padding:14px"><div style="font-size:12px;color:var(--muted)">ناقص إيميل</div><div style="font-size:20px;font-weight:800;color:${miss.length?'var(--red)':'var(--green)'}">${miss.length}</div></div>
      <div class="mcard" style="flex:1;text-align:center;padding:14px"><div style="font-size:12px;color:var(--muted)">النسبة</div><div style="font-size:20px;font-weight:800">${pct}٪</div></div>
    </div>
    ${miss.length?`<div class="alert aw"><span class="aicon">⚠️</span>هؤلاء لن تصلهم الإنذارات — أضف إيميلاتهم من «الحسابات».</div>
    <div style="border:1px solid var(--border);border-radius:10px;overflow:hidden;margin-top:10px">${miss.map(s=>`<div style="display:flex;justify-content:space-between;padding:8px 12px;border-top:1px solid var(--border);font-size:13px"><span>${esc(s.name)}</span><span style="color:var(--muted)">${esc(s.id.toString())} · شعبة ${esc(s.grp||'—')}</span></div>`).join('').replace('border-top:1px solid var(--border)','')}</div>`
    :'<div class="alert as"><span class="aicon">✅</span>كل المتدربين لديهم إيميل — ممتاز.</div>'}
  </div>`;
  document.body.appendChild(ov);
}
function filterRepTiles(cat, btn){
  document.querySelectorAll('#repCatTabs .rep-tab').forEach(b=>b.classList.toggle('on',b===btn));
  document.querySelectorAll('#repTilesGrid .rep-tile').forEach(t=>{
    t.style.display=(cat==='all'||t.dataset.rcat===cat)?'flex':'none';
  });
}
window.filterRepTiles=filterRepTiles;
async function showEmailLog(forceFresh){
  document.getElementById('emLogModal')?.remove();
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='emLogModal';
  ov.innerHTML=`<div class="modal" style="max-width:940px;width:96vw;max-height:90vh;overflow-y:auto">
    <div class="modal-title"><span>📧 سجل الإيميلات الإداري</span><button class="modal-close" onclick="document.getElementById('emLogModal').remove()">✕</button></div>
    <div id="emLogBody" style="color:var(--muted);font-size:13px;padding:10px">⏳ جاري تحميل سجل الإيميلات...</div>
  </div>`;
  document.body.appendChild(ov);
  let rows=[]; try{ rows=await fetchSheet('سجل التنبيهات!A:F',{fresh:!!forceFresh}); }catch(e){}
  const body=document.getElementById('emLogBody'); if(!body)return;
  const all=rows.slice(1).filter(r=>r&&(r[0]||r[1]||r[2])).reverse().slice(0,300);
  if(!all.length){ body.innerHTML='<div class="alert ab"><span class="aicon">📭</span>لا توجد إيميلات مسجّلة في السجل بعد.</div>'; return; }
  const sentCount=all.filter(r=>String(r[3]||'').indexOf('فشل')<0).length;
  const failCount=all.length-sentCount;
  const uniqStu=new Set(all.map(r=>n0(r[0])).filter(Boolean)).size;
  const rate=all.length?Math.round(sentCount/all.length*100):0;
  window._emLogData=all;
  window._emLogStatus='all';
  body.innerHTML=`
    <div class="emlog-kpis">
      <div class="mcard" style="padding:12px;text-align:center"><div style="font-size:11.5px;color:var(--muted)">إجمالي السجل</div><div style="font-size:20px;font-weight:800;color:var(--acc-b)">${all.length}</div></div>
      <div class="mcard" style="padding:12px;text-align:center"><div style="font-size:11.5px;color:var(--muted)">تم الإرسال (${rate}%)</div><div style="font-size:20px;font-weight:800;color:var(--acc-g)">${sentCount}</div></div>
      <div class="mcard" style="padding:12px;text-align:center"><div style="font-size:11.5px;color:var(--muted)">فشل الإرسال</div><div style="font-size:20px;font-weight:800;color:${failCount?'var(--acc-r)':'var(--muted)'}">${failCount}</div></div>
      <div class="mcard" style="padding:12px;text-align:center"><div style="font-size:11.5px;color:var(--muted)">متدربون مستلمون</div><div style="font-size:20px;font-weight:800">${uniqStu}</div></div>
    </div>
    <div class="emlog-toolbar">
      <input id="emLogSearch" class="lp-in" placeholder="🔍 ابحث بالاسم، الرقم الأكاديمي، المادة، أو التفاصيل..." oninput="renderEmailLogTable()">
      <button type="button" class="rep-tab on" onclick="setEmLogFilter('all',this)">الكل (${all.length})</button>
      <button type="button" class="rep-tab" onclick="setEmLogFilter('ok',this)">✓ مرسل (${sentCount})</button>
      <button type="button" class="rep-tab" onclick="setEmLogFilter('fail',this)">✕ فشل (${failCount})</button>
      <button type="button" class="btn btn-out btn-sm" onclick="exportEmailLogCSV()">📥 تصدير CSV</button>
      <button type="button" class="btn btn-out btn-sm" onclick="showEmailLog(true)">🔄 تحديث</button>
    </div>
    <div class="emlog-table-wrap"><table class="emlog-table"><thead><tr><th>#</th><th>المتدرب / الرقم</th><th>المادة / الموضوع</th><th>التفاصيل والنوع</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody id="emLogTbody"></tbody></table></div>`;
  renderEmailLogTable();
}
function setEmLogFilter(st, btn){
  window._emLogStatus=st;
  document.querySelectorAll('#emLogModal .rep-tab').forEach(b=>b.classList.toggle('on',b===btn));
  renderEmailLogTable();
}
function renderEmailLogTable(){
  const tb=document.getElementById('emLogTbody'); if(!tb)return;
  const q=String((document.getElementById('emLogSearch')||{}).value||'').trim().toLowerCase();
  const st=window._emLogStatus||'all';
  const rows=(window._emLogData||[]).filter(r=>{
    const ok=String(r[3]||'').indexOf('فشل')<0;
    if(st==='ok'&&!ok)return false;
    if(st==='fail'&&ok)return false;
    if(q){
      const hay=[r[0],r[1],r[2],r[3],r[4],r[5]].map(x=>String(x||'')).join(' ').toLowerCase();
      if(!hay.includes(q))return false;
    }
    return true;
  });
  if(!rows.length){ tb.innerHTML='<tr><td colspan="6" style="text-align:center;padding:18px;color:var(--muted)">لا توجد نتائج مطابقة للبحث</td></tr>'; return; }
  tb.innerHTML=rows.map((r,idx)=>{
    const statusRaw=String(r[3]||'');
    const ok=statusRaw.indexOf('فشل')<0;
    const dt=r[4]?fmtDateAr(r[4]):'—';
    const note=[statusRaw.replace('مرسل · ','').replace('مرسل',''), n0(r[5])].filter(Boolean).join(' · ')||'بريد آلي';
    return `<tr>
      <td style="color:var(--muted)">${idx+1}</td>
      <td><div style="font-weight:700">${esc(n0(r[1])||'—')}</div><div style="font-size:11px;color:var(--muted)">${esc(n0(r[0])||'')}</div></td>
      <td style="font-weight:600">${esc(n0(r[2])||'—')}</td>
      <td style="font-size:11.5px;color:var(--muted)">${esc(note)}</td>
      <td style="font-size:11.5px;white-space:nowrap">${esc(dt)}</td>
      <td><span class="pill ${ok?'pg':'pr'}" style="font-size:10.5px">${ok?'مرسل':'فشل'}</span></td>
    </tr>`;
  }).join('');
}
function exportEmailLogCSV(){
  const rows=window._emLogData||[]; if(!rows.length)return;
  const escCsv=v=>'"'+String(v||'').replace(/"/g,'""')+'"';
  const lines=[['الرقم الأكاديمي','الاسم','المادة / الموضوع','الحالة','التاريخ','ملاحظات'].map(escCsv).join(',')];
  rows.forEach(r=>lines.push([r[0],r[1],r[2],r[3],r[4],r[5]].map(escCsv).join(',')));
  const blob=new Blob(['\uFEFF'+lines.join('\n')],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='email_log_'+todayISO()+'.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
window.setEmLogFilter=setEmLogFilter;window.renderEmailLogTable=renderEmailLogTable;window.exportEmailLogCSV=exportEmailLogCSV;
async function toggleReqEmails(){
  const cur=(window._reqEmails==='off')?'off':'on';
  const nv=cur==='on'?'off':'on';
  showToast('جاري التحديث...','i');
  try{
    const r=await jsonpCall({action:'setSetting',data:JSON.stringify({key:'REQ_EMAILS',value:nv})});
    if(r&&r.status==='ok'){window._reqEmails=nv;const rs=document.getElementById('reqEmState');if(rs)rs.textContent=nv==='off'?'معطّلة':'مفعّلة';showToast(nv==='off'?'أُوقفت إشعارات الطلبات بالبريد':'✅ فُعّلت إشعارات الطلبات بالبريد','s');}
    else showToast('تعذّر — تأكد من نشر الخادم (v18)','e');
  }catch(e){showToast('تعذّر الاتصال — حاول مرة أخرى','e');}
}
function filterSettingsCat(cat, btn){
  window._setCat=cat;
  document.querySelectorAll('#setCatTabs .rep-tab').forEach(b=>b.classList.toggle('on',b===btn));
  document.querySelectorAll('.set-card').forEach(el=>{
    el.style.display=(cat==='all'||el.dataset.scat===cat)?'':'none';
  });
}
window.filterSettingsCat=filterSettingsCat;
function acadCfgPanelHTML(){
  const c=ACAD_CFG;
  return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:12px">
    <div class="mform-group" style="margin:0"><label>📅 أسابيع النصف المجزأ</label><input type="number" id="acWeeks" class="lp-in" min="1" max="20" value="${c.weeksPerHalf}"></div>
    <div class="mform-group" style="margin:0"><label>✅ درجة النجاح (%)</label><input type="number" id="acPass" class="lp-in" min="40" max="95" value="${c.passPct}"></div>
    <div class="mform-group" style="margin:0"><label>📉 حد تنبيه البنود (%)</label><input type="number" id="acAlert" class="lp-in" min="10" max="100" value="${c.gradeAlertPct}"></div>
    <div class="mform-group" style="margin:0"><label>⚠️ إنذار الغياب الأول (%)</label><input type="number" id="acW1" class="lp-in" min="1" max="90" value="${c.absWarn1}"></div>
    <div class="mform-group" style="margin:0"><label>🟠 إنذار الغياب الثاني (%)</label><input type="number" id="acW2" class="lp-in" min="1" max="95" value="${c.absWarn2}"></div>
    <div class="mform-group" style="margin:0"><label>🔴 الغياب المرتفع (%)</label><input type="number" id="acDep" class="lp-in" min="5" max="100" value="${c.absDeprive}"></div>
    <div class="mform-group" style="margin:0"><label>🕒 حد ساعات الإعادة (0=بلا حد)</label><input type="number" id="acMakeup" class="lp-in" min="0" max="200" value="${c.makeupMaxHours}"></div>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button type="button" class="btn btn-g" onclick="saveAcadCfg()">💾 حفظ القواعد للجميع</button>
    <button type="button" class="btn btn-out" onclick="setAcadCfg({weeksPerHalf:8,passPct:60,gradeAlertPct:60,absWarn1:10,absWarn2:20,absDeprive:25,makeupMaxHours:0});const p=document.getElementById('acadCfgPanel');if(p)p.innerHTML=acadCfgPanelHTML();showToast('↺ استعيدت القيم الافتراضية — اضغط حفظ لتثبيتها','i')">↺ افتراضي</button>
  </div>`;
}
async function saveAcadCfg(){
  const g=id=>parseFloat((document.getElementById(id)||{}).value);
  const cfg={
    weeksPerHalf:g('acWeeks')||8,
    passPct:g('acPass')||60,
    gradeAlertPct:g('acAlert')||60,
    absWarn1:g('acW1')||10,
    absWarn2:g('acW2')||20,
    absDeprive:g('acDep')||25,
    makeupMaxHours:Math.max(0,g('acMakeup')||0)
  };
  if(cfg.absWarn1>=cfg.absWarn2||cfg.absWarn2>=cfg.absDeprive){showToast('تأكد من ترتيب نسب الغياب: الأول < الثاني < المرتفع','w');return;}
  showToast('جاري حفظ القواعد الأكاديمية...','i');
  const r=await callWrite('setSetting',{key:'ACAD_CFG',value:JSON.stringify(cfg)}).catch(()=>null);
  if(!r||(r.status!=='ok'&&r.ok!==true)){showToast('تعذّر الحفظ — تأكد من نشر نسخة Code.gs الجديدة','e');return;}
  setAcadCfg(cfg);
  try{recomputeAbsPct();}catch(e){}
  showToast('✅ حُفظت القواعد الأكاديمية ورُبطت بالنظام بالكامل','s');
}
function instCfgPanelHTML(){
  const c=INST_CFG;
  return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:12px">
    <div class="mform-group" style="margin:0"><label>اسم المعهد (عربي)</label><input type="text" id="icNameAr" class="lp-in" value="${escAttr(c.nameAr)}"></div>
    <div class="mform-group" style="margin:0"><label>اسم المعهد (إنجليزي)</label><input type="text" id="icNameEn" class="lp-in" dir="ltr" value="${escAttr(c.nameEn)}"></div>
    <div class="mform-group" style="margin:0"><label>المدينة / الفرع</label><input type="text" id="icCity" class="lp-in" value="${escAttr(c.city)}"></div>
  </div>
  <button type="button" class="btn btn-b" onclick="saveInstCfg()">💾 حفظ هوية المعهد</button>`;
}
async function saveInstCfg(){
  const cfg={
    nameAr:String((document.getElementById('icNameAr')||{}).value||'').trim()||'معهد المعرفة والإبداع العالي للتدريب',
    nameEn:String((document.getElementById('icNameEn')||{}).value||'').trim()||'High Knowledge and Creativity Institute for Training',
    city:String((document.getElementById('icCity')||{}).value||'').trim()||'بحرة'
  };
  showToast('جاري الحفظ...','i');
  const r=await callWrite('setSetting',{key:'INST_CFG',value:JSON.stringify(cfg)}).catch(()=>null);
  if(!r||(r.status!=='ok'&&r.ok!==true)){showToast('تعذّر الحفظ','e');return;}
  setInstCfg(cfg);
  showToast('✅ حُفظت هوية المعهد','s');
}
window.acadCfgPanelHTML=acadCfgPanelHTML;window.saveAcadCfg=saveAcadCfg;
window.instCfgPanelHTML=instCfgPanelHTML;window.saveInstCfg=saveInstCfg;
function autoHubPanelHTML(){
  const a=AUTO_CFG||{};
  const pipes=[
    {ico:'📋',title:'إكمال الطلبات تلقائياً',desc:'موافقة المدرب ← المدير ← إغلاق فوري كـ «مكتمل» بدون أي تخليص يدوي',on:true},
    {ico:'📉',title:'خصم غياب الأعذار تلقائياً',desc:'فور اكتمال عذر الغياب يُخصم اليوم وتُحدَّث النسبة في سجل المتدرب فوراً',on:true},
    {ico:'🧮',title:'حساب الدرجات والنجاح تلقائياً',desc:'رصد البنود يحسب المجموع والنسبة وحالة النجاح/الرسوب وفق القواعد الأكاديمية',on:true},
    {ico:'🔕',title:'التنبيهات الهادئة للإدارة',desc:'استبعاد المدير من النسخ المكررة وإيقاف إيميلات 6 صباحاً المزعجة',on:true},
    {ico:'🌙',title:'الأتمتة الليلية الصامتة (2:00 ص)',desc:'تخليص أي طلبات عالقة ومزامنة الغياب وتقليم الشيت ليلاً بدون إرسال أي إيميل',on:!!a.nightSweep}
  ];
  return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:14px">
    ${pipes.map(p=>`<div style="padding:11px 13px;border:1px solid var(--border);border-radius:12px;background:var(--card2,rgba(255,255,255,.03));display:flex;flex-direction:column;gap:5px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
        <span style="font-weight:800;font-size:13px">${p.ico} ${p.title}</span>
        <span class="pill ${p.on?'pg':'pb'}" style="font-size:10.5px">${p.on?'🟢 نشط':'⚪ متوقّف'}</span>
      </div>
      <div style="font-size:11.5px;color:var(--muted);line-height:1.6">${p.desc}</div>
    </div>`).join('')}
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    <button type="button" class="btn btn-g" onclick="runFullAutomationUI()">⚡ تشغيل الأتمتة والصيانة الشاملة الآن</button>
    <button type="button" class="btn ${a.nightSweep?'btn-r':'btn-b'}" onclick="toggleNightAutoTrigger(${!a.nightSweep})">${a.nightSweep?'⏹️ إيقاف الأتمتة الليلية (2:00 ص)':'🌙 تفعيل الأتمتة الليلية الصامتة (2:00 ص)'}</button>
    ${a.lastRun?`<span style="font-size:11.5px;color:var(--muted)">آخر تشغيل شامل: <b>${esc(a.lastRun)}</b></span>`:''}
  </div>`;
}
async function toggleNightAutoTrigger(enable){
  showToast(enable?'⏳ جاري تفعيل الأتمتة الليلية الصامتة...':'⏳ جاري إيقاف الأتمتة الليلية...','i');
  const r=await (hasNativeApi('nativePost')?callWrite('manageAutoTrigger',{mode:enable?'enable':'disable'}):jsonpTo(SCRIPT_URL,{token:SESSION.token,action:'manageAutoTrigger',data:JSON.stringify({mode:enable?'enable':'disable'})},25000)).catch(()=>null);
  if(!r||r.status!=='ok'||(r.result&&r.result.ok===false)){
    showToast('تعذّر تعديل المؤقت الليلي — تأكد من نشر Code.gs','e'); return;
  }
  AUTO_CFG.nightSweep=!!enable;
  const p=document.getElementById('autoHubPanel'); if(p)p.innerHTML=autoHubPanelHTML();
  showToast(enable?'🌙 تم تفعيل الأتمتة الليلية الصامتة (2:00 ص يومياً بدون إيميلات)':'✅ تم إيقاف الأتمتة الليلية','s');
}
async function runFullAutomationUI(){
  showToast('⚡ جاري تشغيل الأتمتة الشاملة (الطلبات + الأعذار + الغياب + تسريع الشيت)...','i');
  clearSheetMemCache();
  const r=await (hasNativeApi('nativePost')?callWrite('runFullAutomation',{},{postMs:45000,jsonpMs:45000}):jsonpTo(SCRIPT_URL,{token:SESSION.token,action:'runFullAutomation',data:'{}'},55000)).catch(()=>null);
  if(!r||r.status!=='ok'||!r.report){
    showToast('تعذّر تشغيل الأتمتة: '+((r&&(r.hint||r.msg))||'انتهت المهلة أو تعذّر الاتصال بالخادم'),'e'); return;
  }
  const rep=r.report;
  AUTO_CFG.lastRun=rep.runAt||'';
  const p=document.getElementById('autoHubPanel'); if(p)p.innerHTML=autoHubPanelHTML();
  await Promise.all([loadRequests(true).catch(()=>{}), loadAbsenceBase().catch(()=>{})]);
  try{ recomputeAbsPct(); }catch(_){}
  document.getElementById('autoRunModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='autoRunModal'; ov.style.zIndex='100001';
  ov.innerHTML=`<div class="modal" style="max-width:560px;width:100%">
    <div class="modal-title"><span>⚡ اكتملت الأتمتة الشاملة بنجاح</span><button class="modal-close" onclick="document.getElementById('autoRunModal').remove()">✕</button></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:10px 0 14px">
      <div class="mcard" style="text-align:center;padding:12px"><div style="font-size:11.5px;color:var(--muted)">طلبات مخلّصة</div><div style="font-size:20px;font-weight:800;color:var(--acc-g)">${rep.stuckFixed||0}</div></div>
      <div class="mcard" style="text-align:center;padding:12px"><div style="font-size:11.5px;color:var(--muted)">أعذار مخصومة</div><div style="font-size:20px;font-weight:800;color:var(--acc-b)">${rep.excusesApplied||0}</div></div>
      <div class="mcard" style="text-align:center;padding:12px"><div style="font-size:11.5px;color:var(--muted)">مكررات محذوفة</div><div style="font-size:20px;font-weight:800;color:var(--acc-y)">${rep.deduped||0}</div></div>
      <div class="mcard" style="text-align:center;padding:12px"><div style="font-size:11.5px;color:var(--muted)">نسب غياب متزامنة</div><div style="font-size:20px;font-weight:800;color:var(--acc-g)">${rep.absSynced||0}</div></div>
    </div>
    <div class="alert as"><span class="aicon">✅</span>النظام متزامن بالكامل الآن (${esc(rep.runAt||'')}).</div>
    <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn btn-b" onclick="document.getElementById('autoRunModal').remove()">تم</button></div>
  </div>`;
  document.body.appendChild(ov);
}
window.autoHubPanelHTML=autoHubPanelHTML;window.runFullAutomationUI=runFullAutomationUI;window.toggleNightAutoTrigger=toggleNightAutoTrigger;
window.setAcadCfg=setAcadCfg;window.setInstCfg=setInstCfg;

/* ===== 🔌 مفتاح إشعارات الإيميل: ضغطة واحدة توقف كل بريد المنصة أو تعيده =====
   الحالة من الخادم وحده (_mailOn). وما لم تُعرف لا نعرضها «مفعّلة» تخميناً. */
function mailSwitchInner_(){
  const on=window._mailOn, busy=!!window._mailBusy;
  if(typeof on==='undefined'&&!busy){ setTimeout(loadMailState_,0); }
  const st=busy?['pb','⏳ جاري الحفظ...']:on===true?['pg','🟢 مفعّلة']:on===false?['pb','🔕 متوقفة']
    :window._mailErr?['pb','تعذّرت قراءة الحالة']:['pb','⏳ جاري القراءة...'];
  const btn=busy||(typeof on==='undefined'&&!window._mailErr)?''
    :typeof on==='undefined'?'<button type="button" class="btn btn-out" onclick="window._mailErr=false;paintMailSwitch()">🔄 أعد المحاولة</button>'
    :`<button type="button" class="btn ${on?'btn-r':'btn-g'}" role="switch" aria-checked="${on}" onclick="setMailOn(${!on})">${on?'🔕 أوقف كل الإيميلات':'🔔 فعّل الإيميلات'}</button>`;
  return `<div style="flex:1 1 220px;min-width:0">
      <div style="font-weight:800;font-size:14px">إشعارات الإيميل <span class="pill ${st[0]}" style="font-size:11px;margin-inline-start:6px">${st[1]}</span></div>
      <div style="font-size:12px;color:var(--muted);line-height:1.7;margin-top:4px">${on===false
        ?'لا تُرسل المنصة أي إيميل لأي أحد. التنبيهات داخل المنصة تعمل كالمعتاد.'
        :'الإيقاف يشمل كل إيميلات المنصة: الإدارة والمدربين والمتدربين. ولإيقاف نوع واحد فقط افتح إعدادات البريد.'}</div>
    </div>${btn}`;
}
function mailSwitchHTML(){
  return `<div class="mail-sw" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:13px 14px;margin:4px 0 12px;border:1px solid var(--border);border-radius:14px">${mailSwitchInner_()}</div>`;
}
function paintMailSwitch(){ document.querySelectorAll('.mail-sw').forEach(e=>{ e.innerHTML=mailSwitchInner_(); }); }
async function readMailCfg_(){
  const d=await jsonpTo(SCRIPT_URL,{action:'getMailCfg',token:SESSION.token},20000).catch(()=>null);
  return d&&d.ok&&d.cfg&&d.cfg.types?d:null;
}
async function loadMailState_(){
  if(window._mailLoading||typeof window._mailOn!=='undefined')return;
  window._mailLoading=true;
  const d=await readMailCfg_();
  window._mailLoading=false;
  if(d)window._mailOn=!!d.cfg.on; else window._mailErr=true;
  paintMailSwitch();
}
async function setMailOn(on){
  if(window._mailBusy)return;
  window._mailBusy=true; paintMailSwitch();
  try{
    // نقرأ الإعدادات الحالية أولاً ونغيّر المفتاح وحده، فلا تضيع بقية الاختيارات
    const d=await readMailCfg_();
    if(!d){ showToast('لم تتغيّر الإشعارات: تعذّرت قراءة إعدادات البريد من الخادم','e'); return; }
    if(!on&&d.cfg.types.otp&&!confirm('رمز الدخول بالإيميل مفعّل في إعدادات البريد. إيقاف الإيميلات قد يمنع من يحتاج الرمز من الدخول. متابعة؟'))return;
    const r=await callWrite('saveMailCfg',{cfg:Object.assign({},d.cfg,{on:!!on})});
    if(!r||r.status!=='ok'){ showToast('لم يُحفظ التغيير: '+((r&&(r.hint||r.msg))||'حاول مرة أخرى'),'e'); return; }
    const now=r.cfg?r.cfg:(await readMailCfg_()||{}).cfg;       // ما حفظه الخادم فعلاً، لا ما طلبناه
    if(!now||!!now.on!==!!on){ if(now)window._mailOn=!!now.on; showToast('لم يؤكّد الخادم التغيير — حدّث الصفحة وتحقّق من الحالة','e'); return; }
    window._mailOn=!!on; window._reqEmails=(on&&now.types&&now.types.reqNew)?'on':'off';
    showToast(on?'✅ فُعّلت إشعارات الإيميل':'🔕 توقفت كل إيميلات المنصة','s');
  }finally{ window._mailBusy=false; paintMailSwitch(); }
}
/* الإرسال اليدوي والبريد متوقف: نقولها بوضوح بدل «انشر نسخة جديدة» */
function mailBlocked_(quiet){
  if(window._mailOn!==false)return false;
  if(!quiet)showToast('🔕 إشعارات الإيميل متوقفة — فعّلها من الإعدادات ‹ البريد والتنبيهات ثم أرسل','w');
  return true;
}
window.setMailOn=setMailOn;window.paintMailSwitch=paintMailSwitch;window.mailSwitchHTML=mailSwitchHTML;window.mailBlocked_=mailBlocked_;

/* ===== 📧 لوحة إعدادات البريد — كل شيء من هنا بلا تعديل كود ===== */
let MAILCFG=null;
const MAIL_DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const MAIL_DESC={
  otp:'(معطّل حالياً) الرمز الذي يصل المستخدم عند تسجيل الدخول بخطوتين',
  warn:'خطاب الإنذار الرسمي الذي ترسله يدوياً من صفحة التقارير',
  absence:'الإشعار التلقائي عند بلوغ حدود الغياب المعتمدة',
  grade:'الإشعار التلقائي عند نزول الدرجة النهائية عن الحد',
  perf:'رسالة «حسّن درجتك» للبنود الأقل من حد التنبيه',
  reqNew:'بريد يصل مقدّم الطلب فور إرساله',
  reqDone:'بريد يصل مقدّم الطلب عند تحديث حالته أو إكماله'
};
async function openMailSettings(){
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='mailCfgModal';
  ov.innerHTML=`<div class="modal" style="max-width:720px;max-height:90vh;overflow-y:auto">
    <div class="modal-title"><span>📧 إعدادات البريد</span>
      <button class="modal-close" onclick="document.getElementById('mailCfgModal').remove()">✕</button></div>
    <div id="mailCfgBody" style="padding:4px 2px;color:var(--muted)">⏳ جاري تحميل الإعدادات...</div></div>`;
  document.body.appendChild(ov);
  let d=null;
  try{ d=await jsonpTo(SCRIPT_URL,{action:'getMailCfg',token:SESSION.token},20000); }catch(e){}
  const body=document.getElementById('mailCfgBody'); if(!body)return;
  if(!d||!d.ok){
    body.innerHTML=`<div class="alert ad"><span class="aicon">⚠️</span>تعذّر قراءة الإعدادات. انشر نسخة جديدة من Apps Script (Deploy ‹ Manage deployments ‹ ✏️ ‹ New version) ثم أعد المحاولة.</div>`;
    return;
  }
  MAILCFG=d.cfg; MAILCFG._labels=d.labels; MAILCFG._admins=d.admins||[];
  body.innerHTML=mailCfgHTML(d);
}
function mailCfgHTML(d){
  const c=d.cfg, L=d.labels, noCopy=d.noCopy||{};
  const row=(k)=>`<tr>
    <td style="padding:9px 10px;border-bottom:1px solid var(--border)">
      <label style="display:flex;align-items:center;gap:9px;cursor:pointer;margin:0">
        <input type="checkbox" class="mc-type" data-k="${k}" ${c.types[k]?'checked':''}>
        <span><b style="font-size:13.5px">${esc(L[k]||k)}</b><br>
        <span style="font-size:11.5px;color:var(--muted)">${esc(MAIL_DESC[k]||'')}</span></span>
      </label></td>
    <td style="padding:9px 10px;border-bottom:1px solid var(--border);text-align:center;width:96px">
      ${noCopy[k]
        ? '<span class="pill" style="font-size:10px;background:rgba(150,150,150,.15);color:var(--muted)">ممنوع</span>'
        : `<input type="checkbox" class="mc-cc" data-k="${k}" ${c.ccOn[k]?'checked':''}>`}
    </td></tr>`;
  const days=MAIL_DAYS.map((n,i)=>`<label class="mc-day"><input type="checkbox" class="mc-quiet" value="${i}" ${(c.quiet||[]).indexOf(i)>-1?'checked':''}><span>${n}</span></label>`).join('');
  return `
  <style>
    .mc-sec{border:1px solid var(--border);border-radius:14px;padding:14px;margin-bottom:14px;background:var(--card2-soft)}
    .mc-h{font-size:13.5px;font-weight:800;margin-bottom:4px}
    .mc-hint{font-size:11.5px;color:var(--muted);margin-bottom:10px;line-height:1.7}
    .mc-f{margin-bottom:10px}
    .mc-f label{display:block;font-size:12px;font-weight:600;color:var(--muted);margin-bottom:5px}
    .mc-f input,.mc-f textarea{width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px;
      background:var(--card2);color:var(--text);font-family:'Tajawal',sans-serif;font-size:13.5px;box-sizing:border-box}
    .mc-f textarea{min-height:62px;resize:vertical}
    .mc-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    @media(max-width:560px){.mc-grid2{grid-template-columns:1fr}}
    .mc-day{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border:1px solid var(--border);
      border-radius:20px;margin:0 0 6px 6px;font-size:12.5px;cursor:pointer}
    .mc-day input{width:16px;height:16px;margin:0}
    .mc-tbl{width:100%;border-collapse:collapse}
    .mc-tbl th{font-size:11.5px;color:var(--muted);font-weight:700;padding:6px 10px;text-align:right;border-bottom:1px solid var(--border)}
    .mc-tbl input[type=checkbox]{width:20px;height:20px;margin:0;accent-color:#1a7abf}
  </style>

  <div class="mc-sec" style="border-color:rgba(245,158,11,.4);background:rgba(245,158,11,.06)">
    <div class="mc-h">☀️ إيميلات الساعة 6 صباحاً وإزعاج الإدارة</div>
    <div class="mc-hint">تحكّم في الإرسال التلقائي الصباحي ومنع وصول نسخ CC/BCC لمدير الأكاديمية.</div>
    <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:13.5px;font-weight:700;margin-bottom:9px">
      <input type="checkbox" id="mcAutoDaily" ${c.autoDaily?'checked':''} style="width:20px;height:20px;accent-color:#1a7abf">
      <span>تفعيل التنبيهات اليومية التلقائية (6 صباحاً)</span>
    </label>
    <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:13.5px;font-weight:700;margin-bottom:10px">
      <input type="checkbox" id="mcExcludeDir" ${c.ccExcludeDirector!==false?'checked':''} style="width:20px;height:20px;accent-color:#1a7abf">
      <span>استبعاد مدير الأكاديمية من جميع النسخ (CC)</span>
    </label>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button type="button" class="btn btn-g btn-sm" onclick="applyQuietMailPreset()">⚡ تطبيق الوضع الهادئ (إيقاف 6 ص + منع نسخ المدير)</button>
      <button type="button" class="btn btn-r btn-sm" onclick="removeDailyTriggerUI()">🛑 حذف مؤقت 6 صباحاً من الخادم${typeof d.dailyTriggers==='number'&&d.dailyTriggers>=0?` (${d.dailyTriggers})`:''}</button>
    </div>
  </div>

  <div class="mc-sec">
    <div class="mc-h">🔌 المفتاح العام</div>
    <div class="mc-hint">إذا أُطفئ، لا يخرج أي بريد من النظام إطلاقاً — ولا حتى رمز الدخول.</div>
    <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:14px;font-weight:700">
      <input type="checkbox" id="mcOn" ${c.on?'checked':''} style="width:22px;height:22px;accent-color:#1a7abf">
      <span>البريد مُفعّل</span></label>
    <div class="mc-hint" style="margin:8px 0 0">رصيدك اليوم: <b>${d.quota<0?'—':d.quota}</b> رسالة${c.cap?` · حدّك المحدّد: ${c.cap} (بقي ${d.capLeft})`:''}</div>
  </div>

  <div class="mc-sec">
    <div class="mc-h">✉️ أنواع الرسائل</div>
    <div class="mc-hint">العمود الأول: هل تُرسل أصلاً. العمود الثاني: هل تُرسل نسخة CC لمن حدّدته تحت. رمز الدخول لا يقبل نسخة أبداً — فيه سرّ المستخدم.</div>
    <table class="mc-tbl"><thead><tr><th>الرسالة</th><th style="text-align:center">نسخة CC</th></tr></thead>
    <tbody>${Object.keys(L).map(row).join('')}</tbody></table>
  </div>

  <div class="mc-sec">
    <div class="mc-h">👥 مَن يستلم النسخة</div>
    <div class="mc-hint">يُطبَّق على الرسائل التي فعّلت لها «نسخة CC» بالأعلى. المستلم الأصلي لا يتكرّر في النسخة.</div>
    <label style="display:flex;align-items:center;gap:9px;cursor:pointer;margin-bottom:8px;font-size:13.5px">
      <input type="checkbox" id="mcCcAdmins" ${c.ccAdmins?'checked':''} style="width:20px;height:20px;accent-color:#1a7abf">
      <span>كل الإداريين المسجّلين${(d.admins&&d.admins.length)?` <span style="color:var(--muted);font-size:11.5px">(${d.admins.length}: ${esc(d.admins.slice(0,3).join('، '))}${d.admins.length>3?'…':''})</span>`:' <span style="color:var(--muted);font-size:11.5px">(لا يوجد بريد مسجّل للإداريين)</span>'}</span></label>
    <label style="display:flex;align-items:center;gap:9px;cursor:pointer;margin-bottom:12px;font-size:13.5px">
      <input type="checkbox" id="mcCcTrainer" ${c.ccTrainer?'checked':''} style="width:20px;height:20px;accent-color:#1a7abf">
      <span>مدرّب المادة <span style="color:var(--muted);font-size:11.5px">(عند توفّر بريده)</span></span></label>
    <div class="mc-grid2">
      <div class="mc-f"><label>عناوين إضافية في النسخة CC</label>
        <input id="mcCc" value="${esc(c.cc||'')}" placeholder="a@x.com، b@x.com"></div>
      <div class="mc-f"><label>نسخة مخفية BCC <span style="font-weight:400">(على كل رسالة)</span></label>
        <input id="mcBcc" value="${esc(c.bcc||'')}" placeholder="أرشيفك مثلاً"></div>
    </div>
    <div class="mc-hint" style="margin:0">افصل العناوين بفاصلة. أي نصّ ليس بريداً صالحاً يُهمَل تلقائياً.</div>
  </div>

  <div class="mc-sec">
    <div class="mc-h">🪪 شكل الرسالة</div>
    <div class="mc-grid2">
      <div class="mc-f"><label>اسم المرسل</label><input id="mcSender" value="${esc(c.senderName||'')}"></div>
      <div class="mc-f"><label>الرد على (Reply-To)</label><input id="mcReply" value="${esc(c.replyTo||'')}" placeholder="ردود المستلمين تروح هنا"></div>
    </div>
    <div class="mc-f"><label>بادئة الموضوع <span style="font-weight:400">(اختياري — تسهّل الفلترة في Gmail)</span></label>
      <input id="mcPrefix" value="${esc(c.prefix||'')}" placeholder="[المعهد]"></div>
    <div class="mc-f"><label>التذييل أسفل كل رسالة</label>
      <textarea id="mcFooter" placeholder="اتركه فارغاً لإلغائه">${esc(c.footer||'')}</textarea></div>
  </div>

  <div class="mc-sec">
    <div class="mc-h">🛡️ ضوابط الإرسال</div>
    <div class="mc-hint">أيام لا يخرج فيها بريد إطلاقاً — مفيدة للإجازات.</div>
    <div>${days}</div>
    <div class="mc-f" style="max-width:230px;margin-top:10px"><label>حد أقصى للرسائل يومياً <span style="font-weight:400">(0 = بلا حد)</span></label>
      <input id="mcCap" type="number" min="0" max="1500" value="${c.cap||0}"></div>
    <label style="display:flex;align-items:center;gap:9px;cursor:pointer;font-size:13.5px">
      <input type="checkbox" id="mcLog" ${c.log!==false?'checked':''} style="width:20px;height:20px;accent-color:#1a7abf">
      <span>سجّل كل رسالة في تبويب «سجل الإيميلات»</span></label>
  </div>

  <div class="mc-sec">
    <div class="mc-h">🧪 رسالة تجريبية</div>
    <div class="mc-hint">تُرسل بالإعدادات المحفوظة حالياً — احفظ أولاً ثم جرّب.</div>
    <div class="ctl-row" style="margin-bottom:0">
      <input id="mcTestTo" placeholder="اكتب بريداً للتجربة" style="flex:1 1 200px">
      <button class="btn btn-out" onclick="sendMailTest()">📨 أرسل تجربة</button>
    </div>
  </div>

  <div class="btn-eq" style="margin-top:4px">
    <button class="btn btn-g" onclick="saveMailSettings()">💾 حفظ الإعدادات</button>
    <button class="btn btn-out" onclick="document.getElementById('mailCfgModal').remove()">إلغاء</button>
  </div>`;
}
function mailCfgRead(){
  const g=id=>document.getElementById(id);
  const types={}, ccOn={};
  document.querySelectorAll('.mc-type').forEach(x=>types[x.dataset.k]=x.checked);
  document.querySelectorAll('.mc-cc').forEach(x=>ccOn[x.dataset.k]=x.checked);
  return {
    on:g('mcOn').checked,
    autoDaily:g('mcAutoDaily')?g('mcAutoDaily').checked:false,
    ccExcludeDirector:g('mcExcludeDir')?g('mcExcludeDir').checked:true,
    types, ccOn,
    cc:g('mcCc').value, bcc:g('mcBcc').value,
    ccAdmins:g('mcCcAdmins').checked, ccTrainer:g('mcCcTrainer').checked,
    senderName:g('mcSender').value, replyTo:g('mcReply').value,
    prefix:g('mcPrefix').value, footer:g('mcFooter').value,
    quiet:[...document.querySelectorAll('.mc-quiet:checked')].map(x=>parseInt(x.value,10)),
    cap:parseInt(g('mcCap').value,10)||0, log:g('mcLog').checked
  };
}
function applyQuietMailPreset(){
  const g=id=>document.getElementById(id);
  if(g('mcAutoDaily'))g('mcAutoDaily').checked=false;
  if(g('mcExcludeDir'))g('mcExcludeDir').checked=true;
  if(g('mcCcAdmins'))g('mcCcAdmins').checked=false;
  if(g('mcBcc'))g('mcBcc').value='';
  document.querySelectorAll('.mc-cc').forEach(x=>x.checked=false);
  ['otp','absence','grade','perf'].forEach(k=>{
    const el=document.querySelector('.mc-type[data-k="'+k+'"]');
    if(el)el.checked=false;
  });
  showToast('✓ طُبّق الوضع الهادئ — اضغط «💾 حفظ الإعدادات» لتأكيده','i');
}
async function removeDailyTriggerUI(){
  if(!confirm('سيتم إيقاف وحذف مؤقت التنبيهات اليومية (6 صباحاً) من الخادم نهائياً. متابعة؟'))return;
  showToast('جاري إيقاف المؤقت الصباحي...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'manageDailyTrigger',mode:'off'}); }
    catch(_){ r=await jsonpCall({action:'manageDailyTrigger',data:JSON.stringify({mode:'off'})}); }
    if(r&&r.status==='ok'){
      const g=id=>document.getElementById(id);
      if(g('mcAutoDaily'))g('mcAutoDaily').checked=false;
      showToast(`✅ تم إيقاف إيميلات 6 صباحاً (حُذف ${r.removed||0} مؤقت من الخادم)`,'s');
    } else showToast('تعذّر إيقاف المؤقت — تأكد من نشر نسخة Code.gs الجديدة','e');
  }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); }
}
window.applyQuietMailPreset=applyQuietMailPreset;window.removeDailyTriggerUI=removeDailyTriggerUI;
async function saveMailSettings(){
  const cfg=mailCfgRead();
  showToast('جاري الحفظ...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'saveMailCfg',cfg}); }
    catch(_){ r=await jsonpCall({action:'saveMailCfg',data:JSON.stringify({cfg})}); }
    if(r&&r.status==='ok'){
      MAILCFG=r.cfg; window._mailOn=!!r.cfg.on; paintMailSwitch();
      window._reqEmails=(r.cfg.on&&r.cfg.types.reqNew)?'on':'off';
      const rs=document.getElementById('reqEmState');
      if(rs)rs.textContent=r.cfg.on?`مفعّلة · ${Object.keys(r.cfg.types).filter(k=>r.cfg.types[k]).length} نوع`:'موقوفة كلياً';
      showToast('✅ حُفظت إعدادات البريد','s');
      const m=document.getElementById('mailCfgModal'); if(m)m.remove();
    } else showToast('تعذّر الحفظ — انشر نسخة جديدة من Apps Script','e');
  }catch(e){ showToast('تعذّر الاتصال — حاول مرة أخرى','e'); }
}
async function sendMailTest(){
  const to=String((document.getElementById('mcTestTo')||{}).value||'').trim();
  if(!to.includes('@')){ showToast('اكتب بريداً صالحاً للتجربة','w'); return; }
  if(mailBlocked_())return;
  showToast('جاري الإرسال...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'sendTestMail',to}); }
    catch(_){ r=await jsonpCall({action:'sendTestMail',data:JSON.stringify({to})}); }
    if(r&&r.status==='ok'&&r.sent) showToast('✅ أُرسلت — راجع صندوق '+to+(r.cc?` (ونسخة إلى ${r.cc})`:''),'s');
    else showToast('لم تُرسل: '+((r&&r.msg)||'خطأ غير معروف'),'e');
  }catch(e){ showToast('تعذّر الاتصال — حاول مرة أخرى','e'); }
}
/* ===== 🔀 محرّر أنواع الطلبات وجهات القبول والرفض ===== */
let RQF=null, RQF_ADMINS=[];
function reqFlowDefaults(){return {dirOverride:true,cats:{
  'عذر':{label:'عذر غياب',icon:'📄',on:true,stages:[{who:'trn',slot:'trn',approve:true,reject:true},{who:'dir',slot:'dir',approve:true,reject:true}]},
  'إداري':{label:'طلب إداري',icon:'🏛️',on:true,stages:[{who:'dir',slot:'dir',approve:true,reject:true}]},
  'تعريف':{label:'ورقة تعريف',icon:'📇',on:true,stages:[{who:'dir',slot:'dir',approve:true,reject:true}]},
  'عام':{label:'طلب عام',icon:'✉️',on:true,stages:[{who:'tgt',slot:'tgt',approve:true,reject:true}]},
  'ساعات':{label:'إعادة ساعات',icon:'🕒',on:true,stages:[{who:'trn',slot:'trn',approve:true,reject:true},{who:'dir',slot:'dir',approve:true,reject:true}]},
}};}
function rqClone(x){return JSON.parse(JSON.stringify(x));}
async function openReqFlow(){
  if(!user||user.role!=='a'){showToast('هذا الإجراء للإدارة','w');return;}
  RQF=null;RQF_ADMINS=[];
  const overlay=document.createElement('div');overlay.className='modal-overlay';overlay.id='reqFlowModal';
  overlay.innerHTML=`<div class="modal-box rf-dialog"><div class="rf-top"><div><h3>أنواع الطلبات ومسارات الإجراء</h3><p>أضف الأنواع، ثم حدّد لكل نوع مَن يقبل ومَن يرفض وبالترتيب الذي يناسبك.</p></div><div class="rf-top-actions"><button class="btn btn-b btn-sm" onclick="rqAddCat()" id="rqAddCatBtn" disabled>＋ نوع جديد</button><button class="mc" onclick="document.getElementById('reqFlowModal').remove()" aria-label="إغلاق">✕</button></div></div>
    <div id="reqFlowBody" class="rf-scroll"><div class="rf-loading">جاري تحميل الإعدادات…</div></div>
    <div class="rf-footer"><button class="btn btn-out btn-sm" id="rqResetBtn" onclick="rqReset()" disabled>↺ استعادة الافتراضي</button><div><button class="btn btn-out" onclick="document.getElementById('reqFlowModal').remove()">إلغاء</button><button class="btn btn-b" id="rqSaveBtn" onclick="saveReqFlow()" disabled>حفظ الإعدادات</button></div></div>
    <style>
      #reqFlowModal .rf-dialog{width:min(940px,96vw);max-height:92vh;padding:0;overflow:hidden;background:var(--card,#0f1b2e);border:1px solid var(--border);border-radius:14px;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.28)}
      #reqFlowModal .rf-top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 20px;border-bottom:1px solid var(--border);background:var(--card,#0f1b2e)}
      #reqFlowModal .rf-top h3{margin:0;font-size:17px;font-weight:800;color:var(--text)}#reqFlowModal .rf-top p{margin:5px 0 0;font-size:12px;line-height:1.7;color:var(--muted)}
      #reqFlowModal .rf-top-actions{display:flex;align-items:center;gap:9px;flex-shrink:0}#reqFlowModal .rf-top-actions .btn{white-space:nowrap}
      #reqFlowModal .rf-scroll{padding:16px 20px 20px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}#reqFlowModal .rf-loading{padding:44px;text-align:center;color:var(--muted);font-size:13px}
      #reqFlowModal .rf-note{padding:11px 13px;margin-bottom:14px;border:1px solid var(--border);border-radius:8px;color:var(--muted);font-size:12px;line-height:1.8;background:var(--card2-soft)}
      #reqFlowModal .rf-card{border:1px solid var(--border);border-radius:10px;margin-bottom:12px;background:var(--card2-soft);overflow:hidden}#reqFlowModal .rf-card.is-off{opacity:.68}
      #reqFlowModal .rf-card-head{display:grid;grid-template-columns:30px 52px minmax(170px,1fr) auto auto;align-items:end;gap:10px;padding:13px 14px;border-bottom:1px solid var(--border);background:var(--card2)}
      #reqFlowModal .rf-order{align-self:center;color:var(--muted);font-size:11px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums}
      #reqFlowModal .rf-field label{display:block;margin:0 0 5px;color:var(--muted);font-size:10px;font-weight:700}#reqFlowModal .rf-field input,#reqFlowModal .rf-stage select{width:100%;min-height:38px;padding:7px 10px;border:1px solid var(--border);border-radius:7px;background:var(--card);color:var(--text);font-family:inherit;font-size:13px;outline:none}
      #reqFlowModal .rf-field input:focus,#reqFlowModal .rf-stage select:focus{border-color:var(--acc-b);box-shadow:0 0 0 2px rgba(106,184,247,.12)}#reqFlowModal .rf-icon{padding:7px 4px!important;text-align:center;font-size:18px!important}#reqFlowModal .rf-label{font-weight:800!important}
      #reqFlowModal .rf-switch{display:flex;align-items:center;gap:7px;min-height:38px;padding:0 4px;font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer}#reqFlowModal .rf-switch input{width:17px;height:17px;margin:0;accent-color:var(--acc-b)}
      #reqFlowModal .rf-mini-actions{display:flex;gap:4px;align-items:center}#reqFlowModal .rf-icon-btn{width:34px;height:34px;padding:0;border:1px solid var(--border);border-radius:7px;background:var(--card);color:var(--muted);cursor:pointer}#reqFlowModal .rf-icon-btn:hover:not(:disabled){color:var(--text);border-color:var(--acc-b)}#reqFlowModal .rf-icon-btn:disabled{opacity:.3;cursor:default}#reqFlowModal .rf-danger:hover{color:var(--acc-r)!important;border-color:var(--acc-r)!important}
      #reqFlowModal .rf-stages{padding:10px 14px 13px}#reqFlowModal .rf-stages-title{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px;font-size:12px;font-weight:800;color:var(--text)}#reqFlowModal .rf-stages-title span{font-size:10px;font-weight:400;color:var(--muted)}
      #reqFlowModal .rf-stage{display:grid;grid-template-columns:28px minmax(180px,1fr) auto auto auto;align-items:center;gap:9px;padding:9px 0;border-top:1px solid var(--border)}#reqFlowModal .rf-stage:first-child{border-top:0}
      #reqFlowModal .rf-num{width:25px;height:25px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(106,184,247,.12);color:var(--acc-b);font-size:11px;font-weight:800}
      #reqFlowModal .rf-check{display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:5px 9px;border:1px solid var(--border);border-radius:7px;font-size:11px;font-weight:700;white-space:nowrap;cursor:pointer;background:var(--card)}#reqFlowModal .rf-check input{width:15px;height:15px;margin:0;accent-color:var(--acc-b)}
      #reqFlowModal .rf-empty{padding:13px;border:1px dashed var(--border);border-radius:8px;text-align:center;color:var(--muted);font-size:11px;line-height:1.8}#reqFlowModal .rf-add-stage{margin-top:9px}
      #reqFlowModal .rf-director{display:flex;align-items:flex-start;gap:9px;padding:12px 14px;border:1px solid var(--border);border-radius:9px;font-size:12px;line-height:1.7;cursor:pointer}#reqFlowModal .rf-director input{width:17px;height:17px;margin:2px 0 0;accent-color:var(--acc-b)}#reqFlowModal .rf-director small{display:block;color:var(--muted);font-size:10px;margin-top:2px}
      #reqFlowModal .rf-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 20px;border-top:1px solid var(--border);background:var(--card,#0f1b2e)}#reqFlowModal .rf-footer>div{display:flex;gap:8px}
      @media(max-width:680px){#reqFlowModal .rf-dialog{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0}#reqFlowModal .rf-top{align-items:flex-start;padding:14px;gap:8px}#reqFlowModal .rf-top h3{font-size:15px}#reqFlowModal .rf-top p{font-size:11px}#reqFlowModal .rf-scroll{padding:12px}#reqFlowModal .rf-card-head{grid-template-columns:25px 46px minmax(100px,1fr) auto;padding:11px;gap:7px}#reqFlowModal .rf-card-head .rf-mini-actions{grid-column:2/-1;justify-content:flex-end}#reqFlowModal .rf-stage{grid-template-columns:25px minmax(0,1fr) minmax(0,1fr);gap:7px}#reqFlowModal .rf-stage .rf-who{grid-column:2/-1}#reqFlowModal .rf-stage .rf-check:first-of-type{grid-column:2}#reqFlowModal .rf-stage .rf-check:nth-of-type(2){grid-column:3}#reqFlowModal .rf-stage .rf-check{justify-content:center;padding-inline:7px}#reqFlowModal .rf-stage .rf-mini-actions{grid-column:2/-1;justify-content:flex-end}#reqFlowModal .rf-footer{padding:11px 12px;align-items:stretch}#reqFlowModal .rf-footer>div{flex:1}#reqFlowModal .rf-footer .btn{padding-inline:12px}#reqFlowModal .rf-footer>div .btn{flex:1}}
    </style>`;
  document.body.appendChild(overlay);
  try{const res=await jsonpCall({action:'getReqFlow'});if(!res||!res.ok||!res.flow||!res.flow.cats)throw new Error((res&&res.msg)||'flow-unavailable');RQF=cleanRequestFlow(rqClone(res.flow));RQF_ADMINS=res.admins||[];}
  catch(e){RQF=reqFlowDefaults();showToast('تعذّر تحميل المحفوظ؛ تظهر الإعدادات الافتراضية ويمكنك حفظها','w');}
  rqRedraw();document.getElementById('rqAddCatBtn').disabled=false;document.getElementById('rqSaveBtn').disabled=false;document.getElementById('rqResetBtn').disabled=false;
}
function rqWhoOptions(sel){
  const base=[['trn','مدرب المادة'],['sup','مشرف التخصص'],['dir','مدير الأكاديمية'],['tgt','المسؤول المحدد في الطلب']];
  const people=RQF_ADMINS.map(a=>['a:'+a.id,a.name+(a.title?' — '+a.title:'')]);
  return '<optgroup label="الأدوار">'+base.map(([v,l])=>`<option value="${v}" ${sel===v?'selected':''}>${l}</option>`).join('')+'</optgroup>'+(people.length?'<optgroup label="إداري محدد">'+people.map(([v,l])=>`<option value="${escAttr(v)}" ${sel===v?'selected':''}>${esc(l)}</option>`).join('')+'</optgroup>':'');
}
function reqFlowHTML(){
  if(!RQF||!RQF.cats)return '<div class="rf-loading">لا توجد إعدادات</div>';
  const keys=Object.keys(RQF.cats);
  const cards=keys.map((k,catIndex)=>{
    const c=RQF.cats[k],stages=Array.isArray(c.stages)?c.stages:[],custom=k.indexOf('custom_')===0;
    const rows=stages.map((st,i)=>`<div class="rf-stage"><span class="rf-num">${i+1}</span><div class="rf-who"><select aria-label="جهة الإجراء" onchange="rqSet('${jsq(k)}',${i},'who',this.value)">${rqWhoOptions(st.who)}</select></div>
      <label class="rf-check" title="السماح لهذه الجهة بقبول الطلب"><input type="checkbox" ${st.approve!==false?'checked':''} onchange="rqSet('${jsq(k)}',${i},'approve',this.checked)">يقبل</label>
      <label class="rf-check" title="السماح لهذه الجهة برفض الطلب"><input type="checkbox" ${st.reject!==false?'checked':''} onchange="rqSet('${jsq(k)}',${i},'reject',this.checked)">يرفض</label>
      <div class="rf-mini-actions"><button class="rf-icon-btn" title="تقديم المرحلة" ${i===0?'disabled':''} onclick="rqMove('${jsq(k)}',${i},-1)">↑</button><button class="rf-icon-btn" title="تأخير المرحلة" ${i===stages.length-1?'disabled':''} onclick="rqMove('${jsq(k)}',${i},1)">↓</button><button class="rf-icon-btn rf-danger" title="حذف المرحلة" onclick="rqDel('${jsq(k)}',${i})">✕</button></div></div>`).join('');
    return `<section class="rf-card ${c.on===false?'is-off':''}" data-cat="${escAttr(k)}"><div class="rf-card-head"><span class="rf-order">${String(catIndex+1).padStart(2,'0')}</span><div class="rf-field"><label>الأيقونة</label><input class="rf-icon" value="${escAttr(c.icon||'📄')}" maxlength="8" onchange="rqSetCat('${jsq(k)}','icon',this.value)"></div>
      <div class="rf-field"><label>اسم نوع الطلب</label><input class="rf-label" value="${escAttr(c.label||k)}" maxlength="40" onchange="rqSetCat('${jsq(k)}','label',this.value)"></div><label class="rf-switch"><input type="checkbox" ${c.on!==false?'checked':''} onchange="rqSetCat('${jsq(k)}','on',this.checked)">مفعّل</label>
      <div class="rf-mini-actions"><button class="rf-icon-btn" title="تقديم النوع" ${catIndex===0?'disabled':''} onclick="rqMoveCat('${jsq(k)}',-1)">↑</button><button class="rf-icon-btn" title="تأخير النوع" ${catIndex===keys.length-1?'disabled':''} onclick="rqMoveCat('${jsq(k)}',1)">↓</button>${custom?`<button class="rf-icon-btn rf-danger" title="حذف النوع" onclick="rqDelCat('${jsq(k)}')">🗑</button>`:''}</div></div>
      <div class="rf-stages"><div class="rf-stages-title">جهات القبول والرفض<span>تنتقل للجهة التالية بعد القبول</span></div>
      ${rows||'<div class="rf-empty">بلا جهات محددة — تتابع الإدارة هذا النوع تشغيلياً من نافذة «متابعة الطلب».</div>'}
      ${stages.length<5?'<button class="btn btn-out btn-sm rf-add-stage" onclick="rqAdd(\''+jsq(k)+'\')">＋ إضافة جهة</button>':''}</div></section>`;
  }).join('');
  return `<div class="rf-note">حدّد صلاحية <b>«يقبل»</b> أو <b>«يرفض»</b> لكل جهة. يظهر الطلب للجهة الحالية فقط، ويُكتمل بعد قبول آخر جهة. الأنواع الجديدة تظهر مباشرةً في نموذج تقديم الطلب بعد الحفظ.</div>${cards}<label class="rf-director"><input type="checkbox" ${RQF.dirOverride!==false?'checked':''} onchange="RQF.dirOverride=this.checked"><span><b>مدير الأكاديمية يستطيع القبول والرفض في أي مرحلة</b><small>عند إيقافه، تقتصر الإجراءات على الجهة المحددة للمرحلة الحالية. تبقى متابعة الإدارة التشغيلية متاحة.</small></span></label>`;
}
function rqRedraw(){const b=document.getElementById('reqFlowBody');if(!b)return;const y=b.scrollTop;b.innerHTML=reqFlowHTML();b.scrollTop=y;}
function rqSet(cat,i,k,v){const st=RQF&&RQF.cats[cat]&&RQF.cats[cat].stages[i];if(st)st[k]=v;}
function rqSetCat(cat,k,v){if(!RQF||!RQF.cats[cat])return;RQF.cats[cat][k]=v;if(k==='on')rqRedraw();}
function rqMove(cat,i,d){const a=RQF.cats[cat].stages,j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];rqRedraw();}
function rqDel(cat,i){RQF.cats[cat].stages.splice(i,1);rqRedraw();}
function rqAdd(cat){const a=RQF.cats[cat].stages;if(a.length>=5)return;a.push({who:'dir',approve:true,reject:true});rqRedraw();}
function rqMoveCat(cat,d){const keys=Object.keys(RQF.cats),i=keys.indexOf(cat),j=i+d;if(j<0||j>=keys.length)return;[keys[i],keys[j]]=[keys[j],keys[i]];const next={};keys.forEach(k=>next[k]=RQF.cats[k]);RQF.cats=next;rqRedraw();}
function rqAddCat(){if(!RQF)return;const k='custom_'+Date.now().toString(36);RQF.cats[k]={label:'طلب مخصص جديد',icon:'📝',on:true,stages:[{who:'dir',approve:true,reject:true}]};rqRedraw();const b=document.getElementById('reqFlowBody');if(b)b.scrollTop=b.scrollHeight;setTimeout(()=>{const inp=document.querySelector('#reqFlowBody [data-cat="'+k+'"] .rf-label');if(inp){inp.focus();inp.select();}},30);}
function rqDelCat(cat){if(cat.indexOf('custom_')!==0||!RQF.cats[cat])return;if(!confirm('حذف نوع «'+RQF.cats[cat].label+'»؟\nلن تُحذف الطلبات السابقة، لكن لن يظهر النوع في الطلبات الجديدة.'))return;delete RQF.cats[cat];rqRedraw();}
function rqReset(){if(!confirm('استعادة الأنواع والمسارات الافتراضية؟ لن يُحفظ التغيير حتى تضغط «حفظ الإعدادات».'))return;RQF=cleanRequestFlow(reqFlowDefaults());rqRedraw();}
async function saveReqFlow(){
  if(!RQF)return;const labels=Object.keys(RQF.cats).map(k=>String(RQF.cats[k].label||'').trim());
  if(labels.some(x=>!x)){showToast('اكتب اسماً لكل نوع طلب','w');return;}
  if(new Set(labels.map(x=>x.replace(/\s+/g,' '))).size!==labels.length){showToast('لا تستخدم الاسم نفسه لنوعين مختلفين','w');return;}
  const flow=rqClone(RQF);Object.keys(flow.cats).forEach(k=>{const c=flow.cats[k];c.label=String(c.label||k).trim();c.icon=String(c.icon||'📄').trim();c.on=c.on!==false;c.stages=(c.stages||[]).slice(0,5).map(st=>({who:st.who,approve:st.approve!==false,reject:st.reject!==false}));});
  const btn=document.getElementById('rqSaveBtn');if(btn){btn.disabled=true;btn.textContent='جاري الحفظ…';}
  const res=await callWrite('saveReqFlow',{flow}).catch(()=>null);
  if(res&&res.status==='ok'&&res.flow){REQ_FLOW=cleanRequestFlow(res.flow);REQ_FLOW._admins=RQF_ADMINS;REQ_FLOW_FROM_BOOT=true;showToast('✅ تم حفظ الأنواع ومسارات الإجراء','s');document.getElementById('reqFlowModal')?.remove();reloadRequestsPage();}
  else{showToast('تعذّر الحفظ: '+((res&&(res.hint||res.msg))||'تحقق من الاتصال'),'e');if(btn){btn.disabled=false;btn.textContent='حفظ الإعدادات';}}
}

async function trimGrid(){
  if(!confirm('تحذف الصفوف والأعمدة الفارغة الزائدة من كل التبويبات (مع إبقاء ٢٠٠ صف احتياطياً).\n\nتُسرّع فتح الملف في كل عملية. بياناتك لا تُمسّ. متابعة؟'))return;
  showToast('جاري التقليم — قد يأخذ دقيقة...','i');
  try{
    // الخادم يحذف على دفعات حتى لا يتجاوز مهلة Apps Script — نكمل حتى ينتهي
    let r=null, tabs=[], freed=0, pass=0;
    do{
      pass++;
      try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'trimGrid'}); }
      catch(_){ r=await jsonpCall({action:'trimGrid',data:JSON.stringify({})}); }
      if(!r||r.status!=='ok'||!r.report)break;
      freed+=r.report.cellsFreed||0;
      (r.report.tabs||[]).forEach(x=>{
        const ex=tabs.find(y=>y.tab===x.tab);
        if(ex){ex.rowsRemoved+=x.rowsRemoved||0;ex.colsRemoved+=x.colsRemoved||0;}
        else tabs.push(Object.assign({},x));
      });
      if(r.report.more)showToast(`جاري التقليم... (${freed.toLocaleString('en')} خلية حتى الآن)`,'i');
    }while(r&&r.report&&r.report.more&&pass<25);
    if(r&&r.status==='ok'&&r.report){
      const t=tabs; r.report.cellsFreed=freed;
      if(!t.length){ showToast('✅ ما فيه فراغ زائد — الملف مقلّم أصلاً','s'); return; }
      const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='trimModal';
      ov.innerHTML=`<div class="modal" style="max-width:520px;max-height:85vh;overflow-y:auto">
        <div class="modal-title"><span>✂️ نتيجة التقليم</span>
          <button class="modal-close" onclick="document.getElementById('trimModal').remove()">✕</button></div>
        <div class="alert as" style="margin-bottom:12px"><span class="aicon">⚡</span>
          حُرّرت <b>${(r.report.cellsFreed||0).toLocaleString('en')}</b> خلية فارغة من <b>${t.length}</b> تبويب — فتح الملف صار أسرع في كل عملية.</div>
        <div class="gtable"><table><thead><tr><th>التبويب</th><th>صفوف</th><th>أعمدة</th></tr></thead><tbody>
        ${t.map(x=>`<tr><td>${esc(x.tab)}</td><td>${x.rowsRemoved||0}</td><td>${x.colsRemoved||0}</td></tr>`).join('')}
        </tbody></table></div></div>`;
      document.body.appendChild(ov);
      showToast('✅ تم التقليم','s');
    } else showToast('تعذّر التقليم — انشر نسخة جديدة من Apps Script','e');
  }catch(e){ showToast('تعذّر الاتصال — حاول مرة أخرى','e'); }
}
async function syncAbsence(){
  if(!confirm('يعيد حساب نسبة الغياب لكل السجلات من «قاعدة الغياب» — وهي المصدر الوحيد الذي تحسب منه كل الشاشات.\n\nيصحّح أي نسبة قديمة مخزّنة في الشيت لا تطابق التحضير الفعلي. متابعة؟'))return;
  showToast('جاري المزامنة...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'syncAbsence'}); }
    catch(_){ r=await jsonpCall({action:'syncAbsence',data:JSON.stringify({})}); }
    if(r&&r.status==='ok'&&r.report){
      await loadAbsenceBase(); recomputeAbsPct();
      const rep=r.report, list=rep.rows||[];
      if(!rep.changed){ showToast('✅ كل النسب مطابقة أصلاً — ما فيه شيء لتصحيحه','s'); return; }
      const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='syncAbsModal';
      ov.innerHTML=`<div class="modal" style="max-width:640px;max-height:86vh;overflow-y:auto">
        <div class="modal-title"><span>📉 مزامنة نسب الغياب</span>
          <button class="modal-close" onclick="document.getElementById('syncAbsModal').remove()">✕</button></div>
        <div class="alert as" style="margin-bottom:12px"><span class="aicon">✅</span>
          صُحِّحت <b>${rep.changed}</b> نسبة من أصل <b>${rep.scanned}</b> سجلاً. الشيت والتطبيق صارا متطابقين.</div>
        <div class="gtable"><table><thead><tr><th>المتدرب</th><th>المادة</th><th>شعبة</th><th>كانت</th><th>صارت</th></tr></thead><tbody>
        ${list.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.course)}</td><td>${esc(String(x.grp))}</td>
          <td style="color:var(--muted)">${esc(String(x.from))}%</td><td style="font-weight:700">${x.to}%</td></tr>`).join('')}
        </tbody></table></div>
        ${rep.changed>list.length?`<div style="font-size:12px;color:var(--muted);margin-top:8px">... و${rep.changed-list.length} سجلاً آخر</div>`:''}
      </div>`;
      document.body.appendChild(ov);
      showToast('✅ تمت المزامنة','s');
    } else showToast('تعذّرت المزامنة — انشر نسخة جديدة من Apps Script','e');
  }catch(e){ showToast('تعذّر الاتصال — حاول مرة أخرى','e'); }
}
async function dedupeRequests(){
  showToast('جاري الفحص...','i');
  const call=async(dry)=>{
    try{ return await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'dedupeRequests',dryRun:dry?'1':''}); }
    catch(_){ return await jsonpCall({action:'dedupeRequests',data:JSON.stringify({dryRun:dry?'1':''})}); }
  };
  try{
    const prev=await call(true);
    if(!prev||prev.status!=='ok'||!prev.report){ showToast('تعذّر الفحص — انشر نسخة جديدة من Apps Script','e'); return; }
    const n=prev.report.removed||0;
    if(!n){ showToast('✅ ما فيه طلبات مكرّرة','s'); return; }
    const g=prev.report.groups||[];
    if(!confirm(`لقينا ${n} طلباً مكرّراً:\n\n`+g.slice(0,8).map(x=>`• ${x.name} — ${x.type} (${x.why})`).join('\n')
      +(g.length>8?`\n… و${n-8} غيرها`:'')+`\n\nنحذف النسخ الزائدة ونُبقي الأصل بتاريخه وقراراته. متابعة؟`))return;
    showToast('جاري الحذف...','i');
    const r=await call(false);
    if(r&&r.status==='ok'){
      showToast(`✅ حُذف ${r.report.removed} طلباً مكرّراً`,'s');
      try{ await loadRequests(); reloadRequestsPage(); }catch(e){}
    } else showToast('تعذّر الحذف — حاول مرة أخرى','e');
  }catch(e){ showToast('تعذّر الاتصال — حاول مرة أخرى','e'); }
}
async function perfProbe(){
  showToast('جاري القياس على الخادم...','i');
  const t0=performance.now();
  let d=null;
  try{ d=await jsonpTo(SCRIPT_URL,{action:'perfProbe',token:SESSION.token},60000); }catch(e){}
  const rtt=Math.round(performance.now()-t0);
  if(!d||!d.ok){ showToast('تعذّر القياس — انشر نسخة جديدة من Apps Script','e'); return; }
  const steps=d.steps||[], worst=steps.slice().sort((a,b)=>b.ms-a.ms)[0]||{};
  const bar=(ms)=>{const w=Math.min(100,Math.round(ms/Math.max(1,worst.ms)*100));
    const col=ms>2000?'var(--red)':ms>800?'var(--gold)':'var(--green)';
    return `<div style="height:6px;border-radius:3px;background:${col};width:${w}%;min-width:2px"></div>`;};
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='perfModal';
  ov.innerHTML=`<div class="modal" style="max-width:620px;max-height:88vh;overflow-y:auto">
    <div class="modal-title"><span>🩺 سرعة الخادم</span>
      <button class="modal-close" onclick="document.getElementById('perfModal').remove()">✕</button></div>
    <div class="alert ${d.totalMs>8000?'ad':d.totalMs>3000?'aw':'as'}" style="margin-bottom:12px">
      <span class="aicon">${d.totalMs>8000?'🐢':d.totalMs>3000?'⏳':'⚡'}</span>
      عمل الخادم <b>${d.totalMs}ms</b> · الرحلة كاملة من جهازك <b>${rtt}ms</b>
      ${rtt-d.totalMs>3000?` — الفرق <b>${rtt-d.totalMs}ms</b> شبكة وإقلاع بارد لا حساباً`:''}</div>
    <div class="gtable"><table><thead><tr><th>الخطوة</th><th style="width:90px">الزمن</th><th style="width:110px"></th></tr></thead><tbody>
      ${steps.map(x=>`<tr><td>${esc(x.step)}${x.err?` <span style="color:var(--acc-r);font-size:11px">${esc(x.err)}</span>`:''}</td>
        <td style="font-weight:700;color:${x.ms>2000?'var(--red)':x.ms>800?'var(--gold)':'var(--text)'}">${x.ms}ms</td>
        <td>${bar(x.ms)}</td></tr>`).join('')}
    </tbody></table></div>
    <div style="margin-top:14px;font-size:13px">
      <b>حجم الشبكة:</b> ${(d.totalCells||0).toLocaleString('en')} خلية · منها
      <b style="color:${d.emptyCells>300000?'var(--red)':'var(--text)'}">${(d.emptyCells||0).toLocaleString('en')}</b> فارغة
      ${d.emptyCells>100000?' — اضغط «✂️ تقليم الفراغ» فهي تُبطئ فتح الملف في كل عملية':''}
    </div>
    ${(d.bloated||[]).length?`<div class="gtable" style="margin-top:10px"><table><thead><tr><th>تبويب منتفخ</th><th>الشبكة</th><th>المستعمل</th><th>فراغ</th></tr></thead><tbody>
      ${d.bloated.map(x=>`<tr><td>${esc(x.tab)}</td><td>${esc(x.grid)}</td><td>${esc(x.used)}</td><td style="color:var(--acc-r);font-weight:700">${x.waste.toLocaleString('en')}</td></tr>`).join('')}
    </tbody></table></div>`:''}
  </div>`;
  document.body.appendChild(ov);
}
window.perfProbe=perfProbe;
window.dedupeRequests=dedupeRequests;
async function reapplyExcuses(){
  showToast('جاري فحص الأعذار المكتملة...','i');
  const call=async(dry)=>{
    try{ return await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'reapplyExcuses',dryRun:dry?'1':''}); }
    catch(_){ return await jsonpCall({action:'reapplyExcuses',data:JSON.stringify({dryRun:dry?'1':''})}); }
  };
  try{
    const prev=await call(true);
    if(!prev||prev.status!=='ok'||!prev.report){ showToast('تعذّر الفحص — انشر نسخة جديدة من Apps Script','e'); return; }
    const rows=prev.report.rows||[];
    if(!rows.length){ showToast('✅ كل الأعذار المكتملة مطبَّقة أصلاً','s'); return; }
    if(!confirm(`${rows.length} عذراً مكتملاً لم يُعالج فعلياً:\n\n`
      +rows.slice(0,8).map(x=>`• ${x.name} — ${x.course} (${x.days} يوم)`).join('\n')
      +(rows.length>8?`\n… و${rows.length-8} غيرها`:'')
      +`\n\nنطبّقها الآن ونعيد حساب النسب. متابعة؟`))return;
    showToast('جاري التطبيق...','i');
    const r=await call(false);
    if(r&&r.status==='ok'){
      await loadAbsenceBase(); recomputeAbsPct();
      const rep=r.report;
      const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='reapplyModal';
      ov.innerHTML=`<div class="modal" style="max-width:600px;max-height:86vh;overflow-y:auto">
        <div class="modal-title"><span>🔁 الأعذار المطبَّقة</span>
          <button class="modal-close" onclick="document.getElementById('reapplyModal').remove()">✕</button></div>
        <div class="alert as" style="margin-bottom:12px"><span class="aicon">✅</span>
          عولج <b>${rep.applied}</b> يوم غياب من <b>${(rep.rows||[]).length}</b> عذر مكتمل، وأُعيد حساب النسب.</div>
        <div class="gtable"><table><thead><tr><th>المتدرب</th><th>المادة</th><th>أيام</th></tr></thead><tbody>
        ${(rep.rows||[]).map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.course)}</td><td style="font-weight:700">${x.days}</td></tr>`).join('')}
        </tbody></table></div></div>`;
      document.body.appendChild(ov);
      showToast('✅ طُبّقت الأعذار','s');
    } else showToast('تعذّر التطبيق — حاول مرة أخرى','e');
  }catch(e){ showToast('تعذّر الاتصال — حاول مرة أخرى','e'); }
}
window.reapplyExcuses=reapplyExcuses;
window.syncAbsence=syncAbsence;
window.trimGrid=trimGrid;
window.openReqFlow=openReqFlow;window.saveReqFlow=saveReqFlow;window.reqFlowHTML=reqFlowHTML;
window.rqSet=rqSet;window.rqSetCat=rqSetCat;window.rqMove=rqMove;window.rqDel=rqDel;window.rqAdd=rqAdd;
window.rqMoveCat=rqMoveCat;window.rqAddCat=rqAddCat;window.rqDelCat=rqDelCat;window.rqReset=rqReset;
window.openMailSettings=openMailSettings;window.saveMailSettings=saveMailSettings;window.sendMailTest=sendMailTest;
window.showEmailCoverage=showEmailCoverage;window.showEmailLog=showEmailLog;window.toggleReqEmails=toggleReqEmails;

// ===== 🛠️ إصلاح شبكات التبويبات (يعالج «هذه الأعمدة خارج الحدود») =====
async function repairSheets(){
  showToast('جاري فحص وإصلاح التبويبات...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'repairSheets'}); }
    catch(_){ r=await jsonpCall({action:'repairSheets',data:JSON.stringify({})}); }
    if(!r||r.status!=='ok'){ showToast('تعذّر الإصلاح — تأكد من نشر نسخة جديدة من الخادم','e'); return; }
    const rep=r.report||[];
    const fixed=rep.filter(x=>x.fixed);
    const errs=rep.filter(x=>x.error);
    const rows=rep.map(x=>`<tr><td style="padding:7px 10px;border-bottom:1px solid var(--border)">${esc(x.sheet)}</td>
      <td style="padding:7px 10px;border-bottom:1px solid var(--border);text-align:center">${x.error?'—':x.before}</td>
      <td style="padding:7px 10px;border-bottom:1px solid var(--border);text-align:center">${x.error?'—':x.after}</td>
      <td style="padding:7px 10px;border-bottom:1px solid var(--border);text-align:center">${x.error?'⚠️':(x.fixed?'✅ وُسّع':'سليم')}</td></tr>`).join('');
    const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='repairModal'; ov.style.zIndex='99999';
    ov.innerHTML=`<div class="modal mlist" style="max-width:560px">
      <div class="modal-title"><span>🛠️ نتيجة إصلاح التبويبات</span>
        <button class="modal-close" onclick="document.getElementById('repairModal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="alert ${fixed.length?'as':'ab'}"><span class="aicon">${fixed.length?'✅':'👍'}</span>${fixed.length?('تم توسيع '+fixed.length+' تبويب — جرّب الحفظ الآن'):'كل التبويبات سليمة العرض'}</div>
        ${errs.length?`<div class="alert ad"><span class="aicon">⚠️</span>تعذّر فحص: ${errs.map(x=>esc(x.sheet)).join('، ')}</div>`:''}
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:6px">
          <tr><th style="padding:8px 10px;text-align:right;border-bottom:2px solid var(--border)">التبويب</th>
          <th style="padding:8px 10px;border-bottom:2px solid var(--border)">قبل</th>
          <th style="padding:8px 10px;border-bottom:2px solid var(--border)">بعد</th>
          <th style="padding:8px 10px;border-bottom:2px solid var(--border)">الحالة</th></tr>${rows}
        </table>
      </div>
      <div style="margin-top:14px"><button class="btn btn-out" style="width:100%" onclick="document.getElementById('repairModal').remove()">إغلاق</button></div>
    </div>`;
    document.body.appendChild(ov);
    showToast(fixed.length?('✅ تم توسيع '+fixed.length+' تبويب'):'✅ كل التبويبات سليمة','s');
  }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); }
}
window.repairSheets=repairSheets;
/* ═══════ 🔐 تحويل الرموز الصريحة القديمة إلى مُجزَّأة ═══════
   الحسابات التي أُنشئت قبل إصلاح التجزئة رمزُها مكتوبٌ نصّاً في الورقة،
   وافتراضُه رقم الجوال المكتوب في العمود المجاور. هذه تعدّها أولاً ثم
   تحوّلها بعد موافقتك. الدخول لا ينكسر — الخادم يقبل الشكلين. */
async function hashPasswords(){
  const call=async(dry)=>{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'hashPasswords',dryRun:dry?'1':''}); }
    catch(_){ r=await jsonpCall({action:'hashPasswords',data:JSON.stringify({dryRun:dry?'1':''})}); }
    return r;
  };
  showToast('جاري فحص الرموز...','i');
  let r=null;
  try{ r=await call(true); }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); return; }
  if(!r||r.status!=='ok'){ showToast('تعذّر الفحص — انشر نسخة جديدة من Code.gs','e'); return; }
  const n=parseInt(r.hashed,10)||0, tot=parseInt(r.accounts,10)||0;
  const per=(r.perTab||[]).map(x=>`<tr>
    <td style="padding:7px 10px;border-bottom:1px solid var(--border)">${esc(x.tab||'')}</td>
    <td style="padding:7px 10px;border-bottom:1px solid var(--border);text-align:center">${x.missing?'—':(x.rows||0)}</td>
    <td style="padding:7px 10px;border-bottom:1px solid var(--border);text-align:center;font-weight:700;color:${x.hashed?'var(--acc-y)':'var(--acc-g)'}">${x.missing?'تبويب مفقود':(x.hashed||0)}</td>
    <td style="padding:7px 10px;border-bottom:1px solid var(--border);text-align:center">${x.missing?'—':(x.empty||0)}</td></tr>`).join('');
  document.getElementById('pwHashModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='pwHashModal'; ov.style.zIndex='99999';
  ov.innerHTML=`<div class="modal mlist" style="max-width:600px">
    <div class="modal-title"><span>🔐 تحويل الرموز القديمة</span>
      <button class="modal-close" onclick="document.getElementById('pwHashModal').remove()">✕</button></div>
    <div class="modal-body">
      <div class="alert ${n?'aw':'as'}"><span class="aicon">${n?'⚠️':'✅'}</span>${n
        ? n+' من '+tot+' حساباً رمزُه مكتوبٌ نصّاً صريحاً في الورقة — يراه كل من يفتحها.'
        : 'كل الرموز مُجزَّأة أصلاً. ما فيه شيء يُحوَّل.'}</div>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:6px">
        <tr><th style="padding:8px 10px;text-align:right;border-bottom:2px solid var(--border)">التبويب</th>
        <th style="padding:8px 10px;border-bottom:2px solid var(--border)">حسابات</th>
        <th style="padding:8px 10px;border-bottom:2px solid var(--border)">صريحة</th>
        <th style="padding:8px 10px;border-bottom:2px solid var(--border)">بلا رمز</th></tr>${per}
      </table>
      ${n?`<div class="alert ab" style="margin-top:10px"><span class="aicon">ℹ️</span>
        الدخول لن ينكسر: كلٌّ يدخل برمزه نفسه، والفرق أن الرمز لن يبقى مقروءاً في الورقة.
        خُذ نسخةً احتياطية قبل التحويل — فهو لا يُتراجَع عنه.</div>`:''}
    </div>
    <div class="btn-row" style="margin-top:14px">
      ${n?`<button class="btn btn-b" id="pwHashGo">🔐 حوّل ${n} رمزاً الآن</button>`:''}
      <button class="btn btn-out" onclick="document.getElementById('pwHashModal').remove()">إغلاق</button></div>
  </div>`;
  document.body.appendChild(ov);
  const go=document.getElementById('pwHashGo');
  if(go)go.onclick=async()=>{
    if(!confirm('تحويل '+n+' رمزاً إلى صيغةٍ مُجزَّأة؟\n\nلا يمكن التراجع. الدخول يبقى كما هو لكل مستخدم.'))return;
    go.disabled=true; go.textContent='جاري التحويل...';
    let r2=null;
    try{ r2=await call(false); }catch(e){ showToast('تعذّر الاتصال — أعد المحاولة','e'); go.disabled=false; return; }
    if(!r2||r2.status!=='ok'){ showToast('تعذّر التحويل','e'); go.disabled=false; return; }
    document.getElementById('pwHashModal')?.remove();
    showToast('✅ حُوِّل '+(r2.hashed||0)+' رمزاً — ما عاد أحدها مقروءاً في الورقة','s');
  };
}
window.hashPasswords=hashPasswords;
/* ═══════ 📜 سجل الإجراءات الحساسة ═══════
   من حذف الحساب؟ من خرّج الدفعة؟ متى أُنهي النصف؟ ما كان لهذا أثرٌ في
   المنصة. الخادم صار يسجّل كل إجراءٍ حسّاس، وهذه تعرضه. */
const AUDIT_LBL_={deleteUser:'حذف حساب',addUser:'إضافة حساب',updateUser:'تعديل حساب',
 deleteCourse:'حذف مقرر',deleteCurrentCourse:'حذف تسجيل',enrollStudent:'تسجيل متدرب',
 unenrollStudent:'إلغاء تسجيل',graduateBatch:'تخريج دفعة',endTerm:'إنهاء نصف',
 archiveHalf:'أرشفة نصف',saveTermClosure:'إغلاق نصف',closeTermItems:'إغلاق بنود',
 updateTraineeNumbers:'تغيير أرقام تدريبية',repairKeys:'إصلاح مفاتيح',repairSheets:'إصلاح تبويبات',
 trimGrid:'تقليم الفراغ',hashPasswords:'تأمين الرموز',setCertUrl:'رابط شهادة',
 setUserPhoto:'صورة حساب',saveReqFlow:'تعديل مسار الطلبات',setSetting:'تغيير إعداد',
 saveMailCfg:'إعدادات البريد',renameSpec:'إعادة تسمية تخصص',saveSpecs:'تعديل التخصصات',
 excuseAbsence:'خصم غياب بعذر',reapplyExcuses:'إعادة تطبيق الأعذار',fixStuckRequests:'تخليص الطلبات المعلّقة',
 deleteDailyAbsence:'حذف غياب',deleteLessonPrep:'حذف تحضير',deleteNews:'حذف خبر',
 dedupeRequests:'حذف طلبات مكرّرة',changePassword:'تغيير رمز',addDelegation:'تكليف',
 updateDelegation:'تعديل تكليف',notifyPerformance:'إرسال تنبيهات أداء'};
async function showAuditLog(){
  showToast('جاري قراءة السجل...','i');
  let r=null;
  try{
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'auditTail',n:150}); }
    catch(_){ r=await jsonpCall({action:'auditTail',data:JSON.stringify({n:150})}); }
  }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); return; }
  if(!r||r.status!=='ok'){ showToast('تعذّرت القراءة — انشر نسخة جديدة من Code.gs','e'); return; }
  const rows=r.rows||[];
  const body=rows.length?`<div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;font-size:12.5px">
      <thead><tr style="background:rgba(106,184,247,.10)">
        <th style="padding:8px 9px;text-align:start">متى</th>
        <th style="padding:8px 9px;text-align:start">من</th>
        <th style="padding:8px 9px;text-align:start">الإجراء</th>
        <th style="padding:8px 9px;text-align:start">التفاصيل</th></tr></thead>
      <tbody>${rows.map(x=>`<tr>
        <td style="padding:7px 9px;border-bottom:1px solid var(--border);white-space:nowrap;color:var(--muted);font-size:11.5px">${esc(x.at)}</td>
        <td style="padding:7px 9px;border-bottom:1px solid var(--border);white-space:nowrap">
          <div style="font-weight:600">${esc(x.name||'—')}</div>
          <div style="font-size:11px;color:var(--muted)">${esc(x.uid)} · ${esc(x.role)}</div></td>
        <td style="padding:7px 9px;border-bottom:1px solid var(--border);white-space:nowrap">
          <span class="pill pb" style="font-size:11px">${esc(AUDIT_LBL_[x.action]||x.action)}</span></td>
        <td style="padding:7px 9px;border-bottom:1px solid var(--border);font-size:11.5px;color:var(--muted)">${esc(x.detail||'—')}</td>
      </tr>`).join('')}</tbody></table></div>`
    :`<div class="empty"><div class="empty-icon">📜</div>${r.missing
        ?'ما فيه سجلٌّ بعد — يُنشأ تلقائياً عند أول إجراءٍ حسّاس'
        :'السجل فارغ'}</div>`;
  document.getElementById('auditModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='auditModal'; ov.style.zIndex='99999';
  ov.innerHTML=`<div class="modal mlist" style="max-width:820px;width:100%">
    <div class="modal-title"><span>📜 سجل الإجراءات (${rows.length}${r.total&&r.total>rows.length?` من ${r.total}`:''})</span>
      <button class="modal-close" onclick="document.getElementById('auditModal').remove()">✕</button></div>
    <div class="alert ab" style="margin-bottom:10px"><span class="aicon">ℹ️</span>
      كل إجراءٍ حسّاس يُسجَّل: من فعله ومتى وعلى ماذا. السجل في تبويب «سجل الإجراءات» ولا يُحذف منه شيء من داخل المنصة.</div>
    <div class="modal-body" style="max-height:60vh;overflow-y:auto">${body}</div>
    <div class="btn-row" style="margin-top:12px">
      <button class="btn btn-out" onclick="showAuditLog()">🔄 تحديث</button>
      <button class="btn btn-out" onclick="document.getElementById('auditModal').remove()">إغلاق</button></div>
  </div>`;
  document.body.appendChild(ov);
}
window.showAuditLog=showAuditLog;



// ===== 🔑 فحص/إصلاح مفاتيح سجل المقررات =====
// المفتاح = رمز المقرر + '-' + الرقم الأكاديمي. عند تحديث أرقام المتدربين كان
// عمود الرقم يتغيّر ويبقى المفتاح على الرقم القديم، وقد يتكرر نفس المفتاح لطالبين.
async function repairKeys(dryRun){
  showToast(dryRun?'جاري فحص المفاتيح...':'جاري إصلاح المفاتيح...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'repairKeys',dryRun:!!dryRun}); }
    catch(_){ r=await jsonpCall({action:'repairKeys',data:JSON.stringify({dryRun:!!dryRun})}); }
    if(!r||r.status!=='ok'){ showToast('تعذّر الفحص — تأكد من نشر نسخة جديدة من الخادم','e'); return; }
    const ch=r.changes||[];
    if(!ch.length){ showToast('✅ كل المفاتيح سليمة ومطابقة للأرقام','s'); return; }
    const rows=ch.map(c=>`<tr>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border)">${esc(c.name||'')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);font-size:12px;color:var(--muted)">${esc(c.course||'')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);direction:ltr;text-align:right;font-size:12px;color:#e08b8b">${esc(c.from||'—')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);direction:ltr;text-align:right;font-size:12px;color:var(--acc-g)">${esc(c.to||'')}</td></tr>`).join('');
    const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='keysModal'; ov.style.zIndex='99999';
    ov.innerHTML=`<div class="modal mlist" style="max-width:760px">
      <div class="modal-title"><span>🔑 ${dryRun?'فحص المفاتيح':'نتيجة إصلاح المفاتيح'}</span>
        <button class="modal-close" onclick="document.getElementById('keysModal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="alert ${dryRun?'aw':'as'}"><span class="aicon">${dryRun?'⚠️':'✅'}</span>
          ${dryRun?`${ch.length} سجل مفتاحه غير مطابق (منها ${r.duplicatesResolved||0} مفتاح مكرر بين طالبين) — اضغط «صحّح الآن» لإصلاحها`
                  :`تم تصحيح ${r.fixed||0} مفتاح · فُكّ ${r.duplicatesResolved||0} تكرار · حُدّث ${r.detailsUpdated||0} صف درجات تفصيلية`}</div>
        <div class="gtable" style="margin-top:8px;overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <tr><th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المتدرب</th>
            <th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المقرر</th>
            <th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المفتاح الحالي</th>
            <th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المفتاح الصحيح</th></tr>${rows}
          </table>
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn btn-out" style="flex:1" onclick="document.getElementById('keysModal').remove()">إغلاق</button>
        ${dryRun?`<button class="btn btn-g" style="flex:1" onclick="document.getElementById('keysModal').remove();repairKeys(false)">✅ صحّح الآن</button>`:''}
      </div>
    </div>`;
    document.body.appendChild(ov);
    if(!dryRun){ showToast(`✅ تم تصحيح ${r.fixed||0} مفتاح`,'s'); loadAdmin().catch(()=>{}); }
  }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); }
}
window.repairKeys=repairKeys;

// ===== 📉 رسائل تحسين الأداء (حسب بنود الدرجات) =====
async function previewPerfNotices(){ return perfNotices(true); }
async function sendPerfNotices(){
  if(mailBlocked_())return;
  if(!confirm('سيتم إرسال رسالة «تحسين الأداء» لكل متدرب عنده بند أقل من '+gradeAlertPct()+'% من درجته.\nالرسالة تُرسل مرة واحدة لكل بند. متابعة؟'))return;
  return perfNotices(false);
}
async function perfNotices(dryRun){
  showToast(dryRun?'جاري فحص البنود...':'جاري الإرسال...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'notifyPerformance',dryRun:!!dryRun}); }
    catch(_){ r=await jsonpCall({action:'notifyPerformance',data:JSON.stringify({dryRun:!!dryRun})}); }
    if(!r||r.status!=='ok'){ showToast('تعذّر التنفيذ — تأكد من نشر نسخة جديدة من الخادم','e'); return; }
    const cs=r.cases||[];
    if(!cs.length){ showToast('✅ ما فيه متدرب عنده بند تحت الحد','s'); return; }
    const rows=cs.map(c=>`<tr>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border)">${esc(c.name||'')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);font-size:12px;color:var(--muted)">${esc(c.course||'')} · شعبة ${esc(c.grp||'—')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);font-size:12px">${(c.items||[]).map(i=>`<span style="display:inline-block;background:rgba(255,138,60,.14);color:var(--acc-y);border-radius:8px;padding:2px 8px;margin:1px 2px">${esc(i.cat)} ${i.val}/${i.max} (${Math.round(i.pct)}%)</span>`).join('')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);text-align:center;font-size:11px;white-space:nowrap">${
        c.sentNow?'<span style="color:var(--acc-g)">✅ أُرسلت</span>'
        :c.already?'<span style="color:var(--muted)">سبق إرسالها</span>'
        :(!c.email?'<span style="color:#e08b8b">بلا بريد</span>':'<span style="color:var(--acc-y)">بانتظار الإرسال</span>')}</td></tr>`).join('');
    const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='perfModal'; ov.style.zIndex='99999';
    ov.innerHTML=`<div class="modal mlist" style="max-width:820px">
      <div class="modal-title"><span>📉 ${dryRun?'معاينة رسائل التحسين':'نتيجة الإرسال'}</span>
        <button class="modal-close" onclick="document.getElementById('perfModal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="alert ${dryRun?'aw':'as'}"><span class="aicon">${dryRun?'👁️':'📧'}</span>
          ${dryRun?`${r.found} حالة بند تحت <b>${r.threshold}%</b>${r.alreadySent?` · ${r.alreadySent} سبق إرسالها`:''} — اضغط «أرسل الآن» لإرسالها`
                  :`أُرسلت <b>${r.sent}</b> رسالة${r.alreadySent?` · ${r.alreadySent} سبق إرسالها`:''}${r.noEmail?` · ${r.noEmail} بلا بريد مسجَّل`:''}`}</div>
        <div class="alert ab" style="font-size:12.5px"><span class="aicon">ℹ️</span>الرسالة تقول للمتدرب إن الترم لم ينتهِ وإن أمامه وقت لتحسين هذه البنود تحديداً — ولا تذكر «راسب» إطلاقاً.</div>
        <div class="gtable" style="margin-top:8px;overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <tr><th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المتدرب</th>
            <th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المقرر</th>
            <th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">البنود تحت الحد</th>
            <th style="padding:8px 9px;border-bottom:2px solid var(--border)">الحالة</th></tr>${rows}
          </table>
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn btn-out" style="flex:1" onclick="document.getElementById('perfModal').remove()">إغلاق</button>
        ${dryRun?`<button class="btn btn-g" style="flex:1" onclick="document.getElementById('perfModal').remove();sendPerfNotices()">📧 أرسل الآن</button>`:''}
      </div>
    </div>`;
    document.body.appendChild(ov);
    if(!dryRun)showToast('✅ أُرسلت '+(r.sent||0)+' رسالة','s');
  }catch(e){ showToast('تعذّر الاتصال بالخادم','e'); }
}
window.previewPerfNotices=previewPerfNotices;window.sendPerfNotices=sendPerfNotices;

// ===== 🧹 حذف تنبيهات «درجة منخفضة» التي أُرسلت قبل اكتمال رصد البنود =====
async function clearPrematureAlerts(dryRun){
  if(!dryRun&&!confirm('سيتم حذف سجلات تنبيه «أداء» للمواد التي لم يكتمل رصد بنودها.\nهذا يسمح بإرسال الإشعار الصحيح لاحقاً عند اكتمال الدرجات. متابعة؟'))return;
  showToast(dryRun?'جاري الفحص...':'جاري الحذف...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'clearPrematureAlerts',dryRun:!!dryRun}); }
    catch(_){ r=await jsonpCall({action:'clearPrematureAlerts',data:JSON.stringify({dryRun:!!dryRun})}); }
    if(!r||r.status!=='ok'){showToast('تعذّر التنفيذ — تأكد من نشر نسخة جديدة من الخادم','e');return;}
    const cs=r.cases||[];
    if(!cs.length){showToast('✅ ما فيه تنبيهات أداء مبكرة','s');return;}
    const rows=cs.map(c=>`<tr>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border)">${esc(c.name||'')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);font-size:12px;color:var(--muted)">${esc(c.course||'')}</td>
      <td style="padding:7px 9px;border-bottom:1px solid var(--border);font-size:11.5px;color:var(--muted);direction:ltr;text-align:right">${esc(String(c.date||'').slice(0,10))}</td></tr>`).join('');
    const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='clrModal'; ov.style.zIndex='99999';
    ov.innerHTML=`<div class="modal mlist" style="max-width:640px">
      <div class="modal-title"><span>🧹 ${dryRun?'تنبيهات أداء مبكرة':'تم الحذف'}</span>
        <button class="modal-close" onclick="document.getElementById('clrModal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="alert ${dryRun?'aw':'as'}"><span class="aicon">${dryRun?'⚠️':'✅'}</span>
          ${dryRun?`<b>${cs.length}</b> رسالة «درجة منخفضة» أُرسلت لمواد لم يكتمل رصد بنودها بعد`
                  :`حُذفت <b>${r.removed}</b> سجلة — صار بإمكان النظام إرسال الإشعار الصحيح عند اكتمال الدرجات`}</div>
        <div class="gtable" style="margin-top:8px;overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:13px">
            <tr><th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المتدرب</th>
            <th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">المقرر</th>
            <th style="padding:8px 9px;text-align:right;border-bottom:2px solid var(--border)">تاريخ الإرسال</th></tr>${rows}
          </table>
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn btn-out" style="flex:1" onclick="document.getElementById('clrModal').remove()">إغلاق</button>
        ${dryRun?`<button class="btn btn-r" style="flex:1" onclick="document.getElementById('clrModal').remove();clearPrematureAlerts(false)">🧹 احذفها</button>`:''}
      </div>
    </div>`;
    document.body.appendChild(ov);
    if(!dryRun)showToast('✅ حُذفت '+(r.removed||0)+' سجلة','s');
  }catch(e){showToast('تعذّر الاتصال بالخادم','e');}
}
window.clearPrematureAlerts=clearPrematureAlerts;

// ===== ضبط حد التنبيه (نسبة البند) =====
async function setGradeAlertPct(){
  const cur=gradeAlertPct();
  const v=prompt('البند الذي تقل نسبته عن هذا الحد تُرسل لصاحبه رسالة تحسين.\nالحد الحالي: '+cur+'%\n\nاكتب الحد الجديد (1-100):',String(cur));
  if(v===null)return;
  const n=parseFloat(v);
  if(!(n>0&&n<=100)){showToast('اكتب رقماً بين 1 و 100','w');return;}
  showToast('جاري الحفظ...','i');
  try{
    let r=null;
    try{ r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'setSetting',key:'GRADE_ALERT_PCT',value:String(n)}); }
    catch(_){ r=await jsonpCall({action:'setSetting',data:JSON.stringify({key:'GRADE_ALERT_PCT',value:String(n)})}); }
    if(!r||r.status!=='ok'){showToast('تعذّر الحفظ','e');return;}
    window._gradeAlertPct=n;
    showToast('✅ صار الحد '+n+'%','s');
    if(user.role==='a')showAPage('maintenance',document.getElementById('sn-maintenance'));
  }catch(e){showToast('تعذّر الاتصال بالخادم','e');}
}
window.setGradeAlertPct=setGradeAlertPct;

// ===== صحة النظام (فحص الأحجام) =====
/* 🩺 فحص المساعد الذكي: يتحقق من المفتاح والنموذج بلا إرسال أي بيانات متدربين */
async function aiPingTest(){
  showToast('جاري فحص المساعد الذكي...','i');
  let d=null;
  try{ d=await jsonpAi({action:'aiPing'},45000); }
  catch(e){ d={ok:false,error:'net',msg:'تعذّر الوصول للخادم — تأكد أنك نشرت النسخة الجديدة.'}; }
  const row=(k,v)=>`<div style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid var(--border)"><b style="min-width:120px">${esc(k)}</b><span style="flex:1;word-break:break-word">${v}</span></div>`;
  let body='';
  if(d&&d.ok){
    body=`<div class="alert as" style="margin-bottom:10px"><span class="aicon">✅</span><b>المساعد الذكي شغّال.</b></div>`
      +row('النموذج',esc(d.model||'—'))
      +row('شكل المفتاح',esc(d.keyShape||'—'))
      +row('طريقة المصادقة',d.auth==='query'?'المعامل ?key= (الترويسة لم تُقبل)':'ترويسة x-goog-api-key')
      +row('رد تجريبي',esc(d.reply||'—'));
    AI_ON=true;
    const h=document.getElementById('assistSub'); if(h)h.textContent='مساعدك الشخصي — يحلّل بياناتك ✨';
  }else{
    const hint=
      (d&&d.error==='no_permission')?'السكربت ما عنده إذن الاتصال بالإنترنت. افتح محرر Apps Script ← اختر الدالة <code>authorizeAI</code> من القائمة فوق ← اضغط ▶ تشغيل ← وافق على الأذونات (لو ظهر تحذير: Advanced ← Go to project) ← ثم انشر نسخة جديدة.'
      :(d&&d.error==='no_key')?'أضف خاصية باسم <code>AI_API_KEY</code> بالضبط في Apps Script ← ⚙️ Project Settings ← Script Properties، ثم انشر نسخة جديدة.'
      :(d&&d.httpCode===401)?'المفتاح مرفوض. أنشئ مفتاحاً جديداً من aistudio.google.com وتأكد أن مشروع جوجل المرتبط به مفعّل عليه Generative Language API.'
      :(d&&d.httpCode===403)?'المفتاح صالح لكن الخدمة غير مفعّلة أو محظورة على هذا المشروع — فعّل Generative Language API من Google Cloud.'
      :(d&&d.httpCode===404)?'اسم النموذج غير موجود. غيّر الخاصية <code>AI_MODEL</code> إلى <code>gemini-3.5-flash-lite</code> أو <code>gemini-2.5-flash</code>.'
      :(d&&d.httpCode===429)?'تجاوزت الحد المسموح مؤقتاً — انتظر دقيقة وأعد الفحص.'
      :'راجع نص الخطأ أعلاه.';
    body=`<div class="alert ad" style="margin-bottom:10px"><span class="aicon">⚠️</span><b>ما اشتغل.</b></div>`
      +row('النموذج',esc((d&&d.model)||'—'))
      +row('شكل المفتاح',esc((d&&d.keyShape)||'لا يوجد مفتاح'))
      +(d&&d.httpCode?row('رمز الخطأ',esc(String(d.httpCode))):'')
      +row('رسالة الخادم',esc((d&&d.msg)||'—'))
      +`<div class="alert ab" style="margin-top:10px"><span class="aicon">💡</span>${hint}</div>`;
  }
  document.getElementById('aiPingModal')?.remove();
  const ov=document.createElement('div'); ov.className='modal-overlay'; ov.id='aiPingModal'; ov.style.zIndex='99999';
  ov.innerHTML=`<div class="modal mlist" style="max-width:560px">
    <div class="modal-title"><span>🤖 فحص المساعد الذكي</span>
      <button class="modal-close" onclick="document.getElementById('aiPingModal').remove()">✕</button></div>
    <div class="modal-body">${body}</div>
    <div style="display:flex;gap:10px;margin-top:14px">
      <button class="btn btn-out" style="flex:1" onclick="document.getElementById('aiPingModal').remove()">إغلاق</button>
      <button class="btn" style="flex:1" onclick="document.getElementById('aiPingModal').remove();aiPingTest()">🔄 أعد الفحص</button>
    </div></div>`;
  document.body.appendChild(ov);
}
async function refreshSystemHealth(){
  const box=document.getElementById('sysHealth'); if(!box)return;
  box.innerHTML='<div style="color:var(--muted);font-size:13px;padding:10px">⏳ جاري فحص النظام...</div>';
  let d=null, netErr='';
  try{ d=await jsonpTo(AUTH_URL,{action:'systemStats',token:SESSION.token},25000); }
  catch(e){
    netErr=String(e&&e.message||e||'');
    try{ d=await fetchGet(AUTH_URL,{action:'systemStats',token:SESSION.token}); }catch(e2){ netErr=netErr||String(e2&&e2.message||e2||''); }
  }
  if(!d||!d.ok){
    if(d&&d.error==='forbidden'){
      box.innerHTML='<div class="alert ad"><span class="aicon">🔐</span>تعذّر الفحص لأن الجلسة انتهت أو تغيّر الخادم — سجّل الخروج ثم ادخل من جديد. <button class="btn btn-out btn-sm" style="margin-inline-start:8px" onclick="doLogout()">🚪 خروج</button></div>';
      return;
    }
    let pingMsg='';
    if(!d){
      try{
        const pg=await jsonpTo(AUTH_URL,{action:'ping'},8000);
        if(pg&&pg.ok) pingMsg=`الخادم يردّ (نسخة <b>${esc(pg.build||'قديمة')}</b>) لكن فحص البيانات ${netErr==='timeout'?'استغرق أكثر من 25 ثانية':'تعثّر'}.`;
      }catch(_){
        pingMsg=`الخادم لا يردّ على الرابط الحالي (<b>…${esc(String(AUTH_URL).slice(-20))}</b>). تأكد أن النشر في Apps Script مضبوط على: <b>من لديه حق الوصول ← أي شخص (Anyone)</b>، أو بدّل الرابط من زر «🔧 إعداد الاتصال بالخادم».`;
      }
    }else if(d.error){
      pingMsg='ردّ الخادم بخطأ: '+esc(String(d.error));
    }
    box.innerHTML=`<div class="alert ad"><span class="aicon">⚠️</span>تعذّر الفحص — ${pingMsg||'تأكد من نشر الخادم (v16)'} <button class="btn btn-out btn-sm" style="margin-inline-start:8px" onclick="apiUrlPanel()">🔧 إعداد الاتصال</button> <button class="btn btn-out btn-sm" onclick="refreshSystemHealth()">🔄 إعادة المحاولة</button></div>`;
    return;
  }
  window._reqEmails=d.reqEmails||'on';
  if(d.gradeAlertPct)window._gradeAlertPct=parseFloat(d.gradeAlertPct)||60;
  const rs=document.getElementById('reqEmState'); if(rs)rs.textContent=(d.reqEmails==='off')?'إشعارات الطلبات موقوفة':'مفعّلة';
  const find=n=>{const s=(d.sheets||[]).find(x=>x.name===n);return s?s.rows:0;};
  const active=find('سجل المقررات')+find('درجات تفصيلية')+find('قاعدة الغياب');
  const pct=Math.min(100,Math.round((d.totalCells/(d.limit||1e7))*100));
  const fmt=n=>Number(n||0).toLocaleString('en-US');
  let lvl,lcol,acls,aic,lmsg;
  if(active<8000){lvl='ممتاز';lcol='var(--green)';acls='as';aic='✅';lmsg='النظام خفيف وسريع — لا حاجة لأي إجراء الآن.';}
  else if(active<20000){lvl='جيد';lcol='var(--gold)';acls='aw';aic='📈';lmsg='النمو طبيعي — تابع الأرشفة نهاية كل ترم ودبلوم.';}
  else{lvl='ينصح بالأرشفة';lcol='var(--red)';acls='ad';aic='📦';lmsg='الجداول النشطة كبرت — يُنصح بنقل الدفعات المتخرّجة لملف منفصل (خطوات الأرشفة السنوية).';}
  const rowsHtml=(d.sheets||[]).filter(s=>s.exists).map(s=>{
    const isArc=String(s.name).indexOf('أرشيف')===0;
    return `<div style="display:flex;justify-content:space-between;padding:8px 13px;border-top:1px solid var(--border);font-size:13px">
      <span style="color:${isArc?'var(--muted)':'var(--text)'}">${isArc?'🗄️ ':'📄 '}${esc(s.name)}</span>
      <span style="font-weight:700;font-variant-numeric:tabular-nums">${fmt(s.rows)} صف</span></div>`;
  }).join('');
  box.innerHTML=`
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px">
      <div class="mcard" style="flex:1;min-width:140px;text-align:center;padding:15px"><div style="font-size:12.5px;color:var(--muted)">حالة النظام</div><div style="font-size:19px;font-weight:800;color:${lcol};margin-top:3px">${lvl}</div></div>
      <div class="mcard" style="flex:1;min-width:140px;text-align:center;padding:15px"><div style="font-size:12.5px;color:var(--muted)">بيانات نشطة</div><div style="font-size:19px;font-weight:800;margin-top:3px">${fmt(active)} <span style="font-size:11px;color:var(--muted)">صف</span></div></div>
      <div class="mcard" style="flex:1;min-width:140px;text-align:center;padding:15px"><div style="font-size:12.5px;color:var(--muted)">سعة الملف</div><div style="font-size:19px;font-weight:800;margin-top:3px">${pct}<span style="font-size:11px;color:var(--muted)">٪ من 10M</span></div></div>
      <div class="mcard" style="flex:1;min-width:140px;text-align:center;padding:15px"><div style="font-size:12.5px;color:var(--muted)">رصيد الإيميل اليوم</div><div style="font-size:19px;font-weight:800;margin-top:3px;color:${(d.emailQuota>=0&&d.emailQuota<30)?'var(--red)':'var(--text)'}">${d.emailQuota>=0?fmt(d.emailQuota):'—'}<span style="font-size:11px;color:var(--muted)"> رسالة</span></div></div>
    </div>
    <div class="alert ${acls}"><span class="aicon">${aic}</span>${lmsg}</div>
    ${(()=>{const g=d.integrity||{};const na=(g.noAccount||[]);
      const bits=[];
      if(g.badKeys)bits.push(`<div class="alert aw"><span class="aicon">🔑</span><b>${g.badKeys}</b> سجل مفتاحه لا يطابق الرقم الأكاديمي${g.dupKeys?` · <b>${g.dupKeys}</b> مفتاح مكرر`:''} — اضغط «🔑 فحص المفاتيح» بالأعلى</div>`);
      if(na.length)bits.push(`<div class="alert ad"><span class="aicon">👤</span><b>${na.length}</b> متدرب له سجلات مقررات بلا حساب دخول: ${na.slice(0,5).map(x=>esc(x.name||'')+' ('+esc(x.id)+')').join('، ')}${na.length>5?' وغيرهم':''}
        <div style="font-size:12.5px;margin-top:7px;line-height:1.7">إمّا أن حسابه غير مضاف أصلاً — فأضِفه من «الحسابات» — أو أن رقمه الأكاديمي تغيّر وبقيت بياناته تحت القديم، فتُربط بضغطة.</div>
        <button class="btn btn-r btn-sm" style="margin-top:8px" onclick="openRelinkTrainee()">🔗 افحص واربط البيانات المنفصلة</button></div>`);
      if(g.absMismatch)bits.push(`<div class="alert aw"><span class="aicon">📉</span><b>${g.absMismatch}</b> سجل نسبة غيابه المخزّنة في الشيت تخالف المحسوب من «قاعدة الغياب» — اضغط «📉 مزامنة نسب الغياب» بالأعلى</div>`);
      const ns=(g.noSchedule||[]);
      if(ns.length)bits.push(`<div class="alert aw"><span class="aicon">📅</span><b>${ns.length}</b> مادة حالية غير مجدولة، فنسبة الغياب فيها تُحسب على تقدير يوم واحد بالأسبوع بدل حصصها الفعلية: ${ns.slice(0,4).map(x=>esc(x)).join('، ')}${ns.length>4?' وغيرها':''} — أضِفها في «الجدول» لتضبط النسبة</div>`);
      if(!bits.length)bits.push(`<div class="alert as"><span class="aicon">🧩</span>سلامة البيانات: المفاتيح مطابقة · كل متدرب له حساب · نسب الغياب مطابقة للتحضير</div>`);
      return bits.join('');})()}
    <div style="border:1px solid var(--border);border-radius:10px;overflow:hidden;margin-top:12px">${rowsHtml.replace('border-top:1px solid var(--border)','')}</div>`;
}
function _stepsModal(title,icon,steps,note){
  const ov=document.createElement('div');ov.className='modal-overlay';ov.id='stepsModal';ov.style.zIndex='99999';
  ov.innerHTML=`<div class="modal" style="max-width:480px;max-height:88vh;overflow-y:auto">
    <div class="modal-title"><span>${icon} ${esc(title)}</span><button class="modal-close" onclick="document.getElementById('stepsModal').remove()">✕</button></div>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:6px">
      ${steps.map((s,i)=>`<div style="display:flex;gap:12px;align-items:flex-start"><span style="font-weight:800;color:var(--accent,#6ab8f7);background:rgba(106,184,247,.12);border-radius:8px;width:26px;height:26px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:13px">${i+1}</span><div style="font-size:13.5px;line-height:1.7">${s}</div></div>`).join('')}
    </div>
    ${note?`<div class="alert aw" style="margin-top:14px"><span class="aicon">⚠️</span>${note}</div>`:''}
    <div class="btn-row" style="margin-top:14px"><button class="btn btn-b" onclick="document.getElementById('stepsModal').remove()">تمام</button></div>
  </div>`;
  document.body.appendChild(ov);
}
function showBackupSteps(){
  _stepsModal('النسخة الاحتياطية الشهرية','💾',[
    'افتح ملف Google Sheet الرئيسي للأكاديمية (من حساب مالك الملف).',
    'من القائمة العلوية: <b>File ← Make a copy</b> (ملف ← إنشاء نسخة). سمّها «نسخة احتياطية — الشهر/السنة».',
    'أو نزّلها كملف: <b>File ← Download ← Microsoft Excel (.xlsx)</b> واحفظها على درايف/جهازك.',
    'احتفظ بآخر ٣ نسخ على الأقل، واحذف القديمة جداً حتى لا تتراكم.'
  ],'خُذ نسخة احتياطية <b>قبل</b> أي عملية كبيرة (إنهاء نصف مجزأ · تخريج دفعة).');
}
function showArchiveSteps(){
  _stepsModal('الأرشفة السنوية لملف منفصل','📦',[
    'تأكد أنك خرّجت الدفعات المنتهية عبر زر «تخريج دفعة» (بياناتهم صارت في تبويبات الأرشيف).',
    'خُذ نسخة احتياطية كاملة أولاً (إلزامي).',
    'أنشئ ملف Google Sheet جديد باسم «أرشيف الأكاديمية — حتى (السنة)».',
    'لكل تبويب أرشيف: زر الفأرة الأيمن على اسمه ← <b>Copy to ← Existing spreadsheet</b> ← اختر ملف الأرشيف الجديد.',
    'افتح الملف الجديد وتأكد أن كل البيانات وصلت كاملة.',
    'ثم احذف صفوف تلك التبويبات من الملف الرئيسي (اترك صف العناوين فقط) — الآن خفّ الملف.',
    'احفظ رابط ملف الأرشيف في مكان آمن للرجوع.'
  ],'رتّب العمل: نسخة احتياطية ← نسخ ← <b>تحقّق</b> ← ثم احذف. لا تعكس الترتيب.');
}
window.refreshSystemHealth=refreshSystemHealth;window.showBackupSteps=showBackupSteps;window.showArchiveSteps=showArchiveSteps;

function filterSt(){
  const q=document.getElementById('stSearch').value.toLowerCase();
  const g=document.getElementById('stGrp').value;
  const sp=(document.getElementById('stSpec')||{}).value||'';
  document.querySelectorAll('#stBody tr').forEach(r=>{
    const show=(!q||r.dataset.n.toLowerCase().includes(q)||r.dataset.i.includes(q))&&(!g||r.dataset.g===g)&&(!sp||r.dataset.sp===sp);
    r.style.display=show?'':'none';
  });
}
// ===== بحث عام لأي جدول =====
// يوضع صندوق البحث داخل حاوية فيها [data-listwrap]، ويفلتر صفوف tbody بالنص
/* البحث النصّي + أي قوائم تصفية داخل نفس الحاوية معاً.
   كان البحث نصّاً فقط، والتصفية بالشعبة والتخصص في صفحة أخرى — فصارا هنا. */
function applyListFilters(wrap){
  if(!wrap)return;
  const inp=wrap.querySelector('.list-search input');
  const q=((inp&&inp.value)||'').trim().toLowerCase();
  const sels=[...wrap.querySelectorAll('select[data-filter]')]
    .map(s=>({k:s.dataset.filter,v:String(s.value||'').trim()})).filter(x=>x.v);
  const tb=wrap.querySelector('tbody'); if(!tb)return;
  let shown=0, real=0;
  tb.querySelectorAll('tr').forEach(tr=>{
    if(tr.hasAttribute('data-empty'))return; // صف "لا يوجد" الأصلي
    real++;
    let hit=!q||tr.textContent.toLowerCase().includes(q);
    if(hit)hit=sels.every(f=>String(tr.dataset[f.k]||'')===f.v);
    tr.style.display=hit?'':'none'; if(hit)shown++;
  });
  let nr=wrap.querySelector('.list-nores');
  if(!nr){ nr=document.createElement('div'); nr.className='list-nores empty'; nr.innerHTML='<div class="empty-icon">🔍</div>لا نتائج مطابقة'; wrap.appendChild(nr); }
  nr.style.display=(real&&!shown)?'block':'none';
  const cl=inp&&inp.parentElement.querySelector('.ls-clear'); if(cl)cl.style.display=q?'flex':'none';
  const cnt=wrap.querySelector('[data-listcount]');
  if(cnt)cnt.textContent=(q||sels.length)?('عرض '+shown+' من '+real):(real+'');
}
function filterList(inp){ applyListFilters(inp.closest('[data-listwrap]')); }
function filterListSel(sel){ applyListFilters(sel.closest('[data-listwrap]')); }
function filterListClear(btn){ const inp=btn.parentElement.querySelector('input'); if(inp){inp.value='';filterList(inp);inp.focus();} }
// مولّد HTML لصندوق بحث موحّد
function searchBoxHTML(ph){ return `<div class="list-search"><span class="ls-ico">🔍</span><input type="text" placeholder="${ph||'ابحث...'}" oninput="filterList(this)"><span class="ls-clear" onclick="filterListClear(this)">✕</span></div>`; }

// ===== LOGOUT =====
/* 🔒 كل ما قُرئ بحساب يُمحى بخروجه: كانت الطلبات والجدول والغياب ودليل
   الموظفين تبقى في الذاكرة لمن يدخل بعده من الجهاز نفسه. */
function resetAppState_(){
  if(_AUTO_SYNC_TIMER){clearTimeout(_AUTO_SYNC_TIMER);_AUTO_SYNC_TIMER=null;}
  try{ if(window._liveDash){stopLiveDash();window._liveDash=false;} closeTVMode(); }catch(e){}
  user=null;currentUser=null;
  courses=[];students=[];allCourses=[];catalog=[];graduates=[];trainersDB=[];adminsDB=[];
  requests=[];news=[];attachments=[];lessonPreps=[];specsDB=[];delegations=[];coTrainers=[];depExceptions=[];
  schedule={};_schedDirty=false;_schedLoaded=false;
  rubrics={};gradeDetails=[];buildAbsenceMaps([]);
  files={};attendanceData={};gradesData={};attMarks={};
  dropReadCaches_();_sheetLastGood.clear();
  try{ _gradArc=null; ARCHIVE={}; }catch(e){}
  window._dirtySync=false;window._pendingRepaint=false;window._fromSnap=false;
  _loadedEpoch=-1;_lastSig='';_syncFails=0;
  ['_curPg','_attSelDate','_attDay','_trkHalf','_reqHalf','_attSessions','_schedStu','_schedGrp','_schedSpec','_updNum'].forEach(k=>{try{delete window[k];}catch(e){}});
  document.querySelectorAll(OVERLAY_SEL_).forEach(m=>{ if(m.parentElement===document.body&&!m.closest('#loginPage')&&m.classList.contains('modal-overlay'))m.remove(); });
  const mc=document.getElementById('mcontent'); if(mc)mc.innerHTML='';
}
function doLogout(){
  clearIdleGuard();
  clearDataSnapshot();
  ROLE_ALT='';                      // 🔄 لا يبقى زر التنقل بعد الخروج
  LS.removeItem('bla_user');
  LS.removeItem('bla_role');
  LS.removeItem('bla_token');
  LS.removeItem('bla_last_activity');
  SESSION.token='';
  resetAppState_();
  document.getElementById('appShell').style.display='none';
  document.getElementById('loginPage').style.display='flex';
  document.getElementById('inpId').value='';
  document.getElementById('inpPh').value='';
  document.getElementById('errBox').style.display='none';
  // ⭐ إعادة تفعيل زر الدخول وإخفاء مؤشر التحميل حتى نقدر ندخل من جديد
  const _lb=document.getElementById('lbtn'); if(_lb)_lb.disabled=false;
  const _ldg=document.getElementById('ldg'); if(_ldg)_ldg.style.display='none';
  document.getElementById('mobNav')?.classList.add('off');
  document.getElementById('mobNav') && (document.getElementById('mobNav').innerHTML='');
  const fn=document.getElementById('fabNav'); if(fn) fn.style.display='none';
  toggleFab(false);
}

/* ========== حارس الخمول: خروج تلقائي حسب الدور ========== */
let _idleTimer=null,_idleWarnTimer=null,_lastActStore=0;
function idleLimitMs(){ return (IDLE_HOURS[role]||24)*3600*1000; }
function markActivity(){
  const now=Date.now();
  LS.setItem('bla_last_activity',now);
  const bar=document.getElementById('idleWarn'); if(bar) bar.style.display='none';
  clearTimeout(_idleTimer); clearTimeout(_idleWarnTimer);
  const limit=idleLimitMs();
  _idleWarnTimer=setTimeout(showIdleWarning,Math.max(0,limit-60000));
  _idleTimer=setTimeout(idleLogout,limit);
}
function throttledActivity(){
  const now=Date.now();
  if(now-_lastActStore>5000){ _lastActStore=now; markActivity(); }
}
function showIdleWarning(){
  let bar=document.getElementById('idleWarn');
  if(!bar){
    bar=document.createElement('div');
    bar.id='idleWarn';
    bar.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;background:linear-gradient(90deg,#c0392b,#e67e22);color:#fff;padding:12px 16px;text-align:center;font-family:Tajawal,Arial,sans-serif;font-size:14px;box-shadow:0 2px 12px rgba(0,0,0,.3)';
    bar.innerHTML='⏳ جلستك على وشك الانتهاء بسبب عدم النشاط &nbsp; <button onclick="continueSession()" style="background:#fff;color:var(--acc-r);border:none;border-radius:8px;padding:6px 16px;font-weight:700;cursor:pointer;font-family:inherit">متابعة الجلسة</button>';
    document.body.appendChild(bar);
  }
  bar.style.display='block';
}
function continueSession(){ markActivity(); }
function idleLogout(){
  clearTimeout(_idleTimer); clearTimeout(_idleWarnTimer);
  LS.removeItem('bla_last_activity');
  doLogout();
  const eb=document.getElementById('errBox');
  if(eb){ eb.style.display='block'; eb.textContent='🔒 انتهت الجلسة بسبب عدم النشاط. الرجاء تسجيل الدخول مرة أخرى.'; }
}
function initIdleGuard(){
  ['click','keydown','mousemove','touchstart','scroll'].forEach(ev=>
    document.addEventListener(ev,throttledActivity,{passive:true}));
  markActivity();
}
function clearIdleGuard(){
  clearTimeout(_idleTimer); clearTimeout(_idleWarnTimer);
  const bar=document.getElementById('idleWarn'); if(bar) bar.style.display='none';
}

function printRecord(){
  const rec=document.getElementById('recordCard');
  if(!rec)return;
  const w=window.open('','_blank');
  const s1='<!DOCTYPE html><html dir=\"rtl\"><head><meta charset=\"UTF-8\">';
  const s2='<title>السجل التدريبي<\/title>';
  const s3='<style>body{font-family:Arial;background:#07111f;color:#e8f0f8;padding:20px;direction:rtl}<\/style>';
  const s4='<\/head><body>';
  const s5='<\/body><\/html>';
  w.document.write(s1+s2+s3+s4+rec.outerHTML+s5);
  w.document.close();
  setTimeout(function(){w.print();},800);
}

function copyLink(){
  const link=window.location.href+'#record-'+user.id;
  copyText_(link,'تم نسخ الرابط');
}

// ===== شاشة البداية =====
const SPLASH_MIN=2900; // الحد الأدنى لعرض الشاشة (مدة الأنيميشن)
let splashStart=Date.now();
function hideSplash(){
  const sp=document.getElementById('splash');
  if(!sp)return;
  const elapsed=Date.now()-splashStart;
  const wait=Math.max(0,SPLASH_MIN-elapsed);
  setTimeout(()=>{sp.classList.add('hide');setTimeout(()=>sp.remove(),650);},wait);
}
function setSplashLogo(){
  try{
    const fav=document.querySelector('link[rel="icon"]');
    const img=document.getElementById('splashLogo');
    if(fav&&img)img.src=fav.href;
  }catch(e){}
}

// استرجاع الجلسة عند تحميل الصفحة — سريع: كاش فوري ثم تحديث بالخلفية
async function restoreSession(){
  try{
    const savedUser=LS.getItem('bla_user');
    const savedRole=LS.getItem('bla_role');
    const savedTok=LS.getItem('bla_token');
    if(!savedUser||!savedRole||!savedTok){hideSplash();return;}
    SESSION.token=savedTok;
    const u=JSON.parse(savedUser);
    role=savedRole;
    currentUser=u;
    user=u;
    // فحص الخمول
    const lastAct=parseInt(LS.getItem('bla_last_activity')||'0',10);
    const idleLim=(IDLE_HOURS[role]||24)*3600*1000;
    if(lastAct && (Date.now()-lastAct>idleLim)){
      ROLE_ALT='';                      // 🔄 لا يبقى زر التنقل بعد الخروج
  LS.removeItem('bla_user');LS.removeItem('bla_role');
      LS.removeItem('bla_token');LS.removeItem('bla_last_activity');
      clearDataSnapshot();
      SESSION.token='';user=null;currentUser=null;
      hideSplash();
      const eb=document.getElementById('errBox');
      if(eb){eb.style.display='block';eb.textContent='🔒 انتهت الجلسة بسبب عدم النشاط. الرجاء تسجيل الدخول مرة أخرى.';}
      return;
    }
    // ⚡ إذا فيه نسخة محفوظة → اعرض التطبيق فوراً ثم حدّث بالخلفية
    if(loadDataSnapshot()){
      showApp(); hideSplash(); initIdleGuard();
      // تحديث صامت بالخلفية — وإن فشل الإقلاع نُبقي النسخة المعروضة كما هي
      const refresh=bootThenLoad({requireBoot:true});
      refresh.then(()=>{
        // إعادة رسم الصفحة الحالية بالبيانات الجديدة (بدون قفزة مزعجة)
        afterBackgroundLoad_();
      }).catch(e=>{
        if(e&&e.message==='stale')return;
        if(e&&e.message==='session'){ sessionExpired_(); return; }
        try{ showToast('⚠️ تعذّر تحديث البيانات — المعروض من آخر نسخة محفوظة','w'); }catch(_){}
      });
      return;
    }
    // بدون كاش: تحميل عادي بشاشة "جاري جلب بياناتك..."
    const st=document.getElementById('splashStatus');if(st)st.textContent='جاري جلب بياناتك...';
    const loadPromise=bootThenLoad();
    let _tt=null;
    const timeout=new Promise((_,rej)=>{_tt=setTimeout(()=>rej(new Error('timeout')),65000);});   // الإقلاع وحده مهلته ٦٠ ثانية
    try{ await Promise.race([loadPromise,timeout]); } finally { if(_tt)clearTimeout(_tt); }
    showApp();
    hideSplash();
    initIdleGuard();
  }catch(e){
    const sess=e&&e.message==='session';
    LS.removeItem('bla_user');LS.removeItem('bla_role');LS.removeItem('bla_token');
    SESSION.token='';user=null;currentUser=null;
    const eb=document.getElementById('errBox');
    if(eb){eb.style.display='block';eb.textContent=sess?'🔒 انتهت جلستك — سجّل الدخول مرة أخرى.':'تعذّر الاتصال بالخادم — تحقّق من الإنترنت ثم سجّل الدخول.';}
    const st=document.getElementById('splashStatus');if(st)st.textContent='تعذّر تحميل البيانات — جاري فتح صفحة الدخول...';
    hideSplash();
  }
}

/* ⚡ دخول سريع: نستعيد الدور والرقم المحفوظين فيبقى الرمز السري وحده،
   ونُبقي الحقل المُركَّز ظاهراً فوق لوحة مفاتيح الجوال. */
function initQuickLogin(){
  try{
    const lastRole=LS.getItem('bla_last_role');
    const lastId=LS.getItem('bla_last_id');
    if(lastRole&&['s','t','a'].includes(lastRole)){
      const idx={s:0,t:1,a:2}[lastRole];
      const tabs=document.querySelectorAll('.role-tabs .rtab');
      if(tabs[idx])setRole(lastRole,tabs[idx]);
    }
    const inp=document.getElementById('inpId');
    if(lastId&&inp){
      inp.value=lastId;
      const ph=document.getElementById('inpPh');
      if(ph)setTimeout(()=>{try{ph.focus();}catch(e){}},450);   // ننتقل للرمز مباشرة
    }
  }catch(e){}
  // الحقل المُركَّز يبقى مرئياً فوق لوحة المفاتيح
  ['inpId','inpPh'].forEach(id=>{
    const el=document.getElementById(id); if(!el)return;
    el.addEventListener('focus',()=>{
      try{ warmServer(); }catch(e){}     // ⚡ بدأ يكتب → أيقظ الخادم من الآن
      setTimeout(()=>{ try{ el.scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){} },320);
    });
  });
  // ⚡ وأيقظه كذلك عند اختيار الدور (أول لمسة على الشاشة غالباً)
  document.querySelectorAll('.rtab').forEach(b=>b.addEventListener('click',()=>{try{warmServer();}catch(e){}}));
  // زر «التالي» في لوحة المفاتيح ينقلك من الرقم للرمز
  const idEl=document.getElementById('inpId');
  if(idEl)idEl.addEventListener('keydown',e=>{
    if(e.key==='Enter'){ e.preventDefault(); const ph=document.getElementById('inpPh'); if(ph)ph.focus(); }
  });
}
function _bootInit(){
  if(window._bootStarted) return;
  window._bootStarted = true;
  try{ setSplashLogo(); }catch(e){}
  try{ if(typeof loadThemeCfg==='function') loadThemeCfg(); }catch(e){}
  try{ if(typeof loadScheme==='function') loadScheme(); }catch(e){}
  try{ if(typeof applySeasonTheme==='function') applySeasonTheme(); }catch(e){}
  try{ initQuickLogin(); }catch(e){}
  try{ restoreSession(); }catch(e){ try{ hideSplash(); }catch(_){} }
  try{ if(!LS.getItem('bla_token')) setTimeout(warmServer,150); else setTimeout(buildProbe,1500); }catch(e){}
  try{ apiNoteRender(); }catch(e){}
  try{ document.addEventListener('keydown',e=>{
    if(e.ctrlKey&&e.shiftKey&&(e.key==='K'||e.key==='k')){ e.preventDefault(); apiUrlPanel(); }
  }); }catch(e){}
}
window._bootInit = _bootInit;
if(document.readyState !== 'loading') _bootInit();
else document.addEventListener('DOMContentLoaded', _bootInit);


// Ripple effect on all buttons
document.addEventListener('click', function(e){
  const btn = e.target && e.target.closest && e.target.closest('button, .btn, .mcard, .ccard');
  if(!btn) return;
  const ripple = document.createElement('span');
  ripple.className = 'ripple-effect';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  btn.style.position = 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(ripple);
  setTimeout(()=>ripple.remove(), 600);
});

// Stagger animations للبطاقات
function staggerAnimate(selector, animClass, delay=80){
  document.querySelectorAll(selector).forEach((el,i)=>{
    el.style.opacity='0';
    el.style.transform='translateY(30px)';
    setTimeout(()=>{
      el.style.transition=`all 0.8s cubic-bezier(0.16,1,0.3,1)`;
      el.style.opacity='1';
      el.style.transform='translateY(0)';
    }, i*delay);
  });
}

// تطبيق stagger على تحميل الصفحة
const origAnimCards = animCards;
animCards = function(){
  origAnimCards();
  setTimeout(()=>{
    staggerAnimate('.mcard', '', 180);
    staggerAnimate('.ccard', '', 150);
    staggerAnimate('.iitem', '', 120);
    staggerAnimate('.alert', '', 100);
    staggerAnimate('.sch-item', '', 140);
    staggerAnimate('.att-card', '', 80);
  }, 50);
};

// Page transition
const origShow = showSPage || null;


