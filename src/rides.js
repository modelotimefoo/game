'use strict';
const Rides=(()=>{
 let active=null,parked=[];
 const current=()=>active?.id||vehicleState().active;
 function reset(){
  active=null;parked=[];
  for(const q of districtCars)q.taken=false;
 }
 // Park on the shoulder nearest the counter and leave the centre lane clear.
 function stage(site){
  if(!site||survival||active||parked.some(p=>Math.hypot(p.x-site.x,p.z-site.road)<12))return;
  const id='compact',angle=site.x<0?Math.PI/2:-Math.PI/2;
  for(const shift of [5,-5,9,-9,0]){
   const a=site.x+shift,b=site.road-1.98;
   if(!vehicleClear(a,b,angle,vehicles[id])||trafficAt(a,b,2.2)||Math.hypot(x-a,z-b)<3)continue;
   parked.push({x:a,z:b,yaw:angle,id,crew:true});
   return;
  }
 }
 function scatter(){
  const pool=['compact','coupe','sedan','luxury','pickup','icecream'];
  for(const Z of [-170,-100,-40,-12,12,40]){
   for(const lane of [-35,0,35]){
    const X=lane+Math.random()*12-6,id=pool[Math.floor(Math.random()*pool.length)];
    const p={x:X,z:Z+(Math.random()<.5?1.67:-1.67),yaw:Math.PI/2,id};
    if(vehicleClear(X,p.z,p.yaw,vehicles[id])&&Math.hypot(X-x,p.z-z)>4)parked.push(p);
   }
  }
 }
 function near(){
  if(!hub||ofloor||raid||districtInterior||driving||survival&&!survival.city)return;
  const list=parked.slice();
  if(!survival)for(const car of districtCars)if(!car.taken)list.push({...lanePoint(car.at),id:car.id,car});
  const dist=q=>Math.hypot(q.x-x,q.z-z);
  return list.filter(q=>dist(q)<3.7&&walkLine(x,z,q.x,q.z)).sort((a,b)=>dist(a)-dist(b))[0];
 }
 function hit(X,Z,r){return parked.some(q=>Math.abs(q.x-X)<3+r&&Math.abs(q.z-Z)<3+r&&carBody(q.x,q.z,q.yaw,vehicles[q.id])(X,Z,r,r));}
 function driver(q){
  // Connect the departing driver to the nearest clear pedestrian route.
  const routes=streetNPCs.map(n=>n.route).filter(Boolean);
  for(const side of [1,-1]){
   const a=q.x+side*1.65*Math.cos(q.yaw),b=q.z+side*1.65*Math.sin(q.yaw);
   if(blocked(a,b,.27)||trafficAt(a,b,.29)||streetNPCs.some(n=>!n.dead&&Math.hypot(n.x-a,n.z-b)<.64))continue;
   const distance=p=>Math.hypot(p[0]-a,p[1]-b);
   const best=routes.flat().sort((u,v)=>distance(u)-distance(v)).find(p=>walkLine(a,b,...p));
   if(!best)return;
   const route=routes.find(r=>r.includes(best));
   streetNPCs.push({x:a,z:b,route,i:1-route.indexOf(best),home:best,fx:1,fz:0,phase:t,speed:1.32,pause:0,person:['Driver']});
   break;
  }
 }
 function toggle(){
  if(driving&&active){
   const [w,,l]=fleetSize[active.id];
   const exit=[[w/2+.62,0],[-w/2-.62,0],[0,l/2+.6],[0,-l/2-.6]].map(([a,b])=>[x+a*Math.cos(yaw)-b*Math.sin(yaw),z+a*Math.sin(yaw)+b*Math.cos(yaw)])
    .find(([a,b])=>playerClear(a,b)&&(!survival||Blackout.inside(a,b)));
   if(!exit){notice('Move to a clear exit');return true;}
   parked.push({id:active.id,x,z,yaw,crew:active.crew});
   active=null;driving=false;driveSpeed=driveWheel=0;[x,z]=exit;land();height=STAND_EYE;
   if(survival?.city)Blackout.refreshCars();notice('Parked · G to get back in');return true;
  }
  const q=near();
  if(!q){if(survival)notice('Find a car marked in blue');return !!survival;}
  if(q.car){
   q.car.taken=true;driver(q);Patrol.report(2);StreetLife.scatter(q.x,q.z);heat(9);
  }else parked.splice(parked.indexOf(q),1);
  active=q;x=q.x;z=q.z;yaw=q.yaw;pitch=0;driving=true;driveSpeed=driveWheel=0;
  scoped=trigger=false;land();if(survival?.city)Blackout.refreshCars();tactile('engine');
  notice(vehicles[q.id].name+' · G to park'+(q.car?' · Patrol alerted':''));return true;
 }
 function draw(){for(const q of parked)if(Math.hypot(x-q.x,z-q.z)<58)movingVehicle(q.id,q.x,q.z,q.yaw,false);}
 function hint(){
  const q=near();return q?'[G] '+(q.car?'Carjack ':q.crew?'Getaway car · ':'Drive ')+vehicles[q.id].name:'';
 }
 return {stage,reset,scatter,hit,draw,hint,toggle,current,get parked(){return parked;},get borrowed(){return !!active;}};
})();
