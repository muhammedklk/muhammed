const $ = selector => document.querySelector(selector);
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';

// Track internal navigation clicks so page changes stay instant while first visits & reloads show preloader
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest('a[href]');
 if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
 const href=a.getAttribute('href')||'';
 if(!href||href.startsWith('#')||href.startsWith('mailto:')||href.startsWith('tel:')||href.startsWith('javascript:'))return;
 try{
  const url=new URL(href,location.href);
  const sameHost=url.protocol==='file:'?location.protocol==='file:':url.origin===location.origin;
  if(sameHost&&(url.pathname!==location.pathname||url.search!==location.search)){
   sessionStorage.setItem('mk_nav',String(Date.now()));
  }
 }catch(err){}
});

const header=$('header');
if(header){const stick=()=>header.classList.toggle('stuck',scrollY>8);stick();addEventListener('scroll',stick,{passive:true})}
const gallery=$('.projects');
const views=document.querySelectorAll('[data-view]');
views.forEach(btn=>btn.onclick=()=>{gallery.classList.toggle('list',btn.dataset.view==='list');views.forEach(b=>b.setAttribute('aria-pressed',b===btn))});
const menu=$('.menu');
function setMenu(open){menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');$('#nav').classList.toggle('show',open)}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),toggle=$('.motion');
let paused=false;
const animNodes=[...document.querySelectorAll('.reveal,.reveal-text,.reveal-fade')];
document.querySelectorAll('.tool-group').forEach(g=>g.querySelectorAll('.tool').forEach((t,idx)=>{t.style.transitionDelay=Math.min(idx*42,280)+'ms'}));
function motion(stop){
 paused=stop;document.documentElement.classList.toggle('paused',paused);
 if(toggle){toggle.title=stop?'Play animations':'Pause animations';toggle.setAttribute('aria-label',toggle.title);toggle.innerHTML=icon(stop?'play':'pause');}
 if(stop){
  animNodes.forEach(el=>{el.style.transitionDelay='';el.classList.add('in');el.getAnimations().forEach(a=>a.finish())});
  document.querySelectorAll('.accordion details').forEach(d=>d.getAnimations().forEach(a=>a.finish()));
 }
}
motion(reduce.matches);reduce.addEventListener('change',()=>motion(reduce.matches));if(toggle)toggle.onclick=()=>motion(!paused);
if(!paused)document.documentElement.classList.add('anim-on');
let remainingReveals=new Set(animNodes);
const showReveal=(el,delay=0)=>{
 remainingReveals.delete(el);
 if(paused){el.classList.add('in');return}
 el.style.transitionDelay=delay+'ms';
 el.classList.add('in');
 setTimeout(()=>{el.style.transitionDelay=''},960+delay);
};
const reveal=new IntersectionObserver(entries=>{
 let batch=0;
 entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  reveal.unobserve(entry.target);
  const rect=entry.target.getBoundingClientRect();
  const delay=rect.top>window.innerHeight*.35?Math.min(batch*95,380):Math.min(batch*65,240);
  batch++;
  showReveal(entry.target,delay);
 });
},{rootMargin:'0px 0px -40px 0px',threshold:0.04});
const flushBottom=()=>{
 if(!remainingReveals.size)return;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-40){
  let i=0;
  [...remainingReveals].forEach(el=>{
   reveal.unobserve(el);
   showReveal(el,Math.min(i*70,280));
   i++;
  });
  removeEventListener('scroll',flushBottom);
 }
};
const startReveal=()=>{
 if(paused){animNodes.forEach(el=>showReveal(el,0));return}
 animNodes.forEach(el=>reveal.observe(el));
 addEventListener('scroll',flushBottom,{passive:true});
 flushBottom();
};
if(document.documentElement.classList.contains('pre-lock')){
 addEventListener('mk:prelift',startReveal,{once:true});
}else{
 requestAnimationFrame(startReveal);
}
// Smooth FAQ & Accordion open/close animations (single item open per accordion)
document.querySelectorAll('.accordion').forEach(accordion=>{
 const items=[...accordion.querySelectorAll('details')];
 const state=new WeakMap();
 const ease='cubic-bezier(.22,.78,.2,1)';
 const cancelAnims=el=>{
  const s=state.get(el);
  if(!s)return;
  if(s.active){s.active.cancel();s.active=null}
  if(s.body){s.body.cancel();s.body=null}
 };
 const closeItem=details=>{
  if(!details.open||details.classList.contains('closing'))return;
  cancelAnims(details);
  if(paused||reduce.matches){details.open=false;return}
  const summary=details.querySelector('summary'),content=details.querySelector('p');
  if(!summary){details.open=false;return}
  details.classList.add('closing');
  const startH=details.offsetHeight,endH=summary.offsetHeight;
  details.style.height=startH+'px';
  details.style.overflow='hidden';
  const entry={active:null,body:null};
  entry.active=details.animate([{height:startH+'px'},{height:endH+'px'}],{duration:340,easing:ease});
  if(content)entry.body=content.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-6px)'}],{duration:220,easing:ease,fill:'forwards'});
  state.set(details,entry);
  entry.active.onfinish=()=>{entry.active=null;details.open=false;details.classList.remove('closing');details.style.height='';details.style.overflow='';if(entry.body){entry.body.cancel();entry.body=null}};
  entry.active.oncancel=()=>{details.classList.remove('closing');details.style.height='';details.style.overflow=''};
 };
 const openItem=details=>{
  cancelAnims(details);
  details.classList.remove('closing');
  if(paused||reduce.matches){details.open=true;return}
  const content=details.querySelector('p');
  const startH=details.offsetHeight;
  details.style.height=startH+'px';
  details.style.overflow='hidden';
  details.open=true;
  const endH=details.scrollHeight;
  const entry={active:null,body:null};
  entry.active=details.animate([{height:startH+'px'},{height:endH+'px'}],{duration:400,easing:ease});
  if(content)entry.body=content.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,delay:40,easing:ease,fill:'both'});
  state.set(details,entry);
  entry.active.onfinish=()=>{entry.active=null;details.style.height='';details.style.overflow='';if(entry.body){entry.body.cancel();entry.body=null}};
  entry.active.oncancel=()=>{details.style.height='';details.style.overflow=''};
 };
 items.forEach(details=>{
  const summary=details.querySelector('summary');
  if(!summary)return;
  summary.addEventListener('click',e=>{
   if(paused||reduce.matches){
    if(!details.open)items.forEach(other=>{if(other!==details)other.open=false});
    return;
   }
   e.preventDefault();
   if(!details.open||details.classList.contains('closing')){
    items.forEach(other=>{if(other!==details)closeItem(other)});
    openItem(details);
   }else{
    closeItem(details);
   }
  });
 });
});
let timer;
if($('.copy'))$('.copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('.email').textContent);$('.feedback').textContent='Email copied'}
 catch{const range=document.createRange();range.selectNodeContents($('.email'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('.feedback').textContent='Address selected. Copy to clipboard.'}
 clearTimeout(timer);timer=setTimeout(()=>$('.feedback').textContent='',3500);
};
const india=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
function clock(){$('time').textContent=india.format(new Date())+' IST'}clock();setInterval(clock,15000);$('#year').textContent=new Date().getFullYear();
const filters=document.querySelectorAll('[data-group]');
filters.forEach(filter=>filter.onclick=()=>{
 const group=filter.dataset.group;
 filters.forEach(b=>b.setAttribute('aria-pressed',filter===b));
 let total=0;
 document.querySelectorAll('.project').forEach(a=>{
   a.hidden=group!=='All'&&a.dataset.category!==group;
   if(!a.hidden){
    reveal.unobserve(a);
    remainingReveals.delete(a);
    a.classList.add('in');
    if(!paused&&!reduce.matches){
     const fx=a.animate([{opacity:0,transform:'translate3d(0,28px,0) scale(.97)'},{opacity:1,transform:'none'}],{duration:520,delay:Math.min(total*70,280),easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
     fx.onfinish=()=>fx.cancel();
    }
    total++;
   }
 });
 $('#count').textContent=total+' '+(total===1?'project':'projects');
});
const form=$('form');
if(form){
 form.onsubmit=event=>{
   event.preventDefault();
   const fields=new FormData(form), subject='Project enquiry — '+fields.get('service');
   const message='Hi Muhammed,\n\n'+fields.get('details').trim()+'\n\n'+fields.get('name').trim()+'\n'+fields.get('email').trim();
   const wa=event.submitter?.value==='whatsapp';
   const url=wa?'https://wa.me/919656216086?text='+encodeURIComponent(subject+'\n\n'+message):'mailto:muhammedklkm@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
   if(wa)window.open(url,'_blank','noopener,noreferrer');else location.href=url;
   $('form .note').textContent=wa?'Review your draft in WhatsApp before sending.':'Send from your email app. If it didn’t open, copy the address above and paste your brief into a new email.';
 };
}
const stage=$('#tools-stage');
if(stage){
 const tools=[
  ['figma','Figma'],['photoshop','Adobe Photoshop'],['canva','Canva'],['html5','HTML5'],
  ['css3','CSS3'],['javascript','JavaScript'],['react','React'],['antigravity','Antigravity'],
  ['chatgpt','ChatGPT'],['gemini','Gemini'],['claude','Claude'],['notion','Notion'],
  ['codex','Codex'],['git','Git'],['github','GitHub'],['vercel','Vercel']
 ];
 const pearls=tools.map(([id,name],i)=>{
  const el=document.createElement('button');
  el.type='button';el.className='pearl';el.dataset.id=id;
  el.setAttribute('aria-label',name);el.title=name;
  const img=document.createElement('img');
  img.src=`assets/tools/${id}.svg`;img.alt='';img.draggable=false;
  el.appendChild(img);stage.appendChild(el);
  return{el,x:0,y:0,vx:0,vy:0,r:26,ang:0,i};
 });
 let W=0,H=0,ready=false,raf=0,inView=true,idle=0;
 const ptr={active:false,x:0,y:0,vx:0,vy:0,drag:null};
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function placeInitial(){
  const cols=4,stepX=(W-48)/cols,r=pearls[0].r;
  pearls.forEach((p,idx)=>{
   const row=Math.floor(idx/cols),col=idx%cols;
   p.x=clamp(24+stepX*(col+.5)+(row%2?8:-8)+(idx%3-1)*4,p.r+12,W-p.r-12);
   p.y=clamp(H-28-(3-row)*(r*2.05)-(col%2?6:0),p.r+12,H-p.r-12);
   p.vx=0;p.vy=0;p.ang=0;
  });
 }
 function measure(){
  W=stage.clientWidth;H=stage.clientHeight;
  if(!W||!H)return;
  const D=Math.round(clamp(Math.min(W,H)*.165,42,60));
  stage.style.setProperty('--ps',D+'px');
  pearls.forEach(p=>p.r=D/2);
  if(!ready){placeInitial();ready=true}
  pearls.forEach(constrain);
  draw();
 }
 function constrain(p){
  const pad=12,r=p.r,rBot=Math.min(W*.36,H*.42);
  const minX=pad+r,maxX=W-pad-r,minY=pad+r,maxY=H-pad-r;
  if(p.x<minX){p.x=minX;if(p.vx<0)p.vx*=-.42}
  else if(p.x>maxX){p.x=maxX;if(p.vx>0)p.vx*=-.42}
  if(p.y<minY){p.y=minY;if(p.vy<0)p.vy*=-.42}
  else if(p.y>maxY){p.y=maxY;if(p.vy>0)p.vy*=-.32;p.vx*=.92}
  const cy=H-pad-rBot,lim=Math.max(4,rBot-r);
  const cxL=pad+rBot,cxR=W-pad-rBot;
  if(p.x<cxL&&p.y>cy){
   const dx=p.x-cxL,dy=p.y-cy,d=Math.hypot(dx,dy);
   if(d>lim){const nx=dx/d,ny=dy/d;p.x=cxL+nx*lim;p.y=cy+ny*lim;const vn=p.vx*nx+p.vy*ny;if(vn>0){p.vx-=1.32*vn*nx;p.vy-=1.32*vn*ny;p.vx*=.95}}
  }else if(p.x>cxR&&p.y>cy){
   const dx=p.x-cxR,dy=p.y-cy,d=Math.hypot(dx,dy);
   if(d>lim){const nx=dx/d,ny=dy/d;p.x=cxR+nx*lim;p.y=cy+ny*lim;const vn=p.vx*nx+p.vy*ny;if(vn>0){p.vx-=1.32*vn*nx;p.vy-=1.32*vn*ny;p.vx*=.95}}
  }
 }
 function draw(){
  pearls.forEach(p=>{
   const sc=p===ptr.drag?' scale(1.1)':'';
   p.el.style.transform=`translate3d(${(p.x-p.r).toFixed(1)}px,${(p.y-p.r).toFixed(1)}px,0) rotate(${p.ang.toFixed(1)}deg)${sc}`;
  });
 }
 function tick(){
  raf=0;
  if(!W||!H||document.hidden||!inView)return;
  if(paused&&!ptr.drag){draw();return}
  let speed=0;
  for(const p of pearls){
   if(p===ptr.drag){
    const tx=clamp(ptr.x,p.r+12,W-p.r-12),ty=clamp(ptr.y,p.r+12,H-p.r-12);
    p.vx=(tx-p.x)*.42;p.vy=(ty-p.y)*.42;p.x+=p.vx;p.y+=p.vy;
   }else{
    p.vy+=.36;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;
   }
  }
  for(let k=0;k<4;k++){
   for(let i=0;i<pearls.length;i++){
    for(let j=i+1;j<pearls.length;j++){
     const a=pearls[i],b=pearls[j],dx=b.x-a.x,dy=b.y-a.y;
     let d=Math.hypot(dx,dy);const minD=a.r+b.r+2;
     if(d<minD){
      if(d<.001){d=.001}
      const nx=dx/d,ny=dy/d,ov=minD-d;
      if(a===ptr.drag){b.x+=nx*ov;b.y+=ny*ov}
      else if(b===ptr.drag){a.x-=nx*ov;a.y-=ny*ov}
      else{a.x-=nx*ov*.5;a.y-=ny*ov*.5;b.x+=nx*ov*.5;b.y+=ny*ov*.5}
      if(k===0){
       const rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny;
       if(vn<0){
        const imp=vn*1.32*.5;
        if(a!==ptr.drag){a.vx+=imp*nx;a.vy+=imp*ny}
        if(b!==ptr.drag){b.vx-=imp*nx;b.vy-=imp*ny}
       }
      }
     }
    }
   }
   pearls.forEach(constrain);
  }
  for(const p of pearls){
   const tAng=clamp(p.vx*1.5,-13,13);
   p.ang+=(tAng-p.ang)*.18;
   speed+=Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.ang)*.05;
  }
  draw();
  if(!ptr.drag&&!ptr.active&&speed<.12){idle++}else{idle=0}
  if(idle<28)raf=requestAnimationFrame(tick);
 }
 function wake(){idle=0;if(!raf&&inView&&!document.hidden)raf=requestAnimationFrame(tick)}
 const rel=e=>{const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 function brush(mx,my,mvx,mvy,boost=1){
  for(const p of pearls){
   if(p===ptr.drag)continue;
   const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy),reach=p.r+28;
   if(d<reach){
    const f=(1-d/reach)*boost;
    const nx=d>.5?dx/d:0,ny=d>.5?dy/d:-1;
    p.vx=clamp(p.vx+nx*f*2.4+mvx*.24*f,-14,14);
    p.vy=clamp(p.vy+ny*f*2.2+mvy*.24*f,-14,14);
   }
  }
 }
 stage.addEventListener('pointerdown',e=>{
  const [mx,my]=rel(e);ptr.x=mx;ptr.y=my;ptr.vx=0;ptr.vy=0;ptr.active=true;
  const hitEl=e.target.closest('.pearl');
  let hit=hitEl?pearls.find(p=>p.el===hitEl):null;
  if(!hit)hit=pearls.find(p=>Math.hypot(p.x-mx,p.y-my)<=p.r+4)||null;
  if(hit){ptr.drag=hit;hit.el.classList.add('dragging');stage.setPointerCapture(e.pointerId)}
  else{brush(mx,my,0,-3,1.5)}
  wake();
 });
 stage.addEventListener('pointermove',e=>{
  const [mx,my]=rel(e);
  ptr.vx=clamp(mx-ptr.x,-18,18);ptr.vy=clamp(my-ptr.y,-18,18);
  ptr.x=mx;ptr.y=my;ptr.active=true;
  if(!ptr.drag)brush(mx,my,ptr.vx,ptr.vy,1);
  wake();
 });
 const endDrag=()=>{
  if(ptr.drag){
   ptr.drag.vx=clamp(ptr.vx*.72,-14,14);ptr.drag.vy=clamp(ptr.vy*.72,-14,14);
   ptr.drag.el.classList.remove('dragging');ptr.drag=null;
  }
  wake();
 };
 stage.addEventListener('pointerup',endDrag);
 stage.addEventListener('pointercancel',endDrag);
 stage.addEventListener('pointerleave',()=>{ptr.active=false});
 stage.addEventListener('keydown',e=>{
  const el=e.target.closest('.pearl');if(!el)return;
  const p=pearls.find(item=>item.el===el);if(!p)return;
  const map={ArrowLeft:[-6,-2],ArrowRight:[6,-2],ArrowUp:[0,-8],ArrowDown:[0,5]};
  const d=map[e.key];if(!d)return;
  e.preventDefault();p.vx+=d[0];p.vy+=d[1];wake();
 });
 new ResizeObserver(measure).observe(stage);
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(inView)wake()}).observe(stage);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
 if(toggle)toggle.addEventListener('click',()=>{if(!paused)wake()});
 measure();wake();
}
// Services Page: Scroll-linked pixel icon stage + hero-style pixel sky animation
const serviceStage=$('#service-stage');
if(serviceStage){
 const entries=[...document.querySelectorAll('.services-what .service-entry')];
 const arts=[...serviceStage.querySelectorAll('.service-art')];
 const label=$('#service-stage-label');
 let activeIdx=0;
 const setService=idx=>{
  if(idx===activeIdx||!arts[idx])return;
  activeIdx=idx;
  arts.forEach((img,i)=>img.classList.toggle('is-active',i===idx));
  entries.forEach((sec,i)=>sec.classList.toggle('is-current',i===idx));
  if(label&&entries[idx]?.dataset.title)label.textContent=entries[idx].dataset.title;
 };
 let scrollTick=0;
 const syncService=()=>{
  scrollTick=0;
  const focal=window.innerHeight*.42;
  let bestIdx=0,bestDist=Infinity;
  entries.forEach((sec,i)=>{
   const r=sec.getBoundingClientRect();
   const mid=r.top+Math.min(r.height*.42,110);
   const d=Math.abs(mid-focal);
   if(d<bestDist){bestDist=d;bestIdx=i}
  });
  setService(bestIdx);
 };
 const onServiceScroll=()=>{if(!scrollTick)scrollTick=requestAnimationFrame(syncService)};
 addEventListener('scroll',onServiceScroll,{passive:true});
 entries.forEach((sec,i)=>sec.addEventListener('mouseenter',()=>setService(i)));
 syncService();

 const sky=serviceStage.querySelector('.service-sky'),sctx=sky?sky.getContext('2d'):null;
 if(sctx){
  let st=0,sprev=0,sraf=0,sinView=true;
  const px=(x,y,w,h,col)=>{sctx.fillStyle=col;sctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const scloud=(x,y,sc,op)=>{
   sctx.save();sctx.translate(x,y);sctx.scale(sc,sc);sctx.globalAlpha=op;
   sctx.fillStyle='#fff';sctx.fill(new Path2D('M0 61h12V50h14V42h29V27h15V17h16V8h16V0h52v7h13v10h12v16h12V23h32v6h12v12h14v10h23v9h19v11H0Z'));
   sctx.fillStyle='#e6f5ff';sctx.fill(new Path2D('M9 69h22V58h25V47h16V33h11V23h12v21h14v12h29V46h20V34h10v18h28V38h16V27h9v14h10v14h19v6h29v9H9Z'));
   sctx.restore();
  };
  const sfly=(x,y,sc,blue,ph)=>{
   sctx.save();sctx.translate(x,y);sctx.rotate(.34*Math.sin(ph*.4));sctx.scale(sc,sc);
   const flap=.18+.82*Math.abs(Math.sin(ph*1.75));
   const hue=blue?'#147ade':'#ff7119',light=blue?'#70e4ff':'#ffd449';
   for(const d of [-1,1]){
    sctx.save();sctx.scale(d*flap,1);
    px(2,-13,6,22,'#372f32');px(8,-19,10,34,'#372f32');px(18,-21,9,20,'#372f32');
    px(5,-10,8,12,hue);px(10,-15,10,12,hue);px(17,-17,7,9,light);px(9,3,9,8,hue);px(12,5,4,4,light);
    sctx.restore();
   }
   px(-2,-9,5,21,'#2c241c');px(-4,-13,8,7,'#2c241c');sctx.restore();
  };
  const drawSky=()=>{
   sctx.clearRect(0,0,480,360);
   const fade=(x,w)=>Math.min(1,x/70,(w-x)/70);
   const c1=(st*18+80)%660,c2=(st*12+320)%640;
   scloud(c1-120,24+4*Math.cos(st*.55),.52,.78*fade(c1,660));
   scloud(c2-110,88+3*Math.sin(st*.45),.38,.62*fade(c2,640));
   sfly(96+44*Math.cos(st*1.1),148+26*Math.sin(st*1.45),.62,false,st*5.4);
   sfly(376+38*Math.sin(st*.92),112+24*Math.cos(st*1.25),.52,true,st*5.2+2);
   for(let i=0;i<10;i++){
    const f=(st*.26+i*.37)%1,sx=36+(i*139)%408+f*18,sy=310-((i*83)%180)-44*f;
    sctx.globalAlpha=Math.sin(f*Math.PI)*.9;
    px(sx,sy,3,3,'#fffcd7');
    if(i%3===0){px(sx-3,sy,9,3,'#fffcd7');px(sx,sy-3,3,9,'#fffcd7')}
   }
   sctx.globalAlpha=1;
  };
  const skyLoop=now=>{
   sraf=0;
   if(!sinView||document.hidden||paused)return;
   if(!sprev)sprev=now-34;
   if(now-sprev>=32){st+=Math.min(.09,(now-sprev)/1000);sprev=now;drawSky()}
   sraf=requestAnimationFrame(skyLoop);
  };
  const wakeSky=()=>{if(!sraf&&sinView&&!document.hidden&&!paused)sraf=requestAnimationFrame(skyLoop)};
  new IntersectionObserver(([e])=>{sinView=e.isIntersecting;if(sinView)wakeSky()}).observe(serviceStage);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)wakeSky()});
  if(toggle)toggle.addEventListener('click',()=>{if(!paused)wakeSky();else drawSky()});
  drawSky();wakeSky();
 }
}

