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
 const distance=Math.hypot(x-target.x,z-target.z);
 const instruction=distance<2.6?(driving?'G · Park':target.id==='home'?'E · Front door':'E · Interact'):Math.ceil(distance)+' m';
 return (leadFor(job)?job.name+' / ':'')+target.name+' · '+instruction;
}
function districtDirectory(group=""){
 const job=businessMissionState().active;
 const groups={
  'Shops':Briar.sites.filter(p=>['market','kiosk'].includes(p.kind)),
  'Services':districtBuildings.filter(d=>d.kind==='visit'),
  'Businesses':cityLots
 };
 const choices=groups[group]||[Briar.byId.home,Briar.byId.motors];
 const pins=choices.map(p=>'<button data-pin="'+p.id+'">'+(p.id==='home'?'Headquarters':p.name)+'</button>').join('');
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

 panel('BRIAR DISTRICT / NAVIGATION','District map',`<div class="district-guide">${cityMap()}<div>
 ${job?.vanRoute?vanBrief(job):leadFor(job)?routeBrief(job):'<p>'+(groups[group]?group:'Mark a destination')+'</p><div class="pin-grid">'+pins+categories+'</div>'}
 </div></div>`,actions);
 document.querySelectorAll('[data-group]').forEach(el=>el.onclick=()=>districtDirectory(el.dataset.group));
 document.querySelectorAll('[data-pin]').forEach(el=>el.onclick=()=>{districtPin=el.dataset.pin;play();});
}

// Build the walkable grid once per scene. A reverse search lets the player stray
// from the route without repeating a path search every frame.
let districtField=null;
function districtTrail(target){
 if(!target||districtInterior||ofloor)return [];
 if(!doorOpen&&cityDefenseArea(x,z))target={id:'lobby',x:.95,z:4.8};
 const clearance=target.vanStop&&driving?2.82:.31;
 const w=481,h=385,key=(a,b)=>Math.round((a+60)*4)+w*Math.round((b+48)*4);
 const point=k=>[(k%w)/4-60,Math.floor(k/w)/4-48];
 if(districtField?.scene!==sol||districtField.id!==target.id||districtField.clearance!==clearance){
  const next=new Int32Array(w*h).fill(-1),queue=new Int32Array(w*h);
  for(const o of sol){
   const left=Math.max(0,Math.ceil((o.l+60-clearance)*4)),right=Math.min(w-1,Math.floor((o.r+60+clearance)*4));
   if(left>right)continue;
   for(let j=Math.max(0,Math.ceil((o.f+48-clearance)*4));j<=Math.min(h-1,Math.floor((o.k+48+clearance)*4));j++)next.fill(-2,j*w+left,j*w+right+1);
  }
  if(clearance>1)for(const [a,b,u,v] of pavements){
   const left=Math.max(0,Math.ceil((a-u+60-clearance)*4)),right=Math.min(w-1,Math.floor((a+u+60+clearance)*4));
   for(let j=Math.max(0,Math.ceil((b-v+48-clearance)*4));j<=Math.min(h-1,Math.floor((b+v+48+clearance)*4));j++)next.fill(-2,j*w+left,j*w+right+1);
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
 let k=key(x,z);
 if(!(next[k]>=0))k=[k-1,k+1,k-w,k+w].find(j=>next[j]>=0);
 const path=[];
 while(next[k]>=0){
  path.push(point(k));
  if(next[k]===k)break;
  k=next[k];
 }
 return path;
}
function markDestination(ctx,X,Z){
 const d=destination();
 if(!d||districtInterior||ofloor)return;
 const path=districtTrail(d);
 ctx.save();
 ctx.beginPath();ctx.moveTo(X(x),Z(z));
 for(const [a,b] of path)ctx.lineTo(X(a),Z(b));
 ctx.lineWidth=2;ctx.strokeStyle='#77f6e7';ctx.stroke();
 const a=X(d.x),b=Z(d.z);
 ctx.fillStyle='#77f6e7';ctx.strokeStyle='#0d272b';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.moveTo(a,b-6);ctx.lineTo(a+5,b);ctx.lineTo(a,b+6);ctx.lineTo(a-5,b);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
