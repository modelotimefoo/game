'use strict';

// Metres, including mirrors. Rendering, parking and physics share this table.
const fleetSize={
 bike:[.69,1.17,1.79],compact:[1.78,1.49,3.91],sedan:[1.89,1.46,4.71],
 pickup:[2.11,1.86,5.24],coupe:[1.94,1.29,4.38],luxury:[1.98,1.45,4.96],icecream:[2.16,2.49,5.14]
};
function dimensions(q){return fleetSize[Object.keys(vehicles).find(id=>vehicles[id]===q)]||fleetSize.sedan;}
// Test all four separating axes of an oriented car against an axis-aligned solid.
function carBody(a,b,angle,q){
 const [width,,length]=dimensions(q),w=width/2,h=length/2;
 const s=Math.sin(angle),c=Math.cos(angle),S=Math.abs(s),C=Math.abs(c);
 return (X,Z,u,v)=>{
  const dx=a-X,dz=b-Z;
  return Math.abs(dx)<u+w*C+h*S && Math.abs(dz)<v+w*S+h*C &&
   Math.abs(c*dx+s*dz)<w+u*C+v*S && Math.abs(s*dx-c*dz)<h+u*S+v*C;
 };
}
function vehicleClear(a,b,angle,q){
 const intersects=carBody(a,b,angle,q);
 if(Math.abs(a)>57.8||b>45.8||b< -221)return false;
 // Subtract all pavement rectangles, including corners at junctions.
 for(const o of pavements)if(intersects(...o))return false;
 return !sol.some(o=>intersects((o.l+o.r)/2,(o.f+o.k)/2,(o.r-o.l)/2,(o.k-o.f)/2));
}
const pavements=(()=>{
 const bands=(list,end)=>[-end,...list.map(v=>v+Briar.half)].map((a,i)=>{
  const b=i<list.length?list[i]-Briar.half:end;
  return [(a+b)/2,(b-a)/2];
 });
 const city=bands(Briar.east,60).flatMap(([x,w])=>bands(Briar.south,48).map(([z,d])=>[x,z,w,d]));
 const rows=[[-224,-173.55],[-166.45,-103.55],[-96.45,-48]];
 return city.concat(bands([-18,18],60).flatMap(([a,w])=>rows.map(([l,r])=>[a,(l+r)/2,w,(r-l)/2])));
})();

