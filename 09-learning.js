/* ============================================================================
 *  🎓 09-learning.js — المجتمع · القروبات · الواجبات · الاختبارات
 *  الخادم: backend/06_Learning.gs — كل الصلاحيات والتصحيح هناك، وهنا العرض فقط.
 *  كل النوافذ تُضاف إلى body لا إلى mcontent، فلا يمسحها التحديث التلقائي.
 *  data-notx يمنع إرسال كلام المستخدمين إلى خدمة الترجمة الآلية.
 * ============================================================================ */
(function(){
'use strict';
const S={skew:0, setup:false, home:null, tab:'all', scope:'all', feeds:{}, groups:null, canCreate:false, open:{}, drafts:{}, up:{}, assigns:null, exams:null, secs:[], at:{}, err:{}, q:'', ed:null, ex:null};
const MAX_FILE=8*1024*1024, ACCEPT='.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,.png,.jpg,.jpeg,.gif,.webp,.mp3,.m4a,.mp4,.dwg,.dxf,.ino,.py,.c,.cpp,.java';
const ROLE={s:'متدرب',t:'مدرب',a:'إدارة'};
const $=id=>document.getElementById(id);
const now=()=>Date.now()+S.skew;
const isS=()=>user&&user.role==='s', isT=()=>!!user&&user.role==='t';

/* ═════════ الاتصال ═════════ */
async function call(action,payload,ms){
  const body=Object.assign({cid:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)},payload,{token:SESSION.token,action});
  let r;
  try{ r=await postJSONRead(SCRIPT_URL,body,ms||30000); }
  catch(e){
    /* نفس cid في الإعادة، فلا يتكرّر المنشور أو التسليم إن كان الأول قد وصل */
    const data=Object.assign({},body); delete data.token; delete data.action;
    const js=JSON.stringify(data);
    if(encodeURIComponent(js).length>JSONP_MAX_DATA)throw new Error('تعذّر الاتصال بالخادم — تحقّق من الإنترنت وأعد المحاولة');
    try{ r=await jsonpTo(SCRIPT_URL,{token:SESSION.token,action,data:js},ms||30000); }
    catch(_){ throw new Error('تعذّر الاتصال بالخادم — تحقّق من الإنترنت وأعد المحاولة'); }
  }
  /* خادمٌ بلا وحدة التعلّم يردّ بصيغته القديمة: لا now فيها */
  if(!r||!r.now||r.code==='setup'){ S.setup=true; const e=new Error('هذه الخدمة غير متاحة حالياً'); e.code='setup'; throw e; }
  S.setup=false; S.skew=r.now-Date.now();
  if(r.status!=='ok'){ const e=new Error(r.msg||'تعذّر تنفيذ الطلب'); e.code=r.code; throw e; }
  return r;
}
/* زرٌّ يُقفل أثناء التنفيذ ويُظهر الخطأ */
async function run(btn,fn){
  if(btn){ if(btn.disabled)return; btn.disabled=true; btn.classList.add('lx-busy'); }
  try{ return await fn(); }
  catch(e){ showToast(e.message||'حدث خطأ','e'); }
  finally{ if(btn){ btn.disabled=false; btn.classList.remove('lx-busy'); } }
}

/* ═════════ أدوات العرض ═════════ */
const pad=n=>String(n).padStart(2,'0');
function when(ms){
  if(!ms)return '—'; const d=new Date(ms), h=d.getHours();
  return `${d.getDate()} ${AR_MONTHS_[d.getMonth()+1]} · ${h%12||12}:${pad(d.getMinutes())} ${h<12?'ص':'م'}`;
}
function ago(ms){
  const m=Math.floor((now()-ms)/60000);
  if(m<1)return 'الآن'; if(m<60)return `قبل ${m} د`; if(m<1440)return `قبل ${Math.floor(m/60)} س`; if(m<10080)return `قبل ${Math.floor(m/1440)} ي`; return when(ms);
}
function left(ms){
  const m=Math.floor((ms-now())/60000); if(m<0)return 'انتهى الموعد';
  if(m<60)return `باقي ${m} دقيقة`; if(m<2880)return `باقي ${Math.floor(m/60)} ساعة`; return `باقي ${Math.floor(m/1440)} يوم`;
}
const toLocal=ms=>{ if(!ms)return ''; const d=new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fromLocal=v=>v?new Date(v).getTime():0;
const chip=(t,c)=>`<span class="lx-chip ${c||''}">${t}</span>`;
const empty=(i,t,b)=>`<div class="empty"><div class="empty-icon">${i}</div>${t}${b?`<div style="margin-top:14px">${b}</div>`:''}</div>`;
const loading=()=>`<div class="lx-skel"></div><div class="lx-skel"></div>`;
/* نصّ المستخدم: يُهرَّب ثم تُحوَّل الروابط الصريحة فقط */
function rich(t){ return esc(t).replace(/https?:&#x2F;&#x2F;(?:(?!&quot;|&#x27;|&lt;|&gt;|&#x60;)[^\s])+/g,m=>`<a href="${m}" target="_blank" rel="noopener noreferrer nofollow">${m}</a>`); }
const ut=(t,cls)=>`<div class="lx-text ${cls||''}" data-notx dir="auto">${rich(t)}</div>`;
function errBox(e,retry){
  if(e.code==='setup')return empty('🔌',user.role==='a'?'هذه الخدمة تنتظر تفعيلها على الخادم<div style="font-size:12px;margin-top:8px">انشر نسخة Code.gs المحدّثة في Apps Script</div>':'هذه الخدمة غير متاحة حالياً');
  return empty('⚠️',esc(e.message),`<button class="btn btn-b btn-sm" onclick="${retry}">🔄 إعادة المحاولة</button>`);
}
function modal(title,body,foot,cls){
  const ov=document.createElement('div'); ov.className='modal-overlay lx-ov';
  ov.innerHTML=`<div class="modal mlist lx-modal ${cls||''}" role="dialog" aria-modal="true"><div class="modal-title"><span data-notx>${title}</span><button class="modal-close" aria-label="إغلاق">✕</button></div>
    <div class="modal-body">${body}</div>${foot?`<div class="btn-row lx-foot">${foot}</div>`:''}</div>`;
  const close=()=>{ if(ov._dirty&&!confirm('لديك تغييرات لم تُحفظ. هل تريد الإغلاق؟'))return; ov.remove(); };
  ov.querySelector('.modal-close').onclick=close;
  ov.addEventListener('input',()=>{ov._dirty=true;});
  ov.addEventListener('keydown',e=>{ if(e.key==='Escape')close(); });
  document.body.appendChild(ov);
  setTimeout(()=>{ const f=ov.querySelector('.modal-body input:not([type=file]):not([type=checkbox]),.modal-body textarea'); if(f&&!ov.contains(document.activeElement)&&matchMedia('(min-width:769px)').matches)f.focus(); },60);
  return ov;
}
function ask(msg,label){
  return new Promise(res=>{
    const ov=modal('تأكيد',`<div style="line-height:1.9">${esc(msg)}</div>`,`<button class="btn btn-r" data-y>${esc(label)}</button><button class="btn btn-out" data-n>إلغاء</button>`,'lx-sm');
    const end=v=>{ov.remove();res(v);};
    ov.querySelector('[data-y]').onclick=()=>end(true); ov.querySelector('[data-n]').onclick=()=>end(false); ov.querySelector('.modal-close').onclick=()=>end(false);
  });
}
const fld=(l,inner,hint)=>`<div class="mform-group"><label>${l}</label>${inner}${hint?`<div class="lx-hint">${hint}</div>`:''}</div>`;
const tgl=(id,l,on)=>`<label class="lx-tgl"><input type="checkbox" id="${id}" ${on?'checked':''}><span>${l}</span></label>`;
/* إعادة رسم جزء الصفحة إن كانت ما زالت معروضة */
function paint(pg){
  const h=$('lx-'+pg); if(!h)return;
  const a=document.activeElement, keep=a&&h.contains(a)&&a.id?{id:a.id,s:a.selectionStart,e:a.selectionEnd}:null;
  h.innerHTML=VIEW[pg]();
  if(keep&&$(keep.id)){ const n=$(keep.id); n.focus(); try{n.setSelectionRange(keep.s,keep.e);}catch(_){} }
  if(currentLang==='en')translateNode(h);
}
function page(pg){
  setTimeout(()=>load(pg),0);
  return `<div id="lx-${pg}" class="lx">${VIEW[pg]()}</div>`;
}
async function load(pg,force){
  const k=pg==='community'?(S.tab==='groups'&&!S.scope?'groups':'feed:'+S.scope):pg;
  if(!force&&Date.now()-(S.at[k]||0)<20000)return;
  S.at[k]=Date.now();
  try{
    if(k==='groups'){ const r=await call('lmsGroups'); S.groups=r.groups; S.canCreate=r.canCreate; }
    else if(pg==='community'){ const sc=S.scope; S.feeds[sc]=await call('lmsFeed',{scope:sc}); }
    else { const r=await call(pg==='exams'?'lmsExams':'lmsAssigns'); S[pg]=r.items; if(!isS())S.secs=r.secs; }
    delete S.err[k];
  }catch(e){ S.err[k]=e; S.at[k]=0; }
  paint(pg);
}
const reload=pg=>load(pg,true);

/* ═════════ الملفات ═════════ */
const kb=b=>b<1048576?Math.max(1,Math.round(b/1024))+' ك.ب':(b/1048576).toFixed(1)+' م.ب';
const fic=f=>/^image\//.test(f.mime)?'🖼️':/pdf$/i.test(f.name)?'📕':/\.(zip|rar)$/i.test(f.name)?'🗜️':/\.(docx?|txt)$/i.test(f.name)?'📘':/\.(xlsx?|csv)$/i.test(f.name)?'📗':/\.pptx?$/i.test(f.name)?'📙':'📎';
const fileList=fs=>(fs&&fs.length)?`<div class="lx-files" data-notx>${fs.map(f=>`<button type="button" class="lx-file" onclick="lx.openFile('${jsq(f.id)}',this)"><span>${fic(f)}</span><b>${esc(f.name)}</b><i>${kb(f.size)}</i></button>`).join('')}</div>`:'';
/* رافع: S.up[key] = الملفات المرفوعة. المكوّن يُرسم بالمفتاح نفسه */
function upBox(key,files){ if(files)S.up[key]=files.slice(); else S.up[key]=S.up[key]||[]; return `<div class="lx-up" id="up-${key}">${upIn(key)}</div>`; }
function upIn(key){
  const fs=S.up[key]||[];
  return `<div class="lx-files" data-notx>${fs.map((f,i)=>`<span class="lx-file ${f.busy?'lx-busy':''}"><span>${f.busy?'⏳':fic(f)}</span><b>${esc(f.name)}</b><i>${kb(f.size)}</i>${f.busy?'':`<button type="button" aria-label="إزالة الملف" onclick="lx.upDel('${key}',${i})">✕</button>`}</span>`).join('')}</div>
    <label class="btn btn-out btn-sm lx-pick">📎 إرفاق ملف<input type="file" multiple accept="${ACCEPT}" onchange="lx.upAdd('${key}',this)"></label>`;
}
const upPaint=key=>{ const h=$('up-'+key); if(h)h.innerHTML=upIn(key); };
const b64=f=>new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(String(r.result).split(',')[1]||''); r.onerror=()=>no(new Error('تعذّرت قراءة الملف')); r.readAsDataURL(f); });
async function sendFile(f){
  if(f.size>MAX_FILE)throw new Error(`«${f.name}» أكبر من 8 ميجابايت`);
  if(!f.size)throw new Error(`«${f.name}» ملف فارغ`);
  return (await call('lmsUpload',{fileName:f.name,mime:f.type,fileData:await b64(f)},120000)).file;
}
async function upAdd(key,inp){
  const list=[...inp.files]; inp.value='';
  for(const f of list){
    const a=S.up[key]=S.up[key]||[];
    if(a.length>=5){ showToast('الحد الأعلى 5 ملفات','w'); break; }
    const slot={name:f.name,size:f.size,mime:f.type,busy:true}; a.push(slot); upPaint(key);
    try{ Object.assign(slot,await sendFile(f)); slot.busy=false; }
    catch(e){ a.splice(a.indexOf(slot),1); showToast(e.message,'e'); }
    upPaint(key);
  }
}
function upIds(key){ const a=S.up[key]||[]; if(a.some(f=>f.busy))throw new Error('انتظر حتى يكتمل رفع الملفات'); return a.map(f=>f.id); }
const BLOBS={};
async function blobUrl(id){
  if(BLOBS[id])return BLOBS[id];
  const r=await call('lmsFile',{id},120000), bin=atob(r.data), u8=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  /* لا يُعرض داخل الصفحة إلا الصور النقطية وPDF — وما عداها تنزيلٌ بنوعٍ محايد */
  const safe=/^image\/(png|jpe?g|gif|webp)$/.test(r.file.mime)||r.file.mime==='application/pdf';
  return (BLOBS[id]={url:URL.createObjectURL(new Blob([u8],{type:safe?r.file.mime:'application/octet-stream'})),name:r.file.name,img:/^image\/(png|jpe?g|gif|webp)$/.test(r.file.mime)});
}
function openFile(id,btn){
  run(btn,async()=>{
    const b=await blobUrl(id);
    if(b.img){
      $('imgViewer')?.remove(); const v=document.createElement('div'); v.className='img-viewer'; v.id='imgViewer';
      v.innerHTML=`<div class="iv-title" data-notx>${esc(b.name)}</div><img src="${b.url}" alt="${escAttr(b.name)}"><div class="iv-bar"><a class="btn btn-out btn-sm" href="${b.url}" download="${escAttr(b.name)}">⬇️ تنزيل</a><button class="btn btn-b btn-sm">✕ إغلاق</button></div>`;
      v.onclick=e=>{ if(e.target===v||e.target.tagName==='BUTTON')v.remove(); }; document.body.appendChild(v); return;
    }
    const a=document.createElement('a'); a.href=b.url; a.download=b.name; document.body.appendChild(a); a.click(); a.remove();
  });
}
const qImg=id=>id?`<img class="lx-qimg" data-fid="${escAttr(id)}" alt="صورة السؤال">`:'';
function loadImgs(root){ root.querySelectorAll('img[data-fid]:not([src])').forEach(im=>blobUrl(im.dataset.fid).then(b=>{im.src=b.url;}).catch(()=>{im.alt='تعذّر تحميل الصورة — أعد فتح الصفحة';})); }

/* ═════════ المجتمع والقروبات ═════════ */
const ava=(n,r)=>`<span class="lx-ava lx-r${r}" aria-hidden="true">${esc((String(n||'؟').trim()[0])||'؟')}</span>`;
function viewCommunity(){
  const tabs=`<div class="lx-tabs" role="tablist"><button role="tab" aria-selected="${S.tab==='all'}" class="${S.tab==='all'?'on':''}" onclick="lx.tab('all')">🌍 المجتمع العام</button><button role="tab" aria-selected="${S.tab==='groups'}" class="${S.tab==='groups'?'on':''}" onclick="lx.tab('groups')">👥 القروبات</button></div>`;
  const head=`<div class="banner"><div><div class="btitle">💬 المجتمع والقروبات</div><div class="bsub">تواصل واسأل وشارك مع زملائك ومدربيك</div></div></div>${tabs}`;
  if(S.tab==='groups'&&!S.scope)return head+viewGroups();
  return head+viewFeed();
}
function viewGroups(){
  if(S.err.groups)return errBox(S.err.groups,"lx.reload('community')");
  if(!S.groups)return loading();
  const g=S.groups, card=x=>`<div class="lx-card lx-grp" ${x.joined||x.mod?`role="button" tabindex="0" onclick="lx.openScope('${jsq(x.scope)}')" onkeydown="if(event.key==='Enter')this.click()"`:''}>
      <span class="lx-gico">${x.kind==='course'?'📚':'👥'}</span>
      <div class="lx-grow"><b data-notx>${esc(x.name)}</b><div class="lx-sub" data-notx>${esc(x.sub||'')}</div>
        <div class="lx-meta">${x.count!=null?chip(`${x.count} ${x.kind==='course'?'متدرب':'عضو'}`):''}${x.kind==='group'?chip(x.join==='open'?'🔓 مفتوح':'🔒 بدعوة'):''}${x.last?`<span>آخر نشاط ${ago(x.last)}</span>`:''}</div></div>
      ${x.joined||x.mod?'<span class="lx-arr">‹</span>':`<button class="btn btn-b btn-sm" onclick="event.stopPropagation();lx.join('${jsq(x.id)}',this)">انضمام</button>`}</div>`;
  const c=g.filter(x=>x.kind==='course'), o=g.filter(x=>x.kind==='group');
  return `${user.role==='a'?'':`<div class="stitle">📚 قروبات مقرراتي</div>${c.length?`<div class="lx-grid">${c.map(card).join('')}</div>`:empty('📭','لا توجد لديك مقررات حالية')}`}
    <div class="lx-row" style="margin-top:22px"><div class="stitle lx-grow" style="margin:0">👥 قروبات أخرى</div>${S.canCreate?`<button class="btn btn-b btn-sm" onclick="lx.groupForm()">＋ قروب جديد</button>`:''}</div>
    ${o.length?`<div class="lx-grid" style="margin-top:12px">${o.map(card).join('')}</div>`:empty('👥','لا توجد قروبات بعد')}
    ${user.role==='a'&&c.length?`<details class="lx-det"><summary>📚 قروبات المقررات (${c.length})</summary><div class="lx-grid" style="margin-top:12px">${c.map(card).join('')}</div></details>`:''}`;
}
function viewFeed(){
  const sc=S.scope, f=S.feeds[sc], e=S.err['feed:'+sc], g=(S.groups||[]).find(x=>x.scope===sc);
  let h='';
  if(sc!=='all')h+=`<div class="lx-row lx-ghead"><button class="btn btn-out btn-sm" onclick="lx.openScope('')">→ القروبات</button><b class="lx-grow" data-notx>${esc((f&&f.name)||(g&&g.name)||'')}</b>
    <button class="btn btn-out btn-sm" onclick="lx.members()">👥 الأعضاء</button>${g&&g.mod?`<button class="btn btn-out btn-sm" onclick="lx.groupForm('${jsq(g.id)}')">⚙️ إدارة</button>`:''}
    ${g&&g.kind==='group'&&g.joined&&!g.mod?`<button class="btn btn-out btn-sm" onclick="lx.leave('${jsq(g.id)}')">مغادرة</button>`:''}</div>`;
  if(e)return h+errBox(e,"lx.reload('community')");
  if(!f)return h+loading();
  if(sc==='all'&&user.role==='a')h+=`<div class="lx-row lx-admin">${tgl('lxStuPost','السماح للمتدربين بالنشر في المجتمع العام',f.settings&&f.settings.studentPost).replace('<input','<input onchange="lx.setPost(this)"')}<span class="lx-grow"></span><button class="btn btn-out btn-sm" onclick="lx.reports()">🚩 البلاغات${f.openReports?` (${f.openReports})`:''}</button></div>`;
  h+=f.canPost?`<div class="lx-card lx-comp">${ava(user.name,user.role)}<div class="lx-grow"><textarea id="lxPost" class="lp-in" rows="2" maxlength="8000" aria-label="منشور جديد" placeholder="${sc==='all'?'شارك فكرة أو سؤالاً مع المجتمع…':'اكتب لأعضاء القروب…'}" oninput="lx.draft(this.value)">${esc(S.drafts[sc]||'')}</textarea>
      <div class="lx-row">${upBox('post')}<span class="lx-grow"></span><button class="btn btn-b" onclick="lx.post(this)">نشر</button></div></div></div>`
    :`<div class="alert ab"><span class="aicon">ℹ️</span>النشر هنا للمدربين والإدارة، وتقدر تتابع المنشورات.</div>`;
  h+=f.posts.length?f.posts.map(p=>postCard(p,f)).join(''):empty('💬','لا توجد منشورات بعد — ابدأ أول نقاش');
  if(f.more)h+=`<div style="text-align:center"><button class="btn btn-out" onclick="lx.more(this)">عرض منشورات أقدم</button></div>`;
  return h;
}
function postCard(p,f){
  const id=jsq(p.id), cs=S.open[p.id];
  return `<article class="lx-card lx-post ${p.pinned?'pin':''}">
    <div class="lx-row">${ava(p.name,p.role)}<div class="lx-grow"><b data-notx>${esc(p.name)}</b> ${p.role!=='s'?chip(ROLE[p.role],'b'):''}<div class="lx-sub">${ago(p.at)}${p.edited?' · معدّل':''}</div></div>
      ${p.pinned?chip('📌 مثبّت','y'):''}<button class="lx-ib" aria-label="خيارات المنشور" onclick="lx.postMenu('${id}')">⋯</button></div>
    ${p.body?ut(p.body):''}${fileList(p.files)}
    <div class="lx-acts"><button class="${p.liked?'on':''}" aria-pressed="${!!p.liked}" onclick="lx.like('${id}')">${p.liked?'❤️':'🤍'} إعجاب${p.likes?` · ${p.likes}`:''}</button><button aria-expanded="${!!cs}" onclick="lx.comments('${id}')">💬 تعليق${p.comments?` · ${p.comments}`:''}</button></div>
    ${cs?`<div class="lx-coms">${cs.busy?'<div class="lx-sub">جاري التحميل…</div>':cs.list.map(c=>`<div class="lx-com">${ava(c.name,c.role)}<div class="lx-grow lx-bub"><b data-notx>${esc(c.name)}</b> ${c.role!=='s'?chip(ROLE[c.role],'b'):''} <span class="lx-sub">${ago(c.at)}</span>${ut(c.body)}</div>
        ${c.canDel?`<button class="lx-ib" aria-label="حذف التعليق" onclick="lx.comDel('${id}','${jsq(c.id)}')">🗑️</button>`:''}${!c.mine?`<button class="lx-ib" aria-label="الإبلاغ عن التعليق" onclick="lx.report('${id}','${jsq(c.id)}')">🚩</button>`:''}</div>`).join('')||'<div class="lx-sub">لا توجد تعليقات بعد</div>'}
      ${f.canPost?`<div class="lx-row"><input id="lxc-${esc(p.id)}" class="lp-in lx-grow" maxlength="2000" aria-label="اكتب تعليقاً" placeholder="اكتب تعليقاً…" value="${escAttr(cs.draft||'')}" oninput="lx.comDraft('${id}',this.value)" onkeydown="if(event.key==='Enter'&&!event.isComposing)lx.comSend('${id}',this.nextElementSibling)"><button class="btn btn-b" onclick="lx.comSend('${id}',this)">إرسال</button></div>`:''}</div>`:''}
  </article>`;
}
const curPost=id=>{ const f=S.feeds[S.scope]; return f&&f.posts.find(p=>p.id===id); };
const C={
  tab(t){ S.tab=t; S.scope=t==='all'?'all':''; paint('community'); load('community'); },
  openScope(s){ S.tab=s==='all'?'all':'groups'; S.scope=s; S.up.post=[]; paint('community'); load('community'); window.scrollTo(0,0); },
  draft(v){ S.drafts[S.scope]=v; const h=$('lx-community'); if(h)h.dataset.dirty=v?'1':''; },
  post(b){ return run(b,async()=>{
    const sc=S.scope, body=(S.drafts[sc]||'').trim(), files=upIds('post');
    if(!body&&!files.length)throw new Error('اكتب شيئاً أو أرفق ملفاً أولاً');
    const r=await call('lmsPostSave',{scope:sc,body,files});
    S.drafts[sc]=''; S.up.post=[]; const h=$('lx-community'); if(h)delete h.dataset.dirty;
    const f=S.feeds[sc]; if(f){ const n=f.posts.filter(p=>p.pinned).length; f.posts.splice(n,0,r.post); } paint('community'); }); },
  more(b){ return run(b,async()=>{ const f=S.feeds[S.scope], r=await call('lmsFeed',{scope:S.scope,before:f.more}); f.posts=f.posts.concat(r.posts); f.more=r.more; paint('community'); }); },
  async like(id){ const p=curPost(id); if(!p||p._b)return; p._b=1; const on=!p.liked; p.liked=on; p.likes+=on?1:-1; paint('community');
    try{ await call('lmsLike',{id,on}); }catch(e){ p.liked=!on; p.likes+=on?-1:1; showToast(e.message,'e'); paint('community'); } p._b=0; },
  async comments(id){ if(S.open[id]){ delete S.open[id]; return paint('community'); } S.open[id]={busy:1,list:[]}; paint('community');
    try{ const l=(await call('lmsComments',{id})).comments, o=S.open[id]; if(!o)return; S.open[id]={list:l,draft:o.draft}; }catch(e){ delete S.open[id]; showToast(e.message,'e'); } paint('community'); },
  comDraft(id,v){ if(S.open[id])S.open[id].draft=v; const h=$('lx-community'); if(h)h.dataset.dirty=v?'1':''; },
  comSet(id,l){ S.open[id]={list:l}; const p=curPost(id); if(p)p.comments=l.length; const h=$('lx-community'); if(h)delete h.dataset.dirty; paint('community'); },
  comSend(id,b){ return run(b,async()=>{ const o=S.open[id], t=((o&&o.draft)||'').trim(); if(!t)return; C.comSet(id,(await call('lmsCommentSave',{id,body:t})).comments); }); },
  async comDel(id,cid){ if(await ask('حذف هذا التعليق؟','حذف'))run(null,async()=>C.comSet(id,(await call('lmsCommentDelete',{id:cid})).comments)); },
  postMenu(id){ const p=curPost(id); if(!p)return; const b=(t,f,c)=>`<button class="btn ${c||'btn-out'}" onclick="this.closest('.modal-overlay').remove();${f}">${t}</button>`;
    modal('خيارات المنشور',`<div class="lx-col">${p.canPin?b(p.pinned?'إلغاء التثبيت':'📌 تثبيت في الأعلى',`lx.pin('${jsq(id)}',${!p.pinned})`):''}${p.mine?b('✏️ تعديل',`lx.postEdit('${jsq(id)}')`):''}${!p.mine?b('🚩 إبلاغ الإدارة',`lx.report('${jsq(id)}')`):''}${p.canDel?b('🗑️ حذف',`lx.postDel('${jsq(id)}')`,'btn-r'):''}</div>`,'','lx-sm'); },
  pin(id,on){ run(null,async()=>{ await call('lmsPostPin',{id,on}); reload('community'); }); },
  async postDel(id){ if(await ask('حذف هذا المنشور مع تعليقاته؟','حذف'))run(null,async()=>{ await call('lmsPostDelete',{id}); const f=S.feeds[S.scope]; f.posts=f.posts.filter(p=>p.id!==id); paint('community'); }); },
  postEdit(id){ const p=curPost(id), ov=modal('✏️ تعديل المنشور',`<textarea id="lxPe" class="lp-in" rows="7" maxlength="8000" aria-label="نص المنشور">${esc(p.body)}</textarea>${upBox('edit',p.files)}`,`<button class="btn btn-b" data-s>حفظ</button>`);
    ov.querySelector('[data-s]').onclick=e=>run(e.target,async()=>{ const r=await call('lmsPostSave',{id,scope:p.scope,body:$('lxPe').value,files:upIds('edit')}); Object.assign(p,r.post); ov.remove(); paint('community'); }); },
  report(id,cid){ const ov=modal('🚩 إبلاغ الإدارة',fld('سبب البلاغ','<textarea id="lxRr" rows="3" maxlength="500" placeholder="ما المشكلة في هذا المحتوى؟"></textarea>'),`<button class="btn btn-b" data-s>إرسال البلاغ</button>`,'lx-sm');
    ov.querySelector('[data-s]').onclick=e=>run(e.target,async()=>{ await call('lmsReport',{id,commentId:cid,reason:$('lxRr').value}); ov.remove(); showToast('وصل بلاغك للإدارة','s'); }); },
  reports(){ run(null,async()=>{ const r=await call('lmsReports'); const ov=modal('🚩 البلاغات','<div data-l></div>'); C.repPaint(ov,r.reports); }); },
  repPaint(ov,l){ const h=ov.querySelector('[data-l]');
    h.innerHTML=l.length?l.map(r=>`<div class="lx-card"><div class="lx-sub" data-notx>${esc(r.where)} · أبلغ ${esc(r.by)} · ${ago(r.at)}</div><div style="margin:6px 0"><b>السبب:</b> <span data-notx>${esc(r.reason)}</span></div>${r.gone?'<div class="lx-sub">حُذف المحتوى</div>':`<div class="lx-quote"><b data-notx>${esc(r.author)}</b>${ut(r.body)}</div>`}
      <div class="btn-row">${r.gone?'':`<button class="btn btn-r btn-sm" data-r="${esc(r.id)}" data-x="1">حذف المحتوى</button>`}<button class="btn btn-out btn-sm" data-r="${esc(r.id)}">إغلاق البلاغ</button></div></div>`).join(''):empty('✅','لا توجد بلاغات مفتوحة');
    h.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>run(b,async()=>{ const n=await call('lmsReportDone',{id:b.dataset.r,remove:!!b.dataset.x}); C.repPaint(ov,n.reports); reload('community'); })); },
  setPost(c){ run(null,async()=>{ try{ const r=await call('lmsSettings',{studentPost:c.checked}); S.feeds.all.settings=r.settings; showToast('حُفظ الإعداد','s'); }catch(e){ c.checked=!c.checked; throw e; } }); },
  join(id,b){ run(b,async()=>{ await call('lmsGroupJoin',{id}); S.at.groups=0; const g=S.groups.find(x=>x.id===id); if(g){g.joined=true;g.count++;} C.openScope('g:'+id); }); },
  async leave(id){ if(await ask('مغادرة هذا القروب؟','مغادرة'))run(null,async()=>{ await call('lmsGroupLeave',{id}); S.at.groups=0; S.groups=null; C.openScope(''); }); },
  groupForm(id){
    const g=id?S.groups.find(x=>x.id===id):{name:'',sub:'',join:'closed',post:'all'};
    const ov=modal(id?'⚙️ إدارة القروب':'＋ قروب جديد',fld('اسم القروب',`<input id="lxGn" maxlength="80" value="${escAttr(g.name)}">`)+fld('الوصف',`<textarea id="lxGa" rows="2" maxlength="300">${esc(g.sub||'')}</textarea>`)
      +fld('الانضمام',`<select id="lxGj"><option value="closed">بدعوة: أنا أضيف الأعضاء</option><option value="open" ${g.join==='open'?'selected':''}>مفتوح: ينضم من يريد</option></select>`)
      +fld('من ينشر؟',`<select id="lxGp"><option value="all">كل الأعضاء</option><option value="staff" ${g.post==='staff'?'selected':''}>المدربون والإدارة فقط</option></select>`),
      `<button class="btn btn-b" data-s>${id?'حفظ':'إنشاء'}</button>${id?`<button class="btn btn-out" data-m>＋ إضافة أعضاء</button><button class="btn btn-r" data-d>حذف القروب</button>`:''}`);
    ov.querySelector('[data-s]').onclick=e=>run(e.target,async()=>{ const r=await call('lmsGroupSave',{id,name:$('lxGn').value,about:$('lxGa').value,join:$('lxGj').value,post:$('lxGp').value}); ov.remove(); S.groups=(await call('lmsGroups')).groups; C.openScope(r.scope); S.at['feed:'+r.scope]=0; load('community'); if(!id)C.addMembers(r.scope.slice(2)); });
    if(id){ ov.querySelector('[data-m]').onclick=()=>{ov.remove();C.addMembers(id);};
      ov.querySelector('[data-d]').onclick=async()=>{ if(await ask('حذف القروب بكل منشوراته؟','حذف القروب'))run(null,async()=>{ await call('lmsGroupDelete',{id}); ov.remove(); S.groups=null; S.at.groups=0; C.openScope(''); }); }; }
  },
  addMembers(id){ run(null,async()=>{ const secs=await getSecs();
    const ov=modal('＋ إضافة أعضاء',`<div class="lx-hint">اختر شُعباً كاملة، أو اكتب أرقاماً أكاديمية، أو الاثنين معاً.</div>${secPick(secs,[])}${fld('أرقام أكاديمية',`<textarea id="lxMs" rows="3" dir="ltr" placeholder="رقم في كل سطر"></textarea>`)}`,`<button class="btn btn-b" data-s>إضافة</button>`);
    ov.querySelector('[data-s]').onclick=e=>run(e.target,async()=>{ const r=await call('lmsMembersAdd',{id,secs:secVals(ov),sids:$('lxMs').value.split(/[\s,،]+/).filter(Boolean)}); ov.remove(); showToast(`أُضيف ${r.added} عضو`+(r.missing.length?` · أرقام غير موجودة: ${r.missing.slice(0,5).join('، ')}`:''),r.missing.length?'w':'s'); S.at.groups=0; }); }); },
  members(){ run(null,async()=>{ const sc=S.scope, r=await call('lmsMembers',{scope:sc}), g=(S.groups||[]).find(x=>x.scope===sc);
    const ov=modal(`👥 الأعضاء (${r.members.length})`,r.members.map(m=>`<div class="lx-row lx-mem">${ava(m.name,m.role)}<div class="lx-grow"><b data-notx>${esc(m.name)}</b> ${m.role!=='s'?chip(ROLE[m.role],'b'):''}${m.sid?`<div class="lx-sub">${esc(m.sid)}</div>`:''}</div>${m.id&&m.role==='s'?`<button class="btn btn-out btn-sm" data-x="${esc(m.id)}">إزالة</button>`:''}</div>`).join('')||empty('👥','لا يوجد أعضاء'),g&&g.mod&&g.kind==='group'?`<button class="btn btn-b" data-a>＋ إضافة أعضاء</button>`:'');
    ov.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>run(b,async()=>{ await call('lmsMemberRemove',{id:b.dataset.x}); b.closest('.lx-mem').remove(); }));
    const a=ov.querySelector('[data-a]'); if(a)a.onclick=()=>{ov.remove();C.addMembers(g.id);}; }); }
};

