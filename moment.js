'use strict';
// Die Story entsteht nur auf dem Gerät. Der einzige kodierte Link ist die Projektadresse.
(()=>{
 const get=id=>document.getElementById(id);
 const dialog=get('story-sheet'),canvas=get('format-photo'),note=get('format-message');
 const from=get('format-from'),to=get('format-to'),save=get('save-format'),send=get('share-format');
 const source=document.querySelector('#explore img');
 const tone=new Image();
 tone.src=document.body.dataset.phase==='public-demo'?'mosaik-ton.webp':'bilder/ton.webp';
 const painter=()=>window.Ton.painter(tone.naturalWidth?tone:null,window.Path2D);
 const url=CONFIG.projectUrl;
 let current=0,file=null,link=null,timer,qr,seat=0;
 const clean=window.Ton.clean,valid=window.Ton.valid;
 function clear(){
   clearTimeout(timer);
   if(link)URL.revokeObjectURL(link);
   link=null;file=null;
   save.removeAttribute('href');save.setAttribute('aria-disabled','true');send.hidden=true;
 }
 function draw(a,b){
   const c=canvas.getContext('2d',{alpha:false});
   c.fillStyle='#0a322a';c.fillRect(0,0,1080,1920);
   const label=(txt,y,font,color='#fffbec',max=970,x=540)=>{
     c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y,max);
   };
   if(seat){
     // The complete image in the numbered keepsake shows even the outermost places.
     c.fillStyle='#fffbf3';c.fillRect(0,0,1080,860);
     label('Ein Stein für Emily.',148,'italic 82px Fraunces','#a34527');
     const h=Math.round(1080*source.naturalHeight/source.naturalWidth),top=231;
     c.drawImage(source,0,top,1080,h);
     c.fillStyle='#fffbf3';
     for(let i=0;i<45;i++){
       c.globalAlpha=.32+.32*Math.cos(i*2.7);c.fillRect(i*24,top,24,16);
       c.globalAlpha=1;c.fillRect(i*24,top-1,24,2+Math.floor(10*(1+Math.sin(i*1.7))));
     }
     c.fillStyle='#0a322a';c.fillRect(0,top+h,1080,1080);
     const [u,v]=window.Ort.unit(seat),mx=Math.round(u*1080),my=top+Math.round(h*v);
     const y=my+(v<.48?1:-1)*85,px=Math.max(210,Math.min(870,mx));
     c.strokeStyle='#fffbef';c.lineWidth=4;c.beginPath();c.moveTo(mx,my);c.lineTo(px,y);c.stroke();
     c.fillStyle='#fff7e2';c.beginPath();c.roundRect(px-190,y-36,380,72,17);c.fill();
     label('Demo · Nr. '+seat.toLocaleString('de-DE'),y,'700 36px DM','#173b30',345,px);
     c.save();c.shadowBlur=28;c.shadowColor='#ffad25';c.fillStyle='#ffbd60';
     c.beginPath();c.roundRect(mx-13,my-13,26,26,4);c.fill();c.stroke();c.restore();
     c.save();c.translate(38,816);c.scale(1004/1080,1004/1080);
     painter().pair(c,{name:a,tone:1,mark:2},{name:b,tone:0,mark:0},{on:true});
     c.restore();
     label('Eine Million Plätze.',1172,'95px Fraunces');
     label('Am liebsten mit dir.',1282,'italic 103px Fraunces','#ffc78f');
     c.strokeStyle='#df9560';c.lineCap='round';c.lineWidth=5;
     c.beginPath();c.moveTo(300,1364);c.quadraticCurveTo(505,1343,773,1355);c.stroke();
     label('Wo wäre dein Platz im Bild?',1432,'43px DM');
   }else{
     const ratio=source.naturalWidth/source.naturalHeight;
     const width=1000*ratio;
     c.drawImage(source,-(width-1080)*.62,0,width,1000);
     const shade=c.createLinearGradient(0,0,0,1000);
     shade.addColorStop(0,'#061e19a8');shade.addColorStop(.21,'#00141100');
     shade.addColorStop(.57,'#0a322a00');shade.addColorStop(1,'#0a322a');
     c.fillStyle=shade;c.fillRect(0,0,1080,1000);
     c.save();c.translate(38,695);c.scale(1004/1080,1004/1080);
     painter().pair(c,{name:a,tone:0,mark:0},{name:b,tone:1,mark:2},{on:true});
     c.restore();
     label('Eine Million Plätze.',1058,'100px Fraunces');
     label('Am liebsten mit dir.',1183,'italic 104px Fraunces','#ffc78f');
     c.strokeStyle='#df9560';c.lineCap='round';c.lineWidth=5;
     c.beginPath();c.moveTo(300,1273);c.quadraticCurveTo(505,1252,773,1264);c.stroke();
     label('Ein Zuhause für Emily',1370,'55px Fraunces');
     label('Probiere deinen Namen im Bild aus.',1440,'40px DM','#fffbec');
   }
   qr??=window.makeLocalQR(url);
   const step=Math.floor(218/qr.length),side=qr.length*step,x=Math.floor((1080-side)/2);
   c.fillStyle='#fff';c.fillRect(x,1496,side,side);
   c.fillStyle='#082e27';
   qr.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')c.fillRect(x+i*step,1496+j*step,step,step)}));
   label('Ein Haus · viele Namen    /    Demo mit KI-Wunschbild',1787,'30px DM','#c3d6c9');
   canvas.setAttribute('aria-label','Zwei Probesteine im Familienbild. '+(seat?'Demoplatz '+seat.toLocaleString('de-DE')+'. ':'')+a+' und '+b+'. Eine Million Plätze. Am liebsten mit dir.');
 }
 async function render(){
   const token=++current;
   clear();
   const a=clean(from.value),b=clean(to.value);
   if(!valid(a)||!valid(b)){
     canvas.hidden=true;note.textContent='Verwende kurze Namen ohne Sonderzeichen.';return;
   }
   note.textContent='';
   try{
     if(!source.complete||!source.naturalWidth)await source.decode();
     await document.fonts.ready;
     if(!dialog.open||token!==current)return;
     draw(a||'Ich',b||'Du');canvas.hidden=false;
     timer=setTimeout(()=>canvas.toBlob(blob=>{
       if(!dialog.open||token!==current)return;
       if(!blob){note.textContent='Das Bild konnte nicht erstellt werden.';return}
       link=URL.createObjectURL(blob);save.href=link;save.removeAttribute('aria-disabled');
       if(navigator.share&&navigator.canShare&&typeof File==='function'){
         try{
           file=new File([blob],save.download,{type:blob.type});
           send.hidden=!navigator.canShare({files:[file]});
         }catch{send.hidden=true}
       }
     },'image/png'),120);
   }catch{if(token===current)note.textContent='Das Bild fehlt. Lade die Seite bitte neu.'}
 }
 function compose(event){
   if(get('share-sheet').open)closeSheet(get('share-sheet'));
   const useFilm=event?.currentTarget?.id==='make-story';
   const pin=get(useFilm?'film-pin':'first-stone');
   seat=Number(pin.dataset?.seat)||0;
   if(!Number.isInteger(seat)||seat<1||seat>1000000)seat=0;
   const value=clean(useFilm&&seat?pin.dataset.label||'':get('try-name').value);
   save.download=seat?'Ein-Stein-fuer-Emily-'+seat+'.png':'Ein-Haus-viele-Namen-Story.png';
   from.value=valid(value)?value:'';to.value='';
   openSheet(dialog);render();
 }
 from.oninput=to.oninput=render;
 for(const el of document.querySelectorAll('[data-story], #make-story'))el.onclick=compose;
 send.onclick=async()=>{
   if(!file)return;
   try{await navigator.share({files:[file]})}
   catch(e){if(e.name!=='AbortError')note.textContent='Speichere das Bild und wähle es in deiner Story aus.'}
 };
 get('format-copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(url);note.textContent='Link kopiert. In deiner Story kannst du ihn als Link-Sticker einsetzen.'}
   catch{note.textContent=url}
 };
 dialog.addEventListener('close',()=>{
   current++;clear();from.value=to.value='';seat=0;canvas.width=1080;
   canvas.setAttribute('aria-label','Vorschau des Storybilds');
 });
 for(const a of document.querySelectorAll('a[href="#namenswand"],a[href="#tagebuch"]')){
   a.addEventListener('click',()=>{get(a.hash.slice(1)).open=true});
 }
})();
