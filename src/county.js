'use strict';

const County=(()=>{
 const sites={
  farm:{id:'farm',name:'Orchard Vale Farm',x:-35,z:-107,road:-100},
  field:{id:'field',name:'Northwind Airfield',x:32,z:-177,road:-170},
  mill:{id:'mill',name:'Ironwood Mill',x:-33,z:-250,road:-244},
  depot:{id:'depot',name:'Freight Depot',x:33,z:-298,road:-292}
 };
 const crops=[
  {name:'Emberbells',cost:30,seconds:60,value:95,color:'#ff4438'},
  {name:'Goldwhisper',cost:65,seconds:150,value:210,color:'#ffb531'},
  {name:'Void orchids',cost:110,seconds:300,value:385,color:'#6450af'}
 ];
 const fleet={heli:{name:'Kestrel helicopter',price:3600},plane:{name:'Skylark plane',price:5200}};
 let air=null;
 function state(){return profile.county??={beds:0,plants:[],produce:0,owned:{}};}
 const ready=p=>now()>=p.until;
 const sale=()=>Math.round(state().produce*1.4);
 function irrigate(){
  const b=state(),ts=now();
  for(const p of b.plants)if(p.until>ts&&!p.watered){
   p.watered=true;p.until=ts+Math.ceil((p.until-ts)*.75);
  }
  save();play();animateAction('wash',1);notice('Irrigation on · Remaining grow time reduced by 25%');
 }
 function harvest(){
  const b=state(),due=b.plants.filter(ready);
  if(!due.length)return farm();
  b.plants=b.plants.filter(p=>!due.includes(p));
  b.produce+=due.reduce((s,p)=>s+crops[p.type].value,0);
  save();play();animateAction('pickup',.95);notice('Harvest packed · E to sell or arrange a delivery');
 }
 function sell(delivered){
  const b=state(),value=delivered?sale():b.produce;
  if(!value)return;
  if(delivered&&districtPin==='mart')districtPin=null;
  b.produce=0;heat(delivered?8:4);cash(value,delivered?'Milepost · contraband sale':'Farm · contraband sale');
  play();animateAction('handoff',.85);notice('Contraband sold · +'+dollars(value));
 }
 function seed(){
  const b=state();
  localPanel('Plant a bed',dollars(profile.bank)+' available · Banned seeds · Milepost pays 40% extra',[
   ...crops.map((c,i)=>[c.name+' · '+dollars(c.cost)+' / '+c.seconds+'s / sells for '+dollars(c.value),()=>{
    if(b.plants.length>=b.beds)return farm();
    if(profile.bank<c.cost)return localPanel('Short on cash','You need '+dollars(c.cost-profile.bank)+' more for this crop.',[['Back',seed,'back']], 'Orchard Vale');
    purchasePrompt(c.name,c.cost,seed,'Harvest in '+c.seconds+' seconds · Base value '+dollars(c.value),()=>{
    if(b.plants.length>=b.beds)return farm();
    const bed=[0,1,2,3].find(n=>!b.plants.some(p=>p.bed===n));
    b.plants.push({type:i,bed,until:now()+c.seconds*1000});
    cash(-c.cost,'Seedlings · '+c.name);play();animateAction('pickup',.85);notice(c.name+' planted · Your crop grows while away');});
   }]),['Back',farm,'back']
  ],'Orchard Vale');
 }
 function buyBed(){
  const b=state(),n=b.beds,price=n?250*n:450;
  localPanel(n?'Add a growing bed?':'Buy Orchard Vale?',dollars(profile.bank)+' available · '+(n?'Run another batch at the same time. Water each new crop once to shorten the remaining time by 25%.':'Includes one bed. Keep $30 for seed. Deliver to Milepost for 40% more than the broker, with extra heat.'),[
   ['Back',farm,'back'],profile.bank>=price&&['Confirm · '+dollars(price),()=>{
    if(b.beds!==n||profile.bank<price)return;
    b.beds++;cash(-price,n?'Growing bed':'Orchard Vale Farm');farm();
   }]
  ],'Orchard Vale');
 }
 function farm(){
  const b=state(),due=b.plants.filter(ready);
  if(!b.beds)return localPanel(sites.farm.name,'Grow three outlawed flowers for the black market. Sell to the farm broker for +4 heat or deliver to Milepost for 40% extra and +8 heat.',[Scores.countyAction('farm'),['Buy farm · $450',buyBed],leaveLocal],'North County');
  const list=b.plants.map(p=>'<div class="city-row">'+crops[p.type].name+(p.watered?' · Watered':'')+' · <span data-grow="'+p.until+'">'+(ready(p)?'Ready':Math.ceil((p.until-now())/1000)+'s left')+'</span></div>').join('');
  localPanel(sites.farm.name,statStrip([['Beds',b.plants.length+'/'+b.beds],['Ready',due.length],['Packed',dollars(b.produce)]])+list,[
   Scores.countyAction('farm'),
   due.length&&['Harvest ready beds',harvest],
   b.plants.length<b.beds&&['Plant a bed',seed],
   b.plants.some(p=>!p.watered&&!ready(p))&&['Water crops · 25% less time',irrigate],
   b.produce&&['Sell to broker · '+dollars(b.produce),()=>sell(false)],
   b.produce&&!biz().businessMissions?.active&&['Route to Milepost · '+dollars(sale()),()=>{districtPin='mart';play();}],
   b.beds<4&&['Add bed · '+dollars(250*b.beds),buyBed],
   leaveLocal
  ],'Orchard Vale');
  const timers=[...document.querySelectorAll('[data-grow]')];
  function refresh(){
   if(mode!=='menu'||!timers[0]?.isConnected)return;
   if(b.plants.filter(ready).length!==due.length)return farm();
   for(const el of timers)el.textContent=now()>=+el.dataset.grow?'Ready':Math.ceil((+el.dataset.grow-now())/1000)+'s left';
   setTimeout(refresh,500);
  }
  if(b.plants.length>due.length)setTimeout(refresh,500);
 }
 function delivery(){return profile.county?.produce&&['Sell contraband · '+dollars(sale()),()=>sell(true)];}
 function hangar(){
  const b=state();
  const south=z>80;
  localPanel(south?'Conch Airstrip':sites.field.name,dollars(profile.bank)+' available · Fly freely or take a cargo job. Land with G. Press E inside each gold ring to drop cargo.',[
   ...Object.keys(fleet).filter(id=>b.owned[id]).flatMap(id=>[
    ['Free flight · '+fleet[id].name,()=>launch(id,'free')],
    !south&&['Offshore narcotics · '+(id==='heli'?'$1,150':'$1,450')+' / 3 drops / '+id,()=>launch(id,'keys')]
   ]),
   !south&&Scores.countyAction('field'),
   ...Object.entries(fleet).filter(([id])=>!south||!b.owned[id]).map(([id,v])=>[b.owned[id]?'Fly '+v.name+' · Orchard art / '+(id==='heli'?'$165':'$215'):v.name+' · '+dollars(v.price),()=>{
    if(b.owned[id])return launch(id);
    localPanel(v.name, (id==='heli'?'Hover over the drop zone.':'Cruise faster across the valley.')+'<br>'+dollars(profile.bank)+' available · '+dollars(v.price)+' purchase price',[
     ['Back',hangar,'back'],profile.bank>=v.price&&['Buy aircraft · '+dollars(v.price),()=>{
      if(b.owned[id]||profile.bank<v.price)return;
      b.owned[id]=true;(b.base??={})[id]=+south;officeBuild();cash(-v.price,v.name);hangar();
     }]
    ],'Northwind hangar');
   }]),leaveLocal
  ],south?'Coral Keys':'North County');
 }
 const slips=CoralKeys.islands.map(p=>CoralKeys.sites[p.id]);
 const pads={heli:[[32,-154],[-12,265]],plane:[[49,-201],[2,308]]};
 const buoys=[[49,102],[48,161],[47,230]];
 function parked(id){return pads[id][state().base?.[id]===1?1:0];}
 function stand(){
  if(driving||survival||raid)return;
  return Object.keys(pads).find(id=>{const [u,v]=parked(id);return Math.hypot(x-u,z-v)<4;});
 }
 function dock(){return slips.find(p=>Math.hypot(x-p.x,z-p.z)<2.7);}
 function board(){
  const id=stand(),p=dock();
  if(p)marina(p);
  else if(id&&state().owned[id])launch(id,'free');
  else if(id)hangar();
  return !!(p||id);
 }
 function yard(){
  const vehicle=Rides.current(),wear=vehicle&&Crashes.damage();
  localPanel('Wrecker Cay',vehicle?vehicles[vehicle].name+' · '+(wear?wear+'% damage · Salvage parts at half price':'No repairs needed'):'Select a vehicle at Briar Motors to use the lift.',[
   Scores.islandAction(),
   wear&&['Repair vehicle · '+dollars(wear),()=>fitConfirm('Vehicle repair',wear,yard,()=>{
    if(Rides.current()!==vehicle||Crashes.damage()!==wear||profile.bank<wear)return false;
    cash(-wear,'Wrecker Cay repair');Crashes.repair();return true;
   },'Restore full engine performance with salvaged parts.')],
   leaveLocal
  ],'Coral Keys');
 }
 const channel=[[49,146],[59,173],[47,202],[58,230],[49,257]];
 const limit=20;
 function gate(q){return q.job==='sprint'&&q.course[q.stage];}
 function clock(q){return q.elapsed<=limit?'Bonus '+Math.ceil(limit-q.elapsed)+'s':'Base pay';}
 function routes(p){
  localPanel('Sea routes','Choose a marina for guidance. You can still dock anywhere.',[
   ...slips.filter(d=>d!==p).map(d=>[d.name+' · '+Math.abs(d.z-p.z)+' m',()=>launch('boat','free',p,d)]),
   ['Back',()=>marina(p)]
  ],'Coral Keys');
 }
 function tide(p){
  localPanel('Black Tide','Steal a shipment from Pelican Station. Hold beside the lit west berth for 3 seconds, then dock at Mangrove Marina for $900. Return within 18 seconds of loading for $350 extra.',[
   ['Start run',()=>launch('boat','tide',p,slips[0])],['Back',()=>marina(p)]
  ],'Coral Keys');
 }
 const loading=q=>q.job==='tide'&&!q.seen;
 function marina(p){
  const destination=p===slips[2]?slips[0]:slips[2];
  localPanel(p.name,'Take a speedboat along the east coast. Slow down beside any marina and dock to step ashore.',[
   ['Pilot speedboat',()=>launch('boat','free',p)],
   ['Sea routes',()=>routes(p)],
   p===slips[2]&&['Black Tide · Up to $1,250',()=>tide(p)],
   ['Run contraband to '+destination.name+' · $480',()=>launch('boat','cargo',p,destination)],
   Scores.islandAction(),
   p!==slips[1]&&['Reef Runner · Up to $950',()=>localPanel('Reef Runner','Smuggle a shipment through five lit gates in order. Dock at '+destination.name+' for $650. Beat 20 seconds for an extra $300. Dock elsewhere to quit.',[
    ['Start run',()=>launch('boat','sprint',p,destination)],['Back',()=>marina(p)]
   ],'Coral Keys')],
   leaveLocal
  ],'Coral Keys');
 }
 function launch(id,job='art',port,to){
  const boat=id==='boat',south=z>80;
  if((!boat&&!state().owned[id])||air||driving)return;
  if(biz().businessMissions?.active||Patrol.label()||dueRaid()){
   return localPanel('Departure on hold','Finish your current job or incident first.',[leaveLocal],'Transport');
  }
  const home=boat?[41,port.z]:pads[id][+south];
  air={id,job,home,h:0,south,port,to,stage:0,returning:false,seen:false,elapsed:0,bank:0,final:false};
  if(job==='sprint')air.course=port===slips[0]?channel:channel.slice().reverse();
  [x,z]=home;driving=true;driveSpeed=0;driveWheel=0;yaw=south&&!boat||boat&&port===slips[2]?0:Math.PI;pitch=0;scoped=false;
  if(boat&&to)yaw=job==='tide'?Math.atan2(CoralKeys.station.berth[0]-x,z-CoralKeys.station.berth[1]):to.z<z?0:Math.PI;
  districtPin=null;play();notice(instruction());if(job==='tide'||job==='sprint')Dispatch.say('contract',2);
 }
 function nearestDock(){return slips.reduce((a,b)=>Math.abs(z-a.z)<Math.abs(z-b.z)?a:b);}
 function goal(){
  if(loading(air))return CoralKeys.station.berth;
  if(air.id==='boat')return gate(air)||[41,(air.to||nearestDock()).z];
  if(air.returning)return air.home;
  if(air.job==='keys'&&!air.seen)return buoys[air.stage];
  if(air.job==='art'&&!air.seen)return [-35,-107];
  return pads[air.id][+(air.job==='keys'||air.job==='free'&&!air.south)];
 }
 function land(){
  if(air.returning)return;
  if(air.id==='boat'){
   const p=nearestDock();
   if(Math.hypot(x-41,z-p.z)>7)return notice('Approach the boat at a marina first');
   if(Math.abs(driveSpeed)>4)return notice('Slow below 14 km/h to dock');
   if(air.to===p&&gate(air))return notice('Missed gate '+(air.stage+1)+' · Turn back');
   const label={sprint:'Reef Runner',cargo:'Contraband charter',tide:'Black Tide'}[air.job];
   let paid=0;
   if(air.to===p){
    if(air.job==='cargo')paid=480;
    if(air.job==='sprint')paid=air.elapsed<=limit?950:650;
    if(air.job==='tide'&&air.seen)paid=air.elapsed<=18?1250:900;
   }
   air=null;driving=false;driveSpeed=0;x=p.x;z=p.z;yaw=-Math.PI/2;
   if(paid){Dispatch.say('paid',2);cash(paid,'Keys · '+label);heat(4);}
   notice(paid?'Delivered · +'+dollars(paid):'Docked at '+p.name);return;
  }
  const q=air;
  q.south=q.job==='art'?false:q.job==='keys'&&q.seen||z>50;
  q.home=pads[q.id][+q.south];q.returning=true;
 }
 function cruise(dt,f,a){
  const q=air;
  yaw+=a*dt*(1.25+Math.min(1,Math.abs(driveSpeed)/10)*.32);
  driveSpeed+=(f*(f<0?6:22)-driveSpeed)*Math.min(1,dt*(f?1.8:3.2));
  const X=x+Math.sin(yaw)*driveSpeed*dt,Z=z-Math.cos(yaw)*driveSpeed*dt;
  if(CoralKeys.wet(X,Z)){x=X;z=Z;}
  else if(CoralKeys.wet(x,Z)){z=Z;driveSpeed*=.8;}
  else if(CoralKeys.wet(X,z)){x=X;driveSpeed*=.8;}
  else driveSpeed=0;
  if(q.job==='tide'){
   if(loading(q)){
    const [a,b]=goal();
    q.hold=Math.hypot(x-a,z-b)<5&&Math.abs(driveSpeed)<3?(q.hold||0)+dt:0;
    if(q.hold>=3){
     q.seen=true;q.elapsed=0;
     tactile('pack');notice('Loaded · Return to Mangrove Marina');
    }
   }else q.elapsed+=dt;
  }
  if(q.job==='sprint'){
   q.elapsed+=dt;
   const target=gate(q);
   if(target&&Math.hypot(x-target[0],z-target[1])<6){
    q.stage++;tactile('cash',null,.48);
    notice(gate(q)?'Gate '+q.stage+' / 5':'All clear · Dock at '+q.to.name);
   }
  }
 }
 function flight(dt,f,a){
  const q=air,heli=q.id==='heli';
  if(q.id==='boat')return cruise(dt,f,a);
  q.elapsed+=dt;
  const approach=!heli&&q.returning&&!q.final;
  const dx=q.home[0]-x,dz=(approach?(q.south?242:-135):q.home[1])-z,dist=Math.hypot(dx,dz);
  if(q.returning&&approach&&dist<.9){q.final=true;return;}
  q.bank+=((q.returning||q.h<6?0:-a*(heli?.15:.34))-q.bank)*Math.min(1,dt*4);
  if(!heli&&q.elapsed<2.5&&!q.returning){
   driveSpeed=8*q.elapsed;z=q.home[1]+(q.south?-4:4)*q.elapsed*q.elapsed;
   q.h=Math.max(0,q.elapsed-1.32)*7.5;
   return;
  }
  if(q.returning&&dist<.9){
   driveSpeed=0;q.h=Math.max(0,q.h-dt*7);
   if(q.h===0){
    const reward=q.seen?(q.job==='keys'?(heli?1150:1450):heli?165:215):0;
    (state().base??={})[q.id]=+q.south;
    air=null;driving=false;x=q.south?-9:32;z=q.south?278:-176.8;yaw=0;
    if(reward)cash(reward,q.job==='keys'?'Coral Keys · Offshore drops':'Stolen art · Northwind');
    officeBuild();save();notice(reward?'Smuggling fee · +'+dollars(reward):q.south?'Landed at Conch Point':'Landed at Northwind');
   }
   return;
  }
  // Raise clearance before entering the high-rise blocks from either direction.
  const floor=clamp(38-Math.max(-48-z,z-80,0)*.23,z>135&&z<220?20:12,38);
  q.altitude=clamp((q.altitude??27)+dt*13*(+keys.has('Space')-keys.has('KeyC')),12,55);
  const target=q.final?clamp((dist-14)*.49,0,25):Math.max(floor,q.altitude);
  q.h=q.final?target:q.h+clamp(target-q.h,-dt*10,dt*9);
  if(q.returning){
   yaw=Math.atan2(dx,-dz);driveSpeed=Math.min(q.final?Math.min(19,5+dist):32,dist/Math.max(.001,dt));
  }else{
   yaw+=a*dt*(heli?1.9:1.27);
   const speed=heli?f*25:23+f*13;
   driveSpeed+=(speed-driveSpeed)*Math.min(1,dt*2);
  }
  if(!q.final&&q.h<7)return;
  x=clamp(x+Math.sin(yaw)*driveSpeed*dt,-57,57);
  z=clamp(z-Math.cos(yaw)*driveSpeed*dt,-314,324);
 }
 function inZone(){const [u,v]=goal();return air.h>=7&&Math.hypot(x-u,z-v)<(air.job==='keys'?12:16);}
 function drop(){
  if(!air||air.returning||air.seen)return;
  if(air.id==='boat')return land();
  if(air.job==='free')return notice('Free flight · G for nearest airfield');
  const sea=air.job==='keys';
  if(!inZone())return notice(sea?'Fly inside the gold buoy ring':'Outside the drop zone · Fly over Orchard Vale');
  air.parcel={x,z,h:air.h,start:t};(air.parcels??=[]).push(air.parcel);air.stage++;air.seen=!sea||air.stage===buoys.length;
  heat(sea?3:6);tone(660,990,.15,.05,'sine');
  notice(air.seen?'Cargo released · Land to collect':'Drop '+air.stage+' / 3 · Next buoy marked');
 }
 function cue(){
  const q=air;
  if(loading(q))return q.hold?'Loading '+Math.floor(q.hold*100/3)+'%':'Pelican Station';
  if(q.job==='tide')return q.elapsed<=18?'Bonus '+Math.ceil(18-q.elapsed)+'s':'Base pay';
  if(q.job==='sprint')return q.stage+'/5 · '+clock(q);
  if(q.id==='boat')return q.to?q.to.name:'G · Dock at a marina';
  if(q.returning)return q.south?'Conch approach':'Northwind approach';
  if(q.job==='free')return 'G · Land nearby';
  if(q.seen)return 'G · Land and collect';
  return q.job==='keys'?'Narcotics · '+q.stage+'/3':'Drop stolen cargo';
 }
 function instruction(){
  const q=air;
  if(q.returning)return 'Autopilot · '+cue();
  const [a,b]=goal(),dx=a-x,dz=b-z,d=Math.ceil(Math.hypot(dx,dz)),ang=Math.atan2(dx,-dz)-yaw;
  const steer=d+' m · '+(Math.cos(ang)>.98?'Straight ahead':Math.cos(ang)<-.94?'Turn around':Math.sin(ang)>0?'Turn right':'Turn left');
  if(loading(q))return Math.hypot(dx,dz)<5?(q.hold?'Hold position':'Slow to load'):'West berth · '+steer;
  if(gate(q))return 'Gate '+(q.stage+1)+' · '+steer;
  if(q.id==='boat')return Math.hypot(x-41,z-nearestDock().z)<7&&(!q.to||q.to===nearestDock())?(Math.abs(driveSpeed)>4?'Slow below 14 km/h':TouchPad.enabled?'Tap Dock':'G to dock'):(q.to||nearestDock()).name+' · '+steer;
  if(q.seen)return 'Drops complete · G to land and collect';
  if(q.job==='free')return (q.south?'Northwind':'Conch Point')+' · '+steer+' · G to land nearby';
  if(inZone())return 'E · Drop now';
  return (q.job==='keys'?'Buoy '+(q.stage+1)+' / 3':'Orchard Vale')+' · '+steer;
 }
 function view(){
  const s=Math.sin(yaw),c=Math.cos(yaw),tilt=air.id==="boat"?.43:.48+air.h*.008,co=Math.cos(tilt),si=Math.sin(tilt);
  return {eye:[x-12*s,air.h+(air.id==="boat"?5.8:9),z+12*c],r:[c,0,s],u:[s*si,co,-c*si],f:[s*co,-si,-c*co]};
 }
 function update(){
  const b=profile.county;
  if(!b||air||!hub||raid||survival||mode!=='play')return;
  const due=b.plants.filter(p=>!p.notified&&ready(p));
  if(due.length){
   due.forEach(p=>p.notified=true);save();
   fitToast('Orchard Vale · Harvest ready','M → North County → Orchard Vale Farm');
  }
 }
 function aim(){
  if(driving||survival||raid)return;
  const id=stand();
  if(id)return {kind:'county',id:'pad',label:(state().owned[id]?'Pilot ':'Buy ')+fleet[id].name};
  if(z>80){
   const q=biz().businessMissions?.active;
   if(q?.crew){
    const d=Scores.target(q),offer=Scores.action(d.id);
    if(offer&&d.z>80&&Math.hypot(x-d.x,z-d.z)<(CoralKeys.caches[d.id]?2.1:2.7)&&walkLine(x,z,d.x,d.z))
     return {kind:'county',id:d.id,label:offer[0]};
   }
   for(const p of Object.values(CoralKeys.sites))if(Math.hypot(x-p.x,z-p.z)<2.7)return {kind:'county',id:p.id,label:p.name+' · '+(p.service||'Speedboats')};
   return;
  }
  if(z>-48)return;
  const load=Scores.activeCargo();
  if(load&&Math.hypot(x-load.x,z-load.z)<2.1&&walkLine(x,z,load.x,load.z)){
   const offer=Scores.action(load.id);
   if(offer)return {kind:'county',id:load.id,label:offer[0]};
  }
  for(const d of Object.values(sites))if(Math.hypot(x-d.x,z-d.z)<2.8)return {kind:'county',id:d.id,label:d.name};
 }
 function open(id){
  if(id==='pad')return board();
  if(CoralKeys.sites[id]){
   const offer=Scores.action(id);
   if(offer)return offer[1]();
   districtPin=null;
   const cafe=CoralKeys.sites[id];
   if(cafe.food){
    const menu=()=>localPanel(cafe.name,'Beach counter · '+hp+' HP',[
     [cafe.food+' · $18 / +25 HP',hp>=100?null:()=>fitConfirm(cafe.food,18,menu,()=>{
      if(hp>=100||profile.bank<18)return false;
      hp=Math.min(100,hp+25);cash(-18,cafe.name);tactile('snack');return true;
     },'Restore up to 25 HP.')],Scores.islandAction(),leaveLocal
    ],'Coral Keys');
    return menu();
   }
   if(id==='wrecker')return yard();
   return id==='strip'?hangar():marina(CoralKeys.sites[id]);
  }
  if(!sites[id]){
   const offer=Scores.action(id);
   if(offer)offer[1]();
   return;
  }
  if(districtPin===id)districtPin=null;
  if(id==='mill'||id==='depot'){
   const action=Scores.countyAction(id);
   if(action)return localPanel(sites[id].name,'Ironwood · North County',[action,leaveLocal],'FREIGHT OFFICE');
   return notice('Finish your active route first');
  }
  return id==='farm'?farm():hangar();}
 return {sites,land,board,goal,cue,parked,update,aim,open,delivery,drop,flight,view,instruction,fleet:{...fleet,boat:{name:"Marlin speedboat"}},crops,get air(){return air;},reset(){air=null;}};
})();