/* ═════════ الشُعب ═════════ */
async function getSecs(){ if(!S.secs.length)S.secs=(await call('lmsAssigns')).secs; return S.secs; }
function secPick(secs,sel){
  if(!secs.length)return `<div class="alert aw"><span class="aicon">⚠️</span>لا توجد لديك شُعب حالية</div>`;
  const by={}; secs.forEach(s=>{ (by[s.course]=by[s.course]||[]).push(s); });
  return `<div class="mform-group"><label>المقرر والشعب</label>${secs.length>12?`<input type="search" placeholder="ابحث عن مقرر أو شعبة" oninput="lx.secFilter(this)" style="margin-bottom:8px">`:''}<div class="lx-secs">${Object.keys(by).sort((a,b)=>a.localeCompare(b,'ar')).map(c=>`<div class="lx-sec"><b data-notx>${esc(c)}</b><div class="lx-row">${by[c].map(s=>`<label class="lx-tgl"><input type="checkbox" name="lxsec" value="${escAttr(s.k)}" ${sel.includes(s.k)?'checked':''}><span>شعبة ${esc(s.grp)} <i>(${s.n})</i></span></label>`).join('')}</div></div>`).join('')}</div></div>`;
}
const secVals=ov=>[...ov.querySelectorAll('input[name=lxsec]:checked')].map(x=>x.value);
const secFilter=i=>{ const q=i.value.trim(); i.parentNode.querySelectorAll('.lx-sec').forEach(d=>{ d.style.display=!q||d.textContent.includes(q)?'':'none'; }); };

