'use strict';
const byId=id=>document.getElementById(id);
const menu=byId('menu-toggle'), links=byId('nav-links');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');
}
menu.hidden=false;
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
});
document.addEventListener('click',event=>{if(!menu.contains(event.target)) setMenu(false)});
document.addEventListener('focusin',event=>{if(!event.target.closest('.navigation')) setMenu(false)});
function updateLocation(){
  for(const a of links.children){
    if(location.hash===a.hash) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  const dest=byId(location.hash.slice(1));
  if(!dest) return;
  if(dest.tagName==='DETAILS') dest.open=true;
  const container=dest.closest('details');
  if(container) container.open=true;
}
window.addEventListener('hashchange',updateLocation);
updateLocation();
function saveFile(blob,name){
 const isDemo=name==='Bungalow-Demo.png';
 showPicture(URL.createObjectURL(blob),name,isDemo?'Dein Baufortschritt':'Deine Wunschkarte',isDemo?'Deine kostenlose Bungalow-Demo mit Hinweis auf den Spielstand.':'Deine persönliche Karte für Emily.',blob);
}

try{window.BungalowDemo({byId,saveFile})}catch{byId('demo-desc').textContent='Der Hausbau konnte nicht gestartet werden. Bitte lade die Seite erneut.'}

const HausCore = Object.freeze({
 cents(value,allowZero=false){const v=String(value).trim().replace(',','.');if(!/^\d+(?:\.\d{1,2})?$/.test(v))throw new Error('Bitte einen gültigen Eurobetrag mit höchstens zwei Nachkommastellen eingeben.');const [whole,fraction='']=v.split('.');const n=Number(whole)*100+Number(fraction.padEnd(2,'0'));if(!Number.isSafeInteger(n)||n<(allowZero?0:100)||n>10000000000)throw new Error('Betrag außerhalb des zulässigen Bereichs.');return n;},
 stones(cents){return Number.isSafeInteger(cents)&&cents>=0?Math.floor(cents/100):null;},
 paypal(cents){if(!Number.isSafeInteger(cents)||cents<100||cents>1000000)throw new Error('Bitte 1 bis 10.000 Euro wählen.');return 'https://paypal.me/bernhardhuettel/'+(cents/100).toFixed(2)+'EUR';},
 nextTotal(total,previous,next){if(![total,previous,next].every(n=>Number.isSafeInteger(n)&&n>=0)||total-previous+next<0)throw new Error('Ungültiger Gesamtstand.');return total-previous+next;},
 page(total,page,size=100){const max=Math.max(1,Math.ceil(total/size));const current=Math.max(0,Math.min(page,max-1));return {page:current,pages:max,start:current*size+1,end:Math.min(total,(current+1)*size)};}
});

const CONFIG = {
 paymentsEnabled: true,
 // Fail-closed: Der Hauptschalter allein genügt nicht. Jeden Punkt erst nach tatsächlicher Prüfung auf true setzen.
 startChecks: {
  operatorAndContactReady: true,
  privacyAndServicesVerified: false, // Firebase-Vertragsklärung bleibt offen; keine öffentliche Lesefreigabe.
  paymentRecipientVerified: true, // Öffentliches PayPal.Me-Profil am 04.11.2026 geprüft; keine Kontofreigabe durch PayPal behauptet.
  paymentDisclosureReady: true,
  privateReconciliationTested: true
 },
 paypalBase: 'https://paypal.me/bernhardhuettel',
 projectUrl: 'https://einhaus-vielenamen.github.io/',

 // Nur abgeglichene Werte eintragen; null bedeutet unbekannt, nicht null Euro.
 confirmedAmount: null,
 confirmedSupporters: null,
 updatedAt: null,
 // Nur mit dokumentierter Zustimmung; Beispiel: {name:'Vorname',message:'Guter Wunsch',consent:true}
 publicNames: [],
 // Optionaler Lesezugriff auf eine gesonderte, bereinigte öffentliche Firebase-Sammlung.
 firebaseEnabled: true,
 firebaseProject: 'hausprojekt-4aa29'
};
const PAYMENT_REQUIREMENTS = Object.freeze(['operatorAndContactReady','paymentRecipientVerified','paymentDisclosureReady','privateReconciliationTested']);
function evaluatePaymentStart(paymentsEnabled,checks={}){const missing=PAYMENT_REQUIREMENTS.filter(key=>checks[key]!==true);return Object.freeze({active:paymentsEnabled===true&&missing.length===0,missing:Object.freeze(missing)});}
const PAYMENT_STATE=evaluatePaymentStart(CONFIG.paymentsEnabled,CONFIG.startChecks);
const PAYMENTS_ACTIVE=PAYMENT_STATE.active;
const FIREBASE_REQUIREMENT='privacyAndServicesVerified';
function evaluateFirebaseStart(firebaseEnabled,checks={}){return Object.freeze({active:firebaseEnabled===true&&checks[FIREBASE_REQUIREMENT]===true,missing:checks[FIREBASE_REQUIREMENT]===true?Object.freeze([]):Object.freeze([FIREBASE_REQUIREMENT])});}
const FIREBASE_STATE=evaluateFirebaseStart(CONFIG.firebaseEnabled,CONFIG.startChecks);
const FIREBASE_ACTIVE=FIREBASE_STATE.active;
const SUPPORT_POLICY = 'Du unterstützt mit einer freiwilligen, unentgeltlichen Zuwendung Bernhard Hüttel für das hier beschriebene private Familienvorhaben. Rechtlicher Empfänger ist Bernhard Hüttel; es handelt sich nicht um eine unmittelbare Schenkung an Emily. Die Beiträge sind zunächst für zusätzliches Eigenkapital für ein eigenes Familienzuhause vorgesehen. Objekt, Kaufzeitpunkt und Gesamtkosten stehen noch nicht fest. Geben wir den Hauswunsch dauerhaft auf, werden die dafür noch verfügbaren Beiträge als zweckgebundene Rücklage zugunsten Emilys geführt, insbesondere für ihre Ausbildung und ihren Start ins Erwachsenenleben. Über diesen Wechsel und die weitere Verwendung informieren wir auf dieser Website. Diese Rücklage bedeutet noch keine automatische Eigentumsübertragung an Emily. Eine freiwillige Rückzahlung allein wegen einer kleinen Gesamtsumme, einer Verzögerung oder dieses vorab beschriebenen Zweckwechsels ist nicht vorgesehen. Gesetzliche Ansprüche, insbesondere auf Rückzahlung, bleiben unberührt. Es werden keine Produkte, Werbeplätze, Eigentumsanteile oder Gravuren verkauft. Zahlungsgebühren können den verfügbaren Betrag mindern; der öffentliche Zähler zeigt bestätigte Beiträge vor Gebühren und abzüglich erfasster Rückzahlungen.';
const POLICY_VERSION = 'emily-zweck-2026-10-05-v2';

const $=byId;
const euro=value=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(value);
const mode='live';
const allowPayment=mode==='live' && PAYMENTS_ACTIVE;
const showChoice=mode==='preview'||allowPayment;
$('payment-mode-note').hidden=showChoice;
$('live-payment-controls').hidden=!showChoice;
$('bank-transfer-request').hidden=!showChoice;

function renderStats(amount,count,date){
 const known=Number.isFinite(amount)&&amount>=0&&typeof date==='string'&&date.trim().length>0;
 $('real-figures').hidden=!known;
 $('steine').hidden=!known;
 if(!known)return;
 $('total').textContent=euro(amount);
 $('data-status').textContent='Von uns abgeglichener Stand vom '+date;
 $('supporter-count').textContent=Math.floor(amount).toLocaleString('de-DE');
}
function renderWall(items){const wall=$('public-wall');wall.replaceChildren();const entries=items.filter(x=>x&&x.consent===true&&typeof x.name==='string'&&x.name.trim());entries.forEach(x=>{const tile=document.createElement('div');tile.className='brick';const name=document.createElement('strong');name.textContent=x.name.slice(0,40);tile.append(name);if(typeof x.message==='string'&&x.message.trim()){const msg=document.createElement('span');msg.textContent=x.message.slice(0,140);tile.append(msg);}wall.append(tile);});$('wall-status').hidden=entries.length>0;wall.hidden=entries.length===0;}
renderStats(CONFIG.confirmedAmount,CONFIG.confirmedSupporters,CONFIG.updatedAt);
renderWall(CONFIG.publicNames);
function renderLegal(key,paragraphs){
 const target=$('legal-'+key+'-copy');
 if(!target)return;
 target.replaceChildren();
 paragraphs.forEach(t=>{const p=document.createElement('p');p.style.whiteSpace='pre-line';p.textContent=t;target.append(p)});
}
// Öffentliche Daten lesen; keine clientseitige Zahlungsbestätigung.
let siteSettings={},confirmedCents=null,stonePage=0;
const base='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(CONFIG.firebaseProject)+'/databases/(default)/documents/';
function decode(v){if(!v)return null;if('integerValue'in v)return Number(v.integerValue);if('doubleValue'in v)return v.doubleValue;if('stringValue'in v)return v.stringValue;if('timestampValue'in v)return v.timestampValue;if('booleanValue'in v)return v.booleanValue;if('arrayValue'in v)return(v.arrayValue.values||[]).map(decode);if('mapValue'in v)return fields(v.mapValue.fields);return null;}
function fields(f={}){return Object.fromEntries(Object.entries(f).map(([k,v])=>[k,decode(v)]));}
async function getDoc(path){if(!FIREBASE_ACTIVE)return null;const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);try{const r=await fetch(base+path,{signal:controller.signal,cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw new Error('Abruf fehlgeschlagen');return fields((await r.json()).fields);}finally{clearTimeout(timer);}}
function renderStones(cents){confirmedCents=cents;const n=HausCore.stones(cents);$('stone-count').textContent=n===null?'—':n.toLocaleString('de-DE');$('stone-status').textContent=n===null?'Der bestätigte Gesamtstand ist derzeit nicht verfügbar.':n===0?'Der erste bestätigte Stein wartet auf seinen Platz.':'Aus bestätigten Beiträgen vor möglichen Zahlungsgebühren.';$('stone-rest').textContent=n===null?'':(cents%100?cents%100+' Cent werden für den nächsten vollen Stein mitgezählt.':'Jeder volle Euro ist berücksichtigt.');renderStonePage();drawHouse(n);}
function renderStonePage(){const n=HausCore.stones(confirmedCents);const count=n??0;const page=HausCore.page(count,stonePage);stonePage=page.page;$('stone-page').value=stonePage+1;$('stone-page').max=page.pages;$('stone-page').disabled=n===null||count===0;$('stone-prev').disabled=stonePage===0;$('stone-next').disabled=stonePage>=page.pages-1;$('stone-range').textContent=n===null?'Einzelansicht verfügbar, sobald ein Stand vorliegt.':count===0?'0 bestätigte Steine':`Steine ${page.start.toLocaleString('de-DE')}–${page.end.toLocaleString('de-DE')} von ${count.toLocaleString('de-DE')} · Seite ${stonePage+1}/${page.pages}`;const grid=$('stone-grid');grid.replaceChildren();for(let i=page.start;i<=page.end;i++){const el=document.createElement('span');el.className='euro-stone';el.textContent=i.toLocaleString('de-DE');el.title='Virtueller Stein '+i+' · 1 bestätigter Euro';grid.append(el);}}
function drawHouse(n){window.EmilyHouse?.renderReal(n);}
$('stone-prev').onclick=()=>{stonePage--;renderStonePage();};$('stone-next').onclick=()=>{stonePage++;renderStonePage();};$('stone-page').onchange=e=>{stonePage=(Number(e.target.value)||1)-1;renderStonePage();};
let loading=false;
async function loadPublicData(){if(loading)return;loading=true;$('refresh-data').disabled=true;try{
 const d=await getDoc('publicProject/website');const cents=d?.confirmedCents;
 if(d?.lastAuditId==='bootstrap'){renderStats(null,null,'Noch kein Abgleich');renderStones(null);$('data-status').textContent='Datenanbindung bereit. Es wurde noch kein geprüfter Beitrag erfasst; der Altbestand ist nicht übernommen.';return;}
 if(!Number.isSafeInteger(cents)||cents<0)throw new Error('Kein bestätigter Stand');
 const date=d.updatedAt?new Date(d.updatedAt):null;const text=date&&!Number.isNaN(date.getTime())?date.toLocaleString('de-DE'):'Datum im bisherigen Stand nicht angegeben';
 renderStats(cents/100,Number.isSafeInteger(d.confirmedSupporters)?d.confirmedSupporters:null,text);renderStones(cents);$('data-status').textContent='Von Bernhard abgeglichener Stand · '+text;
 }catch(e){$('data-status').textContent=confirmedCents===null?'Der aktuelle Stand ist gerade nicht verfügbar. Bitte versuch es später noch einmal.':'Aktualisierung fehlgeschlagen; angezeigt bleibt der zuletzt geladene Stand.';if(confirmedCents===null)renderStones(null);}finally{loading=false;$('refresh-data').disabled=false;}
}
let wallEntries=[],wallNext='',wallLoading=false;
async function loadWall(more=false){if(!FIREBASE_ACTIVE){$('wall-status').hidden=false;$('wall-status').textContent='Die Namenswand wartet auf den Start. Deine Eingaben werden hier nicht automatisch veröffentlicht.';return;}if(wallLoading)return;wallLoading=true;$('wall-more').disabled=true;try{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);let r;try{r=await fetch(base+'publicSupporters?pageSize=100'+(more&&wallNext?'&pageToken='+encodeURIComponent(wallNext):''),{signal:controller.signal});}finally{clearTimeout(timer);}if(!r.ok)throw new Error('Namenswand nicht verfügbar');const d=await r.json();const entries=(d.documents||[]).map(x=>fields(x.fields)).filter(x=>x.publicApproved===true).map(x=>({name:x.name,message:x.message,consent:true}));wallEntries=more?wallEntries.concat(entries):entries;renderWall(wallEntries);wallNext=d.nextPageToken||'';$('wall-more').hidden=!wallNext;}catch{$('wall-status').hidden=false;$('wall-status').textContent='Die Namenswand ist noch nicht verbunden oder gerade nicht verfügbar. Deine Eingaben werden hier nicht automatisch veröffentlicht.';}finally{wallLoading=false;$('wall-more').disabled=false;}}
$('wall-more').onclick=()=>{if(FIREBASE_ACTIVE)loadWall(true);};
async function loadSettings(){try{siteSettings=await getDoc('publicProject/settings')||{};if(siteSettings.imprint)renderLegal('impressum',[siteSettings.imprint]);if(siteSettings.privacy)renderLegal('datenschutz',[siteSettings.privacy]);if(siteSettings.policyVersion===POLICY_VERSION&&siteSettings.failurePolicy){$('failure-policy').textContent=siteSettings.failurePolicy;$('support-policy-summary').textContent=siteSettings.failurePolicy;$('fallback-policy').textContent=siteSettings.failurePolicy;}}catch{siteSettings={};}}
$('refresh-data').onclick=()=>{if(FIREBASE_ACTIVE){loadPublicData();loadWall();}};$('refresh-data').disabled=!FIREBASE_ACTIVE;$('refresh-data').hidden=!FIREBASE_ACTIVE;renderStones(null);

if(FIREBASE_ACTIVE){$('data-status').textContent='Der bestätigte Stand wird abgerufen …';$('wall-status').textContent='Die freigegebenen Namen werden geladen. Hier erscheinen nur bestätigte Einträge mit Zustimmung.';loadPublicData();loadWall();loadSettings();setInterval(()=>{if(!document.hidden)loadPublicData();},60000);}

// Dialoge öffnen sich nur durch eine konkrete Auswahl des Besuchers.
const modal=$('info-dialog'),shareSheet=$('share-sheet'),pictures=$('picture-sheet');
const ack=$('support-ack'),consent=$('publish-consent'),pay=$('paypal-go');
const amountInput=$('custom-amount'),fallback=$('fallback-ack'),other=$('other');
const pending=$('display-name'),wish=$('wish'),payName=$('pay-name'),payWish=$('pay-wish');
const normalise=value=>value.trim().replace(/\s+/gu,' ');
let cents=100,supportCode='';
function openSheet(sheet){
 if(sheet.open)return;
 if(typeof sheet.showModal==='function')sheet.showModal();else sheet.setAttribute('open','');
 document.documentElement.classList.add('overlay');
 sheet.scrollTop=0;
}
function closeSheet(sheet){
 if(!sheet.open)return;
 if(typeof sheet.close==='function')sheet.close();else{sheet.removeAttribute('open');sheet.dispatchEvent(new Event('close'))}
}
for(const sheet of [modal,shareSheet,pictures]){
 sheet.querySelector('[data-close]').onclick=()=>closeSheet(sheet);
 sheet.addEventListener('close',()=>{
  if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('overlay');
  if(sheet===pictures&&!pictures.open){
   const image=$('exported');
   if(image.src.startsWith('blob:'))URL.revokeObjectURL(image.src);
   $('native-picture').hidden=true;$('native-picture').onclick=null;
   image.onload=null;image.removeAttribute('src');$('download-image').removeAttribute('href');
  }
  if(sheet===modal&&!modal.open){resetConsent();consent.checked=false;refreshNote()}
 });
 sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet(sheet);
 });
}
function toggleFixed(){
 const available=allowPayment&&modal.open&&fallback.checked;
 document.querySelectorAll('[data-payment-href]').forEach(a=>{
  a.setAttribute('aria-disabled',String(!available));
  if(available)a.href=a.dataset.paymentHref;else a.removeAttribute('href');
 });
}
function syncPay(){
 const valid=cents!==null;
 const ready=valid&&modal.open&&ack.checked;
 const amount=valid?new Intl.NumberFormat('de-DE',{minimumFractionDigits:cents%100?2:0}).format(cents/100)+' €':'';
 $('pay-label').textContent=valid?(ready&&!allowPayment?'Vorschau · '+amount+' bei PayPal':amount+' bei PayPal öffnen'):'Betrag prüfen';
 pay.classList.toggle('sample-ready',ready&&!allowPayment);
 pay.setAttribute('aria-disabled',String(!(ready&&allowPayment)));
 if(ready&&allowPayment)pay.href=HausCore.paypal(cents);else pay.removeAttribute('href');
 $('pay-hint').textContent=!allowPayment&&ready?'Vorschau · Kein Wechsel zu PayPal.':'Erst bei PayPal bestätigst du die Zahlung.';
}
function resetConsent(){
 ack.checked=false;fallback.checked=false;syncPay();toggleFixed();
}
fallback.onchange=toggleFixed;fallback.disabled=!allowPayment;
ack.onchange=syncPay;
pay.onclick=e=>{
 if(!allowPayment||!ack.checked||!modal.open||cents===null||pay.getAttribute('href')!==HausCore.paypal(cents))e.preventDefault();
};
function updateAmount(value,preset){
 try{cents=HausCore.cents(value);if(cents>1000000)throw new RangeError()}catch{cents=null}
 const ok=cents!==null;
 const fresh=!preset&&!value&&document.activeElement!==amountInput;
 amountInput.setAttribute('aria-invalid',String(!ok&&!fresh));
 ack.disabled=!ok;
 $('amount-error').textContent=ok||fresh?'':'Bitte gib 1 bis 10.000 € mit höchstens zwei Nachkommastellen ein.';
 const whole=ok?HausCore.stones(cents):0;
 $('selected-stones').textContent=ok?'Nach Bestätigung '+whole.toLocaleString('de-DE')+(whole===1?' virtueller Stein.':' virtuelle Steine.')+(cents%100?' Centbeträge zählen zusammen.':''):'';
 document.querySelectorAll('[data-amount]').forEach(b=>b.setAttribute('aria-pressed',String(b===preset)));
 $('custom').hidden=!!preset;other.setAttribute('aria-expanded',String(!preset));resetConsent();
}
document.querySelectorAll('[data-amount]').forEach(b=>b.onclick=()=>{amountInput.value='';updateAmount(b.dataset.amount,b)});
other.onclick=()=>{updateAmount(amountInput.value);amountInput.focus()};
amountInput.oninput=()=>updateAmount(amountInput.value);
function refreshNote(){
 const name=normalise(payName.value),msg=normalise(payWish.value);
 consent.disabled=!name;
 const named=consent.checked&&!consent.disabled;
 $('release-preview').textContent=named?'Zur Freigabe vorgesehen\n'+name+(msg?'\n'+msg:''):name?'Dein Name bleibt ohne Freigabe auf der Website verborgen.':'Für eine spätere Freigabe brauchst du einen Anzeigenamen.';
 $('option-label').textContent=named?'Name und Wunsch · Mitteilung kopieren':'Name & Wunsch hinzufügen (optional)';
 $('payment-note').value='Ein Haus – viele Namen | Zuordnung: '+supportCode+' | Zweckregelung: '+POLICY_VERSION+(named?' | Ich stimme der öffentlichen Anzeige dieses Anzeigenamens und Wunsches auf der Projektwebsite zu. Anzeigename: '+name+' | Wunsch: '+msg:' | Keine öffentliche Namensnennung.');
 $('note-status').textContent='';
}
function previewCard(){
 $('name-preview').textContent=normalise(pending.value)||'Von Herzen';
 $('wish-preview').textContent=normalise(wish.value)||'Ein Zuhause voller Lachen und eine Tür, die dir immer offen steht.';
 $('remaining').textContent='· '+wish.value.length+' von 140 Zeichen';
 $('wish-feedback').textContent='';wish.setCustomValidity('');
}
payName.oninput=payWish.oninput=()=>{consent.checked=false;resetConsent();refreshNote()};
consent.onchange=()=>{resetConsent();refreshNote()};
wish.oninput=previewCard;pending.oninput=previewCard;
$('preview-form').onsubmit=e=>e.preventDefault();
$('copy-note').onclick=async()=>{
 const area=$('payment-note');
 try{await navigator.clipboard.writeText(area.value);$('note-status').textContent='Kopiert. Füge die Mitteilung bei PayPal ein.'}
 catch{area.focus();area.select();$('note-status').textContent='Bitte kopiere den markierten Text.'}
};
function begin(fromCard=false){
 for(const d of modal.querySelectorAll('details'))d.open=false;
 amountInput.value='';
 updateAmount('1',document.querySelector('[data-amount="1"]'));
 const bytes=new Uint8Array(8);
 crypto.getRandomValues(bytes);
 supportCode=mode==='preview'?'VORSCHAU':'EMILY-'+Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
 payName.value=fromCard?pending.value:'';payWish.value=fromCard?wish.value:'';
 consent.checked=false;
 $('name-option').open=fromCard;
 refreshNote();openSheet(modal);
 if(fromCard)payName.focus();
}
for(const b of document.querySelectorAll('[data-pay]'))b.onclick=()=>begin();
$('card-pay').onclick=()=>begin(true);
previewCard();refreshNote();resetConsent();
window.addEventListener('pageshow',e=>{
 if(e.persisted){closeSheet(modal);closeSheet(shareSheet);closeSheet(pictures);consent.checked=false;resetConsent();refreshNote();previewCard()}
});

