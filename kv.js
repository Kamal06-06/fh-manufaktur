/* FH Manufaktur – Kostenvoranschläge (nur Angebot: keine Rechnung, keine Verbindung zu Lexware) */
(function(){
'use strict';

/* ---------- feste Angaben ---------- */
const REG_PRICE=450;
const GUELTIG_TAGE=14;
const FIRMA={name:'Fragrance Hub Germany',bereich:'Zertifikate & Registrierung',strasse:'Am Alten Kirchplatz 10',ort:'45665 Recklinghausen',ust:'DE346107492',
  tel:'+49 2361 4878539',mail:'zertifikate@fragranceshub.de',zeit:'Mo–Fr, 11–16 Uhr'};
const EU=['Deutschland','Belgien','Bulgarien','Dänemark','Estland','Finnland','Frankreich','Griechenland','Irland','Italien','Kroatien','Lettland','Litauen','Luxemburg','Malta','Niederlande','Österreich','Polen','Portugal','Rumänien','Schweden','Slowakei','Slowenien','Spanien','Tschechien','Ungarn','Zypern'];
const NON_EU=['Schweiz','Norwegen','Vereinigtes Königreich','Türkei','Vereinigte Arabische Emirate','Anderes Land'];
const RECHTSFORM=['','GmbH','UG (haftungsbeschränkt)','AG','GmbH & Co. KG','KG','OHG','GbR','e.K.','Einzelunternehmen (Gewerbe angemeldet)','Freiberufler','Ausländische Gesellschaft','Sonstige'];
const ANREDE=['','Frau','Herr'];
const QUICK={
  reg:{label:'Registrierung komplett',leistung:'Registrierung komplett',beschreibung:'Sicherheitsbewertung (CPSR) mit PIF, Etikettentext und CPNP-Meldung',einheit:'Produkt',preis:REG_PRICE,fix:true},
  cpsr:{label:'Sicherheitsbewertung (CPSR)',leistung:'Sicherheitsbewertung (CPSR)',beschreibung:'Sicherheitsbewertung nach Anhang I der VO (EG) 1223/2009 mit Produktinformationsdatei (PIF)',einheit:'Produkt',preis:''},
  cpnp:{label:'CPNP-Notifizierung',leistung:'CPNP-Notifizierung',beschreibung:'Meldung des Produkts im EU-Kosmetikportal CPNP',einheit:'Produkt',preis:''},
  etikett:{label:'Etikettentext EU',leistung:'Etikettentext EU',beschreibung:'Etikettentext nach Art. 19 der VO (EG) 1223/2009 (INCI, Warnhinweise, Pflichtangaben)',einheit:'Produkt',preis:''},
  frei:{label:'Freie Position',leistung:'',beschreibung:'',einheit:'Stück',preis:''}};
const STAT={entwurf:{t:'Entwurf',c:'warn'},gesendet:{t:'Gesendet',c:'navy'},angenommen:{t:'Angenommen',c:'ok'},abgelehnt:{t:'Abgelehnt',c:'bad'}};
const KFIELDS=['knr','firma','rechtsform','anrede','vorname','nachname','position','strasse','plz','ort','land','ust','email','mobil','marke','notiz'];

/* ---------- Hilfen ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{if(v===null||v===undefined)return null;let s=String(v).trim().replace(/\s|€/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return isFinite(n)?n:null};
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
const eur=v=>v===null||v===undefined||!isFinite(v)?'–':Number(v).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const dez=v=>v===null||v===undefined||v===''||!isFinite(num(v))?'':Number(num(v)).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
const qty=v=>{const n=num(v);return n===null?'':Number(n).toLocaleString('de-DE',{maximumFractionDigits:2})};
const iso=d=>{const x=d?new Date(d):new Date();return new Date(x.getTime()-x.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const addDays=(isoD,n)=>{const x=new Date(isoD+'T12:00:00');x.setDate(x.getDate()+n);return iso(x)};
const deD=isoD=>{if(!isoD)return'';const [y,m,d]=String(isoD).slice(0,10).split('-');return `${d}.${m}.${y}`};
const deDT=ms=>{if(!ms)return'';const x=new Date(ms);return x.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'})+', '+x.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})};
const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const digits=s=>String(s||'').replace(/[^\d+]/g,'');
const mailOk=s=>/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(String(s||'').trim());
function waNumber(s){let d=String(s||'').trim().replace(/[^\d+]/g,'');if(!d)return'';if(d.startsWith('+'))d=d.slice(1);else if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='49'+d.slice(1);return d.replace(/\D/g,'')}

/* ---------- Steuer ---------- */
function steuer(K){const land=K.land||'';const ust=String(K.ust||'').replace(/\s/g,'').toUpperCase();
  if(land==='Deutschland')return{rate:19,label:'MwSt. 19 %',art:'de'};
  if(EU.includes(land)){if(ust)return{rate:0,label:'Reverse Charge',art:'rc',pdf:'Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge)',warn:/^[A-Z]{2}[A-Z0-9+*]{2,12}$/.test(ust)?'':'USt-IdNr. bitte prüfen – sie muss mit dem Ländercode beginnen (z. B. AT, NL, FR).'};
    return{rate:19,label:'MwSt. 19 %',art:'de',warn:'Kunde in der EU ohne USt-IdNr.: Reverse Charge ist nicht möglich, es werden 19 % MwSt. berechnet. Der Registrierungsservice ist nur für Kunden mit angemeldetem Gewerbe – bitte die USt-IdNr. erfragen.'}}
  if(land)return{rate:0,label:'Nicht im Inland steuerbar',art:'ausland',pdf:'Nicht im Inland steuerbare Leistung (Leistungsort beim Empfänger, § 3a Abs. 2 UStG).',warn:'Kunde außerhalb der EU: Der Registrierungsservice ist nur für Kunden mit Sitz in der EU. Bitte vor dem Senden mit der Geschäftsleitung klären.'};
  return{rate:19,label:'MwSt. 19 %',art:'de',warn:'Land des Kunden fehlt – bitte auswählen.'}}
function summen(kv){const pos=(kv.pos||[]).map(p=>{const m=num(p.menge),e=p.typ==='reg'?REG_PRICE:num(p.preis);return{...p,m,e,g:m!==null&&e!==null?r2(m*e):null}});
  const netto=r2(pos.reduce((a,p)=>a+(p.g||0),0));const st=steuer(kv.kunde||{});const mwst=r2(netto*st.rate/100);return{pos,netto,st,mwst,brutto:r2(netto+mwst)}}

/* ---------- Zustand ---------- */
const S={api:null,started:false,kv:[],kunden:[],v:'list',cur:null,dirty:false,q:'',f:'alle',search:'',showRes:false,modal:null,busy:'',err:{}};
const blankKunde=()=>({kid:'',knr:'',firma:'',rechtsform:'',anrede:'',vorname:'',nachname:'',position:'',strasse:'',plz:'',ort:'',land:'Deutschland',ust:'',email:'',mobil:'',marke:'',notiz:''});
function blankKV(){const d=iso();return{nr:'',status:'entwurf',datum:d,gueltig:addDays(d,GUELTIG_TAGE),kunde:blankKunde(),pos:[],hinweis:'',sent:[],createdAt:Date.now(),updatedAt:Date.now()}}
const clone=o=>JSON.parse(JSON.stringify(o));
const locked=kv=>kv&&kv.status!=='entwurf';

function start(){if(S.started)return;S.started=true;const db=S.api.db;
  db.collection('kv').onSnapshot(qs=>{S.kv=qs.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x&&x.nr!==undefined);refresh()},()=>{});
  db.collection('kunden').onSnapshot(qs=>{S.kunden=qs.docs.map(d=>({...d.data(),kid:d.id}));if(S.v==='list')refresh()},()=>{})}
function refresh(){if(!S.el||!S.el.isConnected||!S.el.querySelector('.kv'))return;if(S.v==='edit'){const ae=document.activeElement;if(ae&&S.el.contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))return;if(S.dirty||S.modal)return;
    if(S.cur&&S.cur.id){const fresh=S.kv.find(x=>x.id===S.cur.id);if(fresh&&(fresh.updatedAt||0)>(S.cur.updatedAt||0))S.cur=clone(fresh)}}draw()}

