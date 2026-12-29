// Fleet indices match the city wire format. Width, length and relative mass.
const hulls=[null,[.69,1.79,.32],[1.78,3.91,.81],[1.89,4.71,1],[2.11,5.24,1.48],[1.94,4.38,1],[1.98,4.96,1.19],[2.16,5.14,1.66]];
function body(p,speed,at){
 const [x,z,yaw,id]=p;
 if(!p[6]||!Number.isInteger(id)||!hulls[id]||!Number.isFinite(speed))return;
 const [width,length,mass]=hulls[id];
 const v=Math.max(-8,Math.min(16,speed)),u=Math.sin(yaw),w=-Math.cos(yaw);
 return {x,z,id,at,mass,vx:u*v,vz:w*v,axes:[[u,w],[-w,u]],
  radius:(a,b)=>(length*Math.abs(u*a+w*b)+width*Math.abs(u*b-w*a))/2};
}
export function resolve(A,B){
 const dx=B.x-A.x,dz=B.z-A.z;
 if(dx*dx+dz*dz>42)return;
 let gap=-Infinity,u,w;
 for(const [a,b] of [...A.axes,...B.axes]){
  const d=a*dx+b*dz,edge=Math.abs(d)-A.radius(a,b)-B.radius(a,b);
  if(edge>.23)return;
  if(edge>gap){gap=edge;u=a*Math.sign(d);w=b*Math.sign(d);}
 }
 const closing=(A.vx-B.vx)*u+(A.vz-B.vz)*w;
 if(closing<1.1)return;
 const impulse=1.22*closing/(1/A.mass+1/B.mass);
 const result=(car,k)=>[car.id,car.vx+u*k,car.vz+w*k,Math.abs(k),car.x,car.z];
 return [result(A,-impulse/A.mass),result(B,impulse/B.mass)];
}
export class RoomImpacts{
 drivers=new Map();
 locks=new Map();
 leave(id){
  this.drivers.delete(id);
  for(const pair of this.locks.keys())if(pair.split('/').includes(String(id)))this.locks.delete(pair);
 }
 update(room,id,p,speed,now){
  let a=body(p,speed,now);
  if(!a){this.leave(id);return;}
  const prev=this.drivers.get(id);
  // A client can stop at the contact face before its next 100 ms update.
  if(prev&&prev.id===a.id&&now-prev.at<200&&Math.hypot(a.x-prev.x,a.z-prev.z)<2.5&&Math.abs(speed)<.5){
   a.prior=[prev.vx,prev.vz];
  }
  this.drivers.set(id,a);
  for(const [peer,b] of this.drivers){
   if(peer===id||now-b.at>300)continue;
   const pair=Math.min(id,peer)+'/'+Math.max(id,peer);
   if(now<this.locks.get(pair))continue;
   const moving=q=>q.prior?{...q,vx:q.prior[0],vz:q.prior[1]}:q;
   const hit=resolve(moving(a),moving(b));
   if(!hit)continue;
   this.locks.set(pair,now+650);
   for(const [who,car,impact] of [[id,a,hit[0]],[peer,b,hit[1]]]){
    car.vx=impact[1];car.vz=impact[2];delete car.prior;
    room.send(who,{impact});
   }
  }
 }
}
