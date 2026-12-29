'use strict';
// Position-based dynamics on the same 18 joint skeleton used by Residents.
const Falls=(()=>{
 const bodies=new Map(),fixed=new Map(),lost=new Set();
 let actors=new WeakMap(),removed=new WeakSet();
 const dynamic=key=>typeof key==='object'&&key!==null;
 const dead=key=>dynamic(key)?removed.has(key):lost.has(key);
 const room=()=>survival||(!hub?M:districtInterior||ofloor||'street');
 function reset(){actors=new WeakMap();removed=new WeakSet();fixed.clear();bodies.clear();lost.clear();}
 function remember(key,a){(dynamic(key)?actors:fixed).set(key,{a,room:room()});}
 const sub=(a,b)=>a.map((v,k)=>v-b[k]);
 const norm=a=>Math.hypot(...a);
 const unit=a=>{const l=norm(a)||1;return a.map(v=>v/l);};
 const pairs=[[0,1],[1,2],[2,3],[3,4],[4,5],[3,6],[6,7],[7,8],[0,9],[9,10],[10,11],[3,12],[12,13],[13,14],[0,15],[15,16],[16,17],
  [6,12],[9,15],[0,3],[1,4],[2,5],[0,6],[0,12],[6,9],[12,15],[6,15],[12,9],[6,4],[12,4],[9,1],[15,1]];
 const child=[3,3,4,4,5,-1,7,8,-1,10,11,-1,13,14,-1,16,17,-1];
 const radii=[.134,.14,.15,.15,.115,.165,.094,.071,.068,.11,.084,.086,.094,.071,.068,.11,.084,.086];
 function fall(key,impulse){
  if(dead(key))return;
  (dynamic(key)?removed:lost).add(key);
  const cache=dynamic(key)?actors:fixed;
  const item=cache.get(key);cache.delete(key);
  if(!item||item.room!==room())return;
  const a=item.a,{px,pz,ang,y}=a,{j,pose}=Residents.snapshot(a);
  const c=Math.cos(ang),s=Math.sin(ang);
  const p=j.map(([u,v,w],i)=>{
   const m=i*16,Q=k=>pose[m+k]*u+pose[m+4+k]*v+pose[m+8+k]*w+pose[m+12+k];
   return [c*Q(0)-s*Q(2),Q(1),s*Q(0)+c*Q(2)];
  });
  const d=Math.atan2(px-x,pz-z)+Math.sin(t*21)*.39;
  const old=p.map(([u,v,w],i)=>{
   if(impulse){
    const scale=(1.16-.28*Math.min(v,1.8))/60;
    return [u-scale*impulse[0],v-scale*impulse[1],w-scale*impulse[2]];
   }
   const speed=(.19+Math.max(0,v-.68)*2.6)/60;
   return [u-speed*Math.sin(d)-.004*Math.sin(i*2),v-.001,w-speed*Math.cos(d)];
  });
  const links=pairs.map(([i,k])=>[i,k,norm(sub(j[i],j[k]))]);
  const reach=impulse?7:3;
  const walls=sol.filter(o=>o.r>px-reach&&o.l<px+reach&&o.k>pz-reach&&o.f<pz+reach&&(o.t??2)>.13);
  const body={a,j,p,old,links,walls,room:item.room,age:0,clock:0};
  if(bodies.size>=18)bodies.delete(bodies.keys().next().value);
  bodies.set(key,body);skin(body);
 }
 function integrate(b){
  const {p,old,links,walls,a}=b;
  for(let i=0;i<p.length;i++){
   const q=p[i],v=old[i],drag=q[1]<=radii[i]+.002?.65:.991;
   for(let k=0;k<3;k++){const delta=(q[k]-v[k])*drag;v[k]=q[k];q[k]+=delta;}
   q[1]-=9.81/3600;
  }
  for(let pass=0;pass<6;pass++){
   for(const [i,k,len] of links){
    const u=p[i],v=p[k],d=Math.hypot(v[0]-u[0],v[1]-u[1],v[2]-u[2])||.001;
    const f=.5*(1-len/d);
    for(let l=0;l<3;l++){const delta=(v[l]-u[l])*f;u[l]+=delta;v[l]-=delta;}
   }
   for(let i=0;i<p.length;i++){
    const q=p[i],r=radii[i];
    q[1]=Math.max(q[1],r);
    for(const o of walls){
     const X=q[0]+a.px,Z=q[2]+a.pz;
     if(X<o.l-r||X>o.r+r||Z<o.f-r||Z>o.k+r||q[1]>o.t+r||q[1]<o.v-r)continue;
     const h=[X-o.l+r,o.r+r-X,Z-o.f+r,o.k+r-Z,o.t+r-q[1]];
     const m=Math.min(...h),k=h.indexOf(m);
     if(k===4)q[1]+=m;else q[k<2?0:2]+=k%2?m:-m;
    }
   }
  }
 }
 function skin(b){
  const {p,j}=b,m=b.bones??=new Float32Array(288);
  for(let i=0;i<18;i++){
   const k=child[i]<0?i-1:child[i],u=unit(sub(j[k],j[i])),v=unit(sub(p[k],p[i]));
   let X=u[1]*v[2]-u[2]*v[1],Y=u[2]*v[0]-u[0]*v[2],Z=u[0]*v[1]-u[1]*v[0],W=1+u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
   if(W<1e-6){X=u[1];Y=-u[0];Z=W=0;}
   const f=2/(X*X+Y*Y+Z*Z+W*W||1),o=16*i;
   m.set([1-f*(Y*Y+Z*Z),f*(X*Y+Z*W),f*(X*Z-Y*W),0,
    f*(X*Y-Z*W),1-f*(X*X+Z*Z),f*(Y*Z+X*W),0,
    f*(X*Z+Y*W),f*(Y*Z-X*W),1-f*(X*X+Y*Y),0],o);
   for(let l=0;l<3;l++)m[o+12+l]=p[i][l]-j[i][0]*m[o+l]-j[i][1]*m[o+l+4]-j[i][2]*m[o+l+8];
   m[o+15]=1;
  }
 }
 function tick(dt){
  for(const [key,b] of bodies){
   b.age+=dt;
   if(b.age>(b.room?.live?5:36)){bodies.delete(key);continue;}
   if(b.room!==room()||b.age>3.5)continue;
   b.clock+=Math.min(dt,.067);
   while(b.clock>=1/60){integrate(b);b.clock-=1/60;}
   skin(b);
  }
 }
 function draw(){
  for(const b of bodies.values())if(b.room===room()){
   const a=b.a;
   Residents.queue(a.px,a.pz,a.y,0,'down',0,{...a.o,bodyKey:null,fallen:b.bones},a.index);
  }
 }
 return {revive(key){bodies.delete(key);removed.delete(key);},reset,remember,fall,tick,draw,dead,bodies};
})();
