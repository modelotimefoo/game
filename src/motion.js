'use strict';

// Animation and foley share the simulation clock so pause and weapon swaps
// cannot leave a magazine change sounding after the player cancels it.
const Motion=(()=>{
 const smooth=n=>{const v=clamp(n,0,1);return v*v*(3-2*v);};
 function cycle(){
  if(!reload||reloadId!==selected()||actionAnim.kind!=='reload')return 0;
  return animP();
 }
 function pose(){
  const p=cycle(),lift=smooth(p/.26)*smooth((1-p)/.27);
  const pull=smooth((p-.16)/.23)*smooth((.69-p)/.22);
  const snap=Math.sin(Math.PI*smooth((p-.72)/.19));
  return {p,lift,pull,snap};
 }
 function tick(){
  const p=cycle();
  if(!p)return;
  const pitch=reloadId==='awp'||reloadId==='rocket'?.72:reloadId==='usp'||reloadId==='glock'?1.23:1;
  const cell=Relics.items[reloadId]||reloadId==='raygun';
  const stages=[.14,.34,.68,.83];
  while(p>=stages[actionAnim.stage]){
   const i=actionAnim.stage++;
   if(i===1){grit(.21,.064,1100,-.32);continue;}
   const hz=[820,0,420,1260][i]*pitch,pan=i===2?-.16:.14;
   grit(.064,.13,hz*4,pan);
   tone(hz,hz*.59,.07,.055,'triangle',.016,pan);
   if(i===2)tone(168,65,.14,.12,'sine',0,pan);
   if(cell)tone(i===0?1150:310,i===0?260:1430,.21,.048,'sine',.02,pan);
  }
 }
 function blast(id){
  if(!Relics.items[id]&&id!=='raygun'&&id!=='rocket'){
   gunAudio(id);
   if(importedAudio[id]?.length)return;
   const hard=acousticSurface(x,z)!=='gravel',quiet=id==='usp'||id==='mp5'||id==='m4';
   const g=(quiet?.032:.059)*(hard?1:.4);
   grit(.042,g,5900,.4,.042);
   if(hard){
    tone(3270+Math.random()*560,2460,.096,g*.47,'sine',.31,.62);
    grit(.035,g*.6,5800,.72,.42);
   }
   return;
  }
  if(id==='rocket'){
   grit(.44,.27,740);tone(143,32,.39,.21,'sine');grit(.35,.13,2100,.18,.065);return;
  }
  const root=Relics.items[id]?.sound||960;
  const [end,span,noise]=({frost:[620,.18,6800],arc:[92,.27,4900],nova:[46,.48,1300],raygun:[175,.22,2600]})[id];
  tone(root,end,span,.096,'triangle');
  tone(root*1.51,end*1.02,span*.84,.044,'sine',.014,.19);
  grit(span*.7,.106,noise,-.15);
  if(id==='arc')for(let i=1;i<=3;i++)grit(.045,.135,4200,i%2?.4:-.4,i*.048);
  if(id==='nova')tone(175,35,.49,.24,'sine');
  if(id==='frost')tone(2400,3650,.15,.031,'sine',.06,-.25);
 }
 // Rotate the mesh around the wrist, including normals, without moving the sight ray.
 function present(){
  const {lift,snap}=pose(),id=selected(),pistol=id==='usp'||id==='glock';
  const kick=recoil*recoil*(pistol?.17:id==='awp'?.16:id==='mp5'?.052:.095);
  const breath=scoped?0:Math.sin(t*2.2)*.0022;
  const turn=lift*.69,ct=Math.cos(turn),st=Math.sin(turn);
  const bob=weight*(scoped?.16:1)*(1-lift),sway=bob*Math.sin(gait*Math.PI);
  const roll=sway*.035+lift*-.46+.055*snap+.023*recoil;
  const pitch=kick+.07*lift-.07*snap-.054*landing();
  const dip=breath+.11*lift-.032*landing()-.013*bob*Math.cos(gait*2*Math.PI);
  const cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch);
  for(let i=0;i<V.length;i+=10){
   for(let k=i;k<=i+3;k+=3){
    const pos=k===i,ax=pos?.19:0,ay=pos?-.22:0,az=pos?-.39:0;
    const u=V[k]-ax,v=V[k+1]-ay,w=V[k+2]-az,h=v*cp-w*sp;
    const lateral=u*cr-h*sr,depth=w*cp+v*sp;
    V[k]=ax+lateral*ct+depth*st+(pos?sway*.015-.068*lift:0);
    V[k+1]=ay+u*sr+h*cr+(pos?dip:0);
    V[k+2]=az+depth*ct-lateral*st+(pos?.035*snap-.15*lift:0);
   }
  }

 }
 function growl(b,attack=false){
  const [v,pan,oc]=spatial(b);
  if(v<.055)return;
  const hz=(b.heavy?49:b.fast?114:75)*(1+.12*Math.sin(b.phase||0));
  const gain=v*(attack?.14:.094),d=attack?.31:.79,peak=attack?1.86:1.26;
  for(const n of [1,1.037,2.03]){
   tone(hz*n,hz*n*peak,d*.42,gain/n,'triangle',0,pan);
   tone(hz*n*peak,hz*n*.72,d*.76,gain*.8/n,'triangle',d*.23,pan);
  }
  grit(d,gain*.81,oc*(attack?1640:810),pan,.04);
 }
 function sting(clear,heavy=false){
  const notes=clear?[196,247,294,392]:heavy?[73,69,55,37]:[98,104,73];
  notes.forEach((n,i)=>tone(n,n*.987,.49,.068,'triangle',i*.114,i%2?.22:-.22));
  tone(clear?146:113,clear?98:39,.6,.18,'sine');grit(.47,.105,heavy?790:1380);
 }
 function armorBreak(absorbed){
  if(!absorbed||armor>0)return;
  grit(.13,.19,5600);
  for(const [i,hz] of [1820,1150,675].entries()){
   tone(hz,hz*.77,.15,.056,'triangle',i*.048,i%2?.32:-.32);
  }
  notice('Armor depleted');
 }
 function dispatch(n){
  const [v,pan,oc]=spatial(n);
  grit(.32,.21*v,2100*oc,pan);
  tone(580,790,.094,.18*v,'triangle',.056,pan);
  tone(730,650,.084,.15*v,'sine',.16,pan);
  grit(.055,.18*v,2900*oc,pan,.29);
 }
 function swish(){
  grit(.16,.104,1640,-.28);grit(.094,.075,3050,.22,.055);
 }
 function thump(b){
  const [v,pan]=spatial(b);
  tone(178,46,.18,.21*v,'sine',0,pan);
  grit(.074,.17*v,2400,pan);grit(.21,.088*v,610,pan,.02);
 }
 let gait=0,weight=0,touchdown=-10;
 function resetFeet(){gait=weight=0;touchdown=-10;}
 function land(low){
  touchdown=t;gait=weight=0;
  tone(113,49,.14,low?.035:.099,'sine');
  grit(.12,low?.026:.065,1600,.2,.065);
 }
 function landing(){
  const u=(t-touchdown)/.32;
  return u<0||u>1?0:Math.sin(Math.PI*u)*(1-u)**2*2.4;
 }
 function feet(stride,low,dt){
  const grounded=jumpY<.035&&jumpV===0;
  const running=walking>4;
  const target=grounded&&stride>.0001?(low?.4:running?1:.65):0;
  weight+=(target-weight)*(1-Math.exp(-dt*16));
  if(!grounded||!stride)return;
  const before=Math.floor(gait);
  gait+=stride/(low?.78:running?1.19:1.05);
  if(before===Math.floor(gait)||!hub||raid||survival&&!survival.city)return;
  footAudio(acousticSurface(x,z),low,running?1.32:1);
  if(running)grit(.12,.041,1420,before%2?.22:-.22,.052);
 }
 function surface(a,b){
  if(b< -48){
   if(Math.abs(a+35)<7&&Math.abs(b+114)<5)return 'wood';
   if(Math.abs(a-32)<9&&Math.abs(b+186)<7)return 'metal';
   return roughGround(a,b)?'gravel':'asphalt';
  }
  if(Briar.east.some(u=>Math.abs(a-u)<Briar.half)||Briar.south.some(v=>Math.abs(b-v)<Briar.half))return 'asphalt';
  const room=Briar.sites.find(q=>q.kind==='row'&&Math.abs(a-q.x)<q.w/2&&Math.abs(b-q.z)<q.d/2);
  if(room)return ['foundry','quay','lofts'].includes(room.id)?'concrete':'wood';
 }
 let motor=null;
 function engine(){
  const kind=driving&&!County.air&&mode==='play'&&volume&&ac?.state==='running'&&vehicles[Rides.current()]?.kind;
  if(!kind||kind==='bike'){
   if(motor){
    const now=ac.currentTime;
    motor.level.gain.setTargetAtTime(0,now,.026);
    for(const voice of motor.osc)voice.stop(now+.14);
    motor=null;
   }
   return;
  }
  const now=ac.currentTime;
  if(!motor){
   const level=ac.createGain(),filter=ac.createBiquadFilter();
   level.gain.value=0;filter.frequency.value=380;
   filter.connect(level);level.connect(master);
   const osc=['triangle','sawtooth','sine'].map(type=>{
    const voice=ac.createOscillator();voice.type=type;voice.connect(filter);voice.start();return voice;
   });
   motor={level,filter,osc,next:0,gear:0};
  }
  if(now<motor.next)return;
  motor.next=now+.04;
  const speed=Math.abs(driveSpeed),gear=speed>7.6?2:speed>4.1?1:0;
  const throttle=keys.has('KeyW')||keys.has('ArrowUp');
  const rpm=(kind==='car'?39:31)+speed*9-gear*17+(throttle?8:0)+1.35*Math.sin(t*12);
  if(gear!==motor.gear&&now>=(motor.shift||0)){
   grit(.13,.071,570);motor.shift=now+.34;
  }
  motor.gear=gear;
  motor.osc.forEach((o,i)=>o.frequency.setTargetAtTime(rpm*[1,2.018,3][i],now,.07));
  motor.filter.frequency.setTargetAtTime(170+speed*24+(throttle?190:0),now,.08);
  motor.level.gain.setTargetAtTime(.022+speed*.0016+(throttle?.017:0),now,.068);
 }
 return {armorBreak,dispatch,swish,thump,feet,land,landing,resetFeet,tick,pose,present,blast,growl,sting,surface,engine};
})();

