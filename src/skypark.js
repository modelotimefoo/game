'use strict';
const SkyPark=(()=>{
 const site={id:'skypark',name:'Skypark · Parkour',x:0,z:31.8,w:8,d:6};
 // Centres are spaced for a normal jump. Later islands narrow and turn.
 const pads=[[0,0,3.3],[0,-3.85,2.7],[.7,-7.5,2.6],[0,-11,2.5],
 [0,-14.7,3],[-1.25,-18.1,2.2],[-2.3,-21.45,2.1],[-.9,-24.65,2],
 [0,-28.35,2.8],[1.55,-31.75,1.85],[.1,-34.95,1.7],[-1.55,-38.05,1.55],[0,-41.65,3.3]];
 let run=null,buffer,count=0;
 const inside=(i,a,b)=>Math.max(Math.abs(a-pads[i][0]),Math.abs(b-pads[i][1]))<=pads[i][2]/2+.07;
 function near(){return hub&&!driving&&!survival&&!raid&&!ofloor&&!districtInterior&&Math.hypot(x-site.x,z-site.z)<2.45;}
 function gate(){
  if(survival||raid||ofloor||districtInterior)return;
  for(const a of [-1.55,1.55]){
   for(let j=0;j<4;j++)box(a,.34+j*.68,site.z,.68,.68,.68,j===3?'#8dcc55':'#865434',4,true);
   box(a,2.83,site.z,.76,.22,.76,'#9edb50',6);
  }
  box(0,3.22,site.z,3.85,.64,.68,'#123634',4,true);
  atlasText('SKYPARK',0,3.22,site.z+.35,.09,'#ffdc75');
  box(0,.023,site.z,2.4,.042,2.4,'#37cba7',6);
 }
 function build(){
  const old=V;V=[];
  // Unlit faces use a hand-shaded palette for a crisp pixel finish.
  function cube(a,y,b,w,h,d,c){const j=V.length;box(a,y,b,w,h,d,c,80);
   for(let i=j;i<V.length;i+=10){const k=V[i+4]>.5?1:V[i+3]?.69:.82;for(let n=6;n<=8;n++)V[i+n]*=k;}
  }
  for(const [i,[a,b,w]] of pads.entries()){
   const checkpoint=i%4===0,top=checkpoint?'#ffd360':i<4?'#8ce367':i<8?'#4dd7bd':'#be9aff';
   cube(a,-.86,b,w,1.36,w,i<4?'#9d6240':i<8?'#38768b':'#564077');
   cube(a,-.09,b,w,.18,w,top);
   cube(a,-1.75,b,w*.61,.44,w*.61,'#594467');
   for(let j=0;j<6;j++)for(let k=0;k<6;k++){
    const u=w/6;
    if((j*7+k*13+i)%5<2)cube(a+(j-2.5)*u,.002,b+(k-2.5)*u,u,.004,u,checkpoint?'#ffe696':i<4?'#77ce59':i<8?'#4bc9ae':'#aa84ea');
    if(k<3&&(i+j*7+k)%3===0)cube(a+(j-2.5)*u,-.33-k*.36,b+w/2,u,.31,.012,i<4?'#b47343':i<8?'#448ca0':'#785695');
   }
   if(i===12)for(const side of [-1,1]){
    cube(side*1.3,1.45,b-.8,.18,2.9,.18,'#ffe384');
    for(let j=0;j<5;j++)for(let k=0;k<2;k++)cube(side*(j+.5)*.26,2.9-k*.28,b-.8,.26,.28,.14,(j+k)%2?'#202338':'#fff7e3');
   }
  }
  for(let i=0;i<38;i++){
   const a=(i%2?-1:1)*(7+i*7%19),b=5-i*13%68,y=-4+i*11%6;
   cube(a,y-2,b,4,4,4,'#946144');cube(a,y,b,4,.42,4,'#74c853');
   cube(a,y+1.4,b,.65,2.8,.65,'#784635');cube(a,y+3,b,2.8,2.3,2.8,'#358a59');cube(a,y+4.4,b,1.6,.8,1.6,'#75c95a');
   cube(a*1.5,8+i%6,b-16,10,1.2,4,'#effcff');
  }
  cube(0,-8,-22,125,.3,145,'#398dc8');
  count=V.length/10;buffer=gl.createBuffer();bind(buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);V=old;
 }
 function enter(){
  if(Crew.code||Patrol.wanted||dueRaid()||biz().businessMissions?.active||biz().getaway||StreetJobs.target())return notice('Skypark · Return solo and clear your current job or pursuit.');
  panel('CORSONES CONSULTING / SKYPARK','Skypark', '<p>12 jumps across floating islands. Gold pads save your checkpoint. Fall and you’ll land back on the last one.</p><p>Move at full speed and jump from the middle of each pad. Use the pause menu to leave.</p><p>'+ (profile.owned.includes('cyclone')?'Cyclone already unlocked. Beat your best time.':'Finish to unlock the Cyclone minigun permanently.')+'</p>',[['Start course',start],['Back to city',()=>play()]]);
 }
 function start(){
  if(!buffer)build();
  run={yaw,pitch,index:0,mistakes:0,time:0};
  if(districtPin===site.id)districtPin=null;
  document.body.classList.add('skyRun');respawn();play();
 }
 function respawn(){
  const i=run.index-run.index%4,[a,b]=pads[i];
  Object.assign(run,{index:i,a,b,y:0,v:0,ground:true,grace:.09,buffered:0});
  yaw=Math.atan2(pads[i+1][0]-a,b-pads[i+1][1]);pitch=-.38;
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
  const score=+run.time.toFixed(2);
  profile.skyBest=Math.min(profile.skyBest||Infinity,score);save();sfx('win');
  panel('CORSONES CONSULTING / SKYPARK','Course clear', '<p>'+score+' s · '+run.mistakes+' falls · Personal best '+profile.skyBest+' s</p><p>'+(first?'Cyclone minigun unlocked · '+(i>=0?'Slot '+(i+1):'Equip in the office armory'):'Cyclone minigun owned')+'</p>',[['Return to park',leave],['Run again',()=>{yaw=run.yaw;pitch=run.pitch;start();}]]);
 }
 function pauseRun(){
  if(run.index===12)return;
  panel('SKYPARK / PAUSED','Skypark',[run.index,' of 12 jumps'].join(''),[['Resume',()=>play()],['Retry checkpoint',()=>{respawn();play();}],['Return to park',leave]]);
 }
 function key(k){
  if(k==='Space')run.buffered=.14;
  if(k==='Escape')pauseRun();
 }
 function tick(dt){
  const s=run;if(s.index===12)return;
  s.time+=dt;
  if(s.recovery>0){s.recovery-=dt;return;}
  yaw+=dt*2*(+keys.has('ArrowRight')-+keys.has('ArrowLeft'));
  const f=TouchPad.forward||+(keys.has('KeyW')||keys.has('ArrowUp'))-+(keys.has('KeyS')||keys.has('ArrowDown'));
  const r=TouchPad.side||+keys.has('KeyD')-+keys.has('KeyA'),speed=5*dt/Math.max(1,Math.hypot(f,r));
  if(s.buffered>0&&s.grace>0){s.v=4.7;s.grace=s.buffered=0;s.ground=false;grit(.12,.05,1100);}
  s.buffered-=dt;
  s.a+=speed*(Math.sin(yaw)*f+Math.cos(yaw)*r);s.b+=speed*(-Math.cos(yaw)*f+Math.sin(yaw)*r);
  if(s.ground&&!inside(s.index,s.a,s.b))s.ground=false;
  if(s.ground)return;
  s.grace-=dt;
  const prev=s.y;s.y+=s.v*dt-6.8*dt*dt;s.v-=13.6*dt;
  if(prev>=0&&s.y<=0&&s.v<0){
   const i=inside(s.index+1,s.a,s.b)?s.index+1:s.index;
   if(inside(i,s.a,s.b)){
    s.index=i;s.ground=true;s.y=s.v=0;s.grace=.09;
    tone(330+i*30,390+i*30,.12,.07,'sine');
    if(i===12)finish();
   }
  }
  if(s.y< -3){s.mistakes++;respawn();s.recovery=.24;}
 }
 function render(){
  const s=run;
  TouchPad.update();
  $('zone').textContent='Skypark  /  '+['Grasslands','Lagoon','Amethyst','Finish'][Math.floor(s.index/4)];
  $('goal').textContent=s.index+' / 12 jumps · '+s.time.toFixed(1)+' s · '+s.mistakes+' falls';
  $('stat').textContent=TouchPad.enabled?'Jump · Pause to leave':'Space to jump · Esc to leave';
  const scale=Math.min(renderScale,1280/innerWidth,820/innerHeight);
  const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale)),[r,u,f]=base();
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  gl.viewport(0,0,w,h);gl.clearColor(.42,.77,.96,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3fv(un.eye,[s.a,s.y+1.58,s.b]);gl.uniform3fv(un.r,r);gl.uniform3fv(un.u,u);gl.uniform3fv(un.f,f);
  gl.uniform2f(un.scale,1.13*h/w,1.13);gl.uniform1f(un.scene,1);bind(buffer);gl.drawArrays(gl.TRIANGLES,0,count);
 }
 return {site,near,gate,enter,key,render,tick,pause:pauseRun,get active(){return !!run;},get progress(){return run?.index;},get position(){return [run.a,run.b];},pads};
})();
