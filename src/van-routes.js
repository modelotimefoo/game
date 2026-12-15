'use strict';

const vanStops=[
 {name:'East Broad Park',x:25,z:13},
 {name:'Foundry Terrace',x:25,z:23},
 {name:'Festival Green',x:17,z:29},
 {name:'South Promenade',x:8,z:29},
 {name:'Briar Stadium shuttle',x:1,z:29}
].map((p,i)=>({...p,id:'van-'+i,vanStop:true}));
const vanRoutes=[[0],[0,1],[1,2],[0,2,3],[1,3,4],[0,1,2,3,4]];
const vanFlavors=['Vanilla','Strawberry','Chocolate','Mint'];
function vanTarget(job){return vanStops[vanRoutes[job.i][job.stop]];}
function vanOrder(job){
 const count=2+Math.floor(job.i/2);
 let seed=(job.orderSeed+job.stop*113)>>>0;
 return Array.from({length:count},()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return vanFlavors[seed>>>30];
 });
}
function vanBrief(job){
 const names=vanRoutes[job.i].map((id,i)=>i<job.stop?'✓ '+vanStops[id].name:vanStops[id].name);
 return `<section class="route-card"><small>ICE CREAM VAN · STOP ${job.stop+1} / ${names.length}</small>
 <h3>${job.name}</h3><p>${names.join(' → ')}</p>
 <p>Drive into the mint ring, brake with Space and press E. Build each order from the bottom up. A correct first attempt earns a $25 tip.</p>
 <b>${dollars(job.pay)} route fee · ${dollars(job.tips)} tips earned</b></section>`;
}
function confirmVanRoute(i,name,pay){
 const job={id:'icecream',route:true,vanRoute:true,i,name,pay,stop:0,tips:0,orderSeed:Math.floor(Math.random()*4294967296)};
 panel('BRIAR MOTORS / DISPATCH',name,vanBrief(job)+'<p>Start at the East Broad depot in your ice cream van. Each completed route adds $90 per minute to mobile vending income.</p>',
  [['Start at depot',()=>{
   const state=businessMissionState();
   if(state.active||(state.done.icecream||0)!==i||!vehicleState().owned.icecream||!hub||raid||survival)return;
   state.active=job;
   dispatchVan(job);
  }],['Back to routes',()=>businessMissionPanel('icecream')]]);
}
function dispatchVan(job){
 if(!hub||raid||survival||businessMissionState().active!==job||!vehicleState().owned.icecream)return;
 vehicleState().active='icecream';
 districtPin=null;districtInterior=null;ofloor=0;carry=null;
 x=25;z=5;yaw=Math.PI;pitch=0;height=STAND_EYE;land();
 driveSpeed=driveWheel=0;driving=true;job.travel=0;
 officeBuild();save();play();notice('Drive to the mint ring and brake with Space.');
 fitToast(job.name,'Follow the mint line. Space to brake · E to serve');
}
function vanDirections(job){
 const d=vanTarget(job);
 if(!driving||vehicleState().active!=='icecream')return 'M · Resume at van depot';
 const distance=Math.hypot(x-d.x,z-d.z);
 const hint=distance>2.35?Math.ceil(distance)+' m':Math.abs(driveSpeed)>.45?'Space · Brake':(job.travel||0)<3?'Drive through the ring':'E · Serve';
 return (job.stop+1)+'/'+vanRoutes[job.i].length+' · '+d.name+' · '+hint;
}
function vanMarker(){
 const job=biz().businessMissions?.active;
 if(!job?.vanRoute)return;
 const p=vanTarget(job);
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16;
  box(p.x+2.35*Math.cos(a),.09,p.z+2.35*Math.sin(a),.22,.055,.22,'#77f6e7',6);
 }
 const h=3.45+.13*Math.sin(3*t);
 for(let i=-3;i<=3;i++)box(p.x+i*.13,h+Math.abs(i)*.12,p.z,.15,.15,.15,'#ffda83',6);
}
function serveVan(){
 const job=businessMissionState().active;
 if(!job?.vanRoute||vehicleState().active!=='icecream')return notice('Press G to park before interacting.');
 const stop=job.stop,d=vanTarget(job);
 if(Math.hypot(x-d.x,z-d.z)>2.35||(job.travel||0)<3)return notice('Drive the van into the marked stop.');
 if(Math.abs(driveSpeed)>.45)return notice('Hold Space to stop before serving.');
 driveSpeed=driveWheel=0;
 const order=vanOrder(job),scoops=[];
 function ticket(message=''){
  const index=scoops.length;
  panel('VAN / '+d.name,'Build the order',
   `<div class="route-card"><small>BOTTOM TO TOP · ${job.missed?'BASE PAY':'$25 TIP AVAILABLE'}</small>
    <h3>${order.join(' → ')}</h3><p>${message||'Choose scoop '+(index+1)+' of '+order.length+'.'}</p>
    <div class="scoop-row">${order.map((_,i)=>`<span class="flavor-${vanFlavors.indexOf(scoops[i])}">${scoops[i]||i+1}</span>`).join('')}</div></div>`,
   [...vanFlavors.map(flavor=>[flavor,()=>{
    if(businessMissionState().active!==job||job.stop!==stop||index!==scoops.length)return;
    if(flavor!==order[index]){
     job.missed=true;save();scoops.length=0;
     return ticket('Try again from the bottom. The route fee is safe.');
    }
    scoops.push(flavor);
    if(scoops.length<order.length)return ticket();
    finishVanStop(job,stop);
   }]),['Back to driving',()=>play()]]);
  $('modal').dataset.screen='vending';
  $('screenLabel').textContent='EAST BROAD / SERVICE WINDOW';
  vanFlavors.forEach((_,i)=>$('buttons').children[i].classList.add('flavor-'+i));
 }
 ticket();
}
function finishVanStop(job,stop){
 const state=businessMissionState();
 if(state.active!==job||job.stop!==stop||(state.done.icecream||0)!==job.i)return;
 const tip=job.missed?0:25;
 job.tips+=tip;
 job.stop++;job.travel=0;job.missed=false;
 if(job.stop<vanRoutes[job.i].length){
  save();play();fitToast(tip?'Perfect order · +$25':'Order served','Next stop · '+vanTarget(job).name);
  return;
 }
 const v=vehicleState(),banked=vanIncome();
 state.active=null;
 state.done.icecream=job.i+1;
 v.vanLevel=Math.max(v.vanLevel,job.i+1);
 v.vanPayout=Math.floor(now()/60000);
 const total=job.pay+job.tips;
 cash(total+banked,'Van: '+job.name+(banked?' + vending':''));
 driving=false;driveSpeed=0;
 panel('VAN / ROUTE REPORT',job.name,
  `<div class="briefmeta"><strong>+${dollars(total+banked)}</strong><span>LEVEL ${v.vanLevel} / 6</span></div>
   <p>${dollars(job.pay)} fee · ${dollars(job.tips)} tips · ${dollars(banked)} prior vending income</p>
   <p>Mobile vending now earns ${dollars(90*v.vanLevel)}/min. Collect from Briar Motors before the 12-minute cap.</p>`,
  [['Van routes',()=>businessMissionPanel('icecream')],['Return to street',()=>play()]]);
}

