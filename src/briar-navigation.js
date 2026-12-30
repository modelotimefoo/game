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
 if(a< (b>94?-186:-57.8)||a>57.8||b>321||b< -317)return false;
 // Paving is traversable. The same oriented hull hits actual street
 // furniture, buildings, fences and trees on either side of the curb.
 return !sol.some(o=>!o.strand&&intersects((o.l+o.r)/2,(o.f+o.k)/2,(o.r-o.l)/2,(o.k-o.f)/2));
}
const pavements=(()=>{
 const bands=(list,end,start=-end)=>[start,...list.map(v=>v+Briar.half)].map((a,i)=>{
  const b=i<list.length?list[i]-Briar.half:end;
  return [(a+b)/2,(b-a)/2];
 });
 const city=bands(Briar.east,60).flatMap(([x,w])=>bands(Briar.south,80,-48).map(([z,d])=>[x,z,w,d]));
 return city;
})();
function roughGround(a,b){
 if(b>80)return Math.abs(a-18)>3.55&&!Object.values(CoralKeys.sites).some(p=>Math.abs(b-p.road)<3.3);
 if(b>=-48||Math.abs(Math.abs(a)-18)<3.55)return false;
 if(Math.abs(b+100)<3.55||Math.abs(b+170)<3.55||Math.abs(b+244)<3.55||Math.abs(b+292)<3.55)return false;
 if(b< -244&&b> -292&&(Math.abs(Math.abs(a)-48)<3.55||Math.abs(a)<13.5||Math.abs(Math.abs(a)-33)<10.5))return false;
 if(Math.abs(a-49)<6&&Math.abs(b+164)<53||Math.abs(a-32)<8&&Math.abs(b+154)<8)return false;
 return true;
}
const roadMargins=(()=>{
 const bands=(list,end)=>[-end,...list.map(v=>v+Briar.half)].map((a,i)=>{
  const b=i<list.length?list[i]-Briar.half:end;
  return [(a+b)/2,(b-a)/2];
 });
 const rows=[[-320,-295.55],[-240.45,-173.55],[-166.45,-103.55],[-96.45,-48]];
 const mill=bands([-48,-18,18,48],60).map(([a,w])=>[a,-268,w,20.45]);
 return mill.concat(bands([-18,18],60).flatMap(([a,w])=>rows.map(([l,r])=>[a,(l+r)/2,w,(r-l)/2])));
})();

