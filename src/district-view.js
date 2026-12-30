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
 const text=survival?.city?(driving?'W/S Drive · A/D Turn · Space Slide · H Horn · G Park · Esc Pause':'E Use · 1–5 Equip · R Reload · G Car · Esc Pause'):County.air?.id==='boat'?'W/S Throttle · A/D Turn · G Dock':County.air?'W/S Speed · A/D Turn · Space/C Altitude · E Drop · G Land':driving?'W/S Accelerate & reverse · A/D Steer · Space Brake / slide · H Horn · Hold B Rear view'+(biz().businessMissions?.active?.vanRoute?' · E Trade':'')+' · G Park · M Map':
 districtInterior?'E Counter or exit · M Map · B Camera · Esc Pause':
 hub&&!raid?'WASD Move · Shift Sprint · E Interact · H Shove · G Drive · M Map · B Camera · Esc Pause':
 'WASD Move · Shift Sprint · C Crouch · E Interact · M Map · B Camera · Esc Pause';
 if($('keys').textContent!==text)$('keys').textContent=text;
}
function vehicleView(){
 const rear=keys.has('KeyB'),parking=rear&&Handling.parking();
 const heading=yaw+(parking?0:Handling.slip*.42)+(rear?Math.PI:0);
 const fx=Math.sin(heading),fz=-Math.cos(heading);
 let distance=0;
 for(let n=.25;n<=7.5;n+=.25){
  if(blocked(x-n*fx,z-n*fz,.18))break;
  distance=n;
 }
 // Look over the roof at the rear bumper for low-speed manoeuvres.
 if(parking)distance=Math.min(distance,.85);
 distance=cameraBoom(parking?'parking':rear?'reverse':'chase',distance);
 const close=clamp((4-distance)/3,0,1);
 const lift=parking?5.8:3.85+1.55*close*close*(3-2*close);
 const tilt=parking?Math.atan2(lift,distance+3.25):Math.atan2(lift-.85,distance+2.5);
 const c=Math.cos(tilt),s=Math.sin(tilt);
 return {eye:[x-distance*fx,lift,z-distance*fz],r:[-fz,0,fx],u:[fx*s,c,fz*s],f:[fx*c,-s,fz*c]};
}
// Expand the four supplied indexed meshes once. Only the position, normals
// and brake lamps change at draw time, independently of the source OBJ axes.
const fleetCache=new Map(),fleetBuffers=new Map();
let fleetView=null;
function fleetGeometry(id){
 if(!fleetCache.has(id)){
  const raw=Uint8Array.from(atob(fleetData[id]),c=>c.charCodeAt(0));
  const data=new DataView(raw.buffer),word=i=>data.getInt16(i*2,true);
  const points=Array.from({length:word(0)},(_,i)=>[1,2,3].map(n=>word(i*3+n)/1000));
  const [w,h,l]=fleetSize[id];
  for(const p of points){p[0]*=w/1.51;p[1]*=h/(id==='coupe'?.965:1.12);p[2]*=l/2.55;}
  const palette=[vehicles[id].color,'#1e2127','#939999','#344958','#fff5c9','#9d2821','#662a24'];
  const saved=V;V=[];
  for(let i=1+points.length*3;i<raw.length/2;i+=4){
   const m=word(i);
   atlasTri(points[word(i+1)],points[word(i+2)],points[word(i+3)],palette[m],m===3?42:m===4?6:m===5?47:m===1?40:46);
  }
  fleetCache.set(id,new Float32Array(V));V=saved;
 }
 return fleetCache.get(id);
}
// Only the world pass submits cars directly. Keep the CPU path for baked displays.
function renderCar(id,X,Z,angle,braking){
 if(!fleetView(X,.85,Z,3,1.2,3))return;
 let mesh=fleetBuffers.get(id);
 if(!mesh){
  const data=fleetGeometry(id);
  mesh={buffer:gl.createBuffer(),count:data.length/10};
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  fleetBuffers.set(id,mesh);
 }
 bind(mesh.buffer);
 gl.uniform4f(un.fleetPose,X,Z,Math.cos(angle),Math.sin(angle));
 gl.uniform1f(un.fleetMode,braking?2:1);
 gl.drawArrays(gl.TRIANGLES,0,mesh.count);
}
function streetCar(id,X,Z,yaw,braking,display=false){
 const buf=fleetGeometry(id),s=Math.sin(yaw),c=Math.cos(yaw);
 for(let i=0;i<buf.length;i+=10){
  const m=buf[i+9],tail=m===47,stop=tail&&braking;
  V.push(X+c*buf[i]-s*buf[i+2],buf[i+1]-(display?.014:.049),Z+s*buf[i]+c*buf[i+2],
   c*buf[i+3]-s*buf[i+5],buf[i+4],s*buf[i+3]+c*buf[i+5],
   stop?1:tail?.76:buf[i+6],tail?(stop?.19:.052):buf[i+7],tail?.034:buf[i+8],tail?6:display?m:m===6?6:m===42?54:m===40?55:53);
 }

}
function movingVehicle(id=Rides.current(),x0=x,z0=z,angle=yaw,braking=Handling.braking(),empty=false){
 if(fleetData[id])return (fleetView?renderCar:streetCar)(id,x0,z0,angle,braking);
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
 const [W,H,L]=fleetSize[id];
 const sx=bike?1:W/(van?1.92:w*1.02+.21),sy=bike?1:H/(van?2.39:1.415),sz=bike?1:L/(van?3.24:d+.09);
 for(let i=start;i<V.length;i+=10){
  const a=V[i]*sx,b=V[i+2]*sz,nx=V[i+3]/sx,nz=V[i+5]/sz;
  V[i+1]=(V[i+1]-.015)*sy-.05;V[i+4]/=sy;
  V[i]=x0+c*a-s*b;V[i+2]=z0+s*a+c*b;
  V[i+3]=c*nx-s*nz;V[i+5]=s*nx+c*nz;
 }
 if(bike&&!empty)avatarRig(x,z,0,yaw,'crouch',t,outfit());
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

// Interiors use the same footprint as the shop shell. Leave an unobstructed
// central aisle between the front counter and rear displays.
function shopInterior(d){
 const X=d.x,Z=d.z,front=Z-d.d/2,back=Z+d.d/2;
 const finish={books:'#83482e',pharmacy:'#387870',barber:'#733834',gallery:'#435268'}[d.id];
 const timber='#886344',brass='#d4ac67';
 boundary(X-.65,front+3.68,.58,.39);
 boundary(X+1.92,front+2.04,.55,.41);
 boundary(X,back-.45,d.id==='gallery'?5.36:4.94,.51);
 for(const side of [-1,1]){
  boundary(X+side*(d.w/2-.70),back-.8,.8,.8);
  const wall=X+side*(d.w/2-.29);
  for(const y of [.16,2.77])box(wall,y,Z,.08,.19,d.d-.35,finish,2);
  for(let i=0;i<4;i++)box(wall,1.45,Z+(i-1.5)*d.d*.225,.085,2.5,.12,timber,2);
  const a=X+side*(d.w/2-1.08);
  for(const shift of [-.24,.24]){
   const b=Z+d.d*shift;
   if(d.id==='books'||d.id==='pharmacy'){
    box(a,.94,b,.58,1.88,2,timber,2,true);
    for(let row=0;row<4;row++){
     const y=.32+row*.42;
     box(a-side*.29,y,b,.37,.067,2.09,finish,2);
     for(let j=0;j<11;j++){
      const h=.225+.031*((j+row)%4),z=b+(j-5)*.174;
      const c=d.id==='pharmacy'?(j%4?'#dfdfd2':'#74ab92'):['#994e38','#b19155','#487378','#855065'][(j*3+row)%4];
      box(a-side*.352,y+h/2+.032,z,.16,h,.14,c,5);
      box(a-side*.438,y+.13,z,.016,.053,.12,d.id==='pharmacy'?finish:brass);
     }
    }
    boundary(a-side*.38,b,.21,2.09);
   }else if(d.id==='gallery'){
    box(a,.54,b,.88,1.08,.88,'#ede4d9',19,true);
    atlasLathe(a,b,[[1.08,.24],[1.28,.13],[1.56,.38],[1.73,.32],[2.02,.14],[2.19,.19],[2.2,0]],side===1?brass:finish,4,9);
   }else{
    box(a,.54,b,.73,.17,.84,finish,5);
    box(a+side*.31,.96,b,.18,.78,.85,finish,5);
    for(const j of [-1,1])box(a,.74,b+.42*j,.71,.082,.07,timber,2);
    atlasLathe(a,b,[[.01,.36],[.09,.34],[.13,.11],[.48,.09]],brass,4,9);
    boundary(a,b,.81,.91);
    box(wall-side*.085,1.61,b,.08,1.39,1.37,brass,4);
    box(wall-side*.14,1.61,b,.045,1.27,1.27,'#728f95',21);
   }
  }
 }
 const span=d.d-5.1;
 for(let i=0;i<3;i++){
  const b=front+4.48+span*(i+.15)/3;
  box(X,3.156,b,d.w-.4,.14,.16,timber,2);
  for(const j of [-1,1]){
   const a=X+j*d.w*.28;
   box(a,2.97,b,.04,.37,.04,brass,4);
   atlasLathe(a,b,[[2.71,.29],[2.81,.26],[2.94,.074]],finish,4,12);
   box(a,2.696,b,.28,.053,.28,'#ffe8bc',6);
  }
 }
 const runner=Z+1.47;
 box(X,.008,runner,2.3,.018,d.d*.48,finish,5);
 for(const side of [-1,1])box(X+side*1.04,.021,runner,.065,.006,d.d*.46,brass,5);
}
