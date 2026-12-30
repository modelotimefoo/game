'use strict';
const StreetLife=(()=>{
 const wounds=new Map();
 let last=-10,retaliated=-10,quiet=-10,incident=0;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const outside=()=>hub&&!raid&&!survival&&!ofloor&&!districtInterior&&!driving&&!cityDefenseArea(x,z)&&!nearMart()&&!kioskHere();
 function reset(){wounds.clear();last=retaliated=quiet=-10;incident=0;streetNPCs=[];}
 function target(police=false){
  let best=null,score=1.93;
  for(const n of police?[...streetNPCs,...Patrol.units]:streetNPCs){
   if(n.dead||t<n.downUntil)continue;
   const d=distance(n,{x,z}),dot=((n.x-x)*Math.sin(yaw)-(n.z-z)*Math.cos(yaw))/d;
   if(d<1.85&&dot>.56&&d+.4*(1-dot)<score&&walkLine(x,z,n.x,n.z)){
    score=d+.4*(1-dot);best=n;
   }
  }
  return best;
 }
 function move(n,dx,dz,len,steer=true){
  const D=Math.hypot(dx,dz)||1;
  for(const angle of steer?[0,.63,-.63,1.22,-1.22,1.62,-1.62]:[0]){
   const a=Math.atan2(dz,dx)+angle,u=Math.cos(a),v=Math.sin(a);
   const X=n.x+u*Math.min(len,D),Z=n.z+v*Math.min(len,D);
   if((Z>80?X< -180||X>36||Z>316||CoralKeys.depth(X,Z)>0:Math.abs(X)>58||Z>78||Z< -317)||blocked(X,Z,.25)||trafficAt(X,Z,.29)||
    Math.hypot(X-x,Z-z)<.65||cityDefenseArea(X,Z)||
    streetNPCs.some(o=>!o.dead&&o!==n&&Math.hypot(X-o.x,Z-o.z)<.59))continue;
   n.x=X;n.z=Z;n.fx=u;n.fz=v;return true;
  }
  return false;
 }
 function greet(){
  if(!outside())return;
  const n=target(),L=living();
  if(!n)return notice('Face a nearby pedestrian to say hello');
  if(n.mood||affected(L))return notice('Let the street settle down first');
  const id=streetNPCs.indexOf(n),name=n.person?.[0]||'Neighbor';
  if(L.greetingDay!==L.day){L.greetingDay=L.day;L.greetings=[];}
  StreetNet.take(n);n.fx=x-n.x;n.fz=z-n.z;n.pause=1.65;n.hello=t+1.55;
  Dispatch.local((L.greetings.includes(id)?'farewell':'greeting')+(id%2?'M':'F'),n,Math.floor(id/2));
  if(L.greetings.includes(id))return notice(name+' · See you around!');
  L.greetings.push(id);
  if(L.greetings.length<=3){
   frontRep(1);
   notice(name+' · I’ll put in a good word.  /  Reputation +1');
  }else{save();notice(name+' · Good to see you in Briar!');}
 }
 function shove(){
  if(!outside()||t-last<.72)return;
  last=t;Motion.swish();
  const victim=target(true);
  if(victim)Motion.thump(victim);
  if(Patrol.units.includes(victim))return Patrol.hurt(victim,false);
  if(!victim){notice('No one in reach');return;}
  const fresh=t>=quiet;
  if(fresh)incident++;
  const crowd=streetNPCs.filter(n=>!n.dead&&distance(n,victim)<27).sort((a,b)=>distance(a,victim)-distance(b,victim));
  const brave=crowd.filter(n=>n!==victim&&distance(n,{x,z})<14&&walkLine(n.x,n.z,x,z));
  let defenders=crowd.filter(n=>n.mood==='defend').length;
  for(const n of crowd){
   StreetNet.take(n);
   if(!n.home)n.home=[n.x,n.z];
   if(n.incident!==incident||n.mood==='return'){
    const challenge=defenders<Math.min(2,Math.floor(crowd.length/4))&&brave.includes(n);
    if(challenge)defenders++;
    n.mood=challenge?'defend':'flee';n.incident=incident;
    n.swing=0;n.next=t+.85;n.alarm=t+.16+.09*Math.abs(Math.sin(n.phase));
    n.until=t+6+Math.abs(Math.cos(n.phase))*3;
   }
  }
  if(t<victim.followUp)victim.downUntil=t+3.2;
  victim.followUp=t+2.5;
  victim.mood='flee';victim.stun=t+.43;victim.until=t+8;victim.swing=0;
  for(let i=0;i<5;i++)if(!move(victim,victim.x-x,victim.z-z,.09,false))break;
  Patrol.report(1);quiet=t+9;
  const L=living();
  L.streetUntil=cityMinute(L)+30;
  if(fresh)frontRep(-1);
  heat(fresh?5:2,(victim.person?.[0]||'Resident')+' shoved · '+(fresh?'Reputation −1 · ':'')+'Demand −20%');
  tactile('fabric',null,.9);
 }
 function scatter(X,Z){
  for(const n of streetNPCs){
   if(n.dead||Math.hypot(n.x-X,n.z-Z)>27)continue;
   StreetNet.take(n);n.home??=[n.x,n.z];n.mood='flee';n.swing=0;n.waiting=false;
   n.alarm=t+.08;n.until=t+9;
  }
 }
 function residents(){
  if(!hub||raid||survival||ofloor)return [];
  const list=[];
  function add(key,X,Z){if(!Falls.dead(key))list.push({key,x:X,z:Z});}
  if(districtInterior){
   const d=districtStop(districtInterior),front=d.z-d.d/2;
   add(d.id,d.x-.65,front+3.68);add('guest-'+d.id,d.x+1.92,front+2.04);
  }else{
   list.push(...streetNPCs.filter(n=>!n.dead),...Patrol.units);
   for(const k of kiosks)add(k.id,k.x,k.front+5.1);
   add('mart',2.9,24.16);
   if(walkInSeller)list.push(walkInSeller);
  }
  return list;
 }
 function injured(n,damage=100,impulse){
  if(n.dead||Falls.dead(n.key||n))return;
  if(Patrol.units.includes(n))return Patrol.hurt(n,true,damage,impulse);
  StreetNet.take(n);Patrol.report(3);scatter(n.x,n.z);
  const health=(n.key?wounds.get(n.key)??35:n.vital??35)-damage;
  const index=streetNPCs.indexOf(n);
  Dispatch.local((health>0?'damage':'death')+(index>=0&&index%2===0?'F':'M'),n);
  if(n.key)wounds.set(n.key,health);else n.vital=Math.max(0,health);
  if(health>0){n.stun=t+.34;return;}
  Falls.fall(n.key||n,impulse);
  n.dead=true;n.mood=null;n.swing=0;
  if(n===walkInSeller)walkInSeller=null;
  if(n.key==='mart')clerkVoice('shot');
  const L=living();L.streetUntil=cityMinute(L)+45;
  L.frontRep=Math.max(0,L.frontRep-4);
  heat(16,(n.person?.[0]||'Resident')+' down · Reputation −4');
 }
 function back(n){
  n.mood='return';n.swing=0;
  n.path=route(n,...n.home);n.checkAt=t+1.2;n.checkX=n.x;n.checkZ=n.z;n.detour=false;
 }
 // Search a half-metre walking grid only when returning around a corner.
 function route(n,a,b,detour=false){
  if(!detour&&walkLine(n.x,n.z,a,b))return [[a,b]];
  const west=n.z>80?188:60,W=(west+60)*2+1,at=(X,Z)=>Math.round((X+west)*2)+W*Math.round(Z*2+640);
  const start=at(n.x,n.z),goal=at(a,b),q=[start],prev=new Map([[start,-1]]);
  for(let i=0;i<q.length&&i<12000;i++){
   const p=q[i];
   if(p===goal){
    const path=[[a,b]];
    for(let j=p;j!==start;j=prev.get(j))path.push([j%W/2-west,Math.floor(j/W)/2-320]);
    return path.reverse();
   }
   for(const j of [p+1,p-1,p+W,p-W]){
    if(prev.has(j))continue;
    const X=j%W/2-west,Z=Math.floor(j/W)/2-320;
    if((Z>80?X< -180||X>36||Z>316||CoralKeys.depth(X,Z)>0:Math.abs(X)>58||Z>78||Z< -317)||blocked(X,Z,.26)||cityDefenseArea(X,Z))continue;
    if(detour&&j!==goal&&(trafficAt(X,Z,.48)||Math.hypot(x-X,z-Z)<.72||
      streetNPCs.some(o=>!o.dead&&o!==n&&Math.hypot(o.x-X,o.z-Z)<.67)))continue;
    prev.set(j,p);q.push(j);
   }
  }
  return [[a,b]];
 }
 function react(n,dt){
  if(n.dead)return true;
  if(!n.mood)return false;
  if(t<n.downUntil)return true;
  const d=distance(n,{x,z});
  if(n.mood!=='return'&&(t>n.until||!outside()))back(n);
  if(n.mood==='return'){
   if(t>n.checkAt){
    if(Math.hypot(n.x-n.checkX,n.z-n.checkZ)<.69){
     const [a,b]=n.route[n.i];
     const [u,v]=n.route[1-n.i];
     const steps=Math.ceil(Math.hypot(a-u,b-v));
     const options=Array.from({length:steps+1},(_,k)=>[u+(a-u)*k/steps,v+(b-v)*k/steps]);
     const valid=options.filter(([X,Z])=>Math.hypot(X-x,Z-z)>1.4&&!blocked(X,Z,.3)&&!trafficAt(X,Z,.5)&&
      !streetNPCs.some(o=>!o.dead&&o!==n&&Math.hypot(X-o.x,Z-o.z)<1.1));
     const dist=([X,Z])=>Math.hypot(X-n.x,Z-n.z);
     if(valid.length)n.home=valid.sort((p,q)=>dist(p)-dist(q))[0];
     n.path=route(n,...n.home,true);n.detour=true;
    }
    n.checkAt=t+1.2;n.checkX=n.x;n.checkZ=n.z;
   }
   // Skip grid points once a direct line to a later waypoint opens up.
   if(!n.detour)for(let i=n.path.length-1;i>0;i--){
    if(walkLine(n.x,n.z,...n.path[i])){n.path.splice(0,i);break;}
   }
   const [X,Z]=n.path[0];
   if(Math.hypot(X-n.x,Z-n.z)<(n.path.length>1?.34:walkLine(n.x,n.z,...n.route[n.i])?.55:.10)){
    n.path.shift();
    if(!n.path.length){n.home=null;n.mood=null;n.pause=.6;}
   }else move(n,X-n.x,Z-n.z,dt*1.46);
   return true;
  }
  if(t<n.stun||t<n.alarm)return true;
  if(n.mood==='flee'){
   n.waiting=d>19||!move(n,n.x-x,n.z-z,dt*(3.45+.4*Math.sin(n.phase)));
  }else{
   if(d>15||inSmoke(n.x,n.z,x,z)||!walkLine(n.x,n.z,x,z)){back(n);return true;}
   n.fx=(x-n.x)/d;n.fz=(z-n.z)/d;
   if(d>1.32&&!n.swing)move(n,x-n.x,z-n.z,dt*3.2);
   if(!n.swing&&d<1.51&&t>=n.next)n.swing=t+.44;
   if(n.swing&&t>=n.swing){
    if(d<1.75&&t-retaliated>1.35){
     CombatHUD.incoming(n);Motion.thump(n);const absorbed=Math.min(armor,4);armor-=absorbed;Motion.armorBreak(absorbed);hp=Math.max(1,hp-8+absorbed);retaliated=t;flash=.45;
     notice('Pushed back · '+hp+' health · Step away to disengage');
     for(let j=0;j<4;j++){
      const X=x+n.fx*.1,Z=z+n.fz*.1;
      if(!playerClear(X,Z))break;
      x=X;z=Z;
     }
    }
    n.next=t+1.55;n.swing=0;
   }
  }
  return true;
 }
 function pose(n){
  if(n.dead)return 'down';
  if(n.mirror)return n.mirror.pose;
  if(t<n.stun)return 'stagger';
  if(t<n.downUntil)return 'down';
  if(n.mood==='defend')return n.swing||distance(n,{x,z})<1.6?'guard':'run';
  if(n.mood==='flee')return t<n.alarm||n.waiting?'guard':'flee';
  if(n.mood==='return')return 'walk';
  if(t<n.hello)return 'greet';
  return n.pause>0?'idle':'walk';
 }
 function reach(){if(survival?.city)return Blackout.reach();return hub&&!driving&&t>=last&&t-last<.45?Math.sin((t-last)*Math.PI/.45):0;}
 function affected(L){return Math.max(0,Math.ceil((L.streetUntil||0)-cityMinute(L)));}
 function status(){
  const e=$('streetStatus');
  e.hidden=true;
  if(mode!=='play')return;
  const escape=StreetJobs.prompt();
  e.classList.toggle("getaway",!!escape);
  if(escape){e.hidden=false;e.textContent=escape;return;}
  if(!outside())return;
  const defenders=streetNPCs.filter(n=>n.mood==='defend');
  const nearby=target(),duration=affected(living());
  const msg=defenders.some(n=>n.swing)?'MOVE AWAY  /  Incoming shove':defenders.length?
   'CONFRONTATION  /  '+defenders.length+' pursuing · '+hp+' HP':nearby?
   (nearby.person?.[0]||'Resident')+(duration?'  /  H Shove':'  /  J Greet · H Shove'):duration?'Street disturbance · −20% demand for '+duration+' game min':'';
  if(msg){e.hidden=false;e.textContent=msg;}
 }
 return {canShove:()=>outside()&&!!target(true),route,reset,scatter,residents,injured,greet,shove,react,pose,reach,affected,status};
})();
