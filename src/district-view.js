'use strict';

function districtLight(){
 const minute=living().minute;
 const daylight=clamp(Math.min((minute-330)/120,(1200-minute)/120),0,1);
 const warm=1-Math.abs(daylight*2-1);
 return {
  sky:[.055+.36*daylight+.20*warm,.09+.51*daylight+.06*warm,.16+.54*daylight],
  light:[.13+.8*daylight+.28*warm,.18+.72*daylight,.26+.55*daylight]
 };
}
function districtControls(){
 const text=driving?'W/S Accelerate & brake · A/D Steer · Space Brake · E Serve · G Park · M Map':
 districtInterior?'E Counter or exit · M Map · B Camera · Esc Pause':
 hub&&!raid?'WASD Move · Shift Sprint · E Interact · G Drive · M Map · B Camera · Esc Pause':
 'WASD Move · Shift Sprint · C Crouch · E Interact · M Map · B Camera · Esc Pause';
 if($('keys').textContent!==text)$('keys').textContent=text;
}
function vehicleView(){
 const fx=Math.sin(yaw),fz=-Math.cos(yaw);
 let distance=0;
 for(let n=.25;n<=5.5;n+=.25){
  if(blocked(x-n*fx,z-n*fz,.18))break;
  distance=n;
 }
 const lift=distance<2.2?4.6:3.2;
 const tilt=Math.atan2(lift-.65,distance+2);
 const c=Math.cos(tilt),s=Math.sin(tilt);
 return {eye:[x-distance*fx,lift,z-distance*fz],r:[-fz,0,fx],u:[fx*s,c,fz*s],f:[fx*c,-s,fz*c]};
}
function movingVehicle(id=vehicleState().active,x0=x,z0=z,angle=yaw,braking=keys.has('Space')||keys.has('KeyS')){
 const q=vehicles[id],start=V.length;
 const van=q.kind==='van',bike=q.kind==='bike',truck=q.kind==='truck';
 const w=van?1.64:1.48,d=van?3.1:truck?2.85:2.55;
 const part=(a,b,c,width,h,depth,color,mat=21)=>box(a,b,c,width,h,depth,color,mat);
 if(bike){
  part(0,.52,0,.15,.12,1.12,q.color);
  part(0,.83,-.54,.08,.63,.08,'#c1c8be');
  part(0,1.1,-.54,.68,.06,.08,'#3a4244');
  part(0,.75,.16,.27,.12,.4,'#272c34');
  for(const j of [-1,1])part(0,.29,j*.56,.11,.55,.53,'#272c34');
 }else{
  part(0,.58,0,w,.62,d,q.color);
  part(0,.32,0,w+.04,.13,d+.06,'#30363c');
  part(0,van?1.25:1.10,truck?-.33:.07,w-.15,van?.87:.48,van?d-.45:truck?1.1:1.65,'#233e48');
  part(0,van?1.72:1.37,truck?-.33:.07,w-.12,.09,van?d-.4:truck?1.14:1.68,q.color);
  if(van){part(0,1.23,.44,w-.10,.96,2.15,'#f3dfa8',0);vanTrim();}
  if(truck)part(0,.91,.79,w-.2,.06,1.08,'#242e32');
  for(const side of [-1,1]){
   for(const j of [-1,1]){
    part(side*w*.46,.28,j*d*.31,.2,.53,.56,'#171e20');
    part(side*(w*.46+.1),.28,j*d*.31,.02,.28,.28,'#9a9b90');
   }
   part(side*w*.34,.66,-d/2-.012,.34,.14,.06,'#fff1be',6);
   part(side*w*.35,.66,d/2+.012,.32,.16,.06,braking?'#ff523a':'#a83229',6);
   part(side*w*.51,1.02,-.59,.21,.1,.13,q.color);
   part(side*w*.45,1.11,-.02,.07,.5,.085,q.color);
  }
  part(0,.56,d/2+.026,.41,.15,.035,'#dcd7b6');
 }
 const s=Math.sin(angle),c=Math.cos(angle);
 for(let i=start;i<V.length;i+=10){
  const a=V[i],b=V[i+2],nx=V[i+3],nz=V[i+5];
  V[i]=x0+c*a-s*b;V[i+2]=z0+s*a+c*b;
  V[i+3]=c*nx-s*nz;V[i+5]=s*nx+c*nz;
 }
 if(bike)avatarRig(x,z,0,yaw,'crouch',t,outfit());
}
function vehicleClear(a,b,angle,q){
 const bike=q.kind==='bike',radius=bike?.27:q.kind==='van'?.83:.76;
 const end=bike?.54:q.kind==='van'?.73:q.kind==='truck'?.68:.55;
 return [-end,0,end].every(offset=>!blocked(a+Math.sin(angle)*offset,b-Math.cos(angle)*offset,radius));
}