function showPicture(url,name,title,description,blob){
 if(modal.open||shareSheet.open||pictures.open)return;
 $('picture-title').textContent=title;
 $('exported').src=url;$('exported').alt=description;
 $('download-image').href=url;$('download-image').download=name;
 const send=$('native-picture');
 send.hidden=true;send.onclick=null;
 function offerFile(fileBlob){
  if(!fileBlob||$('exported').getAttribute('src')!==url||!navigator.share||!navigator.canShare||typeof File!=='function')return;
  try{
   const file=new File([fileBlob],name,{type:fileBlob.type});
   if(navigator.canShare({files:[file]})){
    send.hidden=false;
    send.onclick=async()=>{
     try{await navigator.share({files:[file]})}
     catch(err){if(err.name!=='AbortError')send.hidden=true}
    };
   }
  }catch{}
 }
 const img=$('exported');
 if(blob)offerFile(blob);
 else if(navigator.share&&navigator.canShare){
  const prepare=()=>{
   if(img.getAttribute('src')!==url||!img.naturalWidth)return;
   try{
    const sheet=document.createElement('canvas');
    sheet.width=img.naturalWidth;sheet.height=img.naturalHeight;
    sheet.getContext('2d').drawImage(img,0,0);
    sheet.toBlob(offerFile,'image/jpeg',.95);
   }catch{}
  };
  if(img.complete)prepare();else img.onload=prepare;
 }
 openSheet(pictures);
}
$('share-comic').onclick=()=>showPicture('bilder/familiencomic-story.jpg','Familiencomic-Story.jpg','Comic für deine Story','Familiencomic am Türrahmen, mit QR-Code für die öffentliche Projektseite.');
$('share-image').onclick=()=>showPicture('bilder/ein-zuhause-hausprojekt.jpg','Ein-Zuhause-fuer-Emily.jpg','Bild zum Teilen','Wunschbild, Projektadresse und Hinweis zum Mithelfen.');

