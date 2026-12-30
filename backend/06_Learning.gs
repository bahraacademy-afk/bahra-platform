/* ============================================================================
 *  🎓 06_Learning.gs — المجتمع · القروبات · الواجبات · الاختبارات
 *  ----------------------------------------------------------------------------
 *  ملفٌّ مستقلّ يُضاف إلى مشروع Apps Script الحالي. لا يعدّل أي تبويب قائم،
 *  ويُنشئ تبويباته (تبدأ بـ «تعلم_») عند أول استعمال.
 *
 *  الربط بسطرٍ واحد في أول doGet وأول doPost:
 *      var lms = LMS_tryHandle_(e); if (lms) return lms;
 *
 *  خمس دوالّ يحتاجها من بقية الخادم موجودة في 07_Learning_Auth.gs:
 *      LMS_verifyToken_ · LMS_ss_ · LMS_sameName_ · LMS_registryAll_ · LMS_registryRowsFor_
 *
 *  قواعد لا تُكسر:
 *   • كل صلاحية تُفحص هنا. إخفاء زرٍّ في الواجهة ليس حماية.
 *   • مفتاح إجابات الاختبار لا يُرسل للمتدرب إلا بعد إغلاق الاختبار وبإذن المدرب.
 *   • الصفوف لا تُحذف فعلياً (حذفٌ ناعم) فلا يتغيّر رقم صفٍّ أثناء كتابةٍ متزامنة.
 *   • ملفات التسليم خاصة في Drive، ولا تُقرأ إلا عبر lmsFile بعد فحص الصلاحية.
 * ============================================================================ */

var LMS_TABS = {
  posts:    ['تعلم_المنشورات',   ['id','scope','by','byName','role','body','files','pinned','at','editedAt','del']],
  comments: ['تعلم_التعليقات',   ['id','postId','by','byName','role','body','at','del']],
  likes:    ['تعلم_الإعجابات',   ['id','postId','by','on','at']],
  reports:  ['تعلم_البلاغات',    ['id','postId','commentId','by','byName','reason','at','done','doneBy']],
  groups:   ['تعلم_القروبات',    ['id','name','about','join','post','by','byName','at','del']],
  members:  ['تعلم_الأعضاء',     ['id','groupId','user','name','role','at','del']],
  assigns:  ['تعلم_الواجبات',    ['id','secs','code','course','title','body','files','due','late','max','status','by','byName','at','editedAt','del']],
  subs:     ['تعلم_التسليمات',   ['id','assignId','sid','name','grp','body','files','at','isLate','status','grade','note','gradedBy','gradedAt']],
  exams:    ['تعلم_الاختبارات',  ['id','secs','code','course','title','body','opens','closes','mins','tries','shuffle','show','showKey','released','max','count','status','by','byName','at','editedAt','del']],
  questions:['تعلم_الأسئلة',     ['id','examId','ord','type','text','img','opts','ans','pts','del']],
  attempts: ['تعلم_المحاولات',   ['id','examId','sid','name','grp','startAt','endAt','doneAt','status','answers','auto','manual','score','pending','leaves']],
  files:    ['تعلم_الملفات',     ['id','driveId','name','mime','size','by','at','kind','ref']]
};
var LMS_JSON = {files:1, secs:1, opts:1, ans:1, answers:1, manual:1};
var LMS_NUM  = {at:1,editedAt:1,due:1,max:1,grade:1,gradedAt:1,opens:1,closes:1,mins:1,tries:1,count:1,ord:1,pts:1,
                startAt:1,endAt:1,doneAt:1,auto:1,score:1,leaves:1,size:1};
var LMS_BOOL = {pinned:1,del:1,on:1,done:1,late:1,isLate:1,shuffle:1,showKey:1,released:1,pending:1};

var LMS_LIMITS = {body:8000, comment:2000, title:160, files:5, fileBytes:8*1024*1024, answer:6000, questions:100, graceMs:90*1000, cell:49000};
var LMS_EXT = ['pdf','doc','docx','xls','xlsx','ppt','pptx','txt','csv','zip','rar','png','jpg','jpeg','gif','webp','mp3','m4a','mp4','dwg','dxf','ino','py','c','cpp','java'];

/* ─────────────────────────── التوجيه ─────────────────────────── */
var LMS_ACTIONS = {
  lmsHome:LMS_home_, lmsUpload:LMS_upload_, lmsFile:LMS_file_,
  lmsFeed:LMS_feed_, lmsPostSave:LMS_postSave_, lmsPostDelete:LMS_postDelete_, lmsPostPin:LMS_postPin_, lmsLike:LMS_like_,
  lmsComments:LMS_comments_, lmsCommentSave:LMS_commentSave_, lmsCommentDelete:LMS_commentDelete_,
  lmsReport:LMS_report_, lmsReports:LMS_reportsList_, lmsReportDone:LMS_reportDone_, lmsSettings:LMS_settingsSave_,
  lmsGroups:LMS_groupsList_, lmsGroupSave:LMS_groupSave_, lmsGroupDelete:LMS_groupDelete_, lmsGroupJoin:LMS_groupJoin_,
  lmsGroupLeave:LMS_groupLeave_, lmsMembers:LMS_membersList_, lmsMembersAdd:LMS_membersAdd_, lmsMemberRemove:LMS_memberRemove_,
  lmsAssigns:LMS_assignsList_, lmsAssignSave:LMS_assignSave_, lmsAssignDelete:LMS_assignDelete_,
  lmsSubmit:LMS_submit_, lmsSubs:LMS_subsList_, lmsGrade:LMS_grade_,
  lmsExams:LMS_examsList_, lmsExamGet:LMS_examGet_, lmsExamSave:LMS_examSave_, lmsExamDelete:LMS_examDelete_,
  lmsExamStart:LMS_examStart_, lmsExamAnswers:LMS_examAnswers_, lmsExamSubmit:LMS_examSubmit_, lmsExamReview:LMS_examReview_,
  lmsExamResults:LMS_examResults_, lmsAttemptGrade:LMS_attemptGrade_, lmsExamRelease:LMS_examRelease_
};
/* أفعالٌ تفحص ثم تكتب: قفلٌ واحد يمنع تكرار التسليم والمحاولة والعضوية. */
var LMS_LOCKED = {lmsLike:1,lmsPostSave:1,lmsGroupSave:1,lmsGroupJoin:1,lmsMembersAdd:1,lmsSubmit:1,lmsExamStart:1,lmsExamSave:1,lmsAssignSave:1,lmsCommentSave:1,lmsReport:1};