// A one-way circuit joins the two market streets. Rounded corners keep cars
// tangent to the lane, including at the seam between laps.
const marketCircuit=[
 [3,-12,11,-12],[11,-12,13,-14],[13,-14,13,-20],[13,-20,11,-22],
 [11,-22,3,-22],[3,-22,1,-20],[1,-20,1,-14],[1,-14,3,-12]
];
const lapLength=28+4*Math.PI;
const districtCars=['compact','coupe','sedan'].map((id,i)=>({id,at:i*lapLength/3,speed:0}));
function lanePoint(distance){
 let t=(distance%lapLength+lapLength)%lapLength;
 for(const [i,[a,b,c,d]] of marketCircuit.entries()){
  const bend=i%2===1,len=bend?Math.PI:Math.hypot(c-a,d-b);
  if(t>len&&i<7){t-=len;continue;}
  const yaw=Math.PI/2-Math.floor(i/2)*Math.PI/2;
  if(!bend)return {x:a+(c-a)*t/len,z:b+(d-b)*t/len,yaw};
  return {x:a+2*(Math.cos(yaw-t/2)-Math.cos(yaw)),z:b+2*(Math.sin(yaw-t/2)-Math.sin(yaw)),yaw:yaw-t/2};
 }
}
function trafficStep(dt){
 for(const car of districtCars){
  const p=lanePoint(car.at),near=lanePoint(car.at+2.8);
  const inLane=(a,b,r)=>Math.hypot(p.x-a,p.z-b)<r||Math.hypot(near.x-a,near.z-b)<r;
  const wait=inLane(x,z,driving?3.2:2.1)||streetNPCs.some(n=>inLane(n.x,n.z,1.85))||
   districtCars.some(q=>q!==car&&(q.at-car.at+lapLength)%lapLength<5);
  car.speed=clamp(car.speed+(wait?-8:2.3)*dt,0,3.5);
  car.at=(car.at+car.speed*dt)%lapLength;
 }
}
function trafficMesh(){
 for(const car of districtCars){
  const p=lanePoint(car.at);
  if(Math.hypot(p.x-x,p.z-z)<40)movingVehicle(car.id,p.x,p.z,p.yaw,car.speed<.4);
 }
}
function marketStreetMesh(){
 vanRoad();
 for(const [a,b,c,d] of marketCircuit){
  if(a!==c&&b!==d)continue;
  floor((a+c)/2,(b+d)/2,Math.abs(a-c)+3.8,Math.abs(b-d)+3.8,0,'#40494b',-.022);
 }
 for(let i=0;i<lapLength;i+=2.4){
  const p=lanePoint(i),dx=Math.cos(p.yaw),dz=Math.sin(p.yaw);
  for(const side of [-1,1])box(p.x+dx*side*1.54,-.008,p.z+dz*side*1.54,.12,.01,.12,'#d2cbaa',6);
 }
 for(const a of [8.76,21.24]){
  for(let j=0;j<5;j++){
   const z0=9.2+j*1.83;
   box(a,2.23,z0,.09,2.88,1.66,'#253e47',21);
   box(a+(a<10?-.06:.06),2.26,z0,.04,2.59,1.47,j%2?'#678387':'#56757d',21);
   box(a,3.79,z0,.19,.06,1.82,'#ebca86',6);
  }
 }
}
function counterDressing(d){
 const a=d.x,b=d.z+d.d/2,front=d.z-d.d/2;
 const colors=['#965749','#ddbd74','#678a84','#424c62','#a98468','#556d4d'];
 box(a,1.021,front+2.73,2.93,.09,.84,'#b99c75',4);
 box(a,1.37,front+2.68,2.88,.04,.71,'#ae9064',4);
 box(a,1.15,front+2.35,2.55,.045,.03,'#e8c990',6);
 box(a+.74,1.51,front+2.64,.36,.25,.09,'#263c42',4);
 box(a+.74,1.52,front+2.58,.30,.16,.02,'#83b6ad',6);
 for(const sign of [-1,1]){
  atlasPlant(a+sign*(d.w/2-.7),b-.8,1.35,'#9b725c');
  box(a+sign*(d.w/2-.22),1.52,d.z,.09,2.85,d.d-.4,'#5a4940',4);
 }
 if(d.id==='books'||d.id==='pharmacy'){
  for(let row=0;row<4;row++){
   const y=.65+row*.48;
   box(a,y,b-.45,4.9,.065,.42,'#564436',4);
   for(let i=0;i<25;i++){
    const X=a+(i-12)*.183,h=.21+((i*7+row)%5)*.046;
    if(d.id==='books'){
     box(X,y+.03+h/2,b-.47,.162,h,.25,colors[(i+row*3)%6],5);
     box(X,y+.12,b-.6,.12,.025,.016,'#decda7');
    }else{
     box(X,y+.17,b-.46,.135,.27,.14,i%3?'#ddddcd':'#799892',21);
     box(X,y+.19,b-.54,.125,.065,.025,colors[(i+row)%6]);
    }
   }
  }
 }else if(d.id==='gallery'){
  for(let j=-1;j<=1;j++){
   const X=a+j*1.82;
   box(X,1.98,b-.23,1.56,1.68,.11,'#362e2b',4);
   box(X,1.98,b-.30,1.44,1.54,.05,'#e7dbbc');
   for(let i=0;i<6;i++)box(X+(i-2.5)*.195,1.97+.19*Math.sin(i+j),b-.35,.19,.62+.33*Math.cos(i*2+j),.04,colors[(i+j+6)%6],5);
   box(X,1.01,b-.26,.53,.14,.05,'#ddcfaf');
   box(X,2.95,b-.43,.85,.055,.18,'#fdd690',6);
  }
 }else{
  for(const sign of [-1,1]){
   box(a+sign*1.24,1.77,b-.29,1.38,1.85,.09,'#44352a',4);
   box(a+sign*1.24,1.77,b-.36,1.21,1.67,.05,'#83a1a1',21);
   for(let i=0;i<6;i++)box(a+sign*1.98,1.09+i*.28,b-.37,.10,.10,.09,'#ffe4ad',6);
  }
 }
}
