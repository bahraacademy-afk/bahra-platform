/* ⭐ زر اللغة كان يطفو فوق المحتوى ويغطّي عناوين الصفحات — ننقله داخل الشريط العلوي */
(function(){
  function place(){
    var w=document.getElementById('txWidget'), tr=document.querySelector('.tb-right');
    if(!w||!tr||w.dataset.placed)return;
    w.dataset.placed='1';
    w.classList.add('tb-sm-hide');   // على الجوال: اللغة داخل «حسابي»
    w.style.position='relative'; w.style.top=''; w.style.left=''; w.style.right=''; w.style.zIndex='60';
    w.style.display='flex'; w.style.alignItems='center';
    var m=document.getElementById('txMenu');
    if(m){ m.style.position='absolute'; m.style.top='46px'; m.style.insetInlineStart='0'; m.style.marginBottom='0'; }
    var b=document.getElementById('txBtn');
    if(b){ b.style.width='38px'; b.style.height='38px'; b.style.fontSize='17px'; b.style.flex='0 0 auto'; }
    tr.insertBefore(w, tr.firstChild);
  }
  if(document.readyState!=='loading')place(); else document.addEventListener('DOMContentLoaded',place);
})();


const TRANSLATIONS = {
  ar: {
    'الرقم الأكاديمي':'الرقم الأكاديمي',
    'رقم الجوال':'رقم الجوال',
    'الرمز السري':'الرمز السري',
    'أدخل الرمز السري':'أدخل الرمز السري',
    'أدخل رقمك الأكاديمي':'أدخل رقمك الأكاديمي',
    'أدخل رقمك الوظيفي':'أدخل رقمك الوظيفي',
    'أدخل اسم المستخدم':'أدخل اسم المستخدم',
    'اسم المستخدم':'اسم المستخدم',
    'الرقم الوظيفي':'الرقم الوظيفي',
    'دخول المنصة':'دخول المنصة',
    'بيانات الدخول غير صحيحة':'بيانات الدخول غير صحيحة',
    'يرجى إدخال البيانات':'يرجى إدخال البيانات',
    'جاري التحقق...':'جاري التحقق...',
    'المنصة الأكاديمية المتكاملة':'المنصة الأكاديمية المتكاملة',
    'أدخل رقمك الأكاديمي':'أدخل رقمك الأكاديمي',
    'متدرب':'متدرب',
    'مدرب':'مدرب',
    'إداري':'إداري',
    'الرئيسية':'الرئيسية',
    'مقرراتي':'مقرراتي',
    'أدائي':'أدائي',
    'الجدول':'الجدول',
    'ملفي':'ملفي',
    'السجل التدريبي':'السجل التدريبي',
    'المرفقات':'المرفقات',
    'قوائم الفصول':'قوائم الفصول',
    'تسجيل الحضور':'تسجيل الحضور',
    'رصد الدرجات':'رصد الدرجات',
    'الإشعارات':'الإشعارات',
    'لوحة المتابعة':'لوحة المتابعة',
    'المتدربون':'المتدربون',
    'المقررات':'المقررات',
    'التقارير':'التقارير',
    'الإعدادات':'الإعدادات',
    'خروج':'خروج',
    'إجمالي المقررات':'إجمالي المقررات',
    'مكتملة +80%':'مكتملة +80%',
    'متوسط الدرجات':'متوسط الدرجات',
    'المعدّل التراكمي':'المعدّل التراكمي',
    'المعدّل /5':'المعدّل /5',
    'ناجح':'ناجح',
    'راسب':'راسب',
    'إجمالي المتدربين':'إجمالي المتدربين',
    'المدربون':'المدربون',
    'المقررات النشطة':'المقررات النشطة',
    'مقررات مكتملة':'مقررات مكتملة',
    'متوسط عام':'متوسط عام',
    'إشعارات':'إشعارات',
    'الاسم الكامل':'الاسم الكامل',
    'التخصص':'التخصص',
    'الشعبة':'الشعبة',
    'البريد الإلكتروني':'البريد الإلكتروني',
    'الصلاحية':'الصلاحية',
    'الإداري':'الإداري',
    'المقرر':'المقرر',
    'الرمز':'الرمز',
    'المدرب':'المدرب',
    'الإنجاز':'الإنجاز',
    'الغياب':'الغياب',
    'الحالة':'الحالة',
    'الرقم':'الرقم',
    'الاسم':'الاسم',
    'النسبة':'النسبة',
    'مكتمل':'مكتمل',
    'جاري':'جاري',
    'يحتاج متابعة':'يحتاج متابعة',
    'محروم':'محروم',
    'حاضر':'حاضر',
    'غائب':'غائب',
    'حفظ':'حفظ',
    'إغلاق':'إغلاق',
    'طباعة التقرير':'طباعة التقرير',
    'نسخ الرابط':'نسخ الرابط',
    'فتح الشهادة':'فتح الشهادة',
    'تنزيل':'تنزيل',
    'عرض الكل':'عرض الكل',
    'ابحث':'ابحث',
    'كل الشعب':'كل الشعب',
    'الكل':'الكل',
    'غياب عالي':'غياب عالي',
    'أداء منخفض':'أداء منخفض',
    'جميع المتدربين بحالة جيدة — لا توجد إشعارات':'جميع المتدربين بحالة جيدة — لا توجد إشعارات',
    'لا توجد إشعارات حرجة':'لا توجد إشعارات حرجة',
    'لم يتم رفع شهادتك بعد':'لم يتم رفع شهادتك بعد',
    'تواصل مع إدارة الأكاديمية':'تواصل مع إدارة الأكاديمية',
    'لا توجد مقررات مسجلة':'لا توجد مقررات مسجلة',
    'لا توجد مرفقات بعد':'لا توجد مرفقات بعد',
    'تقرير الأداء':'تقرير الأداء',
    'تفاصيل المقررات':'تفاصيل المقررات',
    'تقارير الأداء الأكاديمي':'تقارير الأداء الأكاديمي',
    'توزيع المتدربين بالشعب':'توزيع المتدربين بالشعب',
    'أداء المدربين':'أداء المدربين',
    'بياناتي الشخصية':'بياناتي الشخصية',
    'جدول التدريب الأسبوعي':'جدول التدريب الأسبوعي',
    'المرفقات والمواد العلمية':'المرفقات والمواد العلمية',
    'رفع المرفقات للمتدربين':'رفع المرفقات للمتدربين',
    'الإشعارات والمتابعة':'الإشعارات والمتابعة',
    'لوحة المتابعة المركزية':'لوحة المتابعة المركزية',
    'نظام الإشعارات الأكاديمية':'نظام الإشعارات الأكاديمية',
    'إعدادات النظام':'إعدادات النظام',
    'إحصائيات سريعة':'إحصائيات سريعة',
    'معرف الشيت':'معرف الشيت',
    'رابط الشيت':'رابط الشيت',
    'آخر المقررات':'آخر المقررات',
    'ملخص الأداء':'ملخص الأداء',
    'اضغط أو اسحب الملفات هنا للرفع':'اضغط أو اسحب الملفات هنا للرفع',
    'تسجيل الحضور اليومي':'تسجيل الحضور اليومي',
    'سجّل حضور وغياب المتدربين ثم اضغط حفظ':'سجّل حضور وغياب المتدربين ثم اضغط حفظ',
    'رصد الدرجات والتقييم':'رصد الدرجات والتقييم',
    'جميع المتدربين':'جميع المتدربين',
    'مركزي':'مركزي',
    'الشهادة جاهزة':'الشهادة جاهزة',
    'شهادتك جاهزة — اضغط لعرضها أو تنزيلها':'شهادتك جاهزة — اضغط لعرضها أو تنزيلها',
    'جاري الحفظ...':'جاري الحفظ...',
    'تم حفظ':'تم حفظ',
    'تعذر الاتصال':'تعذر الاتصال',
    'تعذر الحفظ':'تعذر الحفظ',
    'لم يتم تسجيل أي حضور':'لم يتم تسجيل أي حضور',
    'لم يتم إدخال أي درجات':'لم يتم إدخال أي درجات',
    'تم إرسال الدرجات للشيت':'تم إرسال الدرجات للشيت',
    'تم إرسال الحضور للشيت':'تم إرسال الحضور للشيت',
    'تم نسخ الرابط':'تم نسخ الرابط',
    'الأحد':'الأحد',
    'الاثنين':'الاثنين',
    'الثلاثاء':'الثلاثاء',
    'الأربعاء':'الأربعاء',
    'الخميس':'الخميس'
  },
  en: {
    'الرقم الأكاديمي':'Academic ID',
    'رقم الجوال':'Mobile Number',
    'الرمز السري':'Password',
    'أدخل الرمز السري':'Enter your password',
    'أدخل رقمك الأكاديمي':'Enter your academic ID',
    'أدخل رقمك الوظيفي':'Enter your employee ID',
    'أدخل اسم المستخدم':'Enter your username',
    'اسم المستخدم':'Username',
    'الرقم الوظيفي':'Employee ID',
    'دخول المنصة':'Login',
    'بيانات الدخول غير صحيحة':'Incorrect login credentials',
    'يرجى إدخال البيانات':'Please enter your credentials',
    'جاري التحقق...':'Verifying...',
    'المنصة الأكاديمية المتكاملة':'Integrated Academic Platform',
    'أدخل رقمك الأكاديمي':'Enter your academic ID',
    'متدرب':'Trainee',
    'مدرب':'Trainer',
    'إداري':'Admin',
    'الرئيسية':'Home',
    'مقرراتي':'My Courses',
    'أدائي':'Performance',
    'الجدول':'Schedule',
    'ملفي':'Profile',
    'السجل التدريبي':'Certificate',
    'المرفقات':'Attachments',
    'قوائم الفصول':'Classes',
    'تسجيل الحضور':'Attendance',
    'رصد الدرجات':'Grades',
    'الإشعارات':'Alerts',
    'لوحة المتابعة':'Dashboard',
    'المتدربون':'Trainees',
    'المقررات':'Courses',
    'التقارير':'Reports',
    'الإعدادات':'Settings',
    'خروج':'Logout',
    'إجمالي المقررات':'Total Courses',
    'مكتملة +80%':'Completed +80%',
    'متوسط الدرجات':'Avg. Grade',
    'المعدّل التراكمي':'GPA',
    'المعدّل /5':'GPA /5',
    'ناجح':'Pass',
    'راسب':'Fail',
    'إجمالي المتدربين':'Total Trainees',
    'المدربون':'Trainers',
    'المقررات النشطة':'Active Courses',
    'مقررات مكتملة':'Completed Courses',
    'متوسط عام':'Overall Avg.',
    'إشعارات':'Alerts',
    'الاسم الكامل':'Full Name',
    'التخصص':'Major',
    'الشعبة':'Section',
    'البريد الإلكتروني':'Email',
    'الصلاحية':'Role',
    'الإداري':'Admin',
    'المقرر':'Course',
    'الرمز':'Code',
    'المدرب':'Trainer',
    'الإنجاز':'Progress',
    'الغياب':'Absence',
    'الحالة':'Status',
    'الرقم':'ID',
    'الاسم':'Name',
    'النسبة':'Rate',
    'مكتمل':'Completed',
    'جاري':'In Progress',
    'يحتاج متابعة':'Needs Attention',
    'محروم':'Deprived',
    'حاضر':'Present',
    'غائب':'Absent',
    'حفظ':'Save',
    'إغلاق':'Close',
    'طباعة التقرير':'Print Report',
    'نسخ الرابط':'Copy Link',
    'فتح الشهادة':'Open Certificate',
    'تنزيل':'Download',
    'عرض الكل':'View All',
    'ابحث':'Search',
    'كل الشعب':'All Sections',
    'الكل':'All',
    'غياب عالي':'High Absence',
    'أداء منخفض':'Low Performance',
    'جميع المتدربين بحالة جيدة — لا توجد إشعارات':'All trainees are in good condition',
    'لا توجد إشعارات حرجة':'No critical alerts',
    'لم يتم رفع شهادتك بعد':'Certificate not uploaded yet',
    'تواصل مع إدارة الأكاديمية':'Contact academy administration',
    'لا توجد مقررات مسجلة':'No registered courses',
    'لا توجد مرفقات بعد':'No attachments yet',
    'تقرير الأداء':'Performance Report',
    'تفاصيل المقررات':'Course Details',
    'تقارير الأداء الأكاديمي':'Academic Performance Reports',
    'توزيع المتدربين بالشعب':'Trainees Distribution by Section',
    'أداء المدربين':'Trainer Performance',
    'بياناتي الشخصية':'My Profile',
    'جدول التدريب الأسبوعي':'Weekly Training Schedule',
    'المرفقات والمواد العلمية':'Attachments & Materials',
    'رفع المرفقات للمتدربين':'Upload Materials for Trainees',
    'الإشعارات والمتابعة':'Alerts & Follow-up',
    'لوحة المتابعة المركزية':'Central Dashboard',
    'نظام الإشعارات الأكاديمية':'Academic Alert System',
    'إعدادات النظام':'System Settings',
    'إحصائيات سريعة':'Quick Stats',
    'معرف الشيت':'Sheet ID',
    'رابط الشيت':'Sheet Link',
    'آخر المقررات':'Recent Courses',
    'ملخص الأداء':'Performance Summary',
    'اضغط أو اسحب الملفات هنا للرفع':'Click or drag files here to upload',
    'تسجيل الحضور اليومي':'Daily Attendance',
    'سجّل حضور وغياب المتدربين ثم اضغط حفظ':'Record attendance then save',
    'رصد الدرجات والتقييم':'Grade Assessment',
    'جميع المتدربين':'All Trainees',
    'مركزي':'Central',
    'الشهادة جاهزة':'Certificate Ready',
    'شهادتك جاهزة — اضغط لعرضها أو تنزيلها':'Your certificate is ready',
    'جاري الحفظ...':'Saving...',
    'تم حفظ':'Saved',
    'تعذر الاتصال':'Connection failed',
    'تعذر الحفظ':'Save failed',
    'لم يتم تسجيل أي حضور':'No attendance recorded',
    'لم يتم إدخال أي درجات':'No grades entered',
    'تم إرسال الدرجات للشيت':'Grades sent to sheet',
    'تم إرسال الحضور للشيت':'Attendance sent to sheet',
    'تم نسخ الرابط':'Link copied',
    'الأحد':'Sunday',
    'الاثنين':'Monday',
    'الثلاثاء':'Tuesday',
    'الأربعاء':'Wednesday',
    'الخميس':'Thursday'
  }
};


