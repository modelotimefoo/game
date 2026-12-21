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
  localPanel(n?'Add a growing bed?':'Buy Orchard Vale?',dollars(profile.bank)+' available · '+(n?'Run another batch at the same time.':'Includes the barn and one growing bed. Seeds start at $30.'),[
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
  localPanel(sites.field.name,dollars(profile.bank)+' available · Smuggle stolen art to Orchard Vale. Press E over the farm and G to return. Kestrel pays $165, Skylark pays $215. Heat +6 on delivery.',[
   Scores.countyAction('field'),
   ...Object.entries(fleet).map(([id,v])=>[b.owned[id]?'Fly '+v.name:v.name+' · '+dollars(v.price),()=>{
    if(b.owned[id])return launch(id);
    localPanel(v.name, (id==='heli'?'Hover over the drop zone.':'Cruise faster across the valley.')+'<br>'+dollars(profile.bank)+' available · '+dollars(v.price)+' purchase price',[
     ['Back',hangar,'back'],profile.bank>=v.price&&['Buy aircraft · '+dollars(v.price),()=>{
      if(b.owned[id]||profile.bank<v.price)return;
      b.owned[id]=true;cash(-v.price,v.name);hangar();
     }]
    ],'Northwind hangar');
   }]),leaveLocal
  ],'North County');
 }
 function launch(id){
  if(!state().owned[id]||air)return;
  if(biz().businessMissions?.active||Patrol.label()||dueRaid()){
   return localPanel('Flight on hold','Finish your current job or incident before takeoff.',[leaveLocal],'Northwind');
  }
  const heli=id==='heli';
  air={id,h:0,home:[heli?32:49,heli?-154:-201],returning:false,seen:false,elapsed:0,bank:0,final:false};
  [x,z]=air.home;driving=true;driveSpeed=0;driveWheel=0;yaw=Math.PI;pitch=0;scoped=false;
  play();notice('Stolen art on board · E to drop over Orchard Vale');
 }
 function flight(dt,f,a){
  const q=air,heli=q.id==='heli';
  q.elapsed+=dt;
  // Use the southern end as the approach fix before the plane's runway roll.
  const approach=!heli&&q.returning&&!q.final;
  const dx=q.home[0]-x,dz=(approach?-135:q.home[1])-z,dist=Math.hypot(dx,dz);
  if(q.returning&&approach&&dist<.9){q.final=true;return;}
  q.bank+=((q.returning||q.h<6?0:-a*(heli?.15:.34))-q.bank)*Math.min(1,dt*4);
  if(!heli&&q.elapsed<2.5&&!q.returning){
   driveSpeed=8*q.elapsed;z=-201+4*q.elapsed*q.elapsed;
   q.h=Math.max(0,q.elapsed-1.32)*7.5;
   return;
  }
  if(q.returning&&dist<.9){
   driveSpeed=0;q.h=Math.max(0,q.h-dt*7);
   if(q.h===0){
    const reward=q.seen?(heli?165:215):0;
    air=null;driving=false;x=32;z=-176.8;yaw=0;
    if(reward)cash(reward,'Stolen art · Northwind');
    notice(reward?'Smuggling fee · +'+dollars(reward):'Cargo returned · No payout');
   }
   return;
  }
  q.h=q.final?clamp((dist-14)*.49,0,25):Math.min(heli?19:25,q.h+dt*7);
  if(q.returning){
   yaw=Math.atan2(dx,-dz);driveSpeed=Math.min(q.final?Math.min(19,5+dist):23,dist/Math.max(.001,dt));
  }else{
   yaw+=a*dt*(heli?1.9:1.27);
   const goal=heli?f*16:16+f*8;
   driveSpeed+=(goal-driveSpeed)*Math.min(1,dt*2);
  }
  if(!q.final&&q.h<7)return;
  const nx=x+Math.sin(yaw)*driveSpeed*dt,nz=z-Math.cos(yaw)*driveSpeed*dt;
  x=clamp(nx,-57,57);z=clamp(nz,-314,-51);
 }
 function inZone(){return air&&air.h>=7&&Math.hypot(x+35,z+107)<16;}
 function drop(){
  if(!air||air.returning||air.seen)return;
  if(!inZone())return notice('Outside the drop zone · Fly over Orchard Vale');
  air.seen=true;air.parcel={x,z,h:air.h,start:t};
  heat(6);tone(660,990,.15,.05,'sine');notice('Cargo released · Heat +6 · G to collect payment');
 }
 function instruction(){
  if(air.returning)return 'Autopilot · Returning to Northwind';
  if(air.id==='plane'&&air.elapsed<2.5)return 'Northwind · Taking off';
  if(air.seen)return 'Drop complete · G to land and collect';
  if(inZone())return 'E · Drop stolen art now';
  if((Math.abs(x)>=56.9||z<=-217.9||z>=-51.1))return 'County boundary · Turn back or press G to land';
  const dx=-35-x,dz=-107-z,ang=Math.atan2(dx,-dz)-yaw;
  return 'Orchard Vale · '+Math.ceil(Math.hypot(dx,dz))+' m · '+(Math.cos(ang)>.98?'Straight ahead':Math.sin(ang)>0?'Turn right':'Turn left');
 }
 function view(){
  const s=Math.sin(yaw),c=Math.cos(yaw),tilt=.48,co=Math.cos(tilt),si=Math.sin(tilt);
  return {eye:[x-12*s,air.h+9,z+12*c],r:[c,0,s],u:[s*si,co,-c*si],f:[s*co,-si,-c*co]};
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
  if(z>-48||driving)return;
  const load=Scores.activeCargo();
  if(load&&Math.hypot(x-load.x,z-load.z)<2.1&&walkLine(x,z,load.x,load.z)){
   const offer=Scores.action(load.id);
   if(offer)return {kind:'county',id:load.id,label:offer[0]};
  }
  for(const d of Object.values(sites))if(Math.hypot(x-d.x,z-d.z)<2.8)return {kind:'county',id:d.id,label:d.name};
 }
 function open(id){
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
 return {sites,update,aim,open,delivery,drop,flight,view,instruction,fleet,crops,get air(){return air;},land(){air.returning=true;},reset(){air=null;}};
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
