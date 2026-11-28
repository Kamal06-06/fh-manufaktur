/* Fragrance Hub Germany – Auftragsseite Registrierungsservice */
(function(){
var API='https://script.google.com/macros/s/AKfycbwSdWfgSolxHBjRxR6gi6pRPXFPU7tEz0l9jmN1dvaKRKZvRPOczMFIheIPaCPcky6Ryw/exec';
var R=document.getElementById('fh-auftrag');if(!R)return;
var lang=((window.Shopify&&Shopify.locale)||document.documentElement.lang||'de').slice(0,2);if(['de','en','ar'].indexOf(lang)<0)lang='de';
var T={
de:{ov:'Registrierungsservice',h:'Ihr Auftrag',load:'Wird geladen …',bad:'Dieser Link ist ungültig. Bitte nutzen Sie den Link aus Ihrer Bestellbestätigung oder schreiben Sie uns.',unpaid:'Ihre Zahlung ist noch nicht bei uns eingegangen. Sobald sie gebucht ist, erscheinen hier Ihre Produkte.',err:'Verbindung fehlgeschlagen. Bitte laden Sie die Seite neu.',
 intro:'Hier laden Sie alles hoch, was wir für Ihre Registrierung brauchen, und sehen jederzeit den Stand Ihres Auftrags.',
 st:['Unterlagen','Sicherheitsbewertung','Bewertet','Registriert'],
 c1:'Unterlagen hochladen',c1h:'Bitte laden Sie für jedes Produkt die markierten Dateien hoch (PDF, JPG oder PNG, max. 10 MB).',
 k:{logo:['Logo / Markenschriftzug','Falls vorhanden – für das Etikett.'],foto:['Foto der Flasche','Flakon mit Verschluss bzw. Sprühkopf, gut erkennbar.'],ifra:['IFRA-Zertifikat','Vom Lieferanten Ihres Duftöls.'],sds:['Sicherheitsdatenblatt (SDB)','Vom Lieferanten Ihres Duftöls.'],allergen:['Allergenerklärung','Vom Lieferanten Ihres Duftöls.'],sonstiges:['Weitere Unterlagen','Optional.']},
 up:'Hochladen',more:'Weitere Datei',busy:'Wird hochgeladen …',done:'vollständig',open:'offen',big:'Die Datei ist größer als 10 MB.',typ:'Bitte PDF, JPG oder PNG verwenden.',upok:'Hochgeladen – vielen Dank.',
 ps:{entwurf:'Unterlagen werden vorbereitet',bewerter:'Bei der Sicherheitsbewertung',bewertet:'Bewertet',registriert:'Registriert'},cpnp:'CPNP-Nr.',
 c2:'EU-Login-Konto',c2h:'Für die CPNP-Meldung brauchen Sie ein kostenloses EU-Login-Konto der Europäischen Kommission. So legen Sie es an:',
 eul:['Öffnen Sie <a href="https://webgate.ec.europa.eu/cas/" target="_blank" rel="noopener">webgate.ec.europa.eu/cas</a> und wählen Sie „Konto erstellen“.','Geben Sie Vorname, Nachname und die E-Mail-Adresse Ihres Unternehmens ein und bestätigen Sie.','Öffnen Sie die E-Mail der EU-Kommission und legen Sie Ihr Passwort fest.','Tragen Sie unten die E-Mail-Adresse Ihres EU-Login-Kontos ein. Wir melden uns mit den nächsten Schritten für das CPNP.'],
 eulL:'E-Mail-Adresse Ihres EU-Login-Kontos',save:'Speichern',saved:'Gespeichert.',
 help:'Fragen? Schreiben Sie uns an <a href="mailto:info@fragranceshub.de">info@fragranceshub.de</a> und nennen Sie Ihre Bestellnummer.'},
en:{ov:'Registration service',h:'Your order',load:'Loading …',bad:'This link is not valid. Please use the link from your order confirmation or contact us.',unpaid:'We have not received your payment yet. As soon as it is booked, your products will appear here.',err:'Connection failed. Please reload the page.',
 intro:'Upload everything we need for your registration here and see the status of your order at any time.',
 st:['Documents','Safety assessment','Assessed','Registered'],
 c1:'Upload documents',c1h:'Please upload the marked files for each product (PDF, JPG or PNG, max. 10 MB).',
 k:{logo:['Logo / brand lettering','If available – for the label.'],foto:['Photo of the bottle','Bottle with cap or spray head, clearly visible.'],ifra:['IFRA certificate','From the supplier of your fragrance oil.'],sds:['Safety data sheet (SDS)','From the supplier of your fragrance oil.'],allergen:['Allergen declaration','From the supplier of your fragrance oil.'],sonstiges:['Other documents','Optional.']},
 up:'Upload',more:'Add file',busy:'Uploading …',done:'complete',open:'open',big:'The file is larger than 10 MB.',typ:'Please use PDF, JPG or PNG.',upok:'Uploaded – thank you.',
 ps:{entwurf:'Documents being prepared',bewerter:'In safety assessment',bewertet:'Assessed',registriert:'Registered'},cpnp:'CPNP no.',
 c2:'EU Login account',c2h:'For the CPNP notification you need a free EU Login account of the European Commission. This is how to create it:',
 eul:['Open <a href="https://webgate.ec.europa.eu/cas/" target="_blank" rel="noopener">webgate.ec.europa.eu/cas</a> and choose “Create an account”.','Enter first name, last name and your company e-mail address and confirm.','Open the e-mail from the European Commission and set your password.','Enter the e-mail address of your EU Login account below. We will get back to you with the next steps for the CPNP.'],
 eulL:'E-mail address of your EU Login account',save:'Save',saved:'Saved.',
 help:'Questions? Write to <a href="mailto:info@fragranceshub.de">info@fragranceshub.de</a> and mention your order number.'},
ar:{ov:'خدمة التسجيل',h:'طلبك',load:'جارٍ التحميل …',bad:'هذا الرابط غير صالح. استخدم الرابط الموجود في تأكيد الطلب أو تواصل معنا.',unpaid:'لم تصلنا دفعتك بعد. بمجرد تسجيلها تظهر منتجاتك هنا.',err:'فشل الاتصال. يرجى إعادة تحميل الصفحة.',
 intro:'ارفع هنا كل ما نحتاجه لتسجيل منتجاتك، وتابع حالة طلبك في أي وقت.',
 st:['المستندات','تقييم السلامة','تم التقييم','تم التسجيل'],
 c1:'رفع المستندات',c1h:'ارفع لكل منتج الملفات المطلوبة (PDF أو JPG أو PNG، حتى 10 ميغابايت).',
 k:{logo:['الشعار / اسم العلامة','إن وُجد، لاستخدامه في الملصق.'],foto:['صورة الزجاجة','الزجاجة مع الغطاء أو رأس البخاخ بشكل واضح.'],ifra:['شهادة IFRA','من مورّد الزيت العطري.'],sds:['صحيفة بيانات السلامة (SDS)','من مورّد الزيت العطري.'],allergen:['إقرار مسببات الحساسية','من مورّد الزيت العطري.'],sonstiges:['مستندات أخرى','اختياري.']},
 up:'رفع',more:'ملف إضافي',busy:'جارٍ الرفع …',done:'مكتمل',open:'ناقص',big:'الملف أكبر من 10 ميغابايت.',typ:'يرجى استخدام PDF أو JPG أو PNG.',upok:'تم الرفع، شكراً لك.',
 ps:{entwurf:'نحضّر المستندات',bewerter:'قيد تقييم السلامة',bewertet:'تم التقييم',registriert:'تم التسجيل'},cpnp:'رقم CPNP',
 c2:'حساب EU Login',c2h:'للتسجيل في CPNP تحتاج حساباً مجانياً في EU Login التابع للمفوضية الأوروبية. هكذا تنشئه:',
 eul:['افتح <a href="https://webgate.ec.europa.eu/cas/" target="_blank" rel="noopener">webgate.ec.europa.eu/cas</a> واختر «Create an account».','أدخل الاسم الأول واسم العائلة وبريد شركتك الإلكتروني ثم أكّد.','افتح رسالة المفوضية الأوروبية وعيّن كلمة المرور.','اكتب في الأسفل البريد الإلكتروني لحساب EU Login. سنتواصل معك بالخطوات التالية الخاصة بـ CPNP.'],
 eulL:'البريد الإلكتروني لحساب EU Login',save:'حفظ',saved:'تم الحفظ.',
 help:'لديك سؤال؟ راسلنا على <a href="mailto:info@fragranceshub.de">info@fragranceshub.de</a> واذكر رقم طلبك.'}}[lang];
if(lang==='ar')R.setAttribute('dir','rtl');
var q=new URLSearchParams(location.search),O=q.get('o')||'',K=q.get('t')||'',D=null,msg={};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
async function call(action,args){args=args||{};args.o=O;args.t=K;var r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:action,args:args}),redirect:'follow'});var j=await r.json();if(j.err)throw new Error(j.err);return j.val}
function shell(inner){R.innerHTML='<div class="fha">'+inner+'</div>'}
function stage(){var P=D.products,s=function(k){return P.every(function(p){return ['bewerter','bewertet','registriert'].indexOf(p.status)>=['entwurf','bewerter','bewertet','registriert'].indexOf(k)})};
 var lvl=s('registriert')?3:s('bewertet')?2:s('bewerter')?1:0;return T.st.map(function(t,i){return '<div class="'+(i<lvl?'done':i===lvl?'on':'')+'">'+esc(t)+'</div>'}).join('')}