// ===== قاموس موسّع: كل الميزات الجديدة + عبارات النظام =====
const EXTRA_EN = {
  'الحالات التي تحتاج مراجعة':'Cases Needing Review','⚠️ الحالات التي تحتاج مراجعة':'⚠️ Cases Needing Review',
  'المادة العلمية':'Course Materials','📚 المادة العلمية':'📚 Course Materials',
  '📘 نظري':'📘 Theory','🔧 عملي':'🔧 Practical','نظري':'Theory','عملي':'Practical',
  'المادة العلمية — نظري':'Course Material — Theory','المادة العلمية — عملي':'Course Material — Practical',
  'فتح المادة':'Open Material','لا توجد مواد بعد':'No materials yet','مادة علمية':'Course material',
  'إنذارات الغياب (10%+)':'Absence Warnings (10%+)','إنذار أول':'First Warning','إنذار ثانٍ':'Second Warning','إنذار ثاني':'Second Warning',
  'حرمان':'Deprivation','درجة منخفضة':'Low Grade',
  'اطبع الخطاب':'Print Letter','🖨️ اطبع الخطاب':'🖨️ Print Letter','أرسل بالإيميل':'Send by Email','📧 أرسل بالإيميل':'📧 Send by Email',
  'كشف كل الإنذارات (طباعة)':'All Warnings Report (Print)','إرسال جماعي لكل المتجاوزين':'Bulk Send to All Exceeding',
  '📨 إرسال جماعي لكل المتجاوزين':'📨 Bulk Send to All Exceeding','📋 كشف كل الإنذارات (طباعة)':'📋 All Warnings Report (Print)',
  'اطبع إفادة تعريف':'Print Enrollment Letter','📄 اطبع إفادة تعريف':'📄 Print Enrollment Letter',
  'اطبع ورقة التعريف (الإفادة)':'Print Enrollment Letter','🖨️ اطبع ورقة التعريف (الإفادة)':'🖨️ Print Enrollment Letter',
  'اطبع كشف الطالب':'Print Student Report','🖨️ اطبع كشف الطالب':'🖨️ Print Student Report','اطبع كشف الطالب الكامل':'Print Full Student Report',
  'التخصصات':'Specializations','التخصصات (يمكن أكثر من تخصص)':'Specializations (multiple allowed)',
  'لا توجد تخصصات — المقرر عام':'No specializations — general course','عام':'General',
  'تاريخ الالتحاق':'Enrollment Date','تقرير طالب فردي':'Individual Student Report','— اختر المتدرب —':'— Select Trainee —',
  '— اختر متدرب لديه غياب مرتفع —':'— Select trainee with high absence —',
  'تقرير الأداء العام':'General Performance Report','تقرير الغياب الشامل':'Full Absence Report',
  'تقرير الدرجات المفصّل':'Detailed Grades Report','تقرير الأعذار والطلبات':'Excuses & Requests Report',
  'التقارير القابلة للطباعة':'Printable Reports','🖨️ التقارير القابلة للطباعة':'🖨️ Printable Reports',
  'كل تقرير يفتح في نافذة جديدة جاهز للطباعة أو الحفظ PDF':'Each report opens in a new window ready to print or save as PDF',
  'الإشعارات والمتابعة':'Alerts & Follow-up','أداء منخفض':'Low Performance','غياب عالي':'High Absence',
  'جميع المتدربين بحالة جيدة — لا توجد إشعارات':'All trainees in good standing — no alerts',
  'لا توجد إشعارات جديدة':'No new alerts','لا توجد حالات تحتاج مراجعة':'No cases need review',
  'حالة':'case','حالات':'cases','شعبة':'Section','الشعبة':'Section','الشعب':'Sections',
  'المقررات الحالية':'Current Courses','الحاليون':'Current','الكل':'All','أرشيف':'Archive',
  '🟢 الحاليون':'🟢 Current','📋 الكل':'📋 All',
  'مرحباً،':'Welcome,','المعدل التراكمي':'GPA','متوسط الدرجات':'Average Grade','من 5':'out of 5','من 5.00':'out of 5.00',
  'الشهادة الإلكترونية':'E-Certificate','فتح الشهادة':'Open Certificate',
  'الإشعارات':'Notifications','🔔 الإشعارات':'🔔 Notifications','إغلاق':'Close',
  'طلبك قيد المتابعة:':'Your request is under follow-up:','اكتمل طلبك:':'Your request was completed:','أُغلق طلبك:':'Your request was closed:',
  'تم استلام طلبك:':'Your request was received:','قيد المعالجة':'In progress',
  'إنهاء ترم دراسي':'End Academic Term','إنهاء الترم المحدد':'End Selected Term','اختر الترم المنتهي':'Select term to end',
  'الخطة الدراسية':'Study Plan','تسجيل جماعي':'Bulk Enrollment','إضافة مقرر':'Add Course','➕ إضافة مقرر':'➕ Add Course',
  'تعديل مقرر':'Edit Course','✏️ تعديل مقرر':'✏️ Edit Course','رمز المقرر *':'Course Code *','اسم المقرر *':'Course Name *',
  'الترم':'Term','عدد الوحدات':'Units','عدد الساعات':'Hours','حفظ التعديل':'Save Changes','إضافة':'Add','إلغاء':'Cancel',
  'الرمز':'Code','اسم المقرر':'Course Name','الوحدات':'Units','الساعات':'Hours','إجراءات':'Actions',
  'لا توجد مقررات في الخطة':'No courses in plan',
  'شاشة العرض':'Display Screen','🖥️ شاشة العرض':'🖥️ Display Screen','لوحة الشرف والإحصائيات':'Honor Board & Statistics','مباشر':'Live',
  'لوحة المؤشرات الشاملة والأوائل':'Dashboard & Top Performers','معطيات الأكاديمية':'Academy Metrics','التحليل البياني':'Analytics',
  'توزيع المعدلات':'Grade Distribution','مؤشرات تحليلية':'Analytical Indicators','الوسيط (median)':'Median',
  'معدل أعلى 10%':'Top 10% Average','غياب مرتفع (15%+)':'High Absence (15%+)','محرومون بالغياب':'High Absence — Grades Counted',
  'متفوقون (90%+)':'Excellent (90%+)','نسبة النجاح':'Pass Rate','متوسط الإنجاز':'Average Achievement',
  'المتدربون':'Trainees','المدربون':'Trainers','المقررات':'Courses','متدرب':'Trainee','مقرر':'Course',
  'المكرم المتدرب /':'Dear Trainee /','المحترم':'','السلام عليكم ورحمة الله وبركاته،،':'Greetings,',
  'إشعار غياب':'Absence Notice','افادة':'Certificate','إفادة':'Certificate',
  'الى من يهمه الأمر :':'To Whom It May Concern:','وهذه افادة منا بذلك ،،':'This is our official certification.',
  'ادارة المعهد':'Institute Administration','التوقيع / الختم الرسمي':'Signature / Official Stamp','التاريخ :':'Date:',
  'اطبع الآن':'Print Now','🖨️ اطبع الآن':'🖨️ Print Now',
  'جاري إرسال الإيميل...':'Sending email...','✅ تم إرسال إشعار الغياب لإيميل المتدرب':'✅ Absence notice sent to trainee email',
  'لا يوجد إيميل مسجّل لهذا المتدرب':'No email registered for this trainee',
  'هذا المتدرب ليس لديه غياب مرتفع (10%+)':'This trainee has no high absence (10%+)',
  'لا يوجد طلاب تجاوزوا 10% في المقررات الحالية':'No students exceeded 10% in current courses',
  'اختر متدرب أولاً':'Select a trainee first','متدرب غير موجود':'Trainee not found',
  'خطاب إنذار رسمي قابل للطباعة. مع خيار إرساله مباشرة لإيميل المتدرب — حسب التدرّج (10% إنذار أول · 20% ثانٍ · 25% غياب مرتفع — بلا حرمان)':'Official printable warning letter, with option to email it directly — per policy (10% first warning · 20% second · 25% high absence — grades still counted)',
  'المدرب':'Trainer','عدد المتدربين':'Trainees Count','إشعارات':'Alerts',
  'الاسم':'Name','الإنجاز':'Achievement','الغياب':'Absence','الحالة':'Status','ناجح':'Pass','راسب':'Fail','منتظم':'Regular',
  'مدربون سابقون':'Former Trainers','سابق':'Former',
  'إضافة الحسابات':'Manage Accounts','الإعدادات':'Settings','لوحة المتابعة':'Dashboard','إدارة المقررات':'Course Management',
  'الطلبات والمتابعة':'Requests & Follow-up','التقارير':'Reports','الجدول':'Schedule','الرئيسية':'Home',
  'مقرراتي':'My Courses','أدائي':'My Performance','الخدمات':'Services','السجل التدريبي':'Training Record','المرفقات':'Attachments','ملفي':'My Profile',
  'قوائم الفصول':'Class Lists','تسجيل الحضور':'Attendance','رصد الدرجات':'Grades Entry',
  'تقديم طلب جديد':'Submit New Request','نوع الطلب':'Request Type','التفاصيل / السبب':'Details / Reason',
  'اكتب تفاصيل طلبك هنا...':'Write your request details here...','إرسال الطلب':'Submit Request','طلباتي':'My Requests',
  'لا توجد طلبات سابقة':'No previous requests','جديد':'New','قيد المتابعة':'Under Follow-up','مكتمل':'Completed','مغلق':'Closed','ملغي':'Cancelled',
  'ورقة تعريف بالمتدرب':'Trainee Enrollment Letter','ورقة تعريف':'Enrollment Letter','عذر غياب':'Absence Excuse',
  'أرسل طلبك ليصل مباشرةً إلى الجهة المختصة':'Submit your request directly to the responsible team',
  'آخر تحديث:':'Last update:',
  'تم إرسال الطلب':'Request submitted','خروج':'Logout','دخول':'Login','إداري':'Admin','مدرب':'Trainer','متدرب':'Trainee'
};
Object.assign(TRANSLATIONS.en, EXTRA_EN);
// أنماط مركّبة (نص + رقم)
const EN_PATTERNS = [
  [/^شعبة\s+(.+)$/,'Section $1'],[/^🏫 شعبة\s+(.+)$/,'🏫 Section $1'],
  [/^غياب\s+(\d+)%$/,'Absence $1%'],[/^درجة\s+(\d+)%$/,'Grade $1%'],
  [/^(\d+)\s*حالة$/,'$1 cases'],[/^(\d+)\s*متدرب$/,'$1 trainees'],[/^(\d+)\s*مقرر$/,'$1 courses'],
  [/^متوسط\s+(\d+)%$/,'Average $1%'],[/^أعلى\s+(\d+)%$/,'Highest $1%'],
  [/^الإنجاز:\s*(\d+)%$/,'Achievement: $1%'],[/^الغياب:\s*(\d+)%(.*)$/,'Absence: $1%$2'],[/^التقدير:\s*(.+)$/,'Grade: $1']
];


