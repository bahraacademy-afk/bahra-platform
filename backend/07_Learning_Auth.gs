/* ============================================================================
 *  🔐 07_Learning_Auth.gs — وصلة 06_Learning.gs ببقية الخادم
 *  كل ما يعتمد على دوال Code.gs القائمة محصور هنا.
 * ============================================================================ */

/* توكن الدخول نفسه وبالتوقيع نفسه: لا جلسة ثانية ولا قاعدة ثانية. */
function LMS_verifyToken_(token){
  var pl = verifyToken_(token);
  return pl ? {role:String(pl.role), id:String(pl.uid), name:String(pl.name || ''), hide:gradesHidden_(pl)} : null;
}
function LMS_ss_(){ return ssOne_(); }

/* المقارنة نفسها المستعملة في الخادم: تتجاهل الألقاب والهمزات. */
function LMS_sameName_(a, b){ var x = nameKey_(a); return !!x && x === nameKey_(b); }

function LMS_nameKey_(s){ return nameKey_(s); }

/* «الجدول»: A الشعبة · B اليوم · C الحصة · E المادة. منه نعرف الشعب التي تدرس معاً. */
function LMS_schedule_(){ return safeValues_(TAB.schedule) || []; }

/* كل صفوف «سجل المقررات» كما هي. */
function LMS_registryAll_(){ return safeValues_(TAB.records); }

/* صفوف السجل التي يحقّ لهذا المستخدم رؤيتها. المدرب عبر getSheet_ القائمة:
   مواده وتكليفاته وجدوله ومشاركاته — فتبقى قاعدة الصلاحيات في مكان واحد. */
function LMS_registryRowsFor_(u, token){
  if (u.role !== 't') return LMS_registryAll_();             // المتدرب تُرشَّح صفوفه في LMS_scope_
  if (LMS_MEMO.regT) return LMS_MEMO.regT;
  var d = getSheet_({range:TAB.records + '!A:L', token:token});
  if (!d || !d.ok) LMS_fail_('تعذّرت قراءة مقرراتك', 'session');
  return (LMS_MEMO.regT = d.values || []);
}