// Light pixel-art CRT preloader harmonized with hero meadow animation
(() => {
 window.__mkPre = true;
 const root = document.documentElement;
 const pre = $('#pre');
 if (!pre) { root.classList.remove('pre-lock'); return; }
 if (root.classList.contains('no-pre') || reduce.matches || document.hidden) {
  root.classList.remove('pre-lock');
  root.classList.add('no-pre');
  pre.remove();
  return;
 }

 const lockedNodes = [...document.querySelectorAll('body > header, body > main, body > footer')];
 lockedNodes.forEach(el => { if ('inert' in el) el.inert = true; });
 addEventListener('pageshow', ev => { if (ev.persisted) dismiss(true); }, { once: true });

 const canvas = pre.querySelector('.pre-canvas');
 const pctx = canvas ? canvas.getContext('2d') : null;
 const fill = $('#pre-fill');
 const U = 4, PRE_MS = 2150; // 60x43 crisp pixel grid on 240x172 canvas
 let rafId = 0, done = false, failTimer = 0;

 const px = (x, y, w, h, col) => {
  pctx.fillStyle = col;
  pctx.fillRect(Math.round(x) * U, Math.round(y) * U, Math.round(w) * U, Math.round(h) * U);
 };

 const drawScene = t => {
  if (!pctx) return;
  pctx.clearRect(0, 0, canvas.width, canvas.height);
  const p = Math.min(1, Math.max(0, t / PRE_MS));

  // Soft pixel sky clouds (drifting gently)
  const driftA = Math.sin(t * 0.0018) * 1.5;
  const drawCloud = (cx, cy) => {
   const bx = Math.round(cx + driftA);
   px(bx + 2, cy, 5, 1, '#fff');
   px(bx + 1, cy + 1, 8, 1, '#fff');
   px(bx, cy + 2, 11, 2, '#fff');
   px(bx + 1, cy + 3, 9, 1, '#e1f2fd');
  };
  drawCloud(5, 6);
  drawCloud(43, 8);
  drawCloud(25, 2);

  // Twinkling sky pixel stars (#fffcd7 / #ffd449)
  const stars = [[13, 15, 0], [47, 17, 1.4], [10, 26, 2.7], [51, 27, 4.1]];
  stars.forEach(([sx, sy, ph], idx) => {
   const pulse = Math.sin(t * 0.0065 + ph);
   if (pulse > -0.15) {
    const col = idx % 2 ? '#ffd449' : '#fffcd7';
    px(sx, sy, 1, 1, col);
    if (pulse > 0.45) {
     px(sx - 1, sy, 3, 1, col);
     px(sx, sy - 1, 1, 3, col);
    }
   }
  });

  // Sunlit meadow grass mound beneath retro CRT
  px(9, 39, 42, 2, '#82d640');
  px(6, 40, 48, 2, '#62b830');
  px(12, 38, 36, 1, '#9be252');
  // Tiny meadow pixel flowers
  px(13, 38, 1, 1, '#fff'); px(12, 38, 1, 1, '#ffd449');
  px(45, 38, 1, 1, '#ff7119'); px(46, 39, 1, 1, '#fff');
  px(17, 40, 1, 1, '#70e4ff');

  // Ground shadow under computer & keyboard
  px(19, 34, 23, 2, '#438c26');
  px(15, 37, 29, 2, '#438c26');

  // Retro orange Macintosh-style CRT computer
  // Top & left casing body
  px(20, 10, 18, 24, '#fa5e1d');
  px(21, 9, 16, 1, '#ff8d3d');   // top crown chamfer
  px(20, 10, 17, 1, '#ffa054');  // top sunlight rim
  px(20, 11, 1, 22, '#ff7d2e');  // left highlight edge
  // Handle slot near top crown
  px(25, 11, 8, 1, '#d1430c');
  // Right 3D side casing & vents
  px(38, 10, 2, 23, '#cf4108');
  px(37, 10, 1, 24, '#e34c0f');
  px(39, 25, 1, 1, '#8c2803');
  px(39, 27, 1, 1, '#8c2803');
  px(39, 29, 1, 1, '#8c2803');
  // Bottom chin seam
  px(20, 32, 18, 1, '#d9480d');
  // Floppy disk drive slot
  px(30, 29, 6, 1, '#252c30');
  px(32, 28, 2, 1, '#cf4108');

  // Glowing power LED (#adff49 / #efefab)
  const ledOn = p > 0.05;
  if (ledOn) {
   px(22, 29, 1, 1, '#adff49');
   if (p > 0.14) px(22, 29, 1, 1, '#efefab');
  } else {
   px(22, 29, 1, 1, '#612107');
  }

  // CRT Screen recess bezel
  px(21, 13, 16, 13, '#cf4108');
  px(22, 13, 14, 12, '#1d2326');
  // Subtle screen glass sheen top-left
  px(23, 14, 2, 1, '#2e383d');
  px(23, 15, 1, 1, '#2e383d');

  // CRT animated screen content
  if (p < 0.14) {
   // Power-on CRT horizontal scanline expansion
   const span = Math.max(2, Math.round((p / 0.14) * 10));
   const sx = Math.round(29 - span / 2);
   px(sx, 19, span, 1, '#fff19d');
  } else if (p < 0.50) {
   // Blinking happy pixel eyes & smile (#fff19d)
   const blink = p > 0.30 && p < 0.37;
   if (blink) {
    px(25, 18, 2, 1, '#fff19d');
    px(31, 18, 2, 1, '#fff19d');
   } else {
    px(26, 16, 1, 3, '#fff19d');
    px(31, 16, 1, 3, '#fff19d');
   }
   px(26, 20, 1, 1, '#ffd449');
   px(31, 20, 1, 1, '#ffd449');
   px(27, 21, 4, 1, '#fff19d');
  } else {
   // Blooming orange & pale-yellow pixel heart motif (matches scene.js)
   const beat = (p > 0.62 && p < 0.74) || (p > 0.80 && p < 0.90);
   const ox = 25, oy = beat ? 15 : 16;
   px(ox + 1, oy, 2, 1, '#ff7119'); px(ox + 5, oy, 2, 1, '#ff7119');
   px(ox, oy + 1, 4, 1, '#ff7119'); px(ox + 4, oy + 1, 4, 1, '#ff7119');
   px(ox, oy + 2, 8, 1, '#ff8e47');
   px(ox + 1, oy + 3, 6, 1, '#ff9f78');
   px(ox + 2, oy + 4, 4, 1, '#ff7119');
   px(ox + 3, oy + 5, 2, 1, '#ff7119');
   px(ox + 2, oy + 1, 1, 1, '#fff19d');
   px(ox + 3, oy + 2, 2, 1, '#fff19d');
   if (beat) {
    px(23, 15, 1, 1, '#fffcd7');
    px(34, 21, 1, 1, '#fffcd7');
   }
  }

  // Retro pixel keyboard + coiled mouse
  px(17, 35, 19, 3, '#fa5e1d');
  px(18, 35, 17, 2, '#fff5e6');
  px(19, 35, 1, 1, '#e6cfba'); px(21, 35, 1, 1, '#e6cfba'); px(23, 35, 1, 1, '#e6cfba');
  px(25, 35, 1, 1, '#e6cfba'); px(27, 35, 1, 1, '#e6cfba'); px(29, 35, 1, 1, '#e6cfba');
  px(31, 35, 1, 1, '#e6cfba'); px(22, 36, 6, 1, '#d8beaa');
  // Cord + orange mouse
  px(36, 36, 2, 1, '#cf4108');
  px(38, 36, 3, 2, '#fa5e1d');
  px(38, 35, 2, 1, '#ff9345');

  // Fluttering orange & gold pixel butterfly
  const bx = Math.round(10 + Math.sin(t * 0.0032) * 3 + p * 4);
  const by = Math.round(25 - p * 9 + Math.cos(t * 0.0046) * 2);
  const open = Math.sin(t * 0.022) > -0.25;
  px(bx, by - 1, 1, 3, '#2c241c');
  if (open) {
   px(bx - 2, by - 1, 2, 2, '#ff7119');
   px(bx + 1, by - 1, 2, 2, '#ff7119');
   px(bx - 1, by + 1, 1, 1, '#ffd449');
   px(bx + 1, by + 1, 1, 1, '#ffd449');
  } else {
   px(bx - 1, by - 1, 1, 2, '#ffd449');
   px(bx + 1, by - 1, 1, 2, '#ffd449');
  }
 };

 function dismiss(immediate) {
  if (done) return;
  done = true;
  clearTimeout(failTimer);
  if (rafId) cancelAnimationFrame(rafId);
  if (fill) fill.style.transform = 'scaleX(1)';
  lockedNodes.forEach(el => { if ('inert' in el) el.inert = false; });
  root.classList.remove('pre-lock');
  dispatchEvent(new CustomEvent('mk:prelift'));
  if (immediate) {
   root.classList.add('no-pre');
   pre.remove();
   return;
  }
  pre.classList.add('pre-hide');
  let finished = false;
  const finishRemove = () => {
   if (finished) return;
   finished = true;
   root.classList.add('no-pre');
   if (pre.parentNode) pre.remove();
  };
  pre.addEventListener('transitionend', ev => {
   if (ev.target === pre && ev.propertyName === 'transform') finishRemove();
  });
  setTimeout(finishRemove, 780);
 }

 const start = performance.now();
 failTimer = setTimeout(() => dismiss(true), 3400);

 const tick = now => {
  if (done) return;
  const elapsed = now - start;
  const prog = Math.min(1, elapsed / PRE_MS);
  if (fill) {
   const eased = 0.05 + 0.95 * (prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2);
   fill.style.transform = 'scaleX(' + eased.toFixed(4) + ')';
  }
  drawScene(elapsed);
  if (elapsed >= PRE_MS) {
   dismiss(false);
   return;
  }
  rafId = requestAnimationFrame(tick);
 };

 drawScene(0);
 rafId = requestAnimationFrame(tick);
})();