Object.assign(TRANSLATIONS.en, {
  'لوحة المتابعة المركزية':'Central Dashboard','⚙️ لوحة المتابعة المركزية':'⚙️ Central Dashboard',
  'مشرف أكاديمي':'Academic Supervisor','مدير الأكاديمية':'Academy Director','مشرف أكاديمي – براء الفران':'Academic Supervisor – Baraa Alfarran',
  'مؤشرات الأداء':'Performance Indicators (KPI)','كل الشعب':'All Sections',
  'حالة تحتاج متابعة فورية':'cases need immediate follow-up','لوحة المؤشرات والأوائل':'Dashboard & Top Performers',
  'متوسط الدرجات حسب الشعبة':'Average Grade by Section','أفضل 5 متدربين':'Top 5 Trainees','الأوائل':'Top Performers',
  'توزيع الحالات':'Cases Distribution','معدل الغياب':'Absence Rate','نسبة الحضور':'Attendance Rate',
  'إحصائيات عامة':'General Statistics','آخر تحديث':'Last updated','تحديث':'Refresh','بحث':'Search','بحث...':'Search...',
  'الكل':'All','عرض':'View','تعديل':'Edit','حذف':'Delete','حفظ':'Save','إرسال':'Send','تأكيد':'Confirm','رجوع':'Back',
  'اليوم':'Today','الأسبوع':'Week','الشهر':'Month','السنة':'Year',
  'الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','السبت':'Saturday',
  'صباحاً':'AM','مساءً':'PM','ساعة':'hour','ساعات':'hours','يوم':'day','أيام':'days',
  'الفصل التدريبي':'Training Term','الأول':'First','الثاني':'Second','الثالث':'Third','الرابع':'Fourth','الخامس':'Fifth',
  'ترم أول':'First Term','ترم ثاني':'Second Term','ترم صيفي':'Summer Term',
  'رقم الجوال':'Mobile Number','البريد الإلكتروني':'Email','الرمز السري':'Password','الرقم التدريبي':'Training ID',
  'التخصص':'Specialization','تقنية الألكترونيات الصناعية وتحكم':'Industrial Electronics & Control Technology',
  'تقنية الألكترونيات الصناعية والتحكم':'Industrial Electronics & Control Technology',
  'حساب جديد':'New Account','إضافة حساب':'Add Account','إضافة متدرب':'Add Trainee','إضافة مدرب':'Add Trainer','إضافة إداري':'Add Admin',
  'الإداريون':'Admins','مدير':'Director','مشرف':'Supervisor',
  'تسجيل الدخول':'Login','تذكرني':'Remember me','نسيت الرمز السري؟':'Forgot password?',
  'مرحباً بك في':'Welcome to','معهد المعرفة والإبداع العالي للتدريب':'Training Institute for Higher Knowledge and Creativity',
  'أكاديمية بحرة للتعلم':'Bahra Learning Academy','منصة بحرة التعليمية':'Bahra Learning Platform',
  'جاري التحميل...':'Loading...','جاري الحفظ...':'Saving...','تم الحفظ':'Saved','تم بنجاح':'Done successfully',
  'حدث خطأ':'An error occurred','تعذّر الاتصال':'Connection failed','لا توجد بيانات':'No data',
  'الطلبات المفتوحة':'Open Requests','طلبات قيد المتابعة':'Requests under follow-up','معلق':'Pending',
  'مكتمل':'Completed','مغلق':'Closed','السبب':'Reason','التاريخ':'Date','النوع':'Type',
  'حضور':'Present','غائب':'Absent','متأخر':'Late','بعذر':'Excused',
  'رصد':'Record','درجة':'Grade','الدرجة':'Grade','الدرجات':'Grades','النهائي':'Final','النصفي':'Midterm','أعمال السنة':'Coursework',
  'الملف الشخصي':'Profile','تغيير الرمز السري':'Change Password','اللغة':'Language','المظهر':'Theme','فاتح':'Light','داكن':'Dark'
});
EN_PATTERNS.push(
  [/^الشعبة\s+(.+)$/,'Section $1'],
  [/^(\d+)\s*حالة تحتاج متابعة فورية$/,'$1 cases need immediate follow-up'],
  [/^(\d+)\s*متدرب\s*·\s*(\d+)%$/,'$1 trainees · $2%'],
  [/^الشعبة\s+(\d+)\s*·\s*(\d+)\s*متدرب\s*·\s*(\d+)%$/,'Section $1 · $2 trainees · $3%'],
  [/^(\d+)\s*طلب$/,'$1 requests'],[/^(\d+)\s*إشعار$/,'$1 alerts'],
  [/^منذ\s+(.+)$/,'$1 ago'],[/^قبل\s+(.+)$/,'$1 ago']
);