function complete(p){return p.need.filter(function(k){return k!=='logo'}).every(function(k){return p.files[k]&&p.files[k].length})}
function render(){if(!D)return;
 var h='<div class="fha-head"><span class="fha-ov">'+esc(T.ov)+' · '+esc(D.order)+'</span><h2>'+esc(T.h)+(D.firma?' – '+esc(D.firma):'')+'</h2><p>'+esc(T.intro)+'</p><div class="fha-steps">'+stage()+'</div></div>';
 h+='<div class="fha-card"><h3>'+esc(T.c1)+'</h3><p class="fha-hint">'+esc(T.c1h)+'</p>';
 D.products.forEach(function(p){var ok=complete(p);
  h+='<div class="fha-prod"><h4><span>'+esc(p.code)+' · '+esc(p.name)+' <small>'+esc(p.typ)+(p.mengen?' · '+esc(p.mengen):'')+'</small></span><span class="fha-pill '+(p.status!=='entwurf'?'ok':ok?'ok':'warn')+'">'+esc(p.status!=='entwurf'?T.ps[p.status]+(p.cpnp?' · '+T.cpnp+' '+p.cpnp:''):(ok?T.done:T.open))+'</span></h4>';
  p.need.concat(['sonstiges']).forEach(function(k){var f=p.files[k]||[],key=p.id+'|'+k;
   h+='<div class="fha-slot"><div><b>'+esc(T.k[k][0])+'</b><small>'+esc(T.k[k][1])+'</small>'+(f.length?'<span class="fha-files">✓ '+f.map(function(x){return esc(x.name)}).join(', ')+'</span>':'')+(msg[key]?'<div class="fha-msg '+msg[key][0]+'">'+esc(msg[key][1])+'</div>':'')+'</div>'
    +'<label class="fha-btn'+(f.length?' sec':'')+'">'+esc(msg[key]&&msg[key][0]==='busy'?T.busy:(f.length?T.more:T.up))+'<input type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,application/pdf,image/*" data-p="'+esc(p.id)+'" data-k="'+k+'"></label></div>'});
  h+='</div>'});
 h+='</div>';
 h+='<div class="fha-card"><h3>'+esc(T.c2)+'</h3><p class="fha-hint">'+esc(T.c2h)+'</p><ol>'+T.eul.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol><label class="fha-hint" for="fha-eul">'+esc(T.eulL)+'</label><div class="fha-row"><input type="email" id="fha-eul" value="'+esc(D.euLogin)+'"><button class="fha-btn" type="button" id="fha-eul-s">'+esc(T.save)+'</button></div>'+(msg.eul?'<div class="fha-msg '+msg.eul[0]+'">'+esc(msg.eul[1])+'</div>':'')+'</div>';
 h+='<p class="fha-hint" style="text-align:center">'+T.help+'</p>';
 shell(h);
 R.querySelectorAll('input[type=file]').forEach(function(i){i.onchange=function(){var f=i.files[0];if(f)up(i.dataset.p,i.dataset.k,f)}});
 var b=R.querySelector('#fha-eul-s');if(b)b.onclick=async function(){var v=R.querySelector('#fha-eul').value.trim();b.disabled=true;try{D=await call('portal_eul',{value:v});msg.eul=['ok',T.saved]}catch(e){msg.eul=['bad',T.err]}render()}}
