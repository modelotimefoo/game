'use strict';
const Crew=(()=>{
 const peers=new Map(),colors=['','#92ffe2','#ffc867','#7bc4ff','#ff93ce'];
 let fleet;
 let joinedJob=false,socket=null,me=0,room='',night=false,serial=0,job=0,packetAt=0,actions=[],lastWorld=0;
 const badge=document.createElement('button');
 badge.id='roomBadge';badge.hidden=true;document.body.append(badge);
 function invite(){
  const link=location.origin+location.pathname+'#room='+room;
  navigator.clipboard?.writeText(link).then(()=>notice('Invite link copied')).catch(()=>notice('Room '+room));
 }
 badge.onclick=invite;
 function invitation(){
  const match=location.hash.match(/^#room=([A-F0-9]{8})$/i);
  if(!match)return;
  history.replaceState(null,'',location.pathname+location.search);
  menu('You have a room invitation. Tap Join room to connect.');
  $('joinCode').value=match[1].toUpperCase();
 }
 function leave(){
  const old=socket;socket=null;me=0;room='';job=0;actions=[];peers.clear();badge.hidden=true;
  if(old)old.close();
 }
 function menu(message=''){
  panel('FRIENDS / 2–4 PLAYERS','Private room',
   '<p>Host a game and share the eight-character code on your screen. Friends can join while you play.</p><p><b>City</b> · Free roam together or meet at the gold rings for a getaway. Careers and street traffic stay local.</p><p><b>Blackout</b> · Fight one shared horde. Hold Use near a fallen teammate for two seconds to revive them. The host runs the waves.</p><label>Room code <input id="joinCode" maxlength="8" autocomplete="off" placeholder="8 characters"></label><p id="joinMessage" role="status"></p>',
   [['Join room',()=>connect('join',$('joinCode').value.trim().toUpperCase())],['Host city',()=>connect('city')],['Host Blackout',()=>connect('night')],['Back',main]]);
  $('joinMessage').textContent=message;
  $('joinCode').onkeydown=e=>{if(e.key==='Enter')$('buttons').firstChild.click();};
 }
 function connect(kind,code=crypto.randomUUID().slice(0,8).toUpperCase()){
  if(!/^[A-F0-9]{8}$/.test(code)){$('joinMessage').textContent='Enter all eight characters.';return;}
  leave();joinedJob=false;room=code;fleet=Object.keys(vehicles);
  panel('FRIENDS','Connecting…','<p>Room '+code+'</p>',[['Cancel',()=>{leave();menu();}]]);
  const ws=socket=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/crew/'+code+'?mode='+kind);
  const deadline=setTimeout(()=>{if(ws===socket&&!me){leave();menu('Room did not respond. Try again.');}},12000);
  ws.onclose=e=>{
   clearTimeout(deadline);if(ws!==socket)return;
   const playing=!!me;leave();
   if(playing){
    if(survival?.city){
     if(survival.down)return Blackout.end(true);
     survival.next=Number.isFinite(survival.next)?Math.min(t+5,survival.next):Infinity;
     survival.live.forEach(b=>{b.check=t+6;b.cool=t+1;});survival.spawnAt=t+1;
    }
    notice('Room closed · Continuing solo');
   }else menu(e.reason||'Connection failed. Check your code and try again.');
  };
  ws.onmessage=e=>{
   if(ws!==socket)return;
   const msg=JSON.parse(e.data);
   if(msg.welcome){
    clearTimeout(deadline);me=msg.welcome;night=msg.mode==='night';packetAt=0;lastWorld=0;serial=0;
    if(night){
     Blackout.start();survival.next=t+15;x=(me-1)*1.45;
     if(me>1&&Rides.hit(x,z,.3))x=0;
    }
    else{enterOffice();doorOpen=true;officeBuild();x=.95+(me-1)*1.4;z=7.5;yaw=0;land();}
    notice('Room '+room+' · You are P'+me);update();return;
   }
   if(msg.wipe){if(survival?.city)Blackout.end(true);return;}
   if(msg.helping){
    if(survival?.city)survival.help={...msg,at:performance.now()};
    return;
   }
   if(msg.rescued){
    if(me===msg.rescued)Blackout.recover();
    else notice('P'+msg.by+' revived P'+msg.rescued);
    if(survival)survival.help=null;
    return;
   }
   if(msg.left){peers.delete(msg.left);notice('P'+msg.left+' left');return;}
   if(msg.actions){accept(msg);return;}
   const [a,b,angle,car,pose,health,active,hot]=msg.p;
   let q=peers.get(msg.id);
   if(!q){peers.set(msg.id,q={id:msg.id,x:a,z:b,yaw:angle});notice('P'+msg.id+' joined');}
   Object.assign(q,{a,b,angle,car,pose,health,active,hot,at:performance.now()});
   if(night&&msg.world&&survival?.city)receive(msg.world);
   if(!night&&msg.job!==undefined){
    if(!joinedJob&&msg.job===2)job=2;
    else if(msg.job>job)advance(msg.job);
    joinedJob=true;
   }
  };
 }
 const visible=()=>hub&&!raid&&!districtInterior&&!ofloor&&!County.air&&(!survival||!!survival.city);
 function team(){
  return [...peers.values()].filter(q=>q.active&&performance.now()-q.at<5000);
 }
 function fallen(){
  if(!me||!night||!survival?.city||survival.down)return;
  return team().filter(q=>q.health===0).sort((a,b)=>Math.hypot(a.a-x,a.b-z)-Math.hypot(b.a-x,b.b-z))[0];
 }
 function rescueTarget(){
  if(driving)return;
  const q=fallen();
  if(q&&Math.hypot(q.a-x,q.b-z)<2.45&&walkLine(x,z,q.a,q.b))return q;
 }
 function rescueInfo(now){
  const s=survival;if(!s?.city)return '';
  const help=s.help;
  if(help&&now-help.at<400&&(s.down||keys.has('KeyE')))return (s.down?'P'+help.by+' helping':'Reviving P'+help.helping)+' · '+help.progress+'%';
  if(s.down)return 'Down · Await rescue or round clear';
  const q=fallen();
  return q?'P'+q.id+' down · '+Math.ceil(Math.hypot(q.a-x,q.b-z))+' m':'';
 }
 function advance(stage){
  if(job===stage)return;
  job=stage;
  if(job===1){Patrol.report(3);notice('Cargo lifted · Escape to the north ring');}
  if(job===2&&hub&&!survival&&!raid){cash(420,'Crew cargo');notice('Crew cargo delivered · +$420');}
 }
 function target(){return job===0?[18,12]:[18,-100];}
 function update(){
  if(!me||socket.readyState!==1)return;
  const now=performance.now();
  for(const q of peers.values()){
   const f=clamp((now-q.at)/100,0,1);
   q.x+=(q.a-q.x)*f;q.z+=(q.b-q.z)*f;
   q.yaw+=Math.atan2(Math.sin(q.angle-q.yaw),Math.cos(q.angle-q.yaw))*f;
  }
  badge.hidden=mode!=='play';
  const [a,b]=target(),players=team(),active=visible()&&mode==='play';
  const near=Math.hypot(x-a,z-b)<5;
  if(me===1&&!night&&job<2&&active&&near&&players.length&&players.length===peers.size&&
     players.every(q=>Math.hypot(q.a-a,q.b-b)<5)&&(!job||!Patrol.wanted&&players.every(q=>!q.hot)))advance(job+1);
  const info=night?rescueInfo(now)||(me!==1&&now-lastWorld>2500?'Host paused':'Blackout'):job===2?'Free roam':!peers.size?'Invite friends':
   near?(job&&Patrol.wanted?'Lose police':'Regroup here'):(job?'Drop ':'Cargo ')+Math.ceil(Math.hypot(x-a,z-b))+' m';
  const help=survival?.help;
  const progress=night&&help&&now-help.at<400&&(survival.down||keys.has('KeyE'))?help.progress:0;
  if(badge.style.getPropertyValue('--rescue')!==progress+'%')badge.style.setProperty('--rescue',progress+'%');
  const text=room+' · P'+me+' / '+(peers.size+1)+' · '+info;
  if(badge.textContent!==text)badge.textContent=text;
  if(now-packetAt<100||socket.bufferedAmount>64000)return;
  packetAt=now;
  const data={p:[+x.toFixed(2),+z.toFixed(2),+yaw.toFixed(3),driving?fleet.indexOf(Rides.current())+1:0,walking>4?2:walking?1:0,hp,+active,+Patrol.wanted]};
  if(night&&active&&keys.has('KeyE')&&!trigger&&!keys.has('KeyF')&&t-survival.lastDamage>.4)data.aid=rescueTarget()?.id;
  if(me===1){
   if(night&&survival?.city&&active)data.world=snapshot(survival);
   if(!night)data.job=job;
  }else if(night&&survival?.city){
   capture(survival);data.actions=actions.splice(0,30);
  }
  socket.send(JSON.stringify(data));
 }
 function snapshot(s){
  const boards=s.sites.filter(q=>q.kind==='build').map(q=>q.hp||-Math.max(0,q.until-t));
  return [[s.wave,s.total,s.spawnLeft,Number.isFinite(s.next)?Math.max(0,s.next-t):-1,s.box.x,s.box.z],boards.slice(0,10),boards.slice(10),
   ...s.live.filter(b=>!b.dead).map(b=>[b.net??=++serial,+b.x.toFixed(2),+b.z.toFixed(2),b.fx,b.fz,b.h,+b.fast,+b.heavy,b.phase,b.stride,Math.max(0,(b.reach||0)-t)])];
 }
 function capture(s){
  for(const b of s.live)if(b.baseHealth>b.h){
   actions.push([0,b.net,b.baseHealth-b.h]);b.baseHealth=b.h;
  }
 }
 function receive(world){
  if(world.length<3)return;
  lastWorld=performance.now();
  const s=survival,[[wave,total,left,next,a,b],first,second,...live]=world;
  capture(s);
  if(wave>s.wave)notice('Round '+wave);
  if(next>=0&&!Number.isFinite(s.next)){Blackout.recover(true);s.points+=200;s.kits++;hp=100;Motion.sting(true);}
  if(s.linked)s.points+=Math.max(0,total-s.total)*100;
  s.linked=true;s.wave=wave;s.total=total;s.spawnLeft=left;s.next=next<0?Infinity:t+next;
  s.box.x=a;s.box.z=b;
  const values=first.concat(second);
  s.sites.filter(q=>q.kind==='build').forEach((q,i)=>{q.hp=Math.max(0,values[i]);q.until=values[i]<0?t-values[i]:0;});
  const old=new Map(s.live.map(q=>[q.net,q]));
  s.live=live.map(([net,x,z,fx,fz,h,fast,heavy,phase,stride,reach])=>{
   const q=old.get(net)||{net,x,z,cool:0,stun:0};
   old.delete(net);
   return Object.assign(q,{tx:x,tz:z,fx,fz,h,baseHealth:h,fast,heavy,phase,stride,reach:t+reach,dead:false});
  });
  for(const q of old.values())if(!q.dead&&q.h<=0)Falls.fall(q);
 }
 function accept({from,actions}){
  const q=peers.get(from),s=survival;if(!s?.city||!q?.active||mode!=='play')return;
  for(const [kind,id,value] of actions){
   if(kind===1){
    const site=s.sites[id];
    if(site?.kind==='build'&&Math.hypot(site.x-q.a,site.z-q.b)<4){
     site.hp=value?0:6;site.until=value?t+25:0;
    }
   }else{
    const b=s.live.find(b=>b.net===id&&!b.dead);
    if(!b||value<=0||Math.hypot(b.x-q.a,b.z-q.b)>80)continue;
    b.h-=Math.min(value,500);b.stun=t+.12;if(b.h<=0)zombieDown(b,false);
   }
  }
 }
 function build(site,trap){if(me>1&&night)actions.push([1,survival.sites.indexOf(site),+trap]);}
 function map(g,X,Z){
  if(!me)return;
  g.save();
  if(!night&&job<2&&peers.size){
   const [a,b]=target();g.strokeStyle='#ffd267';g.lineWidth=2;
   g.beginPath();g.arc(X(a),clamp(Z(b),7,g.canvas.height-7),5,0,7);g.stroke();
  }
  for(const q of team()){
   const u=X(q.x),v=clamp(Z(q.z),12,g.canvas.height-12);
   if(night){
    g.fillStyle='#07171e';g.fillRect(u-13,v-12,26,7);
    if(q.health>0){
     g.fillStyle=colors[q.id];g.fillRect(u-12,v-11,24*clamp(q.health/100,0,1),5);
    }else{
     g.fillStyle='#fb443c';g.beginPath();g.arc(u,v,12+2*Math.sin(t*5),0,7);g.fill();
     g.fillStyle='#fff';g.fillRect(u-8,v-2,16,4);g.fillRect(u-2,v-8,4,16);
    }
   }
   if(!night||q.health){
    g.fillStyle=colors[q.id];g.beginPath();g.arc(u,v,night?7:4,0,7);g.fill();
   }
   g.textAlign='left';g.font=night?'bold 19px system-ui':'bold 10px system-ui';
   g.fillStyle=colors[q.id];g.fillText('P'+q.id,u+(night?14:4),v);
  }
  g.restore();
 }
 function mesh(){
  if(!me||!visible())return;
  if(!night&&job<2&&peers.size){
   const [a,b]=target();
   for(let i=0;i<36;i++)box(a+5*Math.sin(i*Math.PI/18),.09,b+5*Math.cos(i*Math.PI/18),.45,.05,.45,'#ffd267',6);
  }
  for(const q of team()){
   if(Math.hypot(x-q.x,z-q.z)>62)continue;
   const car=fleet[q.car-1],color=colors[q.id];
   if(car)movingVehicle(car,q.x,q.z,q.yaw,false);
   else{
    const o=castMember(q.id,color,'crew');o.bodyKey=q;
    avatarRig(q.x,q.z,briarGround(q.x,q.z),q.yaw,night&&!q.health?'crouch':['idle','walk','run'][q.pose]||'idle',t,o);
   }
   if(night&&!q.health){
    const h=(car?3:1.9)+.09*Math.sin(t*5);
    for(const w of [.13,.52])box(q.x,h,q.z,w,w===.13?.52:.13,w,'#ff5544',6);
    continue;
   }
   box(q.x,car?2.8:2.18,q.z,.35,.08,.35,color,6);
  }
 }
 return {rescueTarget,menu,invitation,invite,leave,update,map,mesh,team,build,get guest(){return me>1&&night;},get host(){return me===1&&night;},get code(){return room;},get live(){return performance.now()-lastWorld<1500;}};
})();
