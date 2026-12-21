// Reviewed, anonymous snapshots only. An absent report is never a zero balance.
const get=s=>document.getElementById(s);
const steps=[[100,'Grundstein'],[1000,'Fundament'],[10000,'Erste Wände'],[100000,'Dach'],[1000000,'Vollständiges Bild']];
const fmt=n=>n.toLocaleString('de-DE');
export function inspect(data){
 if(data.version!==1||!/^\d{4}-\d{2}-\d{2}$/.test(data.day)||!Array.isArray(data.occupied))throw Error('Kein Stand');
 const day=new Date(data.day+'T00:00:00Z');
 if(day.toISOString().slice(0,10)!==data.day)throw Error('Ungültiger Tag');
 let count=0,last=0;
 for(const [a,b] of data.occupied){
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<=last||b<a||b>1000000)throw Error('Ungültiger Bereich');
  count+=b-a+1;last=b;
 }
 return {count,day};
}
function draw(data){
 const {count,day}=inspect(data);
 const [max,label]=steps.find(step=>step[0]>count)||steps.at(-1);
 get('public-date').textContent='Per Platzcode bestätigt · '+day.toLocaleDateString('de-DE',{timeZone:'UTC'});
 get('public-title').textContent=fmt(count)+(count===1?' Stein':' Steine');
 get('public-stage').textContent=count===max?'Unser Bild ist vollständig.':'Noch '+fmt(max-count)+(max-count===1?' Stein':' Steine')+' bis zur Etappe „'+label+'“.';
 const bar=get('public-bar');bar.max=max;bar.value=count;
 get('occupied-check').onclick=()=>{
  const text=get('occupied-spot').value.trim(),n=Number(text);
  get('occupied-answer').textContent=!/^[1-9]\d{0,6}$/.test(text)||n>1000000?'Bitte gib eine Nummer von 1 bis 1.000.000 ein.':data.occupied.some(([lo,hi])=>lo<=n&&hi>=n)?'Platz '+fmt(n)+' ist belegt. Die Nummer zeigt keine Person oder Zahlung.':'Platz '+fmt(n)+' war bei der letzten Aktualisierung frei.';
 };
 get('occupied-spot').onkeydown=e=>{if(e.key==='Enter')get('occupied-check').click()};
 get('public-progress').hidden=false;
}
if(typeof document!=='undefined')fetch('stand.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(data)draw(data)}).catch(()=>{});