Object.assign(TRANSLATIONS.en, {
  'مولّد الجدول الأوتوماتيكي':'Automatic Schedule Generator','تعبئة ذكية من الأحد · أوقات مبكرة · قابل للتعديل بالسحب':'Smart fill from Sunday · early times · drag to edit',
  'عدد الأيام':'Days Count','حصص باليوم':'Sessions/Day','ساعة الحصة':'Session Hours','بداية الدوام':'Day Start','بداية الاستراحة':'Break Start','مدة الاستراحة (ساعة)':'Break Duration (hr)',
  'ولّد كل الشعب':'Generate All Sections','حفظ الجدول':'Save Schedule','طباعة تقرير':'Print Report','استراحة':'Break',
  'معمل الإلكترونيات':'Electronics Lab','معمل الحاسب':'Computer Lab','قاعة':'Room','ورشة':'Workshop',
  'جميع المتدربين':'All Trainees','ابحث بالاسم أو الرقم...':'Search by name or ID...','الجوال':'Mobile',
  'المقررات الحالية':'Current Courses','متوسط':'Average','متوسط الغياب':'Avg Absence','محرومون':'High Absence',
  'اضغط على أي مقرر لعرض تفاصيل المتدربين المسجّلين فيه':'Click any course to view enrolled trainees',
  'المواد التي يدرسها المتدريون هذا الترم':'Courses trainees are studying this term','المواد التي يدرسها المتدربون هذا الترم':'Courses trainees are studying this term',
  'إدارة المقررات':'Course Management','الخطة الدراسية وتسجيل المتدربين – يدعم تخصصات متعددة':'Study plan & enrollment – multi-specialization',
  'إنهاء ترم دراسي':'End Academic Term','إنهاء الترم المحدد':'End Selected Term','Select term to end':'Select term to end',
  'عند انتهاء ترم، حوّل كل مواده إلى "سابق" (منتهية) بضغطة – تنتقل للتاريخ الأكاديمي وتخرج من المواد الحالية':'When a term ends, convert all its courses to "Former" (finished) with one click – they move to academic history and leave current courses',
  'كل مقرر يمكن ربطه بأكثر من تخصص من زر التعديل ✏️ – واتركه فارغاً ليصلح لكل التخصصات':'Each course can be linked to multiple specializations via edit ✏️ – leave empty to apply to all',
  'تسجيل جماعي ذكي':'Smart Bulk Enrollment','اختر الشعبة لترى المواد المنتهية والحالية والباقية. ثم سجّل المتدربين في المواد الباقية':'Select a section to see finished, current and remaining courses, then enroll trainees in remaining ones',
  'تحديد الكل':'Select All','باقية':'Remaining','حالية':'Current','منتهية':'Finished',
  '✓ منتهية':'✓ Finished','▶ حالية':'▶ Current','✓ اجتازها':'✓ Passed it','✓ اجتازوها':'✓ They passed it',
  '▶ مسجّل فيها':'▶ Enrolled','▶ مسجّلون فيها':'▶ They are enrolled',
  'المدرب (لكل المواد المختارة)':'Trainer (for all selected courses)','— اختر المدرب —':'— Select Trainer —',
  'النصف المجزأ':'Split Half','النصف الأول':'First Split Half','النصف الثاني':'Second Split Half','النصف المجزأ الأول':'First Split Half','النصف المجزأ الثاني':'Second Split Half','النصف المجزأ الثالث':'Third Split Half','غير محدد':'Unspecified',
  'تسجيل المحددين دفعة واحدة':'Enroll Selected at Once',
  'الطلبات والمتابعة':'Requests & Follow-up','الإدارة – المتابعة التشغيلية':'Administration – Operational Follow-up',
  'لا توجد طلبات جديدة':'No new requests','كل الطلبات':'All Requests',
  'الإشعارات الأكاديمية':'Academic Alerts','حالات المتدربين مجمّعة حسب المواد':'Trainee cases grouped by course',
  'راسبون (متطلبات)':'Failed (Prerequisites)','محرومون (غياب)':'High Absence (Grades Counted)','ضعفاء':'Weak','إنذار غياب':'Absence Warning',
  'راسبون':'Failed','متطلب':'Prerequisite','رسوب':'Fail',
  'نظم اتصالات':'Communication Systems','التدريب التعاوني':'Cooperative Training','لغة إنجليزية':'English Language',
  'مقدمة تطبيقات الحاسب':'Intro to Computer Applications','الرياضيات':'Mathematics','ورشة تأهيلية':'Preparatory Workshop',
  'سلامة صناعية':'Industrial Safety','الفيزياء':'Physics','الكيمياء':'Chemistry','دوائر رقمية':'Digital Circuits',
  'دوائر إلكترونية':'Electronic Circuits','دوائر الكترونية':'Electronic Circuits','عناصر الكترونية':'Electronic Components','عناصر إلكترونية':'Electronic Components',
  'تحكم آلي':'Automatic Control','التحليل الهندسي':'Engineering Analysis','تحليل هندسي':'Engineering Analysis',
  'هندسة كهربائية':'Electrical Engineering','حساسات ومبدلات':'Sensors & Transducers','الكتابة الفنية':'Technical Writing',
  'التوجيه المهني':'Career Guidance','التوجيه المهني والتميز':'Career Guidance & Excellence','الرياضيات التطبيقية':'Applied Mathematics',
  'اللياقة البدنية':'Physical Fitness','الرياضيات (1)':'Mathematics (1)','الثقافة الإسلامية':'Islamic Culture','اللغة العربية':'Arabic Language',
  'مواد حالية':'Current courses','موزّعة':'placed','تحتاج':'needs',
  'ص':'AM','م':'PM','الحصة':'Period','حصة':'session','حصص':'sessions',
  'إضافة متدرب':'Add Trainee','إضافة مدرب':'Add Trainer','مشرف أكاديمي – براء الفران':'Academic Supervisor – Baraa Alfarran'
});
EN_PATTERNS.push(
  [/^جميع المتدربين\s*\((\d+)\)$/,'All Trainees ($1)'],
  [/^كل الطلبات\s*\((\d+)\)$/,'All Requests ($1)'],
  [/^الخطة الدراسية\s*\((\d+)\s*مقرر\)$/,'Study Plan ($1 courses)'],
  [/^متدربو الشعبة\s+(\d+)\s*\((\d+)\s*محدد\)$/,'Section $1 Trainees ($2 selected)'],
  [/^مواد الشعبة\s+(\d+)\s*\((\d+)\s*محدد\)$/,'Section $1 Courses ($2 selected)'],
  [/^تحديد كل الشعبة\s*\((\d+)\)$/,'Select whole section ($1)'],
  [/^المواد الباقية\s*\((\d+)\)\s*[–-]\s*متاحة للتسجيل$/,'Remaining Courses ($1) – available to enroll'],
  [/^متاح لـ(.+?)\s*:\s*(\d+)\s*من\s*(\d+)$/,'Available for $1: $2 of $3'],
  [/^متاح للمحددين\s*\((\d+)\)\s*:\s*(\d+)\s*من\s*(\d+)$/,'Available for selected ($1): $2 of $3'],
  [/^باقية\s*·\s*(\d+)\s*من\s*(\d+)\s*محدد$/,'Remaining · $1 of $2 selected'],
  [/^باقية\s*·\s*(\d+)\s*يحتاجها$/,'Remaining · $1 need it'],
  [/^المواد الحالية\s*\((\d+)\)$/,'Current Courses ($1)'],
  [/^المواد المنتهية\s*\((\d+)\)$/,'Finished Courses ($1)'],
  [/^راسبون\s*\((\d+)\)$/,'Failed ($1)'],
  [/^إنذار غياب\s*\((\d+)\)$/,'Absence Warnings ($1)'],
  [/^ضعفاء\s*\((\d+)\)$/,'Weak ($1)'],
  [/^محرومون\s*\((\d+)\)$/,'High Absence ($1)'],
  [/^غياب\s+(\d+)%\s*·\s*إنذار أول$/,'Absence $1% · First Warning'],
  [/^غياب\s+(\d+)%\s*·\s*إنذار ثانٍ$/,'Absence $1% · Second Warning'],
  [/^غياب\s+(\d+)%\s*·\s*حرمان$/,'Absence $1% · High Absence'],[/^غياب\s+(\d+(?:\.\d+)?)%\s*·\s*غياب مرتفع$/,'Absence $1% · High Absence'],
  [/^ورقة تعريف\s*[–-]\s*(.+)$/,'Enrollment Letter – $1'],
  [/^عذر غياب\s*[–-]\s*(.+)$/,'Absence Excuse – $1'],
  [/^الحصة\s+(\d+)$/,'Period $1'],
  [/^(\d+):(\d+)\s*ص\s*-\s*(\d+):(\d+)\s*ص$/,'$1:$2 AM - $3:$4 AM'],
  [/^(\d+):(\d+)\s*ص\s*-\s*(\d+):(\d+)\s*م$/,'$1:$2 AM - $3:$4 PM'],
  [/^(\d+):(\d+)\s*م\s*-\s*(\d+):(\d+)\s*م$/,'$1:$2 PM - $3:$4 PM'],
  [/^(\d+)\s*مقرر\s*·\s*(\d+)\s*متدرب$/,'$1 courses · $2 trainees'],
  [/^متوسط\s*(\d+)%$/,'Average $1%'],
  [/^ترم صيفي\s+(.+)$/,'Summer Term $1'],[/^ترم أول\s+(.+)$/,'First Term $1'],[/^ترم ثاني\s+(.+)$/,'Second Term $1'],
  [/^لغة إنجليزية\s*\((\d+)\)$/,'English Language ($1)'],
  [/^التدريب التعاوني\s*\((\d+)\)$/,'Cooperative Training ($1)'],
  [/^هندسة كهربائية\s*\((\d+)\)$/,'Electrical Engineering ($1)'],
  [/^(.+)\s*\((\d+)\s*حصص\)\s*·\s*(.+)$/,'$1 ($2 sessions) · $3'],
  [/^مواد حالية · تحتاج\s+(\d+)\s*حصة · (\d+)\s*موزّعة\s*(\d+)$/,'Current courses · needs $1 sessions · $2 placed $3']
);

