/* ⭐ زر اللغة كان يطفو فوق المحتوى ويغطّي عناوين الصفحات — ننقله داخل الشريط العلوي */
(function(){
  function place(){
    var w=document.getElementById('txWidget'), tr=document.querySelector('.tb-right');
    if(!w||!tr||w.dataset.placed)return;
    w.dataset.placed='1';
    w.classList.add('tb-sm-hide');   // على الجوال: اللغة داخل «حسابي»
    w.style.position='relative'; w.style.top=''; w.style.left=''; w.style.right=''; w.style.zIndex='60';
    w.style.display='flex'; w.style.alignItems='center';
    var m=document.getElementById('txMenu');
    if(m){ m.style.position='absolute'; m.style.top='46px'; m.style.insetInlineStart='0'; m.style.marginBottom='0'; }
    var b=document.getElementById('txBtn');
    if(b){ b.style.width='38px'; b.style.height='38px'; b.style.fontSize='17px'; b.style.flex='0 0 auto'; }
    tr.insertBefore(w, tr.firstChild);
  }
  if(document.readyState!=='loading')place(); else document.addEventListener('DOMContentLoaded',place);
})();


/* ═════════ اللغة الإنجليزية ═════════
   القاموس كله في 14-english.js ويُحمَّل عند الحاجة. الترتيب: نص مطابق ← تاريخ ووقت ←
   جملة فيها متغيّرات ← أجزاء يفصلها · أو — أو نقطتان. وما لا يعرفه القاموس
   (اسم مقرر جديد أو خبر) يُترجم آلياً، ولا تُترجم أجزاء الجمل وحدها أبداً. */
let currentLang = 'ar';
const isArabicText=s=>/[\u0621-\u064a]/.test(s);
const EN_LEAD=/^[^\p{L}\p{N}{(«“\[]+/u, EN_TAIL=/[^\p{L}\p{N}})»”%\]؟?!]+$/u;
const EN_WORDS={'الأحد':'Sunday','الاثنين':'Monday','الإثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','السبت':'Saturday',
  'يناير':'January','فبراير':'February','مارس':'March','أبريل':'April','إبريل':'April','مايو':'May','يونيو':'June','يوليو':'July','أغسطس':'August','سبتمبر':'September','أكتوبر':'October','نوفمبر':'November','ديسمبر':'December',
  'محرم':'Muharram','صفر':'Safar','ربيع الأول':'Rabi I','ربيع الآخر':'Rabi II','جمادى الأولى':'Jumada I','جمادى الآخرة':'Jumada II','رجب':'Rajab','شعبان':'Shaban','رمضان':'Ramadan','شوال':'Shawwal','ذو القعدة':'Dhul Qadah','ذو الحجة':'Dhul Hijjah',
  'ص':'AM','م':'PM','صباحاً':'AM','مساءً':'PM','هـ':'AH','اليوم':'Today','غداً':'Tomorrow','أمس':'Yesterday'};