/* ---------- Ansichten ---------- */
function render(el,api){S.api=api;S.el=el;start();draw()}
function draw(){const el=S.el;if(!el)return;el.innerHTML=`<div class="kv">${S.v==='edit'?viewEdit():viewList()}</div>${S.modal?viewModal():''}`;bind()}

function viewList(){const q=norm(S.q);const rows=S.kv.slice().sort((a,b)=>String(b.nr).localeCompare(String(a.nr),'de',{numeric:true})||(b.updatedAt||0)-(a.updatedAt||0));
  const cnt=k=>rows.filter(r=>r.status===k).length;
  const list=rows.filter(r=>(S.f==='alle'||r.status===S.f)&&(!q||norm([r.nr,(r.kunde||{}).firma,(r.kunde||{}).knr,(r.kunde||{}).email,(r.kunde||{}).marke].join(' ')).includes(q)));
  const chip=(k,t,n)=>`<button type="button" class="kv-chip${S.f===k?' on':''}" data-f="${k}">${t}${n!==undefined?` <span>${n}</span>`:''}</button>`;
  return `<div class="kv-head"><div><div class="kv-eyebrow">Zertifikate &amp; Registrierung</div><h1>Kostenvoranschläge</h1></div><button type="button" class="kv-btn kv-gold" id="kvNew">+ Neuer Kostenvoranschlag</button></div>
  <section class="kv-card">
   <div class="kv-row-between"><div class="kv-chips">${chip('alle','Alle',rows.length)}${chip('entwurf','Entwurf',cnt('entwurf'))}${chip('gesendet','Gesendet',cnt('gesendet'))}${chip('angenommen','Angenommen',cnt('angenommen'))}${chip('abgelehnt','Abgelehnt',cnt('abgelehnt'))}</div>
   <label class="kv-search" for="kvQ"><span class="sr">Suchen</span><input id="kvQ" value="${esc(S.q)}" placeholder="Suchen: KV-Nummer, Firma, K-Nummer, E-Mail"></label></div>
   ${list.length?`<div class="kv-scroll"><table class="kv-table kv-list"><thead><tr><th>Nummer</th><th>Kunde</th><th>Datum</th><th class="r">Gesamt</th><th>Status</th><th>Gesendet</th></tr></thead><tbody>
   ${list.map(r=>{const s=summen(r),K=r.kunde||{},st=STAT[r.status]||STAT.entwurf,last=(r.sent||[]).slice(-1)[0];
     return `<tr tabindex="0" data-open="${esc(r.id)}"><td class="mono">${esc(r.nr||'—')}</td><td><b>${esc(K.firma||'—')}</b><small>${esc([K.knr,K.ort].filter(Boolean).join(' · '))}</small></td><td>${esc(deD(r.datum))}</td><td class="r mono">${eur(s.brutto)}</td><td><span class="kv-pill ${st.c}">${st.t}</span></td><td>${last?`${esc(deDT(last.at))}<small>${esc(last.kanal)}</small>`:'<span class="mut">–</span>'}</td></tr>`}).join('')}
   </tbody></table></div>`:`<div class="kv-empty"><h2>${rows.length?'Keine Treffer':'Noch keine Kostenvoranschläge'}</h2><p>${rows.length?'Suche oder Filter ändern.':'Mit „+ Neuer Kostenvoranschlag“ den ersten anlegen.'}</p></div>`}
  </section>`}

