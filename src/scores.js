'use strict';

const Scores=(()=>{
 // Keep indices stable for saved routes.
 const plans=[
  ['Borrowed Light','print','gallery','print',520,'Claim the forged gems','Swap the exhibition stones','Fence the originals'],
  ['The Bookie','cafe','books','print',690,'Take the betting slips','Steal the payoff list','Collect the protection money'],
  ['Night Bloom','studio','barber','cafe',830,'Collect the banned orchids','Trade for the stolen trophy','Sell the trophy'],
  ['Velvet Rope','tower','pharmacy','studio',980,'Take the counterfeit passes','Steal the VIP cases','Sell the contraband'],
  ['The House Cut','print','books','tower',1150,'Pick up the stolen crown','Lift the certificate','Rig the private auction']
 ];
 const owned=p=>cityState().lots[p[1]]&&cityState().lots[p[3]];
 const target=q=>Briar.door(Briar.byId[plans[q.i][1+q.phase]]);
 const task=q=>plans[q.i][5+q.phase];
 const seconds=q=>q.deadline&&!q.busted?Math.max(0,Math.ceil((q.deadline-now())/1000)):0;
 const bonus=q=>Math.round(q.pay*.5);
 const status=q=>!q.deadline?'':seconds(q)?' · +'+dollars(bonus(q))+' / '+seconds(q)+'s':' · Base pay only';
 function brief(q){
  return '<section class="route-card"><small>'+q.name+' · '+(q.phase+1)+'/3</small><h3>'+task(q)+'</h3>'+target(q).name+' · '+dollars(q.pay)+status(q)+'</section>';
 }
 function board(){
  const state=businessMissionState();
  if(state.active)return districtDirectory();
  const actions=plans.map((p,i)=>owned(p)&&[p[0]+' · '+dollars(p[4])+(state.scores?.[i]?' / Replay':''),()=>{
   if(state.active||!owned(p)||!hub||raid||survival)return;
   const q=state.active={id:'crew',crew:true,route:true,name:p[0],pay:p[4],phase:0,i};
   districtPin=null;save();play();notice(task(q)+' · '+target(q).name);
  }]).filter(Boolean);
  const next=plans.find(p=>!owned(p));
  const need=next&&[...new Set([next[1],next[3]])].filter(id=>!cityState().lots[id]).map(id=>Briar.byId[id].name).join(' and ');
  localPanel('Crew scores','Three stops · Optional timed bonus'+(need?'<br>Own '+need+' to unlock '+next[0]:''),[...actions,['Map',districtDirectory,'back']]);
 }
 function action(id){
  const state=businessMissionState(),q=state.active;
  if(!q?.crew||target(q).id!==id)return false;
  const phase=q.phase,d=target(q);
  function valid(){
   return hub&&!raid&&!survival&&!driving&&!ofloor&&state.active===q&&q.phase===phase&&
    (phase===1?districtInterior===id:!districtInterior&&cityState().lots[id]&&Math.hypot(x-d.x,z-d.z)<3);
  }
  function advance(hot){
   if(!valid())return;
   if(phase===2){
    const total=q.pay+(seconds(q)?bonus(q):0);
    state.active=null;state.scores??={};state.scores[q.i]=(state.scores[q.i]||0)+1;
    cash(total,'Crew score · '+q.name);save();play();notice(q.name+' · '+dollars(total));return;
   }
   q.phase++;
   if(hot){q.deadline=now()+60000;Patrol.report(2);heat(8);}
   else if(phase===1)heat(3);
   save();if(phase===1)leaveDistrictInterior();else play();
   notice(task(q)+' · '+target(q).name+status(q));
  }
  return [task(q)+status(q),()=>{
   if(!valid())return;
   if(phase!==1)return advance(false);
   localPanel(q.name,'Finish at '+Briar.byId[plans[q.i][3]].name+'. A citation or timeout costs the bonus.',[
    ['Standard · '+dollars(q.pay),()=>advance(false)],
    ['High stakes · +'+dollars(bonus(q))+' / 60s / Patrol',()=>advance(true),'danger'],
    ['Back',neighborhoodCounter,'back']
   ]);
  }];
 }
 function resume(){
  const q=biz().businessMissions?.active;
  if(q?.crew&&seconds(q)&&!Patrol.label())Patrol.report(2);
 }
 function forfeit(){
  const q=biz().businessMissions?.active;
  if(q?.crew&&q.deadline)q.busted=true;
 }
 return {target,brief,board,action,status,resume,forfeit};
})();
