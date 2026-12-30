/* node --test tests/learning/learning.test.js */
const {test}=require('node:test'),A=require('assert/strict'),{make}=require('./gas');
const DAY=864e5, F={fileName:'حل.pdf',mime:'application/pdf',fileData:Buffer.from('%PDF demo').toString('base64')};
const sec=(g,who,grp)=>g.ok(who,'lmsAssigns').secs.find(s=>s.grps.includes(grp)).k;
const deny=(r,code)=>{A.equal(r.status,'error',JSON.stringify(r));if(code)A.equal(r.code,code,r.msg);};
function assign(g,o){ return g.ok('t1','lmsAssignSave',{secs:[sec(g,'t1','10')],title:'واجب 1',body:'=SUM(1)',due:Date.now()+DAY,max:10,status:'published',...o}).id; }
function exam(g,o={}){ return g.ok('t1','lmsExamSave',{secs:[sec(g,'t1','10')],title:'اختبار',opens:Date.now()-1000,closes:Date.now()+DAY,mins:30,tries:1,shuffle:true,show:'now',showKey:true,status:'published',
  questions:[{type:'mcq',text:'س1',opts:['أ','ب','ج'],ans:1,pts:2},{type:'multi',text:'س2',opts:['أ','ب','ج'],ans:[0,2],pts:2},{type:'tf',text:'س3',ans:1,pts:1},{type:'short',text:'س4',ans:['أحمد','١٢٫٥'],pts:1},{type:'essay',text:'س5',pts:4}],...o}).id; }
const RIGHT=['mcq',1,'multi',[2,0],'tf',1,'short',' احمد '], fill=(qs,m)=>Object.fromEntries(qs.map(q=>[q.id,m[q.type]]).filter(x=>x[1]!==undefined));

