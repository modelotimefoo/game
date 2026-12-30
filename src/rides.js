'use strict';
const Rides=(()=>{
 let active=null,parked=[];
 const current=()=>Crew.passenger||active?.id||vehicleState().active;
 function reset(){
  wreck=beach=null;pending=release=null;
  Crashes.reset();Handling.reset();active=null;parked=[];
  for(const q of districtCars){q.taken=false;delete q.returnAt;}
 }
 // Park on the shoulder nearest the counter and leave the centre lane clear.
 function stage(site){
  if(!site||survival||active||parked.some(p=>Math.hypot(p.x-site.x,p.z-site.road)<12))return;
  const id='compact',angle=site.x<0?Math.PI/2:-Math.PI/2;
  for(const shift of [5,-5,9,-9,0]){
   const a=site.x+shift,b=site.road+(site.id==='mill'?1.98:-1.98);
   if(!vehicleClear(a,b,angle,vehicles[id])||trafficAt(a,b,2.2)||Math.hypot(x-a,z-b)<3)continue;
   parked.push({x:a,z:b,yaw:angle,id,crew:true});
   return;
  }
 }
 function scatter(){
  let seed=parseInt(Crew.code,16);
  const random=Crew.code?()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296):Math.random;
  const pool=['compact','coupe','sedan','luxury','pickup','icecream'];
  for(const Z of [-292,-244,-170,-100,-40,-12,12,40,72,124,192,279]){
   for(const lane of [-35,0,35]){
    const X=lane+random()*12-6,id=pool[Math.floor(random()*pool.length)];
    const p={x:X,z:Z+(random()<.5?1.67:-1.67),yaw:Math.PI/2,id};
    if(vehicleClear(X,p.z,p.yaw,vehicles[id])&&Math.hypot(X-x,p.z-z)>4)parked.push(p);
   }
  }
 }
 function near(){
  if(!hub||ofloor||raid||districtInterior||driving||survival&&!survival.city)return;
  const list=parked.slice();
  if(!survival)for(const car of districtCars)if(!car.taken)list.push({...trafficPoint(car),id:car.id,car});
  const dist=q=>Math.hypot(q.x-x,q.z-z);
  return list.filter(q=>dist(q)<3.7&&walkLine(x,z,q.x,q.z)).sort((a,b)=>dist(a)-dist(b))[0];
 }
 function hit(X,Z,r){return parked.some(q=>Math.abs(q.x-X)<3+r&&Math.abs(q.z-Z)<3+r&&carBody(q.x,q.z,q.yaw,vehicles[q.id])(X,Z,r,r));}
 function driver(q){
  // Connect the departing driver to the nearest clear pedestrian route.
  // Retire former drivers off camera so repeat sales don't grow the crowd forever.
  streetNPCs=streetNPCs.filter(n=>!n.formerDriver||n.mood||Math.hypot(n.x-x,n.z-z)<42);
  const routes=streetNPCs.map(n=>n.route).filter(Boolean);
  for(const side of [1,-1]){
   const a=q.x+side*1.65*Math.cos(q.yaw),b=q.z+side*1.65*Math.sin(q.yaw);
   if(blocked(a,b,.27)||trafficAt(a,b,.29)||streetNPCs.some(n=>!n.dead&&Math.hypot(n.x-a,n.z-b)<.64))continue;
   const distance=p=>Math.hypot(p[0]-a,p[1]-b);
   const best=routes.flat().sort((u,v)=>distance(u)-distance(v)).find(p=>walkLine(a,b,...p));
   if(!best)return;
   const route=routes.find(r=>r.includes(best));
   streetNPCs.push({x:a,z:b,route,i:1-route.indexOf(best),home:best,fx:1,fz:0,phase:t,speed:1.32,pause:0,person:['Driver'],formerDriver:true});
   break;
  }
 }
 // Room traffic is indexed by lane slot. Revisions distinguish parking,
 // transfers and replacement vehicles from earlier occupants of that slot.
 let ticket=0,pending=null,release=null,lastSync=0;
 function network(data){
  if(pending)data.claim=[pending.ticket,pending.slot,pending.rev];
  if(release)data.release=release;
 }
 function sync(rows){
  lastSync=performance.now();
  for(const [i,[at,rev,speed,z,angle]] of rows.entries()){
   const c=districtCars[i],changed=c.rev!==rev;
   if(release?.[0]===i&&rev<=release[1])continue;
   c.rev=rev;c.taken=at<0;c.speed=c.taken?0:speed/100;
   const old=parked.find(q=>q.slot===i);
   if(old&&(at!==-2||old.rev!==rev))parked.splice(parked.indexOf(old),1);
   if(at===-2&&(!old||old.rev!==rev)){
    parked.push({id:c.id,x:speed,z,yaw:angle,slot:i,rev,theft:{source:c,clean:false}});
   }
   if(release?.[0]===i&&release[1]!==rev)release=null;
   if(c.taken)continue;
   const length=c.length;
   c.delta=(at/100-c.at+length*1.5)%length-length/2;
   if(changed||Math.abs(c.delta)>1.8){c.at=at/100;c.delta=0;}
  }
 }
 function moveTraffic(dt){
  if(performance.now()-lastSync>360)return;
  for(const c of districtCars)if(!c.taken&&c.rev!==undefined){
   const correction=c.delta*Math.min(1,dt*9);
   c.delta-=correction;
   const length=c.length;
   c.at=(c.at+c.speed*dt+correction+length)%length;
  }
 }
 function granted(msg){
  if(msg.claim!==pending?.ticket)return;
  const {q,slot}=pending;pending=null;
  if(!msg.pose)return notice('Car unavailable · Try another');
  const [a,b,angle]=msg.pose;
  if(mode!=='play'||!hub||raid||ofloor||districtInterior||driving||Math.hypot(x-a,z-b)>5){
   release=[slot,msg.rev,a,b,angle];return;
  }
  Object.assign(q,{slot,rev:msg.rev,x:a,z:b,yaw:angle});
  enter(q);
 }
 function offline(){
  release=pending=null;
  for(const c of districtCars){
   delete c.rev;
   if(c.taken&&active?.theft?.source!==c&&!parked.some(q=>q.theft?.source===c))c.returnAt=t+12;
  }
 }
 function leaveVehicle(selling=false){
   const [w,,l]=fleetSize[active.id];
   const exit=[[w/2+.62,0],[-w/2-.62,0],[0,l/2+.6],[0,-l/2-.6]].map(([a,b])=>[x+a*Math.cos(yaw)-b*Math.sin(yaw),z+a*Math.sin(yaw)+b*Math.cos(yaw)])
    .find(([a,b])=>playerClear(a,b)&&(!survival||Blackout.inside(a,b)));
   if(!exit){notice('Move to a clear exit');return false;}
   if(Crew.city&&active.slot!==undefined){
    release=[active.slot,active.rev];
    if(!selling)release.push(x,z,yaw);
   }
   if(!selling){
    const q={id:active.id,x,z,yaw,wear:Crashes.damage(),crew:active.crew,theft:active.theft};
    if(release){q.slot=active.slot;q.rev=active.rev+1;}
    parked.push(q);
   }
   active=null;driving=false;driveSpeed=driveWheel=0;[x,z]=exit;land();height=STAND_EYE;
   if(survival?.city)Blackout.refreshCars();
   if(!selling)notice('Parked · G to get back in');
   return true;
 }
 function toggle(){
  if(pending)return true;
  if(driving&&active){leaveVehicle();return true;}
  const q=near();
  if(!q){if(survival)notice('Find a car marked in blue');return !!survival;}
  if(Crew.city&&(q.car||q.slot!==undefined)){
   const slot=q.slot??districtCars.indexOf(q.car),rev=districtCars[slot].rev;
   if(rev===undefined||release)return true;
   pending={ticket:++ticket,slot,rev,q};return true;
  }
  return enter(q);
 }
 function enter(q){
  if(q.car){
   q.car.taken=true;q.theft={source:q.car,clean:true};driver(q);Patrol.report(2);StreetLife.scatter(q.x,q.z);heat(9);
  }else if(parked.includes(q))parked.splice(parked.indexOf(q),1);
  active=q;x=q.x;z=q.z;yaw=q.yaw;pitch=0;driving=true;driveSpeed=driveWheel=0;
  scoped=trigger=false;land();if(survival?.city)Blackout.refreshCars();tactile('engine');
  notice(vehicles[q.id].name+(TouchPad.enabled?'':eligible()&&!buyer()?' · E Local'+(runAvailable()?' · R County run':''):' · G to park'));return true;
 }
 // A deal belongs to the stolen vehicle, never to the garage or the model ID.
 const rates={pickup:240,coupe:310,luxury:380};
 function cooldown(){
  const seconds=Math.ceil(((biz().nextSaleAt||0)-now())/1000);
  return seconds>0?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'';
 }
 function restriction(id){
  if(!Object.hasOwn(rates,id))return 'Buyers want coupes, luxury cars or pickups';
  const wait=cooldown();
  return wait?'Buyer available in '+wait:'';
 }
 function stolen(){return !!(active?.theft&&driving&&!survival);}
 const buyers=[
  ['Dockside Salvage',-36,40],['Northline Parts',35,-40],
  ['Quay Auto',0,40],['Foundry Exchange',0,-40]
 ].map(([name,x,z],i)=>({id:'buyer-'+i,buyer:true,name,x,z,road:z}));
 function eligible(){
  return !!(stolen()&&!restriction(active.id)&&hub&&!County.air&&!raid&&!survival&&!biz().getaway&&!biz().businessMissions?.active);
 }
 function buyer(){return eligible()?active.theft.drop:null;}
 function loseBonus(){
  if(!active?.theft?.clean)return;
  active.theft.clean=false;
  if(buyer())notice('Clean delivery bonus lost · Base offer stands');
 }
 // One clock per stolen car, even after cancelling or parking.
 function canRun(deal){return deal.source.mill?z<=-224:z>=-48;}
 function runAvailable(){return eligible()&&!active.theft.drop&&canRun(active.theft);}
 function countyRun(){
  if(!eligible()||buyer())return;
  const deal=active.theft,south=deal.source.mill,side=x<0?-1:1;
  if(!canRun(deal))return notice('Start in '+(south?'Ironwood':'Briar'));
  const road=south?40:-292;
  const name=south?(side<0?'Dockside Salvage':'Quay East'):(side<0?'Timber Yard':'Freight Depot');
  const stops=(south?[-170,-100]:[-100,-170]).map((b,i)=>({
   id:'gate-'+side+'-'+b,buyer:true,gate:true,name:'Gate '+(i+1)+'/2',x:side*18,z:b,road:b
  }));
  stops.push({id:'run-'+side+'-'+road,buyer:true,name,x:side*(south?36:33),z:road,road});
  deal.deadline??=t+90;
  deal.run=stops;deal.drop=stops[0];
  Patrol.report(3);tactile('gear');
  notice(name+' · Drive through both gates · '+clock(deal));
 }
 function tick(){
  if(!active?.theft?.drop?.gate||!eligible())return;
  const deal=active.theft,d=deal.drop;
  if(Math.hypot(x-d.x,z-d.z)>3.9)return;
  deal.run.shift();deal.drop=deal.run[0];tactile('gear');
  notice(d.name+' clear · '+(deal.drop.gate?'Keep moving':'Deliver to '+deal.drop.name));
 }
 function clock(deal){return t<deal.deadline?'$180 bonus · '+Math.ceil(deal.deadline-t)+'s':'Time bonus expired';}
 function breakdown(run=active.theft.run){
  const deal=active.theft;
  const parts=[['Base',rates[active.id]]];
  if(run)parts.push(['County',320]);
  if(deal.clean)parts.push(['Clean',90]);
  if(run&&t<(deal.deadline??Infinity))parts.push(['On time',180]);
  return parts;
 }
 function quote(run=active.theft.run){
  return breakdown(run).reduce((total,[,amount])=>total+amount,0);
 }
 function actionLabel(){
  if(!driving||County.air||survival||Crew.passenger)return 'Use';
  if(!stolen())return biz().businessMissions?.active?.vanRoute?'Trade':'Use';
  if(!eligible())return 'Use';
  const d=buyer();
  if(!d)return 'Local';
  return !d.gate&&!Patrol.wanted&&Math.hypot(x-d.x,z-d.z)<=3&&Math.abs(driveSpeed)<=.45?'Sell':'Use';
 }
 function saleCue(){
  if(Crew.passenger)return Crew.rideHint();
  if(stolen()&&restriction(active.id))return restriction(active.id);
  if(!eligible())return '';
  const deal=active.theft,d=buyer();
  if(!d)return '[E] Local · '+dollars(quote())+(canRun(deal)?'   [R] County run · up to '+dollars(quote(true)):'');
  if(d.gate)return 'Drive through · '+clock(deal);
  if(deal.run&&Math.hypot(x-d.x,z-d.z)>3)return clock(deal);
  if(Math.hypot(x-d.x,z-d.z)>3)return '';
  if(Patrol.wanted)return 'Lose the police before selling';
  return Math.abs(driveSpeed)>.45?'Space · Brake inside the ring':'[E] Sell for '+dollars(quote());
 }
 function offer(){
  if(!eligible())return notice(stolen()&&restriction(active.id)||'Finish your current job first');
  const deal=active.theft,d=buyer();
  if(!d){
   const far=buyers.filter(p=>Math.hypot(p.x-x,p.z-z)>44);
   deal.drop=far[(biz().carsSold||0)%far.length]||buyers.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)>Math.hypot(b.x-x,b.z-z)?a:b);
   notice(deal.drop.name+' · '+dollars(quote())+(deal.clean?' including $90 clean bonus':''));
   tactile('gear');return;
  }
  if(d.gate)return notice('Drive through the gold gate');
  if(Math.hypot(x-d.x,z-d.z)>3)return notice('Follow the mint route to '+d.name);
  if(Patrol.wanted||Math.abs(driveSpeed)>.45)return;
  const total=quote(),name=vehicles[active.id].name;
  const receipt=breakdown().map(([label,amount])=>label+' '+dollars(amount)).join(' + ');
  // The buyer takes the car. Use the same safe exit check as normal parking.
  if(!leaveVehicle(true))return;
  deal.source.returnAt=t+12;
  biz().nextSaleAt=now()+120000;
  Handling.park();biz().carsSold=(biz().carsSold||0)+1;
  cash(total,'Stolen vehicle · '+name+' · '+receipt);Dispatch.say('sale');
  notice('Sold · +'+dollars(total)+(deal.run&&t<deal.deadline?' · On time':'')+(deal.clean?' · Clean delivery':''));
  animateAction('pickup',.52,'cash');
 }
 function directions(d){
  const distance=Math.ceil(trailLength(districtTrail(d))||Math.hypot(x-d.x,z-d.z));
  return d.name+' · '+distance+' m · '+dollars(quote())+(d.gate?'':Patrol.wanted?' · Lose police':active.theft.clean?' · Clean':'');
 }
 function saleMap(d){
  const reward=breakdown().map(([label,amount])=>label+' '+dollars(amount)).join(' + ');
  const deal=active.theft;
  const detail=deal.run?'<p>County run to '+deal.run.at(-1).name+' · $320 extra. '+(d.gate?'Drive through the gold gates. ':'')+(t<deal.deadline?'Offer includes $180 for delivery within '+Math.ceil(deal.deadline-t)+'s.':'Time bonus expired.')+'</p>':'';
  let map=deal.run||z< -48?countyMap():cityMap();
  if(deal.run){
   const marks=deal.run.map(stop=>'<circle cx="'+stop.x+'" cy="'+stop.z+'" r="5" stroke="'+(stop.gate?'#ffcf58':'#7afde9')+'" stroke-width="1.6" fill="none"/>').join('');
   map=map.replace('</svg>',marks+'</svg>');
  }
  panel(deal.run?'COUNTY RUN':'STOLEN VEHICLE',d.name,
   '<div class="district-guide">'+map+'<div><section class="route-card"><small>'+vehicles[active.id].name+'</small><h3>'+dollars(quote())+' offer</h3><p>'+reward+'</p>'+detail+'</section><p>Lose the police. Stop in the mint ring and '+(TouchPad.enabled?'tap Sell':'press E to sell')+'.</p><p>'+(TouchPad.enabled?'Tap Exit':'Park with G')+' to keep the deal on this car during your session.</p></div></div>',
   [['Keep driving',()=>play()],['Cancel route',()=>{if(buyer()===d){delete deal.drop;delete deal.run;}play();}]]);
  $('modal').dataset.screen='directory';
 }
 function buyerMarker(d){
  if(d.gate){
   const gold='#ffcf58';
   for(const side of [-1,1]){
    for(let j=0;j<8;j++)box(d.x+side*3.48,.23+j*.44,d.z,.19,.4,.19,j%2?gold:'#302e26',6);
    for(let j=0;j<6;j++)box(d.x+side*j*.21,3.6+j*.13+.12*Math.sin(4*t),d.z,.26,.16,.16,gold,6);
   }
   for(let i=-8;i<=8;i++)box(d.x+i*.4,.09,d.z,.32,.05,.24,gold,6);
   return;
  }
  const col=Patrol.wanted?'#ff976e':'#77f6e7';
  for(let i=0;i<36;i++){
   const a=i*Math.PI/18;
   box(d.x+3*Math.sin(a),.09,d.z+3*Math.cos(a),.31,.06,.31,col,6);
  }
  const h=3.4+.14*Math.sin(3*t);
  for(const side of [-1,1])for(let j=0;j<5;j++){
   const a=side*j*.16;
   box(d.x+a,h+Math.abs(a),d.z,.18,.18,.18,col,6);
   box(d.x,h+Math.abs(a),d.z+a,.18,.18,.18,col,6);
  }
 }
 let wreck=null,beach=null;
 function surf(){
  if(z<94||survival||County.air){beach=null;return false;}
  const d=CoralKeys.depth(x,z);
  if(!d){beach??=[x,z];beach[0]=x;beach[1]=z;return false;}
  if(d<3)return false;
  const id=current(),loan=!!active;
  wreck={id,x,z,yaw,at:t};
  if(active?.slot!==undefined&&Crew.city)release=[active.slot,active.rev];
  if(active?.theft?.source)active.theft.source.returnAt=t+12;
  if(!loan){
   const v=vehicleState();
   (v.flooded??={})[id]=true;
  }
  active=null;driving=false;driveSpeed=driveWheel=walking=0;
  Handling.park();Crashes.dry();land();height=STAND_EYE;
  // Find a clear patch on the same beach, even after reversing off the edge.
  let safe;
  for(let r=5;r<=18&&!safe;r+=.5)for(let j=0;j<32;j++){
   const angle=j*Math.PI/16,a=x+r*Math.cos(angle),b=z+r*Math.sin(angle);
   if(!CoralKeys.depth(a,b)&&playerClear(a,b)&&!blocked(a,b,1.2)){safe=[a,b];break;}
  }
  [x,z]=safe||beach||[18,124];beach=null;
  grit(.68,.24,570);tactile('hit');save();
  notice(loan?'Vehicle lost at sea · Back on shore':TouchPad.enabled?'Totaled · Tap Ride for repairs':'Totaled · Press G for repairs');
  return true;
 }
 function splash(){
  if(!wreck||t-wreck.at>4||Math.hypot(x-wreck.x,z-wreck.z)>50)return;
  const q=wreck,age=t-q.at;
  if(age<3){
   const start=V.length;
   if(fleetData[q.id])streetCar(q.id,q.x,q.z,q.yaw,false);
   else movingVehicle(q.id,q.x,q.z,q.yaw,false,true);
   for(let i=start;i<V.length;i+=10)V[i+1]-=.34+age*.81;
  }
  for(let j=0;j<26;j++){
   const r=.7+age*(1.4+j%3*.26),h=Math.max(0,(1.7+j%6*.54)*age-4.8*age*age);
   box(q.x+r*Math.cos(j*2.4),h-.24,q.z+r*Math.sin(j*2.4),.28,.12,.32,'#dafffc',40);
  }
 }
 function recovery(id){
  const v=vehicleState();
  if(!v.flooded?.[id])return false;
  const back=()=>{if(v.flooded?.[id])recovery(id);else{play();notice('Vehicle repaired');}};
  localPanel('Water damage',vehicles[id].name+' is totaled. Recover it with a replacement engine or find another ride.',[
   ['Recover and repair · $200',()=>fitConfirm('Engine replacement',200,back,()=>{
    if(!v.flooded?.[id]||profile.bank<200)return false;
    Crashes.repair();cash(-200,'Flood recovery');return true;
   },'Return the repaired vehicle to your garage.')],
   ['Mark Wrecker Cay',()=>{districtPin='wrecker';play();}],leaveLocal
  ],'Roadside assistance');
  return true;
 }
 function draw(){splash();Handling.draw();for(const q of parked)if(Math.hypot(x-q.x,z-q.z)<58)movingVehicle(q.id,q.x,q.z,q.yaw,false);}
 function hint(){
  const ride=Crew.rideHint();if(ride)return ride;
  const q=near();
  if(!q)return '';
  const tag=q.car||q.theft?(!Object.hasOwn(rates,q.id)?' · No buyer':cooldown()?' · Buyer in '+cooldown():' · Sellable'):'';
  return '[G] '+(q.car?'Carjack ':q.theft?.drop?'Resume delivery · ':q.crew?'Getaway car · ':'Drive ')+vehicles[q.id].name+tag;
 }
 return {recovery,surf,actionLabel,runAvailable,stolen,cooldown,sync,network,granted,offline,moveTraffic,buyer,eligible,countyRun,tick,offer,loseBonus,saleCue,directions,saleMap,buyerMarker,stage,reset,scatter,hit,draw,hint,toggle,current,body:()=>active?.car||active?.theft?.source||active,get parked(){return parked;},get borrowed(){return !!active||!!Crew.passenger;}};
})();

