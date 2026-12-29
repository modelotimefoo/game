'use strict';

const Scores=(()=>{
 // Keep indices stable for saved routes.
 const plans=[
  ['Borrowed Light','print','gallery','print',520,'Claim the forged gems','Swap the exhibition stones','Fence the originals'],
  ['The Bookie','cafe','books','print',690,'Take the betting slips','Steal the payoff list','Collect the protection money'],
  ['Night Bloom','studio','barber','cafe',830,'Collect the banned orchids','Trade for the stolen trophy','Sell the trophy'],
  ['Velvet Rope','tower','pharmacy','studio',980,'Take the counterfeit passes','Steal the VIP cases','Sell the contraband'],
  ['The House Cut','print','books','tower',1150,'Pick up the stolen crown','Lift the certificate','Rig the private auction'],
  ['Red Harvest','field','barn','field',365,'Take the forged manifest','Steal the orchid shipment','Load the getaway plane'],
  ['Cold Freight','farm','hangar','farm',410,'Collect the stolen keys','Lift the sealed flight case','Fence the missing cargo'],
  ['Afterimage','farm','gallery','field',590,'Pick up the replica','Switch the paintings','Sell the original at Northwind'],
  ['Night Shift','mill','freight','depot',540,'Steal the mill access badge','Lift the sealed payroll case','Fence the payroll at the depot'],
  ['False Manifest','depot','millVault','field',680,'Take the forged waybill','Steal the mill ledger','Sell the records at Northwind'],
  ['Dead Reckoning','wrecker','nets','strip',1100,'Take the forged salvage order','Steal the dockmaster’s case','Hand the case to the pilot'],
  ['Lights Out','conch','lantern','wrecker',960,'Collect the stolen radio','Lift the lighthouse ledger','Sell the ledger at the yard'],
  ['Salt Flats','mangrove','apron','beacon',1020,'Take the counterfeit claim ticket','Steal the air freight','Fence the cargo at Beacon']
 ];
 const cargo={
  ...CoralKeys.caches,
  barn:{id:'barn',name:'Orchard Vale barn',x:-32.75,z:-114,road:-100},
  hangar:{id:'hangar',name:'Northwind hangar',x:38.25,z:-186,road:-170},
  freight:{id:'freight',name:'Sorting hall',x:-.5,z:-279,road:-292},
  millVault:{id:'millVault',name:'Mill floor',x:-33,z:-258,road:-244}
 };
 const north=p=>!!County.sites[p[1]];
 const coast=p=>!!CoralKeys.sites[p[1]];
 const owned=p=>coast(p)||north(p)||cityState().lots[p[1]]&&cityState().lots[p[3]];
 function target(q){
  const id=plans[q.i][1+q.phase],point=cargo[id]||County.sites[id]||CoralKeys.sites[id];
  return point?{...point}:Briar.door(Briar.byId[id]);
 }
 function activeCargo(){
  const q=profile.business?.businessMissions?.active;
  return q?.crew&&q.phase===1&&!survival&&!raid&&hub?cargo[plans[q.i][2]]:null;
 }
 function countyAction(id){
  const q=biz().businessMissions?.active;
  if(q?.crew)return action(id);
  if(q)return false;
  return ['County jobs',()=>board(true)];
 }
 const task=q=>plans[q.i][5+q.phase];
 const seconds=q=>q.deadline&&!q.busted?Math.max(0,Math.ceil((q.deadline-now())/1000)):0;
 const bonus=q=>Math.round(q.pay*.5);
 const status=q=>!q.deadline?'':seconds(q)?' · +'+dollars(bonus(q))+' / '+seconds(q)+'s':' · Base pay only';
 function brief(q){
  return '<section class="route-card"><small>'+q.name+' · '+(q.phase+1)+'/3</small><h3>'+task(q)+'</h3>'+target(q).name+' · '+dollars(q.pay)+status(q)+'</section>';
 }
 function islandBoard(){return board('keys');}
 function islandAction(){
  if(biz().businessMissions?.active)return false;
  return ['Island scores',islandBoard];
 }
 function board(county=false){
  const state=businessMissionState();
  if(state.active)return districtDirectory();
  const keys=county==='keys';
  const actions=plans.map((p,i)=>(keys?coast(p):!coast(p)&&north(p)===county)&&owned(p)&&[p[0]+(keys?' · '+CoralKeys.sites[p[1]].name+' / ':county?' · '+County.sites[p[1]].name+' / ':' · ')+dollars(p[4])+(state.scores?.[i]?' / Replay':''),()=>{
   if(state.active||!owned(p)||!hub||raid||survival)return;
   const q=state.active={id:'crew',crew:true,route:true,name:p[0],pay:p[4],phase:0,i};
   districtPin=null;save();play();notice(task(q)+' · '+target(q).name);
  }]).filter(Boolean);
  if(keys)return localPanel('Island scores','Pick up a getaway car at the first stop. Steal the case on foot and deliver it across the Keys. Choose a 60-second pursuit at the case for 50% extra.',[...actions,['Map',()=>districtDirectory('Coral Keys'),'back'],leaveLocal],'CORAL KEYS');
  if(county)return localPanel('North County jobs','Three stops · No property required<br>Choose a 60-second police chase at the pickup for 50% extra.',
   [...actions,['Map',districtDirectory,'back'],leaveLocal],'CREW SCORES');
  actions.push(islandAction(),['North County jobs',()=>board(true)]);
  const next=plans.find(p=>!owned(p));
  const need=next&&[...new Set([next[1],next[3]])].filter(id=>!cityState().lots[id]).map(id=>Briar.byId[id].name).join(' and ');
  localPanel('Crew scores','Three stops · Optional timed bonus'+(need?'<br>Own '+need+' to unlock '+next[0]:''),[...actions,['Map',districtDirectory,'back']]);
 }
 function action(id){
  const state=businessMissionState(),q=state.active;
  if(!q?.crew||target(q).id!==id)return false;
  const phase=q.phase,d=target(q),rural=County.sites[id]||cargo[id]||CoralKeys.sites[id];
  function valid(){
   if(!hub||raid||survival||driving||ofloor||state.active!==q||q.phase!==phase)return false;
   if(rural)return !districtInterior&&Math.hypot(x-d.x,z-d.z)<(cargo[id]?2.1:2.8)&&walkLine(x,z,d.x,d.z);
   return phase===1?districtInterior===id:!districtInterior&&cityState().lots[id]&&Math.hypot(x-d.x,z-d.z)<3;
  }
  function advance(hot){
   if(!valid())return;
   if(phase===2){
    const total=q.pay+(seconds(q)?bonus(q):0);
    state.active=null;state.scores??={};state.scores[q.i]=(state.scores[q.i]||0)+1;
    if(rural){animateAction('handoff',.64);tactile('cash');}
    cash(total,'Crew score · '+q.name);save();play();notice(q.name+' · '+dollars(total));return;
   }
   if(phase===0&&rural)Rides.stage(d);
   q.phase++;
   if(hot){q.deadline=now()+60000;Patrol.report(2);heat(8);}
   else if(phase===1)heat(3);
   if(rural){animateAction('pickup',.62);tactile('pack');}
   save();if(phase===1&&!rural)leaveDistrictInterior();else play();
   notice(task(q)+' · '+target(q).name+status(q)+(phase===0&&rural?' · G for the car by the road':''));
  }
  return [task(q)+status(q),()=>{
   if(!valid())return;
   if(phase!==1)return advance(false);
   localPanel(q.name,'Finish at '+target({...q,phase:2}).name+'. A citation or timeout costs the bonus.',[
    ['Standard · '+dollars(q.pay),()=>advance(false)],
    ['High stakes · +'+dollars(bonus(q))+' / 60s / Patrol',()=>advance(true),'danger'],
    ['Back',rural?()=>play():neighborhoodCounter,'back']
   ]);
  }];
 }
 function resume(){
  const q=biz().businessMissions?.active;
  if(q?.crew&&q.phase>0&&coast(plans[q.i]))Rides.stage(CoralKeys.sites[plans[q.i][1]]);
  if(q?.crew&&q.phase>0&&north(plans[q.i]))Rides.stage(County.sites[plans[q.i][1]]);
  if(q?.crew&&seconds(q)&&!Patrol.label())Patrol.report(2);
 }
 function forfeit(){
  const q=biz().businessMissions?.active;
  if(q?.crew&&q.deadline)q.busted=true;
 }
 return {islandAction,activeCargo,countyAction,target,brief,board,action,status,resume,forfeit};
})();
