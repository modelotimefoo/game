'use strict';
const Crew=(()=>{
 const peers=new Map(),colors=['','#92ffe2','#ffc867','#7bc4ff','#ff93ce'];
 let fleet,fired=false;
 let leader=1,socket=null,me=0,room='',night=false,serial=0,job=null,packetAt=0,actions=[],lastWorld=0;
 const badge=document.createElement('button');
 badge.id='roomBadge';badge.hidden=true;document.body.append(badge);
 let rider=null,request=0,ticket=0;
 function nearbyDriver(){
  if(!me||night||driving||!visible()||cityDefenseArea(x,z))return;
  let best,distance=3.7;
  for(const q of team()){
   const d=Math.hypot(q.a-x,q.b-z);
   if(q.car>1&&fleet[q.car-1]&&d<distance&&walkLine(x,z,q.a,q.b)){
    distance=d;best=q;
   }
  }
  return best;
 }
 function rideHint(){
  if(rider)return Math.abs(driveSpeed)>.6?'[G] Request a stop':'[G] Exit P'+rider.id+'’s car';
  const q=nearbyDriver();
  if(!q)return '';
  return Math.abs(q.speed)>.6?'Wait for P'+q.id+' to stop':'[G] Ride with P'+q.id;
 }
 function toggleRide(){
  if(rider){
   if(Math.abs(driveSpeed)>.6){
    rider.stop=true;notice('Stop requested · Exit once the car stops');
   }
   else dismount(false);
   return true;
  }
  if(request)return true;
  const q=nearbyDriver();if(!q)return false;
  if(Math.abs(q.speed)>.6)notice('Wait for P'+q.id+' to stop');
  else{request=q.id;ticket++;packetAt=0;}
  return true;
 }
 function seat(msg){
  if(!msg.seat){
   if(rider)dismount(true);
   else if(request)notice(msg.full?'Car full':'Ride unavailable');
   request=0;return;
  }
  const q=peers.get(request);
  if(request===msg.seat&&q?.car>1&&visible()&&!driving){
   rider={id:q.id,car:fleet[q.car-1],origin:[x,z]};
   driving=true;driveSpeed=driveWheel=walking=0;trigger=scoped=false;Handling.park();
   follow();land();tactile('engine');notice('Riding with P'+q.id);
  }
  request=0;
 }
 function dismount(force){
  if(!rider)return;
  const [w,,l]=fleetSize[rider.car],c=Math.cos(yaw),s=Math.sin(yaw);
  let exit;
  for(const extra of [.75,1.4,2.3,3.5]){
   for(const [side,back] of [[w/2+extra,0],[-w/2-extra,0],[0,l/2+extra],[0,-l/2-extra]]){
    const a=x+c*side-s*back,b=z+s*side+c*back;
    if(playerClear(a,b)&&walkLine(x,z,a,b)){exit=[a,b];break;}
   }
   if(exit)break;
  }
  if(!exit&&!force){notice('No safe exit · Ask the driver to move');return;}
  [x,z]=exit||rider.origin;rider=null;driving=false;driveSpeed=driveWheel=walking=0;
  Handling.park();land();height=STAND_EYE;packetAt=0;notice('Left the car');
 }
 function follow(){
  const q=peers.get(rider.id);
  if(!q||fleet[q.car-1]!==rider.car||performance.now()-q.at>4000){
   dismount(true);return;
  }
  x=q.x;z=q.z;yaw=q.yaw;driveSpeed=q.active?q.speed:0;walking=Math.abs(driveSpeed);
 }
 const signals={meet:'Regroup',help:'Need help',danger:'Danger',ride:'Pick me up'};
 const tray=document.createElement('section');
 tray.id='crewTray';tray.hidden=true;tray.setAttribute('aria-label','Crew controls');
 tray.innerHTML='<header><strong></strong><button type="button" aria-label="Close crew controls">×</button></header><div id="crewRoster"></div><div id="crewCalls">'+
  Object.entries(signals).map(([key,label])=>'<button data-call="'+key+'">'+label+'</button>').join('')+
  '<button id="askAmmo" hidden>Need ammo</button><button id="giveAmmo" hidden></button></div><footer><button id="crewCopy">Copy link</button><button id="crewShare">Share invite</button></footer>';
 document.body.append(tray);
 badge.setAttribute('aria-controls','crewTray');
 let outgoing='',nextSignal=0;
 // Sharing is opt-in on both sides. Keep Use free for revives and pickups.
 let ammoNeed=null,parcel=null,ammoSeq=0,ammoReady=0;
 const shareable=()=>night&&me&&survival?.city&&!survival.down&&!driving&&mode==='play';
 function amount(key){
  return Math.max(0,Math.min(arms[key].mag,arms[key].pack-(stock[key]||0)));
 }
 function askAmmo(){
  closeTray();
  if(ammoNeed){ammoNeed=null;return notice('Ammo request cancelled');}
  if(!shareable()||!selected())return notice('Equip a gun on foot first');
  if(!peers.size)return notice('Invite a teammate first');
  const key=selected(),now=performance.now();
  if(!amount(key))return notice('Reserves full');
  if(now<ammoReady)return notice('Wait a moment before requesting again');
  ammoReady=now+2000;
  ammoNeed={key,seq:++ammoSeq,until:now+15000};
  notice('Requested '+arms[key].name+' ammo · 15s');
 }
 function offer(){
  if(!shareable()||parcel)return;
  let best,range=3.01;
  for(const q of team()){
   if(!q.need||!q.health||q.car||performance.now()-q.at>900)continue;
   const {key,seq,count}=q.need,d=Math.hypot(x-q.a,z-q.b);
   if(d>=range||d>3||!survival.bar.includes(key)||!stock[key]||!walkLine(x,z,q.a,q.b))continue;
   best={to:q.id,key,seq,count:Math.min(count,stock[key],arms[key].mag)};
   range=d;
  }
  return best;
 }
 function giveAmmo(){
  const gift=offer();
  closeTray();
  if(!gift)return notice('Stand within 3 m with matching spare ammo');
  stock[gift.key]-=gift.count;
  parcel={...gift,ticket:++ammoSeq};
 }
 function settle(count){
  if(!parcel)return;
  const {key,to,count:sent}=parcel;
  parcel=null;
  if(!survival?.city)return;
  if(count<sent&&survival.bar.includes(key))stock[key]=Math.min(arms[key].pack,stock[key]+sent-count);
  notice(count?'P'+to+' received '+count+' rounds':'Handoff cancelled');
  if(count)tactile('metal');
 }
 function ammoFrame(data,now){
  if(ammoNeed){
   const {key,seq,until}=ammoNeed;
   if(!shareable()||selected()!==key||now>=until||!amount(key))ammoNeed=null;
   else data.need={key,seq,count:amount(key)};
  }
  if(parcel)data.give=parcel;
 }
 function ammoHint(){
  if(!shareable())return '';
  const gift=offer();
  if(gift)return (TouchPad.enabled?'Tap Crew':'L')+' · Give '+gift.count+' '+arms[gift.key].name+' to P'+gift.to;
  const q=team().find(q=>q.need);
  if(q)return 'P'+q.id+' needs '+arms[q.need.key].name+' · '+Math.ceil(Math.hypot(x-q.a,z-q.b))+' m';
  return ammoNeed?'Requesting '+arms[ammoNeed.key].name+' · '+Math.max(0,Math.ceil((ammoNeed.until-performance.now())/1000))+'s':'';
 }
 function closeTray(){tray.hidden=true;badge.setAttribute('aria-expanded','false');}
 function roster(){
  const list=[me,...peers.keys()].sort((a,b)=>a-b).map(id=>{
   const q=peers.get(id),distance=q?Math.ceil(Math.hypot(x-q.a,z-q.b)):0;
   const role=job?.partner?(id===leader?'Vault':'Relay')+' · ':'';const status=!q?'You':!q.active?'Away':night&&!q.health?'Down':distance+' m'+(q.stars?' · '+'★'.repeat(q.stars):'');
   return '<div style="--crew-color:'+colors[id]+'"><b>P'+id+(id===leader?' ★':'')+'</b><span>'+role+status+'</span></div>';
  }).join('');
  const ask=$('askAmmo'),give=$('giveAmmo'),gift=offer();
  ask.hidden=!night;give.hidden=!gift;
  const label=ammoNeed?'Cancel request':'Need ammo';
  if(ask.textContent!==label)ask.textContent=label;
  if(gift){
   const text='Give P'+gift.to+' · '+gift.count+' '+arms[gift.key].name+' rounds';
   if(give.textContent!==text)give.textContent=text;
  }
  const el=$('crewRoster');
  if(el.dataset.snapshot!==list){el.innerHTML=list;el.dataset.snapshot=list;}
 }
 function sendSignal(key){
  closeTray();
  if(!me||mode!=='play'||!visible())return notice('Signal from the street');
  if(!peers.size)return notice('Invite a friend to send signals');
  const now=performance.now();
  if(now<nextSignal)return notice('Signal cooling down');
  outgoing=key;nextSignal=now+2000;
  notice(signals[key]+' · Location shared for 15s');
 }
 function signalHint(now){
  let last;
  for(const q of peers.values())if(q.ping?.until>now&&(!last||q.ping.until>last.until))last=q.ping;
  if(!last)return '';
  const angle=Math.atan2(last.x-x,z-last.z)-yaw;
  const dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8];
  return 'P'+last.id+' '+signals[last.key]+' '+dir+' '+Math.ceil(Math.hypot(last.x-x,last.z-z))+' m';
 }
 function link(){return location.origin+location.pathname+'#room='+room;}
 async function invite(){
  try{await navigator.clipboard.writeText(link());notice('Invite link copied');}
  catch{notice('Share room code '+room);}
 }
 document.getElementById('askAmmo').onclick=askAmmo;
 document.getElementById('giveAmmo').onclick=giveAmmo;
 badge.onclick=()=>{
  if(!tray.hidden)return closeTray();
  if(!me||mode!=='play')return;
  roster();tray.querySelector('strong').textContent=(night?'Blackout':'City')+' · '+room;
  tray.querySelector('[data-call=ride]').hidden=night;
  document.getElementById('crewShare').hidden=!navigator.share;
  tray.hidden=false;badge.setAttribute('aria-expanded','true');
 };
 tray.querySelector('header button').onclick=closeTray;
 tray.querySelectorAll('[data-call]').forEach(el=>el.onclick=()=>sendSignal(el.dataset.call));
 document.getElementById('crewCopy').onclick=()=>{closeTray();invite();};
 document.getElementById('crewShare').onclick=async()=>{
  closeTray();
  try{await navigator.share({title:'BLACKLEDGER',text:'Join my '+(night?'Blackout':'City')+' room',url:link()});}
  catch(e){if(e.name!=='AbortError')invite();}
 };
 document.addEventListener('pointerdown',e=>{
  if(!tray.hidden&&!tray.contains(e.target)&&e.target!==badge)closeTray();
 });
 document.addEventListener('keydown',e=>{
  if(!me||mode!=='play'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(night&&e.code==='KeyK')return askAmmo();
  if(night&&e.code==='KeyL')return giveAmmo();
  const call={KeyP:'meet',KeyO:'help',KeyI:'danger',KeyK:'ride'}[e.code];
  if(call&&(!night||call!=='ride'))sendSignal(call);
 });
 function invitation(){
  const match=location.hash.match(/^#room=([A-F0-9]{8})$/i);
  if(!match)return;
  history.replaceState(null,'',location.pathname+location.search);
  menu('You have a room invitation. Tap Join room to connect.');
  $('joinCode').value=match[1].toUpperCase();
 }
 function leave(){
  settle(0);ammoNeed=null;ammoReady=0;closeTray();outgoing='';nextSignal=0;request=0;if(rider)dismount(true);
  fired=false;
  if(me&&!night){Rides.offline();StreetNet.leave();}
  const old=socket;socket=null;me=0;room='';job=null;actions=[];peers.clear();badge.hidden=true;
  if(old)old.close();
 }
 function menu(message='',code=''){
  panel('FRIENDS / 2–4 PLAYERS','Private room',
   '<p><b>'+(Careers.signedIn?'Saved character':'Guest character')+'</b> · '+outfit().jacket[1]+' · '+outfit().hat[1]+'</p><p>'+(TouchPad.enabled?'Tap Crew to invite friends or signal your location.':'P regroup · O help · I danger · K city pickup · K request ammo in Blackout · L give ammo')+'</p><p>City has eight crew jobs, including a Coral Keys convoy. Blackout starts everyone with a pistol.</p><label>Room code <input id="joinCode" maxlength="512" autocapitalize="characters" enterkeyhint="go" spellcheck="false" autocomplete="off" placeholder="Code or invite link"></label><p id="joinMessage" role="status"></p>',
   [['Join room',()=>connect('join',$('joinCode').value.trim().toUpperCase())],['Host city',()=>connect('city')],['Host Blackout',()=>connect('night')],['Your character',()=>{const saved=$('joinCode').value;characterRoom(()=>menu(message,saved));}],['Back',main]]);
  $('joinCode').value=code;
  $('joinCode').oninput=e=>{
   const raw=e.target.value,match=raw.match(/#room=([a-f0-9]{8})\b/i);
   if(match)e.target.value=match[1].toUpperCase();
   else if(/^[a-f0-9 -]+$/i.test(raw))e.target.value=raw.replace(/[ -]/g,'').toUpperCase();
  };
  $('joinMessage').textContent=message;
  $('joinCode').onkeydown=e=>{if(e.key==='Enter')$('buttons').firstChild.click();};
 }
 function connect(kind,code=crypto.randomUUID().slice(0,8).toUpperCase()){
  startAudio();
  if(!/^[A-F0-9]{8}$/.test(code)){$('joinMessage').textContent='Enter all eight characters.';return;}
  leave();room=code;fleet=Object.keys(vehicles);
  panel('FRIENDS','Connecting…','<p>Room '+code+'</p>',[['Cancel',()=>{leave();menu();}]]);
  const ws=socket=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/crew/'+code+'?mode='+kind);
  const deadline=setTimeout(()=>{if(ws===socket&&!me){leave();menu('Room did not respond. Try again.',kind==='join'?code:'');}},25000);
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
   }else menu(e.reason||'Connection failed. Check your code and try again.',kind==='join'?code:'');
  };
  ws.onmessage=e=>{
   if(ws!==socket)return;
   const msg=JSON.parse(e.data);
   if(msg.welcome){
    clearTimeout(deadline);me=msg.welcome;leader=msg.leader;night=msg.mode==='night';packetAt=0;lastWorld=0;serial=0;
    if(night){
     Blackout.start();survival.next=t+15;x=(me-1)*1.45;
     if(me>1&&Rides.hit(x,z,.3))x=0;
    }
    else{enterOffice();doorOpen=true;officeBuild();x=.95+(me-1)*1.4;z=7.5;yaw=0;land();}
    notice('Room '+room+' · You are P'+me);update();return;
   }
   if(msg.officer||msg.handled){StreetNet.result(msg,me);return;}
   if(msg.crowd&&!msg.p){StreetNet.crowd(msg.crowd,0);return;}
   if(msg.traffic){Rides.sync(msg.traffic);return;}
   if(msg.impact){Crashes.network(msg.impact);return;}
   if(msg.claim){Rides.granted(msg);return;}
   if(msg.leader){
    leader=msg.leader;
    if(night&&leader===me&&survival?.city){
     const s=survival;
     actions=[];s.repath=0;s.root=-1;s.spawnAt=t+.6;s.returns=[];
     for(const b of s.live){
      serial=Math.max(serial,b.net||0);b.check=t+6;b.cool=t+.5;b.origin=[b.x,b.z];b.strike=0;
     }
    }
    notice(leader===me?'You’re hosting · Room code unchanged':'P'+leader+' is hosting');
    return;
   }
   if(msg.breach!==undefined){if(job?.task){job.progress=msg.breach;job.ready=msg.ready;job.vault=msg.vault;job.relay=msg.relay;}return;}
   if(msg.route&&!night){advance(msg.route);return;}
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
   if(msg.receipt){
    if(parcel?.ticket===msg.receipt)settle(msg.count);
    return;
   }
   if(msg.delivery){
    const {key,seq,from,count}=msg.delivery;
    if(!night||!survival?.city||!Object.hasOwn(arms,key)||!survival.bar.includes(key))return;
    if(ammoNeed?.seq===seq)ammoNeed=null;
    stock[key]=Math.min(arms[key].pack,stock[key]+count);
    notice('P'+from+' sent '+count+' '+arms[key].name+' rounds');tactile('metal');
    return;
   }
   if(msg.stop){notice('P'+msg.stop+' requested a stop');tone(495,660,.16,.05,'sine');return;}
   if(msg.seat!==undefined){seat(msg);return;}
   if(msg.left){if(!night)StreetNet.leave(msg.left);peers.delete(msg.left);notice('P'+msg.left+' left');return;}
   if(msg.actions){accept(msg);return;}
   const [a,b,angle,car,pose,health,active,hot]=msg.p;
   let q=peers.get(msg.id);
   if(!q){peers.set(msg.id,q={id:msg.id,x:a,z:b,yaw:angle});notice('P'+msg.id+' joined');}
   if(!night&&q.pose===3&&(pose!==3||!active))Falls.revive(q);
   if(!night&&active&&!car&&pose===3&&q.pose!==3&&q.outfit&&Residents.state.ready){
    const dx=a-q.x,dz=b-q.z,k=Math.min(9,5/Math.max(.1,Math.hypot(dx,dz)));
    Falls.remember(q,{px:q.x,pz:q.z,y:0,ang:q.yaw,motion:'idle',clock:t,o:q.outfit,index:q.outfit.index||0,reach:0});
    Falls.fall(q,[dx*k,2.6,dz*k]);
   }
   if(!!q.craft!==!!msg.craft||Math.hypot(q.x-a,q.z-b)>32){q.x=a;q.z=b;q.yaw=angle;}
   Object.assign(q,{a,b,angle,car,pose,health,active:active||!!msg.craft,craft:msg.craft,hot,ride:msg.ride||0,speed:msg.speed||0,at:performance.now()});
   if(night){
    const need=msg.need;
    if(need&&Object.hasOwn(arms,need.key)){
     if(q.need?.seq!==need.seq){if(mode==='play')Dispatch.say('ammoRequest',1,9000);notice('P'+q.id+' needs '+arms[need.key].name+' ammo');tone(540,820,.1,.035,'sine');}
     q.need=need;
    }else q.need=null;
   }
   if(!night){q.stars=msg.stars||0;StreetNet.receive(msg);}
   if(msg.fire&&active&&visible()&&mode==='play'&&Object.hasOwn(arms,msg.held)){
    q.flash=t+.11;
    if(Math.hypot(x-a,z-b)<64)gunAudio(msg.held,{x:a,z:b,cy:1.45,role:'friend'});
   }
   if(msg.signal&&Object.hasOwn(signals,msg.signal)){
    q.ping={id:q.id,key:msg.signal,x:a,z:b,until:performance.now()+15000};
    if(mode==='play'){notice('P'+q.id+' · '+signals[msg.signal]);tone(695,940,.12,.045,'sine');}
   }
   if(msg.look&&q.signature!==msg.look.join('/')){
    q.signature=msg.look.join('/');q.outfit=outfit(msg.look);q.outfit.bodyKey=q;
   }
   if(q.outfit)q.outfit.finish=health>0&&Object.hasOwn(arms,msg.held)?msg.held:null;
   if(night&&msg.world&&survival?.city)receive(msg.world);
  };
 }
 const visible=()=>hub&&!raid&&!districtInterior&&!ofloor&&!County.air&&(!survival||!!survival.city);
 function team(){
  return [...peers.values()].filter(q=>q.active&&performance.now()-q.at<5000);
 }
 function vehicleBlocked(a,b,angle,q){
  if(!me||night)return false;
  for(const peer of peers.values()){
   if(!peer.active||peer.ride||!peer.car||!fleet[peer.car-1]||performance.now()-peer.at>1700)continue;
   if(!carsOverlap(a,b,angle,q,peer,fleet[peer.car-1]))continue;
   // A late packet can put two cars in contact. Always permit separation.
   if(driving&&Math.hypot(peer.x-a,peer.z-b)>Math.hypot(peer.x-x,peer.z-z)&&carsOverlap(x,z,yaw,q,peer,fleet[peer.car-1]))continue;
   return true;
  }
  return false;
 }
 function fallen(closeOnly=false){
  if(!me||!night||!survival?.city||survival.down)return;
  let best,range=Infinity;
  for(const q of team()){
   if(q.health!==0)continue;
   const d=Math.hypot(q.a-x,q.b-z);
   if(d>=range||closeOnly&&(d>=2.45||!walkLine(x,z,q.a,q.b)))continue;
   best=q;range=d;
  }
  return best;
 }
 function rescueTarget(){
  if(!driving)return fallen(true);
 }
 function rescueProgress(){
  const help=survival?.help;
  if(!night||!help||performance.now()-help.at>=400)return null;
  if(survival.down||keys.has('KeyE')&&rescueTarget()?.id===help.helping)return help;
 }
 function rescueInfo(){
  const s=survival;if(!s?.city)return '';
  const help=rescueProgress();
  if(help)return (s.down?'P'+help.by+' helping':'Reviving P'+help.helping)+' · '+help.progress+'%';
  if(s.down)return 'Down · Await rescue or round clear';
  const q=rescueTarget()||fallen();
  return q?'P'+q.id+' down · '+Math.ceil(Math.hypot(q.a-x,q.b-z))+' m':'';
 }
 function advance(next){
  if(job&&next.seq<=job.seq)return;
  const last=job;job=next;
  if(next.task&&last?.task!==next.task)Dispatch.say(next.task==='loot'?'jewel':next.task,3,0);
  else if(next.paid)Dispatch.say('paid',2);
  else if(next.leg===1&&last?.task)Dispatch.say('escape',3);
  else if(!last&&!next.leg)Dispatch.say('city');
  if(last&&next.paid){
   cash(next.paid,last.name);notice(last.name+' · +'+dollars(next.paid)+' each · Next up · '+next.name);
  }else if(next.leg===1||!last&&next.leg>0){
   if(!last||last.leg!==next.leg)Patrol.report(3);notice(next.name+' · Lose police before the drop');
  }
 }
 function atCase(){
  return (job?.partner||job?.task==='loot')&&peers.size&&visible()&&!driving&&Math.hypot(x-job.point[0],z-job.point[1])<(job.partner?1.45:1.9);
 }
 function caseHint(){
  if(!job?.partner)return 'Hold to lift jewels · 3s';
  return job.task==='vault'?'Hold to open vault · 3s':'Hold to cut signal · 3s';
 }
 function navigation(){
  if(!job||!peers.size||night||!visible())return null;
  const [x,z]=job.point;
  return {id:'online-'+job.seq,x,z,road:job.partner?72:job.task==='loot'?-12:z,online:true,station:!!job.partner,name:job.name+' · '+job.label+' · '+dollars(job.pay)};
 }
 function playersAboard(){
  let count=0;for(const q of peers.values())if(q.ride===me)count++;
  return count;
 }
 function cityInfo(){
  if(!peers.size||!job)return 'Invite friends';
  const [a,b]=job.point,d=Math.hypot(x-a,z-b);
  if(job.partner){
   if(d>=1.45)return job.label+' · '+Math.ceil(d)+' m';
   if(driving)return 'Exit vehicle';
   if(job.progress)return 'Bypass · '+job.progress+'%';
   if(job[job.task])return job.task==='vault'?'Keep holding · Waiting for relay':'Keep holding · Waiting for vault';
   return 'Hold Use / E · 3s';
  }
  if(job.task==='loot'&&d<1.9)return driving?'Exit vehicle':!job.ready?'Wait for getaway car':job.progress?'Lifting · '+job.progress+'%':'Hold Use / E · 3s';
  if(job.task==='wheel'&&d<5)return job.progress?'Hold position · '+job.progress+'%':job.ready?'Wait for lead':'Stop a car here';
  if(d>=(job.task==='loot'?1.9:5))return job.label+' '+Math.ceil(d)+' m';
  if((job.drop||job.label==='Drop')&&(Patrol.wanted||team().some(p=>p.hot)))return 'Crew must lose police';
  return job.label.includes('cache')?'Hold cache · Wait for team':'Regroup here';
 }
 function update(){
  if(!me||socket.readyState!==1)return;
  const now=performance.now();
  if(!night)StreetNet.update(now);
  for(const q of peers.values()){
   const f=clamp((now-q.at)/100,0,1);
   q.x+=(q.a-q.x)*f;q.z+=(q.b-q.z)*f;
   q.yaw+=Math.atan2(Math.sin(q.angle-q.yaw),Math.cos(q.angle-q.yaw))*f;
  }
  if(rider){
   if(!driving||!visible())rider=null;
   else follow();
  }
  badge.hidden=!room||mode!=='play';
  if(badge.hidden)closeTray();else if(!tray.hidden)roster();
  const active=visible()&&mode==='play';
  const info=rescueInfo()||ammoHint()||(job?.task&&Math.hypot(x-job.point[0],z-job.point[1])<5&&cityInfo())||signalHint(now)||(night?(me!==leader&&now-lastWorld>2500?'Host paused':'Blackout'):cityInfo());
  const progress=rescueProgress()?.progress??(peers.size&&job?.progress||0);
  if(badge.style.getPropertyValue('--rescue')!==progress+'%')badge.style.setProperty('--rescue',progress+'%');
  const aboard=night?0:playersAboard();
  const seating=rider?' · Riding P'+rider.id:aboard?' · '+aboard+' aboard':'';
  const text=TouchPad.enabled?'Crew '+(peers.size+1)+' ▾ · '+info:room+' · P'+me+' / '+(peers.size+1)+seating+' · '+info;
  if(badge.textContent!==text)badge.textContent=text;
  if(now-packetAt<100||socket.bufferedAmount>64000)return;
  packetAt=now;
  const data={held:selected(),look:characterCodes(),p:[+x.toFixed(2),+z.toFixed(2),+yaw.toFixed(3),driving?fleet.indexOf(Rides.current())+1:0,Crashes.down?3:walking>4?2:walking?1:0,hp,+active,+Patrol.wanted]};
  if(!night&&County.air&&mode==='play'){
   data.p[3]=0;data.craft=[County.air.id,County.air.h,County.air.bank];
  }
  if(fired){if(active)data.fire=true;fired=false;}
  if(outgoing){if(active)data.signal=outgoing;outgoing='';}
  if(!night){
   Rides.network(data);StreetNet.send(data,now);
   if(rider?.stop){data.stop=true;rider.stop=false;}
   if(request)data.board=ticket;
   if(atCase()&&keys.has('KeyE')&&!trigger)data.work=true;
   data.speed=driveSpeed;data.ride=rider?.id||request;
   if(data.ride)data.p[3]=0;
  }
  if(night)ammoFrame(data,now);
  if(night&&active&&keys.has('KeyE')&&!trigger&&!keys.has('KeyF')&&t-survival.lastDamage>.4)data.aid=rescueTarget()?.id;
  if(me===leader){
   if(night&&survival?.city&&active)data.world=snapshot(survival);
  }else if(night&&survival?.city){
   capture(survival);data.actions=actions.splice(0,30);
  }
  socket.send(JSON.stringify(data));
 }
 function snapshot(s){
  const boards=s.sites.filter(q=>q.kind==='build').map(q=>q.hp||-Math.max(0,q.until-t));
  return [[s.wave,s.total,s.spawnLeft,Number.isFinite(s.next)?Math.max(0,s.next-t):-1,s.box.x,s.box.z,s.rolls||0,Math.max(0,(s.moveAt||0)-t),...s.gates.map(g=>g.owner)],boards.slice(0,10),boards.slice(10),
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
  const s=survival,[[wave,total,left,next,a,b,rolls,moveIn=0,...owners],first,second,...live]=world;
  capture(s);
  if(wave>s.wave){notice('Round '+wave);if(s.linked)Dispatch.say(wave%5?'waveIncoming':'heavy',2,0);}
  if(next>=0&&!Number.isFinite(s.next)){Dispatch.say('waveCleared',2,0);Blackout.recover(true);Blackout.clearReward(s);}
  if(s.linked)s.points+=Math.max(0,total-s.total)*100;
  s.linked=true;s.wave=wave;s.total=total;s.spawnLeft=left;s.next=next<0?Infinity:t+next;
  if(s.linked&&(s.box.x!==a||s.box.z!==b))s.box.glow=t+1.3;
  s.box.x=a;s.box.z=b;s.rolls=rolls;s.moveAt=moveIn>0?t+moveIn:0;
  owners.forEach((owner,i)=>{
   const g=s.gates[i];
   if(!owner||!g||g.owner)return;
   if(g.waiting&&owner!==me)s.points+=g.price;
   g.waiting=0;Blackout.openGate(g,owner);
  });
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
   if(kind===3){
    const g=s.gates[id];
    if(g&&Math.abs(g.z-q.b)<4)Blackout.openGate(g,from);
   }else if(kind===2){
    if(Math.hypot(s.box.x-q.a,s.box.z-q.b)<4)Blackout.roll(s);
   }else if(kind===1){
    const site=s.sites[id];
    if(site?.kind==='build'&&Math.hypot(site.x-q.a,site.z-q.b)<4){
     site.hp=value?0:6;site.until=value?t+25:0;
    }
   }else{
    const b=s.live.find(b=>b.net===id&&!b.dead);
    if(!b||value<=0||Math.hypot(b.x-q.a,b.z-q.b)>bulletTrace)continue;
    b.h-=Math.min(value,500);b.stun=t+.12;if(b.h<=0)zombieDown(b,false);
   }
  }
 }
 function build(site,trap){if(me>0&&me!==leader&&night)actions.push([1,survival.sites.indexOf(site),+trap]);}
 function map(g,X,Z){
  if(!me)return;
  g.save();
  if(!night&&job&&peers.size){
   if(job.partner){
    const [u,v]=job.partner;
    g.strokeStyle='#68ffe1';g.lineWidth=2;
    g.strokeRect(X(u)-4,clamp(Z(v),7,g.canvas.height-7)-4,8,8);
   }
   const [a,b]=job.point;g.strokeStyle='#ffd267';g.lineWidth=2;
   g.beginPath();g.arc(X(a),clamp(Z(b),7,g.canvas.height-7),5,0,7);g.stroke();
  }
  for(const {ping} of peers.values())if(ping?.until>performance.now()){
   const u=X(ping.x),v=clamp(Z(ping.z),10,g.canvas.height-10);
   g.beginPath();g.arc(u,v,(night?16:8)+2*Math.sin(t*5),0,Math.PI*2);
   g.strokeStyle=ping.key==='danger'?'#ff6758':colors[ping.id];g.lineWidth=night?5:2;g.stroke();
  }
  for(const q of team()){
   const u=X(q.x),v=clamp(Z(q.z),12,g.canvas.height-12);
   if(night&&q.need){
    g.beginPath();g.arc(u,v,15+2*Math.sin(t*5),0,Math.PI*2);g.strokeStyle='#ffdc75';g.lineWidth=4;g.stroke();
   }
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
   g.fillStyle=colors[q.id];g.fillText('P'+q.id+(q.craft?' '+q.craft[0]:''),u+(night?14:4),v);
  }
  g.restore();
 }
 function mesh(){
  if(!me||!visible()&&!County.air)return;
  if(!night&&job&&peers.size&&!County.air){
   const [a,b]=job.point;
   const r=job.partner?1.45:job.task==='loot'?1.9:5;
   if(job.partner&&Math.hypot(x-a,z-b)<20){
    for(let j=0;j<10;j++)box(a-.405+j*.09,1.98,b-.49,.072,.085,.05,j*10<(job.progress||0)?'#68ffe1':'#ffd267',6);
   }
   for(let i=0;i<36;i++)box(a+r*Math.sin(i*Math.PI/18),.09,b+r*Math.cos(i*Math.PI/18),r*.09,.05,r*.09,i<36*job.progress/100?'#68ffe1':'#ffd267',6);
  }
  for(const {ping} of peers.values())if(ping?.until>performance.now()&&Math.hypot(ping.x-x,ping.z-z)<65){
   const color=ping.key==='danger'?'#ff6758':colors[ping.id];
   for(let i=0;i<4;i++)box(ping.x,2.5+i*.42+.12*Math.sin(5*t),ping.z,.12,.29,.12,color,6);
  }
  for(const q of team()){
   if(q.ride||q.id===rider?.id||Math.hypot(x-q.x,z-q.z)>62)continue;
   const car=fleet[q.car-1],color=colors[q.id];
   if(night&&q.need&&q.health>0){
    const h=briarGround(q.x,q.z)+2.48+.06*Math.sin(t*5);
    for(const offset of [-.105,0,.105]){
     box(q.x+offset*Math.cos(yaw),h,q.z+offset*Math.sin(yaw),.071,.23,.071,'#ffd466',6);
    }
   }
   if(q.craft){
    const [id,height,bank]=q.craft;
    if(id==='boat')speedboat(q.x,q.z,q.yaw,true,q.speed);
    else countyAircraft(id,q.x,height,q.z,q.yaw,true,bank);
    box(q.x,height+(id==='boat'?2:4.2),q.z,.55,.12,.55,color,6);
    continue;
   }
   if(car)movingVehicle(car,q.x,q.z,q.yaw,false);
   else{
    const o=q.outfit||castMember(q.id,color,'crew');
    if(t<q.flash)box(q.x+.84*Math.sin(q.yaw),briarGround(q.x,q.z)+1.38,q.z-.84*Math.cos(q.yaw),.14,.12,.14,'#ffdc7d',6);
    avatarRig(q.x,q.z,briarGround(q.x,q.z),q.yaw,night&&!q.health?'crouch':['idle','walk','run'][q.pose]||'idle',t,o);
   }
   if(night&&!q.health){
    const h=briarGround(q.x,q.z)+(car?3:1.9)+.09*Math.sin(t*5);
    for(const w of [.13,.52])box(q.x,h,q.z,w,w===.13?.52:.13,w,'#ff5544',6);
    continue;
   }
   box(q.x,car?2.8:2.18,q.z,.35,.08,.35,color,6);
  }
 }
 return {model:q=>fleet[q.car-1],vehicleBlocked,fire(){if(me&&visible())fired=true;},get city(){return !!me&&!night;},atCase,caseHint,unlock(i){actions.push([3,i,0]);},boxRoll(){actions.push([2,0,0]);},rideHint,toggleRide,get passenger(){return rider?.car;},navigation,fallen,rescueTarget,rescueProgress,menu,invitation,invite,leave,update,map,mesh,team,build,get guest(){return me>0&&me!==leader&&night;},get host(){return me===leader&&night;},get code(){return room;},get live(){return performance.now()-lastWorld<1500;}};
})();
