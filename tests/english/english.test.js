/* node tests/english/english.test.js — فحص القاموس ومحرك الترجمة بلا متصفح */
const fs=require('fs'),path=require('path'),vm=require('vm'),A=require('assert/strict');
const R=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8');
const src=R('08-init.js'), a=src.indexOf("let currentLang = 'ar'"), z=src.indexOf('/* العُقد المترجمة');
const ctx={window:{},LS:{getItem:()=>null,setItem(){},removeItem(){}},user:{name:'سالم علي الحربي'},students:[{name:'فهد ناصر العتيبي'},{name:'نواف عمر الشهري'}],graduates:[],trainersDB:[{name:'خالد عبدالله المدني'}],adminsDB:[],allCourses:[],courses:[],requests:[],lessonPreps:[]};
vm.createContext(ctx); vm.runInContext(R('14-english.js'),ctx); ctx.EN_UI=ctx.window.EN_UI;
vm.runInContext(src.slice(a,z)+"\n;enPrepare(EN_UI);currentLang='en';globalThis.T=txText;",ctx);
const D=ctx.EN_UI, T=s=>{ const r=ctx.T(s); return r&&r.replace(/[\u2068\u2069]/g,''); };
/* كل قيمة متغيّرة في النص موجودة في ترجمته */
for(const k in D){ const n=(k.match(/\{n?\}/g)||[]).length; A.equal((D[k].match(/\{\d?\}/g)||[]).length,n,'المتغيّرات: '+k); A.ok(D[k].trim(),'فارغة: '+k); }
/* كل سطر: العربي ← الإنجليزي المتوقّع */
for(const [ar,en] of [
  ['💾 حفظ','💾 Save'],['جاري الحفظ...','Saving...'],['النصف المجزأ','Half-term'],['الحضور:','Attendance:'],
  ['1 متدرب','1 trainee'],['12 متدرب','12 trainees'],['١٢ متدرب','12 trainees'],['الشعبة 2 · 8 متدرب · 77%','Section 2 · 8 trainees · 77%'],
  ['الفصل التدريبي الأول 1448هـ · النصف المجزأ الأول','First Semester 1448 AH · First Half-Term'],
  ['شعبة 1 · الفصل التدريبي الأول 1448هـ','Section 1 · First Semester 1448 AH'],['شعبة 1','Section 1'],
  ['السبت، 2 يناير','Saturday, 2 January'],['8:00 ص - 1:00 م','8:00 AM - 1:00 PM'],
  ['فهد ناصر العتيبي · شعبة 1','فهد ناصر العتيبي · Section 1'],['نواف عمر الشهري · شعبة 1','نواف عمر الشهري · Section 1'],
  ['101 الكت · خالد عبدالله المدني · الفصل التدريبي الأول 1448هـ','101 الكت · خالد عبدالله المدني · First Semester 1448 AH'],
  ['الرياضيات (1)','Mathematics (1)'],['البلاغات (3)','Reports (3)'],['تم حفظ درجات الفيزياء (1 طالب)','Grades saved for Physics (1 trainee)'],
  ['غياب 12%','12% absence'],['حذف «الفيزياء»؟','Delete “Physics”?'],['نواف عمر الشهري',null],['101 الكت',null],['نص كتبه مستخدم ولا يعرفه القاموس',null],
]){ A.equal(T(ar),en,ar); }
console.log('english: '+Object.keys(D).length+' عبارة، سليم');
