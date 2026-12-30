// Coordinates are in centimetres. A session number prevents delayed hits
// from targeting the next person to use a vacated player slot.
const tuple=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<10000000);
const position=([,x,z])=>x>=(z>9400?-18700:-6100)&&x<=6100&&Math.abs(z)<=32100;
const range=(p,row)=>Math.hypot(p[0]-row[1]/100,p[1]-row[2]/100);

export class StreetEvents {
 patrols=new Map();
 residents=new Map();
 serial=0;
 join(room,id){
  this.patrols.set(id,{session:++this.serial,units:[],at:0,removed:new Set(),ticket:0,vitals:new Map()});
  this.refresh(room,id,Date.now());
 }
 refresh(room,id,now){
  const state=this.patrols.get(id);
  if(now-(state.refreshAt||0)<1000)return;
  state.refreshAt=now;
  if(this.residents.size)room.send(id,{crowd:[...this.residents.values()].map(q=>q.row)});
 }
 leave(id){
  this.patrols.delete(id);
  for(const q of this.residents.values())if(q.owner===id)q.at=0;
 }
 police(room,id,msg,packet,now){
  const state=this.patrols.get(id),p=packet.p;
  const squad=p[6]&&p[7]&&Array.isArray(msg.squad)?msg.squad.slice(0,5):[];
  state.at=now;
  state.units=squad.filter(r=>tuple(r,8)&&r[7]>=0&&r[7]<=35&&position(r)&&r[0]>=-1&&r[4]>=0&&r[4]<=1200&&r[6]>=0&&r[6]<=3);
  for(const key of state.removed)if(!state.units.some(r=>r[0]===key))state.removed.delete(key);
  state.units=state.units.filter(r=>!state.removed.has(r[0]));
  for(const key of state.vitals.keys())if(!state.units.some(r=>r[0]===key))state.vitals.delete(key);
  for(const r of state.units)if(state.vitals.has(r[0]))r[7]=Math.min(r[7],state.vitals.get(r[0]));
  if(state.units.length){packet.squad=state.units;packet.session=state.session;}
  if(p[7])packet.stars=[1,2,3].includes(msg.stars)?msg.stars:1;
  if(Array.isArray(msg.loss))for(const key of msg.loss.slice(0,4)){
   if(Number.isSafeInteger(key)&&key>=0)room.broadcast({officer:[id,state.session,key,1,id]},id);
  }
  if(!tuple(msg.assist,5))return;
  const [ticket,target,session,key,damage]=msg.assist;
  if(ticket<=state.ticket)return;
  state.ticket=ticket;
  room.send(id,{handled:ticket});
  const squadOwner=this.patrols.get(target);
  if(!p[6]||p[5]<=0||p[3]||packet.ride||target===id||key<0||squadOwner?.session!==session||
     now-squadOwner.at>1300||now-(state.hitAt||0)<85||damage<0||damage>500)return;
  const unit=squadOwner.units.find(r=>r[0]===key);
  if(!unit||squadOwner.removed.has(key)||range(p,unit)>(damage?400:2.65))return;
  state.hitAt=now;
  const vital=Math.max(0,unit[7]-damage),kill=+!vital;unit[7]=vital;
  if(kill)squadOwner.removed.add(key);else squadOwner.vitals.set(key,vital);
  room.broadcast({officer:[target,session,key,kill,id,vital]});
 }
 crowd(id,msg,packet,now){
  if(!packet.p[6]||!Array.isArray(msg.crowd))return;
  const rows=[];
  for(const r of msg.crowd.slice(0,48)){
   if(!tuple(r,8)||r[7]<0||r[7]>35||!position(r)||r[0]<0||r[0]>=64||r[4]<0||r[4]>8||r[5]<0||r[5]>1||range(packet.p,r)>(r[6]&&r[7]<35?400:54))continue;
   const [key,,,,pose,,take]=r,old=this.residents.get(key);
   if(old?.row[4]===8)continue;
   // The nearby player who provokes a reaction gets to simulate it.
   if(old&&old.owner!==id&&now-old.at<1100&&!take&&pose!==8)continue;
   if(old&&now-old.at<1100&&Math.hypot(old.row[1]-r[1],old.row[2]-r[2])>800)continue;
   if(old)r[7]=Math.min(old.row[7],r[7]);
   this.residents.set(key,{row:r,owner:id,at:now});
   rows.push(r);
  }
  if(rows.length)packet.crowd=rows;
 }
}
