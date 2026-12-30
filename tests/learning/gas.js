/* بيئة Apps Script مصغّرة تشغّل ملفات backend/*.gs الحقيقية داخل Node.
   البيانات كلها وهمية. */
const vm=require('vm'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const TERM='الفصل الأول 1448';
const H=['المفتاح','الرقم','الاسم','الشعبة','الرمز','المقرر','المدرب','الدرجة','الغياب','التقدير','النصف','الحالة'];
const reg=(sid,name,grp,code,course,tr,st='حالي')=>[code+'-'+sid,sid,name,grp,code,course,tr,'0','0','',TERM,st];
const SEED=[H,
  reg('1001','سالم التجريبي','10','101 حاسب','مبادئ الحاسب','مدرب أول'),reg('1002','نورة التجريبية','10','101 حاسب','مبادئ الحاسب','مدرب أول'),
  reg('1003','فهد التجريبي','11','101 حاسب','مبادئ الحاسب','مدرب أول'),reg('1004','هند التجريبية','12','205 كهر','دوائر كهربائية','مدرب ثان'),
  reg('1001','سالم التجريبي','10','205 كهر','دوائر كهربائية','مدرب ثان','سابق')];
const USERS={s1:{role:'s',id:'1001',name:'سالم التجريبي'},s2:{role:'s',id:'1002',name:'نورة التجريبية'},s3:{role:'s',id:'1003',name:'فهد التجريبي'},s4:{role:'s',id:'1004',name:'هند التجريبية'},
  t1:{role:'t',id:'501',name:'مدرب أول'},t2:{role:'t',id:'502',name:'مدرب ثان'},a1:{role:'a',id:'1',name:'مشرف تجريبي'}};
function make(){
  const clock={skew:0}, props={}, cache={}, drive={};
  class Sheet{
    constructor(n,rows){this.n=n;this.r=rows||[];this.max=1000;}
    getLastRow(){return this.r.length;} getMaxRows(){return this.max;} insertRowsAfter(a,n){this.max+=n;} setFrozenRows(){} getMaxColumns(){return this.w||26;} insertColumnsAfter(a,n){this.w=(this.w||26)+n;}
    appendRow(v){this.r.push(v.map(x=>this.cell(x)));}
    cell(v){ if(typeof v==='string'&&v[0]==='=')throw new Error('formula injected: '+v); if(String(v).length>50000)throw new Error('cell too big'); return String(v); }
    getRange(r,c,nr=1,nc=1){ const S=this,o={setNumberFormat:()=>o,
      setValues(v){ if(r+nr-1>S.max||c+nc-1>S.getMaxColumns())throw new Error('range out of bounds'); if(v.length!==nr||v.some(x=>x.length!==nc))throw new Error('bad dims'); v.forEach((row,i)=>{ const R=S.r[r-1+i]=S.r[r-1+i]||[]; row.forEach((x,j)=>R[c-1+j]=S.cell(x)); }); return o; }, setValue:v=>o.setValues([[v]]),
      getValues:()=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>(S.r[r-1+i]||[])[c-1+j]??'')), getDisplayValues:()=>o.getValues()}; return o; }
  }
  const sheets={'سجل المقررات':new Sheet('r',SEED.map(r=>r.slice()))};
  const ss={getSheetByName:n=>sheets[n]||null,insertSheet:n=>sheets[n]=new Sheet(n)};
  class D extends Date{ constructor(...a){ a.length?super(...a):super(Date.now()+clock.skew); } static now(){return Date.now()+clock.skew;} }
  const out=t=>({t,getContent(){return this.t;},setMimeType(){return this;}});
  const ctx=vm.createContext({console,Date:D,Math,JSON,
    SpreadsheetApp:{getActiveSpreadsheet:()=>ss,flush(){}},ContentService:{createTextOutput:out,MimeType:{}},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>{props[k]=v;}})},
    CacheService:{getScriptCache:()=>({get:k=>{const c=cache[k];return c&&c.e>D.now()?c.v:null;},put:(k,v,s)=>{if(v.length>1e5)throw new Error('big');cache[k]={v,e:D.now()+s*1000};}})},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
    Utilities:{getUuid:()=>crypto.randomUUID(),base64Decode:s=>[...Buffer.from(s,'base64')],base64Encode:b=>Buffer.from(b).toString('base64'),newBlob:(b,m,n)=>({b,getBytes:()=>b})},
    DriveApp:{createFolder:()=>({getId:()=>'fold',createFile:b=>{const id='d'+Object.keys(drive).length;drive[id]=b;return{getId:()=>id};}}),getFolderById:()=>ctx.DriveApp.createFolder(),getFileById:id=>({getBlob:()=>drive[id]})}});
  for(const f of ['06_Learning.gs','07_Learning_Auth.gs'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../../backend',f),'utf8'),ctx,{filename:f});
  /* بدائل دوال Code.gs التي تستعملها 07_Learning_Auth.gs */
  const flags={hide:false}; ctx.TAB={records:'سجل المقررات',schedule:'الجدول'}; ctx.ssOne_=()=>ss; ctx.safeValues_=n=>sheets[n]?sheets[n].r:[];
  ctx.nameKey_=s=>String(s||'').replace(/^م\.\s*/,'').replace(/[أإآ]/g,'ا').replace(/\s+/g,''); ctx.gradesHidden_=pl=>pl.role==='s'&&flags.hide;
  ctx.verifyToken_=t=>USERS[t]?{uid:USERS[t].id,role:USERS[t].role,name:USERS[t].name}:null; ctx.getSheet_=p=>JSON.parse(ctx.doGet({parameter:p}).t);
  ctx.doGet=e=>{ const u=USERS[e.parameter.token]; if(!u)return out('{"ok":false,"error":"invalid_token"}');
    return out(JSON.stringify({ok:true,values:sheets['سجل المقررات'].r.filter((r,i)=>!i||u.role==='a'||(u.role==='t'?r[6]===u.name:r[1]===u.id))})); };
  const call=(who,action,p)=>JSON.parse(ctx.LMS_tryHandle_({parameter:{},postData:{contents:JSON.stringify({...p,token:who,action})}}).getContent());
  return {add:(n,r)=>sheets[n]=new Sheet(n,r),reg,ctx,call,clock,flags,sheets,drive,ok(...a){const r=call(...a);if(r.status!=='ok')throw new Error(a[1]+': '+r.msg);return r;}};
}
module.exports={make,USERS,SEED,TERM};
