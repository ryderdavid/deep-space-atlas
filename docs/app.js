'use strict';
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const path = (i,small=false,view=0) => 'images/'+objects[i].views[view].code+(small?'-small':'-screen')+'.jpg';
const slug = w => w.name.toLowerCase().replaceAll(' ','-').replaceAll('’','');
const hashIndex = () => Math.max(0,objects.findIndex(w=>'#'+slug(w)===location.hash));
const clock = t => Math.floor(t/60)+':'+pad(Math.floor(t%60));
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const player = $('audio'), auto = $('auto'), rail = $('rail'), search = $('search');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let index=-1, continuous=false, generation=0, count=0;
let view=0;
const current=()=>objects[index].views[view];
function setLenses(node){
 node.replaceChildren(...objects[index].views.map((v,i)=>{
  const choice=document.createElement(objects[index].views.length>1?'button':'span');
  choice.textContent=v.telescope;
  if(objects[index].views.length>1){
   choice.setAttribute('aria-pressed',String(i===view));
   choice.onclick=()=>{if(view!==i){showPhoto(i);node.children[i].focus({preventScroll:true})}};
  }else choice.insertAdjacentHTML('afterbegin',icon('scope'));
  return choice;
 }));
}
function showPhoto(number){
 view=number;
 const w=objects[index],v=current(),photo=$('photo');
 $('year').textContent=v.date.slice(-4);
 $('credit').textContent='Image: '+v.credit.split(' The original observations')[0];
 $('credit').href=v.source;
 $('space').classList.toggle('multiLine',v.credit.length>90);
 photo.alt=w.alt+' '+v.telescope+' observation.';
 photo.onload=()=>{
  if(!reduce.matches)photo.animate([{opacity:.6},{opacity:1}],{duration:350});
  const next=new Image();next.src=path((index+1)%objects.length);
 };
 photo.classList.toggle('wide',['weic2427a','opo0328a'].includes(v.code));
 photo.style.objectPosition=({'heic0506a':'70% center','weic2216b':'50% 38%','weic2503a':'center 48%','weic2415a':'left center','heic0910i':'35% center'})[v.code]||'center';
 photo.src=path(index,false,view);
 setLenses($('lenses'));
 if($('viewer').open)loadLarge();
}
function autoplay(on){
 continuous=on;
 auto.setAttribute('aria-checked',String(on));
}
function play(){
 const id=generation;
 player.play().catch(e=>{
  if(id!==generation || e.name==='AbortError')return;
  autoplay(false);
  $('feedback').textContent=e.name==='NotAllowedError'?'Tap Play narration to continue.':'Audio unavailable. Tap play to retry.';
 });
}
function toggle(){
 if(!player.paused){player.pause();return}
 if(player.ended)player.currentTime=0;
 if(player.error)player.load();
 play();
}
function progress(){
 const total=player.duration||objects[index].duration||0;
 const pos=player.currentTime||0;
 $('seek').value=total?pos/total*100:0;
 $('seek').setAttribute('aria-valuetext',clock(pos)+' of '+clock(total));
 $('wave').style.setProperty('--progress',$('seek').value+'%');
 $('time').textContent=clock(Math.round(Math.max(0,total-pos)));
 $('scriptClock').textContent=clock(pos)+' / '+clock(Math.round(total));
 $('scriptSeek').value=$('seek').value;
 $('scriptSeek').setAttribute('aria-valuetext',$('seek').getAttribute('aria-valuetext'));
}
function drawRail(){
 count=Math.max(2,Math.min(8,Math.floor((rail.clientWidth+4)/(innerWidth<=600?107:innerWidth<=900?126:138))));
 const start=Math.min(objects.length-count,Math.max(0,index-Math.floor(count/2)));
 rail.style.setProperty('--count',count);
 rail.replaceChildren(...objects.slice(start,start+count).map((w,j)=>{
  const n=start+j, button=document.createElement('button');
  button.className='stop';
  button.setAttribute('aria-current',String(n===index));
  button.innerHTML='<span class="orb"><img alt="" src="'+path(n,true)+'"></span><span class="label">'+w.name+'</span>';
  button.onclick=()=>{go(n);rail.querySelector('[aria-current=true]').focus({preventScroll:true})};
  return button;
 }));
}
function go(i,shouldPlay=continuous&&!player.paused,update=true){
 i=(i+objects.length)%objects.length;
 if(index===i)return;
 index=i;generation++;
 const w=objects[i];
 player.pause();
 player.src='audio/'+pad(i+1)+'.mp3?v=2';
 player.load();
 $('feedback').textContent='';
 if(update && location.hash!=='#'+slug(w))history.replaceState(null,'','#'+slug(w));
 document.title=w.name+' · Deep Space Atlas';
 $('name').textContent=w.name;
 $('name').className=w.name.length>=19?'longest':w.name.length>=14?'long':'';
 $('counter').innerHTML=pad(i+1)+' <span>/ '+objects.length+'</span>';
 $('kind').textContent=w.kind;
 $('headline').textContent=w.title;
 $('story').replaceChildren(...w.story.map(s=>{const p=document.createElement('p');p.textContent=s;return p}));
 $('distanceValue').textContent=w.distance+' ly';
 $('distanceValue').title=w.distance+' light-years';
 $('constellation').textContent=w.constellation;
 showPhoto(0);
 if(!reduce.matches)$('story').animate([{opacity:.35},{opacity:1}],{duration:270});
 drawRail();progress();
 if($('transcript').open)fillTranscript();
 if(shouldPlay)play();
 if(innerWidth<=900 && scrollY>0)window.scrollTo(0,0);
}
function list(){
 const q=search.value.toLowerCase().trim();
 const nodes=[];
 objects.forEach((w,i)=>{
  if(![w.name,w.alias,w.constellation,...w.views.map(v=>v.telescope),w.title,w.kind,...w.story,...w.narration].join(' ').toLowerCase().includes(q))return;
  const b=document.createElement('button');
  b.setAttribute('aria-current',String(index===i));
  b.innerHTML='<img alt="" src="'+path(i,true)+'">'+w.name+'<span>'+w.kind+'</span>';
  b.onclick=()=>{$('catalog').close();go(i)};
  nodes.push(b);
 });
 $('results').replaceChildren(...nodes);
 if(!nodes.length)$('results').textContent='No matching objects.';
}
function details(){
 const w=objects[index],v=current();
 $('detailsName').textContent=w.name;
 $('art').textContent=w.alt;
 $('method').textContent=v.telescope+(v.instrument?' · '+v.instrument:'')+' · Released '+v.date+'. '+(index===29?'The foreground cluster is seen as it was 4.6 billion years ago.':index===26?'The four distant galaxies are about 300 million light-years away.':'About '+w.distance+' light-years away in '+w.constellation+'.');
 $('fullCredit').textContent=v.credit;
 $('report').href=v.source;
 $('report').innerHTML='Original observation '+icon('external');
 $('reading').hidden=!w.reading;
 if(w.reading)$('reading').href=w.reading;
 $('details').showModal();$('details').scrollTop=0;
}
for(const dialog of document.querySelectorAll('dialog')){
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))dialog.close();
 };
 dialog.onclose=()=>{if(dialog.dataset.resume==='yes' && (dialog.dataset.object===String(index)||continuous))play();delete dialog.dataset.resume};
}
function openDialog(dialog,show){
 if(!player.paused){player.pause();dialog.dataset.resume='yes';dialog.dataset.object=String(index)}
 show();
}
$('browse').onclick=()=>openDialog($('catalog'),()=>{search.value='';list();$('catalog').showModal();$('catalog').scrollTop=0;search.focus({preventScroll:true})});
search.oninput=list;
$('about').onclick=()=>openDialog($('details'),details);
$('prev').onclick=()=>go(index-1);
$('forward').onclick=()=>go(index+1);
function fillTranscript(){
 const w=objects[index];
 $('transcriptTitle').textContent=w.name;
 $('scriptText').replaceChildren(...[...w.story,...w.narration].map(line=>{
  const p=document.createElement('p');p.textContent=line;return p;
 }));
 $('scriptText').scrollTop=0;
 progress();
}
$('readAlong').onclick=()=>{fillTranscript();$('transcript').showModal()};
$('scriptPlay').onclick=$('listen').onclick=toggle;
auto.onclick=()=>{autoplay(!continuous);if(continuous && player.paused)toggle()};
$('scriptSeek').oninput=$('seek').oninput=e=>{if(player.duration)player.currentTime=player.duration*e.target.value/100;progress()};
player.ontimeupdate=player.onloadedmetadata=progress;
player.onplay=player.onpause=()=>{
 const paused=player.paused;
 $('scriptPlay').innerHTML=icon(paused?'play':'pause');
 $('scriptPlay').setAttribute('aria-label',paused?'Play narration':'Pause narration');
 $('listen').innerHTML=icon(paused?'play':'pause')+'<span>'+(paused?'Play narration':'Pause narration')+'</span>';
 if(!paused)$('feedback').textContent='';
};
player.onended=()=>{
 if(continuous && index<objects.length-1){go(index+1,true);return}
 autoplay(false);player.currentTime=0;progress();
};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('full').hidden=true}
};
document.onfullscreenchange=()=>{
 $('full').innerHTML=icon(document.fullscreenElement?'collapse':'expand');
 $('full').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen');
};
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1))}
 if(e.code==='Space'&&!e.target.matches('button,a')){e.preventDefault();toggle()}
};
let start,swiped=false;
$('space').ontouchstart=e=>{swiped=false;start=e.touches.length===1?e.touches[0]:null};
$('space').ontouchend=e=>{
 if(!start)return;
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.4){swiped=true;go(index+(dx<0?1:-1))}
 start=null;
};
function layout(){
 if(innerWidth<=600){
  document.querySelector('.eyebrow').append(auto);
  $('space').append($('prev'),$('forward'));
 }else if(auto.parentElement!==document.querySelector('.options')){
  document.querySelector('.options').prepend(auto);
  rail.before($('prev'));rail.after($('forward'));
 }
 drawRail();
}
window.onresize=()=>{layout();if($('viewer').open)fitImage()};
window.onhashchange=()=>{document.querySelector('dialog[open]')?.close();go(hashIndex(),false,false)};
for(let i=0;i<43;i++){
 const bar=document.createElement('i');
 bar.style.height=(4+Math.abs(Math.sin(i*13.7)*Math.cos(.32*i))*25+(i%3)*2)+'px';
 $('wave').append(bar);
}
go(hashIndex(),false,false);layout();