test('توكن غير صالح وأفعال غير معروفة تُرفض، وغير أفعالنا تُترك للخادم',()=>{ const g=make();
  deny(g.call('zz','lmsHome'),'session'); deny(g.call('s1','lmsConstructor')); deny(g.call('s1','lmstoString'));
  A.equal(g.ctx.LMS_tryHandle_({parameter:{action:'boot'}}),null);
  A.match(g.ctx.LMS_tryHandle_({parameter:{action:'lmsHome',token:'s1',callback:'cb_1'}}).getContent(),/^cb_1\(/);
  A.doesNotMatch(g.ctx.LMS_tryHandle_({parameter:{action:'lmsHome',token:'s1',callback:'alert(1)//'}}).getContent(),/^alert/); });

test('الواجب: الشعبة وحدها تراه، والتسليم خاص بصاحبه ومدربه',()=>{ const g=make(), id=assign(g);
  A.equal(g.ok('s1','lmsAssigns').items.length,1); A.equal(g.ok('s1','lmsAssigns').items[0].body,'=SUM(1)');
  A.equal(g.ok('s3','lmsAssigns').items.length,0); A.equal(g.ok('t2','lmsAssigns').items.length,0);
  deny(g.call('s3','lmsSubmit',{id,body:'x'}),'forbidden'); deny(g.call('s1','lmsAssignSave',{title:'x'}),'forbidden');
  deny(g.call('t2','lmsAssignSave',{secs:[sec(g,'t1','10')],title:'x',due:Date.now()+DAY,max:5}),'forbidden');
  const f=g.ok('s1','lmsUpload',F).file; deny(g.call('s2','lmsFile',{id:f.id}),'forbidden'); deny(g.call('s2','lmsSubmit',{id,files:[f.id]}),'forbidden');
  const s=g.ok('s1','lmsSubmit',{id,body:'',files:[f.id]}).sub;
  deny(g.call('s2','lmsFile',{id:f.id}),'forbidden'); deny(g.call('t2','lmsFile',{id:f.id}),'forbidden');
  A.equal(Buffer.from(g.ok('t1','lmsFile',{id:f.id}).data,'base64').toString(),'%PDF demo');
  deny(g.call('s1','lmsSubs',{id}),'forbidden'); deny(g.call('t2','lmsSubs',{id}),'forbidden');
  const r=g.ok('t1','lmsSubs',{id}); A.equal(r.rows.length,2); A.equal(r.rows.filter(x=>x.sub).length,1);
  deny(g.call('t1','lmsGrade',{id:s.id,grade:11})); deny(g.call('t1','lmsGrade',{id:s.id,grade:''})); deny(g.call('s1','lmsGrade',{id:s.id,grade:10}),'forbidden');
  deny(g.call('t1','lmsGrade',{id:s.id,grade:9,seenAt:1}),'changed');
  g.ok('t1','lmsGrade',{id:s.id,giveBack:true,note:'أكمل'}); A.equal(g.ok('s1','lmsHome').assigns[0].back,true);
  g.ok('s1','lmsSubmit',{id,body:'حل كامل'}); g.ok('t1','lmsGrade',{id:s.id,grade:9.5,note:'ممتاز'});
  A.equal(g.ok('s1','lmsAssigns').items[0].sub.grade,9.5); deny(g.call('s1','lmsSubmit',{id,body:'تعديل'})); });

test('الموعد: يُغلق أو يُقبل متأخراً، والمسودة مخفية',()=>{ const g=make(), a=assign(g), b=assign(g,{late:true}); assign(g,{status:'draft'});
  A.equal(g.ok('s1','lmsAssigns').items.length,2); g.clock.skew=2*DAY;
  deny(g.call('s1','lmsSubmit',{id:a,body:'x'}),'closed'); A.equal(g.ok('s1','lmsSubmit',{id:b,body:'x'}).sub.isLate,true); });

test('الاختبار: المفتاح لا يصل للمتدرب، والتصحيح في الخادم',()=>{ const g=make(), id=exam(g);
  A.ok(!JSON.stringify(g.ok('s1','lmsExams')).includes('"ans"')); deny(g.call('s1','lmsExamGet',{id}),'forbidden'); deny(g.call('s3','lmsExamStart',{id}),'forbidden');
  const p=g.ok('s1','lmsExamStart',{id}); A.ok(!JSON.stringify(p).includes('"ans"')); A.equal(p.questions.length,5);
  A.deepEqual(g.ok('s1','lmsExamStart',{id}).questions,p.questions); A.equal(g.ok('s1','lmsExamStart',{id}).attempt.id,p.attempt.id);
  const m={mcq:1,multi:[2,0],tf:1,short:' احمد ',essay:'شرح'};
  deny(g.call('s2','lmsExamSubmit',{id:p.attempt.id,answers:{}}),'gone');
  g.ok('s1','lmsExamAnswers',{id:p.attempt.id,answers:fill(p.questions,m),leaves:2});
  const r=g.ok('s1','lmsExamSubmit',{id:p.attempt.id,answers:fill(p.questions,m)}).result; A.equal(r.pending,true); A.equal(r.score,null);
  deny(g.call('s1','lmsExamStart',{id}),'tries'); deny(g.call('s1','lmsExamAnswers',{id:p.attempt.id,answers:{}}),'done'); deny(g.call('s1','lmsExamReview',{id:p.attempt.id}),'held');
  const rev=g.ok('t1','lmsExamReview',{id:p.attempt.id}), e=rev.questions.find(q=>q.type==='essay');
  deny(g.call('t1','lmsAttemptGrade',{id:p.attempt.id,marks:{[e.id]:5}})); deny(g.call('t2','lmsAttemptGrade',{id:p.attempt.id,marks:{}}),'forbidden');
  A.equal(g.ok('t1','lmsAttemptGrade',{id:p.attempt.id,marks:{[e.id]:3}}).score,9);
  A.equal(g.ok('s1','lmsExams').items[0].my[0].score,9);
  /* تصحيح مفتاح خاطئ يعيد النتائج؛ وتغيير البنية يُرفض */
  const ex=g.ok('t1','lmsExamGet',{id}), base={...ex.exam,questions:ex.questions}; base.questions[0].ans=0; g.ok('t1','lmsExamSave',base); A.equal(g.ok('s1','lmsExams').items[0].my[0].score,7);
  deny(g.call('t1','lmsExamSave',{...base,questions:base.questions.slice(1)}));
  g.clock.skew=2*DAY; A.ok(g.ok('s1','lmsExamReview',{id:p.attempt.id}).questions[0].ans!==undefined); deny(g.call('s2','lmsExamReview',{id:p.attempt.id}),'forbidden'); });

test('الاختبار: الوقت يفرضه الخادم، وغير المُسلَّم يُصحَّح بما حُفظ',()=>{ const g=make(), id=exam(g), p=g.ok('s1','lmsExamStart',{id});
  const q=p.questions.find(q=>q.type==='mcq'); g.ok('s1','lmsExamAnswers',{id:p.attempt.id,answers:{[q.id]:1}});
  g.clock.skew=32*60e3; deny(g.call('s1','lmsExamAnswers',{id:p.attempt.id,answers:{}}),'closed');
  g.ok('s1','lmsExamSubmit',{id:p.attempt.id,answers:fill(p.questions,{mcq:1,tf:1})}); A.equal(g.ok('s1','lmsExams').items[0].my[0].score,2);
  g.clock.skew=0; const p2=g.ok('s2','lmsExamStart',{id}); g.clock.skew=40*60e3; const r=g.ok('t1','lmsExamResults',{id}); A.equal(r.rows.find(x=>x.sid==='1002').tries[0].status,'done');
  g.clock.skew=2*DAY; const n=exam(g,{opens:Date.now()+3*DAY,closes:Date.now()+4*DAY}); deny(g.call('s1','lmsExamStart',{id:n}),'early'); });

test('حفظٌ متأخر لا يعيد فتح محاولة سُلّمت',()=>{ const g=make(), id=exam(g), p=g.ok('s1','lmsExamStart',{id}); const orig=g.ctx.LMS_cleanAnswers_; let once=true;
  g.ctx.LMS_cleanAnswers_=(q,a)=>{ if(once){ once=false; const memo=g.ctx.LMS_MEMO; g.ok('s1','lmsExamSubmit',{id:p.attempt.id,answers:{}}); g.ctx.LMS_MEMO=memo; } return orig(q,a); };
  g.ok('s1','lmsExamAnswers',{id:p.attempt.id,answers:{}}); A.equal(g.ok('s1','lmsExams').items[0].my[0].status,'done'); });

test('الاختبارات للمدرب: الإدارة تطّلع ولا تنشئ ولا تعدّل ولا تصحّح',()=>{ const g=make(), id=exam(g), p=g.ok('s1','lmsExamStart',{id}); g.ok('s1','lmsExamSubmit',{id:p.attempt.id,answers:{}});
  for(const [a,d] of [['lmsExamSave',{secs:[sec(g,'t1','10')],title:'x',questions:[]}],['lmsExamGet',{id}],['lmsExamDelete',{id}],['lmsExamRelease',{id,on:true}],['lmsAttemptGrade',{id:p.attempt.id,marks:{}}]])deny(g.call('a1',a,d),'forbidden');
  A.equal(g.ok('a1','lmsExams').items.length,1); A.ok(g.ok('a1','lmsExamResults',{id}).rows.length); g.ok('a1','lmsExamReview',{id:p.attempt.id}); });

test('إعلان النتائج يدوياً',()=>{ const g=make(), id=exam(g,{show:'hold',questions:[{type:'tf',text:'س',ans:0,pts:1}]}), p=g.ok('s1','lmsExamStart',{id});
  A.equal(g.ok('s1','lmsExamSubmit',{id:p.attempt.id,answers:{[p.questions[0].id]:0}}).result.score,null); g.ok('t1','lmsExamRelease',{id,on:true}); A.equal(g.ok('s1','lmsExams').items[0].my[0].score,1); });

test('المجتمع: النشر والإشراف والبلاغات بلا كشف أرقام',()=>{ const g=make(), p=g.ok('s1','lmsPostSave',{scope:'all',body:'=HYPERLINK("x")',cid:'abcdefgh1'}).post;
  A.equal(g.ok('s1','lmsPostSave',{scope:'all',body:'=HYPERLINK("x")',cid:'abcdefgh1'}).post.id,p.id); const f=g.ok('s4','lmsFeed',{scope:'all'});
  A.equal(f.posts.length,1); A.equal(f.posts[0].body,'=HYPERLINK("x")'); A.ok(!JSON.stringify(f).includes('1001'));
  g.ok('s2','lmsLike',{id:p.id,on:true}); g.ok('s2','lmsLike',{id:p.id,on:true}); A.equal(g.ok('s1','lmsFeed',{scope:'all'}).posts[0].likes,1);
  deny(g.call('s2','lmsPostDelete',{id:p.id}),'forbidden'); deny(g.call('s2','lmsPostPin',{id:p.id,on:true}),'forbidden'); deny(g.call('s2','lmsPostSave',{scope:'all',id:p.id,body:'x'}),'forbidden');
  const c=g.ok('s2','lmsCommentSave',{id:p.id,body:'تعليق'}).comments[0]; deny(g.call('s4','lmsCommentDelete',{id:c.id}),'forbidden');
  g.ok('s1','lmsReport',{id:p.id,commentId:c.id,reason:'مخالف'}); deny(g.call('t1','lmsReports'),'forbidden'); const r=g.ok('a1','lmsReports').reports; A.equal(r[0].body,'تعليق');
  g.ok('a1','lmsReportDone',{id:r[0].id,remove:true}); A.equal(g.ok('s1','lmsComments',{id:p.id}).comments.length,0);
  g.ok('a1','lmsSettings',{studentPost:false}); deny(g.call('s1','lmsPostSave',{scope:'all',body:'x'}),'forbidden'); g.ok('t1','lmsPostSave',{scope:'all',body:'x'}); });

test('القروبات: قروب المقرر لأهله، والخاص بدعوة',()=>{ const g=make(), k='c:'+sec(g,'t1','10'); g.ok('t1','lmsPostSave',{scope:k,body:'أهلاً'});
  A.equal(g.ok('s1','lmsFeed',{scope:k}).posts.length,1); deny(g.call('s3','lmsFeed',{scope:k}),'forbidden'); deny(g.call('t2','lmsFeed',{scope:k}),'forbidden');
  const m=g.ok('s1','lmsMembers',{scope:k}).members; A.equal(m.length,3); A.ok(m.every(x=>!x.sid)); deny(g.call('s1','lmsGroupSave',{name:'x'}),'forbidden');
  const sc=g.ok('t1','lmsGroupSave',{name:'مشروع التخرج',join:'closed',post:'staff'}).scope, id=sc.slice(2);
  A.ok(!g.ok('s1','lmsGroups').groups.some(x=>x.id===id)); deny(g.call('s1','lmsFeed',{scope:sc}),'forbidden'); deny(g.call('s1','lmsGroupJoin',{id}),'forbidden');
  deny(g.call('t2','lmsMembersAdd',{id,sids:['1004']}),'forbidden');
  const r=g.ok('t1','lmsMembersAdd',{id,secs:[sec(g,'t1','10')],sids:['١٠٠٣','1004']}); A.equal(r.added,3); A.deepEqual(r.missing,['1004']); A.equal(g.ok('t1','lmsMembersAdd',{id,sids:['1003']}).added,0);
  A.equal(g.ok('s3','lmsFeed',{scope:sc}).canPost,false); deny(g.call('s3','lmsPostSave',{scope:sc,body:'x'}),'forbidden');
  g.ok('s3','lmsGroupLeave',{id}); deny(g.call('s3','lmsFeed',{scope:sc}),'forbidden');
  const pub=g.ok('t1','lmsGroupSave',{name:'نادي',join:'open'}).scope; g.ok('s4','lmsGroupJoin',{id:pub.slice(2)}); g.ok('s4','lmsPostSave',{scope:pub,body:'مرحبا'}); });

test('الملفات: الأنواع الخطرة والكبيرة تُرفض',()=>{ const g=make(); for(const n of ['a.html','b.svg','c.exe','noext'])deny(g.call('s1','lmsUpload',{...F,fileName:n})); deny(g.call('s1','lmsUpload',{...F,fileData:'A'.repeat(12e6)})); });

test('حجب الدرجات العام يسري في الخادم على الواجبات والاختبارات',()=>{ const g=make(), id=assign(g), s=g.ok('s1','lmsSubmit',{id,body:'حل'}).sub; g.ok('t1','lmsGrade',{id:s.id,grade:7,note:'جيد'});
  const x=exam(g,{questions:[{type:'tf',text:'س',ans:0,pts:1}]}), p=g.ok('s1','lmsExamStart',{id:x}); g.flags.hide=true;
  A.equal(g.ok('s1','lmsExamSubmit',{id:p.attempt.id,answers:{}}).result.score,null); const a=g.ok('s1','lmsAssigns').items[0].sub; A.equal(a.grade,null); A.equal(a.note,'');
  g.clock.skew=2*DAY; deny(g.call('s1','lmsExamReview',{id:p.attempt.id}),'held'); A.equal(g.ok('t1','lmsSubs',{id}).rows.find(r=>r.sub).sub.grade,7); g.flags.hide=false; A.equal(g.ok('s1','lmsAssigns').items[0].sub.grade,7); });

/* ── الفصول المدموجة حسب الجدول ── */
const H7=['الشعبة','اليوم','الحصة','الوقت','المادة','المدرب','القاعة'], slot=(grp,day,p,c='مبادئ الحاسب')=>[grp,day,p,'8',c,'مدرب أول','1'];
const merged=(rows)=>{ const g=make(); g.add('الجدول',[H7,...rows]); return g; };
const courses=(g,w)=>g.ok(w,'lmsGroups').groups.filter(x=>x.kind==='course');
test('شعبتان بنفس المادة والمدرب والوقت = فصل واحد: قروب وواجب واختبار ودرجات',()=>{ const g=merged([slot('10','الأحد','1'),slot('شعبة 11','الأحد','1'),slot('11','الاثنين','2'),slot('12','الأحد','1','دوائر كهربائية')]);
  const c=courses(g,'t1'); A.equal(c.length,1); A.deepEqual(c[0].grps,['10','11']); A.equal(c[0].count,3); A.deepEqual(courses(g,'s3')[0].grps,['10','11']); A.equal(courses(g,'s4').length,1);
  const p=g.ok('s3','lmsPostSave',{scope:'c:'+c[0].ks[1],body:'من شعبة 11'}).post; A.equal(p.scope,c[0].scope); A.equal(g.ok('s1','lmsFeed',{scope:c[0].scope}).posts.length,1); deny(g.call('s4','lmsFeed',{scope:c[0].scope}),'forbidden');
  A.equal(g.ok('s1','lmsMembers',{scope:c[0].scope}).members.length,4); A.equal(g.ok('t1','lmsAssigns').secs.length,1);
  const id=g.ok('t1','lmsAssignSave',{secs:[c[0].ks[0]],title:'و',due:Date.now()+DAY,max:10}).id, x=exam(g,{secs:[c[0].ks[0]]}); A.equal(g.ok('s3','lmsAssigns').items.length,1); A.equal(g.ok('s4','lmsAssigns').items.length,0);
  const s=g.ok('s3','lmsSubmit',{id,body:'حل'}).sub; g.ok('t1','lmsGrade',{id:s.id,grade:7}); g.ok('s3','lmsExamStart',{id:x}); A.equal(g.ok('t1','lmsAssigns').items[0].total,3); A.equal(g.ok('t1','lmsSubs',{id}).rows.length,3);
  const b=g.ok('t1','lmsBook',{scope:c[0].scope}); A.equal(b.items.length,2); A.equal(b.rows.length,3); const r=b.rows.find(r=>r.sid==='1003'); A.equal(r.c[id].g,7); A.equal(r.c[x].st,'active'); deny(g.call('s1','lmsBook',{scope:c[0].scope}),'forbidden'); });
test('شعبة بلا حصص للمادة تنضم إلى فصل مدربها، والأوقات المختلفة تبقى منفصلة',()=>{ let g=merged([slot('11','الأحد','1')]); A.equal(courses(g,'t1').length,1); A.deepEqual(courses(g,'s1')[0].grps,['10','11']);
  g=merged([slot('10','الأحد','1'),slot('11','الأحد','2')]); A.equal(courses(g,'t1').length,2); deny(g.call('s3','lmsFeed',{scope:courses(g,'s1')[0].scope}),'forbidden');
  g=merged([slot('10','الأحد','1'),slot('11','الأحد','2')]); g.sheets['سجل المقررات'].r.push(g.reg('1005','متدرب إعادة','13','101 حاسب','مبادئ الحاسب','مدرب أول')); A.equal(courses(g,'t1').length,3); });
test('منشورات ما قبل الدمج تبقى ظاهرة بعده',()=>{ const g=make(); g.ok('s1','lmsPostSave',{scope:'c:'+courses(g,'s1')[0].ks[0],body:'قديم'}); g.add('الجدول',[H7,slot('10','الأحد','1'),slot('11','الأحد','1')]); g.clock.skew=11*60e3; A.equal(g.ok('s3','lmsFeed',{scope:courses(g,'s3')[0].scope}).posts[0].body,'قديم'); });
test('النصف المنتهي للاطلاع فقط',()=>{ const g=make(), id=assign(g,{late:true}), sc=courses(g,'s1')[0].scope; g.ok('s1','lmsPostSave',{scope:sc,body:'م'});
  g.sheets['سجل المقررات'].r.forEach((r,i)=>{ if(i&&r[4]==='101 حاسب')r[11]='سابق'; }); g.clock.skew=11*60e3; const c=courses(g,'s1').filter(x=>x.scope===sc); A.equal(c[0].past,true); A.equal(g.ok('s1','lmsFeed',{scope:sc}).canPost,false); A.equal(g.ok('s1','lmsFeed',{scope:sc}).posts.length,1);
  deny(g.call('s1','lmsPostSave',{scope:sc,body:'x'}),'past'); deny(g.call('s1','lmsSubmit',{id,body:'x'}),'past'); A.equal(g.ok('t1','lmsAssigns').secs.length,0); A.equal(g.ok('t1','lmsSubs',{id}).rows.length,2); A.equal(g.ok('s1','lmsHome').assigns.length,0); });

/* ── واجب الاختيارات ── */
const Q=[{type:'mcq',text:'س1',opts:['أ','ب','ج'],ans:1,pts:2},{type:'multi',text:'س2',opts:['أ','ب','ج'],ans:[0,2],pts:2},{type:'tf',text:'س3',ans:1,pts:1}];
test('واجب اختيارات: تصحيح آلي، ومحاولات، والمفتاح لا يصل قبل الموعد',()=>{ const g=make(), id=assign(g,{kind:'quiz',tries:2,showKey:true,questions:Q}); const it=g.ok('s1','lmsAssigns').items[0]; A.equal(it.kind,'quiz'); A.equal(it.max,5); A.equal(it.count,3);
  const p=g.ok('s1','lmsAssignPaper',{id}); A.ok(!JSON.stringify(p).includes('"ans"')); deny(g.call('s3','lmsAssignPaper',{id}),'forbidden'); deny(g.call('s1','lmsAssignGet',{id}),'forbidden'); deny(g.call('s1','lmsSubmit',{id,answers:{}}));
  const r=g.ok('s1','lmsSubmit',{id,answers:fill(p.questions,{mcq:1,tf:1})}); A.equal(r.sub.grade,3); A.equal(g.ok('s1','lmsSubmit',{id,answers:fill(p.questions,{mcq:0})}).sub.grade,3); deny(g.call('s1','lmsSubmit',{id,answers:fill(p.questions,{mcq:1})}),'tries');
  A.ok(!JSON.stringify(g.ok('s1','lmsAssignPaper',{id})).includes('"ans"')); const s=g.ok('t1','lmsSubs',{id}); A.equal(s.questions.length,3); const row=s.rows.find(x=>x.sub); A.equal(Object.keys(row.sub.answers).length,2);
  const e=g.ok('t1','lmsAssignGet',{id}); A.equal(e.locked,true); const base={...e.item,questions:e.questions}; deny(g.call('t1','lmsAssignSave',{...base,questions:e.questions.slice(1)})); deny(g.call('t1','lmsAssignSave',{...base,kind:'file',max:5}));
  base.questions[0].ans=0; g.ok('t1','lmsAssignSave',base); A.equal(g.ok('s1','lmsAssigns').items[0].sub.grade,1);
  g.ok('t1','lmsAssignSave',{id,secs:e.item.secs,title:'من نسخة أقدم',due:e.item.due,max:99}); A.equal(g.ok('s1','lmsAssigns').items[0].max,5);
  g.ok('t1','lmsGrade',{id:row.sub.id,giveBack:true,note:'أعد الحل'}); A.equal(g.ok('s1','lmsSubmit',{id,answers:fill(p.questions,{mcq:0,tf:1,multi:[2,0]})}).sub.grade,5);
  g.clock.skew=2*DAY; const k=g.ok('s1','lmsAssignPaper',{id}); A.equal(k.key,true); A.equal(k.questions[0].ans,0); A.equal(k.questions[0].got,2); A.equal(g.ok('s2','lmsAssignPaper',{id}).key,false); });
test('واجب الاختيارات: شروط الحفظ والتبديل بين النوعين',()=>{ const g=make(), o={kind:'quiz',questions:Q}; for(const b of [{questions:[]},{questions:[{type:'essay',text:'س',pts:1}]},{showKey:true,late:true}])A.throws(()=>assign(g,{...o,...b}));
  const id=assign(g,o), e=g.ok('t1','lmsAssignGet',{id}); g.ok('t1','lmsAssignSave',{...e.item,kind:'file',max:20}); const i=g.ok('s1','lmsAssigns').items[0]; A.equal(i.kind,'file'); A.equal(i.max,20); A.equal(g.ok('t1','lmsAssignGet',{id}).questions.length,0); });
test('تبويب من النسخة السابقة يتوسّع دون أن تتغيّر بياناته',()=>{ const g=make(), id=assign(g), sh=g.sheets['تعلم_الواجبات']; sh.r=sh.r.map(r=>r.slice(0,16)); sh.w=16; const s=g.ok('s1','lmsAssigns').items[0]; A.equal(s.id,id); A.equal(s.kind,'file'); A.equal(sh.r[0][19],'showKey'); assign(g,{kind:'quiz',questions:Q}); A.equal(g.ok('s1','lmsAssigns').items.length,2); });
