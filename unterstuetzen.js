'use strict';
(()=>{
 const id=x=>document.getElementById(x);
 const sheet=id('paypal-support'),amount=id('paypal-euro'),ack=id('paypal-ack'),link=id('paypal-continue'),status=id('paypal-status');
 const presets=[...sheet.querySelectorAll('[data-pay-euro]')];
 function sync(){
  const raw=amount.value.trim();
  const match=/^(\d{1,5})(?:[,.](\d{1,2}))?$/.exec(raw);
  const cents=match?Number(match[1])*100+Number((match[2]||'').padEnd(2,'0')):0;
  const valid=cents>=100&&cents<=1000000,enabled=valid&&ack.checked;
  presets.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.payEuro)*100===cents)));
  status.textContent=valid?(enabled?'Du wirst zu PayPal weitergeleitet.':'Bestätige die Zweckregelung, um fortzufahren.'):'Bitte gib einen Betrag von 1 € bis 10.000 € ein.';
  link.setAttribute('aria-disabled',String(!enabled));
  if(enabled)link.href='https://paypal.me/bernhardhuettel/'+(cents/100).toFixed(2)+'EUR';else link.removeAttribute('href');
  link.textContent=valid?new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(cents/100)+' bei PayPal öffnen':'Weiter zu PayPal';
 }
 amount.addEventListener('input',sync);ack.addEventListener('change',sync);
 presets.forEach(b=>b.addEventListener('click',()=>{amount.value=b.dataset.payEuro;sync()}));
 document.querySelectorAll('[data-open-paypal]').forEach(a=>a.addEventListener('click',e=>{
  if(typeof sheet.showModal!=='function'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const other=id('euro-sheet');if(other.open)other.close();
  amount.value='1';ack.checked=false;sync();sheet.showModal();document.documentElement.classList.add('overlay');
 }));
 id('paypal-close').onclick=()=>sheet.close();
 sheet.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('overlay')});
 sync();
})();
