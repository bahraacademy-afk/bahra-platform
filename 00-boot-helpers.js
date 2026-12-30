// XSS protection
function esc(v){if(v==null)return '';var s=String(v),o='',c;for(var i=0;i<s.length;i++){c=s[i];if(c==='&')o+='&amp;';else if(c==='<')o+='&lt;';else if(c==='>')o+='&gt;';else if(c==='"')o+='&quot;';else if(c==="'")o+='&#x27;';else if(c==='`')o+='&#x60;';else if(c==='/')o+='&#x2F;';else o+=c;}return o;}
function escUrl(v){var s=String(v==null?'':v).trim();return(/^(javascript|data|vbscript):/i.test(s))?'#':esc(s);}
/* 🖼️ مصدر صورة آمن — يسمح بـdata: للصور النقطية وحدها.
   ⚠️ escUrl يرفض data: كلّها (قاعدة صحيحة لروابط المستخدم)، لكن شعار
   المعهد نفسه data:image/png مضمَّنٌ في الصفحة. تمريره على escUrl
   يحوّله إلى '#' فتخرج أوراق الكنترول بشعارٍ مكسور.
   وsvg+xml مستثنى: يحمل سكربتاً. */
function imgSrc(v){
  var s=String(v==null?'':v).trim();
  if(/^data:image\/(png|jpe?g|gif|webp|bmp|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=\s]*$/i.test(s))return esc(s);
  if(/^https?:\/\//i.test(s))return esc(s);
  return '';
}
window.imgSrc=imgSrc;
function escAttr(v){var s=esc(v),o='',c;for(var i=0;i<s.length;i++){c=s[i];o+=(c==='\n'||c==='\r')?' ':c;}return o;}
// ⭐ وسيط نصي آمن داخل onclick: يهرّب للـJS أولاً ثم للـHTML — يمنع كسر الزر
//    عندما يحتوي اسم مادة/شخص على علامة اقتباس أو شرطة مائلة عكسية.
function jsq(v){return esc(String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'\\"').replace(/[\r\n]/g,' '));}
// معرّف DOM آمن مشتق من نص عربي/لاتيني
// معرّف CSS فريد لكل رمز مقرر (كان كل رمز عربي ينهار إلى نفس القيمة)
function cidOf(v){var s=normCode(v),h=0;for(var i=0;i<s.length;i++){h=((h<<5)-h+s.charCodeAt(i))|0;}return s.replace(/[^a-z0-9]/g,'')+'_'+Math.abs(h).toString(36);}
// كائن JSON آمن داخل خاصية onclick بعلامة اقتباس مفردة
function jsonAttr(o){return esc(JSON.stringify(o));}
/* نسخ نصّ للحافظة — بديلٌ حين يمنعها المتصفح (صفحة بلا https أو إذن مرفوض)،
   ورسالة في الحالتين بدل خطأ صامت. */
function copyText_(t,okMsg){
  t=String(t==null?'':t);
  function say(ok){ if(typeof showToast==='function')showToast(ok?(okMsg||'تم النسخ'):'تعذّر النسخ — انسخه يدوياً',ok?'s':'e'); return ok; }
  function old(){
    try{
      var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:-999px;opacity:0';
      document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();return ok;
    }catch(e){return false;}
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)
    return navigator.clipboard.writeText(t).then(function(){return say(true);},function(){return say(old());});
  return Promise.resolve(say(old()));
}
/* اسم الشخص كاملاً كما في السجل، بلا مسافات مكررة. لا يُختصر الاسم في الشاشات:
   الأسماء الثلاثية تتشابه، والعمود الضيق يلفّ الاسم على سطرين. */
function fullName(n){return String(n==null?'':n).trim().replace(/\s+/g,' ');}
function domId(v){return String(v==null?'':v).replace(/[^0-9A-Za-z\u0600-\u06FF]/g,'_');}

// بناء manifest و apple-touch-icon من اللوقو الموجود (favicon) لإظهار شعار الأكاديمية عند التثبيت
(function(){
  try{
    var fav=document.querySelector('link[rel="icon"]');
    if(!fav)return;
    var icon=fav.href;
    // apple-touch-icon (لأجهزة آبل)
    var a=document.createElement('link');a.rel='apple-touch-icon';a.href=icon;document.head.appendChild(a);
    // web app manifest (لويندوز/أندرويد)
    var m={name:'معهد المعرفة والإبداع العالي للتدريب',short_name:'معهد المعرفة والإبداع',start_url:'.',display:'standalone',background_color:'#0a0e1a',theme_color:'#0a0e1a',
      icons:[{src:icon,sizes:'192x192',type:'image/png',purpose:'any'},{src:icon,sizes:'512x512',type:'image/png',purpose:'any'},{src:icon,sizes:'512x512',type:'image/png',purpose:'maskable'}]};
    var blob=new Blob([JSON.stringify(m)],{type:'application/manifest+json'});
    var l=document.createElement('link');l.rel='manifest';l.href=URL.createObjectURL(blob);document.head.appendChild(l);
  }catch(e){}
})();