// Immer die bestehende Projektadresse teilen. Keine Eingaben, URL-Parameter oder Zahlungsdaten.
const shareData={title:'Ein Zuhause für Emily',text:'Bernhard und Ela wünschen sich ein Zuhause, in dem Emily aufwachsen kann. Mit 1 € oder durch Weitererzählen kannst du ihnen dabei helfen.',url:CONFIG.projectUrl};
if($('whatsapp')){
 const body=encodeURIComponent(shareData.text+'\n'+shareData.url);
 $('whatsapp').href='https://wa.me/?text='+body;
 $('email-share').href='mailto:?subject='+encodeURIComponent(shareData.title)+'&body='+body;
}
let toast;
function notify(msg){
 clearTimeout(toast);$('share-status').textContent=msg;
 toast=setTimeout(()=>$('share-status').textContent='',2900);
}
function options(){
 $('copy-result').textContent='';
 openSheet(shareSheet);
}
async function shareProject(){
 if(typeof navigator.share==='function'){
  try{await navigator.share(shareData);return}
  catch(e){if(e.name==='AbortError')return}
 }
 options();
}
async function copyProject(){
 try{
  await navigator.clipboard.writeText(CONFIG.projectUrl);
  if(shareSheet.open)$('copy-result').textContent='Link zur Projektseite kopiert.';
  else notify('Link zur Projektseite kopiert.');
 }catch{
  options();$('project-url').focus();$('project-url').select();
  $('copy-result').textContent='Kopiere den markierten Link.';
 }
}
for(const b of document.querySelectorAll('[data-share]'))b.onclick=shareProject;
for(const b of document.querySelectorAll('[data-copy]'))b.onclick=copyProject;
const choices=$('first-choice'),dock=$('dock');
const localOptions=Array.from(document.querySelectorAll('main .actions:not(#first-choice),.wish-buttons'));
const navPay=document.querySelector('.nav-actions [data-pay]');
function updateDock(){
 const scrolled=choices.getBoundingClientRect().bottom<(window.innerWidth>760?document.querySelector('.mast').offsetHeight:0);
 const space=window.innerHeight;
 const hasChoice=localOptions.some(group=>{
  const box=group.getBoundingClientRect();
  return box.height>0&&box.bottom>12&&box.top<space-24;
 });
 const typing=document.activeElement?.matches('input:not([type=range]), textarea');
 dock.hidden=!scrolled||hasChoice||typing;
 navPay.hidden=!scrolled;
}
updateDock();
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(updateDock);
 for(const target of [choices,...localOptions])watch.observe(target);
}
for(const type of ['scroll','resize','focusin','focusout','pageshow'])window.addEventListener(type,updateDock,{passive:true});

