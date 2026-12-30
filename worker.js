import { shareAmmo } from './room-ammo.mjs';
import { StreetEvents } from './room-streets.mjs';
import { RoomImpacts } from './room-impact.mjs';
import { StreetFleet } from './room-traffic.mjs';
import { DurableObject } from 'cloudflare:workers';
const lifetime=30*86400;
const bytes=s=>new TextEncoder().encode(s);
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',bytes(s)));
const cookie=(value,age)=>'__Host-career='+value+'; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict; Path=/';
function reply(data,status=200,session){
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 if(session!==undefined)headers['Set-Cookie']=cookie(session,session?lifetime:0);
 return Response.json(data,{status,headers});
}
const fail=(status,error)=>reply({error},status);
async function verifier(proof,salt){
 const key=await crypto.subtle.importKey('raw',bytes(proof),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:100000},key,256));
}
function valid(save){
 return save&&Number.isInteger(save.next)&&save.next>=0&&Number.isFinite(save.bank)&&Array.isArray(save.bar)&&save.bar.length===5&&
  !/[<>]|"(__proto__|prototype|constructor)"\s*:/.test(JSON.stringify(save));
}
export default {
 async fetch(req,env){
  const url=new URL(req.url),action=url.pathname.split('/')[2];
  if(/^\/crew\/[A-F0-9]{8}$/.test(url.pathname)){
   if(req.headers.get('Origin')!==url.origin||req.headers.get('Upgrade')!=='websocket')return fail(403,'WebSocket required');
   return env.ROOMS.getByName(action).fetch(req);
  }
  if(url.pathname!=='/career/'+action||!['create','login','restore','save','logout'].includes(action))return fail(404,'Not found');
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json')return fail(403,'Invalid request');
  const size=Number(req.headers.get('Content-Length'));
  if(!size||size>262144)return fail(413,'Save size limit reached.');
  const data=await req.json().catch(()=>null);
  if(typeof data?.name!=='string'||!/^[a-z0-9_]{3,24}$/.test(data.name))return fail(400,'Check your username.');
  if(['save','create'].includes(action)&&!valid(data.save))return fail(400,'Invalid career data.');
  const token=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-career=([a-f0-9]{64})(?:;|$)/)?.[1];
  return env.CAREERS.getByName(data.name).handle(action,data,token||'');
 }
};
export class Career extends DurableObject{
 async handle(action,data,token){
  const db=this.ctx.storage;
  // Authentication and conditional writes for a username run in order, including across awaits.
  return this.ctx.blockConcurrencyWhile(async()=>{
   const at=Date.now(),account=await db.get('account');
   if(action==='login'||action==='create'){
    if(typeof data.proof!=='string'||!/^[a-f0-9]{64}$/.test(data.proof))return fail(400,'Invalid credentials.');
    if(action==='create'&&account)return fail(409,'Username unavailable.');
    if(action==='login'&&!account)return fail(401,'Incorrect username or password.');
    const attempts=await db.get('attempts')||[];
    const recent=attempts.filter(v=>v>at-60000);
    if(recent.length>=6)return fail(429,'Wait one minute before trying again.');
    const salt=account?.salt||random(),hash=await verifier(data.proof,salt);
    if(account&&!crypto.subtle.timingSafeEqual(bytes(hash),bytes(account.hash))){
     await db.put('attempts',[...recent,at]);return fail(401,'Incorrect username or password.');
    }
    const session=random(),id=await digest(session);
    const user=account||{salt,hash,revision:1,save:data.save,sessions:[]};
    user.sessions=[...user.sessions.filter(s=>s.until>at).slice(-7),{id,until:at+lifetime*1000}];
    await db.put({account:user,attempts:[]});
    return reply({save:user.save,revision:user.revision},200,session);
   }
   const id=await digest(token);
   if(!token||!account?.sessions.some(s=>s.id===id&&s.until>at))return fail(401,'Session ended. Log in again.');
   if(action==='logout'){
    account.sessions=account.sessions.filter(s=>s.id!==id);await db.put('account',account);
    return reply({},200,'');
   }
   if(action==='restore')return reply({save:account.save,revision:account.revision});
   if(data.change===account.change&&typeof data.change==='string')return reply({revision:account.revision});
   if(data.revision!==account.revision)return fail(409,'A newer save exists. Reload to use it.');
   account.save=data.save;account.revision++;account.change=data.change;
   await db.put('account',account);
   return reply({revision:account.revision});
  });
 }
}