// Road handling uses metres and seconds. Steering turns the chassis before
// grip brings the direction of travel back in line with the wheels.
const Handling=(()=>{
 // Acceleration, service brake, steering response, yaw limit, grip.
 const tune={
  bike:[5.8,8,10,2.48,19],compact:[5.1,9,8.6,2.07,14],
  sedan:[4.8,9.6,7.4,1.94,13],pickup:[4.3,8.4,6.3,1.78,11],
  coupe:[6.3,11.4,9.5,2.21,16],luxury:[5.4,10.2,7.5,1.99,14],
  icecream:[3.9,8,5.8,1.66,10]
 };
 let slip=0,sliding=false,lastHit=-10,lastSkid=-10,hornAt=-10;
 const tracks=[],impacts=[];
 let rumbleAt=0;
 function braking(){
  return keys.has('Space')||driveSpeed>0&&(keys.has('KeyS')||keys.has('ArrowDown'))||
   driveSpeed<0&&(keys.has('KeyW')||keys.has('ArrowUp'));
 }
 function horn(){
  if(t-hornAt<.54||!driving||County.air)return;
  hornAt=t;
  const id=Rides.current();
  if(id==='bike'){
   for(const delay of [0,.12])tone(1780,1750,.36,.055,'sine',delay);
   return;
  }
  const low=vehicles[id].kind==='car'?350:219;
  for(const n of [1,1.26,2.01])tone(low*n,low*n*.99,.42,.105/n,'triangle');
  grit(.08,.044,920);
 }
 function lamps(){
  const id=Rides.current();
  if(id==='bike'||driveSpeed>=-.08||braking())return;
  const [width,,length]=fleetSize[id],start=V.length;
  for(const side of [-1,1])box(side*width*.29,.56,length*.5,.17,.076,.04,'#effaff',6);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let i=start;i<V.length;i+=10)for(const off of [0,3]){
   const k=i+off,a=V[k],b=V[k+2];
   V[k]=a*c-b*s+(off?0:x);V[k+2]=b*c+a*s+(off?0:z);
  }
 }
 // Sample tire contact patches instead of switching surfaces at the cabin.
 function dirtShare(a,b,angle,width,length,bike){
  const c=Math.cos(angle),s=Math.sin(angle),axle=length*.31,track=bike?0:width*.37;
  let total=0;
  for(let end=-1;end<=1;end+=2){
   const u=a+end*s*axle,v=b-end*c*axle;
   if(roughGround(u+c*track,v+s*track))total++;
   if(roughGround(u-c*track,v-s*track))total++;
  }
  return total*.25;
 }
 // Predict a slow reversing arc under the current steering input. Test the
 // complete body, including the nose swinging out around a tight corner.
 let guide=null;
 function parking(){
  if(!driving||County.air||Crew.passenger||driveSpeed>.08||
     !(driveSpeed<-.08||keys.has('KeyS')||keys.has('ArrowDown')||keys.has('KeyB')))return null;
  const id=Rides.current();
  if(id==='bike'||!fleetSize[id])return null;
  if(guide&&guide.id===id&&guide.scene===sol&&t>=guide.at&&t-guide.at<.09&&
     Math.hypot(x-guide.x,z-guide.z)<.12&&Math.abs(yaw-guide.yaw)<.025&&Math.abs(driveWheel-guide.wheel)<.07)return guide;
  const [w,,length]=fleetSize[id],body=vehicles[id],edges=[];
  let a=x,b=z,angle=yaw,clearance=Infinity;
  for(let i=0;i<=18;i++){
   if(i){
    angle-=.2*driveWheel/(length*.67);
    a-=Math.sin(angle)*.2;b+=Math.cos(angle)*.2;
    if(!driveClear(a,b,angle,body)){
     clearance=(i-1)*.2;break;
    }
   }
   const c=Math.cos(angle),s=Math.sin(angle),u=a-s*length*.5,v=b+c*length*.5;
   edges.push([u,v,c,s]);
  }
  return guide={id,scene:sol,x,z,yaw,wheel:driveWheel,at:t,clearance,edges,w};
 }
 function drawGuide(){
  const path=parking();
  if(!path)return;
  const {edges,w,clearance}=path;
  const color=clearance<.6?'#ff5e4b':clearance<1.6?'#ffc15d':'#78f2d3';
  const point=([u,v,c,s],offset,back=0)=>[u+c*offset-s*back,.065,v+s*offset+c*back];
  for(let i=1;i<edges.length;i++){
   const prev=edges[i-1],now=edges[i];
   for(const side of [-1,1]){
    const k=side*w*.5;
    atlasQuad(point(prev,k-.035),point(now,k-.035),point(now,k+.035),point(prev,k+.035),color,6);
   }
   if(i%5===0||i===edges.length-1){
    const r=w*.5;
    atlasQuad(point(now,-r),point(now,-r,.048),point(now,r,.048),point(now,r),color,6);
   }
  }
 }
 function park(){guide=null;slip=driveWheel=0;sliding=false;}
 function reset(){rumbleAt=0;park();tracks.length=impacts.length=0;lastHit=lastSkid=hornAt=-10;}
 function impact(speed,dir,length,vehicle=false){
  if(speed<2.4||t-lastHit<.4)return;
  lastHit=t;if(!vehicle)Crashes.wall(speed);if(speed>=4.5)Rides.loseBonus();
  const gain=Math.min(1,speed/10);
  tone(134,40,.24,.16*gain,'triangle');
  grit(.25,.23*gain,1280);grit(.09,.15*gain,4600,.2,.034);
  const side=Math.sign(driveSpeed);
  impacts.push({x:x+side*Math.sin(dir)*length*.46,z:z-side*Math.cos(dir)*length*.46,start:t,gain});
 }
 // Use the contacted surface as a sliding axis. Parked and approaching
 // vehicles can meet at any angle, not just parallel to the street grid.
 function deflect(dx,dz,dir,h,q,length){
  const travel=Math.hypot(dx,dz),speed=travel/h;
  if(Crew.city&&Crew.vehicleBlocked(x+dx,z+dz,yaw,q)){
   // Leave damage and rebound to the room's paired collision result.
   driveSpeed=slip=0;return false;
  }
  const hit=Crashes.contact(x+dx,z+dz,dir);
  if(hit){impact(hit,dir,length,true);return false;}
  const axes=[0,Math.PI/2];
  const consider=o=>{
   if(Math.hypot(o.x-x,o.z-z)<6){axes.push(o.yaw,o.yaw+Math.PI/2);}
  };
  Rides.parked.forEach(consider);
  Patrol.cars.forEach(consider);
  if(!survival)for(const c of districtCars)if(!c.taken)consider(trafficPoint(c));
  if(Crew.city)for(const c of Crew.team())if(c.car>1)consider(c);
  let best=0,slide;
  for(const angle of axes){
   const u=Math.sin(angle),v=-Math.cos(angle),s=u*dx+v*dz;
   if(Math.abs(s)<=Math.max(best,travel*.65))continue;
   const a=x+s*u,b=z+s*v;
   if(driveClear(a,b,yaw,q)){best=Math.abs(s);slide=[a,b];}
  }
  if(slide){
   const normal=Math.sqrt(Math.max(0,travel*travel-best*best))/h;
   [x,z]=slide;
   impact(normal,dir,length);
   driveSpeed*=Math.exp(-h*(.38+normal*.47));
   return true;
  }
  // Locate the point of contact before stopping, including at low FPS.
  let lo=0,hi=1;
  for(let i=0;i<5;i++){
   const k=(lo+hi)/2;
   if(driveClear(x+dx*k,z+dz*k,yaw,q))lo=k;else hi=k;
  }
  x+=dx*lo;z+=dz*lo;
  impact(speed,dir,length);
  driveSpeed=slip=0;driveWheel*=.42;
  return false;
 }
 function step(dt,f,a,id){
  const q=vehicles[id],bike=id==='bike',brake=keys.has('Space');
  const max=(1-Crashes.damage()*.003)*(bike?7.2:q.kind==='van'?8.1:q.kind==='truck'?8.7:10.2)*q.speed/2.1;
  const [accel,decel,response,limit,grip]=tune[id];
  const [width,,length]=fleetSize[id];
  const count=Math.max(1,Math.ceil(dt*90)),h=dt/count;
  let skid=false;
  for(let i=0;i<count;i++){
   Crashes.shove(h,id);
   if(Rides.surf())return;
   const v=Math.abs(driveSpeed),sign=Math.sign(driveSpeed);
   const dirt=dirtShare(x,z,yaw,width,length,bike);
   const traction=1-dirt*(id==='pickup'?.12:bike?.26:.38);
   const drift=brake&&!bike&&v>3.6&&Math.abs(a)>.2;
   if(brake)driveSpeed=sign*Math.max(0,v-h*traction*(drift?6.6:15));
   else if(f&&sign&&f!==sign)driveSpeed=sign*Math.max(0,v-h*traction*decel);
   else if(f)driveSpeed=clamp(driveSpeed+f*traction*accel*h,-max*.34,max);
   else driveSpeed=sign*Math.max(0,v-h*(.72+.31*v));
   if(dirt){
    const cap=max*(1-dirt*(id==='pickup'?.08:bike?.21:.32))*(driveSpeed<0?.34:1);
    const resistance=Math.abs(driveSpeed)>cap?accel+2.6:.42*dirt;
    driveSpeed=Math.sign(driveSpeed)*Math.max(0,Math.abs(driveSpeed)-h*resistance);
   }
   const high=clamp((v-4)/7,0,1);
   const steering=a*(.73+.27*Math.abs(a))*(drift?1:1-high*.22);
   const snap=!a||a*driveWheel<0?1.45:1;
   driveWheel+=(steering-driveWheel)*(1-Math.exp(-h*response*snap));
   const speed=Math.abs(driveSpeed);
   const turn=driveWheel*Math.sign(driveSpeed)*Math.min(speed/(length*.67),limit)*(drift?1.48:1)*h;
   // A corner may touch during a stationary rotation but clear as the car
   // moves away. Test the combined pose and retain a safe partial turn.
   const decay=Math.exp(-h*(drift?2.8:grip*traction));
   if(speed<.05){slip=0;continue;}
   const ox=x,oz=z;
   let dir,dx,dz,advanced=false;
   for(let delta=turn;;delta=Math.abs(delta)>.001?delta*.5:0){
    const nextSlip=clamp(slip-delta,-.58,.58)*decay;
    dir=yaw+delta+nextSlip;dx=Math.sin(dir)*driveSpeed*h;dz=-Math.cos(dir)*driveSpeed*h;
    if(driveClear(x+dx,z+dz,yaw+delta,q)){
     x+=dx;z+=dz;yaw+=delta;slip=nextSlip;advanced=true;break;
    }
    if(!delta){slip=nextSlip;break;}
   }
   if(!advanced&&!deflect(dx,dz,dir,h,q,length))break;
   if(z>=94&&CoralKeys.depth(x,z)>0){
    driveSpeed*=Math.exp(-h*1.1);
    if(Rides.surf())return;
   }
   if(survival?.city&&speed>2)Blackout.bump(id,(x-ox)/h,(z-oz)/h);
   skid||=!bike&&speed>3&&(brake||Math.abs(slip)>.24);
  }
  sliding=skid&&Math.abs(slip)>.13&&Math.abs(driveSpeed)>2;
  const dirt=roughGround(x,z)&&Math.abs(driveSpeed)>1.6;
  if(dirt&&t>rumbleAt){grit(.15,Math.min(.09,Math.abs(driveSpeed)*.009),820);rumbleAt=t+.12;}
  if(skid||dirt){
   if(!dirt&&t-lastSkid>.48){grit(.33,.083,2100);tone(690,290,.29,.029,'triangle');lastSkid=t;}
   const last=tracks.at(-1);
   if(!last||t-last.time>.12||Math.hypot(x-last.x,z-last.z)>(dirt?.38:.16)){
    tracks.push({x,z,time:t,dirt,angle:yaw,w:width*.37,l:length*.31});
    if(tracks.length>85)tracks.shift();
   }
  }
 }
 function draw(){
  drawGuide();
  while(tracks.length&&t-tracks[0].time>5)tracks.shift();
  let prev;
  for(const m of tracks){
   const c=Math.cos(m.angle),s=Math.sin(m.angle);
   const connected=prev&&m.time-prev.time<=.12&&Math.hypot(m.x-prev.x,m.z-prev.z)<1.6;
   const edges=[];
   for(const side of [-1,1]){
    const point=(u,v=0)=>[m.x+c*(side*m.w+u)-s*(m.l+v),-.023,m.z+s*(side*m.w+u)+c*(m.l+v)];
    const [left,right]=connected?prev.edges[edges.length]:[point(-.077,.1),point(.077,.1)];
    const pair=[point(-.077),point(.077)];
    atlasQuad(pair[0],left,right,pair[1],m.dirt?'#695536':'#303438',40);
    const age=t-m.time;
    if(m.dirt&&age>=0&&age<.32){
     const size=.045+.11*Math.sin(age*9);
     // Emit dust from this wheel's track, in the car's local frame.
     const [px,,pz]=point(side*.8*age,Math.sin(m.time*19)*age);
     box(px,.08+age*.93,pz,size,size*.72,size,'#ad9268',40);
    }
    edges.push(pair);
   }
   prev={x:m.x,z:m.z,time:m.time,edges};
  }
  while(impacts.length&&t-impacts[0].start>.36)impacts.shift();
  for(const p of impacts){
   const u=t-p.start;
   for(let i=0;i<14;i++){
    const y=.48+u*(i%5)*.79-6*u*u;
    if(y>0)box(p.x+Math.cos(i*2.4)*u*4*p.gain,y,p.z+Math.sin(i*2.4)*u*4*p.gain,.024,.04,.024,i%2?'#ffbd62':'#ffebbe',80);
   }
  }
 }
 return {step,draw,reset,park,parking,lamps,braking,horn,get sliding(){return sliding;},get slip(){return slip;}};
})();