// Cosmetic effects use the resolved hit, never a second aim or damage ray.
// Retire effects when collision geometry changes (floor, mode or interior).
const ShotFX=(()=>{
 const marks=[],cases=[];
 let world;
 function sync(){
  if(world!==sol){marks.length=cases.length=0;world=sol;}
  while(marks.length&&t-marks[0].at>9)marks.shift();
  while(cases.length&&t-cases[0].at>2.6)cases.shift();
 }
 function fire(id,result,axes){
  sync();
  const {kind,X,Y,Z,solid}=result;
  const [right,up,f]=axes;
  const pistol=id==='glock'||id==='usp';
  const seed=shots*2.39996;
  const origin=[x,height,z].map((v,i)=>v+right[i]*(scoped?.064:.245)-up[i]*.156+f[i]*.54);
  const velocity=right.map((v,i)=>v*(1.75+.28*Math.cos(seed))+f[i]*.28+(i===1?1.35+.24*Math.sin(seed):0));
  const drop=Math.max(0,origin[1]-.012);
  const land=(velocity[1]+Math.sqrt(velocity[1]**2+19.62*drop))/9.81;
  cases.push({origin,velocity,land,seed,at:t,size:pistol?.031:.049});
  if(cases.length>9)cases.shift();
  if(kind!=='wall'&&kind!=='camera'&&kind!=='node')return;
  const point=[X,Y,Z];
  let axis=1,sign=1,material=acousticSurface(X,Z);
  if(solid){
   const faces=[[0,-1,solid.l],[0,1,solid.r],[1,-1,solid.v],[1,1,solid.t],[2,-1,solid.f],[2,1,solid.k]];
   [axis,sign]=faces.reduce((a,b)=>Math.abs(point[a[0]]-a[2])<Math.abs(point[b[0]]-b[2])?a:b);
   material=({2:'wood',34:'wood',4:'metal',46:'metal',7:'metal',5:'carpet'})[solid.mat]||'concrete';
  }else if(kind!=='wall')material='metal';
  const n=[0,0,0],a=(axis+1)%3,b=(axis+2)%3;
  n[axis]=sign;
  point[axis]+=.009*sign;
  marks.push({at:t,point,n,a,b,sign,seed,material,stamp:kind==='wall'});
  if(marks.length>24)marks.shift();
  return material;
 }
 function mark(q){
  const {at,point,n,a,b,sign,seed,material}=q,age=t-at;
  const metal=material==='metal',wood=material==='wood',soft=wood||material==='carpet';
  const edge=metal?'#969eac':wood?'#c18c58':soft?'#51423c':'#958a7c';
  const radius=metal?.044:soft?.052:.066;
  const atPoint=(angle,r,d)=>{
   const p=point.map((v,i)=>v+d*n[i]);
   p[a]+=Math.cos(angle)*r;p[b]+=Math.sin(angle)*r*sign;return p;
  };
  if(q.stamp){
   const border=i=>atPoint(seed+i*Math.PI/5,radius*(.83+.2*Math.sin(seed+(i%10)*23)),0);
   const inner=i=>atPoint(seed+i*Math.PI/5,radius*.52,.001);
   for(let i=0;i<10;i++){
    atlasQuad(inner(i),border(i),border(i+1),inner(i+1),i%3?edge:'#514942',20);
    atlasTri(point,inner(i),inner(i+1),'#18181b',20);
   }
  }
  if(age>.42)return;
  for(let i=0;i<(metal?13:soft?5:9);i++){
   const life=.19+(i%5)*.055;
   if(age>=life)continue;
   const angle=seed+i*2.4,speed=(metal?3.4:1.8)*(.57+.45*Math.cos(i*19+seed));
   function path(u){
    const p=atPoint(angle,u*speed,.018+u*(.58+(i%4)*.34));
    p[1]-=4.9*u*u;
    return p;
   }
   const end=path(age+.014);
   if(end[1]<0)continue;
   const start=path(Math.max(0,age-(metal?.046:wood?.027:.013)));
   atlasBeam(start,end,(metal?.014:.032)*(1-age/life),metal?(age<life*.35?'#fff3bc':'#ff9639'):i%2?edge:'#66584a',metal?80:20);
  }
 }
 function casing(q){
  const {origin,velocity,seed,size,land}=q,age=t-q.at,after=Math.max(0,age-land);
  const travel=Math.min(land,age)+Math.min(after,.24)*.32;
  const p=origin.map((v,i)=>v+velocity[i]*travel);
  p[1]=after?.012+Math.max(0,after*(1.06-4.9*after)):p[1]-4.9*age*age;
  const angle=seed+Math.min(age,land+.22)*27;
  const tumble=Math.sin(angle*.67)*Math.max(0,1-after*6);
  const dir=[Math.cos(angle),tumble,Math.sin(angle)];
  const end=k=>p.map((v,i)=>v+dir[i]*size*k);
  atlasBeam(end(-.5),end(.5),.015,'#d6a251',20);
  atlasBeam(end(-.56),end(-.41),.018,'#ffdb84',20);
 }
 function draw(){
  sync();
  for(const q of marks)mark(q);
  for(const q of cases)casing(q);
 }
 function flash(id,w,h,z){
  const quiet=id==='mp5'||id==='m4'||id==='usp';
  const size=(quiet?.093:.185)*clamp((beam.until-t)/.032,.14,1);
  // Motion.present applies recoil to the flash and weapon together.
  for(const i of [0,1,2,0,2,3]){
   const u=i===1||i===2?1:-1,v=i>=2?1:-1;
   V.push(w+size*u,h+size*v,z-.008,0,0,1,u,v,shots%19,79);
  }
 }
 return {draw,fire,flash};
})();