// Each stop is a rendezvous or a pair of simultaneous pickups (host, friends).
const runs=[
 {name:'Crew cargo',pay:420,stops:[[18,12],[18,-100]]},
 {name:'Split shipment',pay:680,stops:[[[18,-170],[-18,-170]],[33,-292]]},
 {name:'Mill raid',pay:850,stops:[[-33,-244],[[-18,-100],[18,-100]],[-36,40]]},
 {name:'Quay heist',pay:560,stops:[[[-18,12],[18,-12]],[35,40]]},
 {name:'Glass Lift',pay:1100,heist:true,stops:[[[-9,-17],[-18,-12]],[33,-292]]},
 {name:'Southbank sting',pay:1350,stops:[[[-35,72],[35,72]],[0,-268]]},
 {name:'Dead Air',pay:1650,dual:true,stops:[[[4.49,50.59],[-30.87,50.09]],[18,-170]]},
 {name:'Saltwater Switch',pay:2050,labels:['Southbank convoy','Mangrove cargo','Beacon cargo','Conch airstrip'],stops:[[18,72],[[18,124],[18,192]],[2,278]]}
];
export class Room extends DurableObject{
 run=0;leg=0;seq=0;leader=1;lastActive=0;
 elect(id){
  this.leader=id;this.lastActive=Date.now();
  this.broadcast({leader:id});
  if(this.mode==='city'){
   this.holdAt=0;this.breach=-1;this.seq++;this.states.clear();
   for(const peer of this.peers.keys())this.route(peer);
  }
 }
 impacts=new RoomImpacts();
 cars=new Map();
 seats=new Map();
 releaseSeats(driver){
  this.cars.delete(driver);
  for(const [rider,id] of this.seats)if(driver===id){
   this.seats.delete(rider);this.send(rider,{seat:0});
  }
 }
 // Vehicle indices follow the city fleet. A bike has no passenger seat.
 rides(id,frame,packet,now){
  const p=packet.p,driver=frame.ride;
  if(!driver)this.seats.delete(id);
  if(p[3]>=2&&p[3]<=7&&Number.isInteger(p[3])&&!driver){
   if(this.cars.get(id)?.car!==p[3])this.releaseSeats(id);
   packet.speed=Number.isFinite(frame.speed)?Math.max(-30,Math.min(30,frame.speed)):0;
   this.cars.set(id,{car:p[3],p,speed:packet.speed,at:now});
  }else this.releaseSeats(id);
  if(!driver)return;
  const car=this.cars.get(driver);
  if(!car||now-car.at>4000){
   this.seats.delete(id);this.send(id,{seat:0});return;
  }

  if(this.seats.get(id)!==driver){
   const count=[...this.seats.values()].filter(q=>q===driver).length;
   const capacity=[3,6].includes(car.car)?3:1;
   if(count>=capacity||!car.p[6]||!p[6]||Math.abs(car.speed)>.6||
      Math.hypot(car.p[0]-p[0],car.p[1]-p[1])>4){
    this.send(id,{seat:0,full:count>=capacity});return;
   }
   this.seats.set(id,driver);this.send(id,{seat:driver});
  }
  packet.ride=driver;
  p[0]=car.p[0];p[1]=car.p[1];p[3]=0;
 }
 stop(id){
  const point=runs[this.run].stops[this.leg];
  return Array.isArray(point[0])?point[id===this.leader?0:1]:point;
 }
 route(id,paid=0){
  const {name,pay,stops}=runs[this.run],point=stops[this.leg];
  const dual=runs[this.run].dual&&!this.leg;
  const task=dual?(id===this.leader?'vault':'relay'):runs[this.run].heist&&!this.leg?(id===this.leader?'loot':'wheel'):'';
  const labels=runs[this.run].labels;
  const label=labels?labels[this.leg===0?0:this.leg===2?3:id===this.leader?1:2]:dual?(task==='vault'?'Pier Trust vault':'Wavelength relay'):task==='loot'?'Briar Jewelers':task==='wheel'?'Getaway car':this.leg===stops.length-1?'Drop':Array.isArray(point[0])?(id===this.leader?'Lead cache':'Crew cache'):'Pickup';
  this.send(id,{route:{seq:this.seq,point:this.stop(id),drop:this.leg===stops.length-1,partner:dual?point[id===this.leader?1:0]:undefined,task,label,name,pay,leg:this.leg,paid}});
 }
 holdAt=0;
 breach=-1;
 ready=false;
 lift(now,dual){
  // Dead Air needs the lead and one relay operator. Other crew can cover the exit.
  if(dual){
   let vault=false,relay=false;
   for(const peer of this.peers.keys()){
    const s=this.states.get(peer),[a,b]=this.stop(peer);
    if(!s||now-s.at>1200||!s.p[6]||s.p[3]||this.seats.has(peer)||
       Math.hypot(s.p[0]-a,s.p[1]-b)>=1.45)continue;
    if(peer===this.leader)vault=s.work;
    else if(s.work)relay=true;
   }
   const both=vault&&relay;
   return this.progress(now,both,both,vault,relay);
  }
  let ready=true,driver=false,work=false;
  for(const peer of this.peers.keys()){
   const s=this.states.get(peer),[a,b]=this.stop(peer),lead=peer===this.leader;
   if(!s||now-s.at>1200||!s.p[6]||Math.hypot(s.p[0]-a,s.p[1]-b)>=(lead?1.9:5)){ready=false;break;}
   if(lead){ready=!s.p[3]&&!this.seats.has(peer);work=s.work;}
   else if(this.cars.has(peer)&&Math.abs(this.cars.get(peer).speed)<.5)driver=true;
  }
  ready=ready&&driver;
  return this.progress(now,ready,work);
 }
 progress(now,ready,work,vault,relay){
  this.holdAt=ready&&work?(this.holdAt||now):0;
  const breach=this.holdAt?Math.min(100,Math.floor((now-this.holdAt)/30)):0;
  if(this.breach!==breach||this.ready!==ready||vault!==this.vault||relay!==this.relay)
   this.broadcast({breach,ready,vault,relay});
  this.vault=vault;this.relay=relay;
  this.breach=breach;this.ready=ready;
  return breach===100;
 }
 city(id,p,now,frame){
  if(now-this.states.get(id)?.at>1200)this.holdAt=0;
  this.states.set(id,{p,at:now,work:frame.work===true});
  if(this.peers.size<2)return;
  const route=runs[this.run],drop=this.leg===route.stops.length-1;
  const dual=route.dual&&!drop;
  if((route.heist||dual)&&!drop&&!this.lift(now,dual))return;
  if(!dual)for(const peer of this.peers.keys()){
   const s=this.states.get(peer),[a,b]=this.stop(peer);
   if(!s||now-s.at>1200||!s.p[6]||drop&&s.p[7]||Math.hypot(s.p[0]-a,s.p[1]-b)>=5)return;
  }
  this.holdAt=0;this.breach=-1;this.seq++;this.states.clear();
  if(drop){this.leg=0;this.run=(this.run+1)%runs.length;}else this.leg++;
  for(const peer of this.peers.keys())this.route(peer,drop?route.pay:0);
 }
 peers=new Map();
 states=new Map();
 // Measure continuous rescue time here so clients cannot award themselves revives.
 rescue(id,p,aid,now){
  const prev=this.states.get(id),other=this.states.get(aid);
  const state={p,at:now};
  this.states.set(id,state);
  if(other&&other.p[5]===0&&other.p[6]&&now-other.at<1200&&p[5]>0&&p[6]&&!p[3]&&
     Math.hypot(p[0]-other.p[0],p[1]-other.p[1])<2.55){
   state.aid=aid;
   state.start=prev?.aid===aid&&now-prev.at<650?prev.start:now;
   const elapsed=now-state.start;
   if(elapsed>=2000){
    other.p[5]=60;
    this.broadcast({rescued:aid,by:id});
    state.aid=0;
   }else{
    const progress={helping:aid,by:id,progress:Math.floor(elapsed/20)};
    this.send(id,progress);this.send(aid,progress);
   }
  }
  const allDown=this.states.size===this.peers.size&&[...this.states.values()].every(q=>q.p[5]===0||now-q.at>8000);
  if(!allDown)this.wipeAt=0;
  else if(!this.wipeAt)this.wipeAt=now+1000;
  else if(now>=this.wipeAt){this.wipeAt=Infinity;this.broadcast({wipe:true});}
 }
 send(id,data){
  const socket=this.peers.get(id);
  if(socket?.readyState===1)socket.send(JSON.stringify(data));
 }
 broadcast(message,except){
  for(const id of this.peers.keys())if(id!==except)this.send(id,message);
 }
 leave(id){
  if(!this.peers.delete(id))return;
  this.impacts.leave(id);
  this.holdAt=0;this.breach=-1;this.streets?.leave(id);this.traffic?.leave(id,Date.now());this.states.delete(id);this.seats.delete(id);this.releaseSeats(id);
  if(!this.peers.size){
   this.cars.clear();this.seats.clear();this.states.clear();this.wipeAt=0;this.run=this.leg=this.seq=0;
   return;
  }
  this.broadcast({left:id});
  if(id===this.leader){
   const ids=[...this.peers.keys()];
   this.elect(ids.find(i=>this.states.get(i)?.p[6])||ids[0]);
  }
 }
 fetch(req){
  const pair=new WebSocketPair(),ws=pair[1],want=new URL(req.url).searchParams.get('mode');
  ws.accept();
  const reject=want==='join'?(!this.peers.size?'Room not found':this.peers.size>=4?'Room full':''):
   this.peers.size||!['city','night'].includes(want)?'Choose another room':'';
  if(reject)ws.close(4000,reject);
  else{
   if(!this.peers.size){this.mode=want;this.streets=want==='city'?new StreetEvents():null;this.traffic=want==='city'?new StreetFleet():null;this.leader=1;this.lastActive=Date.now();}
   const id=[1,2,3,4].find(n=>!this.peers.has(n));
   this.breach=-1;this.holdAt=0;this.peers.set(id,ws);
   this.send(id,{welcome:id,mode:this.mode,leader:this.leader});
   if(this.mode==='city'){this.route(id);this.send(id,{traffic:this.traffic.snapshot()});this.streets.join(this,id);}
   const ammo={seq:0,next:0,ticket:0};
   let last=0,ticket=0,stopAt=0,pingAt=0;
   ws.addEventListener('message',event=>{
    if(this.peers.get(id)!==ws||typeof event.data!=='string'||event.data.length>(this.mode==='city'?4500:id===this.leader?20000:2500))return;
    const now=Date.now();if(now-last<30)return;last=now;
    let frame;try{frame=JSON.parse(event.data);}catch{return;}
    const p=frame?.p;
    if(!Array.isArray(p)||p.length!==8||!p.every(Number.isFinite))return;
    const craft=this.mode==='city'&&!p[3]&&!p[6]&&!frame.ride&&Array.isArray(frame.craft)&&frame.craft.length===3&&
     ['boat','heli','plane'].includes(frame.craft[0])&&frame.craft.slice(1).every(Number.isFinite);
    if(p[0]<(p[1]>94?-187:-61)||p[0]>(craft?68:61)||p[1]<-321||p[1]>(craft?328:321))return;
    if(this.mode==='night'){
     if(p[6]&&id===this.leader)this.lastActive=now;
     else if(p[6]&&id!==this.leader&&now-this.lastActive>4500)this.elect(id);
     this.rescue(id,p,frame.aid,now);
    }
    const packet={id,p};
    if(craft)packet.speed=Number.isFinite(frame.speed)?Math.max(-40,Math.min(40,frame.speed)):0;
    if(craft)packet.craft=[frame.craft[0],Math.max(0,Math.min(55,frame.craft[1])),Math.max(-.4,Math.min(.4,frame.craft[2]))];
    if(this.mode==='night')shareAmmo(this,id,frame,this.states.get(id),now,packet,ammo);
    if(p[6]&&frame.fire===true&&!p[3])packet.fire=true;
    if(p[6]&&now>=pingAt&&['meet','help','danger','ride'].includes(frame.signal)){
     packet.signal=frame.signal;pingAt=now+1800;
    }
    if(typeof frame.held==='string'&&/^[a-z0-9_]{1,24}$/.test(frame.held))packet.held=frame.held;
    if(Array.isArray(frame.look)&&frame.look.length===9&&frame.look.every(i=>Number.isInteger(i)&&i>=0&&i<64))packet.look=frame.look;
    if(id===this.leader&&this.mode==='night'&&Array.isArray(frame.world)&&frame.world.length>=3&&frame.world.length<=31&&
       frame.world.every((row,i)=>Array.isArray(row)&&(i===0?(row.length===7||row.length===8||row.length===13):row.length===(i<3?10:11))&&row.every(v=>Number.isFinite(v)&&Math.abs(v)<1000000)))packet.world=frame.world;
    if(this.mode==='city'){
     // A fresh boarding request may arrive before a separate exit frame.
     if(Number.isInteger(frame.board)&&frame.board>ticket){ticket=frame.board;this.seats.delete(id);}
     this.rides(id,frame,packet,now);
     this.impacts.update(this,id,p,frame.speed,now);
     if(packet.ride&&frame.stop&&now>stopAt){
      stopAt=now+3000;this.send(packet.ride,{stop:id});
     }
     if(frame.refresh)this.streets.refresh(this,id,now);
     this.streets.police(this,id,frame,packet,now);
     this.streets.crowd(id,frame,packet,now);
     this.city(id,p,now,frame);
     this.traffic.update(this,id,frame,p,now);
    }
    this.broadcast(packet,id);
    if(id!==this.leader&&this.mode==='night'&&Array.isArray(frame.actions)){
     const actions=frame.actions.slice(0,30).filter(q=>Array.isArray(q)&&q.length===3&&q.every(Number.isFinite));
     if(actions.length)this.send(this.leader,{from:id,actions});
    }
   });
   const close=()=>{if(this.peers.get(id)===ws)this.leave(id);};
   ws.addEventListener('close',close);ws.addEventListener('error',close);
  }
  return new Response(null,{status:101,webSocket:pair[0]});
 }
}
