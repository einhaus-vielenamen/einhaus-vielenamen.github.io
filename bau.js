'use strict';
// Die Demo arbeitet ausschließlich mit lokalen Texturen. Der reale Stand liest den Zähler nie aus.
window.BungalowDemo=function BungalowDemo({byId,saveFile}){
 const max=120;
 const zone=byId('house-demo'),frame=byId('demo-photo'),canvas=byId('demo-overlay');
 const ctx=canvas.getContext('2d',{alpha:false}),range=byId('demo-range'),play=byId('demo-build');
 const save=byId('demo-save'),label=byId('play-label'),status=byId('demo-status');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const phases=[...zone.querySelectorAll('[data-stage]')],adds=[...zone.querySelectorAll('[data-demo-add]')];
 const textures=[byId('demo-image'),...byId('bau-bilder').querySelectorAll('img')];
 const [land,base,walls,glass,home]=textures;
 let count=0,timer=null,realCount=null,requested=false,failed=false,ready=false;
 const lamp=byId('abend'),evening=new Image();
 let lit=false,lightWanted=false,loadingLight=false;
 const point=n=>n<=0?'Grundstück':n<=16?'Bodenplatte':n<=64?'Mauerwerk':n<=82?'Dachstuhl':n<=96?'Eindeckung':n<=106?'Fenster & Türen':n<=115?'Fassade':n<120?'Terrasse':'Fertiger Bungalow';
 const loaded=img=>img.complete&&img.naturalWidth>0;
 const setStatus=msg=>{if(status.textContent!==msg)status.textContent=msg};
 const pictures=()=>textures.every(loaded);
 const W=1536,H=1024;
 // Alle Kanten beziehen sich auf dieselbe feststehende Kamera.
 const slabOutline=[137,698,180,681,180,662,421,579,1164,579,1396,660,1396,677,1450,698];
 const shellOutline=[139,716,291,663,291,379,352,383,399,420,968,420,1014,380,1065,383,1065,402,1376,401,1376,661,1452,681,1120,683,1190,711];
 const rafters=[160,335,693,255,1490,369,1490,388,1375,422,1046,424,965,435,399,437,288,416,160,363];
 const roof=[145,319,677,241,1500,355,1501,389,1374,403,1020,403,979,408,390,408,283,409,132,365];
 const endShell=[144,694,288,645,288,374,1007,354,1376,374,1376,648,1452,669,1150,673,1193,704,140,708];
 const lastRoof=[161,327,685,250,834,267,835,222,851,222,854,270,887,275,887,231,873,206,897,203,897,147,923,147,923,203,949,204,941,235,940,282,1501,361,1482,382,1371,395,1371,412,1050,424,359,415,292,363,204,361,207,345,165,341];
 const houseOutline=[136,699,204,677,204,614,263,609,292,608,292,345,1373,357,1373,638,1473,657,1107,657,1184,685,340,691,309,701];
 const flue=[825,288,825,220,850,220,850,273,879,274,879,224,867,198,886,195,886,144,925,144,925,192,953,193,944,231,944,293];
 function outline(points){
  ctx.beginPath();ctx.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();
 }
 function image(img){ctx.drawImage(img,0,0,W,H)}
 function material(img,points){
  ctx.save();outline(points);ctx.clip();image(img);ctx.restore();
 }
 function fill(points,color){
  outline(points);ctx.fillStyle=color;ctx.fill();
 }
 function box(x,y,r,b,fn){
  if(x>=r||y>=b)return;
  ctx.save();ctx.beginPath();ctx.rect(x,y,r-x,b-y);ctx.clip();fn();ctx.restore();
 }
 function solid(x,y,r,b,color){ctx.fillStyle=color;ctx.fillRect(x,y,r-x,b-y)}
 function lerp(a,b,t){return a+(b-a)*t}
 // 16 Fertigteile im Fluchtpunkt der Bodenplatte, mit sichtbarer Stirnseite.
 function foundation(n){
  if(n<=0)return;
  if(n>=16){material(base,slabOutline);return}
  const px=(u,v)=>lerp(lerp(420,1165,u),lerp(181,1396,u),v);
  const py=v=>579+84*v;
  const order=[3,4,2,5,1,6,0,7];
  const quad=(i,row,depth)=>{
   const a=i/8,b=(i+1)/8,c=row/2,d=c+.5;
   return [px(a,c),py(c),px(b,c),py(c),px(b,d),py(d)+depth,px(a,d),py(d)+depth];
  };
  ctx.save();
  ctx.shadowColor='rgba(20,29,17,.4)';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
  for(let k=0;k<n;k++){
   let i=order[k%8],row=k>>3;
   fill(quad(i,row,20),'#a69882');
  }
  ctx.restore();
  for(let k=0;k<n;k++){
   const i=order[k%8],row=k>>3,p=quad(i,row,0);
   material(base,p);
   if(row===0){
    solid(p[6],p[7],p[4],p[5]+18,'#b2a292');
    solid(p[6],p[7],p[4],p[5]+1,'#e5decc');
   }else material(base,[p[6],p[7]-1,p[4],p[5]-1,p[4],p[5]+30,p[6],p[7]+30]);
  }
 }
 // Zwölf Lagen im Verband. Die oberste Lage zeigt auch die nach oben gerichtete Fläche.
 const courses=[716,647,625,603,581,559,536,515,493,469,447,425,379];
 const xCuts=[[139,470,735,1039,1453],[139,432,701,1007,1453]];
 function masonry(n){
  if(n<=0)return;
  if(n>=48){material(walls,shellOutline);return}
  const row=Math.floor(n/4),partial=n%4,even=(row%2===0);
  const x=xCuts[row%2];
  const heights=[0,1,2,3].map(i=>courses[row+(even?i<partial:i>=4-partial)]);
  ctx.save();outline(shellOutline);ctx.clip();
  ctx.beginPath();
  for(let i=0;i<4;i++)ctx.rect(x[i]-.4,heights[i],x[i+1]-x[i]+.8,718-heights[i]);
  ctx.clip();image(walls);ctx.restore();
  for(let i=0;i<4;i++){
   const y=heights[i];if(y<=390||y>=660)continue;
   const top=(l,r,shade)=>{
    const a=Math.max(x[i],l),b=Math.min(x[i+1],r);
    if(b<=a)return;
    const dy=(y-487)*.037;
    fill([a,y,b,y,b+(760-b)*.012,y-dy,a+(760-a)*.012,y-dy],shade);
    solid(a,y-.8,b,y+.9,'rgba(250,198,145,.7)');
   };
   const spans=y>=448?[ [351,464],[645,742],[900,1016],[1065,1110],[1278,1376] ]:[[351,1016],[1065,1376]];
   if(y>=603)spans.push([742,900],[1110,1278]);
   if(y>641)spans.push([464,645]);
   for(const [a,b] of spans)top(a,b,'#ce7242');
   top(291,351,'#d7c8b7');top(1016,1065,'#c7b9aa');
  }
 }
 // Erst Deckenbalken und Ringanker, dann einzelne Abschnitte des Walmdachs.
 function timber(n){
  if(n<=0)return;
  if(n>=18){material(walls,rafters);return}
  ctx.save();outline(rafters);ctx.clip();
  const rim=[160,470,776,1120,1490];
  const cut=[160,236,319,427,512,577,638,701,758,824,898,981,1063,1180,1490];
  ctx.beginPath();
  for(let k=0;k<Math.min(n,4);k++)ctx.rect(rim[k]-.5,345,rim[k+1]-rim[k]+1,112);
  for(let k=0;k<n-4;k++){
   const i=[6,7,5,8,4,9,3,10,2,11,1,12,0,13][k];
   ctx.rect(cut[i]-1,250,cut[i+1]-cut[i]+2,98);
  }
  ctx.clip();image(walls);ctx.restore();
 }
 // Dachschalung, Deckung von der Traufe zum First und Schornstein.
 function roofing(n){
  if(n<=0)return;
  const levels=[437,376,352,333,317,301,286,272,259,240];
  if(n<=9)box(0,levels[n],W,448,()=>material(glass,roof));
  else material(glass,roof);
  if(n>9){
   const bottom=290-(n-9)*30;
   box(800,bottom,977,303,()=>material(glass,flue));
  }
 }
 function openings(n){
  if(n<=0)return;
  if(n>=10){material(glass,endShell);return}
  // Die drei Glasfronten werden vom seitlichen Rahmen zum letzten Flügel geschlossen.
  const frames=[[410,471,584,695],[695,749,855,963],[1062,1130,1221,1375]];
  for(let j=0;j<3;j++){
   const k=Math.min(3,n-j*3);
   if(k<=0)continue;
   const f=frames[j];
   box(f[0],j===2?399:406,f[k],j===2?660:648,()=>image(glass));
  }
 }
 function finish(n){
  if(n<=0)return;
  // Die Fassade wird in Feldern verputzt, zuletzt folgen die Terrassenmöbel.
  const panels=[[1053,387,1395,669],[1010,346,1070,665],[280,345,370,660],[355,350,461,545],[450,370,665,533],[662,378,729,543],[724,380,927,541],[921,382,1014,536]];
  for(let k=0;k<Math.min(n,panels.length);k++)box(...panels[k],()=>material(home,houseOutline));
  if(n>=9)material(home,lastRoof);
  if(n>=10)box(134,645,1474,713,()=>material(home,houseOutline));
  if(n>=11)box(350,525,669,664,()=>image(home));
  if(n>=12)box(662,530,938,661,()=>image(home));
  if(n>=13)box(924,518,1055,661,()=>image(home));
 }
 function draw(n){
  if(!ctx||!loaded(land))return;
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  // Ein fester Garten und eine einzige Kameraposition für alle Bauteile.
  image(land);canvas.classList.add('painted');
  if(!ready||n===0)return;
  if(n===120){image(lit&&loaded(evening)?evening:home);return}
  if(n<106)foundation(n);
  if(n<106)masonry(n-16);
  if(n<106)timber(n-64);
  roofing(n-82);
  openings(n-96);
  finish(n-106);
 }
 const updateLabel=()=>{
  const playing=timer!==null;
  play.setAttribute('aria-pressed',String(playing));
  label.textContent=playing?'Pause':count===max?'Noch einmal':motion.matches?'Haus fertig bauen':count?'Weiterbauen':'Haus aufbauen';
  frame.setAttribute('aria-label',playing?'Aufbau pausieren':count===max?'Zurück zum Grundstück':count?'Nächsten Stein setzen':'Ersten Stein setzen');
 };
 function paint(){
  const full=count===max;
  if(!full){lit=false;lightWanted=false}
  lamp.hidden=!full||!ready;
  lamp.setAttribute('aria-pressed',String(lit));
  lamp.querySelector('span').textContent=lightWanted&&loadingLight?'Lädt …':lit?'Tag ansehen':'Licht an';
  draw(count);
  byId('demo-count').textContent=count;
  byId('photo-phase').textContent=lit?'Abendlicht · KI':point(count);
  byId('tap').hidden=!!count||timer!==null;
  range.value=count;range.style.setProperty('--value',(100*count/max)+'%');
  range.setAttribute('aria-valuetext',point(count)+', '+count+' von 120 Steinen');
  byId('demo-result').hidden=!full;
  adds.forEach(b=>b.disabled=full);
  const active=phases[count===0?0:count<=16?1:count<=64?2:count<=96?3:count<120?4:5];
  phases.forEach(b=>{b.setAttribute('aria-pressed',String(b===active));b.classList.toggle('built',Number(b.dataset.stage)<=count||b===active)});
  updateLabel();save.disabled=!ready;
  if(failed)setStatus('Ein Bild fehlt. Tippe auf „Bilder laden“, um es erneut zu versuchen.');
  else if(!ready&&count)setStatus('Die Baustelle wird vorbereitet …');
  else if(full)setStatus(lit?'Abendansicht der Demo. Das Licht ist an.':'Deine Demo ist fertig. Es wurde nichts bezahlt.');
  else if(timer)setStatus('Der Bungalow entsteht. Du kannst jederzeit pausieren.');
  else if(!count)setStatus('Die Demo ist kostenlos und löst keine Zahlung aus.');
  else setStatus(point(count)+' · '+count+' von 120 Steinen. Du kannst jederzeit weiterbauen.');
 }
 // Die optionale Abendansicht wird nur nach Antippen geladen.
 lamp.onclick=()=>{
  if(count!==max||!ready)return;
  lightWanted=!lightWanted;
  if(loaded(evening)||!lightWanted){lit=lightWanted;paint();return}
  if(!loadingLight){
   loadingLight=true;
   evening.onload=()=>{
    loadingLight=false;lit=lightWanted&&count===max;
    if(count===max)paint();
   };
   evening.onerror=()=>{
    const active=lightWanted&&count===max;
    loadingLight=false;lightWanted=false;lit=false;
    if(active){paint();setStatus('Die Abendansicht fehlt. Tippe auf „Licht an“, um es erneut zu versuchen.')}
   };
   evening.src='bilder/bau/abend-1344.webp';
  }
  paint();
 };
 function stop(){clearInterval(timer);timer=null}
 function change(n){stop();load();count=Math.max(0,Math.min(max,Math.round(n)));paint()}
 function auto(){
  if(timer!==null){stop();paint();return}
  load();
  if(failed)return;
  // Beim Start auf kleinen Displays die Baustelle und die Pause zusammen zeigen.
  const rect=frame.getBoundingClientRect();
  if(window.innerWidth<=760 && (rect.top<6||rect.bottom>window.innerHeight-72)){
   frame.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
  }
  if(count===max)count=0;
  if(motion.matches){change(max);return}
  timer=setInterval(()=>{
   if(!ready)return;
   count++;
   if(count===max)stop();
   paint();
  },88);
  paint();
 }
 const retry=byId('retry-bau');
 function error(){
  failed=true;stop();paint();retry.hidden=false;
 }
 function check(){
  if(pictures()){
   failed=false;retry.hidden=true;ready=true;paint();
  }else if(loaded(land))draw(count);
 }
 function load(){
  if(requested)return;
  requested=true;
  for(const img of textures){img.loading='eager';if(img.complete&&!loaded(img))error()}
  check();
 }
 textures.forEach(img=>{img.addEventListener('load',check);img.addEventListener('error',error)});
 retry.onclick=()=>{
  for(const img of textures)if(!loaded(img))img.src=img.getAttribute('src').split('?')[0]+'?neu='+Date.now();
  failed=false;requested=false;retry.hidden=true;load();paint();
 };
 frame.onclick=()=>timer!==null?auto():change(count===max?0:count+1);
 range.oninput=()=>change(Number(range.value));
 play.onclick=auto;
 adds.forEach(b=>b.onclick=()=>change(count+Number(b.dataset.demoAdd)));
 phases.forEach(b=>b.onclick=()=>change(Number(b.dataset.stage)));
 byId('demo-reset').onclick=()=>change(0);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer!==null){stop();paint()}});
 save.onclick=async()=>{
  stop();paint();
  if(!ready||!ctx)return;
  try{
   const out=document.createElement('canvas');out.width=1200;out.height=904;
   const c=out.getContext('2d');c.drawImage(canvas,0,0,1200,800);
   c.fillStyle='#10392f';c.fillRect(0,800,1200,104);
   c.fillStyle='#ffcb95';c.font='700 32px DM,sans-serif';c.fillText('DEMO  ·  '+(lit?'Abendlicht (KI)':point(count))+'  ·  '+count+' / 120',36,863);
   c.fillStyle='#fffef9';c.textAlign='right';c.font='26px DM,sans-serif';c.fillText('einhaus-vielenamen.github.io',1160,860);
   const blob=await new Promise(r=>out.toBlob(r,'image/png'));if(!blob)throw new Error();
   saveFile(blob,'Bungalow-Demo.png');
  }catch{setStatus('Das Bild konnte nicht erstellt werden. Bitte versuche es noch einmal.')}
 };
 window.EmilyHouse=Object.freeze({
  getState:()=>({count,total:max,running:timer!==null,lit,realCount,realGoal:null,phase:point(count)}),
  renderReal:n=>{realCount=n}
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){load();observer.disconnect()}
  },{rootMargin:'200px'});
  observer.observe(frame);
 }else load();
 document.addEventListener('click',event=>{
  if(timer!==null&&event.target.closest('[data-pay],[data-share],#open-letter')){stop();paint()}
 });
 frame.disabled=false;
 byId('interactive-controls').hidden=false;
 paint();
};