function LMS_tryHandle_(e){
  var g = (e && e.parameter) || {}, p = {}, k;
  for (k in g) p[k] = g[k];
  if (e && e.postData && e.postData.contents){
    try { var b = JSON.parse(e.postData.contents); for (k in b) p[k] = b[k]; } catch (x) {}
  }
  var act = String(p.action || '');
  if (act.indexOf('lms') !== 0) return null;                 // ليس لنا — يكمل الخادم كالعادة
  if (typeof p.data === 'string'){                           // مسار JSONP: الحمولة نصّ JSON
    try { var d = JSON.parse(p.data); for (k in d) if (k !== 'token' && k !== 'action') p[k] = d[k]; } catch (x2) {}
  }
  var out = JSON.stringify(LMS_run_(act, p));
  var cb = String(g.callback || '');
  if (/^[A-Za-z_][A-Za-z0-9_]{0,60}$/.test(cb))
    return ContentService.createTextOutput(cb + '(' + out + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}
function LMS_run_(act, p){
  var lock = null;
  LMS_MEMO = {};
  try {
    if (!Object.prototype.hasOwnProperty.call(LMS_ACTIONS, act)) LMS_fail_('طلب غير معروف');
    var u = LMS_user_(p.token);
    if (LMS_LOCKED[act]){
      lock = LockService.getScriptLock();
      if (!lock.tryLock(20000)){ lock = null; LMS_fail_('الخادم مشغول الآن — أعد المحاولة بعد لحظات', 'busy'); }
      LMS_MEMO = {};
    }
    /* cid: معرّفٌ من الواجهة لكل عملية — إن أُعيد الإرسال بعد انقطاع رجع الردّ الأول بلا تكرار */
    var ck = LMS_LOCKED[act] && /^[\w-]{8,40}$/.test(String(p.cid || '')) ? 'lms_cid_' + LMS_hash_(u.key) + '_' + p.cid : '';
    if (ck){ var was = CacheService.getScriptCache().get(ck); if (was) return JSON.parse(was); }
    var r = LMS_ACTIONS[act](u, p) || {};
    r.status = 'ok'; r.now = Date.now();
    if (ck){ try { CacheService.getScriptCache().put(ck, JSON.stringify(r), 600); } catch (big) {} }
    return r;
  } catch (err) {
    if (err && err.lms) return {status:'error', code:err.code || '', msg:err.message, now:Date.now()};
    try { console.error('[LMS] ' + act + ': ' + (err && err.stack || err)); } catch (x) {}
    return {status:'error', code:'server', msg:'حدث خطأ في الخادم — أعد المحاولة', now:Date.now()};
  } finally {
    if (lock){ try { SpreadsheetApp.flush(); } catch (x3) {} lock.releaseLock(); }
  }
}
function LMS_fail_(msg, code){ var e = new Error(msg); e.lms = true; e.code = code || ''; throw e; }

/* ─────────────────────────── أدوات ─────────────────────────── */
var LMS_MEMO = {}, LMS_HIDE = false;
function LMS_id_(pre){ return pre + '_' + Utilities.getUuid().replace(/-/g, '').slice(0, 16); }
function LMS_txt_(v, max, label, required){
  var s = String(v == null ? '' : v).replace(/\u0000/g, '').trim();
  if (required && !s) LMS_fail_((label || 'الحقل') + ' مطلوب');
  if (s.length > max) LMS_fail_((label || 'النص') + ' أطول من المسموح (' + max + ' حرف)');
  return s;
}
function LMS_numIn_(v, min, max, label){
  var n = Number(v);
  if (v === '' || v == null || !isFinite(n) || n < min || n > max) LMS_fail_((label || 'الرقم') + ' يجب أن يكون بين ' + min + ' و' + max);
  return n;
}
function LMS_round_(n){ return Math.round(n * 100) / 100; }
function LMS_digits_(s){
  return String(s == null ? '' : s).replace(/[٠-٩]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
                                   .replace(/[۰-۹]/g, function(d){ return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); });
}
function LMS_sid_(v){ var raw = String(v == null ? '' : v).trim(); return LMS_digits_(raw).replace(/\D/g, '') || raw; }
function LMS_code_(c){
  return String(c == null ? '' : c).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/\.0+$/, '').replace(/[\s\u200f\u200e_-]+/g, '').toLowerCase();
}
function LMS_name_(s){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
function LMS_active_(st){ return String(st || '').replace(/\s+/g, '').replace(/[\u064B-\u0652]/g, '').replace(/ى/g, 'ي').indexOf('حالي') === 0; }
/* الشعبة = مقرر + شعبة + ترم. الترم جزءٌ من المفتاح حتى لا يرى متدرّبو الترم القادم واجبات هذا الترم. */
function LMS_sec_(code, grp, term){ return LMS_code_(code) + '|' + LMS_name_(LMS_digits_(grp)) + '|' + LMS_name_(term).replace(/\s/g, ''); }

/* ─────────────────────────── التبويبات ─────────────────────────── */
function LMS_sheet_(t){
  var k = 'sh_' + t; if (LMS_MEMO[k]) return LMS_MEMO[k];
  var def = LMS_TABS[t], ss = LMS_ss_(), sh = ss.getSheetByName(def[0]);
  if (!sh){
    sh = ss.insertSheet(def[0]);
    sh.getRange(1, 1, sh.getMaxRows(), def[1].length).setNumberFormat('@');   // نصّ دائماً: لا تواريخ ولا معادلات تلقائية
    sh.getRange(1, 1, 1, def[1].length).setValues([def[1]]);
    sh.setFrozenRows(1);
  }
  return (LMS_MEMO[k] = sh);
}
/* نصٌّ يبدأ بـ = أو + يصير معادلة في الشيت. علامةٌ خفية تسبقه عند الكتابة وتُزال عند القراءة. */
function LMS_enc_(f, v){
  if (LMS_JSON[f]) v = JSON.stringify(v == null ? null : v);
  else if (LMS_BOOL[f]) v = v ? '1' : '';
  v = String(v == null ? '' : v);
  if (v.length > LMS_LIMITS.cell) LMS_fail_('المحتوى أكبر من المسموح — اختصره أو أرفقه ملفاً');
  return /^[=+\-@'\u200B]/.test(v) ? '\u200B' + v : v;
}
function LMS_dec_(f, v){
  v = String(v == null ? '' : v); if (v.charAt(0) === '\u200B') v = v.slice(1);
  if (LMS_JSON[f]){ try { return v ? JSON.parse(v) : null; } catch (x) { return null; } }
  if (LMS_BOOL[f]) return v === '1';
  if (LMS_NUM[f]) return v === '' ? null : Number(v);
  return v;
}
function LMS_all_(t){
  if (LMS_MEMO[t]) return LMS_MEMO[t];
  var cols = LMS_TABS[t][1], sh = LMS_sheet_(t), n = sh.getLastRow(), out = [];
  if (n > 1){
    var v = sh.getRange(2, 1, n - 1, cols.length).getValues();
    for (var i = 0; i < v.length; i++){
      if (v[i][0] === '') continue;
      var o = {_row:i + 2};
      for (var c = 0; c < cols.length; c++) o[cols[c]] = LMS_dec_(cols[c], v[i][c]);
      out.push(o);
    }
  }
  return (LMS_MEMO[t] = out);
}
function LMS_find_(t, id){
  id = String(id || ''); var a = LMS_all_(t);
  for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i].del ? null : a[i];
  return null;
}
function LMS_rowVals_(t, o){ return LMS_TABS[t][1].map(function(f){ return LMS_enc_(f, o[f]); }); }
function LMS_add_(t, o){
  LMS_sheet_(t).appendRow(LMS_rowVals_(t, o));               // appendRow ذرّي: لا تتداخل إضافتان متزامنتان
  delete LMS_MEMO[t]; return o;
}
function LMS_put_(t, o){ LMS_sheet_(t).getRange(o._row, 1, 1, LMS_TABS[t][1].length).setValues([LMS_rowVals_(t, o)]); return o; }

/* ─────────────────────────── الهوية والنطاق ─────────────────────────── */
function LMS_user_(token){
  var v = LMS_verifyToken_(String(token || ''));
  if (!v || !v.id || ['s','t','a'].indexOf(v.role) < 0) LMS_fail_('انتهت الجلسة — سجّل الدخول من جديد', 'session');
  var u = {role:v.role, id:String(v.id).trim(), name:LMS_name_(v.name), token:String(token)};
  LMS_HIDE = !!v.hide;                                       // موعد إظهار الدرجات العام يسري هنا أيضاً
  u.key = u.role + ':' + LMS_sid_(u.id);
  u.scope = LMS_scope_(u);
  if (!u.name) u.name = u.scope.name || u.id;
  return u;
}
/* شُعب المستخدم الحالية، محفوظة خمس دقائق حتى لا يُقرأ السجل مع كل ضغطة. */
function LMS_scope_(u){
  var cache = CacheService.getScriptCache(), ck = 'lms_sc2_' + u.key + '_' + LMS_hash_(u.name), hit = cache.get(ck);
  if (hit){ try { return JSON.parse(hit); } catch (x) {} }
  var rows = LMS_registryRowsFor_(u, u.token) || [], map = {}, nm = '';
  for (var i = 1; i < rows.length; i++){
    var r = rows[i]; if (!r || !r[1] || !LMS_active_(r[11])) continue;
    if (u.role === 's' && LMS_sid_(r[1]) !== LMS_sid_(u.id)) continue;
    if (u.role === 's') nm = LMS_name_(r[2]);
    var k = LMS_sec_(r[4], r[3], r[10]);
    if (!map[k]) map[k] = {k:k, code:String(r[4]).trim(), grp:String(r[3]).trim(), term:String(r[10] || '').trim(), course:LMS_name_(r[5]), own:false, n:0};
    map[k].n++;
    if (u.role === 't' && LMS_sameName_(r[6], u.name)) map[k].own = true;
  }
  var sc = {name:nm, secs:Object.keys(map).map(function(k){ return map[k]; })};
  try { cache.put(ck, JSON.stringify(sc), 300); } catch (x) {}
  return sc;
}
function LMS_hash_(s){ var h = 0; for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return Math.abs(h).toString(36); }
function LMS_secOf_(u, k){ for (var i = 0; i < u.scope.secs.length; i++) if (u.scope.secs[i].k === k) return u.scope.secs[i]; return null; }
function LMS_sees_(u, item){
  if (u.role === 'a') return true;
  return (item.secs || []).some(function(k){ return !!LMS_secOf_(u, k); });
}
/* الإدارة، أو صاحب المقرر في كل شُعب العمل، أو من أنشأه ما دام يدرّس شُعبه. المتدرب أبداً. */
function LMS_manages_(u, item){
  if (u.role === 'a') return true;
  if (u.role !== 't') return false;
  return (item.secs || []).length > 0 && item.secs.every(function(k){ var s = LMS_secOf_(u, k); return !!s && (s.own || item.by === u.key); });
}
function LMS_needManage_(u, item){ if (!item) LMS_fail_('العنصر غير موجود أو حُذف', 'gone'); if (!LMS_manages_(u, item)) LMS_fail_('ليس لديك صلاحية على هذا العنصر', 'forbidden'); return item; }
/* الاختبار عمل المدرب وحده: ينشئه ويعدّله ويصحّحه. الإدارة تطّلع على النتائج فقط. */
function LMS_needTrainer_(u){ if (u.role !== 't') LMS_fail_('الاختبارات ينشئها المدرب ويصحّحها — الإدارة للاطلاع فقط', 'forbidden'); }
function LMS_needStaff_(u){ if (u.role === 's') LMS_fail_('هذه الخدمة للمدربين والإدارة', 'forbidden'); }
/* الشُعب المطلوبة عند الإنشاء: كلها من شُعبه، وكلها لمقرر واحد. */
function LMS_pickSecs_(u, keys){
  if (!Array.isArray(keys) || !keys.length) LMS_fail_('اختر شعبة واحدة على الأقل');
  var list = keys.map(function(k){ var s = LMS_secOf_(u, String(k)); if (!s) LMS_fail_('إحدى الشعب المختارة ليست من شُعبك', 'forbidden'); return s; });
  if (list.some(function(s){ return LMS_code_(s.code) !== LMS_code_(list[0].code); })) LMS_fail_('الشعب المختارة يجب أن تكون لمقرر واحد');
  return list;
}
/* متدرّبو الشُعب من السجل نفسه (بلا تكرار). */
function LMS_roster_(u, secs){
  var want = {}, seen = {}, out = [];
  (secs || []).forEach(function(k){ want[k] = 1; });
  var rows = LMS_registryRowsFor_(u, u.token) || [];
  for (var i = 1; i < rows.length; i++){
    var r = rows[i]; if (!r || !r[1] || !LMS_active_(r[11])) continue;
    var k = LMS_sec_(r[4], r[3], r[10]), sid = LMS_sid_(r[1]);
    if (!want[k] || seen[sid]) continue;
    seen[sid] = 1; out.push({sid:sid, name:LMS_name_(r[2]), grp:String(r[3]).trim(), key:String(r[0]), term:String(r[10] || '').trim()});
  }
  return out.sort(function(a, b){ return a.name.localeCompare(b.name, 'ar'); });
}
function LMS_rate_(u, what, max, secs){
  var c = CacheService.getScriptCache(), k = 'lms_rl_' + what + '_' + u.key, n = Number(c.get(k) || 0);
  if (n >= max) LMS_fail_('محاولات كثيرة متتالية — انتظر قليلاً ثم أعد المحاولة', 'rate');
  c.put(k, String(n + 1), secs);
}

/* ─────────────────────────── الملفات ─────────────────────────── */
function LMS_folder_(){
  var pr = PropertiesService.getScriptProperties(), id = pr.getProperty('LMS_FOLDER');
  if (id){ try { return DriveApp.getFolderById(id); } catch (x) {} }
  var f = DriveApp.createFolder('ملفات المنصة — الواجبات والمجتمع');
  pr.setProperty('LMS_FOLDER', f.getId()); return f;
}
function LMS_upload_(u, p){
  LMS_rate_(u, 'up', 30, 600);
  var name = LMS_txt_(p.fileName, 150, 'اسم الملف', true).replace(/[\/\\<>:"|?*]/g, '_');
  var ext = (name.split('.').pop() || '').toLowerCase();
  if (name.indexOf('.') < 0 || LMS_EXT.indexOf(ext) < 0) LMS_fail_('نوع الملف غير مسموح: ' + ext);
  var b64 = String(p.fileData || '');
  if (!b64) LMS_fail_('الملف فارغ');
  if (b64.length > LMS_LIMITS.fileBytes * 1.37) LMS_fail_('حجم الملف أكبر من 8 ميجابايت');
  var bytes = Utilities.base64Decode(b64);
  var mime = /^[a-z]+\/[a-z0-9.+-]+$/i.test(String(p.mime || '')) ? String(p.mime) : 'application/octet-stream';
  var f = LMS_folder_().createFile(Utilities.newBlob(bytes, mime, name));      // خاصٌّ بحساب المعهد — بلا رابط مشاركة
  var o = LMS_add_('files', {id:LMS_id_('f'), driveId:f.getId(), name:name, mime:mime, size:bytes.length, by:u.key, at:Date.now(), kind:'', ref:''});
  return {file:LMS_fileOut_(o)};
}
function LMS_fileOut_(f){ return {id:f.id, name:f.name, mime:f.mime, size:f.size}; }
/* يربط الملفات بالعنصر: لا يُربط إلا ملفٌّ رفعه المستخدم نفسه ولم يُستعمل، أو مربوطٌ بهذا العنصر أصلاً. */
function LMS_bind_(u, ids, kind, ref){
  if (!Array.isArray(ids)) return [];
  if (ids.length > LMS_LIMITS.files && kind !== 'exam') LMS_fail_('الحد الأعلى ' + LMS_LIMITS.files + ' ملفات');
  return ids.map(function(x){
    var f = LMS_find_('files', x && x.id || x);
    if (!f) LMS_fail_('أحد الملفات غير موجود — ارفعه من جديد');
    if (f.kind === kind && f.ref === ref) return LMS_fileOut_(f);
    if (f.kind || f.by !== u.key) LMS_fail_('لا يمكن استعمال هذا الملف', 'forbidden');
    f.kind = kind; f.ref = ref; LMS_put_('files', f);
    return LMS_fileOut_(f);
  });
}
function LMS_file_(u, p){
  var f = LMS_find_('files', p.id); if (!f) LMS_fail_('الملف غير موجود', 'gone');
  var ok = false, x;
  if (!f.kind) ok = f.by === u.key;
  else if (f.kind === 'post'){ x = LMS_find_('posts', f.ref); ok = !!x && LMS_scopeInfo_(u, x.scope).read; }
  else if (f.kind === 'assign'){ x = LMS_find_('assigns', f.ref); ok = !!x && (LMS_manages_(u, x) || (x.status === 'published' && LMS_sees_(u, x))); }
  else if (f.kind === 'sub'){ x = LMS_find_('subs', f.ref); ok = !!x && ((u.role === 's' && x.sid === LMS_sid_(u.id)) || LMS_manages_(u, LMS_find_('assigns', x.assignId) || {})); }
  else if (f.kind === 'exam'){
    x = LMS_find_('exams', f.ref);
    ok = !!x && (LMS_manages_(u, x) || (u.role === 's' && LMS_all_('attempts').some(function(a){ return a.examId === x.id && a.sid === LMS_sid_(u.id); })));
  }
  if (!ok) LMS_fail_('ليس لديك صلاحية على هذا الملف', 'forbidden');
  return {file:LMS_fileOut_(f), data:Utilities.base64Encode(DriveApp.getFileById(f.driveId).getBlob().getBytes())};
}

/* ─────────────────────────── المجتمع والقروبات ─────────────────────────── */
function LMS_settings_(){
  var o = {}; try { o = JSON.parse(PropertiesService.getScriptProperties().getProperty('LMS_SETTINGS') || '{}'); } catch (x) {}
  return {studentPost:o.studentPost !== false};
}
function LMS_settingsSave_(u, p){
  if (u.role !== 'a') LMS_fail_('للإدارة فقط', 'forbidden');
  PropertiesService.getScriptProperties().setProperty('LMS_SETTINGS', JSON.stringify({studentPost:!!p.studentPost}));
  return {settings:LMS_settings_()};
}
function LMS_isMember_(gid, key){ return LMS_all_('members').some(function(m){ return m.groupId === gid && m.user === key && !m.del; }); }
/* النطاق: all = المجتمع العام · c:<شعبة> = قروب المقرر · g:<معرّف> = قروب خاص */
function LMS_scopeInfo_(u, scope){
  scope = String(scope || '');
  var no = {read:false, write:false, mod:false, name:''};
  if (scope === 'all') return {read:true, write:u.role !== 's' || LMS_settings_().studentPost, mod:u.role === 'a', name:'المجتمع'};
  if (scope.indexOf('c:') === 0){
    var s = LMS_secOf_(u, scope.slice(2)); if (!s) return no;
    return {read:true, write:true, mod:u.role === 'a' || s.own, name:s.course + ' — ' + s.grp};
  }
  if (scope.indexOf('g:') === 0){
    var g = LMS_find_('groups', scope.slice(2)); if (!g) return no;
    var mod = u.role === 'a' || g.by === u.key, mem = mod || LMS_isMember_(g.id, u.key);
    return {read:mem, write:mod || (mem && (g.post !== 'staff' || u.role !== 's')), mod:mod, name:g.name};
  }
  return no;
}
function LMS_needScope_(u, scope, what){
  var i = LMS_scopeInfo_(u, scope);
  if (!i.read) LMS_fail_('هذا القروب غير متاح لك', 'forbidden');
  if (what && !i[what]) LMS_fail_(what === 'write' ? 'النشر متاح للمدربين والإدارة فقط هنا' : 'ليس لديك صلاحية الإشراف هنا', 'forbidden');
  return i;
}
function LMS_postOut_(u, x, mod, cnt, lk){
  return {id:x.id, scope:x.scope, name:x.byName, role:x.role, body:x.body, files:x.files || [], pinned:x.pinned, at:x.at, edited:!!x.editedAt,
    mine:x.by === u.key, canDel:mod || x.by === u.key, canPin:mod, comments:cnt[x.id] || 0, likes:(lk[x.id] || {}).n || 0, liked:!!(lk[x.id] || {}).me};
}
function LMS_counts_(u){
  var cnt = {}, lk = {};
  LMS_all_('comments').forEach(function(c){ if (!c.del) cnt[c.postId] = (cnt[c.postId] || 0) + 1; });
  LMS_all_('likes').forEach(function(l){ if (!l.on) return; var o = lk[l.postId] || (lk[l.postId] = {n:0}); o.n++; if (l.by === u.key) o.me = 1; });
  return [cnt, lk];
}
function LMS_feed_(u, p){
  var info = LMS_needScope_(u, p.scope), before = Number(p.before) || Infinity, c = LMS_counts_(u);
  var all = LMS_all_('posts').filter(function(x){ return !x.del && x.scope === p.scope; });
  var pins = before === Infinity ? all.filter(function(x){ return x.pinned; }) : [];
  var rest = all.filter(function(x){ return !x.pinned && x.at < before; }).sort(function(a, b){ return b.at - a.at; });
  var page = rest.slice(0, 20);
  return {posts:pins.sort(function(a, b){ return b.at - a.at; }).concat(page).map(function(x){ return LMS_postOut_(u, x, info.mod, c[0], c[1]); }),
    more:rest.length > page.length ? page[page.length - 1].at : 0, canPost:info.write, mod:info.mod, name:info.name,
    settings:u.role === 'a' ? LMS_settings_() : undefined,
    openReports:u.role === 'a' ? LMS_all_('reports').filter(function(r){ return !r.done; }).length : 0};
}
function LMS_postSave_(u, p){
  var info = LMS_needScope_(u, p.scope, 'write'), hasFiles = Array.isArray(p.files) && p.files.length;
  var body = LMS_txt_(p.body, LMS_LIMITS.body, 'نص المنشور', !hasFiles), x;
  if (p.id){
    x = LMS_find_('posts', p.id);
    if (!x || x.scope !== p.scope) LMS_fail_('المنشور غير موجود', 'gone');
    if (x.by !== u.key) LMS_fail_('تعديل المنشور لصاحبه فقط', 'forbidden');
    x.body = body; x.files = LMS_bind_(u, p.files, 'post', x.id); x.editedAt = Date.now(); LMS_put_('posts', x);
  } else {
    LMS_rate_(u, 'post', 10, 600);
    x = {id:LMS_id_('p'), scope:p.scope, by:u.key, byName:u.name, role:u.role, body:body, pinned:false, at:Date.now()};
    x.files = LMS_bind_(u, p.files, 'post', x.id); LMS_add_('posts', x);
  }
  var c = LMS_counts_(u); return {post:LMS_postOut_(u, x, info.mod, c[0], c[1])};
}
function LMS_needPost_(u, id){ var x = LMS_find_('posts', id); if (!x) LMS_fail_('المنشور غير موجود أو حُذف', 'gone'); x._info = LMS_needScope_(u, x.scope); return x; }
function LMS_postDelete_(u, p){
  var x = LMS_needPost_(u, p.id); if (!x._info.mod && x.by !== u.key) LMS_fail_('ليس لديك صلاحية الحذف', 'forbidden');
  x.del = true; LMS_put_('posts', x);
}
function LMS_postPin_(u, p){ var x = LMS_needPost_(u, p.id); LMS_needScope_(u, x.scope, 'mod'); x.pinned = !!p.on; LMS_put_('posts', x); }
function LMS_like_(u, p){
  var x = LMS_needPost_(u, p.id), l = LMS_all_('likes').filter(function(l){ return l.postId === x.id && l.by === u.key; })[0];
  if (l){ l.on = !!p.on; l.at = Date.now(); LMS_put_('likes', l); }
  else if (p.on) LMS_add_('likes', {id:LMS_id_('l'), postId:x.id, by:u.key, on:true, at:Date.now()});
}
function LMS_comments_(u, p){
  var x = LMS_needPost_(u, p.id);
  return {comments:LMS_all_('comments').filter(function(c){ return c.postId === x.id && !c.del; }).map(function(c){
    return {id:c.id, name:c.byName, role:c.role, body:c.body, at:c.at, mine:c.by === u.key, canDel:x._info.mod || c.by === u.key}; })};
}
function LMS_commentSave_(u, p){
  var x = LMS_needPost_(u, p.id); LMS_needScope_(u, x.scope, 'write'); LMS_rate_(u, 'com', 30, 600);
  LMS_add_('comments', {id:LMS_id_('c'), postId:x.id, by:u.key, byName:u.name, role:u.role, body:LMS_txt_(p.body, LMS_LIMITS.comment, 'التعليق', true), at:Date.now()});
  return LMS_comments_(u, p);
}
function LMS_commentDelete_(u, p){
  var c = LMS_find_('comments', p.id); if (!c) LMS_fail_('التعليق غير موجود', 'gone');
  var x = LMS_needPost_(u, c.postId); if (!x._info.mod && c.by !== u.key) LMS_fail_('ليس لديك صلاحية الحذف', 'forbidden');
  c.del = true; LMS_put_('comments', c); return LMS_comments_(u, {id:x.id});
}
function LMS_report_(u, p){
  LMS_rate_(u, 'rep', 10, 3600); var x = LMS_needPost_(u, p.id), cid = '';
  if (p.commentId){ var c = LMS_find_('comments', p.commentId); if (!c || c.postId !== x.id) LMS_fail_('التعليق غير موجود', 'gone'); cid = c.id; }
  LMS_add_('reports', {id:LMS_id_('r'), postId:x.id, commentId:cid, by:u.key, byName:u.name, reason:LMS_txt_(p.reason, 500, 'سبب البلاغ', true), at:Date.now()});
}
function LMS_reportsList_(u){
  if (u.role !== 'a') LMS_fail_('للإدارة فقط', 'forbidden');
  return {reports:LMS_all_('reports').filter(function(r){ return !r.done; }).map(function(r){
    var x = LMS_find_('posts', r.postId), c = r.commentId ? LMS_find_('comments', r.commentId) : null, t = r.commentId ? c : x;
    return {id:r.id, by:r.byName, reason:r.reason, at:r.at, postId:r.postId, commentId:r.commentId, gone:!t || !x, author:t ? t.byName : '', body:t ? t.body : '', where:x ? LMS_scopeInfo_(u, x.scope).name : ''};
  }).reverse()};
}
function LMS_reportDone_(u, p){
  if (u.role !== 'a') LMS_fail_('للإدارة فقط', 'forbidden');
  var r = LMS_find_('reports', p.id); if (!r) LMS_fail_('البلاغ غير موجود', 'gone');
  if (p.remove){
    var t = r.commentId ? LMS_find_('comments', r.commentId) : LMS_find_('posts', r.postId);
    if (t){ t.del = true; LMS_put_(r.commentId ? 'comments' : 'posts', t); }
  }
  r.done = true; r.doneBy = u.name; LMS_put_('reports', r); return LMS_reportsList_(u);
}
function LMS_groupsList_(u){
  var last = {}, n = {}, mine = {};
  LMS_all_('posts').forEach(function(x){ if (!x.del) last[x.scope] = Math.max(last[x.scope] || 0, x.at); });
  LMS_all_('members').forEach(function(m){ if (m.del) return; n[m.groupId] = (n[m.groupId] || 0) + 1; if (m.user === u.key) mine[m.groupId] = 1; });
  var out = u.scope.secs.map(function(s){ return {scope:'c:' + s.k, kind:'course', name:s.course, sub:'شعبة ' + s.grp, last:last['c:' + s.k] || 0, count:u.role === 's' ? null : s.n, joined:true}; });
  LMS_all_('groups').forEach(function(g){
    if (g.del) return;
    var mod = u.role === 'a' || g.by === u.key, inn = !!mine[g.id] || g.by === u.key;
    if (!mod && !inn && g.join !== 'open') return;           // القروب المغلق لا يظهر لغير أعضائه
    out.push({scope:'g:' + g.id, id:g.id, kind:'group', name:g.name, sub:g.about, join:g.join, post:g.post, by:g.byName, last:last['g:' + g.id] || 0, count:n[g.id] || 0, joined:inn, mod:mod});
  });
  return {groups:out.sort(function(a, b){ return b.last - a.last; }), canCreate:u.role !== 's'};
}
function LMS_groupSave_(u, p){
  LMS_needStaff_(u);
  var g = p.id ? LMS_find_('groups', p.id) : null;
  if (p.id && !g) LMS_fail_('القروب غير موجود', 'gone');
  if (g && u.role !== 'a' && g.by !== u.key) LMS_fail_('تعديل القروب لمنشئه أو الإدارة', 'forbidden');
  var o = g || {id:LMS_id_('g'), by:u.key, byName:u.name, at:Date.now()};
  o.name = LMS_txt_(p.name, 80, 'اسم القروب', true); o.about = LMS_txt_(p.about, 300, 'الوصف');
  o.join = p.join === 'open' ? 'open' : 'closed'; o.post = p.post === 'staff' ? 'staff' : 'all';
  if (g) LMS_put_('groups', o);
  else { LMS_add_('groups', o); LMS_add_('members', {id:LMS_id_('m'), groupId:o.id, user:u.key, name:u.name, role:u.role, at:Date.now()}); }
  return {scope:'g:' + o.id};
}
function LMS_needGroupMod_(u, id){
  var g = LMS_find_('groups', id); if (!g) LMS_fail_('القروب غير موجود', 'gone');
  if (u.role !== 'a' && g.by !== u.key) LMS_fail_('لمنشئ القروب أو الإدارة فقط', 'forbidden'); return g;
}
function LMS_groupDelete_(u, p){ var g = LMS_needGroupMod_(u, p.id); g.del = true; LMS_put_('groups', g); }
function LMS_addMember_(gid, key, name, role){
  var m = LMS_all_('members').filter(function(m){ return m.groupId === gid && m.user === key; })[0];
  if (m){ if (!m.del) return 0; m.del = false; m.name = name; m.at = Date.now(); LMS_put_('members', m); return 1; }
  LMS_add_('members', {id:LMS_id_('m'), groupId:gid, user:key, name:name, role:role, at:Date.now()}); return 1;
}
function LMS_groupJoin_(u, p){
  var g = LMS_find_('groups', p.id); if (!g || (g.join !== 'open' && u.role !== 'a')) LMS_fail_('الانضمام لهذا القروب بدعوة فقط', 'forbidden');
  LMS_addMember_(g.id, u.key, u.name, u.role);
}
function LMS_groupLeave_(u, p){ LMS_all_('members').forEach(function(m){ if (m.groupId === p.id && m.user === u.key && !m.del){ m.del = true; LMS_put_('members', m); } }); }
function LMS_membersList_(u, p){
  var info = LMS_needScope_(u, p.scope), staff = u.role !== 's', list;
  if (p.scope === 'all') LMS_fail_('المجتمع يشمل الجميع');
  if (p.scope.indexOf('c:') === 0){
    /* المتدرب يرى أسماء زملائه فقط؛ سجلّه مقصور على صفوفه فنقرأ قائمة الشعبة مباشرة */
    var rows = LMS_registryAll_(), seen = {}; list = [];
    for (var i = 1; i < rows.length; i++){
      var r = rows[i]; if (!r[1] || !LMS_active_(r[11]) || LMS_sec_(r[4], r[3], r[10]) !== p.scope.slice(2)) continue;
      var tn = LMS_name_(r[6]); if (tn && !seen['t' + tn]){ seen['t' + tn] = 1; list.unshift({name:tn, role:'t'}); }
      var sid = LMS_sid_(r[1]); if (!seen[sid]){ seen[sid] = 1; list.push({name:LMS_name_(r[2]), role:'s', sid:staff ? sid : undefined}); }
    }
  } else list = LMS_all_('members').filter(function(m){ return m.groupId === p.scope.slice(2) && !m.del; })
      .map(function(m){ return {name:m.name, role:m.role, id:info.mod ? m.id : undefined, sid:staff && m.role === 's' ? m.user.slice(2) : undefined}; });
  return {members:list, mod:info.mod};
}
/* إضافة أعضاء: شُعب كاملة و/أو أرقام أكاديمية — من متدرّبي المستخدم وحدهم. */
function LMS_membersAdd_(u, p){
  var g = LMS_needGroupMod_(u, p.id), n = 0, miss = [], keys = (p.secs || []).map(String);
  if (keys.some(function(k){ return !LMS_secOf_(u, k); })) LMS_fail_('إحدى الشعب ليست من شُعبك', 'forbidden');
  var add = keys.length ? LMS_roster_(u, keys) : [];
  if ((p.sids || []).length){
    var by = {}; LMS_roster_(u, u.scope.secs.map(function(s){ return s.k; })).forEach(function(s){ by[s.sid] = s; });
    p.sids.slice(0, 200).forEach(function(x){ var s = by[LMS_sid_(x)]; if (s) add.push(s); else if (String(x).trim()) miss.push(String(x)); });
  }
  if (add.length > 400) LMS_fail_('العدد كبير — أضف الأعضاء على دفعات');
  var fresh = [], have = {}, now = Date.now();
  LMS_all_('members').forEach(function(m){ if (m.groupId === g.id) have[m.user] = m; });
  add.forEach(function(s){
    var k = 's:' + s.sid, m = have[k];
    if (m && !m.del) return;
    if (m){ m.del = false; LMS_put_('members', m); }
    else { m = {id:LMS_id_('m'), groupId:g.id, user:k, name:s.name, role:'s', at:now}; fresh.push(LMS_rowVals_('members', m)); }
    have[k] = m; m.del = false; n++;
  });
  if (fresh.length){                                          // كتابة واحدة بدل صفٍّ صفّ — تحت القفل
    var sh = LMS_sheet_('members'), at = sh.getLastRow() + 1;
    if (at + fresh.length - 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), fresh.length);
    sh.getRange(at, 1, fresh.length, fresh[0].length).setNumberFormat('@').setValues(fresh);
  }
  delete LMS_MEMO.members;
  return {added:n, missing:miss};
}
function LMS_memberRemove_(u, p){
  var m = LMS_find_('members', p.id); if (!m) LMS_fail_('العضو غير موجود', 'gone');
  var g = LMS_needGroupMod_(u, m.groupId); if (m.user === g.by) LMS_fail_('لا يمكن إزالة منشئ القروب');
  m.del = true; LMS_put_('members', m);
}

/* ─────────────────────────── الواجبات ─────────────────────────── */
function LMS_grps_(item){ return (item.secs || []).map(function(k){ return k.split('|')[1]; }); }
function LMS_assignOut_(u, a){
  return {id:a.id, code:a.code, course:a.course, secs:a.secs, grps:LMS_grps_(a), title:a.title, body:a.body, files:a.files || [], due:a.due, late:a.late, max:a.max, status:a.status, by:a.byName, at:a.at};
}
function LMS_subOut_(s){ return s && {id:s.id, body:s.body, files:s.files || [], at:s.at, isLate:s.isLate, status:s.status, grade:LMS_HIDE ? null : s.grade, note:LMS_HIDE && s.status === 'graded' ? '' : s.note, gradedAt:s.gradedAt}; }
function LMS_assignsList_(u){
  var subs = LMS_all_('subs'), out = [], sid = LMS_sid_(u.id), nOf = {};
  u.scope.secs.forEach(function(s){ nOf[s.k] = s.n; });
  LMS_all_('assigns').forEach(function(a){
    if (a.del || !LMS_sees_(u, a)) return;
    var man = LMS_manages_(u, a), o;
    if (!man && a.status !== 'published') return;
    o = LMS_assignOut_(u, a); o.manage = man;
    if (u.role === 's') o.sub = LMS_subOut_(subs.filter(function(s){ return s.assignId === a.id && s.sid === sid; })[0]) || null;
    else if (man){
      var m = subs.filter(function(s){ return s.assignId === a.id; });
      o.total = a.secs.reduce(function(t, k){ return t + (nOf[k] || 0); }, 0); o.got = m.length;
      o.todo = m.filter(function(s){ return s.status === 'submitted'; }).length;
    }
    out.push(o);
  });
  return {items:out.sort(function(a, b){ return b.at - a.at; }), secs:u.role === 's' ? [] : u.scope.secs};
}
function LMS_assignSave_(u, p){
  LMS_needStaff_(u);
  var a = p.id ? LMS_needManage_(u, LMS_find_('assigns', p.id)) : null, now = Date.now();
  var secs = LMS_pickSecs_(u, p.secs), has = a && LMS_all_('subs').some(function(s){ return s.assignId === a.id; });
  var o = a || {id:LMS_id_('a'), by:u.key, byName:u.name, at:now};
  var max = LMS_numIn_(p.max, 1, 1000, 'الدرجة العظمى');
  if (has && max !== o.max && LMS_all_('subs').some(function(s){ return s.assignId === a.id && s.grade > max; })) LMS_fail_('توجد درجات مرصودة أعلى من الدرجة العظمى الجديدة');
  if (has && o.secs.some(function(k){ return p.secs.indexOf(k) < 0; })) LMS_fail_('لا يمكن إزالة شعبة بعد وصول تسليمات');
  o.title = LMS_txt_(p.title, LMS_LIMITS.title, 'عنوان الواجب', true); o.body = LMS_txt_(p.body, LMS_LIMITS.body, 'التعليمات');
  o.due = LMS_numIn_(p.due, 1, 1e14, 'موعد التسليم'); o.late = !!p.late; o.max = max;
  o.status = p.status === 'draft' && !has ? 'draft' : 'published';
  if (!a && o.status === 'published' && o.due < now) LMS_fail_('موعد التسليم في الماضي');
  o.secs = secs.map(function(s){ return s.k; }); o.code = secs[0].code; o.course = secs[0].course;
  o.files = LMS_bind_(u, p.files, 'assign', o.id);
  if (a){ o.editedAt = now; LMS_put_('assigns', o); } else LMS_add_('assigns', o);
  return {id:o.id};
}
function LMS_assignDelete_(u, p){ var a = LMS_needManage_(u, LMS_find_('assigns', p.id)); a.del = true; LMS_put_('assigns', a); }
function LMS_submit_(u, p){
  var a = LMS_find_('assigns', p.id), now = Date.now(), sid = LMS_sid_(u.id);
  if (u.role !== 's') LMS_fail_('التسليم للمتدربين فقط', 'forbidden');
  if (!a || a.status !== 'published' || !LMS_sees_(u, a)) LMS_fail_('الواجب غير متاح لك', 'forbidden');
  var s = LMS_all_('subs').filter(function(s){ return s.assignId === a.id && s.sid === sid; })[0];
  if (s && s.status === 'graded') LMS_fail_('تم تصحيح الواجب — لا يمكن تعديل التسليم');
  var returned = s && s.status === 'returned';
  if (now > a.due && !a.late && !returned) LMS_fail_('انتهى موعد التسليم', 'closed');
  var hasFiles = Array.isArray(p.files) && p.files.length;
  var o = s || {id:LMS_id_('s'), assignId:a.id, sid:sid, name:u.name};
  o.body = LMS_txt_(p.body, LMS_LIMITS.body, 'نص الحل', !hasFiles); o.files = LMS_bind_(u, p.files, 'sub', o.id);
  o.grp = (a.secs.map(function(k){ return LMS_secOf_(u, k); }).filter(Boolean)[0] || {}).grp || '';
  o.at = now; o.isLate = returned ? !!o.isLate : now > a.due; o.status = 'submitted';
  if (s) LMS_put_('subs', o); else LMS_add_('subs', o);
  return {sub:LMS_subOut_(o)};
}
function LMS_subsList_(u, p){
  var a = LMS_needManage_(u, LMS_find_('assigns', p.id)), by = {}, rows = [];
  LMS_all_('subs').forEach(function(s){ if (s.assignId === a.id) by[s.sid] = s; });
  LMS_roster_(u, a.secs).forEach(function(r){ rows.push({sid:r.sid, name:r.name, grp:r.grp, key:r.key, term:r.term, sub:LMS_subOut_(by[r.sid]) || null}); delete by[r.sid]; });
  Object.keys(by).forEach(function(k){ rows.push({sid:k, name:by[k].name, grp:by[k].grp, left:true, sub:LMS_subOut_(by[k])}); });   // سلّم ثم نُقل من الشعبة
  return {item:LMS_assignOut_(u, a), rows:rows};
}
function LMS_grade_(u, p){
  var s = LMS_find_('subs', p.id); if (!s) LMS_fail_('التسليم غير موجود', 'gone');
  var a = LMS_needManage_(u, LMS_find_('assigns', s.assignId));
  if (p.seenAt && Number(p.seenAt) !== s.at) LMS_fail_('عدّل المتدرب تسليمه بعد أن فتحته — حدّث الصفحة وراجع النسخة الجديدة', 'changed');
  s.note = LMS_txt_(p.note, 2000, 'الملاحظات', !!p.giveBack);
  if (p.giveBack){ s.status = 'returned'; s.grade = null; }
  else { s.grade = LMS_round_(LMS_numIn_(p.grade, 0, a.max, 'الدرجة')); s.status = 'graded'; }
  s.gradedBy = u.name; s.gradedAt = Date.now(); LMS_put_('subs', s);
  return {sub:LMS_subOut_(s)};
}

/* ─────────────────────────── الاختبارات ─────────────────────────── */
function LMS_qs_(examId){ return LMS_all_('questions').filter(function(q){ return q.examId === examId && !q.del; }).sort(function(a, b){ return a.ord - b.ord; }); }
function LMS_tries_(examId, sid){ return LMS_all_('attempts').filter(function(t){ return t.examId === examId && (!sid || t.sid === sid); }); }
function LMS_examOut_(x){
  return {id:x.id, code:x.code, course:x.course, secs:x.secs, grps:LMS_grps_(x), title:x.title, body:x.body, opens:x.opens, closes:x.closes, mins:x.mins, tries:x.tries,
    shuffle:x.shuffle, show:x.show, showKey:x.showKey, released:x.released, max:x.max, count:x.count, status:x.status, by:x.byName, at:x.at};
}
function LMS_scoreOpen_(x){ return !LMS_HIDE && (x.show === 'now' || (x.show === 'close' && Date.now() > x.closes) || (x.show === 'hold' && x.released)); }
/* مفتاح الإجابة: بعد إغلاق الاختبار للجميع فقط، وإلا نقله أول من ينتهي لمن بعده. */
function LMS_keyOpen_(x){ return x.showKey && Date.now() > x.closes && LMS_scoreOpen_(x); }
function LMS_tryOut_(x, t){
  var open = LMS_scoreOpen_(x);
  return {id:t.id, startAt:t.startAt, doneAt:t.doneAt, status:t.status, pending:t.pending, score:open && !t.pending && t.status === 'done' ? t.score : null, held:!open, review:t.status === 'done' && LMS_keyOpen_(x)};
}
/* محاولةٌ انتهى وقتها ولم تُسلَّم: تُصحَّح بما حُفظ منها. */
function LMS_expire_(x, t, qs){
  if (t.status === 'active' && Date.now() > t.endAt + LMS_LIMITS.graceMs){ LMS_finish_(x, t, qs || LMS_qs_(x.id), t.endAt); LMS_put_('attempts', t); }
  return t;
}
function LMS_norm_(s){
  return LMS_digits_(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/٫/g, '.').replace(/[،,؛;:!؟?"'()\[\]]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
}
/* يُرجع الدرجة، أو null إن احتاج السؤال تصحيحاً يدوياً. */
function LMS_mark_(q, a){
  var blank = a == null || a === '' || (Array.isArray(a) && !a.length);
  if (q.type === 'essay') return blank ? 0 : null;
  if (blank) return 0;
  if (q.type === 'mcq' || q.type === 'tf') return Number(a) === Number(q.ans) ? q.pts : 0;
  if (q.type === 'multi'){
    var A = a.map(Number).sort().join(), B = (q.ans || []).map(Number).sort().join(); return A === B ? q.pts : 0;
  }
  if (!(q.ans || []).length) return null;
  var n = LMS_norm_(a); return q.ans.some(function(k){ return LMS_norm_(k) === n; }) ? q.pts : 0;
}
function LMS_finish_(x, t, qs, at){
  var auto = 0, pend = false, man = t.manual || {}, sum = 0, ans = t.answers || {};
  qs.forEach(function(q){
    if (man[q.id] != null){ sum += Number(man[q.id]); return; }
    var m = LMS_mark_(q, ans[q.id]); if (m === null) pend = true; else auto += m;
  });
  t.auto = LMS_round_(auto); t.score = LMS_round_(auto + sum); t.pending = pend; t.status = 'done'; if (!t.doneAt) t.doneAt = at || Date.now();
  return t;
}
function LMS_examsList_(u){
  var sid = LMS_sid_(u.id), out = [], nOf = {};
  u.scope.secs.forEach(function(s){ nOf[s.k] = s.n; });
  LMS_all_('exams').forEach(function(x){
    if (x.del || !LMS_sees_(u, x)) return;
    var man = LMS_manages_(u, x), o;
    if (!man && x.status !== 'published') return;
    o = LMS_examOut_(x); o.manage = man;
    if (u.role === 's') o.my = LMS_tries_(x.id, sid).map(function(t){ LMS_expire_(x, t); var r = LMS_tryOut_(x, t); if (t.status === 'active') r.endAt = t.endAt; return r; });
    else if (man){
      var ts = LMS_tries_(x.id), who = {}; ts.forEach(function(t){ who[t.sid] = 1; });
      o.took = Object.keys(who).length; o.total = x.secs.reduce(function(n, k){ return n + (nOf[k] || 0); }, 0);
      o.todo = ts.filter(function(t){ return t.status === 'done' && t.pending; }).length;
    }
    out.push(o);
  });
  return {items:out.sort(function(a, b){ return b.at - a.at; }), secs:u.role === 's' ? [] : u.scope.secs};
}
function LMS_examGet_(u, p){
  LMS_needTrainer_(u);
  var x = LMS_needManage_(u, LMS_find_('exams', p.id));
  return {exam:LMS_examOut_(x), locked:LMS_tries_(x.id).length > 0,
    questions:LMS_qs_(x.id).map(function(q){ return {id:q.id, type:q.type, text:q.text, img:q.img, opts:q.opts || [], ans:q.ans, pts:q.pts}; })};
}
function LMS_qClean_(q, i){
  var L = 'السؤال ' + (i + 1), o = {type:String(q.type), text:LMS_txt_(q.text, 4000, L, true), img:String(q.img || ''), opts:[], ans:null, pts:LMS_numIn_(q.pts, 0.25, 100, 'درجة ' + L)};
  if (o.type === 'mcq' || o.type === 'multi'){
    o.opts = (q.opts || []).map(function(s){ return LMS_txt_(s, 500, 'خيار في ' + L, true); });
    if (o.opts.length < 2 || o.opts.length > 8) LMS_fail_(L + ': الخيارات من 2 إلى 8');
    var ok = function(n){ return n === Math.floor(n) && n >= 0 && n < o.opts.length; };
    if (o.type === 'mcq'){ if (q.ans === '' || q.ans == null || !ok(Number(q.ans))) LMS_fail_(L + ': حدّد الإجابة الصحيحة'); o.ans = Number(q.ans); }
    else { o.ans = (Array.isArray(q.ans) ? q.ans : []).map(Number).filter(ok); if (!o.ans.length) LMS_fail_(L + ': حدّد إجابة صحيحة واحدة على الأقل'); }
  } else if (o.type === 'tf'){
    if (q.ans !== 0 && q.ans !== 1) LMS_fail_(L + ': حدّد صح أو خطأ'); o.ans = q.ans;
  } else if (o.type === 'short') o.ans = (Array.isArray(q.ans) ? q.ans : []).map(function(s){ return LMS_txt_(s, 300, 'إجابة ' + L); }).filter(Boolean);
  else if (o.type !== 'essay') LMS_fail_(L + ': نوع غير معروف');
  return o;
}
function LMS_examSave_(u, p){
  LMS_needTrainer_(u);
  var x = p.id ? LMS_needManage_(u, LMS_find_('exams', p.id)) : null, now = Date.now(), secs = LMS_pickSecs_(u, p.secs);
  var old = x ? LMS_qs_(x.id) : [], tries = x ? LMS_tries_(x.id) : [], used = tries.length > 0;
  var qs = (p.questions || []).map(LMS_qClean_);
  if (qs.length > LMS_LIMITS.questions) LMS_fail_('الحد الأعلى ' + LMS_LIMITS.questions + ' سؤال');
  var o = x || {id:LMS_id_('x'), by:u.key, byName:u.name, at:now, released:false};
  if (used && o.secs.some(function(k){ return p.secs.indexOf(k) < 0; })) LMS_fail_('لا يمكن إزالة شعبة بدأ متدربوها الاختبار');
  /* بعد أول محاولة يُسمح بتصحيح المفتاح والدرجات والصياغة — لا بتغيير بنية الأسئلة. */
  if (used && (qs.length !== old.length || qs.some(function(q, i){ return String(p.questions[i].id || '') !== old[i].id || q.type !== old[i].type || q.opts.length !== (old[i].opts || []).length; })))
    LMS_fail_('بدأ متدربون هذا الاختبار — يمكنك تعديل النص والإجابات والدرجات، لا إضافة أسئلة أو حذفها');
  o.title = LMS_txt_(p.title, LMS_LIMITS.title, 'عنوان الاختبار', true); o.body = LMS_txt_(p.body, 4000, 'التعليمات');
  o.opens = LMS_numIn_(p.opens, 1, 1e14, 'وقت البداية'); o.closes = LMS_numIn_(p.closes, 1, 1e14, 'وقت النهاية');
  if (o.closes <= o.opens) LMS_fail_('وقت النهاية يجب أن يكون بعد البداية');
  o.mins = LMS_numIn_(p.mins, 1, 600, 'المدة بالدقائق'); o.tries = Math.floor(LMS_numIn_(p.tries, 1, 10, 'عدد المحاولات'));
  o.shuffle = !!p.shuffle; o.show = ['now','close','hold'].indexOf(p.show) >= 0 ? p.show : 'hold'; o.showKey = !!p.showKey;
  o.status = p.status === 'published' || used ? 'published' : 'draft';
  if (o.status === 'published' && !qs.length) LMS_fail_('أضف سؤالاً واحداً على الأقل قبل النشر');
  if (o.status === 'published' && !used && o.closes < now) LMS_fail_('وقت النهاية في الماضي');
  o.secs = secs.map(function(s){ return s.k; }); o.code = secs[0].code; o.course = secs[0].course;
  o.count = qs.length; o.max = LMS_round_(qs.reduce(function(t, q){ return t + q.pts; }, 0));
  LMS_bind_(u, qs.map(function(q){ return q.img; }).filter(Boolean), 'exam', o.id);
  var byId = {}; old.forEach(function(q){ byId[q.id] = q; });
  qs.forEach(function(q, i){
    var prev = byId[String(p.questions[i].id || '')]; q.examId = o.id; q.ord = i + 1;
    if (prev){ q.id = prev.id; q._row = prev._row; LMS_put_('questions', q); delete byId[prev.id]; }
    else { q.id = LMS_id_('q'); LMS_add_('questions', q); }
  });
  Object.keys(byId).forEach(function(k){ byId[k].del = true; LMS_put_('questions', byId[k]); });
  if (x){ o.editedAt = now; LMS_put_('exams', o); } else LMS_add_('exams', o);
  delete LMS_MEMO.questions;
  if (used){                                                  // المفتاح تغيّر؟ تُعاد كل النتائج آلياً
    var nq = LMS_qs_(o.id), pt = {}; nq.forEach(function(q){ pt[q.id] = q.pts; });
    tries.forEach(function(t){
      if (t.status !== 'done') return;
      Object.keys(t.manual || {}).forEach(function(k){ if (t.manual[k] > pt[k]) t.manual[k] = pt[k]; });
      LMS_finish_(o, t, nq); LMS_put_('attempts', t);
    });
  }
  return {id:o.id};
}
function LMS_examDelete_(u, p){ LMS_needTrainer_(u); var x = LMS_needManage_(u, LMS_find_('exams', p.id)); x.del = true; LMS_put_('exams', x); }
function LMS_examRelease_(u, p){ LMS_needTrainer_(u); var x = LMS_needManage_(u, LMS_find_('exams', p.id)); x.released = !!p.on; LMS_put_('exams', x); }

function LMS_shuffled_(arr, seed){
  var h = 2166136261, a = arr.slice(), i;
  for (i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  var rnd = function(){ h += 0x6D2B79F5; var t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (i = a.length - 1; i > 0; i--){ var j = Math.floor(rnd() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
  return a;
}
/* ورقة المتدرب: بلا ans إطلاقاً. ترتيبها ثابت لكل محاولة فلا يتغيّر إن أعاد فتح الصفحة. */
function LMS_paper_(x, t, qs){
  var list = qs.map(function(q){
    var opts = (q.opts || []).map(function(s, i){ return {i:i, t:s}; });
    return {id:q.id, type:q.type, text:q.text, img:q.img, pts:q.pts, opts:x.shuffle ? LMS_shuffled_(opts, t.id + q.id) : opts};
  });
  return x.shuffle ? LMS_shuffled_(list, t.id) : list;
}
function LMS_needExamStudent_(u, id){
  if (u.role !== 's') LMS_fail_('أداء الاختبار للمتدربين فقط', 'forbidden');
  var x = LMS_find_('exams', id);
  if (!x || x.status !== 'published' || !LMS_sees_(u, x)) LMS_fail_('الاختبار غير متاح لك', 'forbidden'); return x;
}
function LMS_examStart_(u, p){
  var x = LMS_needExamStudent_(u, p.id), now = Date.now(), sid = LMS_sid_(u.id), qs = LMS_qs_(x.id);
  var mine = LMS_tries_(x.id, sid).map(function(t){ return LMS_expire_(x, t, qs); });
  var t = mine.filter(function(t){ return t.status === 'active'; })[0];
  if (!t){
    if (now < x.opens) LMS_fail_('لم يبدأ وقت الاختبار بعد', 'early');
    if (now >= x.closes) LMS_fail_('انتهى وقت الاختبار', 'closed');
    if (mine.length >= x.tries) LMS_fail_('استنفدت عدد المحاولات المسموحة', 'tries');
    t = LMS_add_('attempts', {id:LMS_id_('t'), examId:x.id, sid:sid, name:u.name, startAt:now, endAt:Math.min(now + x.mins * 60000, x.closes),
      grp:(x.secs.map(function(k){ return LMS_secOf_(u, k); }).filter(Boolean)[0] || {}).grp || '', status:'active', answers:{}, manual:{}, leaves:0});
  }
  return {attempt:{id:t.id, endAt:t.endAt, startAt:t.startAt, answers:t.answers || {}}, exam:{id:x.id, title:x.title, course:x.course, body:x.body, max:x.max, mins:x.mins}, questions:LMS_paper_(x, t, qs)};
}
function LMS_needTry_(u, p){
  var t = LMS_find_('attempts', p.id);
  if (!t || u.role !== 's' || t.sid !== LMS_sid_(u.id)) LMS_fail_('المحاولة غير موجودة', 'gone');
  if (t.status !== 'active') LMS_fail_('سُلّم هذا الاختبار من قبل', 'done');
  return t;
}
function LMS_cleanAnswers_(qs, a){
  var out = {}; a = a || {};
  qs.forEach(function(q){
    var v = a[q.id]; if (v == null || v === '') return;
    if (q.type === 'mcq' || q.type === 'tf'){ if (isFinite(Number(v))) out[q.id] = Number(v); }
    else if (q.type === 'multi'){ if (Array.isArray(v)) out[q.id] = v.map(Number).filter(function(n, i, z){ return isFinite(n) && z.indexOf(n) === i; }).slice(0, 8); }
    else out[q.id] = String(v).slice(0, LMS_LIMITS.answer);
  });
  return out;
}
function LMS_examAnswers_(u, p){
  var t = LMS_needTry_(u, p); if (Date.now() > t.endAt + LMS_LIMITS.graceMs) LMS_fail_('انتهى وقت الاختبار', 'closed');
  t.answers = LMS_cleanAnswers_(LMS_qs_(t.examId), p.answers); t.leaves = Math.max(t.leaves || 0, Math.min(999, Number(p.leaves) || 0));
  /* خليّتان فقط لا الصف كله: لو سبقه تسليمٌ متزامن فلا يُرجع الحالة إلى «جارية» */
  var sh = LMS_sheet_('attempts'), cols = LMS_TABS.attempts[1];
  ['answers','leaves'].forEach(function(f){ sh.getRange(t._row, cols.indexOf(f) + 1).setValue(LMS_enc_(f, t[f])); });
  return {endAt:t.endAt};
}
function LMS_examSubmit_(u, p){
  var t = LMS_needTry_(u, p), x = LMS_find_('exams', t.examId), qs = LMS_qs_(t.examId), now = Date.now();
  if (!x) LMS_fail_('الاختبار غير متاح', 'gone');
  if (now <= t.endAt + LMS_LIMITS.graceMs){ t.answers = LMS_cleanAnswers_(qs, p.answers); t.leaves = Math.max(t.leaves || 0, Math.min(999, Number(p.leaves) || 0)); }
  LMS_finish_(x, t, qs, Math.min(now, t.endAt)); LMS_put_('attempts', t);   // بعد المهلة: يُعتمد آخر ما حُفظ
  return {result:LMS_tryOut_(x, t), max:x.max};
}
function LMS_examReview_(u, p){
  var t = LMS_find_('attempts', p.id), x = t && LMS_find_('exams', t.examId), man = x && LMS_manages_(u, x);
  if (!x || (!man && !(u.role === 's' && t.sid === LMS_sid_(u.id)))) LMS_fail_('المحاولة غير متاحة', 'forbidden');
  LMS_expire_(x, t);
  if (!man && (t.status !== 'done' || !LMS_keyOpen_(x))) LMS_fail_('المراجعة غير متاحة الآن', 'held');
  return {exam:{title:x.title, max:x.max}, attempt:{id:t.id, name:t.name, score:t.score, pending:t.pending, leaves:man ? t.leaves : undefined, status:t.status},
    questions:LMS_qs_(x.id).map(function(q){
      var a = (t.answers || {})[q.id], m = (t.manual || {})[q.id], auto = LMS_mark_(q, a);
      return {id:q.id, type:q.type, text:q.text, img:q.img, opts:q.opts || [], ans:q.ans, pts:q.pts, answer:a == null ? null : a, got:m != null ? m : auto, manual:m != null, auto:auto};
    })};
}
function LMS_examResults_(u, p){
  var x = LMS_needManage_(u, LMS_find_('exams', p.id)), qs = LMS_qs_(x.id), by = {}, wrong = {};
  LMS_tries_(x.id).forEach(function(t){
    LMS_expire_(x, t, qs); (by[t.sid] = by[t.sid] || []).push(t);
    if (t.status === 'done') qs.forEach(function(q){
      var m = (t.manual || {})[q.id]; if (m == null) m = LMS_mark_(q, (t.answers || {})[q.id]);
      if (m === null) return; var w = wrong[q.id] || (wrong[q.id] = {n:0, s:0}); w.n++; w.s += m / q.pts;
    });
  });
  var out = function(l){ return (l || []).map(function(t){ return {id:t.id, at:t.startAt, doneAt:t.doneAt, status:t.status, score:t.status === 'done' ? t.score : null, pending:t.pending, leaves:t.leaves || 0}; }); };
  var rows = LMS_roster_(u, x.secs).map(function(r){ var o = {sid:r.sid, name:r.name, grp:r.grp, key:r.key, term:r.term, tries:out(by[r.sid])}; delete by[r.sid]; return o; });
  Object.keys(by).forEach(function(k){ rows.push({sid:k, name:by[k][0].name, grp:by[k][0].grp, left:true, tries:out(by[k])}); });
  return {exam:LMS_examOut_(x), rows:rows, stats:qs.map(function(q){ var w = wrong[q.id]; return {text:q.text, pct:w ? Math.round(w.s / w.n * 100) : null}; })};
}
function LMS_attemptGrade_(u, p){
  LMS_needTrainer_(u);
  var t = LMS_find_('attempts', p.id), x = LMS_needManage_(u, t && LMS_find_('exams', t.examId)), qs = LMS_qs_(x.id), man = t.manual || {};
  if (t.status !== 'done') LMS_fail_('المتدرب لم يسلّم الاختبار بعد');
  qs.forEach(function(q){
    if (!p.marks || !Object.prototype.hasOwnProperty.call(p.marks, q.id)) return;
    var v = p.marks[q.id]; if (v === '' || v == null) delete man[q.id]; else man[q.id] = LMS_round_(LMS_numIn_(v, 0, q.pts, 'درجة السؤال'));
  });
  t.manual = man; LMS_finish_(x, t, qs); LMS_put_('attempts', t);
  return {score:t.score, pending:t.pending};
}

/* ─────────────────────────── ملخّص الرئيسية ─────────────────────────── */
function LMS_home_(u){
  var now = Date.now(), out = {assigns:[], exams:[], todo:0};
  if (u.role === 's'){
    LMS_assignsList_(u).items.forEach(function(a){
      if ((a.sub && a.sub.status === 'returned') || (!a.sub && (a.due > now || a.late))) out.assigns.push({id:a.id, title:a.title, course:a.course, due:a.due, back:!!a.sub});
    });
    LMS_examsList_(u).items.forEach(function(x){
      var act = x.my.some(function(t){ return t.status === 'active'; });
      if (act || (x.closes > now && x.my.length < x.tries)) out.exams.push({id:x.id, title:x.title, course:x.course, opens:x.opens, closes:x.closes, active:act});
    });
    out.assigns.sort(function(a, b){ return a.due - b.due; }); out.exams.sort(function(a, b){ return a.opens - b.opens; });
  } else {
    /* عمل المدرب وحده: الإدارة ترى كل شيء ولا يخصّها التصحيح */
    if (u.role === 't') LMS_assignsList_(u).items.concat(LMS_examsList_(u).items).forEach(function(i){ out.todo += i.todo || 0; });
    if (u.role === 'a') out.reports = LMS_all_('reports').filter(function(r){ return !r.done; }).length;
  }
  return out;
}
