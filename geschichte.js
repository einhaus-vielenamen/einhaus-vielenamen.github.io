'use strict';
// Blättern, vormerken und gestalten läuft auf dem Gerät. Kein Serverzustand.
(()=>{
 const get=id=>document.getElementById(id);
 const strip=get('album').querySelector('.chapters');
 const chapters=[...strip.querySelectorAll('button')];
 const pictures=get('comic-pictures');
 const panels=[...pictures.querySelectorAll('[data-panel]')];
 const captions=[...get('comic-caption').querySelectorAll('article')];
 const artButtons=[...document.querySelectorAll('[data-motif]')], art=get('card-art');
 const examples=[...document.querySelectorAll('[data-example]')];
 const text=get('wish');
 let page=0,down=null;
 function chooseArt(name){
  if(!artButtons.some(b=>b.dataset.motif===name))return;
  artButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.motif===name)));
  art.dataset.motif=name;art.src='bilder/album/'+name+'-750.webp';
  get('wish-feedback').textContent='';
 }
 function select(i,focus){
  page=(i+chapters.length)%chapters.length;
  const name=chapters[page].dataset.page;
  chapters.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===page)));
  panels.forEach(f=>{f.hidden=f.dataset.panel!==name});
  captions.forEach(c=>{c.hidden=c.dataset.caption!==name});
  if(focus)chapters[page].focus({preventScroll:true});
  if(!panels[page].hidden)panels[page].querySelector('img').loading='eager';
 }
 chapters.forEach((button,k)=>{
  button.onclick=()=>select(k,false);
  button.onkeydown=e=>{
   const keys={ArrowRight:k+1,ArrowLeft:k-1,Home:0,End:chapters.length-1};
   if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key],true)}
  };
 });
 pictures.addEventListener('touchstart',e=>{
  down=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
 },{passive:true});
 pictures.addEventListener('touchcancel',()=>{down=null},{passive:true});
 pictures.addEventListener('touchend',e=>{
  if(!down||!e.changedTouches.length)return;
  const t=e.changedTouches[0],x=t.clientX-down[0],y=t.clientY-down[1];
  down=null;
  if(Math.abs(x)>40 && Math.abs(x)>1.5*Math.abs(y))select(page+(x<0?1:-1),false);
 },{passive:true});
 get('album-to-card').addEventListener('click',()=>chooseArt(chapters[page].dataset.page));
 strip.hidden=false;
 for(const b of artButtons)b.onclick=()=>chooseArt(b.dataset.motif);
 get('card-art').dataset.motif='messen';
 document.querySelector('.art-picker').hidden=false;
 const updateExamples=()=>examples.forEach(b=>b.setAttribute('aria-pressed',String(text.value===b.dataset.example)));
 for(const b of examples)b.onclick=()=>{
  text.value=b.dataset.example;
  text.dispatchEvent(new Event('input',{bubbles:true}));
 };
 text.addEventListener('input',updateExamples);
 document.querySelector('.inspiration').hidden=false;
 // Bei ausgeschaltetem JavaScript bleibt der vollständige Brief als Aufklappelement lesbar.
 const letter=get('letter-sheet'),trigger=get('open-letter');
 if(typeof letter.showModal==='function'){
  const source=get('fuer-emily');
  get('handwriting').append(source.querySelector('article').cloneNode(true));
  const readLetter=()=>{
   if(!letter.open&&!document.querySelector('dialog[open]')){
    letter.showModal();document.documentElement.classList.add('overlay');letter.scrollTop=0;
   }
  };
  trigger.hidden=false;trigger.onclick=readLetter;
  get('family-letter').hidden=true;
  letter.querySelector('[data-close]').onclick=()=>letter.close();
  letter.addEventListener('click',e=>{
   if(e.target!==letter)return;
   const box=letter.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)letter.close();
  });
  letter.addEventListener('close',()=>{
   if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('overlay');
   if(location.hash==='#fuer-emily')history.replaceState(null,'','#unsere-geschichte');
  });
  const deepLink=()=>{if(location.hash==='#fuer-emily'){
   get('unsere-geschichte').scrollIntoView({block:'start'});readLetter();
  }};
  window.addEventListener('hashchange',deepLink);deepLink();
  window.addEventListener('pageshow',e=>{if(e.persisted&&letter.open)letter.close()});
 }
 const navItems=[...get('nav-links').querySelectorAll('a[href^="#"]')];
 const sections=navItems.map(a=>get(a.hash.slice(1)));
 const highlight=()=>{
  const edge=Math.min(196,window.innerHeight*.26);
  let current=sections.findIndex(el=>{const r=el.getBoundingClientRect();return r.top<=edge&&r.bottom>edge});
  navItems.forEach((a,i)=>{
   if(i===current)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
 };
 if('IntersectionObserver' in window){
  let pending=false;
  const request=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;highlight()})}};
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});
  addEventListener('hashchange',request);request();
 }
})();
