'use strict';
const Patrol=(()=>{
 let escapeTime=0,footAt=0,radioAt=0,still=0,windowTime=1;
 const radius=()=>10+2*level;
 const outside=()=>lead&&Math.hypot(x-lead.x,z-lead.z)>radius();
 const hiding=()=>still>=1;
 function searchFor(seconds){escapeTime=still=0;search=windowTime=seconds;}
 function fade(dt,inside){
  const quiet=driving?Math.abs(driveSpeed)<.25&&!keys.has('KeyH'):stanceY<1.15&&!walking;
  still=!inside&&outside()&&quiet?still+dt:0;
  // Reward a sustained getaway after breaking sight, without requiring a stop.
  escapeTime=!inside&&outside()&&driving&&driveSpeed>=6?escapeTime+dt:0;
  search-=dt*(hiding()?2:escapeTime>=1.25?1.5:1);
  if(search<=0){
   clear();Dispatch.say('clear',1,20000);notice('Patrol stood down');tone(450,670,.15,.035,'sine');
  }
 }
 let units=[],level=0,delay=0,contact=0,search=0,lead=null,serial=0,seen=false;
 function clear(){dangerUntil=-1;nextVolley=0;resetCar();escapeTime=still=footAt=radioAt=0;units=[];level=delay=contact=search=0;lead=null;seen=false;}
 let dangerUntil=-1,nextVolley=0;
 function gunfire(){
  if(!hub||raid||survival)return;
  dangerUntil=t+5;
  if(!level)report(2);
  else level=Math.max(2,level);
 }
 function engage(n,d,dt){
  // Draw only on an active threat. Merely carrying a weapon or having stars is safe.
  const aim=!driving&&scoped&&selected()&&Math.cos(yaw-Math.atan2(n.x-x,z-n.z))>.96&&Math.abs(pitch)<.55;
  const charge=driving&&driveSpeed>6&&d<12&&Math.cos(yaw-Math.atan2(n.x-x,z-n.z))>.97;
  const armed=n.tracking&&(aim||charge||t<dangerUntil)&&d<17&&!n.getUp;
  if(!armed){n.lock=0;return false;}
  if(!n.lock)Dispatch.local('guard',n);
  n.lock=(n.lock||0)+dt;
  n.speed=0;n.angle=Math.atan2(x-n.x,n.z-z);n.reaching=false;
  if(n.lock<1.05||t<nextVolley||t<(n.cool||0))return true;
  if(!ray(n.x,n.z,x,z,1.49,driving?1.23:height))return true;
  nextVolley=t+.42;n.cool=t+1.28;n.fire=t+.105;
  gunAudio('glock',n);
  const absorbed=Math.min(armor,9);
  armor-=absorbed;Motion.armorBreak(absorbed);CombatHUD.incoming(n,absorbed>0);
  hp=Math.max(1,hp-(driving?10:14)+absorbed);flash=.41;
  if(hp===1)arrest(true);
  return true;
 }
 function arrest(wounded=false){
  const fine=Math.max(0,Math.min(profile.bank,level*45));
  Scores.forfeit();Rides.loseBonus();biz().getaway=null;biz().escapeChain=0;
  driveSpeed=driveWheel=0;trigger=scoped=false;
  const L=living();L.heat=Math.max(0,L.heat-6);
  if(wounded)hp=25;
  clear();if(fine)cash(-fine,'District arrest');else save();
  tactile('gear');notice('Arrested · '+dollars(fine)+' fine'+(wounded?' · Treated and released':' · Released'));
 }
 function report(severity){
  if(!hub||raid||survival)return;
  if(!level)delay=1.75-.3*severity;
  level=Math.min(3,Math.max(severity,level+1));
  lead={x,z};searchFor(11+level*3);seen=false;
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 // A cruiser follows the last stretch of road the patrol actually saw.
 // Resample at short intervals so turns follow the driven line through a junction.
 let car=null,trail=[],dispatched=false;
 function resetCar(){car=null;trail=[];dispatched=false;}
 const cars=()=>Crew.city?(car?[car,...StreetNet.cars]:StreetNet.cars):car?[car]:[];
 const officers=()=>Crew.city?units.concat(StreetNet.officers):units;
 function carHit(a,b,r){
  return cars().some(car=>Math.hypot(a-car.x,b-car.z)<3+r*1.42&&carBody(car.x,car.z,car.yaw,vehicles.sedan)(a,b,r,r));
 }
 function safe(p){
  if(Crew.city&&StreetNet.cars.some(q=>carsOverlap(p.x,p.z,p.yaw,vehicles.sedan,q,'sedan')))return false;
  if(!vehicleClear(p.x,p.z,p.yaw,vehicles.sedan)||trafficAt(p.x,p.z,2.54,true))return false;
  const collision=carBody(p.x,p.z,p.yaw,vehicles.sedan);
  return !units.some(o=>collision(o.x,o.z,.28,.28))&&!streetNPCs.some(o=>!o.dead&&collision(o.x,o.z,.28,.28));
 }
 function tail(dt){
  if(Crew.passenger){resetCar();return false;}
  if(level<2||County.air)return false;
  const gap=car?distance(car,{x,z}):Infinity;
  const sight=driving&&car&&gap<28&&!inSmoke(car.x,car.z,x,z)&&walkLine(car.x,car.z,x,z);
  if(sight)car.lastSeen=t;
  if(driving&&driveSpeed>1.5&&(!car||sight||seen)){
   const last=trail.at(-1)||car;
   if(last&&distance(last,{x,z})>3)trail=[];
   if(!last||distance(last,{x,z})>.29)trail.push({x,z,yaw});
   if(trail.length>125)trail.shift();
  }
  if(!car){
   if(!driving)trail=[];
   if(dispatched||!driving||driveSpeed<3||trail.length<20)return false;
   const p=trail[0],d=distance(p,{x,z});
   if(d<13)return false;
   if(d>20||!safe(p)||inSmoke(p.x,p.z,x,z)||!walkLine(p.x,p.z,x,z)){trail.splice(0,2);return false;}
   car={...trail.shift(),speed:5,lastSeen:t};
   dispatched=true;Dispatch.say('police',1,30000);Motion.dispatch(car);notice('Patrol car behind · Hold '+(TouchPad.enabled?'Rear':'B')+' to look back');
   return true;
  }
  if(car.drift&&Math.hypot(...car.drift)>.24)return true;
  if(!driving||driveSpeed<-.1)trail=[];
  if(!driving&&!car.deployed&&gap<22&&!inSmoke(car.x,car.z,x,z)&&walkLine(car.x,car.z,x,z)&&units.every(o=>distance(o,{x,z})>14)){
   for(const side of [1,-1]){
    const a=car.x+side*1.7*Math.cos(car.yaw),b=car.z+side*1.7*Math.sin(car.yaw);
    if(blocked(a,b,.28)||trafficAt(a,b,.28)||Math.hypot(x-a,z-b)<2)continue;
    units.push({x:a,z:b,id:serial++,angle:car.yaw,speed:0,stride:0,plan:0,stun:0,check:0});
    car.deployed=true;break;
   }
  }
  const stop=driving?6.15:4.2;
  const limit=level===3?11.1:9.6;
  const pace=trail.length?Math.min(limit,Math.max(0,(gap-stop)*2.9)):0;
  car.braking=pace<car.speed-.2||pace<.5;
  car.speed=clamp(pace,Math.max(0,car.speed-dt*14),car.speed+dt*5.4);
  let budget=car.speed*dt;
  while(budget>.0001&&trail.length){
   const q=trail[0],d=distance(q,car);
   if(d<.001){trail.shift();continue;}
   const step=Math.min(d,budget,.18),f=step/d;
   const next={x:car.x+(q.x-car.x)*f,z:car.z+(q.z-car.z)*f,
    yaw:car.yaw+f*Math.atan2(Math.sin(q.yaw-car.yaw),Math.cos(q.yaw-car.yaw))};
   if(distance(next,{x,z})<stop||!safe(next)){car.speed=0;car.braking=true;break;}
   Object.assign(car,next);budget-=step;
   if(step===d)trail.shift();
  }
  if(t-car.lastSeen>3&&gap>38){car=null;trail=[];}
  return !!sight;
 }
 function cruiserMesh(car){
  if(!car||distance(car,{x,z})>60)return;
  movingVehicle('sedan',car.x,car.z,car.yaw,car.braking);
  const start=V.length;
  const red=Math.sin(t*13)>0;
  box(0,1.55,0,1.28,.075,.28,'#131e2a',4);
  for(const side of [-1,1]){
   const lit=red===(side===1),color=side===1?'#ff383d':'#3987ff';
   box(side*.39,1.64,0,.49,.113,.24,color,lit?6:4);
   box(side*.42,.75,-2.36,.22,.073,.055,color,lit?6:4);
   box(side*.92,.76,0,.048,.38,1.37,'#e1e7ed',4);
   box(side*.95,.75,0,.023,.13,1.36,'#183756',4);
   box(side*.96,.75,0,.025,.22,.21,'#edb45a',4);
  }
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  for(let j=start;j<V.length;j+=10)for(const off of [0,3]){
   const i=j+off,a=V[i],b=V[i+2];
   V[i]=c*a-s*b+(off?0:car.x);V[i+2]=s*a+c*b+(off?0:car.z);
  }
 }
 function spawn(){
  const candidates=[];
  for(let i=0;i<24;i++){
   const angle=yaw+Math.PI+i*2.4,r=11+i%5;
   const X=lead.x+r*Math.sin(angle),Z=lead.z-r*Math.cos(angle);
   if(Math.hypot(X-x,Z-z)<9||(Z>80?X< -180||X>36||Z>316||CoralKeys.depth(X,Z)>0:Math.abs(X)>58||Z>78||Z< -316)||cityDefenseArea(X,Z)||blocked(X,Z,.35)||trafficAt(X,Z,.46)||
    units.some(n=>Math.hypot(n.x-X,n.z-Z)<3)||streetNPCs.some(n=>!n.dead&&Math.hypot(n.x-X,n.z-Z)<.86))continue;
   const open=walkLine(X,Z,lead.x,lead.z);if((lead.z< -48||lead.z>80)&&!open)continue;
   candidates.push({x:X,z:Z,rank:(open?2:0)+Math.cos(angle-yaw)*4+i*.03});
  }
  const p=candidates.sort((a,b)=>a.rank-b.rank)[0];
  if(!p)return;
  if(t>=radioAt){Motion.dispatch(p);radioAt=t+3;}
  units.push({...p,id:serial++,angle:Math.atan2(lead.x-p.x,p.z-lead.z),speed:0,stride:0,plan:0,stun:0,check:0});
 }
 function assisted(id,lethal,vital){
  const n=units.find(q=>q.id===id);
  if(!n)return;
  contact=0;
  n.vital=vital;
  if(lethal){Falls.fall(n);units=units.filter(q=>q!==n);delay=2.8;}
  else{n.stun=t+.78;n.speed=0;n.reaching=false;}
  notice('Crew intervened · Move now');
 }
 function hurt(n,lethal=true,damage=100,impulse){
  if(n.owner)return StreetNet.hit(n,lethal?damage:0);
  if(lethal)gunfire();
  if(lethal){n.vital=Math.max(0,(n.vital??35)-damage);lethal=!n.vital;}
  if(!units.includes(n))return;
  Dispatch.local((lethal?'death':'damage')+(n.id%2?'F':'M'),n);
  contact=0;report(3);
  if(lethal){
   StreetNet.lost(n.id);Falls.fall(n,impulse);units=units.filter(q=>q!==n);delay=2.8;
   heat(20,'Officer down · Backup incoming');
  }else{n.stun=t+.78;n.speed=0;heat(6,'Patrol alerted');}
  StreetLife.scatter(n.x,n.z);
 }
 // Searchers face their last lead. A confirmed target stays tracked until
 // cover, smoke or distance breaks contact, even during a sharp turn.
 const halfView=Math.PI/3,viewRange=24;
 function alertRange(){
  if(driving)return keys.has('KeyH')?viewRange:Math.abs(driveSpeed)>3?14:6;
  return stanceY<1.15?2.5:walking?7:4;
 }
 function spots(n){
  if(t<n.stun)return false;
  const dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz);
  if(d>=viewRange||inSmoke(n.x,n.z,x,z))return false;
  if(!n.tracking&&d>alertRange()&&dx*Math.sin(n.angle)-dz*Math.cos(n.angle)<d*Math.cos(halfView))return false;
  return walkLine(n.x,n.z,x,z);
 }
 // Clip minimap rays against the same expanded footprints as walkLine.
 function reach(n,u,v){
  let end=viewRange;
  if(smoke){
   const a=smoke.x-n.x,b=smoke.z-n.z,along=a*u+b*v;
   const span=2.25**2-(a*v-b*u)**2;
   if(span>0&&along+Math.sqrt(span)>0)end=Math.min(end,Math.max(0,along-Math.sqrt(span)));
  }
  const ix=1/(u||1e-9),iz=1/(v||1e-9);
  for(const o of sol){
   const a=(o.l-.22-n.x)*ix,b=(o.r+.22-n.x)*ix;
   if(Math.min(a,b)>end||Math.max(a,b)<0)continue;
   const c=(o.f-.22-n.z)*iz,d=(o.k+.22-n.z)*iz;
   const start=Math.max(0,Math.min(a,b),Math.min(c,d));
   if(start<Math.min(end,Math.max(a,b),Math.max(c,d)))end=start;
  }
  return end;
 }
 const scans=new WeakMap();
 function scan(g,X,Z,n){
  if(t<n.stun||n.tracking)return;
  let s=scans.get(n);
  if(!s||t>=s.until||s.cloud!==smoke||s.scene!==sol){
   s={until:t+.1,cloud:smoke,scene:sol,rays:[]};
   for(let i=0;i<36;i++){
    const angle=n.angle+(i-6)*Math.PI/18,u=Math.sin(angle),v=-Math.cos(angle);
    s.rays.push([u,v,reach(n,u,v)]);
   }
   scans.set(n,s);
  }
  // The smaller halo shows the distance at which noise gives you away.
  const near=alertRange();
  g.save();g.beginPath();
  for(let i=0;i<s.rays.length;i++){
   const [u,v,r]=s.rays[i],d=i<=12?r:Math.min(r,near);
   g.lineTo(X(n.x+u*d),Z(n.z+v*d));
  }
  g.closePath();g.fillStyle='#ff925546';g.fill();
  g.strokeStyle='#ffb874bc';g.lineWidth=1.25;g.stroke();g.restore();
 }
 function tick(dt){
  if(!level)return;
  if(!hub||raid||survival){clear();return;}
  const inside=districtInterior||ofloor||cityDefenseArea(x,z)||nearMart()||kioskHere();
  if(inside||County.air){
   contact=0;seen=false;
   for(const n of units){n.tracking=n.reaching=false;n.lock=0;}
   fade(dt,true);
   return;
  }
  delay-=dt;
  // A moving getaway gets a road response. Foot patrols join when it slows.
  const pursuit=driving&&level>=2&&Math.abs(driveSpeed)>3;
  if(delay<=0&&!pursuit&&(!dispatched||seen)&&units.length<level){spawn();delay=1.18;}
  seen=tail(dt);
  for(const n of units){n.tracking=spots(n);seen||=n.tracking;}
  if(seen){lead={x,z};searchFor(9+level*2);}
  else{
   if(decoy&&units.some(n=>distance(n,decoy)<14)&&distance(lead,decoy)>.1){
    lead={x:decoy.x,z:decoy.z};for(const n of units)n.plan=0;
   }
   fade(dt,false);if(!level)return;
  }
  let near=!!car&&driving&&Math.abs(driveSpeed)<1.5&&distance(car,{x,z})<7.6&&t-car.lastSeen<.12;
  for(const n of units){
   if(n.getUp&&Crashes.recover(n))continue;
   if(t<n.stun)continue;
   const d=Math.hypot(n.x-x,n.z-z),direct=(!seen||!inSmoke(n.x,n.z,x,z))&&walkLine(n.x,n.z,lead.x,lead.z);
   if(engage(n,d,dt)){if(!level)return;continue;}
   n.reaching=n.tracking&&direct&&d<(driving?3.3:1.32)&&(!driving||Math.abs(driveSpeed)<1.5);
   near||=n.reaching;
   const waiting=!seen&&distance(n,lead)<.9;
   if(n.reaching||waiting){
    n.speed=0;n.angle=n.reaching?Math.atan2(x-n.x,n.z-z):n.angle+dt*1.32;continue;
   }
   n.plan-=dt;
   if(seen&&pursuit&&d>3&&direct){
    const side=(n.x-x)*Math.cos(yaw)+(n.z-z)*Math.sin(yaw)<0?-1:1;
    n.path=[[x+side*3.25*Math.cos(yaw),z+side*3.25*Math.sin(yaw)]];
    n.plan=0;
   }else if(direct){n.path=[[lead.x,lead.z]];n.plan=0;}
   else if(!n.path||n.plan<=0){n.path=StreetLife.route(n,lead.x,lead.z);n.plan=.84;}
   while(n.path.length>1&&Math.hypot(n.x-n.path[0][0],n.z-n.path[0][1])<.25)n.path.shift();
   const [a,b]=n.path[0],heading=Math.atan2(a-n.x,n.z-b);
   const pace=!seen&&distance(n,lead)<4?1.85:Math.min(5.65,3.68+level*.39+Math.min(.78,distance(n,lead)*.045));
   n.speed=Math.min(pace,n.speed+dt*8.4);
   let moved=false;
   for(const turn of [0,.6,-.6,1.23,-1.23,1.62,-1.62]){
    const ang=heading+turn,s=Math.min(dt*n.speed,Math.hypot(a-n.x,b-n.z));
    const X=n.x+s*Math.sin(ang),Z=n.z-s*Math.cos(ang);
    if(Z>80&&CoralKeys.depth(X,Z)>0||blocked(X,Z,.27)||trafficAt(X,Z,.35)||cityDefenseArea(X,Z)||
       units.some(q=>q!==n&&Math.hypot(q.x-X,q.z-Z)<.62)||
       streetNPCs.some(q=>!q.dead&&Math.hypot(q.x-X,q.z-Z)<.58))continue;
    const crossed=Math.floor(n.stride)!==Math.floor(n.stride+s);
    n.x=X;n.z=Z;n.stride+=s;
    if(crossed&&d<12&&t>=footAt){
     footAt=t+.12;
     footAudio(acousticSurface(X,Z),false,1.02,n);
     tactile('gear',n,.33);
    }
    n.angle+=Math.atan2(Math.sin(ang-n.angle),Math.cos(ang-n.angle))*Math.min(1,dt*12);
    moved=true;break;
   }
   if(!moved)n.speed=0;
  }
  contact=near&&!units.some(n=>n.lock)?contact+dt:0;
  if(contact>=2)arrest();
 }
 function mesh(){
  if(!hub||raid||survival||districtInterior||ofloor)return;
  for(const q of cars())cruiserMesh(q);
  for(const n of officers()){
   if(Math.hypot(n.x-x,n.z-z)>(scoped?120:48))continue;
   const o=castMember(n.id+2,'#203b59','patrol');
   o.index=6+n.id%6;o.hat=['cap','Cap','#182d43'];o.pants[2]='#172938';o.officer=true;o.bodyKey=n;
   if(n.lock)Object.assign(o,combatPose({...n,h:1,rounds:0},'glock'));
   const motion=t<n.stun?'stagger':n.reaching?'guard':n.speed>2.45?'run':n.speed?'walk':'idle';
   o.reach=n.reaching?.6+.28*Math.sin(t*6):0;
   avatarRig(n.x,n.z,briarGround(n.x,n.z),n.angle,motion,n.speed?n.stride*(motion==='run'?.25:.53):t,o);
   box(n.x,2.15+.04*Math.sin(t*4),n.z,.15,.05,.15,Math.sin(t*10)>0?'#6bafff':'#fb656b',6);
  }
 }
 function map(g,X,Z){
  if(level&&!seen&&lead){
   const a=X(lead.x),b=Z(lead.z);
   g.save();g.beginPath();g.arc(a,b,Math.abs(X(radius())-X(0)),0,Math.PI*2);
   g.fillStyle='#f7ae3f2e';g.fill();g.strokeStyle='#ffcb70';g.lineWidth=1.5;
   g.setLineDash([4,3]);g.stroke();g.restore();
   g.fillStyle='#ffd687';g.fillRect(a-2,b-2,4,4);
  }
  if(level&&!districtInterior&&!ofloor&&!County.air)for(const n of units)scan(g,X,Z,n);
  for(const car of cars())MapMarks.draw(g,'car',X(car.x),Z(car.z),13,Math.sin(t*10)>0?'#72bcff':'#ff625e');
  for(const n of officers()){
   g.fillStyle=Math.sin(t*10)>0?'#79bdff':'#ff7875';g.beginPath();g.arc(X(n.x),Z(n.z),4,0,Math.PI*2);g.fill();
  }
 }
 function label(){
  if(!level||!hub||raid||survival)return '';
  const stars='★'.repeat(level)+'  /  ';
  if(units.some(n=>n.lock))return stars+(t<dangerUntil?'Shots fired · Take cover':driving?'Brake now':'Lower weapon now');
  if(contact)return stars+'Arrest in '+(2-contact).toFixed(1)+'s';
  if(seen)return stars+(car?'Cruiser · '+Math.round(distance(car,{x,z}))+' m':'Pursuit');
  if(hiding())return stars+'Lying low · 2× · '+Math.ceil(search/2)+'s';
  if(escapeTime>=1.25)return stars+'Searching · Pulling away 1.5× · '+Math.ceil(search/1.5)+'s';
  const hint=units.length&&!outside()?'Avoid cones':outside()?(driving?'Keep speed or hide':'Crouch & stop'):'Leave amber circle';
  return stars+(!units.length&&!dispatched?'Responding':'Searching')+' · '+Math.ceil(search)+'s'+(districtInterior||ofloor||County.air?'':' · '+hint);
 }
 function display(p){
  const text=mode==='play'?label():'';
  if(p.textContent!==text)p.textContent=text;
  p.hidden=!text;
  if(!text)return;
  const phase=contact?'caught':seen?'chase':hiding()?'hidden':'search';
  if(p.dataset.phase!==phase)p.dataset.phase=phase;
  const fill=Math.round(100*(contact?contact/2:seen?1:search/windowTime))+'%';
  if(p.style.getPropertyValue('--left')!==fill)p.style.setProperty('--left',fill);
 }
 return {gunfire,assisted,snapshot:()=>StreetNet.police(level,units,car),get cars(){return cars();},display,carHit,get wanted(){return level>0;},get cruiser(){return car;},report,tick,mesh,map,label,clear,hurt,get units(){return officers();}};
})();
const Tour=(()=>{
 let step=-1,origin,oldPin,view;
 const cards=['Move with WASD. Use the mouse to look around.','Press B to switch camera views.',
  'Face the front door by the phone. Press E to open it.','Walk through the front door onto Briar Street.',
  'Press M. Choose Shops, then Milepost Market.','Follow the mint line to the market counter. Press E to interact.'];
 function start(){
  enterOffice();oldPin=districtPin;origin=[x,z];step=0;view=avatarMode;
  yaw=Math.atan2(.95-x,z-5.47);pitch=-.07;
 }
 function end(){if(step>=0)districtPin=oldPin;step=-1;}
 function counter(kind){
  if(step!==5||kind!=='mart')return;
  end();biz().tourComplete=true;save();notice('Tour complete · Return to the office phone for contracts');
 }
 function update(){
  const el=$('tourCard'),p=$('patrolCard');
  Patrol.display(p);
  el.hidden=true;
  if(step<0)return;
  if(!hub||!session||raid||survival){end();return;}
  if(mode!=='play')return;
  if(step===0&&Math.hypot(x-origin[0],z-origin[1])>1){step++;view=avatarMode;}
  if(step===1&&view!==avatarMode)step++;
  if(step===2&&doorOpen)step++;
  if(step===3&&z>5.95)step++;
  if(step>=4)step=districtPin==='mart'?5:4;
  el.hidden=false;el.textContent='BRIAR TOUR  '+(step+1)+'/6  ·  '+(TouchPad.enabled?TouchPad.tour[step]:cards[step]+'   [T] End');
 }
 return {start,end,counter,update};
})();