Object.assign(TRANSLATIONS.en, {'المكتبة':'Library','📚 المكتبة العلمية':'📚 Course Library','المكتبة العلمية':'Course Library','أضف مادة علمية':'Add Material','➕ أضف مادة علمية':'➕ Add Material','مادة علمية':'Material','لا مواد':'No materials','لم تُضف مواد لهذا المقرر بعد':'No materials added for this course yet','لا توجد مواد علمية بعد':'No materials yet','المواد العلمية لمقرراتك (نظري + عملي)':'Materials for your courses (Theory + Practical)','كل المواد العلمية لجميع المقررات':'All materials for all courses','النوع':'Type','اسم المادة (اختياري)':'Material name (optional)','الرابط *':'Link *'});
/* ===== توسعة ترجمة شاملة (الميزات الحديثة + الواجهة الأساسية) ===== */
Object.assign(TRANSLATIONS.en, {
  // التنقّل والصيانة
  'الصيانة':'Maintenance','🧰 صيانة النظام':'🧰 System Maintenance','صيانة النظام':'System Maintenance',
  'فحص صحة النظام والعمليات الدورية — بضغطة واحدة':'System health check & routine operations — one click',
  'صحة النظام':'System Health','🔍 صحة النظام':'🔍 System Health',
  'حالة النظام':'System Status','بيانات نشطة':'Active Data','سعة الملف':'File Capacity','رصيد الإيميل اليوم':'Email Quota Today',
  'ممتاز':'Excellent','جيد':'Good','ينصح بالأرشفة':'Archiving Recommended',
  'إعادة الفحص':'Re-check','🔄 إعادة الفحص':'🔄 Re-check','جاري فحص النظام...':'Checking system...','⏳ جاري الفحص...':'⏳ Checking...',
  'العمليات الدورية':'Routine Operations','🛠️ العمليات الدورية':'🛠️ Routine Operations',
  'نهاية كل نصف مجزأ':'End of each Split Half','🗓️ نهاية كل نصف مجزأ':'🗓️ End of each Split Half',
  'إنهاء النصف المجزأ':'End Split Half','🏁 إنهاء النصف المجزأ':'🏁 End Split Half','🏁 إنهاء نصف مجزأ':'🏁 End a Split Half',
  'اختر النصف المجزأ المنتهي':'Select the split half to end','لا توجد أنصاف مجزأة نشطة':'No active split halves',
  'حوّل مواد النصف المجزأ إلى «سابق» وأرشف الغياب والتحاضير والطلبات، ليبدأ نصف نظيف.':'Move the split half courses to "Former" and archive absences, lesson preps and requests to start clean.',
  'نهاية كل دبلوم':'End of each Diploma','🎓 نهاية كل دبلوم':'🎓 End of each Diploma',
  'خرّج الدفعة المنتهية: تعليمهم «خرّيج» ونقل بياناتهم للأرشيف وإصدار الكشوف.':'Graduate the finished batch: mark them Graduate, archive their data and issue transcripts.',
  'شهرياً — نسخة احتياطية':'Monthly — Backup','💾 شهرياً — نسخة احتياطية':'💾 Monthly — Backup',
  'نسخة كاملة تحميك من أي خطأ أو حذف. دقيقتان من Google Sheets.':'A full copy protects you from any mistake or deletion. Two minutes in Google Sheets.',
  'سنوياً — أرشفة لملف منفصل':'Yearly — Archive to Separate File','📦 سنوياً — أرشفة لملف منفصل':'📦 Yearly — Archive to Separate File',
  'انقل تبويبات الأرشيف لملف مستقل ليبقى النظام سريعاً للأبد.':'Move archive tabs to a separate file to keep the system fast forever.',
  'عرض الخطوات':'View Steps','📋 عرض الخطوات':'📋 View Steps',
  'جدول الصيانة':'Maintenance Schedule','📅 جدول الصيانة':'📅 Maintenance Schedule',
  'شهرياً':'Monthly','سنوياً':'Yearly','مرّة واحدة':'One-time','نهاية كل ترم':'End of each term',
  'نسخة احتياطية كاملة للملف':'Full file backup','زر «إنهاء النصف المجزأ»':'“End Split Half” button','زر «تخريج دفعة»':'“Graduate Batch” button',
  'نقل تبويبات الأرشيف لملف منفصل':'Move archive tabs to a separate file','إلزام تغيير كلمة المرور (مفعّل ✓)':'Force password change (enabled ✓)',
  // الإيميلات
  'الإيميلات':'Emails','📧 الإيميلات':'📧 Emails','تغطية الإيميلات':'Email Coverage','📊 تغطية الإيميلات':'📊 Email Coverage',
  'كم متدرب ناقصه إيميل (الإنذارات لا تصله بدون إيميل).':'How many trainees have no email (warnings will not reach them).',
  'افحص الآن':'Check Now','👁️ افحص الآن':'👁️ Check Now',
  'سجل الإيميلات المرسلة':'Sent Emails Log','🗒️ سجل الإيميلات المرسلة':'🗒️ Sent Emails Log','سجل الإيميلات':'Email Log','🗒️ سجل الإيميلات':'🗒️ Email Log',
  'آخر ما أرسله النظام (لمن ومتى ونجح/فشل).':'The latest emails the system sent (to whom, when, success/failure).',
  'عرض السجل':'View Log','📜 عرض السجل':'📜 View Log',
  'إشعارات الطلبات بالبريد':'Request Email Notifications','🔔 إشعارات الطلبات بالبريد':'🔔 Request Email Notifications',
  'الحالة:':'Status:','مفعّلة':'Enabled','معطّلة':'Disabled','تفعيل / إيقاف':'Enable / Disable','🔁 تفعيل / إيقاف':'🔁 Enable / Disable',
  'لديهم إيميل':'Have Email','ناقص إيميل':'Missing Email','النسبة':'Percentage',
  'كل المتدربين لديهم إيميل — ممتاز.':'All trainees have an email — excellent.','لا توجد إيميلات مسجّلة بعد.':'No emails logged yet.',
  'مرسل':'Sent','فشل':'Failed',
  // التخريج
  'اسم الدفعة':'Batch Name','تخريج دفعة':'Graduate Batch','🎓 تخريج دفعة':'🎓 Graduate Batch','🎓 تخريج المختارين':'🎓 Graduate Selected',
  'كل الشعب':'All Sections','كل التخصصات':'All Specializations','تحديد كل الظاهر':'Select all shown',
  'الخريجون':'Graduates','كشف تخرّج':'Transcript','🖨️ كشف تخرّج':'🖨️ Transcript',
  'لا يوجد خريجون بعد':'No graduates yet','لا يوجد متدربون مطابقون':'No matching trainees',
  'كشف تخرّج المتدرّب':'Trainee Graduation Transcript','عدد المقررات':'Courses','المجتازة':'Passed','المعدل العام':'Overall Average',
  'الدفعة':'Batch','المقرر':'Course','الترم':'Term','ختم المعهد':'Institute Seal',
  // كلمة المرور
  'تعيين رمز سري جديد':'Set New Password','تغيير الرمز السري':'Change Password','🔐 تغيير الرمز السري':'🔐 Change Password','🔐 تغيير الرمز':'🔐 Change Password',
  'الرمز الجديد':'New Password','تأكيد الرمز':'Confirm Password','حفظ الرمز':'Save Password','أعد كتابة الرمز':'Re-enter password',
  'لا تستخدم رقم جوالك · احفظه في مكان آمن':'Do not use your phone number · keep it safe','4 خانات على الأقل':'At least 4 characters',
  '✅ تم تغيير الرمز بنجاح':'✅ Password changed successfully',
  // المكتبة ورفع الملفات
  'ارفع ملف المادة':'Upload material file','📎 ارفع ملف المادة':'📎 Upload material file',
  'PDF أو مستند أو صورة — يُحفظ تلقائياً (الحد 5 ميجا)':'PDF, document or image — saved automatically (5 MB max)',
  '🔗 الصق رابطاً (للفيديو والملفات الكبيرة)':'🔗 Paste a link (video & large files)','رابط Google Drive / YouTube / أي رابط':'Google Drive / YouTube / any link',
  'نظري':'Theory','عملي':'Practical','📘 نظري':'📘 Theory','🔧 عملي':'🔧 Practical','جاري رفع الملف...':'Uploading file...','✅ تمت إضافة المادة':'✅ Material added',
  // الطلبات
  'الخدمات والطلبات':'Services & Requests','📝 الخدمات والطلبات':'📝 Services & Requests','📝 الخدمات':'📝 Services',
  'تقديم طلب جديد':'Submit New Request','➕ تقديم طلب جديد':'➕ Submit New Request','نوع الطلب':'Request Type',
  'عذر غياب':'Absence Excuse','ورقة تعريف':'Enrollment Letter','ورقة تعريف بالمتدرب':'Trainee Enrollment Letter',
  'طلب إداري':'Administrative Request','طلب عام':'General Request','طلب عام (أوجّهه لشخص)':'General Request (to a person)',
  'الشخص الموجَّه له الطلب':'Recipient','التفاصيل / السبب':'Details / Reason','إرسال الطلب':'Send Request','📨 إرسال الطلب':'📨 Send Request',
  'طلباتي':'My Requests','قيد المتابعة':'Under follow-up','مشرف التخصص':'Specialization Supervisor','المشرف العام':'General Supervisor',
  'المدرب':'Trainer','المسؤول المحدد':'Assigned Person','الحالة التشغيلية':'Operational Status',
  'تعديل التفاصيل':'Edit Details','حفظ التحديث':'Save Update','بدء المعالجة':'Start Progress','إكمال':'Complete','إغلاق':'Close',
  'جديد':'New','قيد المعالجة':'In Progress','مكتمل':'Completed','مغلق':'Closed','ملغي':'Cancelled','تقديم طلب للإدارة':'Submit request to admin','➕ تقديم طلب للإدارة':'➕ Submit request to admin',
  'طلباتي المرفوعة':'My Submitted Requests','تقديم طلب إداري / عام':'Submit Admin / General Request','➕ تقديم طلب إداري / عام':'➕ Submit Admin / General Request',
  'لم ترفع طلبات بعد':'No requests submitted yet','لا توجد طلبات مفتوحة':'No open requests',
  // المصطلحات
  'الفصل التدريبي':'Training Semester','📅 الفصل التدريبي':'📅 Training Semester','الفصل الأول':'First Semester','الفصل الثاني':'Second Semester','الفصل الصيفي':'Summer Semester','الفصل التدريبي الأول':'First Training Semester','الفصل التدريبي الثاني':'Second Training Semester','الفصل التدريبي الثالث':'Third Training Semester','الفصل التدريبي الصيفي':'Summer Training Semester',
  'النصف المجزأ':'Split Half','📖 النصف المجزأ':'📖 Split Half',
  // الحسابات
  'إدارة الحسابات':'Account Management','إضافة وتعديل وحذف حسابات المتدربين والمدربين والإداريين':'Add, edit and delete trainee, trainer and admin accounts',
  '🔢 تحديث الأرقام التدريبية':'🔢 Update Training IDs','الصلاحية':'Role','مشرف تخصص':'Specialization Supervisor','مدير الأكاديمية (مشرف عام)':'Academy Director (General Supervisor)',
  'مدير (مشرف عام)':'Director (General Supervisor)','جميع التخصصات':'All Specializations','التخصصات التي يشرف عليها (للمشرف — يمكن اختيار أكثر من تخصص)':'Supervised specializations (multiple allowed)',
  'التخصص الذي يشرف عليه (للمشرف)':'Supervised specialization',
  // شائع
  'إلغاء':'Cancel','تمام':'OK','حفظ التعديل':'Save Changes','إضافة':'Add','التخصص':'Specialization','الاسم':'Name','الاسم الكامل':'Full Name',
  'المسمى':'Title','المسمى الوظيفي':'Job Title','الرقم':'ID','الرقم الوظيفي':'Employee ID','الجوال':'Mobile','البريد':'Email','إجراءات':'Actions',
  'جاري التحديث...':'Updating...','جاري إرسال الطلب...':'Sending request...','✅ تم إرسال طلبك بنجاح':'✅ Your request was sent',
  'جاري التخريج والأرشفة...':'Graduating & archiving...','جاري إنهاء النصف المجزأ...':'Ending split half...','جاري تجهيز كشف التخرّج...':'Preparing transcript...',
  'قدّم طلبك وتابع حالته حتى الإكمال أو الإغلاق':'Submit your request and follow its status until completion or closure',
  'لا توجد طلبات سابقة':'No previous requests','لا توجد طلبات':'No requests','مدرب':'Trainer','مدير':'Director','مشرف':'Supervisor'
});
EN_PATTERNS.push(
  [/^🎓 الخريجون\s*\((\d+)\)$/,'🎓 Graduates ($1)'],[/^الخريجون\s*\((\d+)\)$/,'Graduates ($1)'],
  [/^(\d+)\s*مختار$/,'$1 selected'],[/^(\d+)\s*صف$/,'$1 rows'],[/^(\d+)\s*رسالة$/,'$1 emails'],
  [/^الفصل التدريبي الأول\s+(.+)$/,'First Training Semester $1'],
  [/^الفصل التدريبي الثاني\s+(.+)$/,'Second Training Semester $1'],
  [/^الفصل التدريبي الصيفي\s+(.+)$/,'Summer Training Semester $1'],
  [/^الفصل التدريبي الأول\s+(.+)\s*·\s*النصف المجزأ (الأول|الثاني|الثالث)$/,'First Training Semester $1 · Split Half $2'],
  [/^الفصل الأول\s+(.+)$/,'First Semester $1'],[/^الفصل الثاني\s+(.+)$/,'Second Semester $1'],[/^الفصل الصيفي\s+(.+)$/,'Summer Semester $1'],
  [/^بانتظار\s+(.+)$/,'Awaiting $1'],[/^حالة طلبك:\s*(.+)$/,'Your request status: $1'],
  [/^طلباتي\s*\((\d+)\)$/,'My Requests ($1)'],[/^طلباتي المرفوعة\s*\((\d+)\)$/,'My Submitted Requests ($1)'],
  [/^قيد المتابعة\s*\((\d+)\)$/,'Under follow-up ($1)'],
  [/^النصف المجزأ:\s*(.+)$/,'Split Half: $1'],[/^الفصل التدريبي:\s*(.+)$/,'Training Semester: $1'],
  [/^مشرف تخصص\s*·\s*(.+)$/,'Specialization Supervisor · $1'],[/^مشرف\s+(.+)$/,'Supervisor of $1'],
  [/^(\d+)٪ من 10M$/,'$1% of 10M'],[/^(\d+)\s*مادة إلى سابق$/,'$1 courses set to Former']
);

