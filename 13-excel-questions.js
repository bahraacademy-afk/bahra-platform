/* ============================================================================
 *  📗 13-excel-questions.js — أسئلة الاختبار والواجب من إكسل
 *  قالب جاهز ← يعبّئه المدرب ← يرفعه ← يراجع ← تدخل الأسئلة والإعدادات في النموذج.
 *  لا شيء يُحفظ هنا: الحفظ من زر النموذج نفسه، والخادم يفحص كل سؤال كما كان.
 * ============================================================================ */
(function(){
'use strict';
const AL=['أ','ب','ج','د','هـ','و','ز','ح'], MAXQ=100, SHEET='الأسئلة', SETS='الإعدادات';
const digits=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
/* مقارنة لا تتأثر بالتشكيل والهمزات والمسافات */
const nz=s=>digits(s==null?'':s).replace(/[\u064B-\u0652\u0640\u200e\u200f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
const num=s=>{ const t=digits(s).replace(/[٫,،]/g,'.').trim(); return t===''?NaN:Number(t); };
const YES=['نعم','صح','true','yes','1'], NO=['لا','خطا','false','no','0'];
const TYPES={mcq:['اختيار من متعدد','اختيار','اختياري','mcq'],multi:['اكثر من اجابه','اكثر من اجابه صحيحه','متعدد الاجابات','multi'],tf:['صح او خطا','صح وخطا','صح / خطا','صح/خطا','صح خطا','tf','true/false'],short:['اجابه قصيره','قصير','اكمل الفراغ','short'],essay:['مقالي','مقال','essay']};
const TR=['صح','صحيح','صواب','صحيحه','نعم','true','t','✓','✔'], FA=['خطا','خاطئ','خاطئه','غلط','لا','false','f','✗','✘','×'];
const pad=n=>String(n).padStart(2,'0');

/* إعدادات كل نموذج: [الاسم في الملف، النوع، معرّف الحقل، الشرح] */
const SHOW=[['now','فور التسليم'],['close','بعد إغلاق الاختبار'],['hold','عندما أعلنها بنفسي']];
const FORM={
  exam:{title:'اختبار',file:'قالب-اختبار',types:['mcq','multi','tf','short','essay'],set:[
    ['عنوان الاختبار','text','lxXt','مثال: اختبار الوحدة الأولى',160],['تعليمات للمتدربين','text','lxXb','اختياري',4000],
    ['يبدأ','date','lxXo','تاريخ ووقت، مثال: 2027/01/20 08:00'],['يُغلق','date','lxXc','تاريخ ووقت، بعد البداية'],
    ['المدة بالدقائق','int','lxXm','من 1 إلى 600',600],['عدد المحاولات','int','lxXr','من 1 إلى 10',10],
    ['متى يرى المتدرب درجته؟','pick','lxXs','اختر من القائمة',SHOW],['ترتيب عشوائي للأسئلة والخيارات','yes','lxXh','نعم أو لا'],['إظهار الإجابات الصحيحة بعد الإغلاق','yes','lxXk','نعم أو لا']]},
  quiz:{title:'واجب',file:'قالب-واجب',types:['mcq','multi','tf'],set:[
    ['عنوان الواجب','text','lxAt','مثال: تمارين الوحدة الأولى',160],['التعليمات','text','lxAb','اختياري',8000],
    ['آخر موعد للتسليم','date','lxAd','تاريخ ووقت، مثال: 2027/01/20 23:59'],['عدد المحاولات','int','lxAr','من 1 إلى 10، وتُعتمد أعلى محاولة',10],
    ['قبول التسليم بعد الموعد','yes','lxAl','نعم أو لا. لا يجتمع مع إظهار الإجابات'],['إظهار الإجابات الصحيحة بعد الموعد','yes','lxAk','نعم أو لا. لا يجتمع مع قبول التأخير']]}};

/* ═════════ الملف الذي ينزّله المدرب ═════════ */
const HEADS=n=>['نوع السؤال','نص السؤال',...AL.slice(0,n).map(x=>'الخيار '+x),'الإجابة الصحيحة','الدرجة'];
const ansTxt=q=>q.type==='mcq'?(q.ans==null?'':AL[q.ans]):q.type==='multi'?(q.ans||[]).slice().sort((a,b)=>a-b).map(i=>AL[i]).join('، '):q.type==='tf'?(q.ans==null?'':q.ans?'صح':'خطأ'):q.type==='short'?(q.ans||[]).filter(Boolean).join(' | '):'';
const rowOf=(q,n,QT,s)=>[QT[q.type],q.text,...Array.from({length:n},(_,i)=>(q.opts||[])[i]||''),ansTxt(q),Number(q.pts)||1].map((v,i)=>({v,s:s||(i===0||i===n+3?'n':'t')}));
function sheets(kind,QT,qs,vals){
  const F=FORM[kind], n=Math.max(6,...qs.map(q=>(q.opts||[]).length)), last=L(n+1), cols=[{w:18,s:'n'},{w:46,s:'t'},...Array(n).fill({w:20,s:'t'}),{w:20,s:'t'},{w:10,s:'n'}], names=F.types.map(t=>QT[t]);
  const sv=F.set.map((f,i)=>{ const v=vals?vals[i]:''; return [{v:f[0],s:'b'},{v:f[1]==='date'&&v?XL.serial(v):v,s:f[1]==='date'?'d':f[1]==='text'?'t':'n'},{v:f[3],s:'c'}]; });
  const pick=F.set.map((f,i)=>({at:'B'+(i+4),items:f[1]==='yes'?['نعم','لا']:f[1]==='pick'?f[4].map(x=>x[1]):null})).filter(x=>x.items);
  const ex=[{type:'mcq',text:'ما وحدة قياس شدة التيار؟',opts:['فولت','أمبير','أوم','واط'],ans:1,pts:1},{type:'multi',text:'أي مما يلي موصل جيد للكهرباء؟',opts:['النحاس','الخشب','الألمنيوم','الزجاج'],ans:[0,2],pts:2},{type:'tf',text:'تُقاس المقاومة بالأوم.',ans:1,pts:1},{type:'short',text:'ما رمز وحدة الجهد؟',ans:['V','فولت'],pts:1},{type:'essay',text:'اشرح قانون أوم بمثال.',pts:5}].filter(q=>F.types.includes(q.type));
  const how=['اكتب كل سؤال في صف واحد في ورقة «الأسئلة»، ولا تغيّر أسماء الأعمدة.','اختر نوع السؤال من القائمة. إن تركته فارغاً حدّدته المنصة من الخيارات والإجابة.',`اكتب الخيارات من الخيار أ فما بعده (خياران على الأقل). للخيار السابع والثامن أضف عموداً باسم «الخيار ز» و«الخيار ح».`,
    'الإجابة الصحيحة: اكتب حرف الخيار مثل ب. ولأكثر من إجابة: أ، ج. وفي صح أو خطأ اكتب: صح أو خطأ.',...(kind==='exam'?['الإجابة القصيرة: اكتب الإجابات المقبولة وافصل بينها بعلامة |، أو اتركها فارغة لتصحّح بنفسك. والمقالي تصحّحه بنفسك.']:[]),
    'الدرجة اختيارية، وإن تركتها فارغة صارت 1.','ورقة «الإعدادات» اختيارية، وما تتركه فارغاً يبقى كما هو في المنصة.','الصور تُضاف من المنصة بعد رفع الملف، والشُّعب تختارها من المنصة.',`الحد الأعلى ${MAXQ} سؤال.`];
  return [
    {name:SHEET,cols,freeze:1,height:{1:28},rows:[HEADS(n).map(v=>({v,s:'h'})),...qs.map(q=>rowOf(q,n,QT))],list:[{at:`A2:A${MAXQ+1}`,items:names}]},
    {name:SETS,cols:[{w:38},{w:44},{w:52}],height:{1:30},rows:[[{v:'إعدادات '+(kind==='exam'?'الاختبار':'الواجب'),s:'T'}],[{v:'اترك أي خانة فارغة لتبقى كما هي في المنصة.',s:'c'}],[{v:'الإعداد',s:'h'},{v:'القيمة',s:'h'},{v:'شرح',s:'h'}],...sv],list:pick,merge:['A1:C1','A2:C2']},
    {name:'طريقة التعبئة',cols:cols.map(c=>({w:c.w})),height:{1:30},rows:[[{v:'طريقة التعبئة',s:'T'}],...how.map((t,i)=>[{v:`${i+1}. ${t}`,s:''}]),[],[{v:'أمثلة (للاطلاع فقط، لا تُرفع)',s:'T'}],HEADS(n).map(v=>({v,s:'h'})),...ex.map(q=>rowOf(q,n,QT,'x'))],merge:[1,...how.map((_,i)=>i+2),how.length+3].map(r=>`A${r}:${last}${r}`)}];
}
const L=i=>String.fromCharCode(65+i);

/* ═════════ قراءة ما عبّأه ═════════ */
const letter=t=>{ const s=nz(t).replace(/^[(\[]|[)\].:\-]+$/g,'').trim(); return s==='ه'||s==='هـ'?4:['ا','ب','ج','د','ه','و','ز','ح'].indexOf(s); };
/* رقم الخيار من حرفه أو رقمه أو نصّه. إن احتمل معنيين مختلفين لا نخمّن. */
function pickOpt(t,opts){
  const a=letter(t); if(a>=0)return opts[a]?a:-1;
  const s=nz(t), hit=opts.map((o,i)=>o&&nz(o)===s?i:-1).filter(i=>i>=0), k=/^[1-8]$/.test(s)?+s-1:/^[a-h]$/.test(s)?s.charCodeAt(0)-97:-1, at=k>=0&&opts[k]?k:-1;
  if(hit.length>1||(hit.length&&at>=0&&hit[0]!==at))return -2;
  return hit.length?hit[0]:at;
}
function pickMany(t,opts){
  const one=pickOpt(t,opts); if(one!==-1)return [one];
  let p=t.split(/[،,؛;|+\n]/).map(x=>x.trim()).filter(Boolean); if(p.length<2)p=t.split(/\s+/).filter(x=>x!=='و'||opts[5]); if(p.length>1&&p.every(x=>letter(x.replace(/^و(?=.)/,''))>=0))p=p.map(x=>x.replace(/^و(?=.)/,''));
  return p.map(x=>pickOpt(x,opts));
}
function question(c,types,QT){
  const v=k=>c[k]?c[k].v:'', bad=m=>({err:m}), any=[c.text,...c.opts].filter(Boolean);
  if(!v('text'))return bad('نص السؤال فارغ');
  if(any.some(x=>x.d))return bad('فيه خانة حوّلها إكسل إلى تاريخ (مثل 1/2). اجعل تنسيق الخانة «نص» وأعد كتابتها');
  if([...any,c.ans].some(x=>x&&x.bad))return bad('فيه خانة تعرض خطأ معادلة');
  if(v('text').length>4000)return bad('نص السؤال أطول من 4000 حرف');
  const raw=c.opts.map(o=>o?o.v:''), filled=raw.filter(Boolean), a=c.ans&&c.ans.d?'':v('ans'), tn=nz(v('type')); let type=tn?Object.keys(TYPES).find(k=>TYPES[k].some(x=>nz(x)===tn)||nz(QT[k])===tn):'';
  if(tn&&!type)return bad(`نوع السؤال «${v('type')}» غير معروف`);
  const tf=TR.includes(nz(a))?1:FA.includes(nz(a))?0:null;
  if(!type){ if(filled.length)type=pickMany(a,raw).length>1?'multi':'mcq'; else if(tf!=null)type='tf'; else if(a)type='short'; else return bad('حدّد نوع السؤال أو أضف خياراته'); }
  if(!types.includes(type))return bad(`نوع «${QT[type]}» متاح في الاختبارات فقط`);
  const q={type,text:v('text'),img:'',opts:[],ans:type==='short'?[]:null,pts:1};
  if(c.pts){ q.pts=c.pts.d?NaN:num(c.pts.v); if(!(q.pts>=.25&&q.pts<=100))return bad('الدرجة يجب أن تكون رقماً من 0.25 إلى 100'); }
  if(type==='mcq'||type==='multi'){
    if(filled.length<2)return bad('يحتاج خيارين على الأقل');
    if(filled.some(x=>x.length>500))return bad('أحد الخيارات أطول من 500 حرف');
    if(!a)return bad('الإجابة الصحيحة فارغة');
    const got=type==='mcq'?[pickOpt(a,raw)]:[...new Set(pickMany(a,raw))];
    if(got.includes(-2))return bad(`الإجابة «${a}» تحتمل أكثر من خيار. اكتب حرف الخيار: أ أو ب أو ج`);
    if(got.includes(-1))return bad(type==='mcq'&&!pickMany(a,raw).includes(-1)?'كتبت أكثر من إجابة. اجعل النوع «أكثر من إجابة»':`الإجابة «${a}» لا تطابق أي خيار`);
    const map=raw.map((x,i)=>x?raw.slice(0,i).filter(Boolean).length:-1); q.opts=filled; q.ans=type==='mcq'?map[got[0]]:got.map(i=>map[i]).sort((x,y)=>x-y);
  }else if(type==='tf'){ q.ans=tf!=null?tf:/^[01]$/.test(digits(a))?+digits(a):null; if(q.ans==null)return bad('اكتب الإجابة: صح أو خطأ'); }
  else if(type==='short'){ q.ans=a.split(/[|\n]/).map(x=>x.trim()).filter(Boolean); if(q.ans.some(x=>x.length>300))return bad('إحدى الإجابات المقبولة أطول من 300 حرف'); }
  return {q};
}
const COL=[['type',/^((ال)?نوع|نوع السوال|type)$/],['text',/^(نص السوال|السوال|سوال|question)$/],['ans',/^(الاجابه( الصحيحه)?|الجواب( الصحيح)?|answer|correct answer)$/],['pts',/^(الدرجه|درجه|درجه السوال|points|marks?|score)$/]];
function header(row){
  const m={opts:[]}; (row||[]).forEach((c,i)=>{ if(!c)return; const t=nz(c.v), k=COL.find(x=>x[1].test(t)); if(k&&m[k[0]]==null)return void(m[k[0]]=i);
    const o=t.match(/^(?:ال)?(?:خيار|اختيار)\s*(.+)$/)||t.match(/^(?:option|choice)\s*(.+)$/); if(o){ const n=letter(o[1]), z=n>=0?n:/^[1-8]$/.test(o[1])?+o[1]-1:/^[a-h]$/.test(o[1])?o[1].charCodeAt(0)-97:-1; if(z>=0&&m.opts[z]==null)m.opts[z]=i; } });
  return m.text!=null&&(m.ans!=null||m.opts.length)?m:null;
}
function parseQs(book,types,QT){
  for(const s of [...book].sort((a,b)=>(nz(b.name)===nz(SHEET))-(nz(a.name)===nz(SHEET)))){
    if(nz(s.name)===nz('طريقة التعبئة'))continue;
    for(let h=0;h<Math.min(10,s.rows.length);h++){
      const m=header(s.rows[h]); if(!m)continue; const good=[], bad=[];
      for(let r=h+1;r<s.rows.length;r++){
        const row=s.rows[r]||[], c={type:row[m.type],text:row[m.text],ans:row[m.ans],pts:row[m.pts],opts:Array.from({length:8},(_,i)=>m.opts[i]==null?undefined:row[m.opts[i]])};
        if(!c.text&&!c.ans&&!c.opts.some(Boolean))continue;                                  // صف فارغ أو فيه النوع والدرجة فقط
        const x=question(c,types,QT); if(x.q)good.push(x.q); else bad.push({row:r+1,err:x.err,text:c.text?c.text.v:''});
      }
      return {good,bad};
    }
  }
  return null;
}
function toMs(c,end){
  let y,mo,d,h=null,mi=0;
  if(c.n!=null&&!c.d&&c.n<20000)return NaN;
  if(c.n!=null){ const day=Math.floor(c.n+1e-9), m=Math.round((c.n-day)*1440), t=new Date(Date.UTC(1899,11,30)+day*864e5); y=t.getUTCFullYear(); mo=t.getUTCMonth()+1; d=t.getUTCDate(); if(m>0){ h=Math.floor(m/60); mi=m%60; } }
  else {
    const m=digits(c.v).replace(/[\u200e\u200f]/g,'').trim().match(/^(\d{1,4})[\/\-.](\d{1,2})[\/\-.](\d{1,4})(?:[\sT،,]+(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*(ص|م|am|pm|صباحا|صباحاً|مساء|مساءً)?)?$/i); if(!m)return NaN;
    [y,mo,d]=m[1].length===4?[+m[1],+m[2],+m[3]]:[+m[3],+m[2],+m[1]];
    if(m[4]!=null){ h=+m[4]; mi=+(m[5]||0); const p=(m[6]||'').toLowerCase(); if(p&&h>12)return NaN; if(/^(م|pm|مس)/.test(p)&&h<12)h+=12; if(/^(ص|am)/.test(p)&&h===12)h=0; }
  }
  if(h==null){ h=end?23:0; mi=end?59:0; }                                                   // تاريخ بلا وقت: البداية أول اليوم والنهاية آخره
  const t=new Date(y,mo-1,d,h,mi); return y>=2020&&y<=2100&&t.getMonth()===mo-1&&t.getDate()===d&&h<24&&mi<60?t.getTime():NaN;
}
function parseSets(book,kind){
  const s=book.find(x=>nz(x.name)===nz(SETS)), out=[], bad=[]; if(!s)return {out,bad};
  FORM[kind].set.forEach(f=>{
    const row=s.rows.find(r=>r&&r[0]&&nz(r[0].v)===nz(f[0])), c=row&&row[1]; if(!c)return; let v, show=c.v, e='';
    if(f[1]==='text'){ v=c.v; if(c.d||c.bad)e='قيمة غير صالحة'; else if(v.length>f[4])e=`أطول من ${f[4]} حرف`; }
    else if(f[1]==='int'){ v=c.d?NaN:num(c.v); if(!(v>=1&&v<=f[4]&&v===Math.floor(v)))e=`رقم صحيح من 1 إلى ${f[4]}`; show=v; }
    else if(f[1]==='yes'){ const t=nz(c.v); v=YES.map(nz).includes(t)?true:NO.map(nz).includes(t)?false:null; if(v==null)e='اكتب نعم أو لا'; show=v?'نعم':'لا'; }
    else if(f[1]==='pick'){ const o=f[4].find(x=>nz(x[1])===nz(c.v)); if(o)v=o[0]; else e='اختر من القائمة'; }
    else { v=toMs(c,f[2]!=='lxXo'); if(isNaN(v))e='اكتبه مثل 2027/01/20 08:00'; else { const d=new Date(v); v=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; show=v.replace('T',' ').replace(/-/g,'/'); } }
    if(e)bad.push({row:f[0],err:`${e} (المكتوب: ${c.d?'تاريخ':c.v})`}); else out.push({name:f[0],id:f[2],v,show:String(show),yes:f[1]==='yes'});
  });
  const on=id=>out.find(x=>x.id===id&&x.v===true); if(on('lxAl')&&on('lxAk')){ bad.push({row:'إظهار الإجابات الصحيحة بعد الموعد',err:'لا يجتمع مع قبول التسليم بعد الموعد'}); out.splice(out.indexOf(on('lxAk')),1); }
  return {out,bad};
}
const val=e=>e.type==='checkbox'?e.checked:e.value;
window.XQ={MAXQ,letters:AL,parse:(book,kind,QT)=>{ const q=parseQs(book,FORM[kind].types,QT); return {qs:q,sets:parseSets(book,kind)}; },
  async read(file,kind,QT){ const r=XQ.parse(await XL.read(file),kind,QT); if(!r.qs&&!r.sets.out.length)throw new Error('لم نجد جدول الأسئلة في الملف. نزّل القالب وانسخ أسئلتك إليه'); r.qs=r.qs||{good:[],bad:[]};
    r.sets.out=r.sets.out.filter(x=>{ const e=document.getElementById(x.id); return e&&String(val(e))!==String(x.v); }); return r; },
  apply(list){ list.forEach(x=>{ const e=document.getElementById(x.id); if(!e)return; if(x.yes)e.checked=x.v; else e.value=x.v; if(e.onchange)e.onchange(); }); },
  template(kind,QT){ XL.save(FORM[kind].file+'.xlsx',sheets(kind,QT,[],null)); },
  export(kind,QT,qs){ const vals=FORM[kind].set.map(f=>{ const e=document.getElementById(f[2]), v=e?val(e):''; return f[1]==='yes'?(v?'نعم':'لا'):f[1]==='date'?(v?new Date(v).getTime():''):f[1]==='int'?(Number(v)||''):f[1]==='pick'?(f[4].find(x=>x[0]===v)||[])[1]:v; });
    const t=String(vals[0]||'').replace(/[\\/:*?"<>|\n]+/g,' ').trim().slice(0,60); XL.save((t||'أسئلة-'+FORM[kind].title)+'.xlsx',sheets(kind,QT,qs,vals)); }};
})();
