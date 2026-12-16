'use strict';

// A lead at the first counter unlocks a choice between closing now and a second stop.
const districtLeads = {
 cafe:[
  ['books','Deliver breakfast for the reading group','The barber’s first appointments are running long.','barber','Drop off the spare pastries'],
  ['pharmacy','Hand over the lunch boxes','The gallery staff missed the lunch cutoff.','gallery','Deliver the reserved sandwiches'],
  ['barber','Set up the block party coffee bar','The bookseller can lend a second urn.','books','Collect the spare urn'],
  ['gallery','Lay out the sponsor breakfast','A guest requested a list of ingredients.','books','Pick up printed menu cards'],
  ['books','Confirm the conference headcount','The pharmacy team is joining the afternoon session.','pharmacy','Collect the extra meal vouchers'],
  ['gallery','Sign the district catering agreement','A neighboring business wants a standing order.','barber','Confirm the weekly coffee delivery']
 ],
 laundry:[
  ['barber','Collect the linen bags','The curator also has linens ready for pickup.','gallery','Collect the exhibition tablecloths'],
  ['pharmacy','Deliver the pressed uniforms','The barber needs clean aprons before opening.','barber','Exchange the apron bundles'],
  ['gallery','Return the banquet linens','The bookshop is holding a second reception.','books','Deliver the spare runners'],
  ['books','Collect the resort laundry manifest','The client needs a sample of the finished work.','gallery','Present the sample set'],
  ['barber','Check the regional uniform order','The pharmacy added two new employees.','pharmacy','Register the extra uniforms'],
  ['pharmacy','Confirm the district pickup schedule','The bookseller can bind the final agreement.','books','Collect the signed contract']
 ],
 print:[
  ['gallery','Check the display sketch','The stand needs a narrower base.','books','Pick up the revised mounting guide'],
  ['books','Match the collector’s catalogue','The owner marked an unsigned miniature.','gallery','Confirm the artist’s initials'],
  ['barber','Reserve a fitting for the host','The host wants an invitation for every guest.','books','Collect the guest cards'],
  ['gallery','Verify the exchange receipt','The buyer requested a care kit.','pharmacy','Collect the polishing cloths'],
  ['pharmacy','Pick up protective gloves','The curator can supervise the inventory.','gallery','Obtain the signed inventory'],
  ['books','Review the gala guest book','A patron offered to sponsor the display.','barber','Confirm the sponsor’s pledge']
 ],
 studio:[
  ['pharmacy','Collect the sealed samples','The shop has room for trial packs.','barber','Arrange a trial display'],
  ['books','Trace the parcel receipt','A courier left the box with the curator.','gallery','Retrieve the missing box'],
  ['barber','Deliver the sample case','The barber wants another batch for Friday.','pharmacy','Reserve Friday’s stock'],
  ['pharmacy','Compare stock counts','The old supplier list is out of date.','books','Collect the new supplier directory'],
  ['gallery','Review the client’s gift order','Each package needs a handwritten card.','books','Pick up the stationery'],
  ['barber','Collect the unsold stock','The distributor agreed to an exchange.','pharmacy','Exchange the sealed cartons']
 ],
 tower:[
  ['barber','Book the opening night quartet','The band needs a poster for the door.','gallery','Approve the poster proof'],
  ['books','Collect the reservation list','The guest of honor was left off the list.','barber','Hand over a personal invitation'],
  ['gallery','Approve the lounge artwork','The artist is available for a talk.','books','Reserve a signing table'],
  ['books','Check the tournament draw','A local sponsor offered a prize.','gallery','Select a prize print'],
  ['pharmacy','Collect the reception supplies','A guest requested a last-minute appointment.','barber','Arrange the appointment'],
  ['gallery','Confirm the closing auction','The curator wants a permanent record.','books','Commission a bound catalogue']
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
function routeBrief(job){
 const lead=leadFor(job);
 return `<section class="route-card"><small>${job.extra?'FOLLOW-UP':'DISTRICT JOB'} / ${job.name}</small>
 <h3>${routeDescription(job)}</h3>
 <p>${job.extra?lead[2]:'Enter the shop and speak to the clerk. Take the base payout or make one extra stop for a bonus.'}</p>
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
  if((state.done[job.id]||0)!==job.i)return;
  economyTick();
  state.active=null;
  state.done[job.id]=job.i+1;
  const amount=job.pay+(extra?routeBonus(job):0),rep=L.frontRep;
  L.frontRep=Math.min(100,rep+(extra?2:1));
  cash(amount,'Business job: '+job.name+(extra?' / follow-up':''));
  const next=businessMissions[job.id][job.i+1];
  districtPin=next?job.id:null;
  panel('DISTRICT / JOB REPORT',job.name,
   `<div class="briefmeta"><strong>+${dollars(amount)}</strong><span>${extra?'FOLLOW-UP COMPLETE':'JOB COMPLETE'}</span></div>
   <p>Front reputation +${L.frontRep-rep} · Balance ${dollars(profile.bank)}</p>
   <p>${cityLots.find(l=>l.id===job.id).name} now earns <b>+${jobSalesBonus(job.id)}% sales</b> from completed jobs.</p>
   <p>${next?'Unlocked '+next[0]+' at '+cityLots.find(l=>l.id===job.id).name+'.':cityLots.find(l=>l.id===job.id).name+' · All six jobs complete.'}</p>`,
   [['Leave store',leaveDistrictInterior],['Visit counter',districtShopUse]]);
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
  `<p>${extra?'The paperwork is signed. Your full payment is ready.':lead[2]}</p>
  <p>Collect <b>${dollars(job.pay+(extra?routeBonus(job):0))}</b> and +${extra?2:1} reputation here.</p>`+
  (extra?'':`<section class="route-card"><small>OPTIONAL FOLLOW-UP</small><h3>${lead[4]}</h3><p>${districtStop(lead[3]).name} · ${dollars(job.pay+routeBonus(job))} total · +2 reputation. Payment moves to the next counter.</p></section>`),actions);
}

let districtPin=null;
function destination(){
 const job=biz().businessMissions?.active;
 if(job?.vanRoute)return vanTarget(job);
 const d=stopFor(job)||districtStop(districtPin);
 if(d)return {id:d.id,name:d.name,x:d.x,z:d.z-d.d/2-1.04};
 if(!districtPin)return null;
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
 if(job?.vanRoute)return vanDirections(job);
 if(ofloor)return 'Use the lift to reach the ground floor';
 if(districtInterior)return districtInterior===target.id?'E · '+(leadFor(job)?routeDescription(job):'Visit the counter'):'Leave the shop for '+target.name;
 if(!doorOpen&&cityDefenseArea(x,z))return 'E · Open the front door for '+target.name;
 if(driving){
  const path=districtTrail(target),metres=trailLength(path);
  return target.name+' · '+(!path.length?'Return to the road':metres<3?'G · Park and walk':Math.ceil(metres)+' m to parking');
 }
 const distance=trailLength(districtTrail(target))||Math.hypot(x-target.x,z-target.z);
 const instruction=distance<2.6?(driving?'G · Park':target.id==='home'?'E · Front door':'E · Interact'):Math.ceil(distance)+' m';
 return (leadFor(job)?job.name+' / ':'')+target.name+' · '+instruction;
}
function districtDirectory(group=""){
 const job=businessMissionState().active;
 const groups={
  'North County':Object.values(County.sites),
  'Shops':Briar.sites.filter(p=>['market','kiosk'].includes(p.kind)),
  'Services':districtBuildings.filter(d=>d.kind==='visit'),
  'Businesses':cityLots
 };
 const lookup={...Briar.byId,...County.sites};
 const recent=(profile.recentStops||[]).filter(id=>lookup[id]&&!['home','motors'].includes(id)).slice(0,2);
 const choices=groups[group]||[Briar.byId.home,Briar.byId.motors,...recent.map(id=>lookup[id])];
 function detail(p){
  const owned=cityState().lots[p.id];
  const status=p.id==='farm'?(profile.county?.beds?profile.county.plants.filter(p=>now()>=p.until).length+' ready':'$450'):p.id==='field'?'Aircraft sales':'';
  const tag=status|| (owned?dollars(businessBanked(p.id))+' rent ready':(!groups[group]&&recent.includes(p.id)?'Recent':''));
  return '<small>'+(tag?tag+' · ':'')+Math.ceil(Math.hypot(x-p.x,z-p.z))+' m</small>';
 }
 const pins=choices.map(p=>'<button data-pin="'+p.id+'">'+(p.id==='home'?'Headquarters':p.name)+detail(lookup[p.id])+'</button>').join('');
 const categories=groups[group]?'<button data-group="">Back</button>':Object.keys(groups).map(k=>'<button data-group="'+k+'">'+k+'</button>').join('');
 const actions=[['Return to game',()=>play()]];
 if(job?.vanRoute)actions.push(['Resume at van depot',()=>dispatchVan(job)]);
 if(leadFor(job)||job?.vanRoute)actions.push(['Cancel district job',()=>panel('DISTRICT / ROUTE','Cancel '+job.name+'?',
  '<p>No payment will be issued. Completed stages are safe and you can restart this job at the business.</p>',
  [['Keep job',districtDirectory],['Cancel job',()=>{
   if(businessMissionState().active===job){businessMissionState().active=null;save();}
   districtDirectory();
  }]])]);
 else if(districtPin)actions.push(['Clear marker',()=>{districtPin=null;play();}]);

 const county=group==='North County'||(!group&&(z<-48||County.sites[districtPin])&&!leadFor(job)&&!job?.vanRoute);
 panel('BRIAR / NAVIGATION',county?'North County':'District map',`<div class="district-guide">${county?countyMap():cityMap()}<div>
 ${job?.vanRoute?vanBrief(job):leadFor(job)?routeBrief(job):'<p>'+(groups[group]?group:'Choose a building or category')+'</p><div class="pin-grid">'+pins+categories+'</div>'}
 </div></div>`,actions);
 document.querySelectorAll('[data-group]').forEach(el=>el.onclick=()=>districtDirectory(el.dataset.group));
 $('modal').dataset.screen='directory';
 if(leadFor(job)||job?.vanRoute)return;
 function pin(id){
  districtPin=id;
  profile.recentStops=[id,...(profile.recentStops||[]).filter(q=>q!==id)].slice(0,4);
  save();play();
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
  el.onmouseenter=el.onfocus=()=>{heading.textContent=lookup[el.dataset.site].name;};
  el.onmouseleave=el.onblur=()=>{heading.textContent=original;};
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
  target={...target,x:front.x,z};
 }
 const clearance=driving?2.82:.31;
 const w=481,h=1089,key=(a,b)=>Math.round((a+60)*4)+w*Math.round((b+224)*4);
 const point=k=>[(k%w)/4-60,Math.floor(k/w)/4-224];
 if(districtField?.scene!==sol||districtField.id!==target.id||districtField.clearance!==clearance){
  const next=new Int32Array(w*h).fill(-1),queue=new Int32Array(w*h);
  for(const o of sol){
   const left=Math.max(0,Math.ceil((o.l+60-clearance)*4)),right=Math.min(w-1,Math.floor((o.r+60+clearance)*4));
   if(left>right)continue;
   for(let j=Math.max(0,Math.ceil((o.f+224-clearance)*4));j<=Math.min(h-1,Math.floor((o.k+224+clearance)*4));j++)next.fill(-2,j*w+left,j*w+right+1);
  }
  if(clearance>1)for(const [a,b,u,v] of pavements){
   const left=Math.max(0,Math.ceil((a-u+60-clearance)*4)),right=Math.min(w-1,Math.floor((a+u+60+clearance)*4));
   for(let j=Math.max(0,Math.ceil((b-v+224-clearance)*4));j<=Math.min(h-1,Math.floor((b+v+224+clearance)*4));j++)next.fill(-2,j*w+left,j*w+right+1);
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
  districtField={scene:sol,id:target.id,next,clearance};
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
function markDestination(ctx,X,Z){
 const d=destination();
 const path=districtTrail(d);
 const guide=$('routeCue');
 if(!path.length){
  const text=d?'Route unavailable':'Gold: you · Mint: destination';
  if(guide.textContent!==text)guide.textContent=text;
  if(guide.hasAttribute('style'))guide.removeAttribute('style');
  if(!d||districtInterior||ofloor)return;
 }
 if(path.length){
  const m=trailLength(path),[u,v]=path[Math.min(path.length-1,driving?24:12)];
  const bearing=Math.atan2(u-x,z-v)-yaw;
  const deg=Math.round(Math.atan2(Math.sin(bearing),Math.cos(bearing))*180/Math.PI);
  const here=m<(driving?3:1.6);
  const cue=here?(driving?(d.vanStop?'Serve':'Park'):'Arrived'):Math.abs(deg)>145?'Turn back':Math.abs(deg)<24?'Ahead':deg>0?'Right':'Left';
  const text=cue+' · '+Math.ceil(m)+' m';
  if(guide.textContent!==text)guide.textContent=text;
  const angle=(here?0:deg)+'deg';
  if(guide.style.getPropertyValue('--bearing')!==angle)guide.style.setProperty('--bearing',angle);
 }
 ctx.save();
 ctx.beginPath();ctx.moveTo(X(x),Z(z));
 for(const [a,b] of path)ctx.lineTo(X(a),Z(b));
 ctx.lineWidth=2;ctx.strokeStyle='#77f6e7';ctx.stroke();
 if(driving&&path.length&&!d.vanStop){
  const [u,v]=path.at(-1);
  ctx.beginPath();ctx.moveTo(X(u),Z(v));ctx.lineTo(X(d.x),Z(d.z));
  ctx.setLineDash([2,2]);ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#fff';ctx.fillRect(X(u)-2,Z(v)-2,4,4);
 }
 const a=X(d.x),b=Z(d.z);
 ctx.fillStyle='#77f6e7';ctx.strokeStyle='#0d272b';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.moveTo(a,b-6);ctx.lineTo(a+5,b);ctx.lineTo(a,b+6);ctx.lineTo(a-5,b);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
