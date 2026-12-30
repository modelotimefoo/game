import './src/traffic-lanes.js';

// Advance once per room, even when members are in different districts.
export class StreetFleet {
 constructor(){
  const lanes=globalThis.makeTrafficLanes({east:[-52,-18],south:[-40,-12,12]});
  this.cars=lanes.districtCars;
  this.point=lanes.trafficPoint;
  for(const c of this.cars){
   c.rev=0;
  }
 }
 last=0;
 sent=0;
 tickets=new Map();
 drop(c,now,park){
  c.owner=0;c.rev++;c.speed=0;c.park=park;
  c.wait=park?0:now+12000;
  this.sent=0;
 }
 leave(id,now){
  this.tickets.delete(id);
  for(const c of this.cars)if(c.owner===id)this.drop(c,now,c.lastPose);
 }
 advance(now,states,streets){
  const dt=Math.min(.25,(now-this.last)/1000);
  if(dt<.075)return;
  this.last=now;
  const obstacles=[];
  for(const {at,p} of states.values())if(p[6]&&now-at<2500)obstacles.push([p[0],p[1],p[3]?5.3:3.1]);
  if(streets)for(const patrol of streets.patrols.values()){
   if(now-patrol.at>1500)continue;
   for(const [id,x,z] of patrol.units)obstacles.push([x/100,z/100,id===-1?5.3:3]);
  }
  for(const c of this.cars)if(c.park)obstacles.push([...c.park.slice(0,2),5.3]);
  for(const c of this.cars){
   if(c.owner||c.park||c.wait>now)continue;
   const occupied=(p,extra=0)=>obstacles.some(([x,z,r])=>Math.hypot(p.x-x,p.z-z)<r+extra);
   const blocked=at=>this.cars.some(q=>q!==c&&!q.owner&&!q.park&&!q.wait&&q.mill===c.mill&&q.waterfront===c.waterfront&&q.east===c.east&&(q.at-at+c.length)%c.length<7.2);
   if(c.wait){
    for(let i=0;i<16;i++){
     const offset=i*c.length/16,at=(c.at+offset)%c.length;
     if(occupied(this.point(c,offset),35)||blocked(at)||blocked(at-7))continue;
     c.at=at;c.wait=0;c.rev++;break;
    }
    continue;
   }
   const stop=blocked(c.at)||occupied(this.point(c,2.4));
   c.speed=Math.max(0,Math.min(4.4,c.speed+dt*(stop?-10:2.3)));
   const step=c.speed*dt;
   if(occupied(this.point(c,step)))c.speed=0;
   else c.at=(c.at+step)%c.length;
  }
 }
 snapshot(){
  return this.cars.map(c=>c.park?[-2,c.rev,...c.park]:c.owner||c.wait?[-1,c.rev]:
   [Math.round(c.at*100),c.rev,Math.round(c.speed*100)]);
 }
 update(room,id,frame,p,now){
  this.advance(now,room.states,room.streets);
  const owned=this.cars.find(c=>c.owner===id);
  if(owned){
   if(Array.isArray(frame.release)&&this.cars[frame.release[0]]===owned&&frame.release[1]===owned.rev){
    const [,,x,z,yaw]=frame.release;
    const safe=[x,z,yaw].every(Number.isFinite)&&x>=(z>94?-187:-61)&&x<=61&&Math.abs(z)<=321&&Math.hypot(p[0]-x,p[1]-z)<5;
    this.drop(owned,now,safe?[x,z,yaw]:null);
   }else if(p[3]>=2&&!frame.ride)owned.lastPose=p.slice(0,3);
   else if(!frame.claim||frame.claim[0]!==this.tickets.get(id))this.drop(owned,now,owned.lastPose);
  }
  const req=frame.claim;
  if(Array.isArray(req)&&Number.isSafeInteger(req[0])&&req[0]>(this.tickets.get(id)||0)){
   const [ticket,i,rev]=req,c=Number.isInteger(i)&&this.cars[i];
   this.tickets.set(id,ticket);
   let pose;
   if(c&&!c.owner&&!c.wait&&c.rev===rev&&!p[3]&&!frame.ride&&p[6]&&p[5]>0&&!this.cars.some(q=>q.owner===id)){
    const {x,z,yaw}=this.point(c),pos=c.park||[x,z,yaw];
    if(Math.hypot(pos[0]-p[0],pos[1]-p[1])<4.6){
     pose=pos;c.lastPose=pos;c.park=null;c.owner=id;c.rev++;this.sent=0;
    }
   }
   room.send(id,{claim:ticket,pose,rev:c?.rev});
  }
  if(now-this.sent>=145){room.broadcast({traffic:this.snapshot()});this.sent=now;}
 }
}
