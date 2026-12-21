'use strict';
const StreetNet=(()=>{
 const remote=new Map(),requests=[],losses=[];
 const poses=['idle','walk','flee','guard','run','stagger','greet','down','dead'];
 let serial=0,nextCrowd=0,roster=null;
 const cm=v=>Math.round(v*100);
 const heading=a=>cm(Math.atan2(Math.sin(a),Math.cos(a)));
 function police(level,units,car){
  const squad=units.map(n=>[n.id,cm(n.x),cm(n.z),heading(n.angle),cm(n.speed),cm(n.stride),t<n.stun?2:+!!n.reaching,n.vital??35]);
  if(car)squad.push([-1,cm(car.x),cm(car.z),heading(car.yaw),cm(car.speed),0,+!!car.braking,0]);
  return {stars:level,squad};
 }
 function send(data,now){
  if(data.p[6]&&data.p[7])Object.assign(data,Patrol.snapshot());
  if(requests.length)data.assist=requests[0];
  if(losses.length)data.loss=losses.splice(0,4);
  if(!data.p[6])return;
  if(roster!==streetNPCs[0]){roster=streetNPCs[0];data.refresh=true;}
  if(now<nextCrowd)return;
  nextCrowd=now+210;
  const rows=[];
  for(const n of streetNPCs){
   if(n.streetId===undefined||n.mirror||n.sentDead||!n.take&&Math.hypot(x-n.x,z-n.z)>49)continue;
   const pose=n.dead?8:Math.max(0,poses.indexOf(StreetLife.pose(n)));
   rows.push([n.streetId,cm(n.x),cm(n.z),heading(Math.atan2(n.fx,-n.fz)),pose,n.i,+!!n.take,n.vital??35]);
   n.take=false;if(n.dead)n.sentDead=true;
  }
  if(rows.length)data.crowd=rows;
 }
 function take(n){
  if(!Crew.city||n.streetId===undefined)return;
  n.mirror=null;n.take=true;nextCrowd=0;
 }
 function crowd(rows,owner){
  if(!rows)return;
  const now=performance.now();
  for(const [key,a,b,angle,pose,i,take,vital] of rows){
   const n=streetNPCs[key];
   if(!n||n.streetId!==key||n.dead||n.take&&pose!==8)continue;
   n.i=i;n.vital=vital;
   if(pose===8){
    if(owner)Falls.fall(n);
    n.dead=true;n.sentDead=true;n.mirror=null;n.mood=null;n.swing=0;continue;
   }
   n.mirror={x:a/100,z:b/100,angle:angle/100,pose:poses[pose],at:now,owner};
   n.mood=null;n.waiting=false;n.swing=0;n.pause=0;n.stun=n.downUntil=0;
   if(!owner||Math.hypot(n.x-a/100,n.z-b/100)>2.8){n.x=a/100;n.z=b/100;}
  }
 }
 function walk(n,dt){
  const q=n.mirror;
  if(!q)return false;
  if(performance.now()-q.at>960){
   n.mirror=null;
   if(!walkLine(n.x,n.z,...n.route[n.i])){
    n.home=n.route[n.i];n.mood='return';n.path=StreetLife.route(n,...n.home);
    n.checkX=n.x;n.checkZ=n.z;n.checkAt=t+1.2;
   }
   return false;
  }
  const f=1-Math.exp(-dt*14);
  n.x+=(q.x-n.x)*f;n.z+=(q.z-n.z)*f;n.fx=Math.sin(q.angle);n.fz=-Math.cos(q.angle);
  return true;
 }
 function receive(msg){
  crowd(msg.crowd,msg.id);
  const seen=new Set(),now=performance.now();
  for(const [id,a,b,angle,speed,stride,state,vital] of msg.squad||[]){
   const key=msg.id+'/'+msg.session+'/'+id;
   seen.add(key);
   let n=remote.get(key);
   if(!n){
    n={owner:msg.id,session:msg.session,id,x:a/100,z:b/100,angle:angle/100,yaw:angle/100,stride:stride/100};
    remote.set(key,n);
    if(Math.hypot(n.x-x,n.z-z)<28&&mode==='play')Motion.dispatch(n);
   }
   Object.assign(n,{vital,a:a/100,b:b/100,heading:angle/100,speed:speed/100,steps:stride/100,
    braking:!!state,reaching:state===1,stun:state===2?t+.28:0,at:now});
  }
  for(const [k,n] of remote)if(n.owner===msg.id&&!seen.has(k))remote.delete(k);
 }
 function update(now){
  for(const [k,n] of remote){
   if(now-n.at>1700){remote.delete(k);continue;}
   const f=Math.hypot(n.x-n.a,n.z-n.b)>3?1:clamp((now-n.at)/120,0,1);
   n.x+=(n.a-n.x)*f;n.z+=(n.b-n.z)*f;n.stride+=(n.steps-n.stride)*f;
   n.angle+=Math.atan2(Math.sin(n.heading-n.angle),Math.cos(n.heading-n.angle))*f;n.yaw=n.angle;
  }
 }
 function hit(n,damage){
  if(!remote.has(n.owner+'/'+n.session+'/'+n.id)||requests.length>=6)return;
  if(!damage&&requests.some(q=>q[1]===n.owner&&q[3]===n.id))return;
  requests.push([++serial,n.owner,n.session,n.id,damage]);
 }
 function result(msg,me){
  if(msg.handled){if(requests[0]?.[0]===msg.handled)requests.shift();return;}
  const [owner,session,id,kill,by,vital]=msg.officer;
  if(owner===me){Patrol.assisted(id,kill,vital);return;}
  const key=owner+'/'+session+'/'+id,n=remote.get(key);
  if(n){
   if(kill){Falls.fall(n);remote.delete(key);}
   else{n.vital=vital;n.stun=t+.78;n.speed=0;}
  }
  if(by===me){
   Patrol.report(3);heat(kill?20:6,'Covered P'+owner+' · Patrol alerted');
   if(n)StreetLife.scatter(n.x,n.z);
  }
 }
 function leave(id){
  for(const [k,n] of remote)if(!id||n.owner===id)remote.delete(k);
  for(const n of streetNPCs)if(n.mirror&&(!id||n.mirror.owner===id))n.mirror.at=-Infinity;
  if(!id){roster=null;requests.length=losses.length=0;serial=nextCrowd=0;}
 }
 return {police,send,receive,update,walk,crowd,take,hit,result,leave,
  lost(id){if(Crew.city)losses.push(id);},
  get officers(){return [...remote.values()].filter(n=>n.id>=0);},
  get cars(){return [...remote.values()].filter(n=>n.id===-1);}};
})();