/* ═════════ الواجبات ═════════ */
const grpsTxt=x=>`${esc(x.course)} · شعبة ${x.grps.map(esc).join('، ')}`;
const hid=()=>isS()&&typeof gradesHiddenNow==='function'&&gradesHiddenNow();
function head(ic,t,s,btn){ return `<div class="banner"><div><div class="btitle">${ic} ${t}</div><div class="bsub">${s}</div></div>${btn||''}</div>`; }
function viewAssigns(){
  const h=head('📤','الواجبات',isS()?'ارفع حلولك قبل الموعد وتابع درجاتك وملاحظات مدربك':'أنشئ الواجبات واستقبل الحلول وصحّحها',isS()||S.err.assigns?'':`<button class="btn btn-b" onclick="lx.aForm()">＋ واجب جديد</button>`);
  if(S.err.assigns)return h+errBox(S.err.assigns,"lx.reload('assigns')");
  const l=S.assigns; if(!l)return h+loading();
  if(!l.length)return h+empty('📭',isS()?'لا توجد واجبات حالياً':'لم تنشئ أي واجب بعد');
  if(!isS())return h+l.map(aCardT).join('');
  const st=a=>a.sub?(a.sub.status==='returned'?0:2):(a.due>now()||a.late?0:1), T=['📝 مطلوب منك','⌛ فات موعدها','✅ سلّمتها'];
  return h+[0,1,2].map(k=>{ const x=l.filter(a=>st(a)===k); if(k===0)x.sort((a,b)=>a.due-b.due); return x.length?`<div class="stitle">${T[k]} (${x.length})</div>${x.map(aCardS).join('')}`:''; }).join('');
}
function aCardS(a){
  const s=a.sub, over=a.due<now(), soon=!over&&a.due-now()<864e5;
  const b=!s?(over?(a.late?chip('متأخر — ما زال يُقبل','y'):chip('انتهى الموعد','r')):chip(left(a.due),soon?'y':'b')):s.status==='graded'?(hid()?chip('🔒 الدرجة محجوبة','y'):chip(`${s.grade} / ${a.max}`,'g')):s.status==='returned'?chip('↩️ أعاده المدرب للتعديل','y'):chip(s.isLate?'سُلّم متأخراً · بانتظار التصحيح':'سُلّم · بانتظار التصحيح','b');
  return `<div class="lx-card lx-item" role="button" tabindex="0" onclick="lx.aOpen('${jsq(a.id)}')" onkeydown="if(event.key==='Enter')this.click()"><div class="lx-grow"><b data-notx>${esc(a.title)}</b><div class="lx-sub" data-notx>${esc(a.course)}</div><div class="lx-meta"><span>📅 ${when(a.due)}</span><span>${a.max} درجة</span></div></div>${b}</div>`;
}
function aCardT(a){
  return `<div class="lx-card"><div class="lx-row"><div class="lx-grow"><b data-notx>${esc(a.title)}</b><div class="lx-sub" data-notx>${grpsTxt(a)}</div></div>${a.status==='draft'?chip('مسودة','y'):a.due<now()?chip('انتهى الموعد'):chip(left(a.due),'b')}</div>
    <div class="lx-meta"><span>📅 ${when(a.due)}</span><span>${a.max} درجة</span>${a.manage?`<span>📥 سلّم ${a.got} من ${a.total}</span>${a.todo?chip(`${a.todo} بانتظار التصحيح`,'y'):''}`:`<span data-notx>أنشأه ${esc(a.by)}</span>`}</div>
    ${a.manage?`<div class="btn-row"><button class="btn btn-b btn-sm" onclick="lx.aSubs('${jsq(a.id)}',this)">📥 التسليمات والتصحيح</button><button class="btn btn-out btn-sm" onclick="lx.aForm('${jsq(a.id)}')">✏️ تعديل</button><button class="btn btn-out btn-sm" onclick="lx.aDel('${jsq(a.id)}')">🗑️ حذف</button></div>`:''}</div>`;
}
const A={
  aOpen(id){
    const a=S.assigns&&S.assigns.find(x=>x.id===id); if(!a)return;
    const s=a.sub, can=!(s&&s.status==='graded')&&(a.due>now()||a.late||(s&&s.status==='returned')), key='sub';
    const ov=modal(esc(a.title),`<div class="lx-sub" data-notx>${esc(a.course)} · ${esc(a.by)}</div><div class="lx-meta"><span>📅 ${when(a.due)}</span><span>${a.max} درجة</span>${a.late?'<span>يُقبل التسليم المتأخر</span>':''}</div>${a.body?ut(a.body):''}${fileList(a.files)}
      ${s&&s.status==='graded'?`<div class="alert as"><span class="aicon">✅</span><div>${hid()?'🔒 الدرجات محجوبة حتى موعد إعلانها':`<b>درجتك ${s.grade} من ${a.max}</b>${s.note?ut(s.note):''}`}</div></div>`:''}
      ${s&&s.status==='returned'?`<div class="alert aw"><span class="aicon">↩️</span><div><b>أعاد المدرب الواجب للتعديل</b>${ut(s.note)}</div></div>`:''}
      <div class="stitle" style="margin-top:14px">${s?'تسليمك':'تسليم الحل'}</div>
      ${can?`<textarea id="lxSb" class="lp-in" rows="4" maxlength="8000" aria-label="نص الحل" placeholder="اكتب حلك هنا، أو أرفقه ملفاً">${esc(s?s.body:'')}</textarea>${upBox(key,s?s.files:[])}<div class="lx-hint">حتى 5 ملفات، كل ملف حتى 8 ميجابايت.</div>`
        :s?`${s.body?ut(s.body):''}${fileList(s.files)}<div class="lx-sub">سُلّم ${when(s.at)}</div>`:`<div class="lx-sub">انتهى موعد التسليم ولم تسلّم هذا الواجب.</div>`}`,
      can?`<button class="btn btn-b" data-s>${s?'تحديث التسليم':'تسليم الواجب'}</button>`:'');
    const b=ov.querySelector('[data-s]'); if(b)b.onclick=()=>run(b,async()=>{ const r=await call('lmsSubmit',{id,body:$('lxSb').value,files:upIds(key)}); a.sub=r.sub; ov.remove(); paint('assigns'); refreshHome(); showToast('تم تسليم الواجب','s'); });
  },
  aForm(id){ run(null,async()=>{
    const a=id?S.assigns.find(x=>x.id===id):{title:'',body:'',secs:[],due:0,max:10,late:false,files:[],status:'published'}, secs=await getSecs();
    const d=new Date(now()+7*864e5); d.setHours(23,59,0,0);
    const ov=modal(id?'✏️ تعديل الواجب':'＋ واجب جديد',secPick(secs,a.secs)+fld('العنوان',`<input id="lxAt" maxlength="160" value="${escAttr(a.title)}">`)+fld('التعليمات',`<textarea id="lxAb" rows="5" maxlength="8000" placeholder="اشرح المطلوب بوضوح">${esc(a.body)}</textarea>`)
      +fld('مرفقات الواجب',upBox('asg',a.files))+`<div class="lx-two">${fld('آخر موعد للتسليم',`<input type="datetime-local" id="lxAd" value="${toLocal(a.due||d.getTime())}">`)}${fld('الدرجة العظمى',`<input type="number" id="lxAm" min="1" max="1000" value="${a.max}">`)}</div>${tgl('lxAl','قبول التسليم بعد الموعد (يظهر أنه متأخر)',a.late)}`,
      `<button class="btn btn-b" data-s="published">${id&&a.status==='published'?'حفظ':'نشر الواجب'}</button>${!id||a.status==='draft'?'<button class="btn btn-out" data-s="draft">حفظ كمسودة</button>':''}`);
    ov.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>run(b,async()=>{ await call('lmsAssignSave',{id,secs:secVals(ov),title:$('lxAt').value,body:$('lxAb').value,files:upIds('asg'),due:fromLocal($('lxAd').value),max:$('lxAm').value,late:$('lxAl').checked,status:b.dataset.s}); ov.remove(); showToast(b.dataset.s==='draft'?'حُفظت المسودة':'تم حفظ الواجب','s'); reload('assigns'); })); }); },
  async aDel(id){ const a=S.assigns.find(x=>x.id===id); if(await ask(`حذف «${a.title}»؟${a.got?` وصله ${a.got} تسليم ولن تظهر بعد الحذف.`:''}`,'حذف'))run(null,async()=>{ await call('lmsAssignDelete',{id}); reload('assigns'); }); },
  aSubs(id,b){ return run(b,async()=>{
    const r=await call('lmsSubs',{id}), a=r.item, ov=modal(`📥 ${esc(a.title)}`,'<div data-l></div>',user.role==='t'?'<button class="btn btn-out" data-t>📊 نقل الدرجات إلى بنود المقرر</button>':'','lx-wide');
    const gc=()=>chip(`صُحّح ${r.rows.filter(x=>x.sub&&x.sub.status==='graded').length}`,'g');
    const draw=()=>{ const g=r.rows.filter(x=>x.sub), n=r.rows.filter(x=>!x.sub);
      ov.querySelector('[data-l]').innerHTML=`<div class="lx-meta">${chip(`سلّم ${g.length} من ${r.rows.length}`,'b')}<span data-c>${gc()}</span></div>
        ${g.map(x=>{ const s=x.sub, k=esc(s.id); return `<div class="lx-card" data-sub="${k}"><div class="lx-row"><div class="lx-grow"><b data-notx>${esc(x.name)}</b><div class="lx-sub">${esc(x.sid)} · شعبة ${esc(x.grp)} · ${when(s.at)}</div></div>${s.isLate?chip('متأخر','y'):''}${s.status==='graded'?chip(`${s.grade} / ${a.max}`,'g'):s.status==='returned'?chip('أُعيد للتعديل','y'):chip('جديد','b')}</div>
          ${s.body?ut(s.body):''}${fileList(s.files)}
          <div class="lx-gr"><input type="number" class="lp-in" aria-label="الدرجة من ${a.max}" placeholder="من ${a.max}" min="0" max="${a.max}" step="0.25" value="${s.grade==null?'':s.grade}" data-g><input class="lp-in" aria-label="ملاحظات للمتدرب" placeholder="ملاحظات للمتدرب" maxlength="2000" value="${escAttr(s.note||'')}" data-n><button class="btn btn-b btn-sm" data-ok>حفظ الدرجة</button><button class="btn btn-out btn-sm" data-back>↩️ إعادة للتعديل</button></div></div>`; }).join('')}
        ${n.length?`<details class="lx-det"><summary>لم يسلّموا بعد (${n.length})</summary><div class="lx-meta" data-notx>${n.map(x=>chip(`${esc(x.name)} · ${esc(x.grp)}`)).join('')}</div></details>`:''}`;
      ov.querySelectorAll('[data-sub]').forEach(c=>{ const x=r.rows.find(y=>y.sub&&y.sub.id===c.dataset.sub);
        const go=(back,b)=>run(b,async()=>{ x.sub=(await call('lmsGrade',{id:x.sub.id,seenAt:x.sub.at,grade:c.querySelector('[data-g]').value,note:c.querySelector('[data-n]').value,giveBack:back})).sub; ov._dirty=[...ov.querySelectorAll('[data-sub]')].some(o=>{ if(o===c)return false; const y=r.rows.find(z=>z.sub&&z.sub.id===o.dataset.sub).sub; return o.querySelector('[data-g]').value!==(y.grade==null?'':String(y.grade))||o.querySelector('[data-n]').value!==(y.note||''); });
          const nw=document.createElement('div'); nw.innerHTML=x.sub.status==='graded'?chip(`${x.sub.grade} / ${a.max}`,'g'):chip('أُعيد للتعديل','y'); const row=c.querySelector('.lx-row'); row.querySelectorAll(':scope > .lx-chip').forEach((e,i,z)=>{ if(i===z.length-1)e.replaceWith(nw.firstChild); }); ov.querySelector('[data-c]').innerHTML=gc(); showToast(back?'أُعيد للمتدرب':'حُفظت الدرجة','s'); S.at.assigns=0; });
        c.querySelector('[data-ok]').onclick=e=>go(false,e.target); c.querySelector('[data-back]').onclick=e=>go(true,e.target); }); };
    draw(); const t=ov.querySelector('[data-t]'); if(t)t.onclick=()=>toGrades(a,r.rows.map(x=>({sid:x.sid,score:x.sub&&x.sub.status==='graded'?x.sub.grade:null})));
    new MutationObserver((_,o)=>{ if(!ov.isConnected){ o.disconnect(); if(!S.at.assigns)load('assigns'); } }).observe(document.body,{childList:true}); }); }
};
/* نقل الدرجات إلى «بنود الدرجات» القائمة عبر نفس فعل saveDetailGrades ونفس شكله */
function toGrades(item,scores){
  const rub=rubricFor(item.code), got=new Map(scores.filter(x=>x.score!=null).map(x=>[String(x.sid),x.score]));
  if(!rub.length)return showToast('لا توجد بنود درجات لهذا المقرر — أضفها من صفحة رصد الدرجات أولاً','w');
  const ss=students.filter(s=>normCode(s.code)===normCode(item.code)&&isActive(s.status)&&item.secs.includes(secKey(s))&&got.has(sidKey(s)));
  if(!ss.length)return showToast('لا توجد درجات مصحّحة لنقلها','w');
  if(!guardOwnerWrite(ss,item.course))return;
  const ov=modal('📊 نقل الدرجات إلى بنود المقرر',`<div style="line-height:1.9">سيُنقل <b>${ss.length}</b> متدرب إلى البند الذي تختاره، وتُحوَّل الدرجة من ${item.max} إلى درجة البند. إن كانت في البند درجات سابقة لهؤلاء فستُستبدل.</div>${fld('البند',`<select id="lxTg">${rub.map((r,i)=>`<option value="${i}">${esc(r.cat)} (من ${r.max})</option>`).join('')}</select>`)}`,'<button class="btn btn-b" data-s>نقل الدرجات</button>','lx-sm');
  ov.querySelector('[data-s]').onclick=e=>run(e.target,async()=>{
    const cat=rub[$('lxTg').value], by={};
    ss.forEach(s=>{ const k=s.grp+'|'+s.half; (by[k]=by[k]||[]).push(s); });
    for(const k in by){
      const details=[],totals=[];
      by[k].forEach(s=>{ let sum=0; rub.forEach(r=>{ const v=r===cat?Math.round(got.get(sidKey(s))/item.max*cat.max*10)/10:detailGrade(s.key,item.code,r.cat,s.half); if(v===''||v==null)return; details.push({key:s.key,cat:r.cat,grade:Number(v)}); sum+=Number(v); }); totals.push({key:s.key,sid:s.sid,grp:s.grp,total:Math.round(sum*10)/10}); });
      const r=await postJSONRead(SCRIPT_URL,{token:SESSION.token,action:'saveDetailGrades',code:item.code,grp:by[k][0].grp,term:by[k][0].half,details,totals},45000);
      if(!r||(r.status&&r.status!=='ok')||r.ok===false)throw new Error('تعذّر نقل درجات شعبة '+by[k][0].grp+': '+attErrMsg(r&&r.msg,r&&r.hint));
      if(r.updated===0)throw new Error('لم يطابق الخادم أي متدرب في شعبة '+by[k][0].grp);
    }
    ov.remove(); clearSheetMemCache(); await loadRubrics(); showToast(`نُقلت درجات ${ss.length} متدرب إلى «${cat.cat}»`,'s'); });
}
const secKey=s=>normCode(s.code)+'|'+nrmName(String(s.grp).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)))+'|'+String(s.half==='غير محدد'?'':s.half||'').replace(/\s/g,'');

