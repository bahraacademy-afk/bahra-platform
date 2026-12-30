/* يختم رابط كل ملف في index.html ببصمة محتواه (‎?v=…‎) حتى لا يعرض المتصفح
   نسخة قديمة من ملف تغيّر. شغّله بعد أي تعديل على ملفات js أو css:
     node tools/stamp.js           يحدّث البصمات
     node tools/stamp.js --check   يفحص فقط، ويفشل إن وُجدت بصمة قديمة */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),file=path.join(root,'index.html');
const old=fs.readFileSync(file,'utf8'),changed=[];
const out=old.replace(/((?:src|href)=")([\w-]+\.(?:js|css))(\?v=[^"]*)?"/g,(m,a,f,v)=>{
  const text=fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
  const n='?v='+crypto.createHash('sha256').update(text).digest('hex').slice(0,10);
  if(n!==v)changed.push(f);
  return `${a}${f}${n}"`;
});
if(process.argv.includes('--check')){
  if(changed.length){ console.error('بصمات قديمة: '+changed.join('، ')+' — شغّل node tools/stamp.js'); process.exit(1); }
  console.log('كل البصمات محدّثة');
}else{ if(out!==old)fs.writeFileSync(file,out); console.log(changed.length?'حُدّثت: '+changed.join('، '):'لا تغيير'); }
