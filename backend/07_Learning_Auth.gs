/* ============================================================================
 *  🔐 07_Learning_Auth.gs — وصلة 06_Learning.gs ببقية الخادم
 *  كل ما يعتمد على كود الدخول القائم محصور هنا.
 * ============================================================================ */

/* يتحقق من توكن الدخول ويُرجع {role:'s'|'t'|'a', id, name} أو null.
   ⚠️ غير مربوطة بعد: تنتظر دالة التحقق في 02_Auth_Sheets.gs.
      وحتى تُربط ترفض كل طلب — إغلاقٌ آمن، لا تخمين. */
function LMS_verifyToken_(token){
  LMS_fail_('خدمة التعلّم لم تُربط بنظام الدخول بعد', 'setup');
}

/* ملف الشيت نفسه الذي تعمل عليه المنصة. */
function LMS_ss_(){
  var id = PropertiesService.getScriptProperties().getProperty('LMS_SHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) LMS_fail_('لم يُحدَّد ملف الشيت — أضف LMS_SHEET_ID في خصائص السكربت', 'setup');
  return ss;
}

/* كل صفوف «سجل المقررات» كما هي. */
function LMS_registryAll_(){
  if (LMS_MEMO.reg) return LMS_MEMO.reg;
  var sh = LMS_ss_().getSheetByName('سجل المقررات'); if (!sh) return [];
  return (LMS_MEMO.reg = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), 12).getDisplayValues());
}

/* صفوف السجل التي يحقّ لهذا المستخدم رؤيتها.
   المدرب: نسأل getSheet القائم نفسه، فهو يحصر الصفوف في مواده وتكليفاته وجدوله
   ومشاركاته — فتبقى قاعدة الصلاحيات في مكان واحد. */
function LMS_registryRowsFor_(u, token){
  if (u.role !== 't') return LMS_registryAll_();             // المتدرب تُرشَّح صفوفه في LMS_scope_
  if (LMS_MEMO.regT) return LMS_MEMO.regT;
  var t = doGet({parameter:{action:'getSheet', range:'سجل المقررات!A:L', token:token}}).getContent().trim();
  if (t.charAt(0) !== '{') t = t.replace(/^[^(]*\(/, '').replace(/\)\s*;?\s*$/, '');
  var d = JSON.parse(t);
  if (!d || d.ok === false) LMS_fail_('تعذّرت قراءة مقرراتك', 'session');
  return (LMS_MEMO.regT = d.values || []);
}