// Das Kartenmotiv und die Eingaben erst beim gezielten Erstellen zusammenführen.
$('download-wish').onclick=async()=>{
 const message=normalise(wish.value),author=normalise(pending.value)||'Von Herzen';
 if(!message){
  wish.setCustomValidity('Schreib zuerst deinen Wunsch für Emily oder wähle einen Vorschlag.');
  wish.focus();wish.reportValidity();return;
 }
 const status=$('wish-feedback'),button=$('download-wish');
 const motif=$('card-art').dataset.motif||'messen';
 button.disabled=true;status.textContent='Deine Karte entsteht …';
 try{
  const painting=new Image();
  const pictureReady=src=>new Promise((resolve,reject)=>{
    painting.onload=resolve;painting.onerror=reject;painting.src=src;
  });
  await Promise.all([pictureReady('bilder/album/'+motif+'-1425.webp').catch(()=>pictureReady('bilder/album/'+motif+'-750.webp')),document.fonts.ready]);
  const canvas=document.createElement('canvas');
  canvas.width=1200;canvas.height=1500;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffcf5';ctx.fillRect(0,0,1200,1500);
  ctx.strokeStyle='#cbbd9e';ctx.lineWidth=2;ctx.strokeRect(26,26,1148,1448);
  ctx.drawImage(painting,54,54,1092,728);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='italic 400 74px Fraunces,Georgia,serif';ctx.fillStyle='#10392f';
  ctx.fillText('Für dich, Emily.',600,875);
  function block(text,mid,size,family,maxHeight){
   const parts=typeof Intl.Segmenter==='function'?new Intl.Segmenter('de',{granularity:'grapheme'}):null;
   const letters=word=>parts?[...parts.segment(word)].map(x=>x.segment):Array.from(word);
   let lines=[];
   for(;size>=20;size-=2){
    ctx.font=family.replace('{}',size);lines=[];let line='';
    for(const word of text.split(' ')){
     if(line&&ctx.measureText(line+' '+word).width>1004){lines.push(line);line=''}
     if(line)line+=' ';
     for(const letter of letters(word)){
      if(line&&ctx.measureText(line+letter).width>1004){lines.push(line);line=''}
      line+=letter;
     }
    }
    if(line)lines.push(line);
    if(lines.length*size*1.3<maxHeight)break;
   }
   lines.forEach((s,i)=>ctx.fillText(s,600,mid+(i-(lines.length-1)/2)*size*1.3,1008));
  }
  ctx.fillStyle='#193c32';block(message,1082,52,'400 {}px DM,system-ui,sans-serif',280);
  ctx.fillStyle='#99451f';block(author,1304,58,'italic 400 {}px Fraunces,serif',144);
  ctx.fillStyle='#50665b';ctx.font='700 27px DM,sans-serif';ctx.fillText('Ein Haus – viele Namen    ·    einhaus-vielenamen.github.io',600,1415);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error();
  if(normalise(wish.value)!==message||(normalise(pending.value)||'Von Herzen')!==author||($('card-art').dataset.motif||'messen')!==motif){
   status.textContent='Du hast deine Karte verändert. Erstelle sie noch einmal.';return;
  }
  if(document.querySelector('dialog[open]')){status.textContent='Tippe noch einmal auf „Karte erstellen“.';return}
  saveFile(blob,'Ein-Wunsch-fuer-Emily.png');status.textContent='Deine Karte ist fertig. Sie bleibt privat, bis du sie teilst.';
 }catch{status.textContent='Deine Karte konnte nicht erstellt werden. Prüfe deine Verbindung oder speichere die Vorschau als Screenshot.'}
 finally{button.disabled=false}
};
