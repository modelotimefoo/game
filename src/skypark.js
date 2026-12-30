'use strict';
const SkyPark=(()=>{
 const site={id:'skypark',name:'Skypark · Parkour',x:0,z:31.8,w:8,d:6};
 // Three jumps per wall. Each full lap rises above the previous gallery.
 const floors=[
  ['Canopy',.35,2.85,'#8be75b','#77533a','#416337'],
  ['Tideworks',.40,2.45,'#56e4d6','#22667e','#264353'],
  ['Ember Forge',.46,2.06,'#ff9859','#8b4338','#462e3b'],
  ['Star Vault',.52,1.74,'#cd9dff','#62448e','#352953']
 ];
 const total=floors.length*12,pads=[],checkpoint=6;
 let elevation=0;
 for(let i=0;i<=total;i++){
  const j=i%12,k=Math.min(3,Math.floor(i/12)),[name,rise,width]=floors[k];
  const lane=[[-1.5,1.5],[-1.5,.5],[-1.5,-.5],[-1.5,-1.5],[-.5,-1.5],[.5,-1.5],
   [1.5,-1.5],[1.5,-.5],[1.5,.5],[1.5,1.5],[.5,1.5],[-.5,1.5]][j];
  const shift=j%3?(j%3===1?1:-1)*[0,.2,.46,.67][k]:0;
  const a=lane[0]*3.35+(Math.abs(lane[0])===1.5?shift:0);
  const b=lane[1]*3.35+(Math.abs(lane[1])===1.5?shift:0);
  pads.push([a,b,i%checkpoint===0?3.06:i%3===0?width+.24:width,elevation,k]);
  elevation+=rise;
 }
 let run=null,buffer,count=0;
 const inside=(i,a,b)=>Math.max(Math.abs(a-pads[i][0]),Math.abs(b-pads[i][1]))<=pads[i][2]/2+.07;
 function near(){return hub&&!driving&&!survival&&!raid&&!ofloor&&!districtInterior&&Math.hypot(x-site.x,z-site.z)<2.45;}
 function gate(){
  if(survival||raid||ofloor||districtInterior)return;
  // Stack the city facade over the existing gate, keeping the paths clear.
  for(let j=0;j<4;j++){
   const y=3.61+j*3.15,[,,,accent,brick,trim]=floors[j];
   box(0,y+1.57,site.z,5.28,3.14,4.6,trim,4);
   box(0,y+.15,site.z,5.84,.3,5.13,brick,4);
   box(0,y+.35,site.z,5.7,.105,5,accent,6);
   for(const side of [-1,1]){
    for(const a of [-2.45,2.45])box(a,y+1.7,site.z+side*2.23,.55,2.86,.54,brick,4);
    for(const u of [-1.35,0,1.35]){
     box(u,y+1.66,site.z+side*2.32,.84,1.52,.07,'#112031',4);
     box(u,y+1.78,site.z+side*2.37,.62,.77,.06,accent,6);
     box(side*2.65,y+1.65,site.z+u,.08,1.47,.76,'#102333',4);
     box(side*2.71,y+1.78,site.z+u,.06,.82,.53,accent,6);
    }
   }
  }
  box(0,16.4,site.z,6,.5,5.25,'#4c385d',4);
  for(let j=-2;j<=2;j++)for(const side of [-1,1])box(j*1.32,17,site.z+side*2.29,.68,.86,.68,'#855997',4);
  for(const a of [-1.55,1.55]){
   for(let j=0;j<4;j++)box(a,.34+j*.68,site.z,.68,.68,.68,j===3?'#8dcc55':'#865434',4,true);
   box(a,2.83,site.z,.76,.22,.76,'#9edb50',6);
  }
  box(0,3.22,site.z,4.25,.74,1.42,'#123634',4,true);
  atlasText('SKYPARK',0,3.22,site.z+.72,.09,'#ffdc75');
  box(0,.023,site.z,2.4,.042,2.4,'#37cba7',6);
 }
 function build(){
  const old=V;V=[];
  // Unlit faces use a hand-shaded palette for a crisp pixel finish.
  function cube(a,y,b,w,h,d,c){const j=V.length;box(a,y,b,w,h,d,c,80);
   for(let i=j;i<V.length;i+=10){const k=V[i+4]>.5?1:V[i+3]?.69:.82;for(let n=6;n<=8;n++)V[i+n]*=k;}
  }
  // An open atrium, four windowed galleries and a continuous beacon spine.
  const roof=pads[total][3]+3.6;
  for(const a of [-1,1])for(const b of [-1,1]){
   cube(a*7.7,roof/2-1,b*7.7,1.4,roof+4,1.4,'#30354b');
   cube(a*7.7,roof+1,b*7.7,1.65,.46,1.65,'#e6b472');
   cube(a*7.7,roof+1.6,b*7.7,.8,.78,.8,'#fff5b2');
  }
  function wall(side,across,h,out,w,dy,d,col){
   const sign=side<2?1:-1;
   if(side%2)cube(out*sign,h,across,d,dy,w,col);
   else cube(across,h,out*sign,w,dy,d,col);
  }
  for(let j=0;j<4;j++){
   const [,rise,,accent,brick,trim]=floors[j],base=pads[j*12][3]-.72,span=12*rise;
   for(let side=0;side<4;side++){
    wall(side,0,base,7.85,15,.72,1.25,trim);
    wall(side,0,base+.37,7.69,15,.13,1.2,accent);
    for(let i=-3;i<=3;i++){
     const a=i*2.05;
     wall(side,a,base+.78,7.86,2.02,.62,.86,i%2?brick:trim);
     if(i%2){
      wall(side,a,base+span/2,7.8,.78,span,.87,brick);
      wall(side,a,base+span-.59,7.8,1.64,.68,1.1,trim);
      wall(side,a,base+1.65,7.31,.37,.63,.32,accent);
      wall(side,a,base+1.65,7.12,.14,.31,.11,'#fff9cd');
     }else wall(side,a,base+span-.32,7.85,2.5,.55,.84,brick);
    }
   }
   cube(0,base+span/2,0,1.24,span,1.24,accent);
   for(const a of [-1,1])for(const b of [-1,1])cube(a*.73,base+span/2,b*.73,.48,span,.48,trim);
   for(let i=0;i<3;i++)cube(0,base+i*span/3,0,2.26,.28,2.26,brick);
  }
  for(let side=0;side<4;side++){
   wall(side,0,roof,7.85,15,.75,1.19,'#423252');
   for(let j=-3;j<=3;j++)wall(side,j*2,roof+.66,7.85,.99,.7,1.1,'#9469aa');
  }
  for(const [i,[a,b,w,y,k]] of pads.entries()){
   const gold=i%checkpoint===0,[,,,accent,brick,trim]=floors[k];
   cube(a,y-.47,b,w,.64,w,brick);
   cube(a,y-.08,b,w,.16,w,gold?'#ffbf3f':accent);
   cube(a,y-.89,b,w*.71,.24,w*.71,trim);
   const ux=Math.abs(a)>Math.abs(b)?Math.sign(a):0,uz=ux?0:Math.sign(b);
   cube(a+ux*(7.6-Math.abs(a))/2,y-.64,b+uz*(7.6-Math.abs(b))/2,ux?7.6-Math.abs(a):.64,.35,uz?7.6-Math.abs(b):.64,trim);
   const u=w/7;
   for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++){
    if(Math.abs(c)<2&&Math.abs(r)<2)continue;
    if((r*13+c*37+i*7+200)%5<2)cube(a+c*u,y+.003,b+r*u,u,.006,u,gold?'#ffe994':brick);
   }
   if(i<total){
    const dx=Math.sign(Math.round((pads[i+1][0]-a)/3)),dz=Math.sign(Math.round((pads[i+1][1]-b)/3));
    for(let r=-1;r<=1;r++)cube(a-dz*r*.15-dx*Math.abs(r)*.14,y+.01,b+dx*r*.15-dz*Math.abs(r)*.14,.15,.018,.15,'#fffceb');
   }else{
    for(const side of [-1,1])cube(a-1.15,y+1.45,b+side*1.3,.18,2.9,.18,'#ffe384');
    for(let j=0;j<10;j++)for(let l=0;l<2;l++)cube(a-1.15,y+2.9-l*.28,b+(j-4.5)*.26,.14,.28,.26,(j+l)%2?'#202338':'#fff7e3');
   }
  }
  for(let i=0;i<44;i++){
   const a=Math.cos(i*2.4),b=Math.sin(i*2.4),d=21+i*7%19,y=1+i*13%12;
   cube(a*d,y/2-3,b*d,6,y+6,6,'#635452');cube(a*d,y,b*d,6,.6,6,'#68b657');
   cube(a*d,y+1.4,b*d,.75,2.8,.75,'#795439');cube(a*d,y+3,b*d,3,2.8,3,'#398859');
   if(i%3===0)cube(a*d*1.6,21+i%9,b*d*1.6,12,1.3,5,'#f6fcff');
  }
  cube(0,-4,0,155,.3,155,'#398dc8');
  count=V.length/10;buffer=gl.createBuffer();bind(buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);V=old;
 }
 function enter(){
  if(Crew.code||Patrol.wanted||dueRaid()||biz().businessMissions?.active||biz().getaway||StreetJobs.target())return notice('Skypark · Return solo and clear your current job or pursuit.');
  const best=profile.skyVersion===2?Number(profile.skyBest):NaN;
  const info=Number.isFinite(best)?'Personal best · '+best.toFixed(2)+' s':'48 jumps · 4 floors · 7 checkpoints';
  panel('CORSONES CONSULTING / SKYPARK','Skypark',
   '<div class="trialCard"><b>'+info+'</b><p>Climb the tower. Follow the white diamond and turn at each corner. Take off closer to the edge as you climb. Gold blocks save your place every six jumps.</p>'+
   '<p>'+(profile.owned.includes('cyclone')?'Cyclone unlocked':'Finish to unlock the Cyclone minigun')+' · '+(profile.skyGold?'Gold finish earned':'No falls under 75 s earns a gold finish')+'</p></div>',
   [['Start course',start],['Back to city',()=>play()]]);
 }
 // Eight samples a second. Three bytes store the local tower position.
 function record(s){
  if(s.time>140)return;
  while(s.samples.length/3<=s.time*8){
   s.samples+=String.fromCharCode(...[128+s.a*16,128+s.b*16,24+s.y*10].map(q=>clamp(Math.round(q),0,255)));
  }
 }
 function start(){
  if(!buffer)build();
  let ghost='';
  if(profile.skyVersion===2&&typeof profile.skyTrace==='string'&&profile.skyTrace.length<=4900){
   try{ghost=atob(profile.skyTrace);}catch{}
  }
  run={yaw,pitch,index:0,mistakes:0,time:0,started:false,splits:[],samples:'',ghost,showGhost:true};
  if(districtPin===site.id)districtPin=null;
  document.body.classList.add('skyRun');respawn();play();
 }
 function respawn(){
  const i=run.index-run.index%checkpoint,[a,b,,y]=pads[i];
  Object.assign(run,{index:i,a,b,y,v:0,ground:true,grace:.09,buffered:0});
  yaw=Math.atan2(pads[i+1][0]-a,b-pads[i+1][1]);pitch=-.31;
 }
 function leave(){
  yaw=run.yaw;pitch=run.pitch;run=null;document.body.classList.remove('skyRun');hud();play();
 }
 function finish(){
  const first=!profile.owned.includes('cyclone'),i=profile.bar.indexOf(null);
  if(first){
   profile.owned.push('cyclone');
   if(i>=0)profile.bar[i]='cyclone';
  }
  // Only replace an owned weapon that stays available at the armory.
  const ready=profile.bar.indexOf('cyclone');
  const spare=profile.bar.findIndex(k=>arms[k]&&profile.owned.includes(k));
  const equip=ready>=0?[['Equip Cyclone and leave',()=>{selectSlot(ready);leave();}]]:
   spare<0||profile.vault.includes('cyclone')?[]:
   [['Equip Cyclone · Return '+itemName(profile.bar[spare])+' to armory',()=>{
    profile.bar[spare]='cyclone';selectSlot(spare);save();leave();
   }]];
  if(profile.skyVersion!==2){
   profile.skyLegacyBest=profile.skyBest;
   profile.skyBest=null;profile.skyTrace='';profile.skyVersion=2;
  }
  const score=+run.time.toFixed(2),best=!profile.skyBest||score<profile.skyBest;
  const gold=!run.mistakes&&score<75;
  if(gold)profile.skyGold=true;
  if(best||score===profile.skyBest&&!profile.skyTrace){
   profile.skyTrace=score<=140?btoa(run.samples):'';
   profile.skySplits=run.splits;
  }
  profile.skyBest=Math.min(profile.skyBest||Infinity,score);save();sfx('win');
  panel('CORSONES CONSULTING / SKYPARK',best?'New personal best':'Course clear',
   '<div class="trialCard"><b>'+score.toFixed(2)+' s · '+run.mistakes+' falls · Best '+profile.skyBest+' s</b>'+
   '<div class="trialTimes">'+floors.map(([name],j)=>'<span>'+name+'<strong>'+(run.splits[j]-(run.splits[j-1]||0)).toFixed(2)+' s</strong></span>').join('')+'</div>'+
   (gold?'<p>Gold Cyclone finish earned</p>':profile.skyGold?'':'<p>Gold finish · Beat 75 seconds without falling.</p>')+'</div><p>'+(first?'Cyclone minigun unlocked · '+(i>=0?'Slot '+(i+1):'Equip in the office armory'):'Cyclone minigun owned')+'</p>',[['Return to park',leave],['Run again',()=>{yaw=run.yaw;pitch=run.pitch;start();}],...equip]);
 }
 function pauseRun(){
  if(run.index===total)return;
  panel('SKYPARK / PAUSED','Skypark',[run.index,' of 48 jumps'].join(''),[['Resume',()=>play()],['Retry checkpoint',()=>{run.mistakes++;respawn();play();}],
   ...(run.ghost?[[run.showGhost?'Hide best run':'Show best run',()=>{run.showGhost=!run.showGhost;play();}]]:[]),
   ['Return to park',leave]]);
 }
 function key(k){
  if(k==='Space')run.buffered=.14;
  if(k==='Escape')pauseRun();
 }
 function tick(dt){
  const s=run;if(s.index===total)return;
  if(!s.started&&(s.buffered>0||GamePad.forward||TouchPad.forward||GamePad.side||TouchPad.side||['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>keys.has(k))))s.started=true;
  if(s.started){s.time+=dt;record(s);}
  if(s.recovery>0){s.recovery-=dt;return;}
  yaw+=dt*2*(+keys.has('ArrowRight')-+keys.has('ArrowLeft'));
  const f=GamePad.forward||TouchPad.forward||+(keys.has('KeyW')||keys.has('ArrowUp'))-+(keys.has('KeyS')||keys.has('ArrowDown'));
  const r=GamePad.side||TouchPad.side||+keys.has('KeyD')-+keys.has('KeyA'),speed=5*dt/Math.max(1,Math.hypot(f,r));
  if(s.buffered>0&&s.grace>0){s.v=4.7;s.grace=s.buffered=0;s.ground=false;grit(.12,.05,1100);}
  s.buffered-=dt;
  s.a+=speed*(Math.sin(yaw)*f+Math.cos(yaw)*r);s.b+=speed*(-Math.cos(yaw)*f+Math.sin(yaw)*r);
  s.a=clamp(s.a,-6.96,6.96);s.b=clamp(s.b,-6.96,6.96);
  if(s.ground&&!inside(s.index,s.a,s.b))s.ground=false;
  if(s.ground)return;
  s.grace-=dt;
  const prev=s.y;s.y+=s.v*dt-6.8*dt*dt;s.v-=13.6*dt;
  if(s.v<0){
   for(const i of [s.index+1,s.index]){
    const h=pads[i][3];
    if(prev<h||s.y>h||!inside(i,s.a,s.b))continue;
    if(i>s.index&&i%checkpoint===0){
     const j=i/12-1,old=profile.skyVersion===2?profile.skySplits?.[j]:null;
     if(i%12===0)s.splits[j]=+s.time.toFixed(2);
     s.split='Checkpoint '+(i/checkpoint)+' · '+s.time.toFixed(2)+' s'+(Number.isFinite(old)?' · '+Math.abs(s.time-old).toFixed(2)+' s '+(s.time<old?'ahead':'behind'):'');
     s.splitUntil=s.time+2;
    }
    s.index=i;s.ground=true;s.y=h;s.v=0;s.grace=.09;
    tone(330+(i%12)*28,395+(i%12)*28,.12,.07,'sine');
    if(i%checkpoint===0)tone(610,920,.28,.06,'sine',.1);
    if(i===total)finish();
    return;
   }
  }
  if(s.y<pads[s.index][3]-2.15){s.mistakes++;respawn();s.recovery=.24;}
 }
 function render(){
  const s=run;
  TouchPad.update();
  const floor=Math.min(3,Math.floor(s.index/12));
  $('zone').textContent='Floor '+(floor+1)+' / 4   ·   '+floors[floor][0];
  $('goal').textContent=s.index+' / 48 jumps · '+s.time.toFixed(1)+' s · '+s.mistakes+' falls';
  $('stat').textContent=!s.started?'Move to start'+(s.ghost?' · Gold trail = personal best':''):s.time<s.splitUntil?s.split:TouchPad.enabled?'Jump · Pause to leave':'Space to jump · Esc to leave';
  if(s.index<total&&s.ground&&s.started){
   const [a,b]=pads[s.index+1],d=Math.atan2(a-s.a,s.b-b)-yaw;
   const angle=Math.atan2(Math.sin(d),Math.cos(d));
   if(Math.abs(angle)>.85)$('stat').textContent=Math.abs(angle)>2.6?'Turn around':angle>0?'Turn right →':'← Turn left';
  }
  const scale=Math.min(renderScale,1280/innerWidth,820/innerHeight);
  const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale)),[r,u,f]=base();
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  gl.viewport(0,0,w,h);gl.clearColor(.42,.77,.96,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3fv(un.eye,[s.a,s.y+1.58,s.b]);gl.uniform3fv(un.r,r);gl.uniform3fv(un.u,u);gl.uniform3fv(un.f,f);
  gl.uniform2f(un.scale,1.13*h/w,1.13);gl.uniform1f(un.scene,1);bind(buffer);gl.drawArrays(gl.TRIANGLES,0,count);
  if(s.index===total)return;
  const prior=V;V=[];
  const [a,b,,level]=pads[s.index+1],y=level+.36+.055*Math.sin(s.time*5);
  for(let i=-2;i<=2;i++)box(a,y+i*.05,b,.06*(3-Math.abs(i)),.05,.09,'#ffffff',80);
  if(s.showGhost&&s.ghost){
   const pos=s.time*8;
   for(let j=0;j<7;j++){
    const at=pos-j*.4,k=Math.floor(at)*3;
    if(k<0||k+5>=s.ghost.length)continue;
    const byte=i=>s.ghost.charCodeAt(k+i);
    const value=i=>byte(i)+(byte(i+3)-byte(i))*(at%1);
    const X=(value(0)-128)/16,Z=(value(1)-128)/16,Y=(value(2)-24)/10;
    if(Math.hypot(X-s.a,Z-s.b)<.65)continue;
    const size=.13-j*.015;
    box(X,Y+.57,Z,size,size,size,j?'#efac32':'#fff2b2',80);
   }
  }
  drawDynamic(dyn);V=prior;
 }
 return {site,near,gate,enter,key,render,tick,pause:pauseRun,get active(){return !!run;},get progress(){return run?.index;},get position(){return [run.a,run.b];},pads};
})();
