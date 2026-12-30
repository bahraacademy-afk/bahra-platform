/* ============================================================================
 *  📗 12-excel.js — قراءة ملفات ‎.xlsx وكتابتها داخل المتصفح، بلا مكتبة خارجية.
 *  الملف لا يخرج من جهاز المستخدم: يُقرأ هنا وتُعاد خلاياه نصوصاً وأرقاماً.
 *    XL.read(file)  → [{name, rows:[[خلية,…],…]}]    والخلية {v:نص, n:رقم, d:هل هي تاريخ}
 *    XL.save(name, sheets) → يُنزّل ملفاً
 * ============================================================================ */
(function(){
'use strict';
const MAX_ZIP=8*1024*1024, MAX_OUT=60*1024*1024, MAX_ROWS=3000, MAX_COLS=60;
const fail=m=>{ throw new Error(m); };
const NOT_XLSX='الملف ليس بصيغة xlsx. افتحه في إكسل، ثم «حفظ باسم»، واختر Excel Workbook بلا كلمة مرور';

/* ═════════ القراءة ═════════ */
async function unzip(buf){
  const u8=new Uint8Array(buf), dv=new DataView(buf); let e=u8.length-22;
  if(u8.length<22||dv.getUint32(0,true)!==0x04034b50)fail(NOT_XLSX);
  while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)fail('الملف تالف أو لم يكتمل تنزيله');
  const out={}; let p=dv.getUint32(e+16,true), total=0;
  for(let n=dv.getUint16(e+10,true);n>0;n--){
    if(p+46>u8.length||dv.getUint32(p,true)!==0x02014b50)fail('الملف تالف أو لم يكتمل تنزيله');
    const how=dv.getUint16(p+10,true), size=dv.getUint32(p+20,true), real=dv.getUint32(p+24,true), nl=dv.getUint16(p+28,true), at=dv.getUint32(p+42,true);
    const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl)).replace(/^\//,'');
    if(/\.(xml|rels)$/i.test(name))out[name.toLowerCase()]=async()=>{
      if((total+=real)>MAX_OUT)fail('الملف كبير جداً — استعمل القالب الجاهز');
      const s=at+30+dv.getUint16(at+26,true)+dv.getUint16(at+28,true), raw=u8.subarray(s,s+size);
      if(how===0)return new TextDecoder().decode(raw);
      if(how!==8)fail(NOT_XLSX);
      if(typeof DecompressionStream!=='function')fail('متصفحك قديم ولا يقرأ ملفات إكسل — حدّثه ثم أعد المحاولة');
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
    p+=46+nl+dv.getUint16(p+30,true)+dv.getUint16(p+32,true);
  }
  return async(name,need)=>{ const f=out[name.toLowerCase()]; if(!f){ if(need)fail(NOT_XLSX); return null; } return new DOMParser().parseFromString(await f(),'application/xml'); };
}
const all=(n,t)=>n?[...n.getElementsByTagNameNS('*',t)]:[];
const unesc=s=>s.replace(/_x([0-9A-Fa-f]{4})_/g,(m,h)=>{ const c=parseInt(h,16); return c===13?'':String.fromCharCode(c); });
const textOf=n=>unesc(all(n,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join(''));
const colNo=ref=>{ let n=0; for(const c of ref.replace(/[^A-Z]/gi,'').toUpperCase())n=n*26+c.charCodeAt(0)-64; return n-1; };
async function read(file){
  if(file.size>MAX_ZIP)fail('الملف أكبر من 8 ميجابايت — احذف الصور منه وأعد المحاولة');
  const get=await unzip(await file.arrayBuffer()), wb=await get('xl/workbook.xml',true), rel={};
  all(await get('xl/_rels/workbook.xml.rels',true),'Relationship').forEach(r=>{ const t=r.getAttribute('Target'); rel[r.getAttribute('Id')]=t[0]==='/'?t.slice(1):'xl/'+t; });
  const strs=all(await get('xl/sharedStrings.xml'),'si').map(textOf), st=await get('xl/styles.xml'), fm={};
  all(st,'numFmt').forEach(f=>{ fm[f.getAttribute('numFmtId')]=f.getAttribute('formatCode')||''; });
  /* تنسيق كل خلية: تاريخ أو نسبة أو غيرهما */
  const kinds=all(all(st,'cellXfs')[0],'xf').map(x=>{ const id=+x.getAttribute('numFmtId'), c=(fm[id]||'').replace(/"[^"]*"|\[[^\]]*\]|\\./g,''); return (id>=14&&id<=22)||(id>=45&&id<=47)||/[dmyhs]/i.test(c.replace(/general/i,''))?'d':id===9||id===10||c.includes('%')?'p':''; });
  const shift=all(wb,'workbookPr').some(x=>/^(1|true)$/.test(x.getAttribute('date1904')||''))?1462:0, out=[];
  for(const s of all(wb,'sheet')){
    const id=[...s.attributes].find(a=>a.localName==='id'&&a.name!=='sheetId'), path=id&&rel[id.value]; if(!path)continue;
    const doc=await get(path); if(!doc)continue; const rows=[]; let auto=0;
    for(const r of all(doc,'row').slice(0,MAX_ROWS)){
      const ri=+r.getAttribute('r')||auto+1; auto=ri; if(ri>MAX_ROWS*2)break; const row=rows[ri-1]=[]; let ci=-1;
      for(const c of all(r,'c')){
        const ref=c.getAttribute('r'); ci=ref?colNo(ref):ci+1; if(ci>=MAX_COLS)break;
        const t=c.getAttribute('t'), raw=(all(c,'v')[0]||{}).textContent; let o=null;
        if(t==='inlineStr')o={v:textOf(c)};
        else if(raw==null||raw==='')continue;
        else if(t==='s')o={v:strs[+raw]||''};
        else if(t==='str')o={v:unesc(raw)};
        else if(t==='b')o={v:raw==='1'?'TRUE':'FALSE'};
        else if(t==='e')o={v:raw,bad:true};
        else { const n=Number(raw), k=kinds[+c.getAttribute('s')||0], f=x=>String(Number(x.toPrecision(15))); o=k==='d'?{v:raw,n:n+shift,d:true}:k==='p'?{v:f(n*100)+'%',n}:{v:isFinite(n)?f(n):raw,n}; }
        o.v=o.v.trim(); if(o.v!=='')row[ci]=o;
      }
    }
    out.push({name:s.getAttribute('name')||'',rows});
  }
  return out;
}

/* ═════════ الكتابة ═════════
   sheets: [{name, cols:[{w,s}], rows:[[قيمة أو {v,s}]], freeze, list:[{at:'A2:A301', items:[…]}], merge:['A1:C1'], height:{1:24}}]
   s: h ترويسة · t نص · n رقم · d تاريخ · b عنوان صف · c شرح · T عنوان كبير · x مثال */
const SX={'':0,h:1,t:2,n:3,d:4,b:5,c:6,T:7,x:8};
const xe=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const HEAD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main', RNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const L=i=>i>25?L(Math.floor(i/26)-1)+L(i%26):String.fromCharCode(65+i);
const serial=ms=>{ const d=new Date(ms); return (Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes())-Date.UTC(1899,11,30))/864e5; };
function sheetXml(s,i){
  const cell=(c,r,k)=>{ if(c==null||c==='')return ''; const o=typeof c==='object'?c:{v:c}, a=`r="${L(k)}${r+1}" s="${SX[o.s||(s.cols[k]||{}).s||'']}"`;
    return o.v==null||o.v===''?`<c ${a}/>`:typeof o.v==='number'?`<c ${a}><v>${o.v}</v></c>`:`<c ${a} t="inlineStr"><is><t xml:space="preserve">${xe(o.v)}</t></is></c>`; };
  const ls=s.list||[];
  return `${HEAD}<worksheet xmlns="${NS}"><sheetViews><sheetView rightToLeft="1" ${i?'':'tabSelected="1" '}workbookViewId="0">${s.freeze?`<pane ySplit="${s.freeze}" topLeftCell="A${s.freeze+1}" activePane="bottomLeft" state="frozen"/>`:''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/>`
    +`<cols>${s.cols.map((c,k)=>`<col min="${k+1}" max="${k+1}" width="${c.w}" style="${SX[c.s||'']}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r,k)=>`<row r="${k+1}"${(s.height||{})[k+1]?` ht="${s.height[k+1]}" customHeight="1"`:''}>${r.map((c,j)=>cell(c,k,j)).join('')}</row>`).join('')}</sheetData>`
    +`${(s.merge||[]).length?`<mergeCells count="${s.merge.length}">${s.merge.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}${ls.length?`<dataValidations count="${ls.length}">${ls.map(d=>`<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="قيمة غير معروفة" error="اختر من القائمة" sqref="${d.at}"><formula1>"${xe(d.items.join(','))}"</formula1></dataValidation>`).join('')}</dataValidations>`:''}</worksheet>`;
}
const side=['left','right','top','bottom'].map(x=>`<${x} style="thin"><color rgb="FFD5DBE5"/></${x}>`).join('');
const xf=(num,font,fill,bd,h)=>`<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="${bd}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h||'right'}" vertical="center" wrapText="1" readingOrder="2"/></xf>`;
const fill=c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
const font=(x,sz,c)=>`<font>${x}<sz val="${sz}"/><color rgb="FF${c}"/><name val="Arial"/></font>`;
const STYLES=`${HEAD}<styleSheet xmlns="${NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy/mm/dd\\ hh:mm"/></numFmts><fonts count="5">${font('',11,'1F2937')}${font('<b/>',11,'FFFFFF')}${font('<b/>',11,'1F2937')}${font('',10,'6B7280')}${font('<b/>',16,'1E3A5F')}</fonts>`
  +`<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('1E3A5F')}${fill('EEF3F9')}${fill('F0FAF4')}</fills><borders count="2"><border><left/><right/><top/><bottom/></border><border>${side}</border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
  +`<cellXfs count="9">${xf(0,0,0,0)}${xf(0,1,2,1,'center')}${xf(49,0,0,1)}${xf(0,0,0,1,'center')}${xf(164,0,0,1,'center')}${xf(0,2,3,1)}${xf(0,3,0,0)}${xf(0,4,0,0)}${xf(49,0,4,1)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
const CRC=Array.from({length:256},(_,n)=>{ for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1; return n>>>0; });
function zip(files){
  const enc=new TextEncoder(), parts=[], dir=[]; let at=0;
  for(const [name,text] of files){
    const nm=enc.encode(name), d=enc.encode(text); let c=-1; for(const b of d)c=CRC[(c^b)&255]^c>>>8;
    const h=new DataView(new ArrayBuffer(26)); h.setUint16(0,20,true); h.setUint16(2,0x800,true); h.setUint32(6,0x5a210000,true); h.setUint32(10,(c^-1)>>>0,true); h.setUint32(14,d.length,true); h.setUint32(18,d.length,true); h.setUint16(22,nm.length,true);
    const hb=new Uint8Array(h.buffer); parts.push(new Uint8Array([80,75,3,4]),hb,nm,d);
    const t=new DataView(new ArrayBuffer(14)); t.setUint32(10,at,true); dir.push(new Uint8Array([80,75,1,2,20,0]),hb,new Uint8Array(t.buffer).subarray(0,14),nm); at+=30+nm.length+d.length;
  }
  const size=dir.reduce((n,x)=>n+x.length,0), e=new DataView(new ArrayBuffer(22)); e.setUint32(0,0x06054b50,true); e.setUint16(8,files.length,true); e.setUint16(10,files.length,true); e.setUint32(12,size,true); e.setUint32(16,at,true);
  return new Blob([...parts,...dir,new Uint8Array(e.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function make(sheets){
  const P='application/vnd.openxmlformats-officedocument.spreadsheetml.', PK='http://schemas.openxmlformats.org/package/2006/';
  return zip([['[Content_Types].xml',`${HEAD}<Types xmlns="${PK}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${P}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${P}styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${P}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels',`${HEAD}<Relationships xmlns="${PK}relationships"><Relationship Id="rId1" Type="${RNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`${HEAD}<workbook xmlns="${NS}" xmlns:r="${RNS}"><bookViews><workbookView/></bookViews><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`${HEAD}<Relationships xmlns="${PK}relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="${RNS}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${RNS}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',STYLES],...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,sheetXml(s,i)])]);
}
function save(name,sheets){
  const url=URL.createObjectURL(make(sheets)), a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000);
}
window.XL={read,make,save,serial};
})();