/* ═════════ الاختبارات ═════════ */
const QT={mcq:'اختيار من متعدد',multi:'أكثر من إجابة',tf:'صح أو خطأ',short:'إجابة قصيرة',essay:'مقالي'};
function viewExams(){
  const h=head('🧪','الاختبارات',isS()?'اختباراتك القادمة ونتائجك':isT()?'أنشئ اختبارات بوقت محدد وتصحيح تلقائي':'اختبارات المدربين ونتائجها — للاطلاع فقط',!isT()||S.err.exams?'':`<button class="btn btn-b" onclick="lx.xForm()">＋ اختبار جديد</button>`);
  if(S.err.exams)return h+errBox(S.err.exams,"lx.reload('exams')");
  const l=S.exams; if(!l)return h+loading();
  if(!l.length)return h+empty('📭',isT()?'لم تنشئ أي اختبار بعد':'لا توجد اختبارات حالياً');
  return h+(isS()?l.slice().sort((a,b)=>(xOpen(b)-xOpen(a))||(b.closes-a.closes)):l).map(isS()?xCardS:xCardT).join('');
}
const xOpen=x=>(x.my.some(t=>t.status==='active')||(x.opens<=now()&&x.closes>now()&&x.my.length<x.tries))?1:0;
function xCardS(x){
  const act=x.my.find(t=>t.status==='active'), done=x.my.filter(t=>t.status==='done'), n=now();
  return `<div class="lx-card ${xOpen(x)?'lx-hot':''}"><div class="lx-row"><div class="lx-grow"><b data-notx>${esc(x.title)}</b><div class="lx-sub" data-notx>${esc(x.course)}</div></div>${act?chip('جارٍ الآن','y'):x.opens>n?chip('يبدأ '+when(x.opens),'b'):x.closes>n?chip('مفتوح · '+left(x.closes),'g'):chip('انتهى')}</div>
    <div class="lx-meta"><span>⏱️ ${x.mins} دقيقة</span><span>❓ ${x.count} سؤال</span><span>${x.max} درجة</span><span>المحاولات ${x.my.length} من ${x.tries}</span><span>يُغلق ${when(x.closes)}</span></div>
    ${done.map((t,i)=>`<div class="lx-row lx-try"><span class="lx-grow">${x.tries>1?`المحاولة ${i+1} · `:''}سُلّم ${when(t.doneAt)}</span>${hid()?chip('🔒 الدرجة محجوبة','y'):t.score!=null?chip(`${t.score} / ${x.max}`,'g'):chip(t.pending&&!t.held?'بانتظار تصحيح المدرب':'تُعلن النتيجة لاحقاً','b')}${t.review&&!hid()?`<button class="btn btn-out btn-sm" onclick="lx.xReview('${jsq(t.id)}',this)">مراجعة الإجابات</button>`:''}</div>`).join('')}
    ${xOpen(x)?`<div class="btn-row"><button class="btn btn-b" onclick="lx.xIntro('${jsq(x.id)}')">${act?'▶️ متابعة الاختبار':done.length?'محاولة جديدة':'بدء الاختبار'}</button></div>`:''}</div>`;
}
function xCardT(x){
  const n=now();
  return `<div class="lx-card"><div class="lx-row"><div class="lx-grow"><b data-notx>${esc(x.title)}</b><div class="lx-sub" data-notx>${grpsTxt(x)}</div></div>${x.status==='draft'?chip('مسودة','y'):x.opens>n?chip('يبدأ '+when(x.opens),'b'):x.closes>n?chip('مفتوح الآن','g'):chip('انتهى')}</div>
    <div class="lx-meta"><span>⏱️ ${x.mins} دقيقة</span><span>❓ ${x.count} سؤال</span><span>${x.max} درجة</span><span>${when(x.opens)} ← ${when(x.closes)}</span>${x.manage?`<span>أدّاه ${x.took} من ${x.total}</span>${x.todo?chip(`${x.todo} بانتظار التصحيح`,'y'):''}${isT()?'':`<span data-notx>المدرب: ${esc(x.by)}</span>`}`:`<span data-notx>أنشأه ${esc(x.by)}</span>`}</div>
    ${x.manage?`<div class="btn-row"><button class="btn btn-b btn-sm" onclick="lx.xResults('${jsq(x.id)}',this)">📊 ${isT()?'النتائج والتصحيح':'النتائج'}</button>${!isT()?'':`${x.show==='hold'&&x.status==='published'?`<button class="btn btn-out btn-sm" onclick="lx.xRelease('${jsq(x.id)}',${!x.released},this)">${x.released?'🔒 إخفاء النتائج':'📢 إعلان النتائج'}</button>`:''}<button class="btn btn-out btn-sm" onclick="lx.xForm('${jsq(x.id)}',this)">✏️ تعديل</button><button class="btn btn-out btn-sm" onclick="lx.xDel('${jsq(x.id)}')">🗑️ حذف</button>`}</div>`:''}</div>`;
}
/* ── منشئ الاختبار ── */
const newQ=t=>({type:t,text:'',img:'',opts:t==='mcq'||t==='multi'?['','','','']:[],ans:t==='multi'||t==='short'?[]:null,pts:1});
function qEd(q,i){
  const L=S.ed.locked, o=q.type==='mcq'||q.type==='multi';
  return `<div class="lx-card lx-q"><div class="lx-row"><b>${i+1}. ${QT[q.type]}</b><span class="lx-grow"></span><label class="lx-pts">الدرجة <input type="number" min="0.25" step="0.25" value="${q.pts}" oninput="lx.qe(${i},'pts',this.value)"></label>
      ${L?'':`<button type="button" class="lx-ib" aria-label="نقل لأعلى" onclick="lx.qm(${i},-1)" ${i?'':'disabled'}>▲</button><button type="button" class="lx-ib" aria-label="نقل لأسفل" onclick="lx.qm(${i},1)" ${i<S.ed.qs.length-1?'':'disabled'}>▼</button><button type="button" class="lx-ib" aria-label="حذف السؤال" onclick="lx.qd(${i})">🗑️</button>`}</div>
    <textarea class="lp-in" rows="2" maxlength="4000" aria-label="نص السؤال ${i+1}" placeholder="نص السؤال" oninput="lx.qe(${i},'text',this.value)">${esc(q.text)}</textarea>
    <div class="lx-row">${q.img?`${qImg(q.img)}<button type="button" class="btn btn-out btn-sm" onclick="lx.qe(${i},'img','',1)">إزالة الصورة</button>`:`<label class="btn btn-out btn-sm lx-pick">🖼️ صورة<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange="lx.qi(${i},this)"></label>`}</div>
    ${o?`<div class="lx-hint">${q.type==='mcq'?'اختر الدائرة بجانب الإجابة الصحيحة':'علّم كل الإجابات الصحيحة'}</div>${q.opts.map((t,j)=>`<div class="lx-row lx-opt"><input type="${q.type==='mcq'?'radio':'checkbox'}" name="lxq${i}" aria-label="الخيار ${j+1} صحيح" ${(q.type==='mcq'?q.ans===j:(q.ans||[]).includes(j))?'checked':''} onchange="lx.qa(${i},${j},this.checked)"><input class="lp-in lx-grow" maxlength="500" aria-label="الخيار ${j+1}" placeholder="الخيار ${j+1}" value="${escAttr(t)}" oninput="lx.qo(${i},${j},this.value)">${!L&&q.opts.length>2?`<button type="button" class="lx-ib" aria-label="حذف الخيار" onclick="lx.qx(${i},${j})">✕</button>`:''}</div>`).join('')}${!L&&q.opts.length<8?`<button type="button" class="btn btn-out btn-sm" onclick="lx.qp(${i})">＋ خيار</button>`:''}`:''}
    ${q.type==='tf'?`<div class="lx-row">${['خطأ','صح'].map((t,j)=>`<label class="lx-tgl"><input type="radio" name="lxq${i}" ${q.ans===j?'checked':''} onchange="lx.qe(${i},'ans',${j})"><span>${t}</span></label>`).reverse().join('')}</div>`:''}
    ${q.type==='short'?`<textarea class="lp-in" rows="2" aria-label="الإجابات المقبولة" placeholder="الإجابات المقبولة، كل إجابة في سطر. اتركها فارغة لتصحّح بنفسك." oninput="lx.qe(${i},'ans',this.value.split('\\n'))">${esc((q.ans||[]).join('\n'))}</textarea>`:''}
    ${q.type==='essay'?'<div class="lx-hint">تصحّحه بنفسك من صفحة النتائج.</div>':''}</div>`;
}
function qsPaint(){ const h=$('lxQs'); if(!h)return; h.innerHTML=S.ed.qs.map(qEd).join('')||`<div class="lx-hint">أضف أول سؤال من الأزرار بالأسفل.</div>`; qSum(); loadImgs(h); }
function qSum(){ const e=$('lxQn'); if(e)e.textContent=`${S.ed.qs.length} سؤال · ${Math.round(S.ed.qs.reduce((t,q)=>t+(Number(q.pts)||0),0)*100)/100} درجة`; }
const dirtyEd=()=>{ const o=$('lxQs'); if(o)o.closest('.modal-overlay')._dirty=true; };
const X={
  qe(i,k,v,re){ S.ed.qs[i][k]=v; dirtyEd(); if(re)qsPaint(); else if(k==='pts')qSum(); },
  qo(i,j,v){ S.ed.qs[i].opts[j]=v; },
  qa(i,j,on){ const q=S.ed.qs[i]; if(q.type==='mcq')q.ans=j; else q.ans=on?[...(q.ans||[]),j]:(q.ans||[]).filter(x=>x!==j); dirtyEd(); },
  qp(i){ S.ed.qs[i].opts.push(''); qsPaint(); },
  qx(i,j){ const q=S.ed.qs[i]; q.opts.splice(j,1); const f=a=>a===j?null:a>j?a-1:a; q.ans=q.type==='mcq'?(q.ans==null?null:f(q.ans)):(q.ans||[]).map(f).filter(x=>x!=null); dirtyEd(); qsPaint(); },
  qd(i){ S.ed.qs.splice(i,1); dirtyEd(); qsPaint(); },
  qm(i,d){ const a=S.ed.qs; [a[i],a[i+d]]=[a[i+d],a[i]]; dirtyEd(); qsPaint(); },
  qn(t){ S.ed.qs.push(newQ(t)); dirtyEd(); qsPaint(); const h=$('lxQs').lastElementChild; h.scrollIntoView({block:'center'}); h.querySelector('textarea').focus(); },
  qi(i,inp){ const f=inp.files[0], q=S.ed.qs[i]; inp.value=''; if(f)run(inp.parentNode,async()=>{ q.img=(await sendFile(f)).id; dirtyEd(); qsPaint(); }); },
  xForm(id,b){ return run(b,async()=>{
    const secs=await getSecs(), g=id?await call('lmsExamGet',{id}):null, d=new Date(now()+864e5); d.setMinutes(0,0,0);
    const x=g?g.exam:{title:'',body:'',secs:[],opens:d.getTime(),closes:d.getTime()+72e5,mins:30,tries:1,shuffle:true,show:'close',showKey:false,status:'draft'};
    S.ed={locked:!!(g&&g.locked),qs:g?g.questions:[]};
    const op=(v,t)=>`<option value="${v}" ${x.show===v?'selected':''}>${t}</option>`;
    const ov=modal(id?'✏️ تعديل الاختبار':'＋ اختبار جديد',`${S.ed.locked?'<div class="alert aw"><span class="aicon">ℹ️</span>بدأ متدربون هذا الاختبار. تقدر تعدّل النص والإجابة الصحيحة والدرجات، وتُعاد النتائج تلقائياً، لكن لا تضيف أسئلة أو تحذفها.</div>':''}
      ${secPick(secs,x.secs)}${fld('عنوان الاختبار',`<input id="lxXt" maxlength="160" value="${escAttr(x.title)}">`)}${fld('تعليمات للمتدربين',`<textarea id="lxXb" rows="2" maxlength="4000">${esc(x.body)}</textarea>`)}
      <div class="lx-two">${fld('يبدأ',`<input type="datetime-local" id="lxXo" value="${toLocal(x.opens)}">`)}${fld('يُغلق',`<input type="datetime-local" id="lxXc" value="${toLocal(x.closes)}">`)}${fld('المدة (دقيقة)',`<input type="number" id="lxXm" min="1" max="600" value="${x.mins}">`)}${fld('عدد المحاولات',`<input type="number" id="lxXr" min="1" max="10" value="${x.tries}">`)}</div>
      ${fld('متى يرى المتدرب درجته؟',`<select id="lxXs">${op('now','فور التسليم')}${op('close','بعد إغلاق الاختبار')}${op('hold','عندما أعلنها بنفسي')}</select>`)}
      ${tgl('lxXh','ترتيب عشوائي للأسئلة والخيارات لكل متدرب',x.shuffle)}${tgl('lxXk','إظهار الإجابات الصحيحة بعد إغلاق الاختبار',x.showKey)}
      <div class="lx-row" style="margin-top:12px"><div class="stitle lx-grow" style="margin:0">الأسئلة</div><span class="lx-chip b" id="lxQn"></span></div><div id="lxQs"></div>
      ${S.ed.locked?'':`<div class="lx-addq">${Object.keys(QT).map(t=>`<button type="button" class="btn btn-out btn-sm" onclick="lx.qn('${t}')">＋ ${QT[t]}</button>`).join('')}</div>`}`,
      `<button class="btn btn-b" data-s="published">${x.status==='published'?'حفظ':'نشر الاختبار'}</button>${x.status==='published'&&S.ed.locked?'':`<button class="btn btn-out" data-s="draft">${x.status==='published'?'إلغاء النشر':'حفظ كمسودة'}</button>`}`,'lx-wide');
    qsPaint();
    ov.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>run(b,async()=>{
      await call('lmsExamSave',{id,secs:secVals(ov),title:$('lxXt').value,body:$('lxXb').value,opens:fromLocal($('lxXo').value),closes:fromLocal($('lxXc').value),mins:$('lxXm').value,tries:$('lxXr').value,show:$('lxXs').value,shuffle:$('lxXh').checked,showKey:$('lxXk').checked,status:b.dataset.s,questions:S.ed.qs},60000);
      ov.remove(); showToast(b.dataset.s==='draft'?'حُفظت المسودة':'تم حفظ الاختبار','s'); reload('exams'); })); }); },
  async xDel(id){ const x=S.exams.find(y=>y.id===id); if(await ask(`حذف «${x.title}»؟${x.took?` أدّاه ${x.took} متدرب ولن تظهر نتائجهم بعد الحذف.`:''}`,'حذف'))run(null,async()=>{ await call('lmsExamDelete',{id}); reload('exams'); }); },
  xRelease(id,on,b){ run(b,async()=>{ await call('lmsExamRelease',{id,on}); showToast(on?'أُعلنت النتائج للمتدربين':'أُخفيت النتائج','s'); await reload('exams'); }); },
  xResults(id,b){ return run(b,async()=>{
    const r=await call('lmsExamResults',{id}), x=r.exam, best=t=>{ const d=t.filter(y=>y.status==='done'&&!y.pending); return d.length?Math.max(...d.map(y=>y.score)):null; };
    const sc=r.rows.map(y=>best(y.tries)).filter(v=>v!=null), avg=sc.length?Math.round(sc.reduce((a,v)=>a+v,0)/sc.length*10)/10:null;
    const ov=modal(`📊 ${esc(x.title)}`,`<div class="lx-meta">${chip(`أدّاه ${r.rows.filter(y=>y.tries.length).length} من ${r.rows.length}`,'b')}${avg!=null?chip(`المتوسط ${avg} من ${x.max}`,'g')+chip(`الأعلى ${Math.max(...sc)}`)+chip(`الأدنى ${Math.min(...sc)}`):''}</div>
      <div class="gtable"><table><thead><tr><th>المتدرب</th><th>الشعبة</th><th>الدرجة</th><th>خروج من الصفحة</th><th></th></tr></thead><tbody>${r.rows.map(y=>y.tries.length?y.tries.map((t,i)=>`<tr><td data-notx>${esc(y.name)}${y.tries.length>1?` <span class="lx-sub">محاولة ${i+1}</span>`:''}</td><td>${esc(y.grp)}</td><td>${t.status==='active'?chip('يؤديه الآن','y'):t.pending?chip('يحتاج تصحيحاً','y'):`<b>${t.score}</b> / ${x.max}`}</td><td>${t.leaves||'—'}</td><td>${t.status==='done'?`<button class="btn btn-out btn-sm" onclick="this.closest('.modal-overlay').remove();lx.xReview('${jsq(t.id)}',this,'${jsq(id)}')">${t.pending&&isT()?'تصحيح':'عرض'}</button>`:''}</td></tr>`).join(''):`<tr><td data-notx>${esc(y.name)}</td><td>${esc(y.grp)}</td><td class="lx-sub">لم يؤدّه</td><td>—</td><td></td></tr>`).join('')}</tbody></table></div>
      ${r.stats.some(q=>q.pct!=null)?`<details class="lx-det"><summary>نسبة الإجابة الصحيحة لكل سؤال</summary>${r.stats.map((q,i)=>`<div class="lx-stat"><span data-notx>${i+1}. ${esc(q.text.slice(0,90))}</span><b>${q.pct==null?'—':q.pct+'%'}</b><i style="width:${q.pct||0}%"></i></div>`).join('')}</details>`:''}`,user.role==='t'?'<button class="btn btn-out" data-t>📊 نقل الدرجات إلى بنود المقرر</button>':'','lx-wide');
    const t=ov.querySelector('[data-t]'); if(t)t.onclick=()=>toGrades(x,r.rows.map(y=>({sid:y.sid,score:best(y.tries)}))); }); },
  xReview(id,b,exam){ return run(b,async()=>{
    const r=await call('lmsExamReview',{id}), staff=!!exam, man=staff&&isT(), t=r.attempt;
    const show=q=>{ const a=q.answer;
      if(q.type==='mcq'||q.type==='multi'){ const A=a==null?[]:[].concat(a), K=[].concat(q.ans); return q.opts.map((o,i)=>`<div class="lx-ro ${K.includes(i)?'ok':A.includes(i)?'no':''}">${A.includes(i)?'●':'○'} <span data-notx>${esc(o)}</span>${K.includes(i)?' ✓':''}</div>`).join('')+(A.length?'':'<div class="lx-sub">لم يُجب</div>'); }
      if(q.type==='tf')return `<div class="lx-ro ${a==null?'':a===q.ans?'ok':'no'}">الإجابة: ${a==null?'لم يُجب':a?'صح':'خطأ'}</div>${a!==q.ans?`<div class="lx-ro ok">الصحيح: ${q.ans?'صح':'خطأ'}</div>`:''}`;
      return `<div class="lx-quote">${a?ut(a):'<span class="lx-sub">لم يُجب</span>'}</div>${(q.ans||[]).length?`<div class="lx-sub" data-notx>الإجابات المقبولة: ${q.ans.map(esc).join('، ')}</div>`:''}`; };
    const ov=modal(staff?`${man?'تصحيح':'إجابات'}: ${esc(t.name)}`:esc(r.exam.title),`<div class="lx-meta">${chip(t.pending?'يحتاج تصحيحاً':`الدرجة ${t.score} من ${r.exam.max}`,t.pending?'y':'g')}${staff&&t.leaves?chip(`خرج من الصفحة ${t.leaves} مرة`,'y'):''}</div>${r.questions.map((q,i)=>`<div class="lx-card"><div class="lx-row" style="align-items:flex-start"><div class="lx-grow">${ut(`${i+1}. ${q.text}`)}</div>${man?`<label class="lx-pts"><input type="number" min="0" max="${q.pts}" step="0.25" aria-label="درجة السؤال ${i+1}" data-q="${esc(q.id)}" value="${q.got==null?'':q.got}"> / ${q.pts}</label>`:chip(`${q.got==null?'—':q.got} / ${q.pts}`,q.got===q.pts?'g':q.got?'y':'r')}</div>${qImg(q.img)}${show(q)}</div>`).join('')}`,staff?(man?'<button class="btn btn-b" data-s>حفظ التصحيح</button>':'')+'<button class="btn btn-out" data-b>رجوع للنتائج</button>':'','lx-wide');
    loadImgs(ov);
    if(staff)ov.querySelector('[data-b]').onclick=()=>{ov.remove();X.xResults(exam);};
    if(man){
      ov.querySelector('[data-s]').onclick=e=>run(e.target,async()=>{ const marks={}; ov.querySelectorAll('[data-q]').forEach(i=>{ const q=r.questions.find(z=>z.id===i.dataset.q); if(i.value===''||Number(i.value)!==q.auto)marks[q.id]=i.value; else if(q.manual)marks[q.id]=''; }); const o=await call('lmsAttemptGrade',{id,marks}); ov.remove(); showToast(o.pending?'حُفظ — ما زالت أسئلة بلا درجة':`حُفظ التصحيح: ${o.score}`,o.pending?'w':'s'); S.at.exams=0; X.xResults(exam); }); } }); },
  /* ── أداء الاختبار ── */
  xIntro(id){ const x=S.exams.find(y=>y.id===id), act=x.my.some(t=>t.status==='active');
    const ov=modal(esc(x.title),`${x.body?ut(x.body):''}<ul class="lx-rules"><li>المدة <b>${x.mins} دقيقة</b> من لحظة البدء، ولا تتوقف إذا خرجت من الصفحة.</li><li>تُحفظ إجاباتك تلقائياً، وتقدر ترجع وتكمل من نفس المكان قبل انتهاء الوقت.</li><li>عند انتهاء الوقت يُسلَّم الاختبار تلقائياً.</li><li>يُسجَّل عدد مرات خروجك من صفحة الاختبار ويراه المدرب.</li></ul>`,`<button class="btn btn-b" data-s>${act?'متابعة':'ابدأ الآن'}</button>`,'lx-sm');
    ov.querySelector('[data-s]').onclick=e=>run(e.target,async()=>{ const r=await call('lmsExamStart',{id}); ov.remove(); take(r); }); },
  ans(id,v,multi,on){ const E=S.ex; if(!E)return; if(multi){ const a=E.a[id]||[]; E.a[id]=on?[...a.filter(x=>x!==v),v]:a.filter(x=>x!==v); if(!E.a[id].length)delete E.a[id]; } else if(v==='')delete E.a[id]; else E.a[id]=v; E.dirty=true; try{LS.setItem(E.key,JSON.stringify(E.a));}catch(_){} prog(); },
  jump(i){ document.querySelectorAll('.lx-exam .lx-eq')[i].scrollIntoView({behavior:'smooth',block:'start'}); },
  async finish(auto){ const E=S.ex; if(!E||E.end)return;
    const miss=E.qs.filter(q=>E.a[q.id]==null).length;
    if(!auto&&!await ask(miss?`بقي ${miss} سؤال بلا إجابة. هل تريد التسليم؟`:'تسليم الاختبار؟ لا يمكنك تعديل إجاباتك بعد التسليم.','تسليم'))return;
    if(!S.ex||E.end)return; E.end=true; const b=$('lxFin'); if(b){b.disabled=true;b.textContent='جاري التسليم…';} E.el.querySelector('.lx-ebody').inert=true;
    if(E.saving)await E.saving;
    for(let i=0;;i++){
      try{ const r=await call('lmsExamSubmit',{id:E.id,answers:E.a,leaves:E.leaves}); return over(r); }
      catch(e){
        if(e.code==='done')return over(null);
        if(e.code&&e.code!=='server'&&e.code!=='busy'){ E.end=false; E.el.querySelector('.lx-ebody').inert=false; if(b){b.disabled=false;b.textContent='تسليم الاختبار';} return showToast(e.message,'e'); }
        if(b)b.textContent='الاتصال متقطع — نعيد التسليم…';
        if(i===2)showToast('إجاباتك محفوظة على جهازك. لا تغلق الصفحة حتى يكتمل التسليم.','w');
        await new Promise(z=>setTimeout(z,Math.min(15000,1500*(i+1))+Math.random()*1500)); } } }
};
function take(r){
  const key='bla_exam_'+r.attempt.id; let loc={}; try{ loc=JSON.parse(LS.getItem(key)||'{}'); }catch(_){}
  const E=S.ex={id:r.attempt.id,qs:r.questions,a:Object.assign({},r.attempt.answers,loc),end:false,endAt:r.attempt.endAt,leaves:0,key,dirty:Object.keys(loc).length>0,next:Date.now()+45000+Math.random()*20000};
  const el=E.el=document.createElement('div'); el.className='lx-exam'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true');
  el.innerHTML=`<header><div class="lx-grow"><b data-notx>${esc(r.exam.title)}</b><div class="lx-sub" id="lxSv">تُحفظ إجاباتك تلقائياً</div></div><div id="lxTm" role="timer" class="lx-timer"></div></header>
    <nav class="lx-dots" aria-label="الأسئلة">${E.qs.map((q,i)=>`<button onclick="lx.jump(${i})" aria-label="السؤال ${i+1}">${i+1}</button>`).join('')}</nav>
    <div class="lx-ebody">${E.qs.map((q,i)=>`<section class="lx-card lx-eq"><div class="lx-row" style="align-items:flex-start"><div class="lx-grow">${ut(`${i+1}. ${q.text}`,'lx-qt')}</div>${chip(`${q.pts} درجة`)}</div>${qImg(q.img)}${qIn(q,E.a[q.id])}</section>`).join('')}<button class="btn btn-b lx-fin" id="lxFin" onclick="lx.finish()">تسليم الاختبار</button></div>`;
  document.body.appendChild(el); document.body.style.overflow='hidden'; const aw=$('assistWidget'); if(aw)aw.style.visibility='hidden';
  loadImgs(el); prog(); tick(); E.t=setInterval(tick,1000);
  E.vis=()=>{ if(document.visibilityState==='hidden'){ E.leaves++; E.dirty=true; save(); } else showToast('سُجّل خروجك من صفحة الاختبار','w'); };
  E.bye=e=>{ e.preventDefault(); e.returnValue=''; };
  document.addEventListener('visibilitychange',E.vis); window.addEventListener('beforeunload',E.bye);
}
function qIn(q,a){
  const id=jsq(q.id), n='x'+esc(q.id);
  if(q.type==='mcq'||q.type==='multi'){ const m=q.type==='multi'; return `<div class="lx-opts">${m?'<div class="lx-hint">اختر كل الإجابات الصحيحة</div>':''}${q.opts.map(o=>`<label><input type="${m?'checkbox':'radio'}" name="${n}" ${(m?(a||[]).includes(o.i):a===o.i)?'checked':''} onchange="lx.ans('${id}',${o.i},${m},this.checked)"><span data-notx dir="auto">${esc(o.t)}</span></label>`).join('')}</div>`; }
  if(q.type==='tf')return `<div class="lx-opts lx-tf">${[[1,'صح'],[0,'خطأ']].map(([v,t])=>`<label><input type="radio" name="${n}" ${a===v?'checked':''} onchange="lx.ans('${id}',${v})"><span>${t}</span></label>`).join('')}</div>`;
  return q.type==='short'?`<input class="lp-in" dir="auto" maxlength="300" aria-label="إجابتك" placeholder="إجابتك" value="${escAttr(a||'')}" oninput="lx.ans('${id}',this.value)">`:`<textarea class="lp-in" dir="auto" rows="6" maxlength="6000" aria-label="إجابتك" placeholder="اكتب إجابتك" oninput="lx.ans('${id}',this.value)">${esc(a||'')}</textarea>`;
}
function prog(){ const E=S.ex; E.el.querySelectorAll('.lx-dots button').forEach((b,i)=>b.classList.toggle('on',E.a[E.qs[i].id]!=null)); }
function tick(){
  const E=S.ex; if(!E)return; const s=Math.max(0,Math.ceil((E.endAt-now())/1000)), t=$('lxTm');
  t.textContent=(s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s%3600/60))+':'+pad(s%60); t.classList.toggle('low',s<=300);
  if(s===300)showToast('بقي 5 دقائق','w');
  if(!s)return X.finish(true);
  if(E.dirty&&!E.end&&!E.saving&&Date.now()>E.next)save();
}
/* حفظٌ متباعد وعشوائي قليلاً: Apps Script لا يحتمل شعبةً كاملة تحفظ في الثانية نفسها */
function save(){
  const E=S.ex; if(!E||E.end||E.saving)return; E.dirty=false; E.next=Date.now()+45000+Math.random()*20000;
  E.saving=call('lmsExamAnswers',{id:E.id,answers:E.a,leaves:E.leaves}).then(r=>{ E.endAt=r.endAt; const s=$('lxSv'); if(s)s.textContent='حُفظت إجاباتك '+when(now()).split('· ')[1]; },
    e=>{ E.dirty=true; const s=$('lxSv'); if(s)s.textContent='محفوظة على جهازك — بانتظار الاتصال'; if(e.code==='done')over(null); }).then(()=>{E.saving=null;});
}
function over(r){
  const E=S.ex; if(!E)return; clearInterval(E.t); document.removeEventListener('visibilitychange',E.vis); window.removeEventListener('beforeunload',E.bye);
  E.el.remove(); document.body.style.overflow=''; const aw=$('assistWidget'); if(aw)aw.style.visibility=''; try{LS.removeItem(E.key);}catch(_){} S.ex=null;
  const t=r&&r.result; modal('✅ سُلّم الاختبار',empty('🎉',t&&t.score!=null&&!hid()?`<div class="lx-big">${t.score} / ${r.max}</div>درجتك`:t&&t.pending&&!t.held?'وصلت إجاباتك، وتظهر درجتك بعد أن يصحّحها المدرب.':'وصلت إجاباتك. ستظهر النتيجة هنا عند إعلانها.'),'','lx-sm');
  reload('exams'); refreshHome();
}

