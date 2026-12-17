'use strict';
const Blackout=(()=>{
 const W=241,H=193,N=W*H,mask=new Uint8Array(N),parents=new Int32Array(N),queue=new Int32Array(N);
 const idx=(a,b)=>Math.round(a*2+120)+Math.round(b*2+96)*W;
 const point=i=>[i%W/2-60,Math.floor(i/W)/2-48];
 const inside=(a,b)=>Math.abs(a)<58&&Math.abs(b)<46;
 const dist=o=>Math.hypot(o.x-x,o.z-z);
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 const colors={crate:'#78faff',wall:'#ff9e66',build:'#ffdf83',drop:'#91fca7',car:'#79acff'};
 const glyph={crate:'?',wall:'W',build:'+',drop:'↓',car:'▰'};
 function best(){try{return +localStorage.getItem('briar-blackout-best')||0;}catch{return 0;}}
 function help(){
  panel('BLACKOUT / ENDLESS','Briar After Dark','<div class="survive-lead">No extraction. Survive one more round.</div><p>WASD to move · E to interact · G to drive · M for the map</p>'+legend()+'<p>Gold markers offer one free build each round. Look for the cyan beam over the mystery box.</p><p>Best round <b>'+best()+'</b> · Campaign save stays separate.</p>',[['Start survival',start],['Back',main]]);
 }
 function legend(){return '<div class="survive-key">'+Object.entries({crate:'Mystery box',wall:'Wall buy',drop:'Pickup',build:'Build',car:'Car'}).map(([k,v])=>'<span><b style="color:'+colors[k]+'">'+glyph[k]+'</b> '+v+'</span>').join('')+'</div>';}
 function pauseMenu(err){
  panel('BLACKOUT / PAUSED','Round '+survival.wave,legend()+'<p>E to interact · G to drive · R to reload · M to expand map</p><p>'+survival.total+' cleared · '+survival.points+' points</p>',[['Resume',()=>play()],...(err?[['Resume with drag-to-look',()=>play(true)]]:[]),['End run',()=>end(false)]]);
 }
 function start(){
  if(survival)return;
  const career=profile;
  profile=JSON.parse(JSON.stringify(career));Falls.reset();Rides.reset();Patrol.clear();Tour.end();
  hub=true;session=true;ofloor=0;districtInterior=null;raid=field=approach=null;driving=false;driveSpeed=0;doorOpen=true;
  x=0;z=12;yaw=Math.PI/2;pitch=0;M=officeScene();startSurvival();
  const s=survival;
  Object.assign(s,{city:true,career,bar:['glock',null,null,null,null],points:500,kits:1,next:t+6,repath:0,sites:[],drops:[],bonus:0});
  gnome=null;slot=0;mag={};stock={};ensureAmmo('glock');Rides.scatter();
  mask.fill(0);
  for(const o of sol){
   const l=Math.max(0,Math.ceil((o.l-.32)*2+120)),r=Math.min(W-1,Math.floor((o.r+.32)*2+120));
   for(let row=Math.max(0,Math.ceil((o.f-.32)*2+96));row<=Math.min(H-1,(o.k+.32)*2+96);row++)if(l<=r)mask.fill(1,row*W+l,row*W+r+1);
  }
  for(const q of Rides.parked)markCar(q);
  flow(s);
  function add(kind,a,b,more={}){
   let best=Infinity,q;
   for(let i=0;i<s.count;i++){
    const [X,Z]=point(queue[i]),d=(X-a)**2+(Z-b)**2;
    if(d<best&&!Rides.hit(X,Z,.51)){best=d;q={kind,x:X,z:Z,...more};}
   }
   s.sites.push(q);return q;
  }
  s.box=add('crate',18,12,{price:500});
  for(const [id,key,price] of [['print','mp5',550],['tower','ak',900],['gallery','awp',1100],['motors','m4',950],['barber','usp',350],['studio','rocket',1800]]){
   const p=Briar.byId[id];add('wall',p.x,p.z+p.face*(p.d/2+.65),{key,price,face:p.face,wall:p.z+p.face*(p.d/2+.09)});
  }
  for(const [a,b] of [[0,7.5],[0,-8],[-14,12],[14,-12],[-18,-32],[18,32],[-42,12],[44,-12],[-18,26],[18,-26]]){
   add('build',a,b,{hp:0,until:0});
  }
  s.drops.push({kind:'drop',x:3,z:12,key:'usp',until:Infinity});
  play();notice('Briar After Dark · E to pick up · M for map');hud();
 }
 function end(over){
  const s=survival;if(!s?.city)return;
  const previous=best();
  try{localStorage.setItem('briar-blackout-best',Math.max(previous,s.wave));}catch{}
  survival=null;s.restore();profile=s.career;driving=false;driveSpeed=0;session=false;
  keys.clear();trigger=scoped=false;$('hurt').style.opacity=0;$('districtMapHud').classList.remove('expanded');
  main();
  if(over)panel('BLACKOUT / REPORT',s.wave>previous?'New record':'Overrun','<div class="survive-lead">Round '+s.wave+' · '+s.total+' cleared</div><p>Best round '+best()+'</p>',[['Play again',start],['Main menu',main]]);
 }
 // A shared flood field lets every active zombie navigate the same streets.
 function markCar(q){
  const collision=carBody(q.x,q.z,q.yaw,vehicles[q.id]);
  for(let dz=-7;dz<=7;dz++)for(let dx=-7;dx<=7;dx++){
   const i=idx(q.x,q.z)+dz*W+dx;
   if(collision(...point(i),.32,.32)&&!mask[i])mask[i]=2;
  }
 }
 function refreshCars(){
  for(let i=0;i<N;i++)if(mask[i]===2)mask[i]=0;
  for(const q of Rides.parked)markCar(q);
  flow(survival);
 }
 function flow(s){
  parents.fill(-1);let root=idx(x,z);
  if(mask[root])root=[root+1,root-1,root+W,root-W].find(i=>!mask[i])??root;
  parents[root]=root;queue[0]=root;let count=1;
  for(let i=0;i<count;i++){
   const k=queue[i];
   for(const j of [k-1,k+1,k-W,k+W]){
    if(parents[j]!==-1||mask[j]||j%W<4||j%W>236||j<4*W||j>=189*W)continue;
    parents[j]=k;queue[count++]=j;
   }
  }
  s.count=count;s.repath=t+.52;
 }
 function spawn(s){
  const options=[];
  for(let i=0;i<s.count;i+=3){
   const [a,b]=point(queue[i]),d=Math.hypot(a-x,b-z);
   if(d<13||d>22||Rides.hit(a,b,.35)||s.live.some(q=>Math.hypot(a-q.x,b-q.z)<1.3))continue;
   options.push([a,b]);
  }
  if(!options.length){s.spawnAt=t+.4;return;}
  const [a,b]=pick(options),fast=s.wave>=3&&s.spawnLeft%3===0,heavy=s.wave%5===0&&s.spawnLeft===1;
  s.live.push({x:a,z:b,stride:0,fx:0,fz:1,h:(42+s.wave*7)*(heavy?3:1),fast,heavy,phase:Math.random()*30,cool:0,stun:0,check:t+6,origin:[a,b]});
  s.spawnLeft--;s.spawnAt=t+Math.max(.29,1.1-s.wave*.061);
 }
 function reward(b){
  const s=survival;s.points+=b.heavy?250:100;
  if(s.total%5===0||b.heavy)s.drops.push({kind:'drop',x:b.x,z:b.z,key:pick(Object.keys(arms)),until:t+32});
 }
 function equip(id){
  const s=survival;
  let i=s.bar.indexOf(id);
  if(i<0)i=s.bar.indexOf(null);
  if(i<0)i=slot;
  s.bar[i]=id;mag[id]=arms[id].mag;stock[id]=arms[id].pack;selectSlot(i);
  notice(arms[id].name+' · Slot '+(i+1));tactile('metal');
 }
 function nearby(){
  if(driving)return null;
  const s=survival;
  const q=[...s.sites,...s.drops].filter(o=>dist(o)<2.25&&walkLine(x,z,o.x,o.z)).sort((a,b)=>dist(a)-dist(b))[0];
  if(!q)return null;
  q.label=q.kind==='drop'?'Pick up '+arms[q.key].name:q.kind==='wall'?arms[q.key].name+' · '+q.price+' pts':
   q.kind==='crate'?'Mystery box · 500 pts':q.hp?'Repair barricade · '+q.hp+' HP':q.until>t?'Trap active · '+Math.ceil(q.until-t)+'s':'Build defense';
  return q;
 }
 function build(q){
  const s=survival,cost=s.kits?0:200;
  function place(trap){
   if(s!==survival||dist(q)>2.25||s.points<cost||mode!=='menu')return;
   if(!cost)s.kits--;else s.points-=cost;
   q.hp=trap?0:6;q.until=trap?t+25:0;play();animateAction('interact',.65);tactile('metal');
  }
  localPanel('Street defense',s.points+' pts · '+(cost?'Build for 200 pts':'Free build available'),[
   s.points>=cost&&['Barricade · Blocks six hits',()=>place(false)],
   s.points>=cost&&['Pulse trap · Slows for 25s',()=>place(true)],['Back',()=>play(),'back']],'BLACKOUT');
 }
 function use(){
  const q=nearby(),s=survival;if(!q)return;
  if(q.kind==='build')return build(q);
  if(s.points<(q.price||0))return notice('Need '+(q.price-s.points)+' more points');
  s.points-=q.price||0;
  if(q.kind==='drop')s.drops.splice(s.drops.indexOf(q),1);
  if(q.kind==='crate'){
   const pool=Object.keys(arms).filter(id=>!s.bar.includes(id));
   q.glow=t+1;equip(pick(pool.length?pool:Object.keys(arms)));s.rolls=(s.rolls||0)+1;
  }else equip(q.key);
  animateAction('pickup',.55);
 }
 function step(dt){
  const s=survival;
  s.live=s.live.filter(b=>!b.dead);s.drops=s.drops.filter(q=>q.until>t);s.faded=s.faded.filter(q=>q.until>t);
  if(t>=s.repath)flow(s);
  if(t>=s.next){
   s.wave++;s.spawnLeft=5+s.wave*2;s.spawnAt=t;s.next=Infinity;
   notice('Round '+s.wave+(s.wave%5===0?' · Heavy wave':''));tone(135,52,.55,.08,'sawtooth');
  }
  if(!s.spawnLeft&&!s.live.length&&!Number.isFinite(s.next)){
   s.next=t+12;s.points+=200;s.kits++;hp=100;notice('Round clear · +200 pts · +1 build');
  }
  if(s.spawnLeft&&t>=s.spawnAt&&s.live.length<28)spawn(s);
  for(const b of s.live){
   if(t<b.stun)continue;
   const d=dist(b);
   if(t>=b.check){
    if(d>48||(d>4&&Math.hypot(b.x-b.origin[0],b.z-b.origin[1])<.35&&!b.blocked)){
     b.dead=true;s.spawnLeft++;continue;
    }
    b.check=t+6;b.origin=[b.x,b.z];
   }
   const barrier=s.sites.find(q=>q.hp&&Math.hypot(q.x-b.x,q.z-b.z)<2.05);
   b.blocked=!!barrier;
   if(barrier){if(t>=b.cool){b.reach=t+.38;barrier.hp--;b.cool=t+1.22;tactile('wood',b,.45);}continue;}
   const slow=s.sites.some(q=>q.until>t&&Math.hypot(q.x-b.x,q.z-b.z)<3);
   const speed=Math.min(4.75,1.35+s.wave*.14+(b.fast?1.2:0))*(slow?.22:1);
   const touch=driving?carBody(x,z,yaw,vehicles[Rides.current()])(b.x,b.z,.39,.39):d<.91;
   if(touch&&driving&&Math.abs(driveSpeed)>3){zombieDown(b,false);driveSpeed*=.83;continue;}
   if(touch&&t>=b.cool&&t-s.lastDamage>.42&&clearShot(x,z,b.x,b.z,1.1,1.1)){
    b.reach=t+.38;b.cool=t+1.12;s.lastDamage=t;hp=Math.max(0,hp-(b.heavy?38:Math.min(30,16+s.wave)));flash=.74;tactile('impact');
    if(!hp)return end(true);
   }
   if(touch)continue;
   let k=idx(b.x,b.z),a=x,c=z;
   if(d>1.25&&parents[k]>=0){
    k=parents[k];[a,c]=point(k);
    if(d<2&&walkLine(b.x,b.z,x,z)){a=x;c=z;}
   }
   const dir=Math.atan2(a-b.x,c-b.z),len=Math.min(speed*dt,Math.hypot(a-b.x,c-b.z));
   for(const turn of [0,.55,-.55,1.15,-1.15]){
    const u=Math.sin(dir+turn),v=Math.cos(dir+turn),A=b.x+u*len,B=b.z+v*len;
    if(Rides.hit(A,B,.21)||blocked(A,B,.22)||s.live.some(o=>o!==b&&!o.dead&&Math.hypot(o.x-A,o.z-B)<.47))continue;
    b.x=A;b.z=B;b.fx=u;b.fz=v;b.stride+=len;break;
   }
  }
  if(t-s.lastDamage>5&&hp<100&&t>=(s.heal||0)){hp++;s.heal=t+.09;}
  if(!reload&&s.bar.every(k=>!k||(!mag[k]&&!stock[k]))){
   const k=s.bar[0];stock[k]=arms[k].mag;selectSlot(0);beginReload();notice('Emergency magazine');
  }
  if(reload&&t>=reload){const n=Math.min(arms[reloadId].mag-mag[reloadId],stock[reloadId]);mag[reloadId]+=n;stock[reloadId]-=n;reload=0;sfx('reload');}
  if(!driving&&(trigger||keys.has('KeyF'))&&selected()&&weapon().auto)shot();
  aimSpread=Math.max(0,aimSpread-dt*.061);recoil=Math.max(0,recoil-dt*5);
  flash=Math.max(0,flash-dt*2);$('hurt').style.opacity=flash;if(t>noteUntil)$('feed').textContent='';hud();
 }
 function hud(){
  const s=survival,id=selected();ensureAmmo(id);
  $('zone').textContent='BLACKOUT   /   ROUND '+Math.max(1,s.wave)+'   ·   '+s.points+' PTS';
  $('goal').textContent=(Number.isFinite(s.next)?'Round '+(s.wave+1)+' in '+Math.ceil(s.next-t)+'s':(s.spawnLeft+s.live.filter(b=>!b.dead).length)+' remaining')+' · '+s.total+' cleared · '+s.kits+' builds';
  $('stat').textContent=hp+' HP'+(id?' | '+mag[id]+' / '+stock[id]:'')+(reload?' | RELOADING':'');
  $('status').textContent='';$('radar').hidden=true;drawBar();
 }
 function map(){
  const s=survival,c=$('districtMini'),g=c.getContext('2d'),scale=c.width/124;
  const X=v=>c.width/2+v*scale,Z=v=>c.height/2+v*scale;
  c.previousElementSibling.textContent='BRIAR / BLACKOUT';
  g.fillStyle='#0d171f';g.fillRect(0,0,c.width,c.height);
  mapRects((a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(X(a-w/2),Z(b-h/2),w*scale,h*scale);});
  for(const q of s.live){g.fillStyle='#ff5656';g.beginPath();g.arc(X(q.x),Z(q.z),scale*1.16,0,7);g.fill();}
  for(const q of [...Rides.parked,...s.sites,...s.drops]){
   const k=q.kind||'car';MapMarks.draw(g,k,X(q.x),Z(q.z),scale*6.4,colors[k]);

  }
  g.save();g.translate(X(x),Z(z));g.rotate(yaw);g.fillStyle='white';g.beginPath();g.moveTo(0,-5*scale);g.lineTo(3*scale,3*scale);g.lineTo(0,scale);g.lineTo(-3*scale,3*scale);g.fill();g.restore();
  const angle=Math.atan2(s.box.x-x,z-s.box.z)-yaw;
  $('routeCue').removeAttribute('style');
  $('routeCue').textContent=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8]+' Box · '+Math.ceil(dist(s.box))+' m';
 }
 function mesh(){
  Rides.draw();
  for(const q of [...survival.sites,...survival.drops]){
   const {x:a,z:b,kind:k}=q,col=colors[k];
   if(k==='crate'){
    box(a,.4,b,1.48,.74,.83,'#25333c',4);
    for(const side of [-1,1])box(a+side*.58,.44,b,.1,.8,.88,'#c29054',4);
    box(a,.78,b,1.52,.08,.87,col,6);
    box(a,47,b,q.glow>t?.7:.22,93,.22,col,80);
    for(let i=0;i<14;i++)box(a,1+(t*4+i*1.8)%24,b,.5,.085,.5,'#dbffff',80);
   }else if(dist(q)<35){
    if(k==='build'){
     for(const side of [-1,1])box(a+side*1.34,q.hp?.63:.24,b,.13,q.hp?1.34:.54,.15,col,6);
     if(q.hp)for(let j=0;j<Math.ceil(q.hp/2);j++)box(a,.29+j*.39,b,2.84,.27,.16,'#985a34',5);
     else for(let j=0;j<3;j++)box(a,.04,b+(j-1)*.37,2.7,.04,.083,q.until>t?'#5affdf':col,6);
    }else if(k==='wall'){
     box(a,1.36,q.wall,1.83,.92,.1,'#142032',4);
     for(const v of [-1,1])box(a,1.36+v*.42,q.wall,1.85,.055,.14,col,6);
     finishBox(a,1.42,q.wall+.13*q.face,1.23,.19,.14,'#d4d4cf',armMat[q.key]);
     finishBox(a-.27,1.22,q.wall+.13*q.face,.17,.27,.12,'#afb4ad',armMat[q.key]);
    }else{
     box(a,.085,b,.86,.07,.49,col,6);
     finishBox(a,.42+.06*Math.sin(t*3),b,.73,.14,.11,'#dedede',armMat[q.key]);
    }
   }
  }
 }
 return {refreshCars,best,help,start,end,pauseMenu,step,mesh,nearby,use,hud,map,inside,reward};
})();