// Keep feedback on the simulation clock. Only the direction at impact is
// retained, so the indicator cannot track an attacker behind cover.
const CombatHUD=(()=>{
 const hits=[];
 let scene,confirmation;
 function sync(){
  if(scene!==sol){scene=sol;hits.length=0;confirmation=null;}
 }
 function incoming(source,shielded=false){
  sync();
  if(!source)return;
  const dx=source.x-x,dz=source.z-z;
  if(Math.hypot(dx,dz)<.001)return;
  const bearing=Math.atan2(dx,-dz);
  const i=hits.findIndex(q=>Math.cos(q.bearing-bearing)>.91);
  if(i>=0)hits.splice(i,1);
  hits.push({bearing,shielded,at:t});
  if(hits.length>3)hits.shift();
 }
 function hit(target,critical,device=false){
  sync();
  confirmation={target,critical,device,at:t};
 }
 function sight(projection){
  const el=$('cross'),id=selected();
  const armed=!!(id&&!driving&&!survival?.down&&!survival?.swing);
  el.classList.toggle('armed',armed);
  if(!armed)return;
  const loading=reloadId===id&&reload>t;
  const gap=Math.round(clamp((scoped?3:5)+shotSpread(arms[id])*projection*innerHeight*.5,3,28));
  const state=loading?'loading':!mag[id]?'dry':mag[id]<=Math.floor(arms[id].mag*.2)?'low':'ready';
  const progress=loading?Math.round(360*clamp(1-(reload-t)/Math.max(.01,reloadDuration),0,1)):0;
  const stamp=state+'|'+gap+'|'+progress;
  if(el.dataset.stamp===stamp)return;
  el.dataset.stamp=stamp;el.dataset.ammo=state;
  el.style.setProperty('--gap',gap+'px');
  el.style.setProperty('--sweep',progress+'deg');
 }
 function draw(heading,projection=1){
  if(mode==='play')sight(projection);
  sync();
  const show=mode==='play';
  const arcs=$('incoming').children;
  while(hits.length&&t-hits[0].at>.92)hits.shift();
  for(let i=0;i<arcs.length;i++){
   const el=arcs[i],q=hits[i];
   if(!show||!q){if(!el.hidden)el.hidden=true;continue;}
   const age=t-q.at;
   el.hidden=false;
   el.classList.toggle('shielded',q.shielded);
   el.style.opacity=clamp((.92-age)*2,0,1);
   el.style.transform='rotate('+(q.bearing-heading)+'rad)';
  }
  const marker=$('confirmHit'),q=confirmation;
  if(!q||!show||t-q.at>.29){marker.hidden=true;return;}
  const down=!q.device&&(q.target.dead||q.target.h<=0||Falls.dead(q.target));
  const age=t-q.at;
  if(down&&!q.confirmed){
   q.confirmed=true;
   tone(q.critical?1240:820,q.critical?820:490,.085,.036,'sine');
  }
  marker.hidden=false;
  marker.classList.toggle('critical',q.critical);
  marker.classList.toggle('down',down);
  marker.classList.toggle('device',q.device);
  marker.style.opacity=clamp((.29-age)*7,0,1);
  marker.style.transform='translate(-50%,-50%) scale('+(1+.35*Math.max(0,1-age*10))+')';
 }
 return {incoming,hit,draw};
})();

