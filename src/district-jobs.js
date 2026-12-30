'use strict';

// A lead at the first counter unlocks a choice between closing now and a second stop.
// First stop, crime, lead, second stop, follow-up, board title and fee. Keep save indices stable.
const districtLeads={
 cafe:[
  ["books", "Steal the banned first edition", "A collector will buy the margin notes separately.", "barber", "Fence the stolen notes", "Bootleg Press", 165],
  ["pharmacy", "Lift the mayor’s silver service", "The buyer wants a matched set.", "gallery", "Steal the missing tray", "Silver Spoon", 260],
  ["barber", "Take the bookie’s payments", "A second crew owes the house.", "books", "Collect the illegal wagers", "Coffee and Cash", 420],
  ["gallery", "Rig the charity auction", "A losing bidder wants a refund off the books.", "books", "Sell a forged receipt", "Opening Bid", 590],
  ["books", "Steal the private donor book", "The highest bidder wants an exclusive.", "pharmacy", "Sell the stolen list", "The Donor List", 820],
  ["gallery", "Collect protection money", "The crew has one last debt outstanding.", "barber", "Collect the final protection payment", "Union Square", 1080]
 ],
 laundry:[
  ["barber", "Steal the designer coats", "The auction house wants the whole collection.", "gallery", "Fence the stolen wardrobe", "Velvet Collar", 150],
  ["pharmacy", "Trade counterfeit uniforms", "A buyer wants fake championship jackets too.", "barber", "Deliver the knockoffs", "Blue Ribbon", 245],
  ["gallery", "Lift the silk exhibit", "A collector is looking for its original catalogue.", "books", "Sell the stolen silk", "Silk Road", 395],
  ["books", "Pocket the costume grant", "A producer is offering another cut.", "gallery", "Take the second kickback", "The Wardrobe Fund", 560],
  ["barber", "Steal the tailor’s designs", "The rival label pays for exclusivity.", "pharmacy", "Sell the stolen patterns", "Cut and Run", 790],
  ["pharmacy", "Sell counterfeit designer labels", "The printer has a second banned run.", "books", "Take the bootleg stock", "Ghost Label", 1050]
 ],
 print:[
  ["gallery", "Steal the sunstone brooch", "A collector wants the matching sketch.", "books", "Fence the stolen brooch", "Display Case Job", 260],
  ["books", "Lift the collector’s signet", "A rival wants the family seal.", "gallery", "Sell the stolen signet", "Private Collection", 440],
  ["barber", "Swap the stolen cufflinks", "A buyer wants the matching watch.", "books", "Trade the stolen watch", "Midnight Showcase", 680],
  ["gallery", "Fence the stolen sapphire", "There is a second buyer for the setting.", "pharmacy", "Sell the stolen setting", "Collector Exchange", 940],
  ["pharmacy", "Take the stolen heirlooms", "The curator has cash for the whole lot.", "gallery", "Fence the heirlooms", "Vault Night", 1300],
  ["books", "Steal the gala tiara", "An anonymous bidder wants the entire set.", "barber", "Sell the stolen crown jewels", "High Society Score", 1750]
 ],
 studio:[
  ["pharmacy", "Steal the banned moonbells", "A second florist wants a cutting.", "barber", "Sell the contraband blooms", "Night Bloom", 300],
  ["books", "Claim the stolen orchid shipment", "The collector is paying double for rare colors.", "gallery", "Fence the stolen orchids", "The Lost Parcel", 500],
  ["barber", "Sell banned glassvine", "A buyer wants the entire terrarium.", "pharmacy", "Trade the illicit collection", "Glass Garden", 760],
  ["pharmacy", "Lift the rare seed stock", "A broker wants the field journal too.", "books", "Sell the stolen journal", "Midnight Inventory", 1040],
  ["gallery", "Steal the protected star lilies", "A private garden has an open order.", "books", "Sell the banned lilies", "Private Reserve", 1420],
  ["barber", "Fence the stolen specimen case", "The old curator wants one last forbidden bloom.", "pharmacy", "Trade the banned sun rose", "The Last Conservatory", 1900]
 ],
 tower:[
  ["barber", "Take illegal bets on opening night", "The house has a second pool running.", "gallery", "Pick up the side bets", "Opening Night", 340],
  ["books", "Sell counterfeit club passes", "The guest list has another buyer.", "barber", "Sell the stolen guest list", "VIP Table", 560],
  ["gallery", "Collect a rigged raffle payout", "The host is offering a cut of the pot.", "books", "Pocket the host’s bribe", "House Rules", 820],
  ["books", "Rig the championship draw", "The promoter owes you a bonus.", "gallery", "Collect the kickback", "Fixed Odds", 1120],
  ["pharmacy", "Steal the high roller’s chips", "The cashier has a private buyer.", "barber", "Fence the stolen chips", "High Roller", 1500],
  ["gallery", "Take the underground casino pot", "A rival wants the house records.", "books", "Sell the stolen betting book", "The House Always Wins", 2050]
 ]
};
function jobSalesBonus(id){
 const count=biz().businessMissions?.done?.[id]||0;
 return districtLeads[id]?clamp(count,0,districtLeads[id].length)*2.5:0;
}
function districtStop(id){return districtBuildings.find(d=>d.id===id&&d.kind==='visit');}
function leadFor(job){return job?.route ? districtLeads[job.id]?.[job.i] : null;}
function stopFor(job){
 const lead=leadFor(job);
 return lead&&districtStop(lead[job.extra?3:0]);
}
function routeBonus(job){return Math.round(job.pay*.4/5)*5;}
function routeDescription(job){
 const lead=leadFor(job);
 return lead[job.extra?4:1]+' · '+stopFor(job).name;
}
function scoreHeat(job){return 3+job.i+(job.extra?4:0);}
function routeBrief(job){
 const lead=leadFor(job);
 return `<section class="route-card"><small>${job.extra?'FOLLOW-UP':'CREW JOB'} / ${job.name}</small>
 <h3>${routeDescription(job)}</h3>
 <p>${job.extra?lead[2]:'Meet the contact inside. Take your cut or chase the second score.'}</p>
 <b>${dollars(job.pay)} base · +${dollars(routeBonus(job))} bonus · +${job.extra?2:1} reputation</b></section>`;
}
function routeCounter(d){
 const job=businessMissionState().active;
 if(stopFor(job)!==d)return null;
 const lead=leadFor(job);
 const extra=job.extra;
 const valid=()=>businessMissionState().active===job&&job.extra===extra&&districtInterior===d.id&&hub&&!raid;
 const actions=[['Collect '+dollars(job.pay+(extra?routeBonus(job):0)),()=>{
  if(!valid())return;
  const state=businessMissionState(),L=living();
  if((state.done[job.id]||0)!==(job.repeat?6:job.i))return;
  economyTick();
  state.active=null;
  if(job.repeat){
   state.repeats??={};state.repeats[job.id]=(state.repeats[job.id]||0)+1;
  }else state.done[job.id]=job.i+1;
  L.heat=Math.min(100,L.heat+scoreHeat(job));
  const amount=job.pay+(extra?routeBonus(job):0),rep=L.frontRep;
  L.frontRep=Math.min(100,rep+(extra?2:1));
  cash(amount,'Crew job · '+job.name+(extra?' / follow-up':''));
  const next=!job.repeat&&businessMissions[job.id][job.i+1];
  const bonus=Math.round(amount*.5/5)*5,canBetray=!biz().getaway;
  let offered=true;
  const options=[['Leave store',leaveDistrictInterior],['Visit counter',districtShopUse]];
  if(canBetray)options.push(['Double-cross · +'+dollars(bonus),()=>{
   if(!offered||mode!=='menu'||districtInterior!==d.id)return;
   offered=false;StreetJobs.betray(d.id,bonus);
  }]);
  districtPin=next?job.id:null;
  panel('DISTRICT / JOB REPORT',job.name,
   `<div class="briefmeta"><strong>+${dollars(amount)}</strong><span>${extra?'FOLLOW-UP COMPLETE':'JOB COMPLETE'}</span></div>
   <p>Heat +${scoreHeat(job)} · Reputation +${L.frontRep-rep} · Balance ${dollars(profile.bank)}</p>
   <p>${cityLots.find(l=>l.id===job.id).name} now earns <b>+${jobSalesBonus(job.id)}% sales</b> from completed jobs.</p>
   <p>${next?'Unlocked '+next[0]+' at '+cityLots.find(l=>l.id===job.id).name+'.':cityLots.find(l=>l.id===job.id).name+' · All six jobs complete.'}</p>
   ${canBetray?'<aside class="betrayal"><b>Double-cross the crew · +'+dollars(bonus)+'</b><br>Police pursuit · 45 seconds · Heat +12. Clear the red zone to keep the bonus. Your cut is already banked.</aside>':''}`,
   options);
 }]];
 if(!extra)actions.push(['Take follow-up · +'+dollars(routeBonus(job)),()=>{
  if(!valid())return;
  job.extra=true;
  save();
  leaveDistrictInterior();
  fitToast('Follow-up accepted',routeDescription(job));
 }]);
 actions.push(['Back to counter',districtShopUse]);
 return ()=>panel('BRIAR DISTRICT / '+d.sign,lead[extra?4:1],
  `<p>${extra?'The buyer has the goods. Take your cut.':lead[2]}</p>
  <p>Collect <b>${dollars(job.pay+(extra?routeBonus(job):0))}</b> and +${extra?2:1} reputation here. Heat +${scoreHeat(job)}.</p>`+
  (extra?'':`<section class="route-card"><small>OPTIONAL FOLLOW-UP</small><h3>${lead[4]}</h3><p>${districtStop(lead[3]).name} · ${dollars(job.pay+routeBonus(job))} total · +2 reputation · Heat +${scoreHeat(job)+4}. Payment moves to the next counter.</p></section>`),actions);
}