/* ═════════ الرئيسية والإشعارات ═════════ */
let homeAt=0;
async function refreshHome(){
  if(!user||!SESSION.token)return; homeAt=Date.now();
  try{ S.home=await call('lmsHome'); S.homeFor=user.id; const h=$('lx-home'); if(h)h.innerHTML=homeIn(); updateNotifBadges(); if(typeof updateFabDot==='function')updateFabDot(); }catch(_){}
}
const mine=()=>user&&S.home&&S.homeFor===user.id?S.home:null;
function homeIn(){
  const h=mine(); if(!h)return ''; const go=(pg,t)=>`onclick="mobNav('${pg}',null,'${user.role}')"`;
  if(!isS())return h.todo?`<div class="alert aw lx-click" role="button" tabindex="0" ${go('assigns')}><span class="aicon">📥</span><b>${h.todo}</b> تسليم بانتظار التصحيح</div>`:'';
  const l=h.exams.map(x=>`<div class="lx-row lx-due" role="button" tabindex="0" ${go('exams')}><span>🧪</span><div class="lx-grow"><b data-notx>${esc(x.title)}</b><div class="lx-sub" data-notx>${esc(x.course)}</div></div>${x.active?chip('جارٍ الآن','y'):x.opens>now()?chip(when(x.opens),'b'):chip('مفتوح · '+left(x.closes),'g')}</div>`)
    .concat(h.assigns.map(a=>`<div class="lx-row lx-due" role="button" tabindex="0" ${go('assigns')}><span>📤</span><div class="lx-grow"><b data-notx>${esc(a.title)}</b><div class="lx-sub" data-notx>${esc(a.course)}</div></div>${a.back?chip('↩️ يحتاج تعديلاً','y'):chip(left(a.due),a.due-now()<864e5?'y':'b')}</div>`));
  return l.length?`<div class="lx-card"><div class="stitle" style="margin-bottom:8px">⏰ مطلوب منك</div>${l.slice(0,5).join('')}</div>`:'';
}
function homeCard(){ if(Date.now()-homeAt>20000)setTimeout(refreshHome,0); return `<div id="lx-home" class="lx">${homeIn()}</div>`; }