// Read the same magazine, reserve and timer used by firing and reloads.
// Avoid changing the layout on every frame while the values are stable.
function combatReadout(){
 const panel=$('vitals'),id=driving?null:selected();
 const active=mode==='play'&&!!(survival||raid||!hub||id||hp<100||armor);
 panel.hidden=!active;
 if(!active)return;
 const gun=id&&arms[id],rounds=id?mag[id]:0,reserve=id?stock[id]:0;
 const loading=!!(id&&reloadId===id&&reload>t);
 const low=!!(gun&&!loading&&rounds<=Math.max(1,Math.floor(gun.mag*.2)));
 const remaining=loading?Math.ceil((reload-t)*10):0;
 const percent=loading?Math.round(100*clamp(1-(reload-t)/Math.max(.01,reloadDuration),0,1)):0;
 const spare=low?backupSlot():-1,trade=!!(low&&survival?.city&&Blackout.tradeReady());
 const stamp=[hp,armor,id,rounds,reserve,remaining,percent,spare,trade,TouchPad.enabled].join('|');
 if(panel.dataset.state===stamp)return;
 panel.dataset.state=stamp;
 panel.classList.toggle('critical',hp<=30);
 panel.classList.toggle('low',low);
 panel.classList.toggle('loading',loading);
 $('gunReadout').hidden=!gun;
 $('hpValue').textContent=hp;
 $('plateValue').textContent=armor;
 panel.style.setProperty('--health',clamp(hp,0,100)+'%');
 panel.style.setProperty('--plate',clamp(armor,0,100)+'%');
 if(!gun)return;
 $('magValue').textContent=rounds;
 $('reserveValue').textContent=reserve===Infinity?'∞':reserve;
 $('gunState').textContent=loading?'Reload '+(remaining/10).toFixed(1)+'s':
  low?(trade?'Trade':reserve?(TouchPad.enabled?'Tap Reload':'R · Reload'):rounds?'Low ammo':spare>=0?(TouchPad.enabled?'Tap Swap':'R · Swap'):'Empty'):gun.name;
 panel.style.setProperty('--loaded',(loading?percent:100*clamp(rounds/gun.mag,0,1))+'%');
}