const EN_DATE=new RegExp('(?<![\\u0621-\\u0652])('+Object.keys(EN_WORDS).sort((a,b)=>b.length-a.length).join('|')+')(?![\\u0621-\\u0652])','g');
/* معدود منفصل عن رقمه بوسم: <b>3</b> متدرب */
const EN_COUNT={'متدرب':'trainee/trainees','مدرب':'trainer/trainers','مقرر':'course/courses','مادة':'course/courses','شعبة':'section/sections','حصة':'class/classes','يوم':'day/days','ساعة':'hour/hours','طلب':'request/requests','درجة':'mark/marks','سؤال':'question/questions','حالة':'case/cases','بند':'item/items','رسالة':'email/emails','عضو':'member/members','تخصص':'major/majors','سجل':'record/records','صف':'row/rows','خرّيج':'graduate/graduates','دقيقة':'minute/minutes','ملف':'file/files'};
let _enUnknown=new Set(), _enTpl=[], _enCache=new Map(), _enReady=null;
function enDigits(s){ return s.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/٪/g,'%').replace(/٫/g,'.'); }
function enPunct(s){ return s.replace(/،/g,',').replace(/؛/g,';').replace(/؟/g,'?').replace(/٪/g,'%').replace(/(\d)\s*هـ/g,'$1 AH').replace(/«/g,'“').replace(/»/g,'”').replace(/←/g,'→').replace(/‹/g,'›'); }
function enPlural(s,n){ const [a,b]=s.split('/'); return n===1?a:b; }
function enFill(out,args){
  let i=0;
  out=out.replace(/\[(\d):([^\]\/]+\/[^\]]+)\]/g,(m,k,w)=>enPlural(w,parseFloat(enDigits(args[k-1]||'').replace(/,/g,''))));
  return out.replace(/\{(\d?)\}/g,(m,k)=>args[k?k-1:i++]||'').replace(/ {2,}/g,' ').trim();
}
function enPrepare(dict){
  _enCache=new Map(); _enTpl=[];
  const esc_=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  for(const k in dict){
    if(!/\{n?\}/.test(k))continue;
    const lit=k.replace(/\{n?\}/g,'').replace(/[^\u0621-\u064a]/g,'').length; if(lit<1)continue;
    const src=esc_(k).replace(/ /g,'\\s+');
    /* عبارة قصيرة جداً مثل «{} يوم» لا تقبل إلا رقماً، حتى لا تبتلع جملة كاملة */
    const num='([\\d٠-٩][\\d٠-٩.,/٫٪%:]*)', par='(\\(?[\\d٠-٩]+\\)?)', any='(.{0,160}?)', only=/^\{\}\s*[^\s{}]+$/.test(k);
    _enTpl.push({re:new RegExp('^'+src.replace(/\\\{(n?)\\\}/g,(m,n)=>n?par:only?num:any)+'$','u'),to:dict[k],lit,len:k.length});
  }
  _enTpl.sort((a,b)=>b.lit-a.lit||b.len-a.len);
}
function enLoad(){
  if(_enReady)return _enReady;
  return _enReady=new Promise((ok,no)=>{
    const tag=document.getElementById('enDict'), s=document.createElement('script');
    s.src=(tag&&tag.getAttribute('data-src'))||'14-english.js';
    s.onload=()=>{ enPrepare(window.EN_UI||{}); ok(); };
    s.onerror=()=>{ _enReady=null; s.remove(); no(new Error('dict')); };
    document.head.appendChild(s);
  });
}
/* اسم شخص أو رمز مقرر (101 الكت): يبقى كما هو ولا يعطّل ترجمة بقية السطر */
const EN_CODE=/^(?:\d{2,4}\s*[\u0621-\u064a]{2,5}|[\u0621-\u064a]{2,5}\s*\d{2,4})(?:-\d+)?$/;
function enAsIs(s){ return EN_CODE.test(s.trim())||mtPrivate(s); }
/* يعزل الاسم العربي داخل السطر الإنجليزي حتى لا يقلب ترتيب ما حوله */
function enIso(s){ return s.replace(/^(\s*)([^]*?)(\s*)$/,'$1\u2068$2\u2069$3'); }
function enArg(a){
  if(!isArabicText(a))return enPunct(enDigits(a));
  const t=a.trim(), r=enLookup(t); if(r===null&&!enAsIs(t))_enUnknown.add(t);
  return a.replace(t,()=>r===null?enIso(enDigits(t)):r);
}
function enLookup(text){
  if(_enCache.has(text))return _enCache.get(text);
  _enCache.set(text,null);                         // يمنع الدوران
  const r=enCompute(text); if(_enCache.size>6000)_enCache.clear(); _enCache.set(text,r); return r;
}
function enCompute(text){
  const dict=window.EN_UI||{}, has=k=>Object.prototype.hasOwnProperty.call(dict,k);
  const flat=text.replace(/\s+/g,' ').trim();
  const lead=(flat.match(EN_LEAD)||[''])[0], rest=flat.slice(lead.length), tail=(rest.match(EN_TAIL)||[''])[0], core=tail?rest.slice(0,-tail.length):rest;
  const wrap=s=>enPunct(lead)+s+enPunct(tail.replace(/[\u064b-\u0652]/g,''));
  if(!core)return null;
  if(has(core))return wrap(dict[core]);
  if(MT_CACHE[flat]!==undefined)return MT_CACHE[flat];
  const dated=core.replace(EN_DATE,m=>EN_WORDS[m]);
  if(!isArabicText(dated))return wrap(enPunct(enDigits(dated)).replace(/(\d)AH\b/g,'$1 AH'));
  /* قد تنطبق قوالب عدة، فنأخذ ما يترك أقل قدر من العربية */
  let best=null,left=1e9,tried=0;
  if(core.length<700)for(const t of _enTpl){
    const m=core.match(t.re); if(!m)continue;
    const args=m.slice(1).map(x=>x||'');
    /* متغيّر طويل بالعربية لا نعرفه يعني أن القالب ليس لهذه الجملة */
    if(args.some(x=>x.length>70&&isArabicText(x)&&enLookup(x.trim())===null))continue;
    const out=enFill(t.to,args.map(enArg)), ar=out.replace(/[^\u0621-\u064a]/g,'').length;
    if(ar<left){ best=out; left=ar; }
    if(!left||++tried>7)break;
  }
  if(best!==null)return wrap(best);
  const parts=core.split(/(\s+[·|—–-]\s+|\s*[←→]\s*|:\s+|،\s+|؛\s+|\s*\/\s*|\s*[()«»]\s*|\.\s+|[؟!]\s+|\s+(?=\d+[%٪]?$))/);
  if(parts.length>1){
    let known=0,unknown=0; const done=[];
    for(let i=0;i<parts.length;i++){
      const p=parts[i]||'';
      if(i%2||!isArabicText(p)){ done.push(enPunct(enDigits(p))); continue; }
      const r=enLookup(p);
      if(r!==null){ known++; done.push(r); } else if(enAsIs(p))done.push(enIso(p));
      else if(p.length<45){ _enUnknown.add(p.trim()); unknown++; done.push(enIso(p)); } else return null;
    }
    if(known>unknown||(known&&!unknown))return wrap(done.join(''));
  }
  return null;
}
function txText(txt){ return currentLang==='en'&&isArabicText(txt)?enLookup(txt):null; }