// Painted service lane through East Broad and along the promenade.
function vanRoad(){
 floor(25,16,3.8,29.8,19,'#465359',.018);
 floor(12,29,22.3,3.8,19,'#465359',.019);
 for(let i=3;i<27;i+=3){
  box(25,.028,i,.08,.012,1.14,'#e3d8ae',6);
  if(i<23)box(i,.029,29,1.14,.012,.08,'#e3d8ae',6);
 }
 for(let i=0;i<vanStops.length;i++){
  const p=vanStops[i],side=i<2;
  for(const j of [-1,1]){
   box(p.x+(side?1.71:j*1.55),.045,p.z+(side?j*1.55:1.71),side?.46:.09,.02,side?.09:.46,'#f5d294',6);
  }
  const a=p.x+(side?2.02:0),b=p.z+(side?0:2.02);
  box(a,1,b,.065,2,.065,'#495759',4);
  box(a,1.85,b,.51,.51,.13,'#ffcf95',6);
  box(a,1.86,b,.29,.29,.16,'#386a66',4);
 }
}
function vanTrim(){
 const cream='#ffefc4',mint='#5bb6ab',pink='#e58084';
 for(const side of [-1,1]){
  box(side*.786,1.28,.31,.045,.68,1.84,'#324b52',4);
  box(side*.82,.94,.31,.18,.042,1.98,cream,6);
  box(side*.83,.81,0,.04,.12,3.02,mint);
  for(let i=0;i<9;i++)box(side*.83,1.62,-.54+i*.213,.26,.12,.214,i%2?cream:pink);
 }
 box(0,1.733,.40,1.56,.055,2.2,cream);
 box(0,1.15,1.535,1.55,.67,.06,mint);
 for(const side of [-1,1])box(side*.35,1.22,1.575,.57,.36,.04,'#24434d',4);
 for(let i=0;i<9;i++)box(-.68+i*.17,1.59,1.57,.171,.16,.10,i%2?cream:pink);
 box(0,.82,1.57,1.56,.081,.05,pink);
 atlasLathe(0,.36,[[1.75,.06],[2.12,.23]],'#c78649',4,12);
 atlasLathe(0,.36,[[2.10,.23],[2.2,.27],[2.32,.22],[2.38,.07],[2.39,0]],pink,6,12);
}
