'use strict';
const Patrol=(()=>{
 let units=[],delay=0,remaining=0,level=0,contact=0;
 function clear(){units=[];delay=remaining=level=contact=0;}
 function report(severity){
  if(!hub||raid||survival)return;
  level=Math.min(3,Math.max(severity,level+1));
  remaining=16+level*6;
  if(!units.length&&!delay)delay=2;
 }
 function spawn(){
  const points=streetNPCs.flatMap(n=>n.route).map(([a,b])=>({x:a,z:b,d:Math.hypot(x-a,z-b)}))
   .filter(p=>p.d>7&&!blocked(p.x,p.z,.31)&&!trafficAt(p.x,p.z,.35)&&
    !streetNPCs.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<.8)&&!units.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<3))
   .sort((a,b)=>a.d-b.d);
  if(points.length)units.push({...points[0],plan:0,angle:0});
 }
 function tick(dt){
  if(!level)return;
  if(!hub||raid||survival){clear();return;}
  if(districtInterior||ofloor||cityDefenseArea(x,z)||nearMart()||kioskHere()){contact=0;return;}
  remaining-=dt;
  if(remaining<=0){clear();notice('Patrol stood down');return;}
  delay-=dt;
  if(delay<=0&&units.length<level){spawn();delay=1.5;}
  let near=false;
  for(const n of units){
   const d=Math.hypot(n.x-x,n.z-z);
   const clearLine=walkLine(n.x,n.z,x,z);
   n.walk=false;
   if(clearLine&&d<(driving?3.4:1.38)){
    n.angle=Math.atan2(x-n.x,n.z-z);near=true;continue;
   }
   n.plan-=dt;
   if(clearLine)n.path=[[x,z]];
   else if(!n.path||n.plan<=0){n.path=StreetLife.route(n,x,z);n.plan=1.15;}
   while(n.path.length>1&&Math.hypot(n.x-n.path[0][0],n.z-n.path[0][1])<.24)n.path.shift();
   const [a,b]=n.path[0];
   const direction=Math.atan2(a-n.x,n.z-b);
   for(const turn of [0,.69,-.69,1.33,-1.33]){
    const ang=direction+turn,s=dt*(3.15+level*.32);
    const X=n.x+s*Math.sin(ang),Z=n.z-s*Math.cos(ang);
    if(blocked(X,Z,.27)||trafficAt(X,Z,.35)||cityDefenseArea(X,Z)||
       [...units,...streetNPCs].some(q=>q!==n&&Math.hypot(q.x-X,q.z-Z)<.64))continue;
    n.x=X;n.z=Z;n.angle=ang;n.walk=true;break;
   }
  }
  contact=near?contact+dt:0;
  if(contact>=2){
   const fine=Math.min(profile.bank,level*45);
   Scores.forfeit();biz().getaway=null;biz().escapeChain=0;driveSpeed=0;
   const L=living();L.heat=Math.max(0,L.heat-6);
   clear();if(fine)cash(-fine,'District citation');else save();
   notice('Citation · '+dollars(fine)+' fine');
  }
 }
 function mesh(){
  if(!hub||raid||survival||districtInterior||ofloor)return;
  for(const [i,n] of units.entries()){
   const o=castMember(i+2,'#203b59','patrol');
   o.index=6+i;o.hat=['cap','Cap','#182d43'];o.pants[2]='#172938';o.officer=true;
   avatarRig(n.x,n.z,briarGround(n.x,n.z),n.angle,n.walk?'run':'guard',t+i,o);
   box(n.x,2.15+.04*Math.sin(t*4),n.z,.19,.065,.19,Math.sin(t*10)>0?'#6bafff':'#fb656b',6);
  }
 }
 function map(g,X,Z){
  for(const n of units){
   g.fillStyle=Math.sin(t*10)>0?'#79bdff':'#ff7875';g.beginPath();g.arc(X(n.x),Z(n.z),4,0,Math.PI*2);g.fill();
  }
 }
 function label(){
  if(!level||!hub||raid||survival)return '';
  return contact?'PATROL  /  Citation in '+Math.ceil(2-contact)+'s':
   'PATROL  '+('★'.repeat(level))+'  /  '+(units.length?Math.ceil(remaining)+'s':'Responding');
 }
 return {report,tick,mesh,map,label,clear,get units(){return units;}};
})();
const Tour=(()=>{
 let step=-1,origin,oldPin,view;
 const cards=['Move with WASD. Use the mouse to look around.','Press B to switch camera views.',
  'Face the front door by the phone. Press E to open it.','Walk through the front door onto Briar Street.',
  'Press M. Choose Shops, then Milepost Market.','Follow the mint line to the market counter. Press E to interact.'];
 function start(){
  enterOffice();oldPin=districtPin;origin=[x,z];step=0;view=avatarMode;
  yaw=Math.atan2(.95-x,z-5.47);pitch=-.07;
 }
 function end(){if(step>=0)districtPin=oldPin;step=-1;}
 function counter(kind){
  if(step!==5||kind!=='mart')return;
  end();biz().tourComplete=true;save();notice('Tour complete · Return to the office phone for contracts');
 }
 function update(){
  const el=$('tourCard'),p=$('patrolCard');
  p.textContent=mode==='play'?Patrol.label():'';p.hidden=!p.textContent;
  el.hidden=true;
  if(step<0)return;
  if(!hub||!session||raid||survival){end();return;}
  if(mode!=='play')return;
  if(step===0&&Math.hypot(x-origin[0],z-origin[1])>1){step++;view=avatarMode;}
  if(step===1&&view!==avatarMode)step++;
  if(step===2&&doorOpen)step++;
  if(step===3&&z>5.95)step++;
  if(step>=4)step=districtPin==='mart'?5:4;
  el.hidden=false;el.textContent='BRIAR TOUR  '+(step+1)+'/6  ·  '+cards[step]+'   [T] End';
 }
 return {start,end,counter,update};
})();
