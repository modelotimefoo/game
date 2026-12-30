'use strict';
// Impulses are applied in world axes, independently of forward throttle.
const Crashes=(()=>{
 let recovery=null,immune=0,kick=[0,0],runner=null,nextRun=0;
 const loose=new Set(),garage=new Map();
 const mass=id=>({bike:.32,compact:.81,pickup:1.48,icecream:1.66,luxury:1.19}[id]||1);
 const speed=(p,v)=>[Math.sin(p.yaw)*v,-Math.cos(p.yaw)*v];
 function car(){
  if(Rides.body())return Rides.body();
  const id=Rides.current();
  if(!garage.has(id))garage.set(id,{});
  return garage.get(id);
 }
 const damage=()=>County.air||Crew.passenger?0:!Rides.borrowed&&vehicleState().flooded?.[Rides.current()]?100:Math.round(car().wear||0);
 function reset(){
  recovery=null;immune=0;kick=[0,0];runner=null;nextRun=0;garage.clear();
  loose.clear();
  for(const q of districtCars){delete q.shift;delete q.weave;delete q.wear;}
 }
 function dent(q,v){
  if(v<2.4)return;
  q.wear=Math.min(100,(q.wear||0)+.46*(v-2)**2);
 }
 function harm(v){
  if(v<6)return;
  const n=Math.round((v-4)**1.55);
  hp=Math.max(1,hp-n);flash=Math.min(.65,n/35);
 }
 function wall(v){
  if(survival||Crew.passenger)return;
  dent(car(),v);harm(v);
 }
 function push(q,u,v){
  if(q.length){q.shift??={x:0,z:0};q.speed=0;}
  q.drift=[u,v];loose.add(q);
 }
 function free(q,p){
  const id=q.id||'sedan',spec=vehicles[id];
  if(!vehicleClear(p.x,p.z,p.yaw,spec))return false;
  if(driving&&!County.air&&carsOverlap(p.x,p.z,p.yaw,spec,{x,z,yaw},Rides.current()))return false;
  return !Rides.parked.some(o=>q!==o&&carsOverlap(p.x,p.z,p.yaw,spec,o))&&
   !Patrol.cars.some(o=>q!==o&&carsOverlap(p.x,p.z,p.yaw,spec,o,'sedan'))&&
   !districtCars.some(o=>o!==q&&!o.taken&&carsOverlap(p.x,p.z,p.yaw,spec,trafficPoint(o),o.id));
 }
 function tick(dt){
  if(!driving||County.air)kick=[0,0];
  for(const q of loose){
   if(q.taken||!q.length&&!Rides.parked.includes(q)&&q!==Patrol.cruiser){loose.delete(q);continue;}
   const p=q.length?trafficPoint(q):q;
   const [u,v]=q.drift,h=Math.min(dt,.14/Math.max(.01,Math.hypot(u,v)));
   for(let left=dt;left>0&&h>0;left-=h){
    const dx=u*Math.min(left,h),dz=v*Math.min(left,h);
    if(!free(q,{x:p.x+dx,z:p.z+dz,yaw:p.yaw})){q.drift=[0,0];break;}
    p.x+=dx;p.z+=dz;
    if(q.length){q.shift.x+=dx;q.shift.z+=dz;}
   }
   q.drift=q.drift.map(n=>n*Math.exp(-dt*2.8));
   if(Math.hypot(...q.drift)<.24)loose.delete(q);
  }
  if(Crew.city){
   if(!driving&&!recovery)for(const q of Crew.team()){
    const id=Crew.model(q);
    if(!id||q.ride||performance.now()-q.at>350||Math.abs(q.speed)<3)continue;
    const [u,v]=speed(q,clamp(q.speed,-12,16));
    if((x-q.x)*u+(z-q.z)*v>0&&carBody(q.x,q.z,q.yaw,vehicles[id])(x,z,.31,.31))knock(null,u,v,false);
   }
   return;
  }
  if(!nextRun)nextRun=t+6+Math.random()*14;
  if(!runner&&t>=nextRun){
   const pool=districtCars.filter(o=>!o.taken&&!o.mill&&['coupe','luxury','sedan'].includes(o.id)&&!o.shift);
   runner=pool[Math.floor(Math.random()*pool.length)];
   if(runner)runner.until=t+22+Math.random()*18;
   nextRun=t+55+Math.random()*45;
  }
  if(runner&&(runner.taken||t>runner.until||runner.shift))runner=null;
 }
 function offset(q,base){
  if(Crew.city)return base;
  if(q.shift){base.x+=q.shift.x;base.z+=q.shift.z;}
  if(q.weave){base.x+=Math.cos(base.yaw)*q.weave;base.z+=Math.sin(base.yaw)*q.weave;}
  return base;
 }
 function steering(q,dt){
  if(loose.has(q))return false;
  if(q.shift){
   const p=trafficPoint(q),d=Math.hypot(q.shift.x,q.shift.z),s=Math.min(1,dt*1.55/(d||1));
   if(free(q,{...p,x:p.x-q.shift.x*s,z:p.z-q.shift.z*s})){
    q.shift.x*=1-s;q.shift.z*=1-s;
    if(s===1)delete q.shift;
   }
   return false;
  }
  const fast=q===runner;
  if(!fast&&!q.weave)return false;
  const p=trafficPoint(q),bend=Math.abs(Math.sin(trafficPoint(q,11).yaw-p.yaw))>.1||Math.abs(Math.sin(p.yaw*2))>.02;
  const passing=districtCars.some(o=>o!==q&&!o.taken&&o.east===q.east&&o.waterfront===q.waterfront&&!o.mill&&
   ((o.at-q.at+q.length)%q.length<17||(q.at-o.at+q.length)%q.length<7));
  const goal=fast&&!bend&&passing?-3.25:0,old=q.weave||0;
  q.weave=old+clamp(goal-old,-dt*4.6,dt*4.6);
  if(!free(q,trafficPoint(q)))q.weave=old;
  return fast;
 }
 function knock(n,u,v,byDriver){
  const impact=Math.hypot(u,v);
  if(impact<3||n?.dead||n?.stun>t||n?.getUp)return false;
  const impulse=[u*.62,Math.min(4,impact*.31),v*.62];
  if(!n){
   if(driving||immune>t||recovery||!Residents.state.ready)return false;
   const key={};
   Falls.remember(key,{px:x,pz:z,y:0,ang:yaw,motion:'idle',clock:t,o:outfit(),index:0,reach:0});
   Falls.fall(key,impulse);
   recovery={key,end:t+1.42};immune=t+3.4;
   hp=Math.max(1,hp-Math.round(impact*2.8));flash=.52;trigger=scoped=false;
   notice('Hit by traffic');grit(.23,.23,980);return true;
  }
  if(byDriver)StreetLife.injured(n,Math.ceil(impact*impact*1.09),impulse);
  else if(impact>=6){Falls.fall(n,impulse);n.dead=true;n.mood=null;}
  if(!n.dead&&!Falls.dead(n)&&!n.owner){
   Falls.fall(n,impulse);n.stun=t+1.6;n.getUp=t+1.6;
  }
  return true;
 }
 function recover(n){
  const key=n||recovery.key,b=Falls.bodies.get(key);
  if(b){
   const a=b.a.px+b.p[0][0],c=b.a.pz+b.p[0][2];
   if(!n&&!blocked(a,c,.25)){x=a;z=c;}
   if(t<(n?n.getUp:recovery.end))return true;
   for(let i=0;i<52;i++){
    const X=a+.1*i*Math.sin(i*2.4),Z=c+.1*i*Math.cos(i*2.4);
    if(!blocked(X,Z,.31)&&!trafficAt(X,Z,.31)&&walkLine(n?n.x:x,n?n.z:z,X,Z)){
     if(n){n.x=X;n.z=Z;}else{x=X;z=Z;}break;
    }
   }
   Falls.revive(key);
  }
  if(n)delete n.getUp;else recovery=null;
  return false;
 }
 function shove(dt,id){
  if(Math.hypot(...kick)<.08)return;
  const a=x+kick[0]*dt,b=z+kick[1]*dt;
  if(driveClear(a,b,yaw,vehicles[id])){x=a;z=b;kick=kick.map(v=>v*Math.exp(-3*dt));}
  else kick=[0,0];
 }
 function collide(q,p,dir,v){
  const id=Rides.current(),other=q.id||'sedan',m=mass(id),n=mass(other);
  const [ax,az]=speed({yaw:dir},v),[bx,bz]=speed(p,q.speed||0);
  // Choose the least-penetrating face of the two oriented hulls.
  const radius=(heading,id,angle)=>{const [w,,l]=fleetSize[id];return (w*Math.abs(Math.sin(heading-angle))+l*Math.abs(Math.cos(heading-angle)))/2;};
  let best=Infinity,u=0,w=0;
  for(const angle of [yaw,yaw+Math.PI/2,p.yaw,p.yaw+Math.PI/2]){
   const X=Math.sin(angle),Z=-Math.cos(angle),s=(p.x-x)*X+(p.z-z)*Z;
   const depth=radius(yaw,id,angle)+radius(p.yaw,other,angle)-Math.abs(s);
   if(depth<best){best=depth;u=Math.sign(s)*X;w=Math.sign(s)*Z;}
  }
  const closing=(ax-bx)*u+(az-bz)*w;
  if(closing<.6)return false;
  const j=1.22*closing/(1/m+1/n);
  push(q,bx+u*j/n,bz+w*j/n);
  dent(q,j/n*1.5);dent(car(),j/m*1.5);harm(j/m*1.5);
  const X=ax-u*j/m,Z=az-w*j/m;
  driveSpeed=X*Math.sin(yaw)-Z*Math.cos(yaw);
  kick=[X-driveSpeed*Math.sin(yaw),Z+driveSpeed*Math.cos(yaw)];
  return closing;
 }
 function network([index,vx,vz,force,a,b]){
  if(!Crew.city||!driving||Crew.passenger||County.air||mode!=='play'||Math.hypot(x-a,z-b)>5||
     Object.keys(vehicles)[index-1]!==Rides.current())return;
  driveSpeed=vx*Math.sin(yaw)-vz*Math.cos(yaw);
  kick=[vx-driveSpeed*Math.sin(yaw),vz+driveSpeed*Math.cos(yaw)];
  wall(force*1.5);
  if(force>=3)Rides.loseBonus();
  grit(.21,Math.min(.24,.035*force),1100);
 }
 function contact(a,b,dir){
  if(survival)return;
  const id=Rides.current(),spec=vehicles[id],hit=carBody(a,b,yaw,spec);
  if(Math.abs(driveSpeed)>=3)for(const n of [...streetNPCs,...Patrol.units]){
   if(!n.dead&&!n.getUp&&hit(n.x,n.z,.29,.29)){
    const v=Math.abs(driveSpeed);
    if(knock(n,...speed({yaw:dir},driveSpeed),true)){driveSpeed*=.74;return v;}
   }
  }
  if(Crew.city)return;
  for(const q of [...Rides.parked,...districtCars,...Patrol.cars]){
   if(q.taken||loose.has(q))continue;
   const p=q.length?trafficPoint(q):q;
   if(carsOverlap(a,b,yaw,spec,p,q.id||'sedan'))return collide(q,p,dir,driveSpeed);
  }
 }
 function traffic(q,next){
  if(Crew.city||County.air||!q.speed)return false;
  const spec=vehicles[q.id],test=carBody(next.x,next.z,next.yaw,spec);
  if(driving&&carsOverlap(next.x,next.z,next.yaw,spec,{x,z,yaw},Rides.current())){
   const p=trafficPoint(q);
   if(collide(q,p,yaw,driveSpeed)){grit(.2,.2,900);Rides.loseBonus();}
   return true;
  }
  if(!driving&&test(x,z,.29,.29))knock(null,...speed(next,q.speed),false);
  for(const n of streetNPCs)if(!n.dead&&!n.getUp&&test(n.x,n.z,.28,.28))knock(n,...speed(next,q.speed),false);
  return false;
 }
 return {network,dry(){kick=[0,0];},repair(){car().wear=0;if(!Rides.borrowed&&vehicleState().flooded)delete vehicleState().flooded[Rides.current()];},contact,tick,wall,damage,reset,shove,steering,offset,traffic,recover,get down(){return !!recovery;},get runner(){return runner;}};
})();
