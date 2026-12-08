// All coordinates use the original meadow artwork's pixel grid.
const canvas=document.querySelector('.land canvas'), ctx=canvas.getContext('2d');
const bowlCanvas=document.querySelector('.bowl-sky'), bctx=bowlCanvas?bowlCanvas.getContext('2d'):null;
const face=document.querySelector('.face'), hero=document.querySelector('.hero');
let t=0,prev=0,request=0,visible=true,bowlVisible=false,manual=-10,variant=0;
let gazeX=0,gazeY=0;
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const state=()=>!document.hidden&&visible&&!paused;
const bowlState=()=>!document.hidden&&bowlVisible&&!paused;
const anyAnim=()=>state()||bowlState();
function cloud(c,x,y,scale,opacity){
 c.save();c.translate(x,y);c.scale(scale,scale);c.globalAlpha=opacity;
 const path=(s,col)=>{c.fillStyle=col;c.fill(new Path2D(s))};
 path('M0 61h12V50h14V42h29V27h15V17h16V8h16V0h52v7h13v10h12v16h12V23h32v6h12v12h14v10h23v9h19v11H0Z','#fff');
 path('M9 69h22V58h25V47h16V33h11V23h12v21h14v12h29V46h20V34h10v18h28V38h16V27h9v14h10v14h19v6h29v9H9Z','#e6f5ff');
 path('M36 72h113v5H36zM175 73h76v5h-76zM-25 65h16v5h-16zM302 64h27v6h-27z','#fff');
 c.restore();
}
function bird(c,x,y,size,f){
 c.save();c.translate(x,y);c.scale(size,size);c.fillStyle='#344e63';
 const h=Math.round(3+Math.sin(f)*1.8);
 for(const d of [-1,1])for(let j=0;j<5;j++)rect(c,d*j*4-2,-Math.round(h*Math.sin(j*.4))*3,5,4,'#344e63');
 c.restore()
}
function butterfly(c,x,y,scale,blue,phase){
 c.save();c.translate(x,y);c.rotate(.36*Math.sin(phase*.4));c.scale(scale,scale);
 const flap=.15+.85*Math.abs(Math.sin(phase*1.75));
 const hue=blue?'#147ade':'#ff7119', light=blue?'#70e4ff':'#ffd449';
 for(const d of [-1,1]){
  c.save();c.scale(d*flap,1);
  rect(c,2,-13,6,22,'#372f32');rect(c,8,-19,10,34,'#372f32');rect(c,18,-21,9,20,'#372f32');rect(c,27,-17,4,11,'#372f32');rect(c,17,3,6,8,'#372f32');
  rect(c,5,-10,8,12,hue);rect(c,10,-15,10,12,hue);rect(c,17,-17,7,9,light);rect(c,9,3,9,8,hue);rect(c,12,5,4,4,light);rect(c,24,-14,3,3,'#fffad4');
  c.restore();
 }
 rect(c,-2,-9,5,21,'#2c241c');rect(c,-4,-13,8,7,'#2c241c');rect(c,-7,-16,3,4,'#2c241c');rect(c,5,-16,3,4,'#2c241c');c.restore();
}
const heart=['01100110','11111111','11111111','01111110','00111100','00011000'];
function sprite(pattern,x,y,size,col){
 pattern.forEach((row,b)=>[...row].forEach((n,a)=>{if(n==='1')rect(ctx,x+a*size,y+b*size,size,size,col)}))
}
function crt(){
 ctx.save();ctx.translate(1399,408);ctx.transform(1,0,-.04,1,0,0);
 const mask=ctx.createRadialGradient(0,0,46,0,0,70);
 mask.addColorStop(0,'#302f3a');mask.addColorStop(1,'rgba(48,47,58,0)');
 ctx.fillStyle=mask;ctx.fillRect(-72,-72,144,144);
 let elapsed=t-manual,cycle=t%9,mode=elapsed<2?variant:cycle<1.7?0:cycle<3?1:cycle<4.4?0:cycle<6?2:cycle<7.4?3:0;
 const pale='#fff19d',s=Math.sin(t*4);
 ctx.shadowColor='#ffe79670';ctx.shadowBlur=6;
 if(mode===2){
  ctx.save();let k=1+.09*Math.sin(9*t);ctx.scale(k,k);sprite(heart,-40,-30,10,'#ff865f');rect(ctx,-28,-18,10,9,'#ffdfad');ctx.restore();
 }else if(mode===3){
  for(let d of [-1,1])for(let j=0;j<4;j++)rect(ctx,d*(24+6*j)-4,-28+j*6,9,8,pale);
  for(let d of [-1,1])for(let j=1;j<4;j++)rect(ctx,d*(42-6*j)-4,-10+j*6,9,8,pale);
  for(let j=0;j<6;j++)rect(ctx,5-j*4,-30+j*8,9,9,pale);
 }else{
  ctx.translate(gazeX*6,gazeY*4+(paused?0:s*2));
  if(mode===1){sprite(['01110','11011','10001'],-46,-27,7,pale);sprite(['01110','11011','10001'],12,-27,7,pale);}
  else{const blink=cycle>.95&&cycle<1.1;rect(ctx,-36,blink?-13:-27,blink?18:11,blink?5:24,pale);rect(ctx,24,-27,11,24,pale);}
  rect(ctx,-24,9,10,11,pale);rect(ctx,14,9,10,11,pale);rect(ctx,-15,19,30,9,pale);
  if(mode===1){rect(ctx,-56,4,18,8,'#f88b63');rect(ctx,38,4,18,8,'#f88b63')}
 }
 ctx.restore();
}
function render(){
 ctx.clearRect(0,0,1859,846);
 const c1=(t*23+75)%1000,c2=(t*14+250)%720,c3=(t*18+130)%610;
 const fade=(x,w)=>Math.min(1,x/72,(w-x)/72);
 cloud(ctx,708+c1,129+8*Math.cos(t*.62),.86,.68*fade(c1,1000));
 cloud(ctx,807+c2,47,.48,.57*fade(c2,720));
 cloud(ctx,28+c3,565,.58,.54*fade(c3,610));
 const bx=1115+65*Math.sin(t*.46),by=264+45*Math.sin(t*.55);
 bird(ctx,bx,by,1.07,t*5);bird(ctx,bx-67,by+39,.82,t*5+2);bird(ctx,bx+53,by-27,.76,t*5+3.8);
 butterfly(ctx,1140+62*Math.cos(t*1.27),445+45*Math.sin(1.85*t)+19*Math.cos(t*3),1.06,false,t*6);
 butterfly(ctx,1711+52*Math.cos(.95*t),297+73*Math.sin(t*1.22),.89,true,t*6+2);
 butterfly(ctx,882+91*Math.sin(.79*t),677+41*Math.cos(t*1.6),.67,true,t*5);
 for(let i=0;i<26;i++){
  const f=(t*.29+i*.347)%1, sx=693+(i*157)%1130+f*55, sy=790-((i*197)%200)-85*f;
  const a=Math.sin(f*Math.PI);ctx.globalAlpha=a;rect(ctx,sx,sy,4,4,'#fffcd7');if(i%4===0){rect(ctx,sx-5,sy,14,4,'#fffcd7');rect(ctx,sx,sy-5,4,14,'#fffcd7')}
 }
 ctx.globalAlpha=1;crt();
 if(t-manual<1.8&&!paused){const f=(t-manual)/1.8;ctx.globalAlpha=1-f;for(let i=0;i<3;i++)sprite(heart,1410+i*51+Math.sin(i+f*6)*21,248-f*(143+i*15),5-f*2,'#ff6637');ctx.globalAlpha=1}
}
function renderBowl(){
 if(!bctx||!bowlCanvas)return;
 bctx.clearRect(0,0,bowlCanvas.width,bowlCanvas.height);
 const fade=(x,w)=>Math.min(1,x/90,(w-x)/90);
 const c1=(t*24+120)%960,c2=(t*15+480)%920;
 cloud(bctx,c1-160,64+7*Math.cos(t*.55),.85,.72*fade(c1,960));
 cloud(bctx,c2-150,168+5*Math.sin(t*.45),.56,.58*fade(c2,920));
 const bx=360+135*Math.sin(t*.42),by=225+26*Math.sin(t*.62);
 bird(bctx,bx,by,.82,t*5);bird(bctx,bx-48,by+24,.64,t*5+2);
 butterfly(bctx,220+115*Math.cos(t*1.05),335+40*Math.sin(t*1.45),.92,false,t*5.6);
 butterfly(bctx,495+95*Math.sin(t*.88),280+36*Math.cos(t*1.25),.78,true,t*5.2+2);
 for(let i=0;i<14;i++){
  const f=(t*.27+i*.347)%1, sx=40+(i*197)%640+f*30, sy=730-((i*113)%190)-70*f;
  bctx.globalAlpha=Math.sin(f*Math.PI)*.9;
  rect(bctx,sx,sy,4,4,'#fffcd7');
  if(i%3===0){rect(bctx,sx-4,sy,12,4,'#fffcd7');rect(bctx,sx,sy-4,4,12,'#fffcd7')}
 }
 bctx.globalAlpha=1;
}
function frame(now){
 request=0;if(!anyAnim())return;
 if(!prev)prev=now-34;
 if(now-prev>=32){t+=Math.min(.09,(now-prev)/1000);prev=now;if(state())render();if(bowlState())renderBowl()}
 request=requestAnimationFrame(frame)
}
const soundBtn=document.querySelector('.sound');
const soundIcons={
 off:'<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5 6 9H3v6h3l5 4zM21 9l-6 6M15 9l6 6"/></svg>',
 on:'<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>'
};
const AC=window.AudioContext||window.webkitAudioContext;
let ac=null,master=null,toneBus=null,echoIn=null,soundWanted=true,userMuted=false,forceSound=false,musicTimer=0,step=0,nextNote=0,musicActive=false;
const chords=[
 [174.61,261.63,329.63],
 [196.00,293.66,329.63],
 [164.81,246.94,392.00],
 [220.00,261.63,392.00]
];
const melody=[
 523.25,0,659.25,783.99,0,659.25,587.33,0,
 493.88,0,587.33,783.99,0,659.25,587.33,0,
 392.00,0,493.88,659.25,0,587.33,493.88,0,
 523.25,0,659.25,880.00,0,783.99,659.25,0
];
function initAudio(){
 if(ac||!AC)return !!ac;
 ac=new AC();
 master=ac.createGain();
 master.gain.value=0;
 master.connect(ac.destination);
 toneBus=ac.createBiquadFilter();
 toneBus.type='lowpass';
 toneBus.frequency.value=2100;
 toneBus.Q.value=.5;
 toneBus.connect(master);
 const delay=ac.createDelay(1);
 delay.delayTime.value=.375;
 const damp=ac.createBiquadFilter();
 damp.type='lowpass';
 damp.frequency.value=1250;
 const fb=ac.createGain();
 fb.gain.value=.28;
 const wet=ac.createGain();
 wet.gain.value=.34;
 delay.connect(damp);damp.connect(fb);fb.connect(delay);damp.connect(wet);wet.connect(toneBus);
 echoIn=delay;
 return true;
}
function playTone(freq,when,dur,vol,type='sine'){
 if(!ac||!toneBus)return;
 const osc=ac.createOscillator(),g=ac.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,when);
 g.gain.setValueAtTime(.0001,when);
 g.gain.linearRampToValueAtTime(vol,when+.02);
 g.gain.exponentialRampToValueAtTime(.0001,when+dur);
 osc.connect(g);g.connect(toneBus);
 if(echoIn)g.connect(echoIn);
 osc.start(when);osc.stop(when+dur+.04);
}
function playPad(notes,when){
 if(!ac||!toneBus)return;
 notes.forEach(f=>{
  const osc=ac.createOscillator(),g=ac.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(f,when);
  g.gain.setValueAtTime(.0001,when);
  g.gain.linearRampToValueAtTime(.016,when+.65);
  g.gain.exponentialRampToValueAtTime(.0001,when+3.7);
  osc.connect(g);g.connect(toneBus);
  osc.start(when);osc.stop(when+3.75);
 });
}
function schedule(){
 if(!musicActive||!ac)return;
 while(nextNote<ac.currentTime+.18){
  const i=step%melody.length;
  if(i%8===0)playPad(chords[(i/8)%chords.length],nextNote);
  const f=melody[i];
  if(f){
   playTone(f,nextNote,1.6,.048,'sine');
   if(f<700)playTone(f*2,nextNote,.85,.008,'triangle');
  }
  nextNote+=.45;step++;
 }
 musicTimer=setTimeout(schedule,90);
}
function updateSoundUI(){
 if(!soundBtn)return;
 const on=musicActive&&ac&&ac.state==='running';
 soundBtn.classList.toggle('playing',on);
 soundBtn.setAttribute('aria-pressed',String(on));
 soundBtn.setAttribute('aria-label',on?'Mute ambient music':'Play ambient music');
 soundBtn.title=on?'Mute ambient music':'Play ambient music';
 soundBtn.innerHTML=soundIcons[on?'on':'off'];
}
function syncAudio(){
 const canPlay=!document.hidden&&visible&&(!paused||forceSound)&&!userMuted&&soundWanted&&ac&&ac.state==='running';
 if(canPlay&&!musicActive){
  musicActive=true;
  const now=ac.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value,now);
  master.gain.linearRampToValueAtTime(.75,now+.65);
  nextNote=now+.06;
  schedule();
 }else if(!canPlay&&musicActive){
  musicActive=false;
  clearTimeout(musicTimer);musicTimer=0;
  if(ac&&master){
   const now=ac.currentTime;
   master.gain.cancelScheduledValues(now);
   master.gain.setValueAtTime(master.gain.value,now);
   master.gain.linearRampToValueAtTime(0,now+.35);
  }
 }
 updateSoundUI();
}
async function unlockAudio(){
 if(!initAudio())return;
 if(ac.state==='suspended'){try{await ac.resume()}catch{}}
 syncAudio();
}
async function playGreeting(v){
 if(userMuted)return;
 await unlockAudio();
 if(!ac||ac.state!=='running'||userMuted)return;
 const pair=[[523.25,783.99],[659.25,880],[783.99,659.25],[587.33,523.25]][v];
 const now=ac.currentTime+.01;
 playTone(pair[0],now,.45,.055,'sine');
 playTone(pair[1],now+.11,.65,.045,'sine');
}
function sync(){
 if(request)cancelAnimationFrame(request);request=0;prev=0;
 if(anyAnim())request=requestAnimationFrame(frame);else{render();renderBowl()}
 if(!paused&&!userMuted&&soundWanted&&ac&&ac.state==='suspended')unlockAudio();
 else syncAudio();
}
hero.addEventListener('pointerdown',e=>{
 if(e.target.closest('a[href],.motion,.sound'))return;
 if(!userMuted&&!paused&&(!ac||ac.state!=='running'))unlockAudio();
});
if(soundBtn)soundBtn.addEventListener('click',async()=>{
 if(musicActive){userMuted=true;soundWanted=false;forceSound=false;syncAudio()}
 else{userMuted=false;soundWanted=true;forceSound=true;await unlockAudio()}
});
hero.addEventListener('pointermove',e=>{if(!state()||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();gazeX=(e.clientX-r.left)/r.width*2-1;gazeY=(e.clientY-r.top)/r.height*2-1});
face.addEventListener('click',()=>{variant=(variant+1)%4;manual=t;render();playGreeting(variant)});
toggle.addEventListener('click',()=>{forceSound=false;sync();if(!paused&&!userMuted&&soundWanted)unlockAudio()});
reduce.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero);
if(bowlCanvas)new IntersectionObserver(([e])=>{bowlVisible=e.isIntersecting;sync()}).observe(bowlCanvas);
render();renderBowl();sync();
