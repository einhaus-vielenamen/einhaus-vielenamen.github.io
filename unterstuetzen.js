import {makeCode,cost,euro,title} from './platzcode.mjs';
const id=x=>document.getElementById(x);
const sheet=id('paypal-support'),amount=id('paypal-euro'),ack=id('paypal-ack'),link=id('paypal-continue'),status=id('paypal-status');
const presets=[...sheet.querySelectorAll('[data-pay-euro]')],more=id('pay-more'),own=id('pay-own');
const place=id('pay-place'),code=id('pay-code'),copy=id('pay-copy'),skip=id('pay-skip'),manual=id('pay-manual');
const training=document.body.dataset.phase!=='public-demo';
let last='',copied=false,ref='',version=0;
function reset(){
 version++;copied=false;last='';ref='';manual.hidden=true;id('copy-info').textContent='';
 copy.textContent='Platzcode kopieren';code.value='';
}
function sync(){
 const cents=cost(amount.value);
 const first=place.value.trim()===''?0:/^[1-9]\d{0,6}$/.test(place.value.trim())?Number(place.value):-1;
 const wrong=!skip.checked&&(first<0||first>1000000),valid=cents>=100&&!wrong;
 const selection=valid&&!skip.checked?first+'|'+cents:'';
 if(selection!==last){
  const was=copied;reset();last=selection;ack.checked=false;
  if(selection){
   ref=makeCode(first,cents,training);code.value=ref;
   if(was)id('copy-info').textContent='Der Code hat sich geändert. Bitte neu kopieren.';
  }
 }
 const enabled=valid&&ack.checked&&(skip.checked||copied);
 presets.forEach(b=>b.setAttribute('aria-pressed',String(own.hidden&&Number(b.dataset.payEuro)*100===cents)));
 more.setAttribute('aria-pressed',String(!own.hidden));
 amount.setAttribute('aria-invalid',String(!!amount.value&&!(cents>=100)));
 place.setAttribute('aria-invalid',String(wrong));
 id('pay-for').hidden=skip.checked;id('pay-send').hidden=!selection;
 id('pay-caption').textContent=valid&&!skip.checked?title(cents,first):'';
 status.textContent=!(cents>=100)?'Bitte gib 1 € bis 10.000 € ein.':wrong?'Bitte gib eine Platznummer von 1 bis 1.000.000 ein.':!skip.checked&&!copied?'Für die Zuordnung zuerst den Platzcode kopieren.':!ack.checked?'Bitte der Zweckregelung zustimmen.':'';
 link.setAttribute('aria-disabled',String(!enabled));
 if(enabled&&!training)link.href='https://paypal.me/bernhardhuettel/'+(cents/100).toFixed(2)+'EUR';
 else if(enabled&&training&&ref)link.href='/zuordnung#'+ref;
 else link.removeAttribute('href');
 link.textContent=(training?'Testeingang prüfen':'Weiter zu PayPal')+(valid?' · '+euro(cents):'');
}
function done(){
 manual.hidden=true;copied=true;copy.textContent='Erneut kopieren';
 id('copy-info').textContent=training?'Der Testcode ist bereit. Es wird kein Geld gesendet.':'Jetzt bei PayPal in „Nachricht“ einfügen. Ohne Code ist keine Zuordnung möglich.';
 sync();
 sheet.querySelector('.purpose-short').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
copy.onclick=async()=>{
 if(!ref)return;
 const request=version;
 try{await navigator.clipboard.writeText(ref);if(request===version)done()}
 catch{
  if(request!==version)return;
  code.focus();code.select();code.setSelectionRange(0,code.value.length);
  manual.hidden=false;id('copy-info').textContent='Bitte den markierten Code von Hand kopieren.';
 }
};
manual.onclick=done;
code.onclick=()=>code.select();
link.addEventListener('click',e=>{sync();if(link.getAttribute('aria-disabled')==='true')e.preventDefault()});
function preset(n){ack.checked=false;amount.value=n;own.hidden=true;sync()}
amount.addEventListener('input',()=>{ack.checked=false;sync()});place.addEventListener('input',sync);
ack.addEventListener('change',sync);skip.addEventListener('change',sync);
presets.forEach(b=>b.addEventListener('click',()=>preset(b.dataset.payEuro)));
more.onclick=()=>{own.hidden=false;sync();amount.focus();amount.select()};
document.querySelectorAll('[data-open-paypal]').forEach(a=>a.addEventListener('click',e=>{
 if(typeof sheet.showModal!=='function'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(id('euro-sheet')?.open)id('euro-sheet').close();
 for(const details of sheet.querySelectorAll('details'))details.open=false;
 const filmSeat=id('film-pin')?.dataset.seat;
 const n=Number((a.closest('#demo-steine')&&filmSeat)||id('first-stone')?.dataset.seat||filmSeat);
 place.value=Number.isInteger(n)&&n>=1&&n<=1000000?String(n):'';
 reset();ack.checked=skip.checked=false;preset('1');
 sheet.showModal();sheet.scrollTop=0;document.documentElement.classList.add('overlay');
}));
id('paypal-close').onclick=()=>sheet.close();
sheet.addEventListener('close',()=>{
 ack.checked=skip.checked=false;reset();link.removeAttribute('href');link.setAttribute('aria-disabled','true');
 if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('overlay');
});
window.addEventListener('pageshow',e=>{if(e.persisted&&sheet.open)sheet.close()});
