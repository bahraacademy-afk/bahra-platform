const S={};
const names=['أحمد سالم الحربي','فهد ناصر عبدالرحمن بن محمد آل سعيد العتيبي','ماجد علي الزهراني','يوسف  خالد عبدالله القرشي','تركي سعد الغامدي','بدر حسن إبراهيم عبدالمحسن المالكي','نواف عمر الشهري','راكان فيصل الجهني','سلطان محمد الثقفي','عبدالله ياسر السلمي','وليد حامد الصبحي','زياد طارق اللهيبي'];
const T='خالد عبدالله المدني', T2='سعيد محمد البقمي';
const cat=[['101 الكت','أساسيات الإلكترونيات',T],['102 الكت','الدوائر الكهربائية',T2],['111 رياض','الرياضيات التقنية',T2],['121 انجل','اللغة الإنجليزية',T],['131 حاسب','مقدمة في الحاسب',T2]];
S['قاعدة بيانات مركزي']=[['h'],...names.map((n,i)=>[String(44100+i),n,i<8?'1':'2','إلكترونيات','05000000'+(10+i),'','','','2026-08-23','نشط','',''])];
const HALF='الفصل التدريبي الأول 1448هـ';
S['سجل المقررات']=[['h'],...names.flatMap((n,i)=>cat.map((c,j)=>[c[0]+'-'+(44100+i),String(44100+i),n,i<8?'1':'2',c[0],c[1],c[2],String(58+((i*7+j*11)%41)),'0','',HALF,'حالي']))];
S['قاعدة بيانات المقررات']=[['h'],...cat.map((c,j)=>[c[0],c[1],j<3?'الأول':'الثاني','3','4',j<2?'إلكترونيات':'','https://example.com/a','','',''])];
S['قاعدة بيانات المدربين']=[['h'],['201',T,'إلكترونيات','0500000001','t@example.com','x'],['202',T2,'عام','0500000002','','x']];
S['قاعدة بيانات الاداريين']=[['h'],['901','مدير تجريبي','مدير','0500000009','','x','','']];
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس'];
S['الجدول']=[['h'],...['1','2'].flatMap((g,gi)=>days.flatMap((d,di)=>[0,1,2].map(p=>{const c=cat[(di+p+gi)%5];return [g,d,String(p+1),'',c[1],c[2],'قاعة '+(p+1+gi*3)]})))];
S['إعدادات_الجدول']=[['k','v']];
const dd=['2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-27','2026-12-28'];
S['قاعدة الغياب']=[['h'],...names.flatMap((n,i)=>dd.map((d,k)=>{const c=cat[k%5];return [String(44100+i),n,c[1],c[0],i<8?'1':'2',d,(i*3+k)%7===0?'غائب':'حاضر',HALF]}))];
S['بنود الدرجات']=[['h'],...cat.flatMap(c=>[[c[0],'أعمال الفصل','30','1'],[c[0],'اختبار نصفي','20','2'],[c[0],'اختبار نهائي','50','3']])];
S['الأخبار']=[['h'],['n1','بدء التسجيل في الأندية التدريبية','يسرنا إعلان فتح التسجيل في الأندية حتى نهاية الأسبوع.','','الكل','','نعم','','','إدارة المعهد','2026-12-28',''],['n2','موعد الاختبارات النهائية','تبدأ الاختبارات يوم الأحد القادم.','','الكل','','','','','إدارة المعهد','2026-12-26','']];
S['طلبات الخدمات']=[['h'],...[0,1,2,3].map(i=>{const r=Array(39).fill('');Object.assign(r,{0:'R'+(100+i),1:String(44100+i),2:names[i],3:'1',4:i%2?'تعريف':'عذر غياب',5:'أحتاج تعريف للجهة الراعية',6:'2026-12-2'+(5+i),9:i==2?'مكتمل':'جديد',14:i%2?'شهادات':'أعذار',15:'متدرب',20:'2026-12-2'+(5+i)});return r})];
S['التخصصات']=[['h'],['إلكترونيات','نشط','']];
const U={s:{id:'44100',name:names[0],role:'s',grp:'1',spec:'إلكترونيات',ph:'0500000010',status:'نشط'},t:{id:'201',name:T,role:'t',spec:'إلكترونيات'},a:{id:'901',name:'مدير تجريبي',role:'a',title:'مدير',rank:'مدير',pos:'مدير'}};
function rowsFor(role,tab){let r=S[tab]||[['h']];if(role==='s'&&['سجل المقررات','طلبات الخدمات'].includes(tab))r=[r[0],...r.slice(1).filter(x=>x[1]==='44100')];if(role==='s'&&tab==='قاعدة الغياب')r=[r[0],...r.slice(1).filter(x=>x[0]==='44100')];return r}
exports.U=U; exports.S=S;
exports.install=async(ctx,role,delay=0)=>{
 await ctx.route('**/*',async rt=>{const u=new URL(rt.request().url());
  if(u.hostname==='localhost')return rt.continue();
  if(!/script\.google/.test(u.hostname))return /fonts.g/.test(u.hostname)?rt.continue():rt.abort();
  let p=Object.fromEntries(u.searchParams);if(rt.request().method()==='POST'){try{p=JSON.parse(rt.request().postData())}catch(e){}}
  if(delay)await new Promise(r=>setTimeout(r,delay));
  let d={ok:true,status:'ok'};
  if(p.action==='getSheet')d.values=rowsFor(role,String(p.range).split('!')[0]);
  else if(p.action==='boot'||p.action==='login'){d.sheets=Object.fromEntries(Object.keys(S).map(k=>[k,rowsFor(role,k)]));d.token='x';d.user=U[role]}
  else if(p.action==='staffList')d.staff=[];
  const b=JSON.stringify(d);rt.fulfill({contentType:p.callback?'text/javascript':'application/json',headers:{'access-control-allow-origin':'*'},body:p.callback?`${p.callback}(${b})`:b})});
 await ctx.addInitScript(([r,u])=>{if(r&&!sessionStorage.__i){sessionStorage.__i=1;localStorage.bla_token='x';localStorage.bla_role=r;localStorage.bla_user=JSON.stringify(u)}},[role,U[role]]);
};