/* ما لا يعرفه القاموس: ترجمة آلية تُحفظ على الجهاز */
const MT_KEY='bla_mt_v2', MT_CACHE={};
try{ LS.removeItem('bla_mt_cache'); Object.assign(MT_CACHE,JSON.parse(LS.getItem(MT_KEY)||'{}')); }catch(e){}
let _mtSaveT=null;
function mtSave(){ if(_mtSaveT)return; _mtSaveT=setTimeout(()=>{_mtSaveT=null;try{LS.setItem(MT_KEY,JSON.stringify(MT_CACHE));}catch(e){}},1200); }
/* 🔒 خدمة الترجمة خارجية: لا يُرسل إليها اسم متدرب أو موظف ولا نصّ طلبٍ كتبه
   صاحبه — تبقى كما هي بالعربية. كان الوضع الإنجليزي يرسل أسماء الكشف كاملة. */
let _mtPriv=null,_mtPrivAt=0;
function mtPrivate(text){
  if(!_mtPriv||Date.now()-_mtPrivAt>5000){
    _mtPrivAt=Date.now(); _mtPriv={names:new Set(),texts:new Set()};
    const nm=v=>{ const w=String(v||'').trim().split(/\s+/); if(w.length>1)_mtPriv.names.add(w.slice(0,2).join(' ')); };
    [students,graduates,trainersDB,adminsDB].forEach(l=>(l||[]).forEach(x=>{nm(x.name);nm(x.trainer);}));
    [allCourses,courses].forEach(l=>(l||[]).forEach(x=>{nm(x.sname);nm(x.trainer);}));
    (requests||[]).forEach(x=>{nm(x.sname);nm(x.targetName);nm(x.assignedTo);[x.details,x.notes].forEach(t=>{t=String(t||'').trim(); if(t.length>3)_mtPriv.texts.add(t);});});
    (lessonPreps||[]).forEach(x=>nm(x.tname)); if(user)nm(user.name);
  }
  const t=String(text).replace(/\s+/g,' ').trim();
  if(user&&t===String(user.name||'').trim().split(/\s+/)[0])return true;
  for(const n of _mtPriv.names)if(t.indexOf(n)>-1)return true;
  for(const x of _mtPriv.texts)if(t.indexOf(x)>-1||(t.length>12&&x.indexOf(t.replace(/…$/,''))>-1))return true;
  return false;
}
async function mtFetch(text){
  if(MT_CACHE[text]!==undefined)return MT_CACHE[text];
  if(mtPrivate(text))return null;
  try{
    const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q='+encodeURIComponent(text));
    if(r.ok){const j=await r.json();const out=((j&&j[0])||[]).map(s=>(s&&s[0])||'').join('').trim();if(out){MT_CACHE[text]=out.charAt(0).toUpperCase()+out.slice(1);mtSave();return MT_CACHE[text];}}
  }catch(e){}
  return null;
}