let districtPin=null;
function destination(){
 const buyer=Rides.buyer();if(buyer)return buyer;
 const rush=StreetJobs.target();if(rush)return rush;
 const job=biz().businessMissions?.active;
 if(job?.crew)return Scores.target(job);
 if(job?.vanRoute)return vanTarget(job);
 const d=stopFor(job)||districtStop(districtPin);
 if(d)return {id:d.id,name:d.name,x:d.x,z:d.z-d.d/2-1.04};
 if(!districtPin)return Crew.navigation();
 if(districtPin===SkyPark.site.id)return {...SkyPark.site,z:SkyPark.site.z+1.5};
 if(CoralKeys.sites[districtPin])return CoralKeys.sites[districtPin];
 if(County.sites[districtPin])return County.sites[districtPin];
 const p=Briar.byId[districtPin];
 if(!p)return null;
 const dest=Briar.door(p);
 if(p.kind==='kiosk')dest.z=p.z-p.d/2+2.85;
 if(p.kind==='market'){dest.x=2.9;dest.z=22.02;}
 return dest;
}
function directionLabel(){
 const target=destination();
 if(!target)return '';
 const job=biz().businessMissions?.active;
 if(target.online)return target.name;
 if(target.buyer)return Rides.directions(target);
 if(target.rush){
  if(districtInterior)return 'Turn around · E at the exit';
  if(ofloor)return 'Take the lift down';
  return 'Handoff · '+target.name+' · '+Math.ceil(trailLength(districtTrail(target))||Math.hypot(x-target.x,z-target.z))+' m';
 }
 if(job?.crew)target.name=(job.phase+1)+"/3 · "+target.name+Scores.status(job);
 if(job?.vanRoute)return vanDirections(job);
 if(ofloor)return 'Use the lift to reach the ground floor';
 if(districtInterior)return districtInterior===target.id?'E · '+(leadFor(job)?routeDescription(job):'Visit the counter'):'Leave the shop for '+target.name;
 if(!doorOpen&&cityDefenseArea(x,z))return 'E · Open the front door for '+target.name;
 if(driving){
  const path=districtTrail(target),metres=trailLength(path);
  return target.name+' · '+(!path.length?'Return to the road':metres<3?'G · Park and walk':Math.ceil(metres)+' m to parking');
 }
 const distance=trailLength(districtTrail(target))||Math.hypot(x-target.x,z-target.z);
 const instruction=distance<2.6?(driving?'G · Park':target.id==='home'?(doorOpen?'Walk inside':'E · Open front door'):Briar.byId[target.id]?.kind==='row'?'Vault inside':'E · Interact'):Math.ceil(distance)+' m';
 return (leadFor(job)?job.name+' / ':'')+target.name+' · '+instruction;
}
function districtDirectory(group=""){
 const buyer=Rides.buyer();if(buyer)return Rides.saleMap(buyer);
 const rush=StreetJobs.target();
 if(rush){
  panel('BRIAR / RUSH','Handoff at '+rush.name,'<div class="district-guide">'+cityMap()+'<div><p>'+StreetJobs.prompt()+'</p><p>Follow the mint route. Hold the ring for 1.5 seconds on foot or brake inside it. The clock keeps running.</p></div></div>',[['Return to game',()=>play()]]);
  $('modal').dataset.screen='directory';return;
 }
 const job=businessMissionState().active;
 const groups={
  'North County':Object.values(County.sites),
  'Coral Keys':Object.values(CoralKeys.sites),
  'Shops':Briar.sites.filter(p=>['market','kiosk'].includes(p.kind)),
  'Services':districtBuildings.filter(d=>d.kind==='visit'),
  'Walk-in buildings':Briar.sites.filter(p=>p.kind==='row'),
  'Businesses':cityLots
 };
 const lookup={skypark:SkyPark.site,...Briar.byId,...County.sites,...CoralKeys.sites};
 const recent=(profile.recentStops||[]).filter(id=>lookup[id]&&!['home','motors','skypark'].includes(id)).slice(0,2);
 const choices=groups[group]||[Briar.byId.home,Briar.byId.motors,SkyPark.site,...recent.map(id=>lookup[id])];
 function detail(p){
  const owned=cityState().lots[p.id];
  const status=CoralKeys.sites[p.id]?(p.service||'Speedboats'):p.id==='farm'?(profile.county?.beds?profile.county.plants.filter(p=>now()>=p.until).length+' ready':'$450'):p.id==='field'?'Aircraft sales':p.id==='mill'||p.id==='depot'?'Ironwood jobs':'';
  const tag=p.kind==='row'?StreetJobs.vaultTag(p.id):status|| (owned?dollars(businessBanked(p.id))+' rent ready':(!groups[group]&&recent.includes(p.id)?'Recent':''));
  return '<small>'+(tag?tag+' · ':'')+Math.ceil(Math.hypot(x-p.x,z-p.z))+' m</small>';
 }
 const pins=choices.map(p=>'<button data-pin="'+p.id+'">'+(p.id==='home'?'Headquarters':p.name)+detail(lookup[p.id])+'</button>').join('');
 const categories=groups[group]?'<button data-group="">Back</button>':Object.keys(groups).map(k=>'<button data-group="'+k+'">'+k+'</button>').join('');
 const actions=[['Return to game',()=>play()]];
 if(!job)actions.push(['Crew scores',()=>Scores.board()]);
 if(job?.vanRoute)actions.push(['Resume at van depot',()=>dispatchVan(job)]);
 if(job?.crew||leadFor(job)||job?.vanRoute)actions.push(['Cancel district job',()=>panel('DISTRICT / ROUTE','Cancel '+job.name+'?',
  job.crew?'<p>Lose this run and its bonus. Restart from Crew scores.</p>':'<p>No payment will be issued. Completed stages are safe and you can restart this job at the business.</p>',
  [['Keep job',districtDirectory],['Cancel job',()=>{
   if(businessMissionState().active===job){businessMissionState().active=null;save();}
   districtDirectory();
  }]])]);
 else if(districtPin)actions.push(['Clear marker',()=>{districtPin=null;play();}]);

 const goal=destination();
 const coast=group==='Coral Keys'||job?.crew&&goal?.z>80||!group&&(CoralKeys.sites[districtPin]||z>80&&!districtPin||goal?.online&&goal.z>80)&&!job;
 const county=group==='North County'||(job?.crew&&Scores.target(job).z< -48)||(!group&&(z<-48||County.sites[districtPin])&&!job?.crew&&!leadFor(job)&&!job?.vanRoute);
 panel('BRIAR / NAVIGATION',coast?'Coral Keys':county?'North County':'District map',`<div class="district-guide">${coast?CoralKeys.map(goal):county?countyMap():cityMap()}<div>
 ${job?.crew?Scores.brief(job):job?.vanRoute?vanBrief(job):leadFor(job)?routeBrief(job):'<p>'+(groups[group]?group:'Choose a building or category')+'</p><div class="pin-grid">'+pins+categories+'</div>'}
 </div></div>`,actions);
 document.querySelectorAll('[data-group]').forEach(el=>el.onclick=()=>districtDirectory(el.dataset.group));
 $('modal').dataset.screen='directory';
 if(job?.crew||leadFor(job)||job?.vanRoute)return;
 function pin(id){
  districtPin=id;
  profile.recentStops=[id,...(profile.recentStops||[]).filter(q=>q!==id)].slice(0,4);
  save();play();
 }
 // Touch search spans both regions. The destination list uses the same pin
 // handler as the map, including recent stops and automatic return to play.
 if(TouchPad.enabled){
  const guide=$('text').querySelector('.district-guide'),list=guide.lastElementChild;
  guide.classList.add('place-picker');
  const title=$('title'),heading=list.querySelector('p'),grid=list.querySelector('.pin-grid');
  title.textContent=groups[group]?group:coast?'Coral Keys':county?'North County':'District map';
  heading.textContent=groups[group]?'Choose a stop':'Quick stops';
  const toggle=document.createElement('button');
  toggle.type='button';toggle.className='map-toggle';toggle.textContent='Map';
  title.append(toggle);
  const search=document.createElement('input');
  search.type='search';search.placeholder='Find a place';search.autocomplete='off';
  search.setAttribute('aria-label','Find a place');search.enterKeyHint='search';
  list.prepend(search);
  const matches=document.createElement('div');
  matches.className='pin-grid search-pins';matches.hidden=true;grid.after(matches);
  const names={strip:'plane helicopter airport',mangrove:'boat dock',beacon:'boat dock lighthouse',conch:'boat dock',home:'hq headquarters office',field:'airport planes helicopter',skypark:'parkour',motors:'car dealer garage',mart:'market groceries',farm:'growing crops'};
  const places=Object.values(lookup).map(p=>({
   p,terms:[p.name,p.id,names[p.id]||'',...Object.keys(groups).filter(k=>groups[k].some(q=>q.id===p.id))].join(' ').toLowerCase(),
   distance:Math.hypot(x-p.x,z-p.z)
  })).sort((a,b)=>a.distance-b.distance);
  const original=heading.textContent;
  search.oninput=()=>{
   const query=search.value.trim().toLowerCase(),words=query.split(/\s+/);
   grid.hidden=!!query;matches.hidden=!query;matches.replaceChildren();list.scrollTop=0;
   if(!query){heading.textContent=original;return;}
   for(const {p,terms} of places){
    if(!words.every(word=>terms.includes(word)))continue;
    const b=document.createElement('button');b.type='button';b.dataset.pin=p.id;
    b.textContent=p.id==='home'?'Headquarters':p.name;
    b.insertAdjacentHTML('beforeend',detail(p));b.onclick=()=>pin(p.id);matches.append(b);
   }
   const n=matches.childElementCount;
   heading.textContent=n?n+' nearby match'+(n===1?'':'es'):'No matches · Try another name';
  };
  search.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault();
    if(matches.childElementCount===1)matches.firstElementChild.click();
    else search.blur();
   }else if(e.key==='Escape'){search.value='';search.oninput();search.blur();}
  };
  toggle.onclick=()=>{
   const map=guide.classList.toggle('show-map');
   toggle.textContent=map?'Places':'Map';
   toggle.setAttribute('aria-pressed',String(map));
  };
  if(groups[group])grid.prepend(grid.querySelector('[data-group]'));
  else{
   const label=document.createElement('strong');label.textContent='Browse by category';
   grid.querySelector('[data-group]').before(label);
  }
  grid.querySelectorAll('[data-group]').forEach(b=>b.textContent=b.dataset.group?b.dataset.group+' ›':'‹ All places');
 }
 document.querySelectorAll('[data-pin]').forEach(el=>{
  el.setAttribute('aria-label',el.firstChild.textContent);
  el.setAttribute('aria-description',el.querySelector('small').textContent);
  el.onclick=()=>pin(el.dataset.pin);
  const site=document.querySelector('[data-site="'+el.dataset.pin+'"]');
  if(site){
   el.onmouseenter=el.onfocus=()=>site.classList.add('highlight');
   el.onmouseleave=el.onblur=()=>site.classList.remove('highlight');
  }
 });
 document.querySelectorAll('[data-site]').forEach(el=>{
  el.setAttribute('tabindex','0');el.setAttribute('role','button');
  const heading=document.querySelector('.district-guide>div>p'),original=heading.textContent;
  if(!TouchPad.enabled)el.onmouseenter=el.onfocus=()=>{heading.textContent=lookup[el.dataset.site].name;};
  if(!TouchPad.enabled)el.onmouseleave=el.onblur=()=>{heading.textContent=original;};
  el.onclick=()=>pin(el.dataset.site);
  el.onkeydown=e=>{
   if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();pin(el.dataset.site);}
  };
 });
}
document.addEventListener('keydown',e=>{
 if(mode!=='menu'||$('modal').dataset.screen!=='directory'||!['KeyM','Escape'].includes(e.code))return;
 e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)play();
});