let currentLang = 'ar';

function txText(txt){
  const t=TRANSLATIONS[currentLang]||{};
  if(t[txt]!==undefined)return t[txt];
  if(currentLang==='en'){
    for(const [re,rep] of EN_PATTERNS){const m=txt.match(re);if(m)return txt.replace(re,rep);}
  }
  return null;
}
// سجلّ الأصول العربية للاسترجاع الكامل عند العودة للعربية
let _txNodes=[];   // {node, orig}
let _txAttrs=[];   // {el, attr, orig}
/* ===== ترجمة آلية تلقائية: أي نص عربي لا يغطّيه القاموس يُترجم عبر خدمة ترجمة ويُخزّن ===== */
const MT_CACHE={};
try{Object.assign(MT_CACHE,JSON.parse(LS.getItem('bla_mt_cache')||'{}'));}catch(e){}
let _mtSaveT=null;
function mtSave(){ if(_mtSaveT)return; _mtSaveT=setTimeout(()=>{_mtSaveT=null;try{LS.setItem('bla_mt_cache',JSON.stringify(MT_CACHE));}catch(e){}},1200); }
function isArabicText(s){ return /[؀-ۿ]/.test(s); }
/* 🔒 خدمة الترجمة خارجية: لا يُرسل إليها اسم متدرب أو موظف ولا نصّ طلبٍ كتبه
   صاحبه — تبقى كما هي بالعربية. كان الوضع الإنجليزي يرسل أسماء الكشف كاملة. */