/* العُقد المترجمة: نحفظ الأصل العربي لنعيده، وما كتبناه لنعرف إن غيّره التطبيق بعدنا */
const TX_ATTRS=['placeholder','title','aria-label','data-l','alt'], TX_SEL=TX_ATTRS.map(a=>'['+a+']').join(',');
const _tx=new Map();                    // عقدة ← {t:{o,n}, placeholder:{o,n}…}
function txGet(node,slot){ return slot==='t'?node.nodeValue:node.getAttribute(slot); }
function txPut(node,slot,en){
  const cur=txGet(node,slot); if(cur===en)return;
  let e=_tx.get(node); if(!e)_tx.set(node,e={});
  e[slot]={o:cur,n:en};
  if(slot==='t')node.nodeValue=en; else node.setAttribute(slot,en);
}
const _mtQueue=new Map(); let _mtTimer=null,_mtRunning=false;
function mtQueue(text,node,slot){
  if(!_mtQueue.has(text))_mtQueue.set(text,[]);
  _mtQueue.get(text).push([node,slot]);
  if(!_mtTimer&&!_mtRunning)_mtTimer=setTimeout(mtProcess,200);
}
async function mtProcess(){
  _mtTimer=null; _mtRunning=true;
  try{
    const items=[..._mtQueue.entries()]; _mtQueue.clear();
    const one=async([text,at])=>{
      const en=currentLang==='en'?await mtFetch(text):null;
      if(!en||currentLang!=='en')return;
      _enCache.clear(); _enUnknown.delete(text);
      at.forEach(([n,s])=>{ const e=_tx.get(n), x=e&&e[s];
        if(x&&txGet(n,s)===x.n){ if(s==='t')n.nodeValue=x.o; else n.setAttribute(s,x.o); }
        txOne(n,s); });
    };
    for(let i=0;i<items.length;i+=6)await Promise.all(items.slice(i,i+6).map(one));
  }finally{ _mtRunning=false; if(_mtQueue.size)_mtTimer=setTimeout(mtProcess,200); }
}
function txOne(node,slot){
  const raw=txGet(node,slot); if(!raw)return;
  const was=_tx.get(node); if(was&&was[slot]&&was[slot].n===raw)return;      // كتابتنا نحن، لا تغيير جديد
  if(!isArabicText(raw)){ if(slot==='t'&&raw.indexOf('←')>-1&&!node.parentElement.closest('textarea,script,.lx-text'))txPut(node,slot,raw.replace(/←/g,'→')); return; }
  const el=slot==='t'?node.parentElement:node; if(!el)return;
  const txt=raw.trim();
  let en=null;
  if(slot==='t'){
    /* ما في الحقول بيانات لا واجهة: ترجمة نصّ الحقل أو قيمة الخيار كانت تُحفظ
       في الشيت بالإنجليزية بدل العربية. */
    if(el.closest('textarea,script,style,[contenteditable="true"],.lx-text,.lx-ro,.lx-stat'))return;
    if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',txt);
    const w=txt.match(/^([\u0621-\u0652]+)(?![\u0621-\u0652])/), c=w&&EN_COUNT[w[1]];
    if(c){
      const p=node.previousSibling||(el.tagName!=='TD'&&el.tagName!=='TH'&&el.previousSibling), before=p&&p.textContent&&p.textContent.trim().match(/([\d٠-٩][\d٠-٩,]*)$/);
      if(before){ const rest=txt.slice(w[1].length), r=rest.trim()&&isArabicText(rest)?enLookup(rest):enPunct(enDigits(rest));
        if(enLookup(txt)===null||!rest.trim())if(r!==null)en=enPlural(c,+enDigits(before[1]).replace(/,/g,''))+(r&&!/^\s/.test(r)&&/^\s/.test(rest)?' ':'')+r; }
    }
  }
  if(txt==='خطأ'&&el.closest('.lx-tf,.lx-tgl'))en='False';
  if(en===null)en=enLookup(txt);
  const open=!el.closest('[data-notx]');
  if(en!==null){
    if(slot==='t'&&/^(H[1-4]|BUTTON|TH|LABEL|OPTION)$/.test(el.tagName)&&node===el.firstChild)en=en.replace(/^→/,'←').replace(/^[a-z]/,c=>c.toUpperCase());
    if(en!==txt)txPut(node,slot,raw.replace(txt,()=>en));
    if(open&&isArabicText(en))_enUnknown.forEach(u=>{ if(en.indexOf(u)>-1&&enWorth(u))mtQueue(u,node,slot); });
    return;
  }
  /* 🔒 كلام المستخدمين لا يُرسل لخدمة الترجمة، ولا كلمة وحيدة: ترجمتها بلا سياق تخطئ */
  if(open&&enWorth(txt))mtQueue(txt,node,slot);
}
function enWorth(s){ return !enAsIs(s)&&s.replace(/[^\u0621-\u064a]/g,'').length>3; }
function handleTextNode(node){ txOne(node,'t'); }
function translateNode(root){
  if(currentLang!=='en'||!root)return;
  if(root.nodeType===3)return txOne(root,'t');
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), nodes=[];
  let n; while(n=walker.nextNode())nodes.push(n);
  nodes.forEach(x=>txOne(x,'t'));
  const els=root.querySelectorAll?[...root.querySelectorAll(TX_SEL)]:[]; if(root.matches&&root.matches(TX_SEL))els.push(root);
  els.forEach(el=>TX_ATTRS.forEach(a=>{ if(el.hasAttribute(a))txOne(el,a); }));
}
function restoreArabic(){
  _tx.forEach((e,node)=>{ for(const s in e)try{ if(txGet(node,s)===e[s].n){ if(s==='t')node.nodeValue=e[s].o; else node.setAttribute(s,e[s].o); } }catch(_){} });
  _tx.clear(); _mtQueue.clear();
}
let _txObserver=null;
function startTxObserver(){
  if(_txObserver)return;
  _txObserver=new MutationObserver(muts=>{
    if(currentLang!=='en')return;
    muts.forEach(m=>{
      if(m.type==='attributes')txOne(m.target,m.attributeName);
      else if(m.type==='characterData')txOne(m.target,'t');
      else m.addedNodes.forEach(nd=>{ if(nd.nodeType===1||nd.nodeType===3)translateNode(nd); });
    });
    /* لا نحتفظ بعقد صفحات أُغلقت */
    if(_tx.size>4000)_tx.forEach((e,node)=>{ if(!node.isConnected)_tx.delete(node); });
  });
  _txObserver.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:TX_ATTRS});
}
/* رسائل المتصفح (تأكيد وتنبيه) خارج الصفحة فلا يراها المراقب */
['confirm','alert','prompt'].forEach(k=>{
  const native=window[k]; if(typeof native!=='function')return;
  window[k]=function(msg,...rest){
    let m=msg;
    if(currentLang==='en'&&isArabicText(String(msg))){
      const s=String(msg), whole=enLookup(s);
      m=whole!==null?whole:s.split('\n').map(l=>{ const r=isArabicText(l)?enLookup(l):null; return r===null?l:r; }).join('\n');
    }
    return native.call(window,m,...rest);
  };
});
async function translateTo(lang){
  const menu=document.getElementById('txMenu');if(menu)menu.style.display='none';
  if(lang==='en'){
    try{ await enLoad(); }
    catch(e){ showToast('تعذّر الاتصال — حاول مرة أخرى','e'); return; }
  }
  const was=currentLang; currentLang=lang;
  document.documentElement.dir = lang==='en' ? 'ltr' : 'rtl';
  document.documentElement.lang = lang;
  document.body.classList.toggle('lang-en', lang==='en');
  LS.setItem('bla_lang', lang);
  const btn=document.getElementById('txBtn');
  if(btn){btn.innerHTML = lang==='en' ? '🇸🇦' : '🌐';btn.style.background='rgba(13,29,48,0.95)';btn.style.borderColor='rgba(100,160,220,0.25)';}
  if(lang==='en'){ startTxObserver(); translateNode(document.body); }
  else if(was==='en'){
    // ⭐ العودة للعربية: استرجاع كل النصوص الأصلية المحفوظة
    restoreArabic();
    try{if(typeof user !== 'undefined' && user && typeof showApp === 'function') showApp();}catch(e){}
  }
}

