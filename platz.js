'use strict';
// Positions in the photograph always refer to the untrimmed 1,000 × 1,000 image.
(function(root){
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const fmt=n=>n.toLocaleString('de-DE');
 const unit=n=>[((n-1)%1000+.5)/1000,(Math.floor((n-1)/1000)+.5)/1000];
 function project(n,w,h,ratio,px,py){
   const W=Math.max(w,h*ratio),H=W/ratio,[u,v]=unit(n);
   return [u*W-(W-w)*px,v*H-(H-h)*py];
 }
 function move(n,key,step){
   let x=(n-1)%1000,y=Math.floor((n-1)/1000);
   if(key==='ArrowLeft')x-=step;
   if(key==='ArrowRight')x+=step;
   if(key==='ArrowUp')y-=step;
   if(key==='ArrowDown')y+=step;
   return 1+clamp(y,0,999)*1000+clamp(x,0,999);
 }
 function placeBox(x,y,{w,h,tw,th,left,bottom,top}){
   const px=x,py=y;
   const free=h-bottom-py-th;
   const under=free>=17||free>py-top-th;
   const ty=clamp(under?py+Math.min(free,th<70?23:37):py-th-(th<70?20:34),top,h-bottom-th);
   const tx=clamp(px-tw*.5,left,w-tw-8);
   return {px,py,tx,ty,endY:under?ty:ty+th,endX:clamp(px,tx+15,tx+tw-15)};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={unit,project,move,placeBox};return}
 // Cream paper breaks into photograph-sized tiles. This border is decoration, independent of the actual selection.
 function edge(canvas,w,h){
   const ctx=canvas.getContext('2d');if(!ctx)return;
   const phone=matchMedia('(max-width:760px)').matches;
   const dpr=Math.min(2,root.devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   const W=canvas.width,H=canvas.height;
   const count=phone?28:Math.round(h/Math.min(27,Math.max(14,w*.028)));
   const depth=phone?7:10;
   let seed=444;
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
   for(let j=0;j<count;j++){
     const y=Math.round(j*(phone?W:H)/count);
     const dy=Math.round((j+1)*(phone?W:H)/count)-y;
     const near=.5+.4*Math.sin(j/3.6)+.33*Math.sin(j/1.53);
     for(let i=0;i<depth;i++){
       const x=Math.round(i*(phone?H*.012:W*.024)),dx=Math.round((i+1)*(phone?H*.012:W*.024))-x;
       const t=phone?i-1.6-near:i-3.1-near;
       let a=t<=-.9?1:t>4?0:clamp(.65-t*.195+(random()-.5)*.81,0,1);
       if(t>=1.35&&random()<.45)a=0;
       if(t>3&&random()<.73)a=0;
       ctx.fillStyle='#fffbf3';ctx.globalAlpha=a;
       if(phone)ctx.fillRect(y,H-x-dx,dy,dx);else ctx.fillRect(x,y,dx,dy);
     }
   }
 }
 function start(photo,input,value){
   const get=k=>document.getElementById(k),frame=get('explore'),layer=get('first-stone');
   const label=get('try-label'),pin=get('locator'),help=get('seat-help'),caption=get('picture-caption');
   const initial=447386;
   let current=initial,chosen=false,adjusted=false,raf=0,sketch=false;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const ruler=document.createElement('canvas').getContext('2d');
   function measureText(field){
     if(!ruler)return 0;
     const css=getComputedStyle(field);ruler.font=css.fontSize+' '+css.fontFamily;
     return ruler.measureText(field.value).width;
   }
   function position(){
     const w=frame.clientWidth,h=frame.clientHeight;
     if(!w||!h||layer.hidden)return;
     const [px,py]=getComputedStyle(photo).objectPosition.split(' ').map(v=>parseFloat(v)/100);
     const [x,y]=project(current,w,h,photo.naturalWidth/photo.naturalHeight||1.8,px,py);
     const phone=matchMedia('(max-width:760px)').matches;
     const width=measureText(input);
     const margin=phone?39:60;
     label.style.setProperty('--pin-width',Math.ceil(width+margin+3)+'px');
     const th=label.offsetHeight,tw=label.offsetWidth;
     const left=phone?8:Math.round(.14*w);
     const bottom=Math.max(6,h-caption.offsetTop+7);
     const top=x>w-(phone?64:138)-tw/2?(phone?62:78):9;
     const {px:cx,py:cy,tx,ty,endX,endY}=placeBox(x,y,{w,h,tw,th,left,bottom,top});
     pin.style.left=cx+'px';pin.style.top=cy+'px';
     label.style.left=tx+'px';label.style.top=ty+'px';
     get('needle').setAttribute('d','M'+cx+' '+cy+' L'+endX+' '+endY);
     const outside=x<0||x>w||y<0||y>h;
     pin.hidden=outside;get('thread').style.visibility=outside?'hidden':'visible';
     const number='Demo · Nr. '+fmt(current);
     if(get('pin-label').textContent!==number)get('pin-label').textContent=number;
     const entered=!!value();
     label.classList.toggle('filled',entered);
     const message=outside?'Platz außerhalb des Ausschnitts.':adjusted?'Nächster freier Platz':entered?'Dein Stein im Film':chosen?'Jetzt Namen eintragen':'Tippe auf deinen Platz im Bild.';
     if(help.textContent!==message)help.textContent=message;
     layer.dataset.seat=(entered||chosen)?String(current):'';
     get('cover-film').querySelector('span').textContent=entered?'Mein Film':'Mosaikfilm';
   }
   function schedule(redraw=false){
     sketch=sketch||redraw;
     if(!raf)raf=requestAnimationFrame(()=>{
       raf=0;
       if(sketch){edge(get('cut-paper'),layer.clientWidth,layer.clientHeight);sketch=false}
       position();
     });
   }
   function choose(n,changed=false){
     current=n;chosen=true;adjusted=changed;position();
     get('place-status').textContent=(changed?'Beispielplatz belegt. ':'')+'Testplatz '+fmt(n)+' ausgewählt.';
     if(!reduced.matches&&pin.animate){
       pin.animate([{scale:1.75,opacity:.6},{scale:1,opacity:1}],{duration:380,easing:'ease-out'});
     }
   }
   if(root.ResizeObserver){
     const observer=new ResizeObserver(()=>schedule(true));
     observer.observe(layer);observer.observe(frame);observer.observe(caption);observer.observe(label);
   }else root.addEventListener('resize',()=>schedule(true));
   photo.addEventListener('load',()=>schedule(true));
   document.fonts.ready.then(()=>schedule(true));
   schedule(true);
   return {choose,position,seat:()=>current,has:()=>chosen||!!value(),reset(){current=initial;chosen=false;adjusted=false;position()}};
 }
 root.Ort={start,move,unit,project};
})(typeof window==='undefined'?globalThis:window);
