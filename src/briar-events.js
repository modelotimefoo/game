'use strict';
const Patrol=(()=>{
 let footAt=0,radioAt=0;
 let units=[],level=0,delay=0,contact=0,search=0,lead=null,serial=0,seen=false;
 function clear(){footAt=radioAt=0;units=[];level=delay=contact=search=0;lead=null;seen=false;}
 function report(severity){
  if(!hub||raid||survival)return;
  if(!level)delay=1.75-.3*severity;
  level=Math.min(3,Math.max(severity,level+1));
  lead={x,z};search=11+level*3;seen=false;
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function spawn(){
  const candidates=[];
  for(let i=0;i<24;i++){
   const angle=yaw+Math.PI+i*2.4,r=11+i%5;
   const X=x+r*Math.sin(angle),Z=z-r*Math.cos(angle);
   if(Math.abs(X)>58||Z>46||Z< -220||cityDefenseArea(X,Z)||blocked(X,Z,.35)||trafficAt(X,Z,.46)||
    units.some(n=>Math.hypot(n.x-X,n.z-Z)<3)||streetNPCs.some(n=>!n.dead&&Math.hypot(n.x-X,n.z-Z)<.86))continue;
   const open=walkLine(X,Z,x,z);if(z< -48&&!open)continue;
   candidates.push({x:X,z:Z,rank:(open?2:0)+Math.cos(angle-yaw)*4+i*.03});
  }
  const p=candidates.sort((a,b)=>a.rank-b.rank)[0];
  if(!p)return;
  if(t>=radioAt){Motion.dispatch(p);radioAt=t+3;}
  units.push({...p,id:serial++,angle:Math.atan2(x-p.x,p.z-z),speed:0,stride:0,plan:0,stun:0,check:0});
 }
 function hurt(n,lethal=true){
  if(!units.includes(n))return;
  contact=0;report(3);
  if(lethal){
   Falls.fall(n);units=units.filter(q=>q!==n);delay=2.8;
   heat(20,'Officer down · Backup incoming');
  }else{n.stun=t+.78;n.speed=0;heat(6,'Patrol alerted');}
  StreetLife.scatter(n.x,n.z);
 }
 function tick(dt){
  if(!level)return;
  if(!hub||raid||survival){clear();return;}
  const inside=districtInterior||ofloor||cityDefenseArea(x,z)||nearMart()||kioskHere();
  if(inside||County.air){
   contact=0;seen=false;
   if((search-=dt)<=0){clear();notice('Patrol stood down');}
   return;
  }
  delay-=dt;
  if(delay<=0&&units.length<level){spawn();delay=1.18;}
  seen=units.some(n=>t>=n.stun&&Math.hypot(n.x-x,n.z-z)<24&&walkLine(n.x,n.z,x,z));
  if(seen){lead={x,z};search=9+level*2;}
  else if((search-=dt)<=0){clear();notice('Patrol stood down');return;}
  let near=false;
  for(const n of units){
   if(t<n.stun)continue;
   const d=Math.hypot(n.x-x,n.z-z),direct=walkLine(n.x,n.z,lead.x,lead.z);
   n.reaching=seen&&direct&&d<(driving?3.3:1.32)&&(!driving||Math.abs(driveSpeed)<1.5);
   near||=n.reaching;
   const waiting=!seen&&distance(n,lead)<.9;
   if(n.reaching||waiting){
    n.speed=0;n.angle=n.reaching?Math.atan2(x-n.x,n.z-z):n.angle+dt*1.32;continue;
   }
   n.plan-=dt;
   if(direct){n.path=[[lead.x,lead.z]];n.plan=0;}
   else if(!n.path||n.plan<=0){n.path=StreetLife.route(n,lead.x,lead.z);n.plan=.84;}
   while(n.path.length>1&&Math.hypot(n.x-n.path[0][0],n.z-n.path[0][1])<.25)n.path.shift();
   const [a,b]=n.path[0],heading=Math.atan2(a-n.x,n.z-b);
   const pace=!seen&&distance(n,lead)<4?1.85:Math.min(5.65,3.68+level*.39+Math.min(.78,d*.045));
   n.speed=Math.min(pace,n.speed+dt*8.4);
   let moved=false;
   for(const turn of [0,.6,-.6,1.23,-1.23,1.62,-1.62]){
    const ang=heading+turn,s=Math.min(dt*n.speed,Math.hypot(a-n.x,b-n.z));
    const X=n.x+s*Math.sin(ang),Z=n.z-s*Math.cos(ang);
    if(blocked(X,Z,.27)||trafficAt(X,Z,.35)||cityDefenseArea(X,Z)||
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
  contact=near?contact+dt:0;
  if(contact>=2){
   const fine=Math.min(profile.bank,level*45);
   Scores.forfeit();biz().getaway=null;biz().escapeChain=0;driveSpeed=0;
   const L=living();L.heat=Math.max(0,L.heat-6);
   clear();if(fine)cash(-fine,'District citation');else save();
   notice('Citation · '+dollars(fine)+' fine');
  }
 }
 function mesh(){
  if(!hub||raid||survival||districtInterior||ofloor)return;
  for(const n of units){
   const o=castMember(n.id+2,'#203b59','patrol');
   o.index=6+n.id%6;o.hat=['cap','Cap','#182d43'];o.pants[2]='#172938';o.officer=true;o.bodyKey=n;
   const motion=t<n.stun?'stagger':n.reaching?'guard':n.speed>2.45?'run':n.speed?'walk':'idle';
   o.reach=n.reaching?.6+.28*Math.sin(t*6):0;
   avatarRig(n.x,n.z,briarGround(n.x,n.z),n.angle,motion,n.speed?n.stride*(motion==='run'?.25:.53):t,o);
   box(n.x,2.15+.04*Math.sin(t*4),n.z,.15,.05,.15,Math.sin(t*10)>0?'#6bafff':'#fb656b',6);
  }
 }
 function map(g,X,Z){
  for(const n of units){
   g.fillStyle=Math.sin(t*10)>0?'#79bdff':'#ff7875';g.beginPath();g.arc(X(n.x),Z(n.z),4,0,Math.PI*2);g.fill();
  }
 }
 function label(){
  if(!level||!hub||raid||survival)return '';
  return 'PATROL  '+('★'.repeat(level))+'  /  '+(contact?'Citation in '+Math.ceil(2-contact)+'s':
   seen?'Pursuit':!units.length?'Responding':'Searching · '+Math.ceil(search)+'s');
 }
 return {report,tick,mesh,map,label,clear,hurt,get units(){return units;}};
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
  p.textContent=mode==='play'?Patrol.label():'';p.hidden=!p.textContent;
  el.hidden=true;
  if(step<0)return;
  if(!hub||!session||raid||survival){end();return;}
  if(mode!=='play')return;
  if(step===0&&Math.hypot(x-origin[0],z-origin[1])>1){step++;view=avatarMode;}
  if(step===1&&view!==avatarMode)step++;
  if(step===2&&doorOpen)step++;
  if(step===3&&z>5.95)step++;
  if(step>=4)step=districtPin==='mart'?5:4;
  el.hidden=false;el.textContent='BRIAR TOUR  '+(step+1)+'/6  ·  '+cards[step]+'   [T] End';
 }
 return {start,end,counter,update};
})();