document.addEventListener('DOMContentLoaded',()=>{ if(LS.getItem('bla_lang')==='en')translateTo('en'); });

function toggleTx(){
  const m=document.getElementById('txMenu');
  const b=document.getElementById('txBtn');
  if(m.style.display==='none'||!m.style.display){
    m.style.display='block';
    /* 🐞 القائمة كانت داخل .topbar: ارتفاعه ٧٠px وفيه overflow:hidden
       و backdrop-filter — والأخير يجعله «كتلة احتواء» حتى للعناصر
       الثابتة، فتُقصّ القائمة بالكامل: تُفتح فعلاً ولا يُرى منها شيء.
       ننقلها إلى body ونحسب موضعها من الزر، فلا يقصّها أي أب. */
    try{
      if(m.parentElement!==document.body)document.body.appendChild(m);
      m.style.position='fixed'; m.style.margin='0'; m.style.zIndex='10050';
      m.style.insetInlineStart=''; m.style.right='';
      const r=b.getBoundingClientRect(), W=m.offsetWidth||170;
      m.style.top=Math.round(Math.min(r.bottom+8, window.innerHeight-m.offsetHeight-10))+'px';
      m.style.left=Math.round(Math.max(10,Math.min(r.left+r.width/2-W/2, window.innerWidth-W-10)))+'px';
    }catch(_){}
    b.style.background='color-mix(in srgb,var(--brand-1) 30%,transparent)';
    b.innerHTML='✕';
  }else{
    m.style.display='none';
    b.style.background='rgba(13,29,48,0.95)';
    b.innerHTML= currentLang==='en'?'🇸🇦':'🌐';
  }
}
document.addEventListener('click',function(e){
  const w=document.getElementById('txWidget'), m=document.getElementById('txMenu');
  // القائمة صارت في body، فلا بد من استثنائها صراحةً وإلا أُغلقت فور فتحها
  if(w&&!w.contains(e.target)&&m&&!m.contains(e.target)){
    m.style.display='none';
    const b=document.getElementById('txBtn');
    if(b) b.innerHTML=currentLang==='en'?'🇸🇦':'🌐';
  }
});
window.addEventListener('resize',function(){
  const m=document.getElementById('txMenu');
  if(m&&m.style.display==='block'){ m.style.display='none';
    const b=document.getElementById('txBtn'); if(b)b.innerHTML=currentLang==='en'?'🇸🇦':'🌐'; }
});