// Build the walkable grid once per scene. A reverse search lets the player stray
// from the route without repeating a path search every frame.
let districtField=null;
function trailLength(path){
 return path.length?(path.length-1)*.25+Math.hypot(x-path[0][0],z-path[0][1]):0;
}
function districtTrail(target){
 if(!target||districtInterior||ofloor)return [];
 if(!doorOpen&&cityDefenseArea(x,z))target={id:'lobby',x:.95,z:4.8};
 // Route to the road facing the entrance, then guide the last few metres on foot.
 if(driving&&!target.vanStop){
  const site=Briar.byId[target.id];
  const front=site?Briar.door(site):target;
  const z=target.road??Briar.south.reduce((best,v)=>Math.abs(front.z-v)<Math.abs(front.z-best)?v:best);
  target={...target,x:CoralKeys.sites[target.id]?(target.parkX??18):front.x,z};
 }
 const clearance=driving?2.82:.31;
 // Keep turn-by-turn routes on roads until the driver deliberately leaves them.
 const offStreet=driving&&z>=-48&&pavements.some(([a,b,u,v])=>Math.abs(x-a)<u+1.6&&Math.abs(z-b)<v+1.6);
 const crossCountry=offStreet||driving&&z< -48&&roadMargins.some(([a,b,u,v])=>Math.abs(x-a)<u&&Math.abs(z-b)<v);
 const west=x< -58||target.x< -58?188:60,w=(west+60)*4+1,h=2553,key=(a,b)=>Math.round((a+west)*4)+w*Math.round((b+320)*4);
 const point=k=>[(k%w)/4-west,Math.floor(k/w)/4-320];
 if(districtField?.west!==west||districtField.scene!==sol||districtField.id!==target.id||districtField.goal!==key(target.x,target.z)||districtField.clearance!==clearance||districtField.crossCountry!==crossCountry||districtField.offStreet!==offStreet){
  const next=new Int32Array(w*h).fill(-1),queue=new Int32Array(w*h);
  for(const o of sol){
   const left=Math.max(0,Math.ceil((o.l+west-clearance)*4)),right=Math.min(w-1,Math.floor((o.r+west+clearance)*4));
   if(left>right)continue;
   for(let j=Math.max(0,Math.ceil((o.f+320-clearance)*4));j<=Math.min(h-1,Math.floor((o.k+320+clearance)*4));j++)next.fill(-2,j*w+left,j*w+right+1);
  }
  if(clearance>1)for(const [a,b,u,v] of (offStreet?roadMargins:crossCountry?pavements:pavements.concat(roadMargins))){
   const left=Math.max(0,Math.ceil((a-u+west-clearance)*4)),right=Math.min(w-1,Math.floor((a+u+west+clearance)*4));
   for(let j=Math.max(0,Math.ceil((b-v+320-clearance)*4));j<=Math.min(h-1,Math.floor((b+v+320+clearance)*4));j++)next.fill(-2,j*w+left,j*w+right+1);
  }
  let tail=0;
  for(let r=0;r<=5&&!tail;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
   const k=key(target.x,target.z)+dx+w*dz;
   if(next[k]===-1){queue[tail++]=k;next[k]=k;}
  }
  for(let i=0;i<tail;i++){
   const k=queue[i];
   for(const j of [k-w,k+w,k-1,k+1]){
    if(next[j]!==-1||j%w===0||j%w===w-1)continue;
    queue[tail++]=j;next[j]=k;
   }
  }
  districtField={west,scene:sol,id:target.id,goal:key(target.x,target.z),next,clearance,crossCountry,offStreet};
 }
 const {next}=districtField;
 const start=key(x,z);
 let k=start;
 if(!(next[k]>=0)){
  // The car may be hugging a curb outside the conservative turning clearance.
  let best=Infinity;
  const r=driving?12:1;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
   const d=i*i+j*j,cell=start+i+j*w;
   if(d<best&&next[cell]>=0){best=d;k=cell;}
  }
 }
 if(districtField.start===k)return districtField.path;
 const path=[];
 districtField.start=k;districtField.path=path;
 while(next[k]>=0){
  path.push(point(k));
  if(next[k]===k)break;
  k=next[k];
 }
 return path;
}
// The trail has one point per quarter metre. Ignore short lateral steps
// leading from the lane to the route, then look for the first real corner.
function drivingCue(path,d,m){
 if(!driving||County.air||Crew.passenger||!path.length)return null;
 const speed=Math.max(0,driveSpeed);
 const through=d.gate||d.online&&!d.station;
 const radius=d.gate?3.9:d.vanStop?2.35:3;
 const distance=d.buyer||d.vanStop?Math.hypot(x-d.x,z-d.z):m;
 const stopping=speed*.42+speed*speed/(roughGround(x,z)?16:28);
 if(d.gate&&distance<12)return {text:'Drive through',angle:0};
 if(!through&&speed>.45&&distance<stopping+radius&&m<stopping+radius+3){
  return {text:'Brake · '+Math.ceil(distance)+' m',angle:0,brake:true};
 }
 if(distance<=radius&&m<radius+2){
  const action=d.buyer?(Patrol.wanted?'Lose police':'Sell'):d.vanStop?'Trade':d.rush?'Handoff':through?'Regroup':'Park';
  return {text:action,angle:0};
 }
 const limit=Math.min(path.length-1,Math.ceil(4*Math.max(19,3*speed)));
 let start=0,dx=0,dz=0;
 for(let i=1;i<=limit;i++){
  const u=path[i][0]-path[i-1][0],v=path[i][1]-path[i-1][1];
  if(u===dx&&v===dz)continue;
  if(i>1&&i-start>=9&&i+7<path.length){
   const [a,b]=path[i+7],corner=path[i-1];
   const cross=dx*(b-corner[1])-dz*(a-corner[0]);
   if(Math.abs(cross)>.36&&dx*Math.sin(yaw)-dz*Math.cos(yaw)>.18){
    const metres=Math.ceil(Math.hypot(x-path[0][0],z-path[0][1])+(i-1)*.25);
    const side=cross>0?'Right':'Left';
    return {text:side+' in '+metres+' m',angle:cross>0?90:-90,corner};
   }
  }
  start=i;dx=u;dz=v;
 }
 return null;
}
function roadArrows(){
 if(!driving||County.air||Crew.passenger||keys.has('KeyB')||driveSpeed<-.08)return;
 const d=destination();
 if(!d)return;
 const path=districtTrail(d);
 if(path.length<17)return;
 const cue=drivingCue(path,d,trailLength(path));
 // Anchor the spacing to the destination so arrows stay put as the car advances.
 for(let i=path.length-9;i>=12;i-=24){
  if(i>144)continue;
  const [a,b]=path[i],before=path[i-5],after=path[i+5];
  const u=after[0]-before[0],v=after[1]-before[1],len=Math.hypot(u,v);
  if(!len||Math.hypot(a-x,b-z)<3)continue;
  const color=cue?.brake?'#ff9966':d.gate||cue?.corner&&Math.hypot(a-cue.corner[0],b-cue.corner[1])<4?'#ffcf58':'#78f5d6';
  const fx=u/len,fz=v/len;
  for(const side of [-1,1]){
   atlasBeam([a+.39*fx,.071,b+.39*fz],[a-.33*fx-side*.55*fz,.071,b-.33*fz+side*.55*fx],.105,color,6);
  }
 }
}
function markDestination(ctx,X,Z){
 const d=destination();
 const path=districtTrail(d);
 const guide=$('routeCue');
 if(!path.length){
  const text=d?'Route unavailable':Patrol.wanted?'Patrol radar':TouchPad.enabled?'':'Gold: you · Mint: destination';
  if(guide.textContent!==text)guide.textContent=text;
  if(guide.hasAttribute('style'))guide.removeAttribute('style');
  if(!d||districtInterior||ofloor)return;
 }
 if(path.length){
  const m=trailLength(path),[u,v]=path[Math.min(path.length-1,driving?24:12)];
  const bearing=Math.atan2(u-x,z-v)-yaw;
  const deg=Math.round(Math.atan2(Math.sin(bearing),Math.cos(bearing))*180/Math.PI);
  const here=m<(driving?3:1.6);
  const cue=here&&d.station?(driving?'Park':'Hold Use'):here&&d.online?'Regroup':here&&d.gate?'Drive through':here&&d.buyer?'Buyer':here&&d.rush?'Handoff':here?(driving?(d.vanStop?'Trade':'Park'):'Arrived'):Math.abs(deg)>145?'Turn back':Math.abs(deg)<24?'Ahead':deg>0?'Right':'Left';
  const upcoming=drivingCue(path,d,m);
  const text=upcoming?.text||cue+' · '+Math.ceil(m)+' m';
  if(upcoming?.corner){
   const [a,b]=upcoming.corner;
   ctx.save();ctx.beginPath();ctx.arc(X(a),Z(b),4,0,Math.PI*2);ctx.strokeStyle='#ffcf58';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  if(guide.textContent!==text)guide.textContent=text;
  const angle=(upcoming?.angle??(here?0:deg))+'deg';
  if(guide.style.getPropertyValue('--bearing')!==angle)guide.style.setProperty('--bearing',angle);
 }
 ctx.save();
 ctx.beginPath();ctx.moveTo(X(x),Z(z));
 for(const [a,b] of path)ctx.lineTo(X(a),Z(b));
 ctx.lineWidth=2;ctx.strokeStyle='#77f6e7';ctx.stroke();
 if(driving&&path.length&&!d.vanStop&&!d.rush&&!d.buyer){
  const [u,v]=path.at(-1);
  ctx.beginPath();ctx.moveTo(X(u),Z(v));ctx.lineTo(X(d.x),Z(d.z));
  ctx.setLineDash([2,2]);ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#fff';ctx.fillRect(X(u)-2,Z(v)-2,4,4);
 }
 const [a,b,far]=mapAnchor(ctx.canvas.width,X(x),Z(z),X(d.x),Z(d.z),9);
 if(far){
  ctx.translate(a,b);ctx.rotate(Math.atan2(Z(d.z)-Z(z),X(d.x)-X(x)));
  ctx.fillStyle='#77f6e7';ctx.strokeStyle='#08262d';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-5,5);ctx.lineTo(-2,0);ctx.lineTo(-5,-5);ctx.closePath();
  ctx.fill();ctx.stroke();ctx.restore();return;
 }
 ctx.fillStyle='#77f6e7';ctx.strokeStyle='#0d272b';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.moveTo(a,b-6);ctx.lineTo(a+5,b);ctx.lineTo(a,b+6);ctx.lineTo(a-5,b);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
