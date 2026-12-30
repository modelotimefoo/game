'use strict';

// Fictional equipment shared by the campaign and Blackout.
const Relics=(()=>{
 const items={
  frost:{name:'Winterglass',kind:'FROST PROJECTOR',price:840,mag:18,pack:90,rate:.18,damage:32,range:22,spread:.006,auto:true,noise:8,reward:300,color:'#60e7ff',sound:1220},
  arc:{name:'Storm Choir',kind:'CHAIN ARC',price:1350,mag:9,pack:45,rate:.49,damage:60,range:28,spread:.005,auto:false,noise:13,reward:300,color:'#d899ff',sound:750},
  nova:{name:'Sunfall',kind:'NOVA PULSE',price:1550,mag:6,pack:36,rate:.75,damage:90,range:26,spread:.003,auto:false,noise:20,reward:300,color:'#ffa14f',sound:410}
 };
 function model(id){
  const a=items[id],u=.21,v=-.225+walking*.002*Math.sin(t*9),w=-.56+.045*recoil;
  const part=(x,y,z,b,h,d,color,m=armMat[id])=>finishBox(x+u,y+v,z+w,b,h,d,color,m);
  part(.05,-.14,.22,.14,.18,.23,outfit().jacket[2],5);
  part(.012,-.08,.116,.12,.13,.15,outfit().hands[2],0);
  part(0,0,0,.145,.14,.34,'#879095');
  part(0,.076,0,.055,.018,.23,a.color,80);
  const charge=Motion.pose();
  const count=id==='frost'?3:id==='arc'?2:6;
  for(let i=0;i<count;i++){
   const q=(i/count)*Math.PI*2+charge.p*2*Math.PI+(id==='nova'?t*.9:0);
   const radius=.09+.052*charge.lift;
   const x=radius*Math.cos(q),y=radius*Math.sin(q);
   part(x,y,-.125,.042,.05,id==='arc'?.5:.34,'#8595ad');
   part(x,y,.047,.039,.045,.02,a.color,80);
  }
  for(let i=0;i<4;i++)part(0,-.045+i*.026,.174,.062,.01,.012,i<4*mag[id]/a.mag?a.color:'#222833',80);
 }
 function pulse(id,hit,kind,X,Y,Z){
  const a=items[id],src=[X,Y,Z];
  const beam=(o,p)=>cityFx.push({p,o,at:t,color:a.color});
  beam([x,height-.16,z],src);
  if(kind!=='zombie'&&kind!=='guard')return;
  if(id==='frost'){hit.stun=t+1.55;hit.chill=t+3;return;}
  const targets=(survival?survival.live:bots).filter(q=>q!==hit&&!q.dead&&q.h>0);
  const origin=id==='arc'?4.5:3;
  const group=targets.map(q=>({q,d:Math.hypot(q.x-hit.x,q.z-hit.z)}))
   .filter(({q,d})=>d<origin&&clearShot(hit.x,hit.z,q.x,q.z,1.1,1.1)).sort((a,b)=>a.d-b.d);
  if(id==='nova')cityFx.push({p:src,at:t,ring:true,color:a.color});
  for(const {q,d} of group.slice(0,id==='arc'?3:12)){
   if(id==='arc')beam(src,[q.x,1.1,q.z]);
   q.h=Math.max(0,q.h-upgraded(id)*(id==='arc'?42:65*(1-d/4)));q.stun=t+.31;
   if(q.h)continue;
   if(survival)zombieDown(q,false);
   else{Falls.fall(q);disabled++;payout+=a.reward;}
  }
 }
 function ring(e,age){
  const [x,y,z]=e.p,r=age*6.3;
  for(let i=0;i<20;i++){
   const point=k=>[x+r*Math.cos(k*Math.PI/10),y*.65,z+r*Math.sin(k*Math.PI/10)];
   atlasBeam(point(i),point(i+1),.04*(1-age*1.9),e.color,80);
  }
 }
 return {items,model,pulse,ring};
})();