let _mtPriv=null,_mtPrivAt=0;
function mtPrivate(text){
  if(!_mtPriv||Date.now()-_mtPrivAt>5000){
    _mtPrivAt=Date.now(); _mtPriv={names:new Set(),texts:new Set()};
    const nm=v=>{ const w=String(v||'').trim().split(/\s+/); if(w.length>1)_mtPriv.names.add(w.slice(0,2).join(' ')); };
    [students,graduates,trainersDB,adminsDB].forEach(l=>(l||[]).forEach(x=>{nm(x.name);nm(x.trainer);}));
    [allCourses,courses].forEach(l=>(l||[]).forEach(x=>{nm(x.sname);nm(x.trainer);}));
    (requests||[]).forEach(x=>{nm(x.sname);nm(x.targetName);nm(x.assignedTo);[x.details,x.notes].forEach(t=>{t=String(t||'').trim(); if(t.length>3)_mtPriv.texts.add(t);});});
    (lessonPreps||[]).forEach(x=>nm(x.tname)); if(user)nm(user.name);
  }
  const t=String(text).replace(/\s+/g,' ').trim();
  if(user&&t===String(user.name||'').trim().split(/\s+/)[0])return true;
  for(const n of _mtPriv.names)if(t.indexOf(n)>-1)return true;
  for(const x of _mtPriv.texts)if(t.indexOf(x)>-1||(t.length>12&&x.indexOf(t.replace(/…$/,''))>-1))return true;
  return false;
}
async function mtFetch(text){
  if(MT_CACHE[text]!==undefined)return MT_CACHE[text];
  if(mtPrivate(text))return null;
  // 1) Google (gtx) — جودة أعلى
  try{
    const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q='+encodeURIComponent(text));
    if(r.ok){const j=await r.json();const out=((j&&j[0])||[]).map(s=>(s&&s[0])||'').join('').trim();if(out){MT_CACHE[text]=out;mtSave();return out;}}
  }catch(e){}
  // 2) MyMemory — احتياطي يدعم CORS
  try{
    const r2=await fetch('https://api.mymemory.translated.net/get?langpair=ar|en&q='+encodeURIComponent(text));
    if(r2.ok){const j2=await r2.json();const out=j2&&j2.responseData&&String(j2.responseData.translatedText||'').trim();if(out&&!/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)){MT_CACHE[text]=out;mtSave();return out;}}
  }catch(e){}
  return null;
}
const _mtQueue=new Map();   // نص -> [عُقد]
const _mtAttrQueue=[];      // {el,attr,txt}
let _mtTimer=null,_mtRunning=false;
function mtQueueNode(node,txt){
  if(node._txOrig===undefined){node._txOrig=node.textContent;_txNodes.push(node);}
  if(!_mtQueue.has(txt))_mtQueue.set(txt,[]);
  _mtQueue.get(txt).push(node); mtSchedule();
}
function mtQueueAttr(el,attr,txt){
  if(!el['_txOrig_'+attr]){el['_txOrig_'+attr]=el.getAttribute(attr);_txAttrs.push({el,attr});}
  _mtAttrQueue.push({el,attr,txt}); mtSchedule();
}
function mtSchedule(){ if(_mtTimer||_mtRunning)return; _mtTimer=setTimeout(mtProcess,250); }
async function mtProcess(){
  _mtTimer=null; if(_mtRunning)return; _mtRunning=true;
  try{
    const items=[..._mtQueue.entries()]; _mtQueue.clear();
    const attrs=_mtAttrQueue.splice(0);
    for(const [txt,nodes] of items){
      if(currentLang!=='en')break;
      const en=await mtFetch(txt);
      if(en)nodes.forEach(nd=>{try{if(nd._txOrig!==undefined)nd.textContent=nd._txOrig.replace(txt,en);}catch(e){}});
    }
    for(const it of attrs){
      if(currentLang!=='en')break;
      const en=await mtFetch(it.txt);
      if(en){try{it.el.setAttribute(it.attr,en);}catch(e){}}
    }
  }finally{
    _mtRunning=false;
    if(_mtQueue.size||_mtAttrQueue.length)mtSchedule();
  }
}
function handleTextNode(node){
  const par=node.parentElement;
  if(par){
    /* ما في الحقول بيانات لا واجهة: ترجمة نصّ الحقل أو قيمة الخيار كانت تُحفظ
       في الشيت بالإنجليزية بدل العربية. */
    if(par.closest('textarea,script,style,[contenteditable="true"],[data-notx]'))return;
    if(par.tagName==='OPTION'&&!par.hasAttribute('value'))par.setAttribute('value',node.textContent.trim());
  }
  const raw=node.textContent;const txt=raw.trim();
  if(!txt)return;
  if(node.parentElement&&node.parentElement.closest('[data-notx]'))return;   // 🔒 كلام المستخدمين لا يُرسل لخدمة الترجمة
  const tr=txText(txt);
  if(tr!==null){ if(node._txOrig===undefined){node._txOrig=raw;_txNodes.push(node);} node.textContent=raw.replace(txt,tr); return; }
  if(currentLang==='en'&&isArabicText(txt)){
    const c=MT_CACHE[txt];
    if(c!==undefined){ if(node._txOrig===undefined){node._txOrig=raw;_txNodes.push(node);} node.textContent=raw.replace(txt,c); } // مخزّن → فوري (لا يرجع عربي)
    else mtQueueNode(node,txt); // جديد → يُترجم مرة ويُخزّن
  }
}
function translateNode(root){
  if(currentLang!=='en')return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  let n;const nodes=[];
  while(n=walker.nextNode())nodes.push(n);
  nodes.forEach(handleTextNode);
  (root.querySelectorAll?[...root.querySelectorAll('[placeholder],[title]')]:[]).forEach(el=>{
    ['placeholder','title'].forEach(a=>{
      const v=el.getAttribute&&el.getAttribute(a);
      if(v){const t=v.trim();const tr=txText(t);
        if(tr!==null){
          if(!el['_txOrig_'+a]){el['_txOrig_'+a]=v;_txAttrs.push({el,attr:a});}
          el.setAttribute(a,tr);
        } else if(currentLang==='en'&&isArabicText(t)){
          const c=MT_CACHE[t];
          if(c!==undefined){ if(!el['_txOrig_'+a]){el['_txOrig_'+a]=v;_txAttrs.push({el,attr:a});} el.setAttribute(a,c); }
          else mtQueueAttr(el,a,t);
        }
      }
    });
  });
}
function restoreArabic(){
  _txNodes.forEach(node=>{try{if(node._txOrig!==undefined){node.textContent=node._txOrig;delete node._txOrig;}}catch(e){}});
  _txAttrs.forEach(({el,attr})=>{try{const o=el['_txOrig_'+attr];if(o){el.setAttribute(attr,o);delete el['_txOrig_'+attr];}}catch(e){}});
  _txNodes=[];_txAttrs=[];
}
let _txObserver=null;
function startTxObserver(){
  if(_txObserver)return;
  _txObserver=new MutationObserver(muts=>{
    if(currentLang!=='en')return;
    muts.forEach(m=>{
      m.addedNodes.forEach(nd=>{
        if(nd.nodeType===1)translateNode(nd);
        else if(nd.nodeType===3)handleTextNode(nd);
      });
    });
  });
  _txObserver.observe(document.body,{childList:true,subtree:true});
}
function translateTo(lang){
  currentLang = lang;
  document.documentElement.dir = lang==='en' ? 'ltr' : 'rtl';
  document.documentElement.lang = lang;
  document.body.classList.toggle('lang-en', lang==='en');
  LS.setItem('bla_lang', lang);
  const menu=document.getElementById('txMenu');if(menu)menu.style.display='none';
  const btn=document.getElementById('txBtn');
  if(btn){btn.innerHTML = lang==='en' ? '🇸🇦' : '🌐';btn.style.background='rgba(13,29,48,0.95)';btn.style.borderColor='rgba(100,160,220,0.25)';}
  if(lang==='en'){
    startTxObserver();
    translateNode(document.body);
  }else{
    // ⭐ العودة للعربية: استرجاع كل النصوص الأصلية المحفوظة
    restoreArabic();
    try{if(typeof user !== 'undefined' && user && typeof showApp === 'function') showApp();}catch(e){}
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  const savedLang = LS.getItem('bla_lang');
  if(savedLang==='en') setTimeout(()=>translateTo('en'), 500);
});