const {districtCars,trafficPoint:lanePose,lanePoint,lapLength,millLap}=makeTrafficLanes(Briar);
function trafficPoint(car,offset=0){return Crashes.offset(car,lanePose(car,offset));}
// Refill a sold traffic slot only when a distant stretch of its lane is clear.
function returnTraffic(car){
 if(!(t>=car.returnAt))return;
 car.returnAt=t+2;
 const length=car.length;
 for(let i=0;i<16;i++){
  const offset=i*length/16,p=trafficPoint(car,offset);
  if(Math.hypot(p.x-x,p.z-z)<44||trafficAt(p.x,p.z,3.3)||
     !vehicleClear(p.x,p.z,p.yaw,vehicles[car.id])||
     [...streetNPCs,...Patrol.units].some(n=>!n.dead&&Math.hypot(n.x-p.x,n.z-p.z)<4))continue;
  car.at=(car.at+offset)%length;car.speed=0;car.taken=false;delete car.returnAt;
  break;
 }
}
function trafficStep(dt){
 Crashes.tick(dt);
 if(Crew.city)return Rides.moveTraffic(dt);
 for(const car of districtCars){
  if(car.mill?z> -155:z< -135)continue;
  if(car.taken){returnTraffic(car);continue;}
  const fast=Crashes.steering(car,dt);
  if(car.shift)continue;
  const length=car.length;
  const p=trafficPoint(car),near=trafficPoint(car,3.8);
  const obstructed=point=>{
   const q=vehicles[car.id],{x:a,z:b,yaw:angle}=point;
   return (!County.air&&!Crashes.down&&(driving?carsOverlap(a,b,angle,q,{x,z,yaw},Rides.current()):Math.hypot(a-x,b-z)<3.05))||
    (Patrol.cruiser&&carsOverlap(a,b,angle,q,Patrol.cruiser,'sedan'))||
    Rides.parked.some(o=>carsOverlap(a,b,angle,q,o));
  };
  const wait=!fast&&(obstructed(near)||
   districtCars.some(q=>!q.taken&&q!==car&&q.east===car.east&&q.mill===car.mill&&q.waterfront===car.waterfront&&(q.at-car.at+length)%length<7.1));
  const cap=(fast?12.6:4.4)*(1-(car.wear||0)*.003);
  car.speed=clamp(car.speed+(wait?-10:fast?5:2.3)*dt,0,cap);
  const at=(car.at+car.speed*dt)%length,next=trafficPoint(car,car.speed*dt);
  if((fast||car.weave)&&(!vehicleClear(next.x,next.z,next.yaw,vehicles[car.id])||
    districtCars.some(o=>o!==car&&!o.taken&&carsOverlap(next.x,next.z,next.yaw,vehicles[car.id],trafficPoint(o),o.id)))){car.speed=0;continue;}
  if(Crashes.traffic(car,next))continue;
  const swept=carBody(next.x,next.z,next.yaw,vehicles[car.id]);
  const conflict=n=>!n.dead&&!n.getUp&&(Math.hypot(next.x-n.x,next.z-n.z)<2.99||swept(n.x,n.z,.35,.35));
  if(!obstructed(next)&&!Patrol.units.some(conflict)&&!streetNPCs.some(n=>n.mood&&conflict(n)))car.at=at;
  else car.speed=0;
 }
}
function trafficMesh(){
 for(const car of districtCars){
  if(car.taken)continue;
  const p=trafficPoint(car);
  if(Math.hypot(p.x-x,p.z-z)<62)movingVehicle(car.id,p.x,p.z,p.yaw,car.speed<.4);
 }
}
function trafficAt(a,b,r=.24,ignorePatrol=false){
 return (!ignorePatrol&&Patrol.carHit(a,b,r))||Rides.hit(a,b,r)||!survival&&districtCars.some(car=>{
  if(car.taken)return false;
  const p=trafficPoint(car);
  return Math.hypot(a-p.x,b-p.z)<r*1.42+2.8&&carBody(p.x,p.z,p.yaw,vehicles[car.id])(a,b,r,r);
 });
}
// Express the moving vehicle in the other car's local frame. The four
// separating axes then work for both parallel parking and angled passes.
function carsOverlap(a,b,angle,q,other,id=other.id){
 const dx=a-other.x,dz=b-other.z;
 if(dx*dx+dz*dz>36)return false;
 const c=Math.cos(other.yaw),s=Math.sin(other.yaw),[w,,l]=fleetSize[id];
 return carBody(dx*c+dz*s,dz*c-dx*s,angle-other.yaw,q)(0,0,w/2+.06,l/2+.06);
}
function driveClear(a,b,angle,q){
 if(!vehicleClear(a,b,angle,q)||Rides.parked.some(o=>carsOverlap(a,b,angle,q,o)))return false;
 if(survival?.city)return Blackout.inside(a,b)&&!survival.gates?.some(g=>!g.owner&&carBody(a,b,angle,q)(a,g.z,6,.3));
 if(Crew.vehicleBlocked(a,b,angle,q))return false;
 const hit=carBody(a,b,angle,q);
 return !streetNPCs.some(n=>!n.dead&&!n.getUp&&hit(n.x,n.z,.28,.28))&&
  !Patrol.units.some(n=>!n.getUp&&hit(n.x,n.z,.28,.28))&&
  !Patrol.cars.some(o=>carsOverlap(a,b,angle,q,o,'sedan'))&&
  !districtCars.some(o=>!o.taken&&carsOverlap(a,b,angle,q,trafficPoint(o),o.id));
}
function playerClear(a,b){
 const street=hub&&!ofloor&&!districtInterior&&!cityDefenseArea(a,b);
 if(street&&b>=94&&CoralKeys.depth(a,b)>0)return false;
 if(blocked(a,b,street?.30:.23))return false;
 if(survival?.city)return Blackout.inside(a,b)&&!Rides.hit(a,b,.28);
 if(!hub||raid||survival||ofloor||districtInterior)return true;
 if(trafficAt(a,b,.31))return false;
 return ![...streetNPCs,...Patrol.units].some(n=>{
  if(n.dead||n.getUp)return false;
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
  streetNPCs.push({streetId:i,x:a+(c-a)*amount,z:b+(d-b)*amount,fx:1,fz:0,route,i:1,pause:0,speed:.88+(i%6)*.074,phase:i*1.713,behavior:i%3===0?'shopper':'walk'});
 }
 for(const {l,r,f,k} of Briar.blocks){
  for(const z of [f+1.22,k-1.22])add([[l+1.24,z],[r-1.24,z]]);
  for(const x of [l+1.21,r-1.21])add([[x,f+2.4],[x,k-2.4]]);
 }
 for(const p of CoralKeys.islands)for(const side of [-1,1])add([[22,CoralKeys.sites[p.id].z+side*4],[32,CoralKeys.sites[p.id].z+side*4]]);
 for(const z of [-44.61,44.69])add([[-54,z],[54,z]]);
 for(const [a,b,u,v] of [[-41,-249,-25,-249],[-33,-272,-33,-285],[33,-253,33,-284],[25,-297,41,-297],[-9,-265,9,-265],[12,-272,12,-285]]){
  add([[a,b],[u,v]]);
 }
 for(const p of Object.values(CoralKeys.sites).filter(p=>p.food)){
  const a=p.x,b=p.road;
  for(const side of [-1,1]){
   add([[a-17,b+4*side],[a+19,b+4*side]]);
   const beach=b+side*(b===279?32:21);
   add([[-146,beach],[-110,beach]]);
   add([[-104,beach],[-67,beach]]);
  }
 }
}
function cityLifeTick(dt){
 if(!hub||raid||survival||districtInterior||ofloor)return;
 trafficStep(dt);
 for(const n of streetNPCs){
  if(n.getUp&&Crashes.recover(n))continue;
  if(n.mirror&&StreetNet.walk(n,dt))continue;
  if(!n.mood&&Math.abs(n.z-z)>135)continue;
  if(StreetLife.react(n,dt))continue;
  if(n.pause>0){n.pause-=dt;continue;}
  const q=n.route[n.i],dx=q[0]-n.x,dz=q[1]-n.z,d=Math.hypot(dx,dz);
  if(d<.025){n.i=1-n.i;n.pause=n.behavior==='shopper'?2.1:.37;continue;}
  const step=Math.min(d,n.speed*dt),X=n.x+dx/d*step,Z=n.z+dz/d*step;
  if(Math.hypot(x-X,z-Z)<.61||blocked(X,Z,.22)||
   streetNPCs.some(o=>!o.dead&&o!==n&&Math.abs(o.x-X)<.6&&Math.abs(o.z-Z)<.6&&Math.hypot(o.x-X,o.z-Z)<.59)){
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
 for(const a of Briar.east)rect(a,16,7.1,128,'#41555a');
 for(const b of Briar.south)rect(0,b,120,7.1,'#41555a');
 for(const p of Briar.parks)rect(p.x,p.z,p.w,p.d,'#386148');
 for(const p of Briar.sites){
  if(p.kind==='home'){
   rect(-8.5,-1.1,7,8.8,mapColor(p));rect(renovated('wing')?3:0,0,renovated('wing')?16:10,11,mapColor(p));
  }else rect(p.x,p.z,p.w,p.d,mapColor(p));
 }
}
let miniBase;
function districtMiniMap(){
 const keysMap=z>65||!!County.air||destination()?.z>80;
 const county=!!Crew.code||z<-47||destination()?.z<-48;
 const chase=Patrol.wanted&&!County.air;
 const span=keysMap?150:chase?(driving?92:64):county?174:136;
 const cx=chase?x:keysMap?Math.min(0,x+12):0,cz=keysMap?clamp(z,-245,260):chase?z:county?clamp(z,-240,0):16;
 const c=$('districtMini'),ctx=c.getContext('2d'),S=c.width/span;
 const X=v=>c.width/2+(v-cx)*S,Z=v=>c.height/2+(v-cz)*S;
 const title=z>80?'CORAL KEYS':z< -224?'IRONWOOD':z>43?'SOUTHBANK':z<-48?'NORTH COUNTY':'BRIAR DISTRICT';
 if(c.previousElementSibling.textContent!==title)c.previousElementSibling.textContent=title;
 // The district backdrop is fixed. Keep route, police and traffic live.
 const key=keysMap||county||chase?null:c.width+'|'+Number(renovated('wing'))+'|'+Object.keys(cityState().lots).filter(id=>cityState().lots[id]).join(',');
 if(key&&miniBase?.key===key)ctx.drawImage(miniBase.canvas,0,0);
 else{
  const canvas=!key?c:miniBase?.canvas||document.createElement('canvas');
  if(key){canvas.width=c.width;canvas.height=c.height;miniBase={key,canvas};}
  const base=canvas.getContext('2d');
  base.fillStyle='#0c2025';base.fillRect(0,0,c.width,c.height);
  const draw=(a,b,w,h,fill)=>{base.fillStyle=fill;base.fillRect(X(a-w/2),Z(b-h/2),w*S,h*S);};
  if(keysMap)CoralKeys.chart(draw);
  if(county||chase&&cz-span/2<-48)countyRects(draw);
  mapRects(draw);
  for(const p of [...Briar.sites,SkyPark.site,...Object.values(CoralKeys.sites),...Object.values(County.sites)])if(!chase||Math.abs(p.x-cx)<span*.55&&Math.abs(p.z-cz)<span*.55)MapMarks.draw(base,p.id,X(p.x),Z(p.z),county?7:8);
  if(key)ctx.drawImage(canvas,0,0);
 }
 for(const p of Rides.parked)MapMarks.draw(ctx,'car',X(p.x),Z(p.z),p.crew?12:8,p.crew?'#ffda7d':'#87baff');
 StreetJobs.zone(ctx,X,Z);Patrol.map(ctx,X,Z);gadgetMap(ctx,X,Z);Crew.map(ctx,X,Z);
 if(County.air){
  const q=County.air,goal=County.goal();
  ctx.beginPath();ctx.arc(X(goal[0]),Z(goal[1]),9,0,Math.PI*2);
  ctx.strokeStyle='#ffdc8c';ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(X(x),Z(z));ctx.lineTo(X(goal[0]),Z(goal[1]));ctx.stroke();
  $('routeCue').removeAttribute('style');$('routeCue').textContent=County.cue();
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
 let svg='<svg class="city-map" viewBox="-62 -50 124 132" role="group" aria-label="Briar District map"><rect x="-62" y="-50" width="124" height="132" fill="#12282d"/>';
 mapRects((a,b,w,h,fill)=>{svg+='<rect x="'+(a-w/2)+'" y="'+(b-h/2)+'" width="'+w+'" height="'+h+'" rx=".34" fill="'+fill+'"/>';});
 function label(a,b,name,size=1.85){svg+='<text x="'+a+'" y="'+(b+.65)+'" text-anchor="middle" fill="#fff5da" font-size="'+size+'" font-weight="700">'+name+'</text>';}
 const names={skypark:'SKYPARK',exchange:'EXCHANGE',radio:'RADIO',cinema:'CINEMA',bank:'TRUST',customs:'CUSTOMS',terminal:'FERRY',rowwest:'HOUSE',hotel:'MERCER',arcade:'ARCADE',foundry:'DOCKS',lofts:'LOFTS',florist:'FLORA',quay:'QUAY',home:'HQ',motors:'MOTORS',mart:'MARKET',nightowl:'OWL',clothes:'WEAR',hardware:'TOOLS',books:'BOOKS',pharmacy:'PHARMACY',barber:'BARBER',gallery:'GALLERY',print:'GEMS',studio:'RX',tower:'CLUB',cafe:'CAFÉ',laundry:'WASH'};
 for(const p of [...Briar.sites,SkyPark.site])if(names[p.id]){
  svg+=MapMarks.svg(p,p.x,p.z-1,Math.min(3.4,p.d*.42));
  label(p.x,p.z+1.45,names[p.id],Math.min(1.96,(p.w-.6)/(names[p.id].length*.74)));
 }
 if(target){
  const path=districtTrail(target);
  if(driving&&!target.vanStop&&!target.buyer&&path.length){
   const [u,v]=path.at(-1);
   svg+='<path d="M'+u+' '+v+' L'+target.x+' '+target.z+'" stroke="#fff" stroke-dasharray=".7 .7" stroke-width=".4"/><circle cx="'+u+'" cy="'+v+'" r="1.2" fill="#fff"/>';
  }
  svg+='<polyline points="'+path.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#7afde9" stroke-width=".62"/><circle cx="'+target.x+'" cy="'+target.z+'" r="1.55" fill="#7afde9"/>';
 }
 if(!target?.buyer&&!biz().businessMissions?.active?.crew&&!biz().businessMissions?.active?.vanRoute&&!leadFor(biz().businessMissions?.active)){
  for(const p of [...Briar.sites,SkyPark.site])if(names[p.id]){
   const name=p.name.replaceAll('&','&amp;');
   svg+='<rect data-site="'+p.id+'" aria-label="Route to '+name+'" x="'+(p.x-p.w/2)+'" y="'+(p.z-p.d/2)+'" width="'+p.w+'" height="'+p.d+'" rx=".7"><title>'+name+'</title></rect>';
  }
 }
 label(-45,78,'GOLD / YOU');label(0,78,'SOUTHBANK');label(44,78,'NORTH ↑');
 return svg+'<circle pointer-events="none" cx="'+x+'" cy="'+z+'" r="1.36" fill="#ffca6b" stroke="#102124" stroke-width=".32"/></svg>';
}

// Paths share a 16-unit coordinate system between the full map and the HUD.
// Intersect the bearing from the player with the inset map bounds.
function mapAnchor(size,u,v,a,b,pad){
 const edge=size-pad,dx=a-u,dy=b-v;
 const k=Math.min(1,dx>0?(edge-u)/dx:dx<0?(pad-u)/dx:1,dy>0?(edge-v)/dy:dy<0?(pad-v)/dy:1);
 if(k>=1)return [a,b,false];
 return [clamp(u+dx*k,pad,edge),clamp(v+dy*k,pad,edge),true];
}
const MapMarks=(()=>{
 const paths={forge:'M2 8L8 3L14 8M2 13L8 8L14 13',
  rowwest:'M1 8L8 2L15 8M3 7V14H13V7M7 14V10H9V14M11 4V2',
  hotel:'M1 13V3M1 10H15V13M3 7H5M8 10V6H12Q15 6 15 10',
  arcade:'M2 10H14L15 14H1ZM6 10V6M4 4A2 2 0 1 0 8 4A2 2 0 1 0 4 4M11 7H13',
  foundry:'M1 14V6L8 2L15 6V14ZM5 14V8H11V14M5 11H11',
  lofts:'M2 14H14M4 14V2H12V14M6 5H7M9 5H10M6 8H7M9 8H10M8 14V11',
  florist:'M8 9C-2 9 2 2 6 4C6 0 10 0 10 4C14 2 18 9 8 9ZM8 9V15M8 14L4 11M8 14L12 11',
  quay:'M6 3A2 2 0 1 0 10 3A2 2 0 1 0 6 3M8 5V14M5 7H11M2 10Q3 14 8 14Q13 14 14 10',
  exchange:'M1 5H14L11 2M15 11H2L5 14',
  radio:'M5 14L8 6L11 14M6 11H10M5 3Q2 6 5 9M11 3Q14 6 11 9M8 5V6',
  cinema:'M2 6H14V14H2ZM2 6L1 3L13 1L14 4ZM5 3L7 5M10 2L12 4',
  bank:'M1 6L8 2L15 6ZM4 8V12M8 8V12M12 8V12M1 14H15',
  customs:'M3 2H10L13 5V14H3ZM9 2V6H13M5 9L7 11L11 8',
  terminal:'M2 9L8 7L14 9L12 12M4 12L2 9M4 8V4H12V8M8 4V1M2 14Q5 12 8 14Q11 12 14 14',
  skypark:'M1 14V10H6V6H10V2H15V14Z',
  perk:'M4 3H12L11 14H5ZM4 6H12M8 7V11M6 9H10',
  boost:'M9 1L3 9H7L6 15L13 6H9Z',
  supply:'M8 1L14 4V9L8 15L2 9V4ZM5 7H11M8 4V10',
  home:'M1 8L8 2L15 8M3 6V14H6V10H10V14H13V6',
  motors:'M2 12V8L4 4H12L14 8V12H2M3 8H13M4 12V14M12 12V14',
  mart:'M1 2H3L5 10H13L15 5H4M6 13H7M12 13H13',
  cafe:'M2 5H11V9Q11 13 7 13H6Q2 13 2 9ZM11 6Q17 6 11 10M5 2V3M8 2V3',
  print:'M1 6L5 2H11L15 6L8 14ZM1 6H15M5 6L8 14L11 6',
  books:'M8 4Q5 2 1 3V13Q5 12 8 14Q11 12 15 13V3Q11 2 8 4V14',
  gallery:'M2 2H14V14H2ZM2 11L6 7L10 11L12 9L14 11M10 5H11',
  pharmacy:'M6 2H10V6H14V10H10V14H6V10H2V6H6Z',
  studio:'M8 14V7M8 11Q1 11 2 4Q8 4 8 11M8 8Q8 2 14 2Q14 8 8 8',
  barber:'M4 11L14 2M12 11L2 2M6 12A2 2 0 1 1 2 12A2 2 0 1 1 6 12M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
  clothes:'M1 5L5 2Q8 6 11 2L15 5L13 8L11 7V14H5V7L3 8Z',
  hardware:'M2 13L10 5M6 3L9 1L15 7L12 10Z',
  laundry:'M2 1H14V15H2ZM2 5H14M11 10A3 3 0 1 1 5 10A3 3 0 1 1 11 10',
  tower:'M6 11V4L14 2V10M6 11Q1 10 2 14Q6 15 6 11M14 10Q9 9 10 13Q14 14 14 10',
  mill:'M2 14V6L7 3V7L12 3V7H14V14ZM5 10H6M9 10H10',
  depot:'M2 14V5L8 2L14 5V14M4 14V7H12V14M4 10H12',
  farm:'M1 7L4 3L8 1L12 3L15 7M3 6V14H13V6M6 14V9H10V14M8 2V5',
  field:'M8 1V14M1 9L8 5L15 9M5 15L8 13L11 15',
  car:'M2 12V8L4 4H12L14 8V12H2M3 8H13M4 12V14M12 12V14',
  build:'M8 2V14M2 8H14',drop:'M8 1V11M3 6L8 11L13 6M2 14H14',
  wall:'M2 3L5 13L8 6L11 13L14 3',crate:'M4 5Q4 2 8 2Q12 2 12 5Q12 7 8 9V10M8 13V14'
 };
 paths.nightowl='M11 2A6 6 0 1 0 14 11Q6 12 11 2';
 for(const id of Object.keys(CoralKeys.sites))paths[id]=CoralKeys.sites[id].food?'M2 4H12V10L10 13H4L2 10ZM12 5H15V9H12M1 15H14':id==='wrecker'?'M1 7L8 1L15 7V15H1ZM5 15V9H11V15':id==='strip'?'M8 1V14M1 9L8 5L15 9M5 15L8 13L11 15':'M1 8L8 6L15 8L12 13H4ZM5 7V3H11V7M2 15H14';
 for(const p of Briar.sites)if(p.kind==='row')paths[p.id]??='M2 14H14M4 13V2H12V13M6 4V12L11 14V2ZM8 8H9';
 const cache={};
 function draw(g,id,a,b,size,col='#c1f4e1'){
  if(!paths[id])return;
  g.save();g.translate(a,b);g.scale(size/16,size/16);
  g.fillStyle='#091921';g.beginPath();g.arc(0,0,10,0,7);g.fill();
  g.translate(-8,-8);g.lineCap=g.lineJoin='round';g.lineWidth=2.1;g.strokeStyle=col;
  g.stroke(cache[id]??=new Path2D(paths[id]));g.restore();
 }
 function svg(p,a,b,size){
  return '<g data-mark="'+p.id+'" pointer-events="none" transform="translate('+a+' '+b+') scale('+size/16+')"><circle r="10" fill="#091921"/><path transform="translate(-8 -8)" d="'+paths[p.id]+'" fill="none" stroke="#bef7dc" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"/></g>';
 }
 return {draw,svg};
})();
