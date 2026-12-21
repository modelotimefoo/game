'use strict';
// Identical circuits and stable slot numbers on the Worker and browser.
globalThis.makeTrafficLanes=function(Briar){
// Rotate the western circuit by half a turn for the east side, preserving lane handedness.
const lane={l:Briar.east[0]+1.75,r:Briar.east[1]-1.75,f:Briar.south[0]+1.75,k:Briar.south[2]-1.75,radius:3.15};
const waterfront={l:-50.25,r:50.25,f:41.75,k:70.25,radius:3.15};
const millLane={l:-46.25,r:46.25,f:-290.25,k:-245.75,radius:3.15};
const circuitLength=q=>2*(q.r-q.l+q.k-q.f-4*q.radius)+2*Math.PI*q.radius;
const lapLength=circuitLength(lane),millLap=circuitLength(millLane);
const districtCars=['compact','coupe','sedan','luxury','pickup','icecream','coupe'].map((id,i)=>({id,at:i*lapLength/7,speed:0}));
for(const [i,id] of ['coupe','sedan','compact','luxury','sedan'].entries())
 districtCars.push({id,at:(i+.45)*lapLength/5,speed:0,east:true});
for(const [i,id] of ['pickup','sedan','compact','pickup'].entries())
 districtCars.push({id,at:(i+.4)*millLap/4,speed:0,mill:true});
const waterfrontLap=circuitLength(waterfront);
for(const [i,id] of ['luxury','sedan','pickup','coupe','compact'].entries())
 districtCars.push({id,at:(i+.35)*waterfrontLap/5,speed:0,waterfront:true});
for(const c of districtCars)c.length=c.waterfront?waterfrontLap:c.mill?millLap:lapLength;
function trafficPoint(car,offset=0){
 if(car.waterfront)return lanePoint(car.at+offset,waterfront,waterfrontLap);
 if(car.mill)return lanePoint(car.at+offset,millLane,millLap);
 const p=lanePoint(car.at+offset);
 return car.east?{x:-p.x,z:-p.z,yaw:p.yaw+Math.PI}:p;
}
function lanePoint(distance,circuit=lane,length=lapLength){
 const {l,r,f,k,radius:R}=circuit;
 let t=(distance%length+length)%length;
 for(const [a,b,angle,len] of [[l+R,f,Math.PI/2,r-l-2*R],[r,f+R,Math.PI,k-f-2*R],[r-R,k,Math.PI*1.5,r-l-2*R],[l,k-R,Math.PI*2,k-f-2*R]]){
  const X=Math.sin(angle),Z=-Math.cos(angle);
  if(t<=len)return {x:a+t*X,z:b+t*Z,yaw:angle};
  t-=len;
  if(t<=Math.PI*R/2+1e-8){
   const yaw=angle+t/R;
   return {x:a+len*X+R*(Math.cos(angle)-Math.cos(yaw)),z:b+len*Z+R*(X-Math.sin(yaw)),yaw};
  }
  t-=Math.PI*R/2;
 }
}
return {districtCars,trafficPoint,lanePoint,lapLength,millLap};
};