// Clockwise loop in the right-hand lanes around the two western blocks.
const lane={l:Briar.east[0]+1.75,r:Briar.east[1]-1.75,f:Briar.south[0]+1.75,k:Briar.south[2]-1.75,radius:3.15};
const lapLength=2*(lane.r-lane.l+lane.k-lane.f-4*lane.radius)+2*Math.PI*lane.radius;
const districtCars=['compact','coupe','sedan','luxury','compact','sedan','coupe'].map((id,i)=>({id,at:i*lapLength/7,speed:0}));
function lanePoint(distance){
 const {l,r,f,k,radius:R}=lane;
 let t=(distance%lapLength+lapLength)%lapLength;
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
function trafficStep(dt){
 for(const car of districtCars){
  const p=lanePoint(car.at),near=lanePoint(car.at+3.8);
  const wait=Math.min(Math.hypot(p.x-x,p.z-z),Math.hypot(near.x-x,near.z-z))<(driving?6.2:3.05)||
   districtCars.some(q=>q!==car&&(q.at-car.at+lapLength)%lapLength<7.1);
  car.speed=clamp(car.speed+(wait?-10:2.3)*dt,0,4.4);
  const at=(car.at+car.speed*dt)%lapLength,next=lanePoint(at);
  if(!Patrol.units.some(n=>Math.hypot(next.x-n.x,next.z-n.z)<2.95)&&!streetNPCs.some(n=>n.mood&&Math.hypot(next.x-n.x,next.z-n.z)<2.99)&&Math.hypot(next.x-x,next.z-z)>(driving?5.75:2.98))car.at=at;
  else car.speed=0;
 }
}
function trafficMesh(){
 for(const car of districtCars){
  const p=lanePoint(car.at);
  if(Math.hypot(p.x-x,p.z-z)<62)movingVehicle(car.id,p.x,p.z,p.yaw,car.speed<.4);
 }
}
function trafficAt(a,b,r=.24){
 return districtCars.some(car=>{
  const p=lanePoint(car.at);
  return Math.hypot(a-p.x,b-p.z)<r*1.42+2.8&&carBody(p.x,p.z,p.yaw,vehicles[car.id])(a,b,r,r);
 });
}
function driveClear(a,b,angle,q){
 const hit=carBody(a,b,angle,q);
 return !streetNPCs.some(n=>hit(n.x,n.z,.28,.28))&&vehicleClear(a,b,angle,q)&&!trafficAt(a,b,Math.hypot(dimensions(q)[0],dimensions(q)[2])/2);
}
function playerClear(a,b){
 const street=hub&&!ofloor&&!districtInterior&&!cityDefenseArea(a,b);
 if(blocked(a,b,street?.30:.23))return false;
 if(!hub||raid||survival||ofloor||districtInterior)return true;
 if(trafficAt(a,b,.31))return false;
 return !streetNPCs.some(n=>{
  const d=Math.hypot(a-n.x,b-n.z);
  return d<.58&&d<Math.hypot(x-n.x,z-n.z);
 });
}
function resetStreetNPCs(){
 streetNPCs=[];
 function add(route){
  if(!route.every((p,i)=>{
   const q=route[(i+1)%route.length];
   return walkLine(p[0],p[1],q[0],q[1]);
  }))return;
  const i=streetNPCs.length;
  const [a,b]=route[0],[c,d]=route[1],amount=.14+(i*17%71)/100;
  streetNPCs.push({x:a+(c-a)*amount,z:b+(d-b)*amount,fx:1,fz:0,route,i:1,pause:0,speed:.88+(i%6)*.074,phase:i*1.713,behavior:i%3===0?'shopper':'walk'});
 }
 for(const {l,r,f,k} of Briar.blocks){
  for(const z of [f+1.22,k-1.22])add([[l+1.24,z],[r-1.24,z]]);
  for(const x of [l+1.21,r-1.21])add([[x,f+2.4],[x,k-2.4]]);
 }
 for(const z of [-44.61,44.69])add([[-54,z],[54,z]]);
}
function cityLifeTick(dt){
 if(!hub||raid||survival||districtInterior||ofloor)return;
 trafficStep(dt);
 for(const n of streetNPCs){
  if(StreetLife.react(n,dt))continue;
  if(n.pause>0){n.pause-=dt;continue;}
  const q=n.route[n.i],dx=q[0]-n.x,dz=q[1]-n.z,d=Math.hypot(dx,dz);
  if(d<.025){n.i=1-n.i;n.pause=n.behavior==='shopper'?2.1:.37;continue;}
  const step=Math.min(d,n.speed*dt),X=n.x+dx/d*step,Z=n.z+dz/d*step;
  if(Math.hypot(x-X,z-Z)<.61||blocked(X,Z,.22)||
   streetNPCs.some(o=>o!==n&&Math.abs(o.x-X)<.6&&Math.abs(o.z-Z)<.6&&Math.hypot(o.x-X,o.z-Z)<.59)){
   n.i=1-n.i;n.pause=.75;continue;
  }
  n.x=X;n.z=Z;n.fx=dx/d;n.fz=dz/d;
 }
}
function mapColor(p){
 if(p.kind==='lot')return cityState().lots[p.id]?'#357c64':'#706477';
 return ({home:'#648e7d',visit:'#927044',row:'#33474c',market:'#347380',kiosk:'#347380',motors:'#347380'})[p.kind];
}
function mapRects(rect){
 for(const a of Briar.east)rect(a,0,7.1,96,'#41555a');
 for(const b of Briar.south)rect(0,b,120,7.1,'#41555a');
 for(const p of Briar.parks)rect(p.x,p.z,p.w,p.d,'#386148');
 for(const p of Briar.sites){
  if(p.kind==='home'){
   rect(-8.5,-1.1,7,8.8,mapColor(p));rect(renovated('wing')?3:0,0,renovated('wing')?16:10,11,mapColor(p));
  }else rect(p.x,p.z,p.w,p.d,mapColor(p));
 }
}
function districtMiniMap(){
 const county=z<-47||destination()?.z<-48;
 const c=$('districtMini'),ctx=c.getContext('2d'),S=c.width/(county?174:124),X=v=>c.width/2+v*S,Z=v=>c.height/2+(v-(county?clamp(z,-145,-34):0))*S;
 const title=county?'NORTH COUNTY':'BRIAR DISTRICT';
 if(c.previousElementSibling.textContent!==title)c.previousElementSibling.textContent=title;
 ctx.fillStyle='#0c2025';ctx.fillRect(0,0,c.width,c.height);
 const draw=(a,b,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(X(a-w/2),Z(b-h/2),w*S,h*S);};
 if(county)countyRects(draw);
 mapRects(draw);
 StreetJobs.zone(ctx,X,Z);Patrol.map(ctx,X,Z);
 if(County.air){
  const q=County.air,goal=q.seen||q.returning?q.home:[-35,-107];
  ctx.beginPath();ctx.arc(X(goal[0]),Z(goal[1]),9,0,Math.PI*2);
  ctx.strokeStyle='#ffdc8c';ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(X(x),Z(z));ctx.lineTo(X(goal[0]),Z(goal[1]));ctx.stroke();
  $('routeCue').removeAttribute('style');$('routeCue').textContent=q.seen||q.returning?'G · Return to base':'Drop stolen cargo';
 }else markDestination(ctx,X,Z);
 for(const n of streetNPCs)if(n.mood==='defend'||n.mood==='flee'){
  ctx.fillStyle=n.mood==='defend'?'#ff7159':'#b1d0d3';
  ctx.beginPath();ctx.arc(X(n.x),Z(n.z),n.mood==='defend'?3.6:1.7,0,Math.PI*2);ctx.fill();
 }
 ctx.save();ctx.translate(X(x),Z(z));ctx.rotate(yaw);ctx.fillStyle='#ffcf70';ctx.strokeStyle='#16212b';
 ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 ctx.fillStyle='#e5dac3';ctx.font='bold 10px sans-serif';ctx.fillText('N ↑',6,12);
}
function cityMap(){
 const target=destination();
 let svg='<svg class="city-map" viewBox="-62 -50 124 100" role="group" aria-label="Briar District map"><rect x="-62" y="-50" width="124" height="100" fill="#12282d"/>';
 mapRects((a,b,w,h,fill)=>{svg+='<rect x="'+(a-w/2)+'" y="'+(b-h/2)+'" width="'+w+'" height="'+h+'" rx=".34" fill="'+fill+'"/>';});
 function label(a,b,name,size=1.85){svg+='<text x="'+a+'" y="'+(b+.65)+'" text-anchor="middle" fill="#fff5da" font-size="'+size+'" font-weight="700">'+name+'</text>';}
 const names={home:'HQ',motors:'MOTORS',mart:'MARKET',nightowl:'OWL',clothes:'WEAR',hardware:'TOOLS',books:'BOOKS',pharmacy:'PHARMACY',barber:'BARBER',gallery:'GALLERY',print:'GEMS',studio:'RX',tower:'CLUB',cafe:'CAFÉ',laundry:'WASH'};
 for(const p of Briar.sites)if(names[p.id])label(p.x,p.z,names[p.id],Math.min(2.6,(p.w-.6)/(names[p.id].length*.74)));
 if(target){
  const path=districtTrail(target);
  if(driving&&!target.vanStop&&path.length){
   const [u,v]=path.at(-1);
   svg+='<path d="M'+u+' '+v+' L'+target.x+' '+target.z+'" stroke="#fff" stroke-dasharray=".7 .7" stroke-width=".4"/><circle cx="'+u+'" cy="'+v+'" r="1.2" fill="#fff"/>';
  }
  svg+='<polyline points="'+path.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#7afde9" stroke-width=".62"/><circle cx="'+target.x+'" cy="'+target.z+'" r="1.55" fill="#7afde9"/>';
 }
 if(!biz().businessMissions?.active?.crew&&!biz().businessMissions?.active?.vanRoute&&!leadFor(biz().businessMissions?.active)){
  for(const p of Briar.sites)if(names[p.id]){
   const name=p.name.replaceAll('&','&amp;');
   svg+='<rect data-site="'+p.id+'" aria-label="Route to '+name+'" x="'+(p.x-p.w/2)+'" y="'+(p.z-p.d/2)+'" width="'+p.w+'" height="'+p.d+'" rx=".7"><title>'+name+'</title></rect>';
  }
 }
 label(-45,46,'GOLD / YOU');label(44,46,'NORTH ↑');
 return svg+'<circle pointer-events="none" cx="'+x+'" cy="'+z+'" r="1.36" fill="#ffca6b" stroke="#102124" stroke-width=".32"/></svg>';
}