function field(k,label,o={}){const K=S.cur.kunde,id='kvk_'+k,dis=locked(S.cur)||o.ro?' disabled':'';const cls=o.span?` style="grid-column:span ${o.span}"`:'';const bad=S.err[k]?' kv-bad':'';
  if(o.opts)return `<label class="kv-f${bad}" for="${id}"${cls}><span${o.req?' class="req"':''}>${label}</span><select id="${id}" data-k="${k}"${dis}>${o.opts.map(x=>typeof x==='string'?`<option value="${esc(x)}"${K[k]===x?' selected':''}>${esc(x||'–')}</option>`:`<optgroup label="${esc(x.g)}">${x.o.map(y=>`<option${K[k]===y?' selected':''}>${esc(y)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  return `<label class="kv-f${bad}" for="${id}"${cls}><span${o.req?' class="req"':''}>${label}</span><input id="${id}" data-k="${k}" value="${esc(K[k])}"${o.ph?` placeholder="${esc(o.ph)}"`:''}${o.type?` type="${o.type}"`:''}${dis} autocomplete="off"></label>`}

function viewEdit(){const kv=S.cur,K=kv.kunde,lk=locked(kv),s=summen(kv),st=STAT[kv.status]||STAT.entwurf;
  const res=S.showRes&&!lk?searchResults():'';
  const warn=[s.st.warn,(kv.pos||[]).filter(p=>p.typ==='reg').reduce((a,p)=>a+(num(p.menge)||0),0)>10?'Mehr als 10 Produkte: Ab 10 Produkten gibt es ein individuelles Angebot – bitte mit der Geschäftsleitung abstimmen.':''].filter(Boolean);
  const last=(kv.sent||[]).slice(-1)[0];
  return `<div class="kv-head"><div><div class="kv-eyebrow"><button type="button" class="kv-link" id="kvBack">← Alle Kostenvoranschläge</button></div>
   <div class="kv-sub mono">${esc(kv.nr||'Neue Nummer beim Speichern')} · <span class="kv-pill ${st.c}">${st.t}</span></div><h1>${kv.nr?'Kostenvoranschlag':'Neuer Kostenvoranschlag'}</h1></div>
   <div class="kv-dates"><span>Datum: ${esc(deD(kv.datum))}</span><span>Gültig bis: ${esc(deD(kv.gueltig))}</span></div></div>
  ${lk?`<div class="kv-note">${kv.status==='gesendet'?`Gesendet ${last?esc(deDT(last.at))+' per '+esc(last.kanal)+(last.to?' an '+esc(last.to):''):''}. Gesendete Kostenvoranschläge werden nicht mehr geändert – für Änderungen „Als neuen Entwurf kopieren“.`:`Status: ${st.t}.`}
    <div class="kv-acts">${kv.status==='gesendet'?'<button type="button" class="kv-btn kv-sm" data-st="angenommen">Als angenommen markieren</button><button type="button" class="kv-btn kv-sm" data-st="abgelehnt">Als abgelehnt markieren</button>':'<button type="button" class="kv-btn kv-sm" data-st="gesendet">Zurück auf „Gesendet“</button>'}<button type="button" class="kv-btn kv-sm" id="kvCopy">Als neuen Entwurf kopieren</button></div></div>`:''}
  <section class="kv-card">
   <div class="kv-row-between"><h2>Kunde</h2>${lk?'':`<div class="kv-acts"><div class="kv-sbox"><label for="kvS" class="sr">Kunde suchen</label><input id="kvS" value="${esc(S.search)}" placeholder="Kunde suchen (Name, K-Nummer, E-Mail) …" autocomplete="off">${res}</div><button type="button" class="kv-btn kv-line" id="kvNeuK">+ Neuer Kunde</button></div>`}</div>
   <div class="kv-grid">
    ${field('knr','Kundennummer',{ro:1,ph:'wird beim Speichern vergeben'})}
    ${field('firma','Firma',{span:2,req:1})}
    ${field('rechtsform','Rechtsform / Gewerbe',{opts:RECHTSFORM})}
    ${field('anrede','Anrede',{opts:ANREDE})}
    ${field('vorname','Vorname')}
    ${field('nachname','Nachname')}
    ${field('position','Position')}
    ${field('strasse','Straße und Hausnummer',{span:2,req:1})}
    ${field('plz','PLZ',{req:1})}
    ${field('ort','Ort',{req:1})}
    ${field('land','Land',{req:1,opts:[{g:'Europäische Union',o:EU},{g:'Außerhalb der EU',o:NON_EU}]})}
    ${field('ust','USt-IdNr.',{ph:K.land&&K.land!=='Deutschland'?'Pflicht für Reverse Charge':''})}
    ${field('email','E-Mail',{type:'email'})}
    ${field('mobil','WhatsApp / Mobil',{type:'tel',ph:'+49 …'})}
    ${field('marke','Markenname des Kunden',{span:2})}
    ${field('notiz','Interne Notiz (nicht im PDF)',{span:2})}
   </div>
  </section>
  <section class="kv-card">
   <div class="kv-row-between"><h2>Positionen</h2>${lk?'':`<div class="kv-chips">${Object.entries(QUICK).map(([k,q])=>`<button type="button" class="kv-add${k==='frei'?' dark':''}" data-add="${k}">+ ${esc(q.label)}</button>`).join('')}</div>`}</div>
   ${(kv.pos||[]).length?`<div class="kv-scroll"><table class="kv-table kv-pos"><thead><tr><th class="w-pos">Pos.</th><th class="w-l">Leistung</th><th>Beschreibung</th><th class="w-p">Produkt</th><th class="w-m">Menge</th><th class="w-e">Einheit</th><th class="w-ep">Einzelpreis €</th><th class="w-g r">Gesamt €</th><th class="w-x"></th></tr></thead><tbody>
   ${s.pos.map((p,i)=>{const fx=p.typ==='reg',dis=lk?' disabled':'',bad=k=>S.err['p'+i+k]?' kv-bad':'';
     return `<tr${p.typ==='frei'?' class="frei"':''}><td class="mono pt">${i+1}</td>
     <td><input class="${bad('leistung')}" data-p="${i}" data-pf="leistung" value="${esc(p.leistung)}"${fx||lk?' disabled':''} aria-label="Leistung Position ${i+1}">${p.typ==='frei'?'<div class="kv-tag">freie Position</div>':fx?'<div class="kv-tag">Festpreis</div>':''}</td>
     <td><textarea rows="2" data-p="${i}" data-pf="beschreibung"${fx||lk?' disabled':''} aria-label="Beschreibung Position ${i+1}">${esc(p.beschreibung)}</textarea></td>
     <td><input data-p="${i}" data-pf="produkt" value="${esc(p.produkt)}" placeholder="${fx?'z. B. Oud Noir 50 ml':''}"${dis} aria-label="Produkt Position ${i+1}"></td>
     <td><input class="mono${bad('menge')}" inputmode="decimal" data-p="${i}" data-pf="menge" value="${esc(p.menge)}"${dis} aria-label="Menge Position ${i+1}"></td>
     <td><select data-p="${i}" data-pf="einheit"${dis} aria-label="Einheit Position ${i+1}"><option${p.einheit==='Produkt'?' selected':''}>Produkt</option><option${p.einheit==='Stück'?' selected':''}>Stück</option></select></td>
     <td><input class="mono r${bad('preis')}" inputmode="decimal" data-p="${i}" data-pf="preis" value="${esc(fx?dez(REG_PRICE):p.preis)}"${fx||lk?' disabled':''} placeholder="0,00" aria-label="Einzelpreis Position ${i+1}"></td>
     <td class="r mono pt b" data-g="${i}">${p.g===null?'–':dez(p.g)}</td>
     <td class="pt">${lk?'':`<button type="button" class="kv-x" data-rm="${i}" aria-label="Position ${i+1} entfernen">✕</button>`}</td></tr>`}).join('')}
   </tbody></table></div>`:`<div class="kv-empty sm"><p>Noch keine Positionen – oben eine Leistung hinzufügen.</p></div>`}
   <div class="kv-bottom">
    <label class="kv-f grow" for="kvHinweis"><span>Hinweis an den Kunden (erscheint im PDF)</span><textarea id="kvHinweis" rows="3"${lk?' disabled':''} placeholder="z. B. Bitte senden Sie uns für jedes Produkt die Namen der Duftöle und die gewünschte Füllmenge.">${esc(kv.hinweis)}</textarea></label>
    <div class="kv-sum" id="kvSum">${sumBox(s)}</div>
   </div>
   ${warn.length?`<div class="kv-warns">${warn.map(w=>`<div class="kv-warn"><b>!</b><span>${esc(w)}</span></div>`).join('')}</div>`:''}
  </section>
  ${Object.keys(S.err).length?`<div class="kv-warn bad"><b>✕</b><span>Bitte die rot markierten Felder ausfüllen.</span></div>`:''}
  <div class="kv-card kv-bar"><div class="mut">Bedingungen im PDF: Vorkasse · gültig ${GUELTIG_TAGE} Tage · Preise netto</div>
   <div class="kv-acts">${lk?'':`<button type="button" class="kv-btn kv-line2" id="kvSave"${S.busy?' disabled':''}>Entwurf speichern</button>`}
    <button type="button" class="kv-btn kv-line" id="kvPdf"${S.busy?' disabled':''}>PDF ansehen</button>
    <button type="button" class="kv-btn kv-gold" data-send="mail"${S.busy?' disabled':''}>${lk?'Erneut per E-Mail':'Per E-Mail senden'}</button>
    <button type="button" class="kv-btn kv-navy" data-send="wa"${S.busy?' disabled':''}>${lk?'Erneut per WhatsApp':'Per WhatsApp senden'}</button>
    ${!lk&&S.cur.id&&S.api.me&&S.api.me.admin?'<button type="button" class="kv-btn kv-del" id="kvDel">Löschen</button>':''}</div>
   ${S.busy?`<div class="kv-busy">${esc(S.busy)}</div>`:''}</div>`}

function sumBox(s){return `<div class="ln"><span>Summe netto</span><span class="mono">${eur(s.netto)}</span></div>
  <div class="ln mut"><span>${s.st.art==='de'?'zzgl. 19 % MwSt.':esc(s.st.label)}</span><span class="mono">${eur(s.mwst)}</span></div>
  <div class="ln tot"><span>Gesamt${s.st.art==='de'?' brutto':''}</span><span class="mono">${eur(s.brutto)}</span></div>
  <div class="kv-sumnote">${s.st.art==='rc'?'EU-Kunde mit USt-IdNr.: Reverse Charge, 0 % MwSt.':s.st.art==='ausland'?'Kunde außerhalb der EU: keine deutsche MwSt.':'Kunde in Deutschland oder ohne USt-IdNr.: 19 % MwSt.'}</div>`}

/* ---------- Kundensuche ---------- */
function allCustomers(){const out=S.kunden.map(k=>({...blankKunde(),...k,src:'kunden'}));
  const seen=new Set(out.map(k=>norm(k.firma)));
  try{(S.api.products()||[]).forEach(p=>{const k=p.kunde||{};if(!k.firma||seen.has(norm(k.firma)))return;seen.add(norm(k.firma));
    const m=String(k.ort||'').match(/^(\d{4,5})\s+(.+)$/);
    out.push({...blankKunde(),firma:k.firma,strasse:k.strasse||'',plz:m?m[1]:'',ort:m?m[2]:(k.ort||''),land:k.land||'Deutschland',email:k.email||'',mobil:k.telefon||'',ust:k.ust||'',marke:p.marke||'',src:'produkte'})})}catch(e){}
  return out}
function searchResults(){const q=norm(S.search);if(q.length<2)return'';
  const hits=allCustomers().filter(k=>norm([k.knr,k.firma,k.vorname,k.nachname,k.email,k.marke,k.ort].join(' ')).includes(q)).slice(0,8);
  return `<div class="kv-res" role="listbox">${hits.length?hits.map((k,i)=>`<button type="button" role="option" data-pick="${i}"><b>${esc(k.firma)}</b><small>${esc([k.knr||'ohne K-Nummer',[k.vorname,k.nachname].filter(Boolean).join(' '),k.email,k.ort].filter(Boolean).join(' · '))}</small></button>`).join(''):'<div class="none">Kein Kunde gefunden – „+ Neuer Kunde“ wählen.</div>'}</div>`}
function pickCustomer(i){const q=norm(S.search);const hits=allCustomers().filter(k=>norm([k.knr,k.firma,k.vorname,k.nachname,k.email,k.marke,k.ort].join(' ')).includes(q)).slice(0,8);const k=hits[i];if(!k)return;
  const K=blankKunde();KFIELDS.forEach(f=>{if(k[f]!==undefined)K[f]=k[f]});K.kid=k.src==='kunden'?k.kid:'';S.cur.kunde=K;S.search='';S.showRes=false;S.dirty=true;S.err={};draw()}

/* ---------- Bindungen ---------- */
function bind(){const el=S.el;
  if(S.v==='list'){$('#kvNew',el).onclick=()=>{S.cur=blankKV();S.v='edit';S.dirty=false;S.err={};S.search='';window.scrollTo(0,0);draw()};
    $$('[data-f]',el).forEach(b=>b.onclick=()=>{S.f=b.dataset.f;draw()});
    const q=$('#kvQ',el);q.oninput=()=>{S.q=q.value;const pos=q.selectionStart;draw();const n=$('#kvQ',S.el);n.focus();n.setSelectionRange(pos,pos)};
    $$('[data-open]',el).forEach(r=>{const go=()=>{const x=S.kv.find(k=>k.id===r.dataset.open);if(!x)return;S.cur=clone(x);S.v='edit';S.dirty=false;S.err={};window.scrollTo(0,0);draw()};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter')go()}});
    bindModal();return}
  const kv=S.cur;
  $('#kvBack',el).onclick=()=>{if(S.dirty&&!locked(kv)){askLeave();return}S.v='list';S.cur=null;draw()};
  $$('[data-k]',el).forEach(i=>{const ev=i.tagName==='SELECT'?'onchange':'oninput';i[ev]=()=>{kv.kunde[i.dataset.k]=i.value;S.dirty=true;if(S.err[i.dataset.k]){delete S.err[i.dataset.k];i.closest('.kv-f').classList.remove('kv-bad')}
    if(i.dataset.k==='land'||i.dataset.k==='ust')softDraw();}});
  const sI=$('#kvS',el);if(sI){sI.oninput=()=>{S.search=sI.value;S.showRes=true;const pos=sI.selectionStart;draw();const n=$('#kvS',S.el);n.focus();n.setSelectionRange(pos,pos)};
    sI.onkeydown=e=>{if(e.key==='Escape'){S.showRes=false;draw()}};$$('[data-pick]',el).forEach(b=>b.onclick=()=>pickCustomer(+b.dataset.pick))}
  const nk=$('#kvNeuK',el);if(nk)nk.onclick=()=>{S.cur.kunde=blankKunde();S.search='';S.showRes=false;S.dirty=true;S.err={};draw();const f=$('#kvk_firma',S.el);if(f)f.focus()};
  $$('[data-add]',el).forEach(b=>b.onclick=()=>{const q=QUICK[b.dataset.add];kv.pos.push({typ:b.dataset.add,leistung:q.leistung,beschreibung:q.beschreibung,produkt:'',menge:'1',einheit:q.einheit,preis:q.fix?String(REG_PRICE):''});S.dirty=true;draw();
    const rows=$$('.kv-pos tbody tr',S.el);const last=rows[rows.length-1];if(last){const f=last.querySelector(q.fix?'[data-pf="produkt"]':'[data-pf="leistung"]');if(f)f.focus()}});
  $$('[data-p]',el).forEach(i=>{const ev=i.tagName==='SELECT'?'onchange':'oninput';i[ev]=()=>{const p=kv.pos[+i.dataset.p];if(p.typ==='reg'&&/leistung|beschreibung|preis/.test(i.dataset.pf))return;p[i.dataset.pf]=i.value;S.dirty=true;
    const key='p'+i.dataset.p+i.dataset.pf;if(S.err[key]){delete S.err[key];i.classList.remove('kv-bad')}
    if(i.dataset.pf==='menge'||i.dataset.pf==='preis')updateSums()}});
  $$('[data-rm]',el).forEach(b=>b.onclick=()=>{kv.pos.splice(+b.dataset.rm,1);S.dirty=true;S.err={};draw()});
  const h=$('#kvHinweis',el);if(h)h.oninput=()=>{kv.hinweis=h.value;S.dirty=true};
  const sv=$('#kvSave',el);if(sv)sv.onclick=()=>save(true);
  $('#kvPdf',el).onclick=showPdf;
  $$('[data-send]',el).forEach(b=>b.onclick=()=>openSend(b.dataset.send));
  $$('[data-st]',el).forEach(b=>b.onclick=()=>setStatus(b.dataset.st));
  const cp=$('#kvCopy',el);if(cp)cp.onclick=copyKV;
  const dl=$('#kvDel',el);if(dl)dl.onclick=askDelete;
  document.addEventListener('click',outside,{once:true});
  bindModal()}
function outside(e){if(!S.showRes)return;if(e.target.closest&&e.target.closest('.kv-sbox'))return;S.showRes=false;if(S.v==='edit')draw()}
let softT;function softDraw(){clearTimeout(softT);softT=setTimeout(()=>{const ae=document.activeElement,id=ae&&ae.id;draw();if(id){const n=document.getElementById(id);if(n){n.focus();if(n.setSelectionRange&&n.type!=='email')try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}},500)}
function updateSums(){const s=summen(S.cur);s.pos.forEach((p,i)=>{const c=$(`[data-g="${i}"]`,S.el);if(c)c.textContent=p.g===null?'–':dez(p.g)});const b=$('#kvSum',S.el);if(b)b.innerHTML=sumBox(s)}

/* ---------- Prüfen und Speichern ---------- */
function validate(forSend){const kv=S.cur,K=kv.kunde,E={};
  ['firma','strasse','plz','ort','land'].forEach(k=>{if(!String(K[k]||'').trim())E[k]=1});
  if(!(kv.pos||[]).length){S.api.toast('Bitte mindestens eine Position hinzufügen.');return false}
  kv.pos.forEach((p,i)=>{if(!String(p.leistung||'').trim())E['p'+i+'leistung']=1;const m=num(p.menge);if(m===null||m<=0)E['p'+i+'menge']=1;
    if(p.typ!=='reg'){const e=num(p.preis);if(e===null||e<=0)E['p'+i+'preis']=1}});
  if(forSend==='mail'&&!mailOk(K.email))E.email=1;
  if(forSend==='wa'&&waNumber(K.mobil).length<8)E.mobil=1;
  S.err=E;if(Object.keys(E).length){draw();const f=S.el.querySelector('.kv-bad input,.kv-bad select,input.kv-bad');if(f)f.focus();
    if(E.email&&forSend==='mail')S.api.toast('Bitte eine gültige E-Mail-Adresse eintragen.');else if(E.mobil&&forSend==='wa')S.api.toast('Bitte eine WhatsApp-/Mobilnummer eintragen.');else S.api.toast('Bitte die rot markierten Felder ausfüllen.');return false}
  return true}
async function saveKunde(){const K=S.cur.kunde;const data={};KFIELDS.forEach(f=>data[f]=String(K[f]??'').trim());
  if(!data.knr)data.knr=await S.api.call('kunde_seq',{});
  data.updatedAt=Date.now();const db=S.api.db;
  if(K.kid){const old=S.kunden.find(k=>k.kid===K.kid)||{};await db.collection('kunden').doc(K.kid).set({...old,...data,kid:undefined,createdAt:old.createdAt||Date.now()})}
  else{const r=await db.collection('kunden').add({...data,createdAt:Date.now()});K.kid=r.id}
  K.knr=data.knr}
async function save(user){const kv=S.cur;if(locked(kv)&&user)return true;
  if(!String(kv.kunde.firma||'').trim()){S.err={firma:1};draw();S.api.toast('Bitte zuerst die Firma eintragen.');return false}
  S.busy='Wird gespeichert…';draw();
  try{if(!kv.nr)kv.nr=await S.api.call('kv_seq',{});
    await saveKunde();
    kv.pos.forEach(p=>{if(p.typ==='reg'){p.preis=String(REG_PRICE);p.leistung=QUICK.reg.leistung;p.beschreibung=QUICK.reg.beschreibung}});
    kv.updatedAt=Date.now();const data=clone(kv);delete data.id;data.summe=summen(kv).brutto;
    if(kv.id)await S.api.db.collection('kv').doc(kv.id).set(data);else{const r=await S.api.db.collection('kv').add(data);kv.id=r.id}
    S.dirty=false;S.busy='';draw();if(user)S.api.toast('Entwurf gespeichert · '+kv.nr);return true}
  catch(e){S.busy='';draw();S.api.toast(errMsg(e,'Speichern fehlgeschlagen'));return false}}
function errMsg(e,fb){const m=e&&(e.message||e.raw)||'';if(/Unbekannte Aktion|Bereich unbekannt/.test(m))return'Der Server ist noch nicht auf dem neuesten Stand – bitte die Geschäftsleitung informieren.';return m||fb}
async function setStatus(st){const kv=S.cur;kv.status=st;kv.updatedAt=Date.now();S.busy='Wird gespeichert…';draw();
  try{const d=clone(kv);delete d.id;await S.api.db.collection('kv').doc(kv.id).set(d);S.busy='';S.api.toast('Status: '+STAT[st].t);draw()}catch(e){S.busy='';draw();S.api.toast(errMsg(e,'Fehler'))}}
function copyKV(){const o=S.cur,n=blankKV();n.kunde=clone(o.kunde);n.pos=clone(o.pos);n.hinweis=o.hinweis;S.cur=n;S.dirty=true;S.err={};window.scrollTo(0,0);draw();S.api.toast('Neuer Entwurf aus '+o.nr+' – Nummer wird beim Speichern vergeben')}
function askLeave(){S.modal={t:'leave'};draw()}
function askDelete(){S.modal={t:'del'};draw()}
function refreshDates(){const kv=S.cur;if(kv.status==='entwurf'){const d=iso();if(kv.datum!==d){kv.datum=d;kv.gueltig=addDays(d,GUELTIG_TAGE)}}}

/* ---------- PDF ---------- */
const FONTS={};
async function font(name){if(FONTS[name])return FONTS[name];const r=await fetch('fonts/'+name,{cache:'force-cache'});if(!r.ok)throw new Error('Schrift fehlt');const u=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return FONTS[name]=btoa(s)}
async function makePdf(kv){if(!window.jspdf)throw new Error('PDF-Bibliothek nicht geladen – App neu laden.');
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4',compress:true});
  let F={r:'helvetica',m:'helvetica',logo:'times'},Fs={r:'normal',m:'bold',logo:'bold'};
  try{const [a,b,c]=await Promise.all([font('Ubuntu-Regular.ttf'),font('Ubuntu-Medium.ttf'),font('CormorantGaramond-SemiBold.ttf')]);
    doc.addFileToVFS('Ubuntu-Regular.ttf',a);doc.addFont('Ubuntu-Regular.ttf','Ubuntu','normal');
    doc.addFileToVFS('Ubuntu-Medium.ttf',b);doc.addFont('Ubuntu-Medium.ttf','UbuntuMedium','normal');
    doc.addFileToVFS('Cormorant.ttf',c);doc.addFont('Cormorant.ttf','Cormorant','normal');F={r:'Ubuntu',m:'UbuntuMedium',logo:'Cormorant'};Fs={r:'normal',m:'normal',logo:'normal'}}catch(e){}
  const NAVY=[31,36,51],GOLD=[217,191,122],GOLDM=[161,145,101],ACC=[184,150,62],INK=[31,36,51],TXT=[58,63,78],MUT=[107,112,128],FAINT=[138,143,156],LINE=[231,225,211],LINE2=[239,234,224],CREAM=[253,247,235];
  const PW=210,PH=297,M=17,W=PW-2*M,R=PW-M,PT=0.3528;
  const set=(f,sz,col)=>{doc.setFont(F[f],Fs[f]);doc.setFontSize(sz);doc.setTextColor(...col)};
  const lh=(pt,f)=>pt*PT*f;
  const s=summen(kv),K=kv.kunde||{},nr=kv.nr||'Entwurf';
  const spaced=(t,x,y,cs)=>{doc.setCharSpace(cs);const w=doc.getTextWidth(t)+cs*(t.length-1);doc.text(t,x-w/2,y);doc.setCharSpace(0)};
  const band=full=>{doc.setFillColor(...NAVY);if(full){doc.rect(0,0,PW,29,'F');set('logo',25.5,GOLD);spaced('FRAGRANCE HUB',PW/2,15.6,0.72);set('r',8.25,GOLDM);spaced('GERMANY',PW/2,22.4,1.8)}
    else{doc.rect(0,0,PW,12,'F');set('logo',13,GOLD);spaced('FRAGRANCE HUB',PW/2,7.1,0.37);set('r',7,GOLDM);doc.text(nr,R,7.3,{align:'right'})}};
  const footer=()=>{const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(...LINE);doc.setLineWidth(0.26);doc.line(M,PH-14,R,PH-14);set('r',7.1,FAINT);
    doc.text(`${FIRMA.name} · ${FIRMA.strasse} · ${FIRMA.ort}`,M,PH-9.6);doc.text(`Zahlung per Vorkasse · Preise netto zzgl. MwSt. · USt-IdNr. ${FIRMA.ust}`,R,PH-9.6,{align:'right'});
    if(n>1)doc.text(`Seite ${i} von ${n}`,PW/2,PH-5.6,{align:'center'})}};
  const LIMIT=PH-18;let y;
  const need=h=>{if(y+h>LIMIT){doc.addPage();band(false);y=22;return true}return false};
  band(true);y=29+10.6;
  // Für / Nummer
  const anrede=K.anrede&&K.nachname?`${K.anrede} ${[K.vorname,K.nachname].filter(Boolean).join(' ')}`:[K.vorname,K.nachname].filter(Boolean).join(' ');
  const left=[K.firma,anrede,[K.strasse].filter(Boolean).join(''),[K.plz,K.ort].filter(Boolean).join(' '),K.land].filter(x=>String(x||'').trim());
  if(K.ust&&K.land!=='Deutschland')left.push('USt-IdNr. '+K.ust);
  set('r',8.25,MUT);doc.text('Für',M,y);doc.text('Kostenvoranschlag',R,y,{align:'right'});
  let yl=y+5.6;left.forEach((t,i)=>{set(i?'r':'m',i?9.4:10.5,INK);const ls=doc.splitTextToSize(String(t),W/2-4);ls.forEach(l=>{doc.text(l,M,yl);yl+=5.45})});
  let yr=y+5.6;set('m',10.5,INK);doc.text(nr,R,yr,{align:'right'});yr+=5.45;set('r',9.4,INK);doc.text('vom '+deD(kv.datum),R,yr,{align:'right'});yr+=5.45;doc.text('gültig bis '+deD(kv.gueltig),R,yr,{align:'right'});yr+=5.45;
  y=Math.max(yl,yr)+4.5;
  // Anschreiben
  set('m',16.5,INK);doc.text('Ihr Kostenvoranschlag',M,y+3);y+=10.5;
  const gruss=K.anrede==='Frau'&&K.nachname?`Sehr geehrte Frau ${K.nachname},`:K.anrede==='Herr'&&K.nachname?`Sehr geehrter Herr ${K.nachname},`:'Sehr geehrte Damen und Herren,';
  const types=new Set((kv.pos||[]).map(p=>p.typ));const marke=K.marke?` der Marke ${K.marke}`:'';
  const intro=types.has('reg')?`vielen Dank für Ihr Vertrauen. Wir übernehmen die kosmetische Registrierung Ihrer Produkte${marke} – vollständig und aus einer Hand. Hier ist unser Angebot:`
    :(types.has('cpsr')||types.has('cpnp')||types.has('etikett'))?`vielen Dank für Ihr Vertrauen. Gerne unterstützen wir Sie bei der kosmetischen Registrierung Ihrer Produkte${marke}. Hier ist unser Angebot:`
    :'vielen Dank für Ihre Anfrage. Hier ist unser Angebot:';
  set('r',9.4,TXT);[gruss,...doc.splitTextToSize(intro,W)].forEach(l=>{doc.text(l,M,y);y+=5.6});y+=4;
  // Tabelle
  const cM=15.9,cP=26.4,xM=R-cP-cM/2-1,wL=W-cM-cP-4;
  const head=()=>{set('r',8.25,MUT);doc.text('Leistung',M,y);doc.text('Menge',xM,y,{align:'center'});doc.text('Preis',R,y,{align:'right'});y+=2.6;doc.setDrawColor(...LINE);doc.setLineWidth(0.26);doc.line(M,y,R,y)};
  head();
  s.pos.forEach(p=>{const title=[p.leistung,p.produkt].map(x=>String(x||'').trim()).filter(Boolean).join(' – ');
    set('m',10.1,INK);const tl=doc.splitTextToSize(title,wL);set('r',9.4,MUT);const dl=p.beschreibung?doc.splitTextToSize(String(p.beschreibung),wL):[];
    const each=(p.m||0)!==1;const h=3.7+tl.length*4.7+(dl.length?1:0)+dl.length*4.4+3.4+(each?0:0);
    if(need(h+1)){head()}
    let yy=y+3.7+3.3;set('m',10.1,INK);tl.forEach(l=>{doc.text(l,M,yy);yy+=4.7});
    set('r',9.4,INK);doc.text(qty(p.menge)+(p.einheit==='Stück'?' Stk.':''),xM,y+3.7+3.3,{align:'center'});doc.text(eur(p.g),R,y+3.7+3.3,{align:'right'});
    if(each){set('r',8,MUT);doc.text('je '+eur(p.e),R,y+3.7+3.3+4.4,{align:'right'})}
    if(dl.length){yy+=1;set('r',9.4,MUT);dl.forEach(l=>{doc.text(l,M,yy-0.4);yy+=4.4})}
    y+=h;doc.setDrawColor(...LINE2);doc.setLineWidth(0.26);doc.line(M,y,R,y)});
  // Summen
  const tW=71.4,tX=R-tW;need(30);y+=6;
  set('r',9.4,TXT);doc.text('Summe netto',tX,y);doc.text(eur(s.netto),R,y,{align:'right'});y+=6;
  doc.text(s.st.art==='de'?'MwSt. 19 %':s.st.art==='rc'?'MwSt. 0 % (Reverse Charge)':'MwSt. 0 %',tX,y);doc.text(eur(s.mwst),R,y,{align:'right'});y+=3.6;
  doc.setFillColor(...CREAM);doc.roundedRect(tX,y,tW,10.5,2.1,2.1,'F');set('m',12,INK);doc.text('Gesamt',tX+3.7,y+6.9);doc.text(eur(s.brutto),R-3.7,y+6.9,{align:'right'});y+=10.5;
  if(s.st.pdf){y+=5;set('r',8.6,TXT);const tl=[s.st.pdf.replace(/\.?$/,'.')];if(s.st.art==='rc'&&K.ust)tl.push(`USt-IdNr. des Leistungsempfängers: ${K.ust}`);tl.flatMap(t=>doc.splitTextToSize(t,W)).forEach(l=>{doc.text(l,R,y,{align:'right'});y+=4.3});y-=4.3}
  // Hinweis
  if(String(kv.hinweis||'').trim()){set('r',9.4,TXT);const hl=doc.splitTextToSize(String(kv.hinweis).trim(),W-8);const hh=6+4.6+hl.length*5+3;y+=8;if(need(hh))y+=2;
    doc.setDrawColor(...LINE);doc.setLineWidth(0.26);doc.roundedRect(M,y,W,hh,2.6,2.6,'S');set('m',9.4,INK);doc.text('Hinweis',M+4,y+6);set('r',9.4,TXT);let yy=y+11;hl.forEach(l=>{doc.text(l,M+4,yy);yy+=5});y+=hh}
  // So geht es weiter
  const steps=['Sie bestätigen das Angebot kurz per E-Mail oder WhatsApp.','Sie erhalten die Rechnung und senden uns Ihre Unterlagen.','Nach Zahlungseingang ist alles in 2–3 Wochen erledigt.'];
  const g=3.7,bw=(W-2*g)/3;set('r',9.4,TXT);const sl=steps.map(t=>doc.splitTextToSize(t,bw-7.4));const bh=3.7+5+Math.max(...sl.map(x=>x.length))*5.4+2.6;
  y+=9;need(3.4+bh+8+12);
  set('m',10.5,INK);doc.text('So geht es weiter',M,y);y+=3.4;
  sl.forEach((ls,i)=>{const x=M+i*(bw+g);doc.setDrawColor(...LINE);doc.setLineWidth(0.26);doc.roundedRect(x,y,bw,bh,2.6,2.6,'S');set('m',9.4,ACC);doc.text(String(i+1),x+3.7,y+3.7+3.4);
    set('r',9.4,TXT);let yy=y+3.7+3.4+5.2;ls.forEach(l=>{doc.text(l,x+3.7,yy);yy+=5.4})});y+=bh;
  // Gruß und Kontakt (unten auf der letzten Seite)
  if(y+8+12>LIMIT){doc.addPage();band(false);y=22}
  const gy=Math.max(y+8,LIMIT-12);set('r',9.4,TXT);doc.text('Bei Fragen sind wir gerne persönlich für Sie da.',M,gy);doc.text('Mit freundlichen Grüßen',M,gy+5.6);
  set('m',9.4,INK);doc.text(FIRMA.name,M,gy+11.2);const nw=doc.getTextWidth(FIRMA.name);set('r',9.4,TXT);doc.text(' · '+FIRMA.bereich,M+nw,gy+11.2);
  set('m',9,INK);doc.text(FIRMA.tel,R,gy,{align:'right'});set('r',9,INK);doc.text(FIRMA.mail,R,gy+5.6,{align:'right'});set('r',9,MUT);doc.text(FIRMA.zeit,R,gy+11.2,{align:'right'});
  footer();
  doc.setProperties({title:`Kostenvoranschlag ${nr}`,subject:`Kostenvoranschlag ${nr} – ${FIRMA.name}`,author:FIRMA.name,creator:FIRMA.name});
  return{blob:doc.output('blob'),fn:`Kostenvoranschlag_${nr}.pdf`}}
async function showPdf(){const kv=S.cur;if(!locked(kv)){if(!validate())return;refreshDates();if(!await save(false))return}
  S.busy='PDF wird erstellt…';draw();const w=window.open('','_blank');
  try{const {blob,fn}=await makePdf(kv);const u=URL.createObjectURL(blob);if(w&&!w.closed){w.location.href=u}else{const a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove()}setTimeout(()=>URL.revokeObjectURL(u),120000)}
  catch(e){if(w)w.close();S.api.toast(e.message||'PDF konnte nicht erstellt werden')}S.busy='';draw()}

/* ---------- Senden ---------- */
function defaultText(kv){const K=kv.kunde||{};const hi=K.anrede==='Frau'&&K.nachname?`Guten Tag Frau ${K.nachname},`:K.anrede==='Herr'&&K.nachname?`Guten Tag Herr ${K.nachname},`:'Guten Tag,';
  return `${hi}\n\nanbei erhalten Sie unseren Kostenvoranschlag ${kv.nr||'KV-…'} für die Registrierung Ihrer Produkte. Er ist ${GUELTIG_TAGE} Tage gültig. Bei Fragen sind wir gerne für Sie da.\n\nMit freundlichen Grüßen\n${FIRMA.name} – ${FIRMA.bereich}\n${FIRMA.tel} · ${FIRMA.mail}`}
async function openSend(kanal){const kv=S.cur;if(!validate(kanal))return;if(!locked(kv)){refreshDates();if(!await save(false))return}
  S.modal={t:'send',kanal,text:defaultText(kv),step:'form',to:kanal==='wa'?kv.kunde.mobil:kv.kunde.email};draw();const t=$('#kvMsg');if(t)t.focus()}
function viewModal(){const m=S.modal,kv=S.cur;
  if(m.t==='leave')return modalWrap('Änderungen nicht gespeichert',`<p>Der Kostenvoranschlag hat ungespeicherte Änderungen.</p>`,`<button type="button" class="kv-btn kv-line2" data-m="drop">Verwerfen</button><button type="button" class="kv-btn kv-gold" data-m="savelv">Speichern</button>`);
  if(m.t==='del')return modalWrap('Entwurf löschen?',`<p>${esc(kv.nr||'Dieser Entwurf')} wird endgültig gelöscht.</p>`,`<button type="button" class="kv-btn kv-line2" data-m="close">Abbrechen</button><button type="button" class="kv-btn kv-del" data-m="delok">Löschen</button>`);
  const K=kv.kunde,wa=m.kanal==='wa',fn=`Kostenvoranschlag_${kv.nr}.pdf`;
  if(m.step==='wa-done')return modalWrap('WhatsApp ist geöffnet',`<ol class="kv-ol"><li>Die PDF-Datei <b>${esc(fn)}</b> wurde heruntergeladen.</li><li>In WhatsApp ist der Chat mit ${esc(K.firma)} (${esc(K.mobil)}) und der Text geöffnet.</li><li>Dort auf die Büroklammer klicken, die PDF aus „Downloads“ anhängen und senden.</li></ol>
    <p class="mut">Erst nach dem Senden bestätigen – dann steht der Kostenvoranschlag auf „Gesendet“.</p>`,`<button type="button" class="kv-btn kv-line2" data-m="close">Noch nicht gesendet</button><button type="button" class="kv-btn kv-line" data-m="waagain">WhatsApp erneut öffnen</button><button type="button" class="kv-btn kv-gold" data-m="wasent">Ist gesendet</button>`);
  return modalWrap('Kostenvoranschlag senden',`<div class="kv-tabs" role="tablist"><button type="button" role="tab" class="${wa?'on':''}" data-m="towa">WhatsApp</button><button type="button" role="tab" class="${wa?'':'on'}" data-m="tomail">E-Mail</button></div>
    <label class="kv-f"><span>${wa?'An (WhatsApp)':'An (E-Mail)'}</span><input id="kvTo" value="${esc(m.to??(wa?K.mobil:K.email))}" ${wa?'type="tel"':'type="email"'}></label>
    ${wa?'':`<label class="kv-f"><span>Betreff</span><input value="${esc(`Ihr Kostenvoranschlag ${kv.nr} – ${FIRMA.name}`)}" disabled></label>`}
    <label class="kv-f"><span>Nachricht</span><textarea id="kvMsg" rows="8">${esc(m.text)}</textarea></label>
    <div class="kv-file"><div class="ic">PDF</div><div><div>${esc(fn)}</div><small>${wa?'wird heruntergeladen – in WhatsApp anhängen':'wird als Datei angehängt'}</small></div></div>
    <p class="kv-small">${wa?'Öffnet WhatsApp Web mit dem Chat und dem Text. Gesendet wird von der Nummer, mit der WhatsApp Web auf diesem Computer verbunden ist.':`Absender info@fragranceshub.de, Antworten gehen an ${FIRMA.mail}. Nach dem Senden steht der Kostenvoranschlag auf „Gesendet“ mit Datum und Kanal.`}</p>`,
    `<button type="button" class="kv-btn kv-line2" data-m="close">Abbrechen</button><button type="button" class="kv-btn kv-gold" data-m="go"${S.busy?' disabled':''}>${S.busy?esc(S.busy):wa?'WhatsApp öffnen':'Jetzt senden'}</button>`)}
function modalWrap(t,body,foot){return `<div class="kv-ov" role="dialog" aria-modal="true" aria-labelledby="kvMt"><div class="kv-modal"><div class="kv-row-between"><h2 id="kvMt">${esc(t)}</h2><button type="button" class="kv-x2" data-m="close" aria-label="Schließen">✕</button></div>${body}<div class="kv-mfoot">${foot}</div></div></div>`}
function bindModal(){const m=S.modal;if(!m)return;const ov=$('.kv-ov',S.el);
  const keep=()=>{const t=$('#kvMsg',S.el);if(t)m.text=t.value;const to=$('#kvTo',S.el);if(to)m.to=to.value};
  ov.onkeydown=e=>{if(e.key==='Escape'){S.modal=null;draw()}};
  const mt=$('#kvMsg',ov);if(mt)mt.oninput=()=>{m.text=mt.value};const mto=$('#kvTo',ov);if(mto)mto.oninput=()=>{m.to=mto.value};
  $$('[data-m]',ov).forEach(b=>b.onclick=async()=>{const a=b.dataset.m;keep();
    if(a==='close'){S.modal=null;draw();return}
    if(a==='drop'){S.modal=null;S.dirty=false;S.v='list';S.cur=null;draw();return}
    if(a==='savelv'){S.modal=null;if(await save(true)){S.v='list';S.cur=null;draw()}return}
    if(a==='delok'){S.modal=null;try{await S.api.db.collection('kv').doc(S.cur.id).delete();S.v='list';S.cur=null;S.api.toast('Entwurf gelöscht')}catch(e){S.api.toast(errMsg(e,'Löschen fehlgeschlagen'))}draw();return}
    if(a==='towa'||a==='tomail'){m.kanal=a==='towa'?'wa':'mail';m.to=m.kanal==='wa'?S.cur.kunde.mobil:S.cur.kunde.email;if(m.kanal==='wa'&&waNumber(S.cur.kunde.mobil).length<8){S.api.toast('Keine WhatsApp-Nummer beim Kunden.')}if(m.kanal==='mail'&&!mailOk(S.cur.kunde.email)){S.api.toast('Keine E-Mail-Adresse beim Kunden.')}draw();return}
    if(a==='go'){if(m.kanal==='wa')await sendWa(m);else await sendMail(m);return}
    if(a==='waagain'){openWa(m);return}
    if(a==='wasent'){await markSent('WhatsApp',m.to||S.cur.kunde.mobil);S.modal=null;draw();S.api.toast('Als gesendet gespeichert (WhatsApp)');return}})}
async function sendMail(m){const kv=S.cur,to=String(m.to||'').trim();if(!mailOk(to)){S.api.toast('E-Mail-Adresse prüfen.');return}if(!String(m.text||'').trim()){S.api.toast('Die Nachricht ist leer.');return}
  S.busy='Wird gesendet…';draw();
  try{const {blob}=await makePdf(kv);const b=await b64(blob);await S.api.call('kv_mail',{to,nr:kv.nr,text:m.text,pdf:b},1);
    await markSent('E-Mail',to);S.modal=null;S.busy='';draw();S.api.toast('Per E-Mail gesendet an '+to)}
  catch(e){S.busy='';draw();S.api.toast(errMsg(e,'Senden fehlgeschlagen'))}}
function openWa(m){const n=waNumber(m.to);const u='https://web.whatsapp.com/send?phone='+n+'&text='+encodeURIComponent(m.text||'');const w=window.open(u,'fhm-whatsapp');if(!w)location.href=u}
async function sendWa(m){const kv=S.cur;if(waNumber(m.to).length<8){S.api.toast('WhatsApp-Nummer prüfen.');return}
  S.busy='PDF wird erstellt…';draw();
  try{const {blob,fn}=await makePdf(kv);const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
    openWa(m);m.step='wa-done';S.busy='';draw()}
  catch(e){S.busy='';draw();S.api.toast(e.message||'PDF konnte nicht erstellt werden')}}
async function markSent(kanal,to){const kv=S.cur;kv.sent=(kv.sent||[]).concat([{at:Date.now(),kanal,to:String(to||'')}]);if(kv.status==='entwurf')kv.status='gesendet';kv.updatedAt=Date.now();
  const d=clone(kv);delete d.id;d.summe=summen(kv).brutto;try{await S.api.db.collection('kv').doc(kv.id).set(d);S.dirty=false}catch(e){S.api.toast(errMsg(e,'Status konnte nicht gespeichert werden'))}}
async function b64(blob){const u=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}

/* von der Kundenliste aus: neuen KV für einen Kunden anlegen oder einen bestehenden öffnen */
function newFor(k){const K=blankKunde();KFIELDS.forEach(f=>{if(k&&k[f]!==undefined)K[f]=k[f]});K.kid=k&&k.kid||'';S.cur=blankKV();S.cur.kunde=K;S.v='edit';S.dirty=true;S.err={};S.search='';S.modal=null}
function openId(id){const x=S.kv.find(k=>k.id===id);if(!x)return false;S.cur=clone(x);S.v='edit';S.dirty=false;S.err={};S.modal=null;return true}
function toList(){S.v='list';S.cur=null;S.modal=null}
window.FHKV={render,makePdf,summen,steuer,newFor,openId,toList,_state:S,
  lib:{FIRMA,EU,NON_EU,RECHTSFORM,ANREDE,KFIELDS,STAT,blankKunde,esc,norm,deD,deDT,iso,digits,mailOk,waNumber,font,b64,clone}};
})();
