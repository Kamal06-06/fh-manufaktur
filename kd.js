/* FH Manufaktur – Kundenliste und Vollmacht (für die Registrierung kosmetischer Mittel) */
(function(){
'use strict';
const L=()=>window.FHKV.lib;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Vollmacht: Texte (DE/EN) ---------- */
const UMFANG=['cpnp','pif','etikett','behoerde'];
const T={
 de:{title:'Vollmacht',sub:'zur Registrierung kosmetischer Mittel in der Europäischen Union',lbl:'Vollmachtgeber',doc:'Vollmacht',vom:'vom',
  geber:'Vollmachtgeber (verantwortliche Person)',nehmer:'Bevollmächtigter',vertr:'vertreten durch',ust:'USt-IdNr.',
  intro:(f)=>`${f} ist verantwortliche Person im Sinne von Art. 4 der Verordnung (EG) Nr. 1223/2009 über kosmetische Mittel für die unten genannten Produkte und bevollmächtigt Fragrance Hub Germany, im Namen und Auftrag des Vollmachtgebers:`,
  u:{cpnp:'die Produkte im EU-Notifizierungsportal für kosmetische Mittel (CPNP) nach Art. 13 der Verordnung (EG) Nr. 1223/2009 zu melden sowie diese Meldungen später zu aktualisieren und zu ändern;',
     pif:'die Produktinformationsdatei (PIF) nach Art. 11 zusammenzustellen und eine qualifizierte Person mit der Sicherheitsbewertung nach Art. 10 und Anhang I zu beauftragen und sich mit ihr abzustimmen;',
     etikett:'die Kennzeichnungstexte nach Art. 19 zu erstellen – zur Freigabe durch den Vollmachtgeber;',
     behoerde:'Auskünfte der zuständigen Behörden zu diesen Produkten entgegenzunehmen und zu beantworten.'},
  prodH:'Produkte',prodAll:'Alle kosmetischen Mittel, die der Vollmachtgeber Fragrance Hub Germany zur Registrierung übergibt.',
  verH:'Verantwortung und Daten',
  ver:'Der Vollmachtgeber bleibt verantwortliche Person mit allen Pflichten nach der Verordnung (EG) Nr. 1223/2009; Fragrance Hub Germany wird durch diese Vollmacht nicht zur verantwortlichen Person. Der Vollmachtgeber sichert zu, dass seine Angaben zu Firma, Anschrift, Produkten und Kennzeichnung vollständig und richtig sind, und teilt Änderungen unverzüglich mit. Er ist einverstanden, dass seine Firmen- und Kontaktdaten zu diesem Zweck im CPNP angegeben und an die mit der Sicherheitsbewertung beauftragte Person weitergegeben werden.',
  dauerH:'Dauer',dauer:'Die Vollmacht gilt ab Unterzeichnung bis zum Widerruf. Sie kann jederzeit in Textform (z. B. per E-Mail) widerrufen werden; bis dahin vorgenommene Meldungen bleiben wirksam.',
  ort:'Ort, Datum',sign:'Unterschrift und Firmenstempel des Vollmachtgebers',name:'Name in Druckbuchstaben',
  back:'Bitte unterschreiben und als Scan oder Foto zurücksenden',land:'Deutschland',seite:(i,n)=>`Seite ${i} von ${n}`},
 en:{title:'Power of Attorney',sub:'for the registration of cosmetic products in the European Union',lbl:'Principal',doc:'Power of Attorney',vom:'dated',
  geber:'Principal (responsible person)',nehmer:'Authorised representative',vertr:'represented by',ust:'VAT ID',
  intro:(f)=>`${f} is the responsible person within the meaning of Art. 4 of Regulation (EC) No 1223/2009 on cosmetic products for the products listed below and authorises Fragrance Hub Germany, in the name and on behalf of the principal:`,
  u:{cpnp:'to notify the products in the EU Cosmetic Products Notification Portal (CPNP) in accordance with Art. 13 of Regulation (EC) No 1223/2009 and to update and amend these notifications later;',
     pif:'to compile the product information file (PIF) in accordance with Art. 11 and to commission a qualified person with the safety assessment under Art. 10 and Annex I and to coordinate with this person;',
     etikett:'to prepare the labelling texts in accordance with Art. 19 – for approval by the principal;',
     behoerde:'to receive and answer requests from the competent authorities concerning these products.'},
  prodH:'Products',prodAll:'All cosmetic products that the principal hands over to Fragrance Hub Germany for registration.',
  verH:'Responsibility and data',
  ver:'The principal remains the responsible person with all obligations under Regulation (EC) No 1223/2009; this power of attorney does not make Fragrance Hub Germany the responsible person. The principal confirms that its information on company, address, products and labelling is complete and correct and will report any changes without delay. The principal agrees that its company and contact details are stated in the CPNP for this purpose and passed on to the person commissioned with the safety assessment.',
  dauerH:'Duration',dauer:'This power of attorney is valid from signature until revoked. It may be revoked at any time in text form (e.g. by e-mail); notifications made until then remain valid.',
  ort:'Place, date',sign:'Signature and company stamp of the principal',name:'Name in block letters',
  back:'Please sign and return as a scan or photo',land:'Germany',seite:(i,n)=>`Page ${i} of ${n}`}};
const VM_STAT={'':{t:'keine Vollmacht',c:''},gesendet:{t:'Vollmacht gesendet',c:'navy'},unterschrieben:{t:'Vollmacht unterschrieben',c:'ok'}};
const blankVM=()=>({status:'',lang:'de',umfang:{cpnp:true,pif:true,etikett:true,behoerde:true},produkte:'',datum:'',sent:[],file:null});
const vmNr=k=>'VM-'+(k.knr||'neu');
const today=()=>L().iso();

/* ---------- Zustand ---------- */
const D={api:null,started:false,kunden:[],kv:[],v:'list',cur:null,dirty:false,q:'',busy:'',modal:null,err:{},el:null};
function start(){if(D.started)return;D.started=true;const db=D.api.db;
  db.collection('kunden').onSnapshot(qs=>{D.kunden=qs.docs.map(d=>({...d.data(),kid:d.id}));refresh()},()=>{});
  db.collection('kv').onSnapshot(qs=>{D.kv=qs.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x&&x.nr!==undefined);refresh()},()=>{})}
function refresh(){if(!D.el||!D.el.isConnected||!D.el.querySelector('.kv'))return;const ae=document.activeElement;if(ae&&D.el.contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&D.v==='edit')return;draw()}
function render(el,api){D.api=api;D.el=el;start();draw()}
function draw(){const el=D.el;if(!el)return;el.innerHTML=`<div class="kv">${D.v==='edit'?viewEdit():viewList()}</div>${D.modal?viewModal():''}`;bind()}

/* Kunden, die nur in Fertigparfum-Produkten stehen (noch nicht in der Kundenliste) */
function productOnly(){const {norm}=L();const seen=new Set(D.kunden.map(k=>norm(k.firma)));const out=[];
  (D.api.products()||[]).forEach(p=>{const k=p.kunde||{};if(!String(k.firma||'').trim()||seen.has(norm(k.firma)))return;seen.add(norm(k.firma));
    const m=String(k.ort||'').match(/^(\d{4,5})\s+(.+)$/);
    out.push({firma:k.firma.trim(),strasse:k.strasse||'',plz:m?m[1]:'',ort:m?m[2]:(k.ort||''),land:k.land||'Deutschland',email:k.email||'',mobil:k.telefon||'',marke:p.marke||''})});return out}
const prodOf=k=>{const {norm}=L();return (D.api.products()||[]).filter(p=>(p.kunde&&p.kunde.kid&&p.kunde.kid===k.kid)||(k.firma&&norm((p.kunde||{}).firma)===norm(k.firma)))};
const kvOf=k=>D.kv.filter(r=>{const K=r.kunde||{};return (k.kid&&K.kid===k.kid)||(k.knr&&K.knr===k.knr)}).sort((a,b)=>String(b.nr).localeCompare(String(a.nr),'de',{numeric:true}));

/* ---------- Liste ---------- */
function viewList(){const {norm}=L();const q=norm(D.q);
  const rows=D.kunden.slice().sort((a,b)=>String(b.knr||'').localeCompare(String(a.knr||''),'de',{numeric:true}));
  const list=rows.filter(k=>!q||norm([k.knr,k.firma,k.vorname,k.nachname,k.email,k.mobil,k.marke,k.ort,k.land].join(' ')).includes(q));
  const po=productOnly();
  return `<div class="kv-head"><div><div class="kv-eyebrow">Zertifikate &amp; Registrierung</div><h1>Kunden</h1></div><button type="button" class="kv-btn kv-gold" id="kdNew">+ Neuer Kunde</button></div>
  ${po.length?`<div class="kv-note">${po.length} Kunde${po.length>1?'n':''} aus Fertigparfum-Produkten ${po.length>1?'sind':'ist'} noch nicht in der Kundenliste: ${esc(po.slice(0,4).map(k=>k.firma).join(', '))}${po.length>4?' …':''}
    <div class="kv-acts"><button type="button" class="kv-btn kv-sm" id="kdImport"${D.busy?' disabled':''}>${D.busy?esc(D.busy):'In die Kundenliste übernehmen'}</button></div></div>`:''}
  <section class="kv-card">
   <div class="kv-row-between"><div class="mut">${rows.length} Kunde${rows.length===1?'':'n'} gespeichert</div>
   <label class="kv-search" for="kdQ"><span class="sr">Suchen</span><input id="kdQ" value="${esc(D.q)}" placeholder="Suchen: Firma, K-Nummer, Name, E-Mail, Ort"></label></div>
   ${list.length?`<div class="kv-scroll"><table class="kv-table kv-list"><thead><tr><th>Nummer</th><th>Kunde</th><th>Ort</th><th>Kontakt</th><th>Vollmacht</th><th class="r">KV</th></tr></thead><tbody>
   ${list.map(k=>{const vm=k.vm||{},st=VM_STAT[vm.status||'']||VM_STAT[''],n=kvOf(k).length;
     return `<tr tabindex="0" data-kd="${esc(k.kid)}"><td class="mono">${esc(k.knr||'—')}</td><td><b>${esc(k.firma||'—')}</b><small>${esc([[k.vorname,k.nachname].filter(Boolean).join(' '),k.marke].filter(Boolean).join(' · '))}</small></td>
     <td>${esc([k.plz,k.ort].filter(Boolean).join(' '))}<small>${esc(k.land||'')}</small></td><td>${esc(k.email||'')}<small>${esc(k.mobil||'')}</small></td>
     <td>${st.c?`<span class="kv-pill ${st.c}">${vm.status==='unterschrieben'?'unterschrieben':'gesendet'}</span>`:'<span class="mut">–</span>'}</td><td class="r mono">${n||'<span class="mut">–</span>'}</td></tr>`}).join('')}
   </tbody></table></div>`:`<div class="kv-empty"><h2>${rows.length?'Keine Treffer':'Noch keine Kunden gespeichert'}</h2><p>${rows.length?'Suche ändern.':'Mit „+ Neuer Kunde“ den ersten Kunden anlegen.'}</p></div>`}
  </section>`}

/* ---------- Kunde bearbeiten ---------- */
function field(k,label,o={}){const K=D.cur,id='kdk_'+k;const cls=o.span?` style="grid-column:span ${o.span}"`:'';const bad=D.err[k]?' kv-bad':'';
  if(o.opts)return `<label class="kv-f${bad}" for="${id}"${cls}><span${o.req?' class="req"':''}>${label}</span><select id="${id}" data-k="${k}">${o.opts.map(x=>typeof x==='string'?`<option value="${esc(x)}"${K[k]===x?' selected':''}>${esc(x||'–')}</option>`:`<optgroup label="${esc(x.g)}">${x.o.map(y=>`<option${K[k]===y?' selected':''}>${esc(y)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  return `<label class="kv-f${bad}" for="${id}"${cls}><span${o.req?' class="req"':''}>${label}</span><input id="${id}" data-k="${k}" value="${esc(K[k])}"${o.ph?` placeholder="${esc(o.ph)}"`:''}${o.type?` type="${o.type}"`:''}${o.ro?' disabled':''} autocomplete="off"></label>`}
function viewEdit(){const K=D.cur,{EU,NON_EU,RECHTSFORM,ANREDE,STAT,deD,deDT}=L();const vm=K.vm||blankVM();const st=VM_STAT[vm.status||'']||VM_STAT[''];
  const kvs=K.kid?kvOf(K):[],prods=K.kid||K.firma?prodOf(K):[];const last=(vm.sent||[]).slice(-1)[0];
  return `<div class="kv-head"><div><div class="kv-eyebrow"><button type="button" class="kv-link" id="kdBack">← Alle Kunden</button></div>
   <div class="kv-sub mono">${esc(K.knr||'Kundennummer beim Speichern')}${vm.status?` · <span class="kv-pill ${st.c}">${st.t}</span>`:''}</div><h1>${esc(K.firma||'Neuer Kunde')}</h1></div></div>
  <section class="kv-card"><div class="kv-row-between"><h2>Kundendaten</h2></div>
   <div class="kv-grid">
    ${field('knr','Kundennummer',{ro:1,ph:'wird beim Speichern vergeben'})}
    ${field('firma','Firma',{span:2,req:1})}
    ${field('rechtsform','Rechtsform / Gewerbe',{opts:RECHTSFORM})}
    ${field('anrede','Anrede',{opts:ANREDE})}
    ${field('vorname','Vorname')}
    ${field('nachname','Nachname')}
    ${field('position','Position',{ph:'z. B. Geschäftsführerin'})}
    ${field('strasse','Straße und Hausnummer',{span:2,req:1})}
    ${field('plz','PLZ',{req:1})}
    ${field('ort','Ort',{req:1})}
    ${field('land','Land',{req:1,opts:[{g:'Europäische Union',o:EU},{g:'Außerhalb der EU',o:NON_EU}]})}
    ${field('ust','USt-IdNr.')}
    ${field('email','E-Mail',{type:'email'})}
    ${field('mobil','WhatsApp / Mobil',{type:'tel',ph:'+49 …'})}
    ${field('marke','Markenname des Kunden',{span:2})}
    ${field('notiz','Interne Notiz',{span:2})}
   </div>
   ${Object.keys(D.err).length?`<div class="kv-warn bad"><b>✕</b><span>Bitte die rot markierten Felder ausfüllen.</span></div>`:''}
   <div class="kv-acts" style="margin-top:14px"><button type="button" class="kv-btn kv-gold" id="kdSave"${D.busy?' disabled':''}>${D.dirty||!K.kid?'Kunde speichern':'Gespeichert ✓'}</button>
    ${K.kid?`<button type="button" class="kv-btn kv-line" id="kdKV">+ Neuer Kostenvoranschlag</button>`:''}
    ${K.kid&&D.api.me&&D.api.me.admin?'<button type="button" class="kv-btn kv-del" id="kdDel">Kunde löschen</button>':''}</div>
   ${D.busy?`<div class="kv-busy">${esc(D.busy)}</div>`:''}
  </section>
  <section class="kv-card">
   <div class="kv-row-between"><h2>Vollmacht</h2>${vm.status?`<span class="kv-pill ${st.c}">${st.t}</span>`:''}</div>
   ${!K.kid?'<p class="mut">Zuerst den Kunden speichern – dann kann die Vollmacht erstellt und gesendet werden.</p>':`
   <p class="mut" style="margin-top:0">Der Kunde bleibt verantwortliche Person und bevollmächtigt Fragrance Hub Germany für CPNP-Meldung, PIF, Etikettentext und Behördenkontakt. Der Kunde unterschreibt und sendet sie zurück.</p>
   ${vm.status==='gesendet'&&last?`<div class="kv-note">Gesendet ${esc(deDT(last.at))} per ${esc(last.kanal)}${last.to?' an '+esc(last.to):''}. Wartet auf die unterschriebene Vollmacht.</div>`:''}
   ${vm.file?`<div class="kv-file"><div class="ic">PDF</div><div><div><a href="${esc(vm.file.url)}" target="_blank" rel="noopener">${esc(vm.file.name)}</a></div><small>Unterschrieben zurück · gespeichert ${esc(deDT(vm.file.at))}</small></div></div>`:''}
   <div class="kv-grid" style="margin-top:12px">
    <label class="kv-f" for="vmLang"><span>Sprache des Dokuments</span><select id="vmLang"><option value="de"${vm.lang!=='en'?' selected':''}>Deutsch</option><option value="en"${vm.lang==='en'?' selected':''}>English</option></select></label>
    <div class="vm-uw" style="grid-column:span 3"><div class="vm-ul">Umfang der Vollmacht</div><div class="vm-u">
     ${[['cpnp','CPNP-Meldung'],['pif','PIF und Sicherheitsbewertung'],['etikett','Etikettentext'],['behoerde','Behördenanfragen']].map(([k,t])=>`<label><input type="checkbox" data-vu="${k}"${vm.umfang&&vm.umfang[k]!==false?' checked':''}><span>${t}</span></label>`).join('')}</div></div>
    <label class="kv-f" for="vmProd" style="grid-column:1/-1"><span>Produkte (leer = alle Produkte, die der Kunde zur Registrierung übergibt)</span><textarea id="vmProd" rows="3" placeholder="z. B. Oud Noir Extrait de Parfum 50 ml, Rose Blanche Eau de Parfum 50 ml">${esc(vm.produkte||'')}</textarea></label>
   </div>
   ${prods.length?`<div><button type="button" class="kv-link" id="vmFill">Produkte dieses Kunden aus der App einfügen (${prods.length})</button></div>`:''}
   <div class="kv-acts" style="margin-top:14px">
    <button type="button" class="kv-btn kv-line" id="vmPdf"${D.busy?' disabled':''}>PDF ansehen</button>
    <button type="button" class="kv-btn kv-gold" data-vsend="mail"${D.busy?' disabled':''}>${vm.status?'Erneut per E-Mail':'Per E-Mail senden'}</button>
    <button type="button" class="kv-btn kv-navy" data-vsend="wa"${D.busy?' disabled':''}>${vm.status?'Erneut per WhatsApp':'Per WhatsApp senden'}</button>
    <label class="kv-btn kv-line2" style="cursor:pointer">${vm.file?'Andere unterschriebene Datei':'Unterschriebene Vollmacht hochladen'}<input type="file" id="vmUp" accept=".pdf,image/*" hidden></label>
   </div>`}
  </section>
  ${K.kid?`<section class="kv-card"><div class="kv-row-between"><h2>Kostenvoranschläge</h2><button type="button" class="kv-btn kv-sm" id="kdKV2">+ Neuer Kostenvoranschlag</button></div>
   ${kvs.length?`<div class="kv-scroll"><table class="kv-table kv-list"><thead><tr><th>Nummer</th><th>Datum</th><th class="r">Gesamt</th><th>Status</th></tr></thead><tbody>
   ${kvs.map(r=>{const s=window.FHKV.summen(r),stt=STAT[r.status]||STAT.entwurf;return `<tr tabindex="0" data-kvo="${esc(r.id)}"><td class="mono">${esc(r.nr)}</td><td>${esc(deD(r.datum))}</td><td class="r mono">${s.brutto.toLocaleString('de-DE',{style:'currency',currency:'EUR'})}</td><td><span class="kv-pill ${stt.c}">${stt.t}</span></td></tr>`}).join('')}</tbody></table></div>`:'<p class="mut">Noch keine Kostenvoranschläge.</p>'}
  </section>`:''}
  ${prods.length?`<section class="kv-card"><h2>Fertigparfums</h2><div class="kv-scroll"><table class="kv-table kv-list"><thead><tr><th>Nummer</th><th>Produkt</th><th>Status</th></tr></thead><tbody>
   ${prods.map(p=>`<tr tabindex="0" data-po="${esc(p.id)}"><td class="mono">${esc(p.code||'')}</td><td><b>${esc(p.name||'—')}</b><small>${esc(p.oilName||'')}</small></td><td>${esc(p.status||'')}</td></tr>`).join('')}</tbody></table></div></section>`:''}`}

/* ---------- Bindungen ---------- */
function openKunde(k){D.cur={...L().blankKunde(),...L().clone(k)};if(!D.cur.vm)D.cur.vm=blankVM();D.v='edit';D.dirty=false;D.err={};window.scrollTo(0,0);draw()}
function bind(){const el=D.el;
  if(D.v==='list'){$('#kdNew',el).onclick=()=>{D.cur={...L().blankKunde(),land:'Deutschland',vm:blankVM()};D.v='edit';D.dirty=false;D.err={};draw();const f=$('#kdk_firma',D.el);if(f)f.focus()};
    const q=$('#kdQ',el);q.oninput=()=>{D.q=q.value;const pos=q.selectionStart;draw();const n=$('#kdQ',D.el);n.focus();n.setSelectionRange(pos,pos)};
    $$('[data-kd]',el).forEach(r=>{const go=()=>{const k=D.kunden.find(x=>x.kid===r.dataset.kd);if(k)openKunde(k)};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter')go()}});
    const im=$('#kdImport',el);if(im)im.onclick=importProducts;bindModal();return}
  const K=D.cur;
  $('#kdBack',el).onclick=()=>{if(D.dirty){D.modal={t:'leave'};draw();return}D.v='list';D.cur=null;draw()};
  $$('[data-k]',el).forEach(i=>{const ev=i.tagName==='SELECT'?'onchange':'oninput';i[ev]=()=>{K[i.dataset.k]=i.value;if(!D.dirty){D.dirty=true;const b=$('#kdSave',D.el);if(b)b.textContent='Kunde speichern'}
    if(D.err[i.dataset.k]){delete D.err[i.dataset.k];i.closest('.kv-f').classList.remove('kv-bad')}}});
  $('#kdSave',el).onclick=()=>saveKunde(true);
  [$('#kdKV',el),$('#kdKV2',el)].forEach(b=>{if(b)b.onclick=async()=>{if(D.dirty&&!await saveKunde(false))return;D.api.openKV(D.cur)}});
  $$('[data-kvo]',el).forEach(r=>{r.onclick=()=>D.api.openKVid(r.dataset.kvo);r.onkeydown=e=>{if(e.key==='Enter')D.api.openKVid(r.dataset.kvo)}});
  $$('[data-po]',el).forEach(r=>{r.onclick=()=>D.api.openProduct(r.dataset.po);r.onkeydown=e=>{if(e.key==='Enter')D.api.openProduct(r.dataset.po)}});
  const dl=$('#kdDel',el);if(dl)dl.onclick=()=>{D.modal={t:'del'};draw()};
  const vm=K.vm=K.vm||blankVM();
  const lg=$('#vmLang',el);if(lg)lg.onchange=()=>{vm.lang=lg.value;D.dirty=true;markDirty()};
  $$('[data-vu]',el).forEach(c=>c.onchange=()=>{vm.umfang={...vm.umfang,[c.dataset.vu]:c.checked};D.dirty=true;markDirty()});
  const pr=$('#vmProd',el);if(pr)pr.oninput=()=>{vm.produkte=pr.value;D.dirty=true;markDirty()};
  const vf=$('#vmFill',el);if(vf)vf.onclick=()=>{const names=prodOf(K).map(p=>[p.name,p.typ,p.mengen].filter(Boolean).join(' ')).filter(Boolean);vm.produkte=[...new Set(names)].join(', ');D.dirty=true;draw()};
  const vp=$('#vmPdf',el);if(vp)vp.onclick=showVm;
  $$('[data-vsend]',el).forEach(b=>b.onclick=()=>openSend(b.dataset.vsend));
  const vu=$('#vmUp',el);if(vu)vu.onchange=()=>{const f=vu.files&&vu.files[0];vu.value='';if(f)uploadSigned(f)};
  bindModal()}
function markDirty(){const b=$('#kdSave',D.el);if(b)b.textContent='Kunde speichern'}

/* ---------- Speichern ---------- */
function validate(forSend){const K=D.cur,E={};['firma','strasse','plz','ort','land'].forEach(k=>{if(!String(K[k]||'').trim())E[k]=1});
  if(forSend==='mail'&&!L().mailOk(K.email))E.email=1;if(forSend==='wa'&&L().waNumber(K.mobil).length<8)E.mobil=1;
  D.err=E;if(Object.keys(E).length){draw();const f=D.el.querySelector('.kv-bad input,.kv-bad select');if(f)f.focus();
    D.api.toast(E.email&&forSend==='mail'?'Bitte eine gültige E-Mail-Adresse eintragen.':E.mobil&&forSend==='wa'?'Bitte eine WhatsApp-/Mobilnummer eintragen.':'Bitte die rot markierten Felder ausfüllen.');return false}return true}
function dup(K){const {norm}=L();return D.kunden.find(k=>k.kid!==K.kid&&norm(k.firma)===norm(K.firma)&&norm(k.ort)===norm(K.ort))}
async function saveKunde(user){const K=D.cur;if(!validate())return false;
  const d=dup(K);if(d&&!K.kid){D.api.toast(`${d.firma} (${d.knr}) gibt es schon – bestehenden Kunden geöffnet.`);openKunde(d);return false}
  D.busy='Wird gespeichert…';draw();
  try{const data={};L().KFIELDS.forEach(f=>data[f]=String(K[f]??'').trim());if(!data.knr)data.knr=await D.api.call('kunde_seq',{});
    data.vm=K.vm||blankVM();data.updatedAt=Date.now();const db=D.api.db;
    if(K.kid){const old=D.kunden.find(k=>k.kid===K.kid)||{};const o={...old,...data,createdAt:old.createdAt||Date.now()};delete o.kid;await db.collection('kunden').doc(K.kid).set(o)}
    else{const r=await db.collection('kunden').add({...data,createdAt:Date.now()});K.kid=r.id}
    K.knr=data.knr;D.dirty=false;D.busy='';draw();if(user)D.api.toast('Kunde gespeichert · '+K.knr);return true}
  catch(e){D.busy='';draw();D.api.toast('Speichern fehlgeschlagen: '+(e.message||e));return false}}
async function importProducts(){const po=productOnly();if(!po.length)return;D.busy='Wird übernommen…';draw();let n=0;
  try{for(const k of po){const data={...L().blankKunde(),...k,vm:blankVM(),createdAt:Date.now(),updatedAt:Date.now()};delete data.kid;data.knr=await D.api.call('kunde_seq',{});await D.api.db.collection('kunden').add(data);n++}
    D.api.toast(n+' Kunde'+(n>1?'n':'')+' übernommen')}catch(e){D.api.toast('Übernahme abgebrochen nach '+n+': '+(e.message||e))}D.busy='';draw()}
async function saveVM(){const K=D.cur;const old=D.kunden.find(k=>k.kid===K.kid)||{};const o={...old,vm:K.vm,updatedAt:Date.now()};delete o.kid;await D.api.db.collection('kunden').doc(K.kid).set(o)}

/* ---------- Vollmacht-PDF ---------- */
async function makeVm(K){if(!window.jspdf)throw new Error('PDF-Bibliothek nicht geladen – App neu laden.');
  const {FIRMA,deD,font}=L();const vm=K.vm||blankVM();const t=T[vm.lang==='en'?'en':'de'];const nr=vmNr(K);const datum=vm.datum||today();
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4',compress:true});
  let F={r:'helvetica',m:'helvetica',logo:'times'},Fs={r:'normal',m:'bold',logo:'bold'};
  try{const [a,b,c]=await Promise.all([font('Ubuntu-Regular.ttf'),font('Ubuntu-Medium.ttf'),font('CormorantGaramond-SemiBold.ttf')]);
    doc.addFileToVFS('Ubuntu-Regular.ttf',a);doc.addFont('Ubuntu-Regular.ttf','Ubuntu','normal');doc.addFileToVFS('Ubuntu-Medium.ttf',b);doc.addFont('Ubuntu-Medium.ttf','UbuntuMedium','normal');
    doc.addFileToVFS('Cormorant.ttf',c);doc.addFont('Cormorant.ttf','Cormorant','normal');F={r:'Ubuntu',m:'UbuntuMedium',logo:'Cormorant'};Fs={r:'normal',m:'normal',logo:'normal'}}catch(e){}
  const NAVY=[31,36,51],GOLD=[217,191,122],GOLDM=[161,145,101],ACC=[184,150,62],INK=[31,36,51],TXT=[58,63,78],MUT=[107,112,128],FAINT=[138,143,156],LINE=[231,225,211],CREAM=[253,247,235];
  const PW=210,PH=297,M=17,W=PW-2*M,R=PW-M;
  const set=(f,sz,col)=>{doc.setFont(F[f],Fs[f]);doc.setFontSize(sz);doc.setTextColor(...col)};
  const spaced=(s,x,y,cs)=>{doc.setCharSpace(cs);const w=doc.getTextWidth(s)+cs*(s.length-1);doc.text(s,x-w/2,y);doc.setCharSpace(0)};
  const band=full=>{doc.setFillColor(...NAVY);if(full){doc.rect(0,0,PW,29,'F');set('logo',25.5,GOLD);spaced('FRAGRANCE HUB',PW/2,15.6,0.72);set('r',8.25,GOLDM);spaced('GERMANY',PW/2,22.4,1.8)}
    else{doc.rect(0,0,PW,12,'F');set('logo',13,GOLD);spaced('FRAGRANCE HUB',PW/2,7.1,0.37);set('r',7,GOLDM);doc.text(nr,R,7.3,{align:'right'})}};
  const LIMIT=PH-18;let y;const need=h=>{if(y+h>LIMIT){doc.addPage();band(false);y=22;return true}return false};
  const para=(s,sz=9,lhh=4.55,col=TXT,x=M,w=W)=>{set('r',sz,col);doc.splitTextToSize(s,w).forEach(l=>{need(lhh);doc.text(l,x,y);y+=lhh})};
  const head=s=>{need(12);y+=3.2;set('m',10,INK);doc.text(s,M,y);y+=5};
  const firmaFull=[K.firma,K.rechtsform&&!String(K.firma).includes(String(K.rechtsform).split(' ')[0])&&!/Einzelunternehmen|Freiberufler|Sonstige|Ausländische/.test(K.rechtsform)?K.rechtsform:''].filter(Boolean).join(' ');
  const person=[K.vorname,K.nachname].filter(Boolean).join(' ');
  const landTxt=l=>vm.lang==='en'&&l==='Deutschland'?'Germany':l;
  band(true);y=29+10.6;
  // Titel | Nummer
  set('m',18,INK);doc.text(t.title,M,y+2.5);set('m',10.5,INK);doc.text(nr,R,y,{align:'right'});set('r',9.4,MUT);doc.text(`${t.vom} ${deD(datum)}`,R,y+5.2,{align:'right'});
  y+=8.8;set('r',9.6,MUT);doc.text(t.sub,M,y);y+=7.5;
  // Parteien
  const colW=(W-6)/2,bx=[M,M+colW+6];
  const pg=[firmaFull,person?`${t.vertr} ${person}${K.position?', '+K.position:''}`:'',K.strasse,[K.plz,K.ort].filter(Boolean).join(' ')+(K.land?', '+landTxt(K.land):''),K.ust?`${t.ust} ${K.ust}`:''].filter(x=>String(x||'').trim());
  const pn=[FIRMA.name,FIRMA.strasse,FIRMA.ort+', '+t.land,`${t.ust} ${FIRMA.ust}`];
  const lines=a=>a.flatMap((s,i)=>{set(i?'r':'m',i?8.8:9.4,INK);return doc.splitTextToSize(String(s),colW-8).map(l=>[l,i])});
  const A=lines(pg),B=lines(pn);const bh=5.8+4.2+Math.max(A.length,B.length)*4.5+2.4;
  [[t.geber,A],[t.nehmer,B]].forEach(([h,ls],j)=>{const x=bx[j];doc.setDrawColor(...LINE);doc.setLineWidth(0.26);doc.roundedRect(x,y,colW,bh,2.4,2.4,'S');
    set('r',7.8,MUT);doc.text(h,x+4,y+5.8);let yy=y+5.8+5;ls.forEach(([l,i])=>{set(i?'r':'m',i?8.8:9.4,INK);doc.text(l,x+4,yy);yy+=4.5})});
  y+=bh+6.5;
  // Umfang
  para(t.intro(firmaFull||'—'),9.2,4.7,TXT);y+=1.2;
  const us=UMFANG.filter(k=>!vm.umfang||vm.umfang[k]!==false);
  us.forEach((k,i)=>{set('r',9.2,TXT);const ls=doc.splitTextToSize(t.u[k],W-8);need(ls.length*4.6+1.2);set('m',9.2,ACC);doc.text(String(i+1)+'.',M+1,y);set('r',9.2,TXT);ls.forEach(l=>{doc.text(l,M+7,y);y+=4.6});y+=1.2});
  head(t.prodH);
  const pl=String(vm.produkte||'').split(/\n|,\s*(?=[A-ZÄÖÜ0-9])/).map(s=>s.trim()).filter(Boolean);
  if(pl.length){set('r',9.2,INK);pl.forEach(s=>{const ls=doc.splitTextToSize(s,W-8);need(ls.length*4.6);doc.text('•',M+1.5,y);ls.forEach(l=>{doc.text(l,M+7,y);y+=4.6})})}else para(t.prodAll,9.2,4.6,INK);
  head(t.verH);para(t.ver,8.6,4.3);
  head(t.dauerH);para(t.dauer,8.6,4.3);
  // Unterschrift
  const SB=42;if(y+8+SB>LIMIT){doc.addPage();band(false);y=22}
  y=Math.max(y+8,LIMIT-SB-2);
  const sx=[M,M+W*0.42],sw=[W*0.36,W*0.58];doc.setDrawColor(...INK);doc.setLineWidth(0.3);
  y+=12;doc.line(sx[0],y,sx[0]+sw[0],y);doc.line(sx[1],y,sx[1]+sw[1],y);set('r',7.8,MUT);doc.text(t.ort,sx[0],y+4);doc.text(t.sign,sx[1],y+4);
  y+=11;set('m',9.4,INK);if(person)doc.text(person+(K.position?', '+K.position:''),sx[1],y-1.2);doc.setDrawColor(...LINE);doc.line(sx[1],y,sx[1]+sw[1],y);set('r',7.8,MUT);doc.text(t.name,sx[1],y+4);
  y+=8;doc.setFillColor(...CREAM);doc.roundedRect(M,y,W,9,2.1,2.1,'F');set('r',8.6,TXT);const bt=`${t.back}:  `;doc.text(bt,M+4,y+5.8);const bw=doc.getTextWidth(bt);set('m',8.6,INK);doc.text(`${FIRMA.mail}  ·  WhatsApp ${FIRMA.tel}`,M+4+bw,y+5.8);
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(...LINE);doc.setLineWidth(0.26);doc.line(M,PH-14,R,PH-14);set('r',7.1,FAINT);
    doc.text(`${FIRMA.name} · ${FIRMA.strasse} · ${FIRMA.ort}`,M,PH-9.6);doc.text(`${t.ust} ${FIRMA.ust} · ${FIRMA.tel} · ${FIRMA.mail}`,R,PH-9.6,{align:'right'});if(n>1)doc.text(t.seite(i,n),PW/2,PH-5.6,{align:'center'})}
  const fn=`${vm.lang==='en'?'Power_of_Attorney':'Vollmacht'}_${(K.knr||'Kunde')}.pdf`;
  doc.setProperties({title:`${t.doc} ${nr}`,subject:`${t.doc} – ${FIRMA.name}`,author:FIRMA.name,creator:FIRMA.name});
  return{blob:doc.output('blob'),fn}}
async function showVm(){const K=D.cur;if(!validate())return;if(D.dirty&&!await saveKunde(false))return;
  const w=window.open('','_blank');D.busy='PDF wird erstellt…';draw();
  try{const {blob,fn}=await makeVm(D.cur);const u=URL.createObjectURL(blob);if(w&&!w.closed)w.location.href=u;else{const a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove()}setTimeout(()=>URL.revokeObjectURL(u),120000)}
  catch(e){if(w)w.close();D.api.toast(e.message||'PDF konnte nicht erstellt werden')}D.busy='';draw()}

/* ---------- Senden ---------- */
function defaultText(K){const en=(K.vm||{}).lang==='en',{FIRMA}=L();
  if(en){const hi=K.anrede==='Frau'&&K.nachname?`Dear Ms ${K.nachname},`:K.anrede==='Herr'&&K.nachname?`Dear Mr ${K.nachname},`:'Dear Sir or Madam,';
    return `${hi}\n\nfor the registration of your products we need your power of attorney. Please check the attached document, sign it with your company stamp and send it back to us as a scan or photo – by e-mail to ${FIRMA.mail} or via WhatsApp to ${FIRMA.tel}.\n\nKind regards\n${FIRMA.name} – Certificates & Registration\n${FIRMA.tel} · ${FIRMA.mail}`}
  const hi=K.anrede==='Frau'&&K.nachname?`Guten Tag Frau ${K.nachname},`:K.anrede==='Herr'&&K.nachname?`Guten Tag Herr ${K.nachname},`:'Guten Tag,';
  return `${hi}\n\nfür die Registrierung Ihrer Produkte benötigen wir Ihre Vollmacht. Bitte prüfen Sie das beigefügte Dokument, unterschreiben Sie es mit Firmenstempel und senden Sie es uns als Scan oder Foto zurück – per E-Mail an ${FIRMA.mail} oder per WhatsApp an ${FIRMA.tel}.\n\nMit freundlichen Grüßen\n${FIRMA.name} – ${FIRMA.bereich}\n${FIRMA.tel} · ${FIRMA.mail}`}
async function openSend(kanal){if(!validate(kanal))return;if(D.dirty&&!await saveKunde(false))return;const K=D.cur;
  D.modal={t:'send',kanal,text:defaultText(K),step:'form',to:kanal==='wa'?K.mobil:K.email};draw();const m=$('#kdMsg');if(m)m.focus()}
function subj(K){return (K.vm||{}).lang==='en'?'Power of attorney for the registration of your products – Fragrance Hub Germany':'Vollmacht zur Registrierung Ihrer Produkte – Fragrance Hub Germany'}
function modalWrap(t,body,foot){return `<div class="kv-ov" role="dialog" aria-modal="true" aria-labelledby="kdMt"><div class="kv-modal"><div class="kv-row-between"><h2 id="kdMt">${esc(t)}</h2><button type="button" class="kv-x2" data-m="close" aria-label="Schließen">✕</button></div>${body}<div class="kv-mfoot">${foot}</div></div></div>`}
function viewModal(){const m=D.modal,K=D.cur;
  if(m.t==='leave')return modalWrap('Änderungen nicht gespeichert','<p>Die Kundendaten haben ungespeicherte Änderungen.</p>','<button type="button" class="kv-btn kv-line2" data-m="drop">Verwerfen</button><button type="button" class="kv-btn kv-gold" data-m="savelv">Speichern</button>');
  if(m.t==='del')return modalWrap('Kunde löschen?',`<p>${esc(K.firma)} (${esc(K.knr)}) wird aus der Kundenliste gelöscht. Kostenvoranschläge und Produkte bleiben erhalten.</p>`,'<button type="button" class="kv-btn kv-line2" data-m="close">Abbrechen</button><button type="button" class="kv-btn kv-del" data-m="delok">Löschen</button>');
  const wa=m.kanal==='wa',fn=`${(K.vm||{}).lang==='en'?'Power_of_Attorney':'Vollmacht'}_${K.knr}.pdf`;
  if(m.step==='wa-done')return modalWrap('WhatsApp ist geöffnet',`<ol class="kv-ol"><li>Die PDF-Datei <b>${esc(fn)}</b> wurde heruntergeladen.</li><li>In WhatsApp ist der Chat mit ${esc(K.firma)} (${esc(K.mobil)}) und der Text geöffnet.</li><li>Dort auf die Büroklammer klicken, die PDF aus „Downloads“ anhängen und senden.</li></ol><p class="mut">Erst nach dem Senden bestätigen – dann steht die Vollmacht auf „gesendet“.</p>`,
    '<button type="button" class="kv-btn kv-line2" data-m="close">Noch nicht gesendet</button><button type="button" class="kv-btn kv-line" data-m="waagain">WhatsApp erneut öffnen</button><button type="button" class="kv-btn kv-gold" data-m="wasent">Ist gesendet</button>');
  return modalWrap('Vollmacht senden',`<div class="kv-tabs" role="tablist"><button type="button" role="tab" class="${wa?'on':''}" data-m="towa">WhatsApp</button><button type="button" role="tab" class="${wa?'':'on'}" data-m="tomail">E-Mail</button></div>
    <label class="kv-f"><span>${wa?'An (WhatsApp)':'An (E-Mail)'}</span><input id="kdTo" value="${esc(m.to??'')}" ${wa?'type="tel"':'type="email"'}></label>
    ${wa?'':`<label class="kv-f"><span>Betreff</span><input value="${esc(subj(K))}" disabled></label>`}
    <label class="kv-f"><span>Nachricht</span><textarea id="kdMsg" rows="9">${esc(m.text)}</textarea></label>
    <div class="kv-file"><div class="ic">PDF</div><div><div>${esc(fn)}</div><small>${wa?'wird heruntergeladen – in WhatsApp anhängen':'wird als Datei angehängt'}</small></div></div>
    <p class="kv-small">${wa?'Öffnet WhatsApp Web mit dem Chat und dem Text.':`Absender info@fragranceshub.de, Antworten gehen an ${esc(L().FIRMA.mail)}.`}</p>`,
    `<button type="button" class="kv-btn kv-line2" data-m="close">Abbrechen</button><button type="button" class="kv-btn kv-gold" data-m="go"${D.busy?' disabled':''}>${D.busy?esc(D.busy):wa?'WhatsApp öffnen':'Jetzt senden'}</button>`)}
function bindModal(){const m=D.modal;if(!m)return;const ov=$('.kv-ov',D.el);if(!ov)return;
  const keep=()=>{const t=$('#kdMsg',D.el);if(t)m.text=t.value;const to=$('#kdTo',D.el);if(to)m.to=to.value};
  ov.onkeydown=e=>{if(e.key==='Escape'){D.modal=null;draw()}};
  $$('[data-m]',ov).forEach(b=>b.onclick=async()=>{const a=b.dataset.m;keep();const K=D.cur;
    if(a==='close'){D.modal=null;draw();return}
    if(a==='drop'){D.modal=null;D.dirty=false;D.v='list';D.cur=null;draw();return}
    if(a==='savelv'){D.modal=null;if(await saveKunde(true)){D.v='list';D.cur=null;draw()}return}
    if(a==='delok'){D.modal=null;try{await D.api.db.collection('kunden').doc(K.kid).delete();D.v='list';D.cur=null;D.api.toast('Kunde gelöscht')}catch(e){D.api.toast('Löschen fehlgeschlagen: '+(e.message||e))}draw();return}
    if(a==='towa'||a==='tomail'){m.kanal=a==='towa'?'wa':'mail';m.to=m.kanal==='wa'?K.mobil:K.email;draw();return}
    if(a==='go'){if(m.kanal==='wa')await sendWa(m);else await sendMail(m);return}
    if(a==='waagain'){openWa(m);return}
    if(a==='wasent'){await markSent('WhatsApp',m.to||K.mobil);D.modal=null;draw();D.api.toast('Vollmacht als gesendet gespeichert (WhatsApp)');return}})}
async function sendMail(m){const K=D.cur,to=String(m.to||'').trim();if(!L().mailOk(to)){D.api.toast('E-Mail-Adresse prüfen.');return}if(!String(m.text||'').trim()){D.api.toast('Die Nachricht ist leer.');return}
  D.busy='Wird gesendet…';draw();
  try{K.vm.datum=today();const {blob,fn}=await makeVm(K);await D.api.call('vm_mail',{to,knr:K.knr,lang:K.vm.lang||'de',text:m.text,pdf:await L().b64(blob),fn},1);
    await markSent('E-Mail',to);D.modal=null;D.busy='';draw();D.api.toast('Vollmacht per E-Mail gesendet an '+to)}
  catch(e){D.busy='';draw();const msg=e&&(e.message||e.raw)||'';D.api.toast(/Unbekannte Aktion/.test(msg)?'E-Mail-Versand der Vollmacht ist auf dem Server noch nicht aktiv.':'Senden fehlgeschlagen: '+msg)}}
function openWa(m){const n=L().waNumber(m.to);const u='https://web.whatsapp.com/send?phone='+n+'&text='+encodeURIComponent(m.text||'');const w=window.open(u,'fhm-whatsapp');if(!w)location.href=u}
async function sendWa(m){const K=D.cur;if(L().waNumber(m.to).length<8){D.api.toast('WhatsApp-Nummer prüfen.');return}
  D.busy='PDF wird erstellt…';draw();
  try{K.vm.datum=today();const {blob,fn}=await makeVm(K);const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
    openWa(m);m.step='wa-done';D.busy='';draw()}catch(e){D.busy='';draw();D.api.toast(e.message||'PDF konnte nicht erstellt werden')}}
async function markSent(kanal,to){const K=D.cur;const vm=K.vm;vm.sent=(vm.sent||[]).concat([{at:Date.now(),kanal,to:String(to||'')}]);if(vm.status!=='unterschrieben')vm.status='gesendet';vm.datum=vm.datum||today();
  try{await saveVM()}catch(e){D.api.toast('Status konnte nicht gespeichert werden')}}
async function uploadSigned(f){if(f.size>20*1024*1024){D.api.toast('Datei größer als 20 MB');return}const K=D.cur;
  D.busy='Wird hochgeladen…';draw();
  try{const ext=(String(f.name).match(/\.[a-z0-9]+$/i)||['.pdf'])[0];const file=new File([f],`Vollmacht_${K.knr}_unterschrieben${ext}`,{type:f.type});
    const up=await D.api.upload(file,n=>{D.busy=n<99?`Wird hochgeladen … ${n} %`:'Wird gespeichert…';const b=$('.kv-busy',D.el);if(b)b.textContent=D.busy});
    K.vm.file={id:up.id,url:up.url||'',name:file.name,at:Date.now()};K.vm.status='unterschrieben';await saveVM();D.busy='';draw();D.api.toast('Unterschriebene Vollmacht gespeichert')}
  catch(e){D.busy='';draw();D.api.toast('Hochladen fehlgeschlagen: '+(e.message||e))}}

/* gespeicherte Kunden für andere Bereiche (z. B. Produkt, Schritt 1) */
window.FHKD={render,makeVm,toList:()=>{D.v='list';D.cur=null;D.modal=null},_state:D};
})();