function countyRects(draw){
 draw(0,-184,120,272,'#304e38');
 for(const [a,b,w,d] of [[-40,-74,32,34],[0,-74,22,38],[-39,-144,30,32],[0,-136,22,52],[38,-79,25,25],[0,-197,22,36],[-40,-195,30,33]]){
  draw(a,b,w,d,'#687643');
  for(let j=-w/2+1;j<w/2;j+=4)draw(a+j,b,1.6,d,'#526338');
 }
 for(const s of [-1,1])draw(18*s,-184,7.1,272,'#697878');
 for(const s of [-1,1])draw(48*s,-268,7.1,48,'#697878');
 for(const [a,b,w,d,col] of [[-33,-258,16,12,'#bc673c'],[33,-306,18,12,'#66aab2'],[0,-279,22,16,'#60727a'],[33,-265,14,24,'#806b52'],[-33,-279,16,13,'#98714b']])draw(a,b,w,d,col);
 for(const b of [-100,-170,-244,-292])draw(0,b,120,7.1,'#697878');
 draw(49,-164,12,106,'#414e53');
 for(let b=-210;b<-110;b+=8)draw(49,b,1,4,'#ddd8bd');
 draw(32,-154,16,16,'#647780');
 draw(-35,-114,12,11,'#df8659');draw(32,-186,18,14,'#72b9c7');
}
function countyMap(){
 let svg='<svg class="city-map county-map" viewBox="-114 -325 228 378" role="group" aria-label="North County and Briar"><rect x="-114" y="-325" width="228" height="378" fill="#102628"/>';
 const rect=(a,b,w,d,fill)=>{svg+='<rect x="'+(a-w/2)+'" y="'+(b-d/2)+'" width="'+w+'" height="'+d+'" fill="'+fill+'"/>';};
 countyRects(rect);mapRects(rect);
 for(const p of Object.values(County.sites)){
  const a=p.x<0?-71:68,b=p.z-14;
  svg+=MapMarks.svg(p,p.x,p.z,10);
  svg+='<rect x="'+(a-39)+'" y="'+(b-7)+'" width="78" height="14" rx="3" fill="#12262b"/><text x="'+a+'" y="'+(b+2)+'" font-size="6" text-anchor="middle" fill="#f9ede2">'+p.name+'</text><rect data-site="'+p.id+'" aria-label="Route to '+p.name+'" x="'+(a-40)+'" y="'+(b-8)+'" width="80" height="20"/>';
 }
 const target=destination(),path=districtTrail(target);
 if(target)svg+='<circle cx="'+target.x+'" cy="'+target.z+'" r="3" fill="#7afde9" stroke="#12262b" pointer-events="none"/>';
 if(path.length)svg+='<polyline points="'+path.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#7afde9" stroke-width="2" pointer-events="none"/>';
 return svg+'<text x="-107" y="-310" fill="#eff4df" font-size="7">N ↑</text><text x="-108" y="4" fill="#eff4df" font-size="7">BRIAR</text><circle pointer-events="none" cx="'+x+'" cy="'+z+'" r="3" fill="#ffca6b"/></svg>';
}
