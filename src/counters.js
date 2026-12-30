'use strict';

// The counter and its submenus share one input and focus model.
function localPanel(name,subtitle,options,tag='Briar District'){
 const actions=options.filter(Boolean);
 panel(tag,name,subtitle?'<p>'+subtitle+'</p>':'',actions);
 const modal=$('modal');
 modal.dataset.screen='local';
 [...$('buttons').children].forEach((b,i)=>{
  const [label,,type]=actions[i];
  if(!actions[i][1]){b.disabled=true;b.style.opacity='.5';}
  if(type)b.dataset.action=type;
  if(i===0&&type==='danger')$('buttons').lastElementChild.focus({preventScroll:true});
  const parts=label.split(' · ');
  if(parts.length>1){
   b.setAttribute('aria-label',label);b.textContent=parts.shift()+' ';
   const cost=document.createElement('span');cost.textContent=parts.join(' · ');b.append(cost);
  }
 });
}
const leaveLocal=['Leave',()=>play(),'back'];
function shopId(kind){return kind==='cafe'?'nightowl':kind;}
const StreetJobs=(()=>{
 const rewards={books:105,barber:120,pharmacy:175,gallery:245,mart:145,clothes:155,nightowl:105,hardware:195};
 function vaultValue(id){return 260+10*Briar.byId[id].levels;}
 function vaultTag(id){
  const left=remaining(id);
  return left?'Reset '+left+'s':'Vault '+dollars(vaultValue(id));
 }
 function safeAim(){
  const q=Briar.cabinets.find(q=>(z-q.z)*q.face>.32&&Math.hypot(x-q.x,z-q.z)<1.95&&
   (x-q.x)*Math.sin(yaw)+(q.z-z)*Math.cos(yaw)<-.12&&walkLine(x,z,q.x,q.z+q.face*.75));
  if(!q)return null;
  const left=remaining(q.id);
  return {...q,kind:'safeJob',label:left?'Vault empty · '+left+'s':biz().getaway?'Finish getaway first':'Rob vault · '+dollars(vaultValue(q.id))};
 }
 function safeMenu(id){
  const site=Briar.byId[id],b=biz(),amount=vaultValue(id);
  const ready=()=>hub&&!raid&&!ofloor&&!districtInterior&&!survival&&!driving&&!b.getaway&&!remaining(id)&&safeAim()?.id===id;
  if(!ready())return;
  localPanel(site.name,'Escape the red zone in 45 seconds to keep '+dollars(amount)+'. Heat +18.',
   [['Take cash',()=>{
    if(mode!=='menu'||!ready())return;
    b.drawers??={};b.drawers[id]=now()+360000;
    b.getaway={id,amount,expires:now()+45000,vault:true,chain:1};
    heat(18);Patrol.report(2);play();animateAction('pickup',.76,'cash');tactile('safe');Dispatch.say('take',2);grit(.21,.12,3400,.15,.22);grit(.16,.11,3100,-.14,.31);notice('Vault hit · Get outside the red zone');
   },'danger'],leaveLocal],'VAULT');
 }
 function remaining(id){
  return Math.max(0,Math.ceil((Math.max(biz().drawers?.[id]||0,id==='mart'?clerkState().cooldown:0)-now())/1000));
 }
 function present(id){
  return hub&&!raid&&!survival&&!driving&&!ofloor&&(districtInterior?districtInterior===id:
   id==='mart'?nearMart():kioskHere()?.id===id);
 }
 // Short streaks link separate locations. Lock the offered value at acceptance.
 function price(id){
  const b=biz(),chain=now()<b.streakUntil?b.escapeChain||0:0;
  return rewards[id]+25*Math.min(4,chain);
 }
 // Store only the crossing ID so reloads retain the agreed handoff.
 const crossings=[
  ['West Docks',-18,-40],['North Arcade',18,-40],
  ['Foundry West',-52,-12],['Book Row',-18,-12],
  ['Union Square',18,-12],['Mercer East',52,-12],
  ['Southline',-52,12],['Hardware Row',-18,12],
  ['East Broad',18,12],['Motor Row',52,12],
  ['Briar Quay',-18,40],['Festival Green',18,40]
 ].map(([name,x,z],i)=>({id:'rush-'+i,name,x,z,rush:true,road:z}));
 function target(){
  const id=biz().getaway?.rush;
  return id?crossings.find(p=>p.id===id):null;
 }
 function handoff(id){
  const door=Briar.door(Briar.byId[id]);
  const options=crossings.filter(p=>{
   const d=Math.abs(door.x-p.x)+Math.abs(door.z-p.z);
   return d>=40&&d<=68;
  });
  return options[(biz().escapes||0)%options.length];
 }
 function offer(id,back){
  if(!present(id)||remaining(id)||biz().getaway)return null;
  const site=Briar.byId[id],value=price(id);
  return ['Rob store · '+dollars(value),()=>{
   const drop=!biz().businessMissions?.active&&handoff(id);
   localPanel('Take '+dollars(value)+'?',
    'Clear the red zone in 60s. Heat +12 · Reputation −3'+
    (drop?'<br>Rush to '+drop.name+' in 40s for double. Stay in the ring for 1.5s. Heat +20 · Reputation −3':''),
    [['Back',back,'back'],['Rob store',()=>start(id,value),'danger'],
     drop&&['Rush handoff · '+dollars(value*2),()=>start(id,value,drop),'danger']],site.name);
  },'danger'];
 }
 function start(id,value,drop){
  const b=biz(),site=Briar.byId[id];
  if(!present(id)||!rewards[id]||remaining(id)||b.getaway||drop&&b.businessMissions?.active)return;
  b.drawers??={};b.drawers[id]=now()+240000;
  if(id==='mart'){Object.assign(clerkState(),{cooldown:b.drawers[id],register:0,threatened:false});b.martBag=0;}
  b.getaway={id,amount:value,expires:now()+60000,chain:1+(value-rewards[id])/25};
  if(drop)Object.assign(b.getaway,{rush:drop.id,amount:value*2,expires:now()+40000});
  else if(districtPin===id)districtPin=null;
  const L=living();L.streetUntil=cityMinute(L)+30;
  L.frontRep=Math.max(0,L.frontRep-3);heat(drop?20:12);
  Patrol.report(drop?3:2);StreetLife.scatter(site.x,site.z);
  tactile('cash');play();if(!drop)Dispatch.say('take',2);notice(drop?'Rush handoff · '+drop.name:'Get clear of '+site.name+' to keep '+dollars(value));
 }
 function betray(id,amount){
  const b=biz();
  if(!present(id)||b.getaway||!rewards[id])return;
  b.getaway={id,amount,expires:now()+45000,chain:2,betrayal:true};
  heat(12);Patrol.report(2);leaveDistrictInterior();
  notice('Double-cross · Clear the red zone for '+dollars(amount));
 }
 let holding=null,elapsed=0,lastTick=0;
 function hold(q,p){
  if(!p||districtInterior||ofloor||County.air||Math.hypot(x-p.x,z-p.z)>2.6||driving&&Math.abs(driveSpeed)>.45){
   holding=null;elapsed=0;return false;
  }
  if(holding!==q){holding=q;elapsed=0;tactile('gear');}
  else elapsed+=clamp(t-lastTick,0,.1);
  lastTick=t;
  return elapsed>=1.5;
 }
 function marker(){
  const p=target();if(!p)return;
  const progress=holding===biz().getaway?elapsed/1.5:0;
  for(let i=0;i<36;i++){
   const a=Math.PI*i/18;
   box(p.x+2.6*Math.sin(a),.09,p.z-2.6*Math.cos(a),.28,.065,.28,i<36*progress?'#ffda83':'#77f6e7',6);
  }
  const h=3.1+.16*Math.sin(4*t);
  for(let i=-3;i<=3;i++){
   const y=h+Math.abs(i)*.14;
   box(p.x+i*.17,y,p.z,.18,.18,.18,'#ffda83',6);
   if(i)box(p.x,y,p.z+i*.17,.18,.18,.18,'#ffda83',6);
  }
 }
 let threat=null;
 function intimidate(dt){
  const armed=mode==='play'&&hub&&!raid&&!survival&&!ofloor&&!driving&&!Crashes.down&&scoped&&selected()&&!biz().getaway;
  const id=armed&&(districtInterior||(nearMart()?'mart':kioskHere()?.id));
  if(!id||!rewards[id]||Falls.dead(id)||remaining(id)){threat=null;return;}
  const shot=gameShotRay(base()[2],8);
  if(shot.kind!=='resident'||shot.hit.key!==id){
   if(threat&&(threat.id!==id||t-threat.last>.19))threat=null;
   return;
  }
  if(threat?.id!==id||threat.owner!==profile){
   threat={id,owner:profile,held:0,last:t};
   if(id==='mart')clerkVoice('threat');
   else notice('Okay, okay. I’ll open the drawer.');
  }
  threat.last=t;threat.held+=Math.min(.1,dt);
  if(threat.held>=2.4){
   threat=null;
   start(id,price(id));
  }
 }
 function frightened(id){return threat?.id===id||biz().getaway?.id===id;}
 function tick(dt=0){
  intimidate(dt);
  if(!hub||survival)return;
  const b=biz(),q=b.getaway;
  if(!q)return;
  // Keep the payout and pursuit cues clear of the recurring office call.
  lastRing=t;
  const site=Briar.byId[q.id];
  if(!site||!(rewards[q.id]||q.vault&&site.kind==='row')||now()>=q.expires||raid){
   b.getaway=null;b.escapeChain=0;save();notice('Getaway failed · Cash lost');return;
  }
  if(q.rush?hold(q,target()):!districtInterior&&!ofloor&&!cityDefenseArea(x,z)&&Math.hypot(x-site.x,z-site.z)>=22){
   b.getaway=null;b.escapes=(b.escapes||0)+1;
   if(q.vault){cash(q.amount,site.name+' vault');notice('Vault secured · +'+dollars(q.amount));return;}
   if(q.betrayal){
    cash(q.amount,site.name+' · Double-cross');notice('Bonus secured · +'+dollars(q.amount));return;
   }
   b.escapeChain=q.chain;b.streakUntil=now()+120000;
   cash(q.amount,site.name+(q.rush?' rush handoff':' getaway'));notice((q.rush?'Delivered':'Escaped')+' · +'+dollars(q.amount)+' · Next store +'+dollars(Math.min(4,q.chain)*25)+' for 2 min');
  }
 }
 function prompt(){
  if(!hub||survival||raid)return '';
  if(threat)return 'Hold aim · Opening register '+Math.min(99,Math.floor(threat.held/2.4*100))+'%';
  const q=biz().getaway,site=q&&Briar.byId[q.id];
  if(!site)return '';
  const left=Math.max(0,Math.ceil((q.expires-now())/1000));
  if(q.rush){
   const p=target(),near=p&&Math.hypot(x-p.x,z-p.z)<=2.6;
   const cue=districtInterior?'Leave the store':!near?'Reach the mint ring':driving&&Math.abs(driveSpeed)>.45?'Space · Brake':'Stay inside · '+Math.max(0,1.5-(holding===q?elapsed:0)).toFixed(1)+'s';
   return 'RUSH '+dollars(q.amount)+' / '+cue+' · '+left+'s';
  }
  const dist=Math.max(0,Math.ceil(22-Math.hypot(x-site.x,z-site.z)));
  return (q.vault?'VAULT':q.betrayal?'DOUBLE-CROSS':'★'.repeat(q.chain))+'  '+dollars(q.amount)+'  /  '+(districtInterior?'Leave the store':dist?'Clear the red zone · '+dist+' m':'Return to the street')+' · '+left+'s';
 }
 function zone(ctx,X,Z){
  const q=biz().getaway,site=q&&Briar.byId[q.id];
  if(!site||q.rush)return;
  ctx.save();ctx.fillStyle='#e768472b';ctx.strokeStyle='#ff805f';ctx.lineWidth=1.8;
  ctx.beginPath();ctx.arc(X(site.x),Z(site.z),X(22)-X(0),0,Math.PI*2);
  ctx.fill();ctx.stroke();ctx.restore();
 }
 function label(id){
  const seconds=remaining(id);
  if(!seconds&&price(id)>rewards[id])return ' · Streak +'+dollars(price(id)-rewards[id]);
  return seconds?' · Register resets in '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'';
 }
 return {frightened,target,marker,vaultTag,safeAim,safeMenu,offer,tick,prompt,zone,label,betray};
})();
function shopCounter(kind){
 Tour.counter(kind);
 const id=shopId(kind),site=Briar.byId[id],back=()=>shopCounter(kind);
 if(Falls.dead(id))return localPanel(site.name,'Counter closed for this visit',[leaveLocal]);
 const food=kind==='mart'||kind==='cafe';
 const browse={clothes:'Try on clothes',hardware:'Order hardware',cafe:'Food and drinks',mart:'Snacks and drinks'}[kind];
 localPanel(site.name,dollars(profile.bank)+(food?' · '+hp+'/100 HP':'')+StreetJobs.label(id),[
  [browse,()=>kind==='mart'?martShop():openKiosk(kind)],
  kind==='mart'&&County.delivery(),
  StreetJobs.offer(id,back),leaveLocal
 ]);
}
function neighborhoodCounter(){
 const d=districtStop(districtInterior);if(!d)return;
 if(Falls.dead(d.id)){
  const handoff=routeCounter(d);
  return localPanel(d.name,'Counter closed · Job drop available',[
   Scores.action(d.id),handoff&&['Complete job drop',handoff],['Leave store',leaveDistrictInterior,'back']
  ]);
 }
 const actions=[Scores.action(d.id)],offer=routeCounter(d);
 if(offer)actions.push(['Job · '+businessMissionState().active.name,offer]);
 const services={
  pharmacy:['First aid',35,'+30 HP','Juniper Pharmacy first-aid pack',()=>{hp=Math.min(100,hp+30);}],
  books:['Neighborhood directory',20,'−4 heat','Briar Books neighborhood directory',()=>heat(-4)],
  barber:['Professional trim',25,'+2 reputation','Union Barber professional trim',()=>frontRep(2)],
  gallery:['Support a local artist',45,'+3 reputation','Southline Gallery art commission',()=>frontRep(3)]
 };
 const [label,fee,benefit,entry,apply]=services[d.id],L=living();
 const available=d.id==='pharmacy'?hp<100:d.id==='books'?L.heat>0:L.frontRep<100;
 if(available&&profile.bank>=fee)actions.push([label+' · '+dollars(fee)+' / '+benefit,()=>purchasePrompt(label,fee,neighborhoodCounter,benefit,()=>{
  if(districtInterior!==d.id||profile.bank<fee)return;
  cash(-fee,entry);apply();save();play();notice(label+' · '+benefit);
 })]);
 const status=d.id==='pharmacy'?hp+'/100 HP':d.id==='books'?Math.ceil(L.heat)+' heat':Math.round(L.frontRep)+' reputation';
 const tip=available&&profile.bank<fee?' · '+label+' costs '+dollars(fee):'';
 localPanel(d.name,dollars(profile.bank)+' · '+status+tip+StreetJobs.label(d.id),[
  ...actions,StreetJobs.offer(d.id,neighborhoodCounter),['Leave store',leaveDistrictInterior,'back']
 ]);
}
function propertyCounter(id,fromBoard=false){
 const exit=fromBoard?['Back to properties',lotsDirectory,'back']:leaveLocal;
 const lot=cityLots.find(l=>l.id===id);if(!lot)return play();
 const c=cityState(),n=c.lots[id]||0,back=()=>propertyCounter(id,fromBoard),price=n?Math.round(lot.cost*.65):lot.cost;
 const buyer=fitBuyers[id],stock=buyer&&fitState().loot[buyer.kind];
 const purchase=()=>fitConfirm(lot.name,price,back,()=>(cityState().lots[id]||0)===n&&cityBuyLot(lot),businessTip(n?'Raise rent from '+dollars(lot.rent)+' to '+dollars(2*lot.rent)+'/min. Estimated payback in '+Math.ceil(price/lot.rent)+' minutes. Shop earnings remain separate.':'Unlock local jobs and daily sales. Collect rent every 12 minutes. Safe profits stop accumulating at $5,000 until you expand.'));
 const deal=stock>0&&['Sell '+buyer.item.toLowerCase()+' · '+stock+' held',()=>fitTrade(id)];
 if(!n)return localPanel(lot.name,(c.tier<lot.tier?'Requires HQ tier '+lot.tier:'For sale · '+dollars(price))+' · '+dollars(profile.bank)+' available'+propertySummary(lot,n),[
  deal,c.tier>=lot.tier&&['Buy property',purchase],exit
 ]);
 const state=businessMissionState(),active=state.active;
 const board=(!active||active.id===id)&&['Mission board',()=>localJobs(id,back)];
 economyTick();const r=economyRec(id);
 localPanel(lot.name,dollars(r.stash)+' in safe · '+dollars(profile.bank)+' available'+propertySummary(lot,n),[
  Scores.action(id),collectButton(back),board,deal,['Business safe · Staff and upgrades',()=>localSafe(id,back)],['Manage property',()=>{
   const L=living(),level=L.frontLevels[id]||1;
   localPanel(lot.name,'Level '+level+'/5 · '+Math.round(L.rivalPressure[id]||0)+' rival pressure',[
    ['Business expansions',()=>expansionPanel(id,back)],
    id==='print'&&!walkInSeller&&['Call for walk-in seller',requestWalkInGoods],
    n===1&&['Double rent · '+dollars(price),purchase],
    level<5&&['Improve storefront · '+dollars(900*level),()=>purchasePrompt('Storefront upgrade',900*level,back,businessTip('Level '+(level+1)+' raises demand and adds 3 reputation. Expect 8 more rival pressure and $0.35/min extra upkeep.'),()=>{if((living().frontLevels[id]||1)===level){economyTick();upgradeFront(id);}})],
    L.rivalPressure[id]>0&&profile.bank>=450&&['Retain customers · $450',()=>purchasePrompt('Customer campaign',450,back,'Reduce rival pressure by 18.',()=>launchLoyaltyCampaign(id))],
    ['Back',back,'back']
   ],'Property management');
  }],exit
 ]);
}
function dealerPanel(){
 const v=vehicleState(),all=Object.keys(vehicles);
 function cars(owned,page=0){
  const ids=all.filter(id=>owned?!!v.owned[id]:!v.owned[id]&&biz().jobs>=vehicles[id].jobs);
  localPanel(owned?'Your garage':'Showroom',dollars(profile.bank)+' available',[
   ...ids.slice(page,page+3).map(id=>[vehicles[id].name+' · '+(owned?v.active===id?'Park':'Select':dollars(vehicles[id].price)),()=>vehicleAction(id)]),
   ids.length>3&&['More vehicles',()=>cars(owned,page+3>=ids.length?0:page+3)],['Back',dealerPanel,'back']
  ],'Briar Motors');
 }
 const repair=v.active&&Crashes.damage();
 const available=all.some(id=>!v.owned[id]&&biz().jobs>=vehicles[id].jobs);
 localPanel('Briar Motors',dollars(profile.bank)+' · '+(vehicles[v.active]?.name||'On foot'),[
  repair&&['Repair '+vehicles[v.active].name+' · '+dollars(repair*2),()=>fitConfirm('Vehicle repair',repair*2,dealerPanel,()=>{
   if(Crashes.damage()!==repair||profile.bank<repair*2)return false;
   cash(-repair*2,'Briar Motors repair');Crashes.repair();return true;
  },'Restore full engine performance.')],
  available&&['Browse vehicles',()=>cars(false)],all.some(id=>v.owned[id])&&['Your garage',()=>cars(true)],
  v.owned.icecream&&['Business missions',()=>businessMissionPanel('icecream')],leaveLocal
 ]);
}
function localJobs(id,back){
 const van=id==='icecream',lot=cityLots.find(q=>q.id===id),state=businessMissionState();
 const owned=van?vehicleState().owned.icecream:cityState().lots[id];
 if(!owned)return play();
 const done=state.done[id]||0,list=businessMissions[id],next=list[done],job=state.active;
 const name=van?'Smuggling routes':lot.name;
 const actions=[];
 let info=done+'/'+list.length+' complete';
 if(job?.id===id){
  info+=' · '+job.name;
  if(job.vanRoute)actions.push(['Resume at van depot',()=>dispatchVan(job)]);
  else if(leadFor(job))actions.push(['Show destination',districtDirectory]);
  else if(job.ready<=now())actions.push(['Collect job payout',()=>completeBusinessMission(id)]);
  else info+=' · '+Math.ceil((job.ready-now())/1000)+'s left';
 }else if(job)info+=' · Finish '+job.name+' first';
 else if(next){
  info+=' · '+next[0]+' · '+dollars(next[1]);
  if(van)info+=' · '+vanRoutes[done].length+' stops<p>Move stolen cargo in the ice cream van. Heat +'+(4+done)+'</p>';
  else if(districtLeads[id]){
   const lead=districtLeads[id][done];
   info+='<section class="route-card"><small>'+districtStop(lead[0]).name+'</small><h3>'+lead[1]+'</h3>Heat +'+(3+done)+' · Optional second score +'+dollars(routeBonus({pay:next[1]}))+'</section>';
  }
  actions.push(['Start job',()=>startBusinessMission(id,done)]);
 }
 if(!job&&!van&&done===list.length){
  const i=(state.repeats?.[id]||0)%list.length;
  info+='<p>Repeat score · '+districtLeads[id][i][1]+' · '+dollars(list[i][1])+'</p>';
  actions.push(['Replay score',()=>startBusinessMission(id,i,true)]);
 }
 if(van&&vanIncome())actions.push(['Collect van income · '+dollars(vanIncome()),()=>{collectVanIncome();localJobs(id);}]);
 localPanel(name,info,[...actions,back?['Back',back,'back']:leaveLocal],'Mission board');
}
function localSafe(id,back=()=>propertyCounter(id)){
 const l=cityLots.find(q=>q.id===id);if(!l||!cityState().lots[id])return play();
 economyTick();
 const r=economyRec(id),m=businessEconomyMetrics(l,r),cost=390*(r.level+1),hire=125*(r.staff+1);
 localPanel(l.name,dollars(Math.floor(r.stash))+' / '+dollars(safeCapacity(r))+' saved · '+dollars(m.net)+'/min net · '+r.staff+'/3 staff · Income '+r.level+'/4',[
  r.stash>=1&&['Collect profit · '+dollars(Math.floor(r.stash)),()=>{
   if(r.stash<1)return;
   const amount=Math.floor(r.stash);r.stash-=amount;cash(amount,l.name+' safe profit');localSafe(id);
  }],
  r.staff<3&&['Hire staff · '+dollars(hire),()=>previewInvestment(l,r,'staff',hire,3)],
  r.level<4&&['Upgrade income · '+dollars(cost),()=>previewInvestment(l,r,'level',cost,4)],
  ['Business expansions',()=>expansionPanel(id,()=>localSafe(id,back))],
  ['View accounts',()=>localPanel(l.name,
    'Sales '+dollars(m.sales)+'/min · Costs '+dollars(m.costs)+'/min · Arrears '+dollars(r.arrears)+
    '<br>Demand '+Math.round(100*m.demand)+'% · Rival pressure: '+Math.round(m.rivals)+'/60'+
    (StreetLife.affected(living())?'<br>Street disturbance −20%':'')+
    '<br>'+m.pulse.label+' · changes in '+m.pulse.nextChange+' min.',
    [['Back',()=>localSafe(id),'back']],'Accounts')],
  ['Back',back,'back'],leaveLocal
 ],'Business safe');
}
function lotsDirectory(){
 const c=cityState();
 const rows=cityLots.slice().sort((a,b)=>(!!c.lots[b.id]-!!c.lots[a.id])||a.tier-b.tier||a.cost-b.cost);
 localPanel('Properties',dollars(profile.bank)+' available · Select a listing to inspect it.',[
  collectButton(lotsDirectory),
  ...rows.map(l=>[l.name+' · '+(c.lots[l.id]?dollars(Math.floor(economyRec(l.id).stash))+' safe · '+dollars(l.rent*c.lots[l.id])+'/min rent':l.tier>c.tier?'HQ tier '+l.tier:dollars(l.cost)),()=>propertyCounter(l.id,true)]),
  ['Jobs',businessMissionHub],leaveLocal
 ],'Corsones Consulting');
}

document.addEventListener('keydown',e=>{
 if(mode!=='menu'||$('modal').dataset.screen!=='local'||e.altKey||e.ctrlKey||e.metaKey)return;
 const buttons=[...$('buttons').children].filter(b=>!b.disabled);
 if(!buttons.length)return;
 if(e.key==='Escape'){
  const back=buttons.find(b=>b.dataset.action==='back');
  if(back){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)back.click();}
 }else if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();
  const i=buttons.indexOf(document.activeElement);
  buttons[(Math.max(i,0)+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
 }
});