function toggleTx(){
  const m=document.getElementById('txMenu');
  const b=document.getElementById('txBtn');
  if(m.style.display==='none'||!m.style.display){
    m.style.display='block';
    /* 🐞 القائمة كانت داخل .topbar: ارتفاعه ٧٠px وفيه overflow:hidden
       و backdrop-filter — والأخير يجعله «كتلة احتواء» حتى للعناصر
       الثابتة، فتُقصّ القائمة بالكامل: تُفتح فعلاً ولا يُرى منها شيء.
       ننقلها إلى body ونحسب موضعها من الزر، فلا يقصّها أي أب. */
    try{
      if(m.parentElement!==document.body)document.body.appendChild(m);
      m.style.position='fixed'; m.style.margin='0'; m.style.zIndex='10050';
      m.style.insetInlineStart=''; m.style.right='';
      const r=b.getBoundingClientRect(), W=m.offsetWidth||170;
      m.style.top=Math.round(Math.min(r.bottom+8, window.innerHeight-m.offsetHeight-10))+'px';
      m.style.left=Math.round(Math.max(10,Math.min(r.left+r.width/2-W/2, window.innerWidth-W-10)))+'px';
    }catch(_){}
    b.style.background='color-mix(in srgb,var(--brand-1) 30%,transparent)';
    b.innerHTML='✕';
  }else{
    m.style.display='none';
    b.style.background='rgba(13,29,48,0.95)';
    b.innerHTML= currentLang==='en'?'🇸🇦':'🌐';
  }
}
document.addEventListener('click',function(e){
  const w=document.getElementById('txWidget'), m=document.getElementById('txMenu');
  // القائمة صارت في body، فلا بد من استثنائها صراحةً وإلا أُغلقت فور فتحها
  if(w&&!w.contains(e.target)&&m&&!m.contains(e.target)){
    m.style.display='none';
    const b=document.getElementById('txBtn');
    if(b) b.innerHTML=currentLang==='en'?'🇸🇦':'🌐';
  }
});
window.addEventListener('resize',function(){
  const m=document.getElementById('txMenu');
  if(m&&m.style.display==='block'){ m.style.display='none';
    const b=document.getElementById('txBtn'); if(b)b.innerHTML=currentLang==='en'?'🇸🇦':'🌐'; }
});