const stage=$('stage'),large=$('large');
let scale=1, x=0, y=0, drag=null, request=0;
const pointers=new Map();
const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
function paint(){
 const maxX=Math.max(0,(large.clientWidth*scale-stage.clientWidth)/2);
 const maxY=Math.max(0,(large.clientHeight*scale-stage.clientHeight)/2);
 x=Math.min(maxX,Math.max(-maxX,x));y=Math.min(maxY,Math.max(-maxY,y));
 large.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
 stage.classList.toggle('movable',scale>1);
 $('minus').disabled=scale<=1;$('plus').disabled=scale>=8;
 $('fit').textContent=scale===1?'Fit':Math.round(scale*100)+'%';
}
function fitImage(){scale=1;x=y=0;paint()}
function magnify(factor,cx=0,cy=0){
 const next=Math.max(1,Math.min(8,scale*factor));
 x=cx+(x-cx)*next/scale;y=cy+(y-cy)*next/scale;scale=next;paint();
}
function loadLarge(){
 const w=objects[index],v=current(),n=++request;
 $('viewerName').textContent=w.name;
 $('viewerCredit').textContent='Image: '+v.credit.split(' The original observations')[0];
 $('viewerCredit').href=v.source;
 setLenses($('viewerLens'));
 large.alt=w.alt;
 large.src=$('photo').src;
 large.onload=paint;fitImage();
 $('loading').textContent='Loading high resolution…';
 const high=new Image();
 high.onload=()=>{if(n===request){large.src=high.src;$('loading').textContent=''}};
 high.onerror=()=>{if(n===request)$('loading').textContent='Preview only. Full image unavailable.'};
 high.src='images/'+v.code+'.jpg';
}
$('zoom').onclick=$('enlarge').onclick=()=>{
 if(swiped){swiped=false;return}
 $('viewer').showModal();loadLarge();
};
$('minus').onclick=()=>magnify(1/1.5);
$('plus').onclick=()=>magnify(1.5);
$('fit').onclick=fitImage;
stage.onwheel=e=>{
 e.preventDefault();const rect=stage.getBoundingClientRect();
 magnify(Math.exp(-e.deltaY*.002),e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
};
stage.ondblclick=()=>{if(scale>1)fitImage();else magnify(2)};
stage.onpointerdown=e=>{
 stage.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,e);
 drag={x:e.clientX-x,y:e.clientY-y,id:e.pointerId};
};
stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 const before=pointers.size===2?span():0;
 pointers.set(e.pointerId,e);
 if(before){magnify(span()/before);return}
 if(scale<=1||drag?.id!==e.pointerId)return;
 x=e.clientX-drag.x;y=e.clientY-drag.y;paint();
};
stage.onpointerup=stage.onpointercancel=e=>{
 pointers.delete(e.pointerId);
 const [last]=pointers.values();
 drag=last?{x:last.clientX-x,y:last.clientY-y,id:last.pointerId}:null;
};
$('viewer').addEventListener('close',()=>{request++;large.removeAttribute('src');drag=null;pointers.clear()});