const VIEW={community:viewCommunity,assigns:viewAssigns,exams:viewExams};
[sPgs,tPgs,aPgs].forEach(P=>{ P.community=()=>page('community'); P.assigns=()=>page('assigns'); P.exams=()=>page('exams'); });
[sPgs,tPgs].forEach(P=>{ const h=P.home; P.home=()=>{ const s=h(), i=P===sPgs&&typeof isGraduate==='function'&&isGraduate(); return i?s:homeCard()+s; }; });
const baseNotifs=getNotifications;
window.getNotifications=function(){
  const l=baseNotifs(), h=mine(); if(!h)return l; const add=[];
  (h.exams||[]).forEach(x=>{ if(x.active||x.opens<=now())add.push({pg:'exams',t:'اختبار مفتوح',s:x.title,w:left(x.closes),k:x.id,type:'aw',icon:'🧪',msg:`اختبار مفتوح: ${esc(x.title)} — ${left(x.closes)}`}); });
  (h.assigns||[]).forEach(a=>{ if(a.back)add.push({pg:'assigns',t:'واجب أعاده المدرب للتعديل',s:a.title,k:a.id+'b',type:'aw',icon:'↩️',msg:`أعاد المدرب واجباً للتعديل: ${esc(a.title)}`}); else if(a.due>now()&&a.due-now()<2*864e5)add.push({pg:'assigns',t:'واجب قريب موعده',s:a.title,w:left(a.due),k:a.id,type:'aw',icon:'📤',msg:`واجب قريب: ${esc(a.title)} — ${left(a.due)}`}); });
  if(h.todo)add.push({pg:'assigns',n:h.todo,t:'تسليم بانتظار التصحيح',type:'aw',icon:'📥',msg:`${h.todo} تسليم بانتظار التصحيح`});
  if(h.reports)add.push({pg:'community',n:h.reports,t:'بلاغ مفتوح في المجتمع',type:'ad',icon:'🚩',msg:`${h.reports} بلاغ مفتوح في المجتمع`});
  return add.concat(l);
};
/* تبديل الحساب على الجهاز نفسه: لا يبقى شيء من حساب سابق */
const baseShow=showApp;
window.showApp=function(){ const id=user&&user.role+user.id; if(S.who!==id){ Object.assign(S,{who:id,home:null,tab:'all',scope:'all',feeds:{},groups:null,open:{},drafts:{},up:{},assigns:null,exams:null,secs:[],at:{},err:{}}); homeAt=0; for(const k in BLOBS){ URL.revokeObjectURL(BLOBS[k].url); delete BLOBS[k]; } } baseShow(); if(user&&user.role==='a')refreshHome(); };
window.lx=Object.assign({reload,home:refreshHome,upAdd,openFile,secFilter,upDel(k,i){ S.up[k].splice(i,1); upPaint(k); }},C,A,X);
})();