function b64(file){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1])};r.onerror=rej;r.readAsDataURL(file)})}
async function up(pid,kind,file){var key=pid+'|'+kind;
 if(file.size>10*1024*1024){msg[key]=['bad',T.big];return render()}
 var type=file.type||(/\.pdf$/i.test(file.name)?'application/pdf':/\.png$/i.test(file.name)?'image/png':'image/jpeg');
 if(!/^(application\/pdf|image\/(jpeg|png|webp|heic|heif))$/.test(type)){msg[key]=['bad',T.typ];return render()}
 msg[key]=['busy',''];render();
 try{D=await call('portal_upload',{pid:pid,kind:kind,name:file.name,type:type,data:await b64(file)});msg[key]=['ok',T.upok]}catch(e){msg[key]=['bad',T.err]}render()}
(async function(){shell('<div class="fha-empty">'+esc(T.load)+'</div>');
 if(!O||!K){shell('<div class="fha-empty">'+esc(T.bad)+'</div>');return}
 try{var v=await call('portal_get',{});if(!v.ok){shell('<div class="fha-empty">'+esc(v.order?T.unpaid:T.bad)+'</div>');return}D=v;render()}
 catch(e){shell('<div class="fha-empty">'+esc(/LINK/.test(e.message)?T.bad:T.err)+'</div>')}})();
})();
