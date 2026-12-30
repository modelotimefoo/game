'use strict';
const Blackout=(()=>{
 const W=497,H=1281,N=W*H,mask=new Uint8Array(N),parents=new Int32Array(N),queue=new Int32Array(N);
 const idx=(a,b)=>Math.round(a*2+376)+Math.round(b*2+640)*W;
 const point=i=>[i%W/2-188,Math.floor(i/W)/2-320];
 const inside=(a,b)=>a> (b>=94?-186:-58)&&a<58&&b> -317&&b<318&&
   (b<94||!CoralKeys.depth(a,b))&&!survival.gates?.some(g=>!g.owner&&Math.abs(g.z-b)<.62);
 const districts=[['Orchard Vale',-50,750],['Ironwood',-215,1250],['Mangrove',90,750],['Beacon',158,1000],['Conch Point',229,1250]];
 function gates(s){
  s.gates=districts.map(([name,b,price],i)=>{
   const sign=Math.sign(b),cells=[],lanes=[];
   for(let j=idx(-58,b);j<=idx(58,b);j++){
    if(mask[j])continue;
    const [a]=point(j);
    cells.push(j);
    if(parents[j]>=0&&parents[j-sign*3*W]>=0&&parents[j+sign*3*W]>=0)lanes.push(a);
   }
   const a=lanes.sort((u,v)=>Math.abs(u-18)-Math.abs(v-18))[0];
   return {kind:'gate',i,name,price,x:a,z:b,owner:0,cells,route:{name:name+' · '+price+' pts',color:'#ffb455',q:{x:a,z:b-sign*1.5}}};
  });
  for(const g of s.gates)for(const k of g.cells)mask[k]=3;
  s.root=-1;flow(s);
 }
 function crossing(a,b){
  return survival.gates?.find(g=>!g.owner&&(a-g.z)*(b-g.z)<=0);
 }
 function openGate(g,owner){
  if(!g||g.owner||!owner)return;
  g.owner=owner;g.opened=t;g.route.name=g.name;
  for(const k of g.cells)if(mask[k]===3)mask[k]=0;
  trailOwner=null;survival.root=-1;flow(survival);
  if(survival.pin===g.route)survival.pin=null;
  if(dist(g)<65){grit(.52,.16,310);tone(300,850,.31,.06,'triangle');}
  notice(g.name+' · Route open for everyone');
 }
 function clearGate(s,g){
  if(g.waiting)return;
  if(s.points<g.price)return notice('Need '+(g.price-s.points)+' more points');
  if(!(g.confirm>t)){g.confirm=t+3;return;}
  g.confirm=0;s.points-=g.price;
  if(Crew.guest){g.waiting=t+3;Crew.unlock(g.i);}
  else openGate(g,1);
 }
 function gateMesh(s){
  for(const g of s.gates){
   if(Math.abs(z-g.z)>58||g.owner&&t-g.opened>1)continue;
   const h=g.owner?-(t-g.opened)*2:0;
   for(let a=-57;a<=57;a+=2){
    if(Math.abs(x-a)>50||g.z>80&&Math.abs(a-18)>5||blocked(a,g.z,.04))continue;
    box(a,.51+h,g.z,2,1,.6,'#43444a',35);
    box(a,1.16+h,g.z,2,.24,.18,'#ffb455',6);
    for(const side of [-1,1])box(a+side*.5,1.16+h,g.z,.44,.25,.21,'#17151b',4);
    if(a%6===3||a%6===-3)box(a,1.43+h,g.z,.13,.29,.14,Math.sin(t*6)>0?'#ff4433':'#6b211c',6);
   }
  }
 }
 // Personal objectives count distinct infected, including on guest clients.
 const contracts=[
  ['hit','Shoot',4],['head','Headshots',2],['shove','Shove',2],['range','Shoot from 12 m',3]
 ];
 function objective(s){
  if(!s.wave||Number.isFinite(s.next))return null;
  if(s.contract?.wave!==s.wave){
   const [key,label,count]=contracts[(s.wave-1)%contracts.length];
   s.contract={key,label,count,wave:s.wave,seen:new Set()};
  }
  return s.contract;
 }
 function credit(b,action,head=false){
  const s=survival;
  if(!s?.city||s.down||!b||b.dead)return;
  const c=objective(s);
  if(!c||c.done)return;
  const matches=c.key==='shove'?action==='shove':action==='hit'&&
   (c.key==='hit'||c.key==='head'&&head||c.key==='range'&&dist(b)>=12);
  if(!matches)return;
  c.seen.add(Crew.guest?b.net:b);
  if(c.seen.size<c.count)return;
  c.done=true;s.points+=300;s.bonus+=300;s.completed=(s.completed||0)+1;
  notice('Bounty paid · +300 points');tone(580,940,.21,.05,'triangle');
 }
 function objectiveText(s){
  const c=objective(s);
  if(!c||c.done)return '';
  return c.label+' '+c.seen.size+'/'+c.count+' · +300';
 }
 function clearReward(s){
  s.points+=200;s.kits++;hp=100;Motion.sting(true);
  const cache=s.wave>0&&s.wave%5===0;
  if(cache){for(const id of s.bar)if(id)stock[id]=arms[id].pack;armor=100;}
  notice(cache?'Heavy round clear · Armor and reserves restored':'Round clear · +200 pts · +1 kit');
 }

 const dist=o=>Math.hypot(o.x-x,o.z-z);
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 const colors={forge:'#c38cff',perk:"#ff60b2",boost:"#ffe784",supply:'#daafff',crate:'#78faff',wall:'#ff9e66',build:'#ffdf83',drop:'#91fca7',car:'#79acff'};
 const glyph={forge:'↑',perk:"✦",boost:"◆",supply:'⬡',crate:'?',wall:'W',build:'+',drop:'↓',car:'▰'};
 const drinks={
  flash:{name:'Flash Fizz',sign:'FLASH',color:'#10f7ee',body:'#037279',price:1250,info:'35% shorter reloads'},
  pulse:{name:'Pulse Pop',sign:'PULSE',color:'#ff4198',body:'#971452',price:1500,info:'Heal twice as fast after 3s'},
  dash:{name:'Dash Lime',sign:'DASH',color:'#a8ff36',body:'#34670a',price:1750,info:'20% faster on foot'},
  punch:{name:'Knockout',sign:'KO',color:'#ff9b23',body:'#92301c',price:1000,info:'Half shove cooldown'}
 };
 const mods=[
  ['Speed loader','25% faster reloads'],['Stabilizer','40% less spread'],
  ['Compensator','45% less kick'],['Match trigger','15% shorter shot delay']
 ];
 function forgeInfo(s,id){
  const kit=s.forged[id];
  return kit?'2× · '+kit.map(i=>mods[i][0]).join(' + '):'';
 }
 function forgePrice(s,id){return s.forged[id]?750:3000;}
 function forge(s,q){
  const id=selected();if(!id)return notice('Equip a weapon first');
  const price=forgePrice(s,id);
  if(s.points<price)return notice('Need '+(price-s.points)+' more points');
  if(s.order?.id!==id||s.order.q!==q||t>=s.order.until||s.order.price!==price){
   s.order={id,q,until:t+3,price};return;
  }
  const old=s.forged[id],pairs=[];
  for(let i=0;i<mods.length;i++)for(let j=i+1;j<mods.length;j++)
   if(!old||i!==old[0]||j!==old[1])pairs.push([i,j]);
  s.order=null;s.points-=price;s.forged[id]=pick(pairs);q.flash=t+.8;
  animateAction('reload',.6);tactile('metal');tone(180,930,.46,.06,'triangle');
  notice(arms[id].name+' · '+forgeInfo(s,id));
 }
 function forgeMesh(q){
  const a=q.x,b=q.back,c=colors.forge,front=b+q.face*.42;
  box(a,1.09,b,1.16,2.19,.82,'#302449',4);
  for(const s of [-1,1]){
   box(a+s*.52,1.15,front,.1,2.09,.1,c,6);
   box(a+s*.4,.43,front,.07,.61,.09,'#fff2b9',6);
  }
  box(a,1.31,front,.94,.81,.06,'#1b1327',4);
  for(let j=0;j<3;j++)for(const s of [-1,1]){
   atlasBeam([a,1.28+j*.17,front+q.face*.06],[a+s*.31,1.1+j*.17,front+q.face*.06],.074,q.flash>t?'#ffffff':c,6);
  }
  box(a,.87,front,.98,.09,.35,'#ffcd68',6);
  box(a,2.22,b,1.2,.14,.88,c,6);
  for(let j=0;j<8;j++)box(a-.42+j*.12,2.32+(t*1.3+j*.63)%1.1,b,.055,.08,.05,c,80);
 }
 function installDrinks(s,add){
  for(const [key,a,b] of [['forge',-11,12],['forge',18,-154],['forge',-25,279],['flash',-81,124],['pulse',-85,192],['dash',-89,279],['punch',21,192],['flash',8,15],['pulse',-9,-15],['dash',35,44],['punch',-37,8],
                         ['flash',-23,-99],['dash',24,-171],['pulse',-8,-248],['punch',37,-289]]){
   const q=key==='forge'?add('forge',a,b,{price:3000}):add('perk',a,b,{drink:key,price:drinks[key].price});
   // Interaction point on the open side, collision behind it.
   const sign=[-1,1].find(d=>!blocked(q.x,q.z+d*1.12,.75)&&!Rides.hit(q.x,q.z+d*1.12,.85));
   q.face=-(sign||-1);q.back=q.z-q.face*1.12;
   const o={l:q.x-.59,r:q.x+.59,f:q.back-.42,k:q.back+.42,v:0,t:2.35,mat:4};
   sol.push(o);
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const p=idx(q.x+i*.5,q.back+j*.5),[u,v]=point(p);
    if(u>o.l-.32&&u<o.r+.32&&v>o.f-.32&&v<o.k+.32)mask[p]=1;
   }
  }
  flow(s);
 }
 function vend(s,q){
  const p=drinks[q.drink];
  if(s.perks[q.drink])return notice(p.name+' already active');
  if(s.points<p.price)return notice('Need '+(p.price-s.points)+' more points');
  if(s.confirmCan!==q||t>=s.confirmUntil){
   s.confirmCan=q;s.confirmUntil=t+3;return;
  }
  s.confirmCan=null;s.points-=p.price;s.perks[q.drink]=true;
  animateAction('pickup',.55);tactile('metal');notice(p.name+' · '+p.info);
 }
 function machine(s,q){
  const p=drinks[q.drink],a=q.x,b=q.back,c=p.color,f=q.face;
  const part=(u,y,v,w,h,d,col,m=4)=>box(a+u,y,b+f*v,w,h,d,col,m);
  part(0,1.16,0,1.18,2.28,.84,p.body);
  part(0,1.26,.422,1,.94,.035,'#07162a');
  for(const side of [-1,1]){
   part(.52*side,1.2,.44,.047,2.12,.045,c,80);
   part(.594*side,1.2,0,.018,1.94,.18,c,80);
   part(0,1.95,side*.436,1,.36,.045,'#101123');
   if(side*f>0)atlasText(p.sign,a,1.95,b+.47,.045,c);
  }
  part(0,2.28,0,1.22,.085,.9,c,80);
  for(let j=0;j<3;j++){
   part(-.08,.84+j*.29,.46,.7,.025,.09,c,80);
   for(let i=0;i<4;i++){
    const u=i*.168-.33,y=.98+j*.29;
    part(u,y,.47,.113,.214,.072,(i+j)%2?c:p.body,80);
    part(u,y+.095,.47,.117,.022,.08,'#ffffff',80);
    part(u,y,.513,.09,.054,.01,'#fff7cf',80);
   }
  }
  for(let i=0;i<4;i++)part(.367,1.04+i*.148,.47,.105,.071,.04,i===0?'#ffffff':c,80);
  part(0,.48,.452,.7,.23,.09,'#080e19');
  part(0,.49,.502,.52,.042,.01,s.perks[q.drink]?'#ffffff':c,80);
  part(0,.065,0,1.27,.12,.95,'#19152a');
  part(0,.13,.46,1.19,.048,.026,c,80);
 }
 // A paid reveal stays with its buyer even if another player moves the box.
 function prizeNear(s){
  return s.prize&&dist(s.prize)<2.4&&walkLine(x,z,s.prize.x,s.prize.z);
 }
 function tradeReady(){
  const s=survival;
  return !!(s?.city&&!driving&&!s.down&&prizeNear(s)&&t>=s.prize.ready&&t<s.prize.expires&&
   s.bar.includes(null)&&selected()&&!s.bar.includes(s.prize.key)&&!Crew.rescueTarget());
 }
 function prizeLabel(s){
  const p=s.prize;
  if(t<p.ready)return 'Rolling…';
  const free=s.bar[slot]===null?slot:s.bar.indexOf(null);
  const action=s.bar.includes(p.key)?'Refill':free<0?'Replace '+arms[s.bar[slot]].name:'Take → '+(free+1);
  return arms[p.key].name+' · '+action+(tradeReady()?' · '+(TouchPad.enabled?'Trade':'R to trade'):'')+' · '+Math.ceil(p.expires-t)+'s';
 }
 function claim(s,swap=false){
  const p=s.prize;
  if(!p||t<p.ready||t>=p.expires||!prizeNear(s))return;
  s.prize=null;
  if(s.moveAt&&!Crew.host&&!Crew.guest)s.moveAt=Math.min(s.moveAt,t+burstDuration+.22);
  equip(p.key,null,swap,true);
  animateAction('pickup',.55,{weapon:selected()});
 }
 function trade(){
  if(!tradeReady())return false;
  claim(survival,true);return true;
 }
 function spin(s,q){
  if(s.moveAt)return notice('Box is relocating · Follow the cyan beam');
  if(s.prize)return notice('Claim the weapon at your last roll first');
  if(s.points<q.price)return notice('Need '+(q.price-s.points)+' more points');
  const pool=Object.keys(arms).filter(id=>!s.bar.includes(id));
  s.points-=q.price;
  s.prize={kind:'prize',x:q.x,z:q.z,key:pick(pool),pool,at:t,ready:t+1.55,expires:t+13.55};
  q.glow=t+1.55;tactile('metal');
  if(Crew.guest)Crew.boxRoll();else roll(s);
 }
 // Reuse the first-person mesh without hands and rotate it broadside.
 const exhibits=new Map();
 function showPrize(id,a,y,b,angle){
  if(!isBullet(id))return display(id,a,y,b,1.45,angle);
  if(!exhibits.has(id)){
   const old=V;let mesh;
   try{V=[];fieldModel(id,true);mesh=V;}finally{V=old;}
   const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
   for(let j=0;j<mesh.length;j+=10)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],mesh[j+i]);hi[i]=Math.max(hi[i],mesh[j+i]);
   }
   const scale=Math.min(2.1,1.43/(hi[2]-lo[2]));
   for(let j=0;j<mesh.length;j+=10)for(let i=0;i<3;i++)mesh[j+i]=(mesh[j+i]-(lo[i]+hi[i])/2)*scale;
   exhibits.set(id,new Float32Array(mesh));
  }
  const mesh=exhibits.get(id),c=Math.cos(angle),sn=Math.sin(angle);
  for(let i=0;i<mesh.length;i+=10){
   const X=mesh[i],Z=mesh[i+2],nx=mesh[i+3],nz=mesh[i+5];
   V.push(a-Z*c-X*sn,y+mesh[i+1],b-Z*sn+X*c,-nz*c-nx*sn,mesh[i+4],-nz*sn+nx*c,
    mesh[i+6],mesh[i+7],mesh[i+8],mesh[i+9]);
  }
 }
 function prizeMesh(p){
  const age=t-p.at,ready=t>=p.ready;
  const id=ready?p.key:p.pool[Math.floor(age*10)%p.pool.length];
  const h=1.05+.5*Math.min(1,age*2)+.06*Math.sin(age*4);
  showPrize(id,p.x,h,p.z,Math.atan2(p.x-x,z-p.z)+.25*Math.sin(age*2));
  const r=.71*Math.min(1,(p.expires-t)/12);
  box(p.x,.93,p.z,r*2,.035,.09,ready?'#ffda68':'#93ffff',80);
 }
 function best(){if(Careers.signedIn)return (survival?.career||profile).blackoutBest||0;try{return +localStorage.getItem('briar-blackout-best')||0;}catch{return 0;}}
 function help(){
  if(TouchPad.enabled)return panel('BLACKOUT / ENDLESS','Briar After Dark',
   '<p>Survive endless rounds with a separate loadout. Your campaign save stays safe.</p>'+
   '<p>Drag Fire to aim and shoot. Tap Use to pick up gear. Hold Ready to start the next round early.</p>'+
   '<details><summary>Weapons, perks and defenses</summary>'+legend()+
   '<p>Follow the cyan beam. Spend 950 points on a roll, then tap Use for an open slot or Trade to replace your weapon within 12 seconds. Each paid roll has a 15% chance to move the box.</p>'+
   '<p>Tap Use twice at neon machines for perks. Gold sites give you one free build per round. Purple shields mark supplies. Walk over glowing drops to collect them.</p></details>'+
   '<p>Best round <b>'+best()+'</b></p>',[['Start survival',start],['Back',main]]);
  panel('BLACKOUT / ENDLESS','Briar After Dark','<div class="survive-lead">No extraction. Survive one more round.</div><p>WASD to move · H to shove · E to interact · G to drive · M for the map</p>'+legend()+'<p>Hit infected head-on at speed. Heavy infected can stop your car. Drive north to Orchard Vale and Northwind Airfield. The cyan beam marks the mystery box. Roll for 950 pts. Use again to take your weapon within 12 seconds, or trade with R. Each paid roll has a 15% chance to move the box. Neon machines sell perks that last this run. Press Use twice to buy. Gold markers are defense sites. Earn a free build each round. Traps pause between waves. Purple shields mark indoor supplies. Walk over glowing power-ups for ammo, armor, double points or slower infected. Avoid fires.</p><p>Best round <b>'+best()+'</b> · Campaign save stays separate.</p>',[['Start survival',start],['Back',main]]);
 }
 function legend(){
  const id=survival?.city&&selected(),kit=id&&survival.forged[id];
  const text=kit?arms[id].name+' · 2× damage<br>'+kit.map(i=>mods[i].join(' · ')).join('<br>'):'Forge · Use twice to upgrade the held weapon for 3,000 points. Damage doubles once. Reroll two attachments for 750.';
  return '<p>Each round offers a personal bounty worth 300 points. Hit different infected to fill the counter.</p><p>Tap an orange gate on the map to route there. On foot, use twice to open the district for everyone. Every fifth round restores armor and reserves.</p><p>'+text+'</p>'+'<div class="survive-key">'+Object.entries({crate:'Mystery box',perk:'Perk machine',forge:'Forge'}).map(([k,v])=>'<span><b style="color:'+colors[k]+'">'+glyph[k]+'</b> '+v+'</span>').join('')+'</div>';}
 function pauseMenu(err){
  const actions=[['Resume',()=>play()],...(err?[['Resume with drag-to-look',()=>play(true)]]:[]),['End run',()=>end(false)]];
  if(GamePad.active)return panel('BLACKOUT / PAUSED','Round '+survival.wave,
   '<p>'+survival.total+' cleared · '+survival.points+' points</p><p>X interact or revive · Y ride · RB reload or trade · RS shove · Hold ↑ to start early</p>'+
   '<p>View opens the map. Choose a destination with ↑ ↓ and press A. Press B to close.</p>'+
   (Crew.code?'<p>Hold ← for crew calls. A regroup · B danger · X help · Y request ammo · RB share ammo.</p>':'')+
   '<details><summary>Survival tips</summary>'+legend()+'</details>',actions);
  if(TouchPad.enabled)return panel('BLACKOUT / PAUSED','Round '+survival.wave,
   '<p>'+survival.total+' cleared · '+survival.points+' points</p>'+
   '<p>Tap the map icon to expand. Choose the box, a perk or the Forge.</p>'+
   '<details><summary>Map key and controls</summary>'+legend()+
   '<p>Tap Ride near a vehicle. Tap Use at a wall rack to refill for up to 150 points. Hold Ready between rounds to shorten the break.</p></details>',actions);
  panel('BLACKOUT / PAUSED','Round '+survival.wave,legend()+'<p>E to interact · G to drive · R to reload · H to shove · M to expand map</p><p>Wall racks refill owned weapons for up to 150 points. Duplicate pickups add ammo without switching weapons.</p><p>Hold N between rounds to shorten the break. Use keys 1–6 on the map for the box, perks and Forge.</p><p>'+survival.total+' cleared · '+survival.points+' points</p>',actions);
 }
 function start(){
  if(survival)return;
  $('fitToasts')?.replaceChildren();
  const career=profile;
  profile=JSON.parse(JSON.stringify(career));Falls.reset();Rides.reset();Patrol.clear();Tour.end();
  hub=true;session=true;ofloor=0;districtInterior=null;raid=field=approach=null;driving=false;driveSpeed=0;doorOpen=true;
  x=0;z=12;yaw=Math.PI/2;pitch=0;M=officeScene();startSurvival();
  const s=survival;
  Object.assign(s,{city:true,career,bar:['glock',null,null,null,null],points:500,perks:{},forged:{},returns:[],kits:1,next:t+6,repath:0,sites:[],drops:[],powers:[],deck:[],effects:{bounty:0,frost:0},collected:0,bonus:0});
  officeBuild();gnome=null;slot=0;mag={};stock={};ensureAmmo('glock');Rides.scatter();
  mask.fill(0);
  for(let row=0;row<H;row++){
   const b=row/2-320;
   if(b<94)mask.fill(1,row*W,row*W+260);
   else for(let i=0;i<W;i++)if(CoralKeys.depth(i/2-188,b)>0)mask[row*W+i]=1;
  }
  for(const o of sol){
   const l=Math.max(0,Math.ceil((o.l-.32)*2+376)),r=Math.min(W-1,Math.floor((o.r+.32)*2+376));
   for(let row=Math.max(0,Math.ceil((o.f-.32)*2+640));row<=Math.min(H-1,(o.k+.32)*2+640);row++)if(l<=r)mask.fill(1,row*W+l,row*W+r+1);
  }
  for(const q of Rides.parked)markCar(q);
  flow(s);
  function add(kind,a,b,more={}){
   let best=Infinity,q;
   for(let i=0;i<s.count;i++){
    const j=queue[i],X=j%W/2-188,Z=Math.floor(j/W)/2-320,d=(X-a)**2+(Z-b)**2;
    if(d<best&&!Rides.hit(X,Z,.51)){best=d;q={kind,x:X,z:Z,...more};}
   }
   s.sites.push(q);return q;
  }
  s.boxes=[[18,12],[-18,12],[18,-12],[-52,-40],[52,40],[-35,-113],[32,-184],[18,-100],[-18,-170],[0,-170],[-33,-244],[33,-292],[0,-275]];
  s.box=add('crate',18,12,{price:950});
  for(const [id,key,price] of [['print','mp5',550],['tower','ak',900],['gallery','awp',1100],['motors','m4',950],['barber','usp',350],['studio','rocket',1800]]){
   const p=Briar.byId[id],front=p.z+p.face*p.d/2;
   add('wall',p.x+2.25,front+p.face*.85,{key,price,face:p.face,wall:front+p.face*.33});
  }
  for(const [a,b] of [[0,7.5],[0,-8],[-14,12],[14,-12],[-18,-32],[18,32],[-42,12],[44,-12],[-18,26],[18,-26]]){
   add('build',a,b,{hp:0,until:0});
  }
  for(const [a,b,key,price] of [[-35,-118.6,'frost',750],[32,-192.6,'arc',1200],[39.8,-5.2,'nova',1050],[-33,-252,'m4',950],[33,-300,'ak',900]]){
   add('wall',a,b+.8,{key,price,face:1,wall:b});
  }
  for(const [a,b] of [[-18,-62],[18,-62],[-35,-105],[32,-175],[-18,-135],[18,-135],[49,-195],[-18,-244],[18,-292],[0,-268]])add('build',a,b,{hp:0,until:0});
  for(const q of Briar.cabinets)add('supply',q.x,q.z+q.face*.95,{id:q.id});
  for(const [a,b] of [[-65,124],[-60,192],[-60,279]])add('supply',a,b);
  s.boxes.push([-30,124],[-70,192],[-50,279]);
  installDrinks(s,add);gates(s);moveBox(s,true);
  play();Dispatch.say('night');notice(TouchPad.enabled?'Tap Use for gear · Tap the minimap to expand':'Briar After Dark · E to pick up · M for map');hud();
 }
 const shiftChance=.15,burstDuration=.8;
 function roll(s){
  s.rolls=(s.rolls||0)+1;
  // Only the host draws the relocation chance, including for guest purchases.
  // Concurrent buyers at the old site keep their entire reveal window.
  const chosen=Math.random()<shiftChance;
  if(chosen||s.moveAt)s.moveAt=t+13.6+burstDuration;
 }
 function moveBox(s,first=false){
  const options=s.boxes.filter(([a,b],i)=>(first?i<5:Math.hypot(a-s.box.x,b-s.box.z)>5)&&parents[idx(a,b)]>=0&&!Rides.hit(a,b,.8));
  if(!options.length)return false;
  const [a,b]=pick(options);Object.assign(s.box,{x:a,z:b,glow:t+1.3});
  if(!first){
   Dispatch.say('box');notice('Box moved · Follow the cyan beam');
   if(dist(s.box)<32)tone(420,1120,.32,.055,'sine');
  }
  return true;
 }
 function shiftTick(s){
  if(!s.moveAt){s.burst=false;return;}
  const remaining=s.moveAt-t;
  if(remaining<=burstDuration&&!s.burst){
   s.burst=true;
   if(dist(s.box)<40){
    const [gain,pan]=spatial(s.box);
    tone(192,34,.32,.25*gain,'triangle',0,pan);
    grit(.32,.22*gain,1850);
    for(let i=0;i<5;i++)tone(390+i*105,720+i*128,.17,.05*gain,'sine',.06*i,pan);
   }
  }
  if(remaining<=0&&!Crew.guest){
   if(moveBox(s)){s.moveAt=0;s.burst=false;}
   else s.moveAt=t+.45;
  }
 }
 // A harmless shock ring and a ballistic shower of colored metal and sparks.
 // All trajectories derive from the shared countdown, independent of frame rate.
 function burstMesh(s){
  const q=s.box,age=burstDuration-(s.moveAt-t);
  if(!s.moveAt||age<0)return false;
  if(dist(q)>48)return true;
  const u=clamp(age/burstDuration,0,1),fade=1-u*u;
  if(!fade)return true;
  const palette=['#75fff9','#ffcb50','#ff50a0','#d6ffff','#ab78ff'];
  const radius=.35+3.4*(1-(1-u)**3);
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16;
   const pt=v=>[q.x+radius*Math.sin(v),.12+.18*u,q.z+radius*Math.cos(v)];
   atlasBeam(pt(a),pt(a+.16),.08*fade,i%4?palette[0]:palette[1],80);
  }
  for(let i=0;i<56;i++){
   const a=i*2.39996,speed=1+(i*17%19)*.21,vy=2.7+(i*13%23)*.32;
   const pos=v=>[q.x+Math.cos(a)*(.15+speed*v),.66+vy*v-7.8*v*v,q.z+Math.sin(a)*(.15+speed*v)];
   const p=pos(age);
   if(p[1]<.08)continue;
   const color=palette[i%5];
   if(i%4)atlasBeam(pos(Math.max(0,age-.056)),p,.055*fade,color,80);
   else{
    const span=.28*fade,spin=a+age*12;
    const offset=k=>[p[0]+k*Math.cos(spin),p[1]+k*Math.sin(spin),p[2]+k*Math.sin(a)];
    atlasBeam(offset(-span),offset(span),.135*fade,color,6);
   }
  }
  return true;
 }
 function end(over){
  const s=survival;if(!s?.city)return;
  const previous=best();
  if(Careers.signedIn)s.career.blackoutBest=Math.max(previous,s.wave);else try{localStorage.setItem('briar-blackout-best',Math.max(previous,s.wave));}catch{}
  $('nightScore').hidden=true;$('roundCue').hidden=true;
  $('routeCue').classList.remove('rescuing');trailOwner=null;survival=null;s.restore();lastHud="";profile=s.career;if(Careers.signedIn)save();driving=false;driveSpeed=0;session=false;
  keys.clear();trigger=scoped=false;$('hurt').style.opacity=0;$('districtMapHud').classList.remove('expanded');
  main();
  if(over)panel('BLACKOUT / REPORT',s.wave>previous?'New record':'Overrun','<div class="survive-lead">Round '+s.wave+' · '+s.total+' cleared</div><p>'+s.collected+' power-ups · '+(s.completed||0)+' bounties · '+s.bonus+' bonus points</p><p>Best round '+best()+'</p>',[['Play again',start],['Main menu',main]]);
  if(over)Dispatch.say('gameOver',4,0);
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
  trailOwner=null;
  survival.root=-1;flow(survival);
 }
 // Build a reverse breadth-first field from a clear cell beside the player.
 // Keeping a full parent chain lets the crowd turn through a doorway together.
 const offsets=[1,-1,W,-W],steps=new Int32Array(N);
 function nearest(a,b,reachable){
  const k=idx(a,b);
  if(!mask[k]&&(!reachable||parents[k]>=0))return k;
  let best=-1,r=Infinity;
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const next=k+i*W+j;
   if(mask[next]||reachable&&!(parents[next]>=0))continue;
   const [u,v]=point(next),d=(a-u)**2+(b-v)**2;
   if(d<r&&walkLine(a,b,u,v)&&!Rides.hit((a+u)/2,(b+v)/2,.21)){best=next;r=d;}
  }
  return best;
 }
 function flow(s){
  s.repath=t+.24;
  const allies=Crew.host?Crew.team().filter(q=>q.health>0).map(q=>nearest(q.x,q.z,false)).filter(k=>k>=0):[];
  const root=s.down&&allies.length?allies.shift():nearest(x,z,false);
  const group=allies.join(',');
  if(root<0||s.root===root&&s.group===group)return;
  s.group=group;
  s.root=root;parents.fill(-1);
  parents[root]=root;queue[0]=root;steps[root]=0;
  let count=1;
  for(const k of allies)if(parents[k]===-1){parents[k]=k;queue[count++]=k;steps[k]=0;}
  for(let i=0;i<count;i++){
   const k=queue[i];
   for(let l=0;l<4;l++){
    const j=k+offsets[l];
    if(parents[j]!==-1||mask[j]||j%W<4||j%W>W-5||j<6*W||j>=(H-4)*W)continue;
    parents[j]=k;steps[j]=steps[k]+1;queue[count++]=j;
   }
  }
  s.count=count;
 }
 function line(a,b,u,v,avoid){
  const n=Math.ceil(Math.hypot(a-u,b-v)*5);
  for(let i=1;i<=n;i++){
   const k=idx(a+(u-a)*i/n,b+(v-b)*i/n);
   if(mask[k]||avoid?.[k])return false;
  }
  return true;
 }
 function pursue(b,dt,speed,target){
  const s=survival,x=target.x,z=target.z,d=Math.hypot(x-b.x,z-b.z);
  let a=x,c=z;
  if(d>1.2||!walkLine(b.x,b.z,x,z)){
   let k=nearest(b.x,b.z,true);
   if(k<0)return;
   if(d>12||!line(b.x,b.z,x,z)){
    [a,c]=point(k);
    for(let i=0;i<14&&k!==s.root;i++){
     k=parents[k];
     const [u,v]=point(k);
     if(!line(b.x,b.z,u,v))break;
     a=u;c=v;
    }
    if(Math.hypot(a-b.x,c-b.z)<.065&&k>=0)[a,c]=point(k);
   }
  }
  const dir=Math.atan2(a-b.x,c-b.z),len=Math.min(speed*dt,Math.hypot(a-b.x,c-b.z));
  const side=b.phase%2<1?1:-1;
  for(const turn of [0,.55,-.55,1.16,-1.16,1.58,-1.58]){
   const u=Math.sin(dir+turn*side),v=Math.cos(dir+turn*side),A=b.x+u*len,B=b.z+v*len;
   if(Rides.hit(A,B,.215)||blocked(A,B,.22))continue;
   if(s.live.some(o=>o!==b&&!o.dead&&Math.hypot(o.x-A,o.z-B)<Math.min(.5,Math.hypot(o.x-b.x,o.z-b.z))))continue;
   b.x=A;b.z=B;b.fx=u;b.fz=v;b.stride+=len;return;
  }
 }
 function spawn(s){
  // Narrow streets can put the normal spawn ring beyond 32 m of walking.
  // Extend the search along reachable routes after a failed attempt.
  const options=[],wide=s.spawnRetry;
  const center=s.down?Crew.team().find(q=>q.health>0):{x,z};
  if(!center)return;
  for(let i=0;i<s.count;i++){
   const k=queue[i];if(steps[k]>(wide?124:64))break;
   const [a,b]=point(k),d=Math.hypot(a-center.x,b-center.z);
   if(d<(wide?10:13)||d>(wide?30:22)||s.live.some(q=>Math.hypot(a-q.x,b-q.z)<1.3))continue;
   options.push([a,b]);
  }
  s.spawnRetry=!options.length;
  if(s.spawnRetry){s.spawnAt=t+.4;return;}
  const [a,b]=pick(options),prior=s.returns.shift();
  const fast=prior?prior.fast:s.wave>=3&&s.spawnLeft%3===0;
  const heavy=prior?prior.heavy:s.wave%5===0&&s.spawnLeft===1;
  s.live.push({x:a,z:b,stride:0,fx:0,fz:1,h:prior?prior.h:(42+s.wave*7)*(heavy?3:1),fast,heavy,phase:Math.random()*30,cool:0,stun:0,check:t+6,origin:[a,b]});
  s.spawnLeft--;s.spawnAt=t+Math.max(.29,1.1-s.wave*.061);
 }
 // Deal one of each effect before repeating. Only active combat spends a buff.
 const boosts={
  bounty:{name:'Double points',color:'#ffcd51',root:392,seconds:20},
  frost:{name:'Deep freeze',color:'#67eaff',root:523,seconds:12},
  ammo:{name:'Full ammo',color:'#adff82',root:330},
  plate:{name:'Armor repair',color:'#ff91bc',root:440}
 };
 function spawnBoost(s,b){
  if(!s.deck.length){
   const remaining=Object.keys(boosts);
   while(remaining.length){
    const id=pick(remaining);
    remaining.splice(remaining.indexOf(id),1);s.deck.push(id);
   }
   if(s.deck.at(-1)===s.previous)s.deck.reverse();
  }
  const key=s.deck.pop();s.previous=key;
  s.powers.push({kind:'boost',key,x:b.x,z:b.z,until:t+28});
 }
 function collect(s,q){
  const item=boosts[q.key];
  s.collected++;Dispatch.say(q.key==='plate'?'armour':'powerup',1,4000);
  if(item.seconds)s.effects[q.key]=item.seconds;
  if(q.key==='plate')armor=100;
  if(q.key==='ammo'){
   for(const id of s.bar)if(id){mag[id]=arms[id].mag;stock[id]=arms[id].pack;}
   if(reload){reload=0;actionAnim.kind='';}
  }
  s.pulse={x:q.x,z:q.z,color:item.color,start:t};
  notice(item.name+(item.seconds?' · '+item.seconds+'s':''));
  for(const [i,n] of [1,1.5,2].entries())tone(item.root*n,item.root*n*1.012,.27,.068,'sine',i*.071,i*.3-.3);
  grit(.21,.065,3200);
 }
 function tickPowers(s,dt){
  for(const key of ['bounty','frost']){
   const left=s.effects[key];
   if(left>0&&!Number.isFinite(s.next)){
    s.effects[key]=Math.max(0,left-dt);
    if(left>3&&s.effects[key]<=3)tone(660,440,.19,.054);
   }
  }
  for(let i=s.powers.length-1;i>=0;i--){
   const q=s.powers[i];
   if(q.until<=t){s.powers.splice(i,1);continue;}
   if(!s.down&&!driving&&dist(q)<1.28&&walkLine(x,z,q.x,q.z)){
    s.powers.splice(i,1);collect(s,q);
   }
  }
 }
 function powerLabel(s){
  return Object.keys(s.effects).filter(k=>s.effects[k]>0)
   .map(k=>boosts[k].name+' '+Math.ceil(s.effects[k])+'s').join(' · ');
 }
 function powerMesh(s){
  for(const q of s.powers){
   if(dist(q)>36)continue;
   const {color}=boosts[q.key],y=.79+.085*Math.sin(t*3.5+q.z);
   const blink=q.until-t<5&&Math.sin(t*12)<0;
   const angle=Math.atan2(q.x-x,z-q.z)+.31*Math.sin(t*1.7+q.x);
   const c=Math.cos(angle),sn=Math.sin(angle);
   function part(u,v,w,h,d,col=color,mat=80){
    const start=V.length;
    box(u,v,0,w,h,d,col,mat);
    for(let j=start;j<V.length;j+=10)for(const off of [0,3]){
     const k=j+off,a=V[k],b=V[k+2];
     V[k]=a*c-b*sn+(off?0:q.x);V[k+1]+=off?0:y;V[k+2]=a*sn+b*c+(off?0:q.z);
    }
   }
   part(0,0,.52,.5,.1,'#182631',4);
   for(const side of [-1,1]){
    part(0,.25*side,.54,.027,.12,color,blink?4:80);
    part(.26*side,0,.027,.51,.12,color,blink?4:80);
   }
   if(q.key==='ammo'){
    for(const u of [-.12,0,.12]){part(u,-.035,.068,.21,.135);part(u,.095,.043,.06,.135);}
   }else if(q.key==='plate'){
    part(0,0,.32,.1,.13);part(0,0,.1,.32,.13);
   }else if(q.key==='frost'){
    for(let i=-3;i<=3;i++){part(i*.046,i*.046,.05,.05,.13);part(-i*.046,i*.046,.05,.05,.13);}
    part(0,0,.036,.39,.13);
   }else{
    for(const u of [-.105,.105])for(let i=-3;i<=3;i++)part(u+.055-Math.abs(i)*.04,i*.043,.06,.055,.13);
   }
   if(!blink)for(let i=0;i<10;i++){
    const a=t*2+i*Math.PI/5;
    box(q.x+.44*Math.cos(a),.075+.1*(i%2),q.z+.44*Math.sin(a),.06,.045,.06,color,80);
   }
  }
  const p=s.pulse;
  if(p&&t-p.start<.52){
   const u=(t-p.start)/.52;
   for(let i=0;i<20;i++){
    const a=i*Math.PI/10,r=.38+u*1.52;
    box(p.x+r*Math.cos(a),.13+u*(1+i%4*.45),p.z+r*Math.sin(a),.036,.19*(1-u),.036,p.color,80);
   }
  }
 }
 function reward(b){
  const s=survival,base=b.heavy?250:100,extra=s.effects.bounty>0?base:0;
  s.points+=base+extra;s.bonus+=extra;
  if(s.total>0&&s.total%28===0)spawnBoost(s,b);
  // A swap returns an owned weapon. Only newly generated loot uses the round allowance.
  if(s.wave>0&&s.dropWave!==s.wave&&Math.random()<.02){
   s.dropWave=s.wave;
   s.drops.push({kind:'drop',loot:true,x:b.x,z:b.z,key:pick(Object.keys(arms)),until:t+32});
  }
 }
 // One model for the wall rack, street pickup and close-up animation.
 function display(id,a,y,b,size,angle=0){
  const m=armMat[id],energy=Relics.items[id]?.color||(id==='raygun'?'#66ffe3':null);
  const pistol=arms[id].kind.includes('PISTOL'),stock=id==='ak'?'#986443':'#535e65';
  const start=V.length;
  function part(u,v,w,h,d,col='#a0a8a9',mat=m){
   finishBox(u*size,v*size,0,w*size,h*size,d*size,col,mat);
  }
  if(id==='cyclone'){
   part(-.23,0,.43,.22,.22);part(-.2,-.15,.21,.14,.2,'#daa047',4);
   for(let j=-1;j<=1;j++)part(.25,j*.064,.6,.033,.06,'#b0c6ce',4);
   for(const u of [.08,.46])part(u,0,.05,.21,.19);
  }else if(id==='rocket'){
   part(0,0,1.08,.164,.16,'#798769');part(-.48,0,.14,.21,.21);
   part(.39,0,.09,.2,.2,'#d69c45',4);part(.1,-.14,.1,.15,.09);
  }else if(energy){
   part(-.06,0,.51,.18,.18);
   part(.25,0,.23,.085,.085,energy,80);
   const count=id==='arc'?2:id==='nova'?5:3;
   for(let i=0;i<count;i++)part(.14+i*.051,0,.022,.24,.22,energy,80);
   part(-.19,-.15,.106,.17,.08,stock);
  }else{
   const barrel=id==='awp'?.41:pistol?.095:id==='mp5'?.15:.29;
   part(0,0,.41,.119,.118);
   part(-.118,-.14,.09,.18,.074,'#515859');
   part(.2+barrel/2,.015,barrel,.044,.044);
   if(['usp','mp5','m4'].includes(id))part(.2+barrel,.015,.17,.072,.072,'#323943');
   if(!pistol){
    part(-.32,-.02,.23,.11,.094,stock);
    part(-.431,-.048,.055,.175,.095,stock);
    part(.067,-.12,.10,.17,.074,'#677179');
    part(.22,-.023,.17,.081,.086,stock);
   }
   if(id==='awp'){part(-.055,.096,.30,.065,.065);part(-.17,.096,.072,.099,.099);}
   else part(-.14,.071,.055,.03,.07);
  }
  const c=Math.cos(angle),sn=Math.sin(angle);
  for(let j=start;j<V.length;j+=10)for(const off of [0,3]){
   const k=j+off,u=V[k],v=V[k+2];
   V[k]=u*c-v*sn+(off?0:a);V[k+1]+=off?0:y;V[k+2]=u*sn+v*c+(off?0:b);
  }
 }
 function equip(id,drop,swapHeld=false,boxTrade=false){
  const s=survival;
  let i=s.bar.indexOf(id);
  if(i<0&&!swapHeld)i=s.bar[slot]===null?slot:s.bar.indexOf(null);
  if(i<0){
   i=slot;
   const old=s.bar[i];
   const swap={kind:'drop',key:old,x,z,until:t+25,ammo:[mag[old],stock[old]]};
   // Leave clear space at a counter so the next purchase remains accessible.
   for(const angle of [0,Math.PI,-Math.PI/2,Math.PI/2]){
    const offset=boxTrade?2.65:1.5;
    const a=x+offset*Math.cos(yaw+angle),b=z+offset*Math.sin(yaw+angle);
    if(inside(a,b)&&walkLine(x,z,a,b)&&line(x,z,a,b)&&!Rides.hit(a,b,.3)&&
       !s.sites.some(o=>Math.hypot(o.x-a,o.z-b)<1)){
     swap.x=a;swap.z=b;break;
    }
   }
   s.drops.push(swap);
  }
  s.bar[i]=id;
  [mag[id],stock[id]]=drop?.ammo||[arms[id].mag,arms[id].pack];
  selectSlot(i);
  notice(arms[id].name+' · Slot '+(i+1));tactile('metal');
 }
 // Use the same quote for the prompt and the transaction. A swapped
 // weapon only contributes the rounds that were left when it was dropped.
 function refill(q){
  const id=q.key;
  if(!['wall','drop'].includes(q.kind)||!survival.bar.includes(id))return null;
  const gun=arms[id],capacity=gun.mag+gun.pack;
  const available=q.ammo?q.ammo[0]+q.ammo[1]:capacity;
  const rounds=Math.min(available,Math.max(0,capacity-mag[id]-stock[id]));
  const price=q.kind==='wall'?Math.ceil(150*rounds/capacity):0;
  const label=rounds?gun.name+' · +'+rounds+' ammo · '+(price?price+' pts':'Free'):
   gun.name+(available?' · Ammo full':' · Empty');
  return {rounds,price,label};
 }
 function restock(q,quote){
  const s=survival,id=q.key;
  if(!quote.rounds){
   if(q.kind==='wall'&&held()!==id)selectSlot(s.bar.indexOf(id));
   return notice(quote.label);
  }
  if(s.points<quote.price)return notice('Need '+(quote.price-s.points)+' more points');
  s.points-=quote.price;
  const loaded=Math.min(arms[id].mag-mag[id],quote.rounds);
  mag[id]+=loaded;stock[id]+=quote.rounds-loaded;
  if(loaded&&reloadId===id)reload=0;
  if(q.kind==='drop')s.drops.splice(s.drops.indexOf(q),1);
  else if(held()!==id)selectSlot(s.bar.indexOf(id));
  notice(quote.label);tactile('metal');animateAction('pickup',.42);
 }
 function nearby(){
  if(driving||survival.down)return null;
  const friend=Crew.rescueTarget();
  if(friend)return {kind:'rescue',label:'Hold to revive P'+friend.id+' · 2s'};
  const s=survival;
  if(prizeNear(s)&&t<s.prize.expires){s.prize.label=prizeLabel(s);return s.prize;}
  // Skip spent drops when a usable interaction is in reach.
  let q=null,best=Infinity;
  for(const items of [s.sites,s.drops])for(const o of items){
   if(o.kind==='drop'&&o.until<=t)continue;
   const d=dist(o);
   if(d>=2.25||d>=best||!walkLine(x,z,o.x,o.z))continue;
   const score=d+(o.kind==='drop'&&refill(o)?.rounds===0?3:0);
   if(score<best){best=score;q=o;}
  }
  const gate=s.gates.find(g=>!g.owner&&Math.abs(g.z-z)<2.6);
  if(gate&&(!q||best>Math.abs(gate.z-z))){
   gate.label=gate.waiting?'Waiting for squad':(gate.confirm>t?'Confirm · ':'Clear · ')+gate.name+' · '+gate.price+' pts';
   return gate;
  }
  if(!q)return null;
  const quote=refill(q);
  if(q.kind==='forge'){
   const id=selected(),pending=s.order?.q===q&&s.order.id===id&&t<s.order.until;
   q.label=id?'Forge · '+(pending?'Confirm ':s.forged[id]?'Reroll attachments ':'2× damage + 2 mods ')+forgePrice(s,id)+' pts':'Forge · Equip a weapon';
   return q;
  }
  if(q.kind==='perk'){
   const p=drinks[q.drink];
   q.label=p.name+' · '+p.info+' · '+(s.perks[q.drink]?'Active':(s.confirmCan===q&&t<s.confirmUntil?'Confirm · ':'')+p.price+' pts');
   return q;
  }
  q.label=quote?quote.label:q.kind==='supply'?'Supply station · '+s.points+' pts':q.kind==='drop'?'Pick up '+arms[q.key].name:q.kind==='wall'?arms[q.key].name+' · '+q.price+' pts':
   q.kind==='crate'?(s.moveAt?'Moving in '+Math.max(0,Math.ceil(s.moveAt-t))+'s':'Mystery box · '+q.price+' pts'+' · 15% move chance'):q.hp?'Barricade · '+q.hp+'/6'+(q.hp<6?' · Repair':''):q.until>t?'Pulse trap · '+Math.ceil(q.until-t)+'s'+(Number.isFinite(s.next)?' paused':''):'Build defense';
  if(q.kind==='drop'&&Number.isFinite(q.until))q.label+=' · '+Math.ceil(q.until-t)+'s';
  if(!s.bar.includes(null)&&['drop','wall'].includes(q.kind)&&!s.bar.includes(q.key))q.label+=' · Swap '+arms[s.bar[slot]].name;
  return q;
 }
 function confirmPoints(q,label,cost,action){
  const s=survival,at=[q.x,q.z];
  localPanel('Confirm purchase',label+'<br>'+s.points+' pts · '+(s.points-cost)+' after purchase',[
   ['Confirm · '+cost+' pts',()=>{
    if(s!==survival||s.down||mode!=='menu'||q.x!==at[0]||q.z!==at[1]||nearby()!==q||s.points<cost)return play();
    action();
   }],['Cancel',()=>play(),'back']
  ],'BLACKOUT');
 }
 function build(q){
  const s=survival,active=q.until>t,damaged=q.hp>0&&q.hp<6;
  const price=s.kits?'1 kit':'200 pts';
  const status=q.hp?'Barricade · '+q.hp+'/6 intact':active?'Pulse trap · '+Math.ceil(q.until-t)+'s left':'Choose a defense';
  const actions=[];
  function offer(label,trap,points,kit=false){
   let used=false;
   function place(){
    if(used||s!==survival||dist(q)>2.25||mode!=='menu'||s.points<points||kit&&!s.kits)return;
    used=true;
    if(kit)s.kits--;
    s.points-=points;
    Crew.build(q,trap);q.hp=trap?0:6;q.until=trap?t+25:0;q.hitAt=q.breach=q.pulse=-Infinity;
    play();animateAction('interact',.65);tactile(trap?'metal':'wood');
    notice((trap?'Pulse trap · 25s':q.hp+' boards secured')+' · '+(kit?'1 kit used':points+' pts spent'));
   }
   actions.push([label,s.points>=points?(points?()=>confirmPoints(q,label,points,place):place):null]);
  }
  if(damaged){
   const points=(6-q.hp)*25;
   offer('Repair to full · '+points+' pts',false,points);
   if(s.kits&&s.points<points)offer('Repair to full · 1 kit',false,0,true);
  }
  if(!q.hp)offer((active?'Replace with barricade':'Barricade · Stops six hits')+' · '+price,false,s.kits?0:200,!!s.kits);
  if(!active)offer((q.hp?'Replace with pulse trap':'Pulse trap · Slows for 25s')+' · '+price,true,s.kits?0:200,!!s.kits);
  actions.push(['Back',()=>play(),'back']);
  localPanel('Street defense',status+'<br>'+s.points+' pts · '+s.kits+(s.kits===1?' kit':' kits'),actions,'BLACKOUT');
 }
 function damageBoard(q,b){
  q.hitAt=t;q.hp--;q.from=b.z<q.z?-1:1;
  tactile('wood',b,.48);
  if(!q.hp){
   q.breach=t;
   grit(.25,.11,930);
   if(dist(q)<34)Dispatch.say('broken',2,18000);
   if(dist(q)<34)notice('Barricade breached · '+Math.ceil(dist(q))+' m');
  }else if(q.hp===2&&dist(q)<20)notice('Barricade weak · 2 boards left');
 }
 function supplies(q){
  const s=survival;
  function buy(price,action){
   if(s.points<price)return null;
   return ()=>confirmPoints(q,({300:'Refill reserves',500:'Restore armor',1200:'Automatic revive'})[price],price,()=>{
    s.points-=price;action();play();animateAction('pickup',.5);tactile('metal');hud();
   });
  }
  const guns=s.bar.filter(Boolean);
  const low=guns.some(id=>stock[id]<arms[id].pack);
  localPanel('Field supplies',s.points+' pts · '+armor+' armor · '+(s.revive?'Revive ready':'No revive'),[
   low&&['Refill reserves · 300 pts',buy(300,()=>{for(const id of guns)stock[id]=arms[id].pack;})],
   armor<100&&['Restore armor to 100 · 500 pts',buy(500,()=>armor=100)],
   !s.revive&&['One automatic revive · 1200 pts',buy(1200,()=>s.revive=true)],
   ['Leave',()=>play(),'back']
  ],Briar.byId[q.id]?.name||'Island supply cache');
 }
 function hurt(amount,source){
  const s=survival;
  if(s.down||t<s.immune)return;
  const shield=Math.min(armor,amount);
  CombatHUD.incoming(source,shield===amount);
  armor-=shield;Motion.armorBreak(shield);hp=Math.max(0,hp-amount+shield);s.lastDamage=t;flash=.65;tactile('impact');
  if(hp)return;
  if(!s.revive){
   if(!Crew.code||!Crew.team().length)return end(true);
   s.down=true;s.swing=null;s.root=-1;driveSpeed=walking=reload=0;trigger=scoped=false;keys.clear();
   Dispatch.say('down',4);notice('Down · A teammate can revive you');return;
  }
  hp=100;s.revive=false;s.immune=t+4;
  for(const b of s.live)if(dist(b)<7)b.stun=Math.max(b.stun||0,t+3);
  Dispatch.say('up',4);notice('Revived · 4 seconds of protection');tone(220,880,.55,.08,'sine');
 }
 function recover(full=false){
  const s=survival;if(!s?.down)return;
  s.down=false;s.root=-1;s.help=null;s.immune=t+4;hp=full?100:60;
  trigger=scoped=false;keys.clear();
  notice('Back up · 4 seconds of protection');tone(220,880,.45,.07,'sine');
 }
 function burning(a,b){
  return fires.some(([u,v,h])=>(a-u)**2+(b-v)**2<(.52*h)**2&&walkLine(a,b,u,v));
 }
 function use(accepted=false){
  const q=nearby(),s=survival;if(!q)return;
  if(q.kind==='gate')return clearGate(s,q);
  if(q.kind==='rescue')return;
  if(q.kind==='prize')return claim(s);
  if(q.kind==='crate')return spin(s,q);
  if(q.kind==='forge')return forge(s,q);
  if(q.kind==='perk')return vend(s,q);
  if(q.kind==='supply')return supplies(q);
  if(q.kind==='build')return build(q);
  const quote=refill(q);
  const cost=quote?quote.price:q.price;
  if(!accepted&&cost>0&&s.points>=cost){
   const offer=q.label;
   return confirmPoints(q,offer,cost,()=>{
    play();
    if(nearby()===q&&q.label===offer)use(true);
   });
  }
  if(quote)return restock(q,quote);
  if(s.points<(q.price||0))return notice('Need '+(q.price-s.points)+' more points');
  s.points-=q.price||0;
  if(q.kind==='drop')s.drops.splice(s.drops.indexOf(q),1);
  equip(q.key,q);
  animateAction('pickup',.55,{weapon:selected()});
 }
 // Resolve at the peak of the arm extension. Turning, moving out of reach,
 // or putting a wall between the player and the attacker can spoil a swing.
 function shove(){
  const s=survival;
  if(!s?.city||s.down||driving||mode!=='play'||t<s.readyAt||s.swing)return;
  scoped=trigger=false;reload=0;
  s.swing={start:t,connected:false};s.readyAt=t+(s.perks.punch?.44:.88);
  if(avatarMode===2)avatarMode=0;
  Motion.swish();
 }
 function reach(){
  const swing=survival?.swing;
  if(!swing||driving)return 0;
  const age=t-swing.start;
  const f=clamp(age<.13?age/.13:(.45-age)/.32,0,1);
  return f*f*(3-2*f);
 }
 function contact(s){
  const swing=s.swing;
  if(!swing)return;
  const age=t-swing.start;
  if(driving||age>=.45){s.swing=null;return;}
  if(age<.13||swing.connected)return;
  swing.connected=true;
  const targets=[];
  for(const b of s.live){
   const d=dist(b);
   if(b.dead||d>1.72||d<.001)continue;
   const u=(b.x-x)/d,v=(b.z-z)/d;
   const dot=u*Math.sin(yaw)-v*Math.cos(yaw);
   if(dot<.56||!walkLine(x,z,b.x,b.z)||!line(x,z,b.x,b.z))continue;
   targets.push({b,u,v,score:d+.68*(1-dot)});
  }
  targets.sort((a,b)=>a.score-b.score);
  for(const {b,u,v} of targets.slice(0,2)){
   b.strike=b.reach=0;
   b.stun=Math.max(b.stun||0,t+(b.heavy?.27:.61));
   b.cool=Math.max(b.cool||0,b.stun+.16);
   b.push={u,v,start:t,travel:0,amount:b.heavy?.36:1.27};
   credit(b,'shove');
   b.h-=b.heavy?12:30;
   if(b.h<=0)zombieDown(b,false);
  }
  if(targets.length)Motion.thump(targets[0].b);
 }
 function pushBack(s,b){
  const q=b.push;
  if(!q)return;
  const progress=clamp((t-q.start)/.24,0,1);
  const goal=q.amount*(1-(1-progress)**3);
  while(q.travel<goal){
   const step=Math.min(.075,goal-q.travel),a=b.x+q.u*step,c=b.z+q.v*step;
   if(!inside(a,c)||blocked(a,c,.23)||Rides.hit(a,c,.23)||
      s.live.some(n=>n!==b&&!n.dead&&Math.hypot(n.x-a,n.z-c)<.49)){
    b.push=null;return;
   }
   b.x=a;b.z=c;q.travel+=step;
  }
  if(progress===1)b.push=null;
 }
 // Called after each successful driving substep, using actual travel along
 // the road. A scrape against a curb can cancel the sideways velocity.
 function bump(id,vx,vz){
  const s=survival,speed=Math.hypot(vx,vz);
  if(speed<=2)return;
  const [width,,length]=fleetSize[id],sn=Math.sin(yaw),cs=Math.cos(yaw);
  const mass=id==='pickup'||id==='icecream'?1.25:id==='compact'?.87:1;
  const direction=Math.sign(driveSpeed);
  for(const b of s.live){
   if(b.dead||t<b.hitUntil||Math.abs(driveSpeed)<=2)continue;
   const dx=b.x-x,dz=b.z-z;
   const lateral=dx*cs+dz*sn,front=(dx*sn-dz*cs)*direction;
   if(front<0||front>length*.5+.39||Math.abs(lateral)>width*.5+.39)continue;
   const side=Math.sign(lateral)||1;
   const direct=front>length*.5-.22&&Math.abs(lateral)<width*.5+.08;
   const closing=direct?(vx*sn-vz*cs)*direction:(vx*cs+vz*sn)*side;
   // Side brushes displace the infected, but never award a free kill.
   if(closing<(direct?2:0))continue;
   const force=Math.min(closing,Math.abs(driveSpeed))*mass;
   const u=direct?vx/speed:side*cs,v=direct?vz/speed:side*sn;
   b.hitUntil=t+.65;b.strike=b.reach=0;
   b.stun=Math.max(b.stun||0,t+(b.heavy?.31:.62));
   b.cool=Math.max(b.cool||0,b.stun+.15);
   if(direct){
    b.h-=Math.round(force*force*3.3*(b.heavy?.52:1));
    driveSpeed*=Math.max(.12,1-(b.heavy?.79:.17)/mass);
    if(t>=(s.impactAt||0)){
     Motion.thump(b);tone(b.heavy?103:144,38,.23,.15,'triangle');
     s.impactAt=t+.1;
    }
    if(b.h<=0){
     const kick=Math.min(5,force*.63);
     zombieDown(b,false,[u*kick,Math.min(2,kick*.45),v*kick]);
     s.chain=t<s.chainUntil?s.chain+1:1;s.chainUntil=t+2.5;
     continue;
    }
    if(b.heavy)driveSpeed=0;
    else driveSpeed*=.64;
    s.resisted=b.heavy?'HEAVY HIT':'STAGGERED';s.resistedUntil=t+.9;
   }
   b.push={u,v,start:t,travel:0,amount:direct?Math.min(2,force*.29):.85};
   if(b.heavy&&direct)break;
  }
 }
 function step(dt){
  const s=survival;
  if(s.prize&&t>=s.prize.expires){s.prize=null;notice('Box weapon expired');}
  for(const g of s.gates)if(g.waiting&&g.waiting<t){s.points+=g.price;g.waiting=0;}
  shiftTick(s);
  if(s.confirmCan&&dist(s.confirmCan)>2.25)s.confirmCan=null;
  if(!Crew.guest)s.live=s.live.filter(b=>!b.dead);s.drops=s.drops.filter(q=>q.until>t);s.faded=s.faded.filter(q=>q.until>t);
  tickPowers(s,dt);
  // Count only time spent in a live wave against the trap charge.
  if(Number.isFinite(s.next)){
   for(const q of s.sites)if(q.kind==='build'&&q.until>t-dt)q.until+=dt;
  }
  contact(s);
  if(t>=s.repath||!s.down&&(parents[idx(x,z)]<0||steps[idx(x,z)]>9))flow(s);
  s.hot=!driving&&burning(x,z);
  if(s.hot&&t>=(s.burnAt||0)){
   s.burnAt=t+.5;hurt(8);
   if(!survival)return;
  }
  if(t>=(s.crackle||0)){
   const close=Math.min(...fires.map(([a,b])=>Math.hypot(x-a,z-b)));
   if(close<13){grit(.32,.023*(1-close/13),320);grit(.036,.032*(1-close/13),1720);}
   s.crackle=t+.19+Math.random()*.18;
  }
  if(hp<=30&&t>=(s.beatAt||0)){
   s.beatAt=t+.58+hp*.014;
   tone(93,39,.22,.102);tone(79,41,.18,.071,'sine',.16);
  }
  if(Crew.guest){
   for(const b of s.live){
    if(b.dead)continue;
    b.x+=(b.tx-b.x)*Math.min(1,dt*16);b.z+=(b.tz-b.z)*Math.min(1,dt*16);
    const close=driving?carBody(x,z,yaw,vehicles[Rides.current()])(b.x,b.z,.39,.39):dist(b)<1;
    if(s.down||!Crew.live||!close||!clearShot(x,z,b.x,b.z,1.1,1.1)){b.strike=0;continue;}
    if(b.strike&&t>=b.strike){
     b.strike=0;if(t-s.lastDamage>.42)hurt(b.heavy?38:Math.min(30,16+s.wave),b);
     if(!survival)return;
    }else if(t>=b.cool){b.strike=t+.19;b.cool=t+1.12;Motion.growl(b,true);}
   }
   return finishStep(dt,s);
  }
  if(Number.isFinite(s.next)){
   const left=s.next-t;
   if(left>3&&keys.has('KeyN')){
    s.readyHold=(s.readyHold||0)+dt;
    if(s.readyHold>=.75){s.next=t+3;s.readyHold=0;keys.delete('KeyN');}
   }else s.readyHold=0;
   const beat=Math.ceil(s.next-t);
   if(beat>0&&beat<=3&&s.beat!==beat){
    s.beat=beat;
    tone(beat===1?590:440,beat===1?555:405,.115,.05,'sine');
   }
  }
  if(t>=s.next){
   s.beat=0;s.readyHold=0;keys.delete('KeyN');
   s.drops=s.drops.filter(q=>!q.loot);
   s.wave++;s.spawnLeft=5+s.wave*2;s.spawnAt=t;s.next=Infinity;
   if(s.wave%5===0)Dispatch.say('heavy',3);else Dispatch.say('waveIncoming',2,0);
   notice('Round '+s.wave+(s.wave%5===0?' · Heavy wave':''));Motion.sting(false,s.wave%5===0);
  }
  if(!s.spawnLeft&&!s.live.length&&!Number.isFinite(s.next)){
   Dispatch.say('waveCleared',2,0);recover(true);s.next=t+12;clearReward(s);
  }
  if(s.spawnLeft&&t>=s.spawnAt&&s.live.length<28)spawn(s);
  const players=Crew.host?Crew.team().filter(q=>q.health>0):[];
  for(const b of s.live){
   if(b.dead)continue;
   pushBack(s,b);
   if(t>=(b.burnAt||0)&&burning(b.x,b.z)){
    b.burnAt=t+.5;b.h-=24;
    if(b.h<=0){zombieDown(b,false);continue;}
   }
   if(t<b.stun){b.strike=0;b.reach=0;b.board=null;continue;}
   if(t>=(s.voiceAt||0)&&t>=(b.voiceAt||0)&&dist(b)<13){
    Motion.growl(b);s.voiceAt=t+.72;b.voiceAt=t+3+Math.random()*2;
   }
   if(s.down&&!players.length)continue;
   let d=s.down?Infinity:dist(b),target={x,z};
   for(const q of players){
    const gap=Math.hypot(q.x-b.x,q.z-b.z);
    if(gap<d){target=q;d=gap;}
   }
   if(t>=b.check){
    // Requeue a stranded attacker without awarding a kill or ending the wave.
    const stuck=b.origin&&Math.hypot(b.x-b.origin[0],b.z-b.origin[1])<.35;
    b.jams=stuck&&!b.blocked&&d>4?(b.jams||0)+1:0;
    if(d>65||(d>4&&!b.blocked&&(nearest(b.x,b.z,true)<0||b.jams>=2))){
     s.returns.push({fast:b.fast,heavy:b.heavy,h:b.h});b.dead=true;s.spawnLeft++;continue;
    }
    b.check=t+6;b.origin=[b.x,b.z];
   }
   const barrier=s.sites.find(q=>q.hp&&Math.hypot(q.x-b.x,q.z-b.z)<1.86&&clearShot(b.x,b.z,q.x,q.z,.85,.85));
   b.blocked=!!barrier;
   if(b.board&&b.board!==barrier)b.board=null;
   if(barrier){
    b.strike=0;
    const len=Math.hypot(barrier.x-b.x,barrier.z-b.z)||1;
    b.fx=(barrier.x-b.x)/len;b.fz=(barrier.z-b.z)/len;
    if(b.board&&t>=b.contactAt){
     damageBoard(barrier,b);b.board=null;
    }else if(!b.board&&t>=b.cool){
     b.board=barrier;b.contactAt=t+.19;b.reach=t+.38;b.cool=t+1.22;
    }
    continue;
   }
   const slow=s.sites.find(q=>q.until>t&&Math.hypot(q.x-b.x,q.z-b.z)<3&&clearShot(b.x,b.z,q.x,q.z,.38,.38));
   if(slow&&!(t<slow.pulse+.74)){
    slow.pulse=t;
    if(dist(slow)<17){
     const [volume,pan]=spatial(slow);
     tone(540,112,.19,.075*volume,'triangle',0,pan);
     grit(.08,.045*volume,3600,pan);
    }
   }
   const speed=Math.min(4.75,1.35+s.wave*.14+(b.fast?1.2:0))*(slow?.22:s.effects.frost>0?.32:t<b.chill?.42:1);
   const touch=target.id?false:driving?carBody(x,z,yaw,vehicles[Rides.current()])(b.x,b.z,.39,.39):d<.91;
   const contact=touch&&clearShot(x,z,b.x,b.z,1.1,1.1);
   if(b.strike){
    if(t<b.strike)continue;
    b.strike=0;
    if(contact&&t-s.lastDamage>.42){
     hurt(b.heavy?38:Math.min(30,16+s.wave),b);
     if(!survival)return;
    }
   }
   if(contact){
    if(t>=b.cool){
     b.fx=(x-b.x)/Math.max(.001,d);b.fz=(z-b.z)/Math.max(.001,d);
     b.reach=t+.38;b.strike=t+.19;b.cool=t+1.12;
     if(t>=(s.snarlAt||0)){Motion.growl(b,true);s.snarlAt=t+.38;}
    }
    continue;
   }
   const stride=b.stride;
   if(target.id&&d<.86&&walkLine(b.x,b.z,target.x,target.z)){
    b.reach=t+.18;continue;
   }
   pursue(b,dt,speed,target);
   if(d<9&&t>=(s.nextScuff||0)&&Math.floor(stride/.94)!==Math.floor(b.stride/.94)){
    s.nextScuff=t+.17;
    const [v,pan,oc]=spatial(b);
    grit(.19,.078*v,oc*1100,pan);
    if(b.heavy)tone(108,47,.16,.12*v,'sine',0,pan);
   }
  }
  finishStep(dt,s);
 }
 function finishStep(dt,s){
  if(!s.down&&t-s.lastDamage>(s.perks.pulse?3:5)&&hp<100&&t>=(s.heal||0)){hp=Math.min(100,hp+(s.perks.pulse?2:1));s.heal=t+.09;}
  if(!reload&&s.bar.every(k=>!k||(!mag[k]&&!stock[k]))){
   const k=s.bar[0];stock[k]=arms[k].mag;selectSlot(0);beginReload();notice('Emergency magazine');
  }
  if(reload&&t>=reload){const n=Math.min(arms[reloadId].mag-mag[reloadId],stock[reloadId]);mag[reloadId]+=n;stock[reloadId]-=n;reload=0;sfx('reload');}
  if(!driving&&(trigger||keys.has('KeyF'))&&selected()&&weapon().auto)shot();
  aimSpread=Math.max(0,aimSpread-dt*.061);recoil=Math.max(0,recoil-dt*5);
  flash=Math.max(0,flash-dt*2);$('hurt').style.opacity=flash;if(t>noteUntil)$('feed').textContent='';hud();
 }
 function remaining(s){
  let n=s.spawnLeft;
  for(const b of s.live)if(!b.dead)n++;
  return n;
 }
 function roundCue(s,count){
  const panel=$('roundCue'),icon=$('roundIcon'),label=$('roundText');
  const waiting=Number.isFinite(s.next);
  panel.hidden=!waiting&&(count>3||!count||!s.live.some(b=>!b.dead));
  if(panel.hidden)return;
  panel.classList.toggle('hunt',!waiting);
  if(waiting){
   const seconds=Math.max(0,Math.ceil(s.next-t));
   const heavy=(s.wave+1)%5===0;
   panel.classList.toggle('urgent',seconds<=3||heavy);
   icon.textContent=seconds+'s';
   icon.style.transform='';
   label.textContent=(heavy?'Heavy round':('Round '+(s.wave+1)))+(seconds>3?(Crew.guest?' · Host controls start':s.down?'':GamePad.active?' · Hold ↑ to start':TouchPad.enabled?' · Hold Ready':' · Hold N to start'):' · Get ready');
   const fill=s.readyHold?s.readyHold/.75:seconds<=3?(s.next-t)/3:0;
   panel.style.setProperty('--progress',clamp(fill*100,0,100)+'%');
  }else{
   let target=null,d=Infinity;
   for(const b of s.live)if(!b.dead&&dist(b)<d){target=b;d=dist(b);}
   const heading=driving?yaw+Handling.slip*.42+(keys.has('KeyB')?Math.PI:0):yaw+(avatarMode===2?Math.PI:0);
   const angle=Math.atan2(target.x-x,z-target.z)-heading;
   panel.classList.toggle('urgent',d<5);
   icon.textContent='↑';icon.style.transform='rotate('+angle+'rad)';
   label.textContent=(target.heavy?'Heavy':count===1?'Last infected':'Nearest infected')+' · '+Math.ceil(d)+' m';
  }
 }
 function ammoBar(s){
  if(driving)return;
  const slots=$('hotbar').children;
  for(let i=0;i<s.bar.length;i++){
   const id=s.bar[i],key=slots[i]?.firstElementChild;
   if(!id||!key)continue;
   const ammo=mag[id]+' / '+stock[id];
   if(key.dataset.ammo===ammo)continue;
   key.dataset.ammo=ammo;
   key.dataset.state=mag[id]?'ready':stock[id]?'reload':'empty';
   key.title=arms[id].name+' · '+mag[id]+' loaded · '+stock[id]+' reserve';
  }
 }
 function hud(){
  const s=survival,id=selected();ensureAmmo(id);
  const board=$('nightScore');
  if(board.hidden)board.hidden=false;
  const points=s.points.toLocaleString('en-US');
  if($('nightPoints').textContent!==points)$('nightPoints').textContent=points;
  const round=String(Math.max(1,s.wave));
  if($('nightRound').textContent!==round)$('nightRound').textContent=round;
  const life=String(Math.max(0,Math.ceil(hp)));
  if($('nightHP').textContent!==life){
   $('nightHP').textContent=life;
   board.style.setProperty('--life',clamp(hp,0,100)+'%');
   board.classList.toggle('critical',hp<=30);
  }
  const count=remaining(s);
  roundCue(s,count);
  const goal=objectiveText(s),left=count>3?count+' left':'';
  $('goal').textContent=Number.isFinite(s.next)?'':[left,goal||(left?s.kits+(s.kits===1?' kit':' kits'):'')].filter(Boolean).join(' · ');
  $('stat').textContent=[forgeInfo(s,id),...Object.keys(s.perks).map(k=>drinks[k].name)].filter(Boolean).join(' · ');
  $('status').textContent=[driving&&t<s.resistedUntil?s.resisted:null,driving&&t<s.chainUntil?'RAM ×'+s.chain:null,powerLabel(s),!driving&&t<s.readyAt?'SHOVE '+(s.readyAt-t).toFixed(1)+'s':!driving&&s.live.some(b=>!b.dead&&dist(b)<2.3)?(TouchPad.enabled?'SHOVE':'H · SHOVE'):null,s.hot?'ON FIRE':null,s.revive?'REVIVE':null,t<s.immune?'PROTECTED '+Math.ceil(s.immune-t)+'s':null].filter(Boolean).join(' · ');$('radar').hidden=true;drawBar();ammoBar(s);
 }
 // Separate from the infected flow field, which can lead to a teammate.
 const trail=new Int32Array(N),frontier=new Int32Array(N);
 function destinations(s){
  const closest=(kind,key)=>s.sites.reduce((best,q)=>q.kind===kind&&(!key||q.drink===key)&&(!best||dist(q)<dist(best))?q:best,null);
  return [
   [s.box,'Mystery box',colors.crate,s.moveAt?'Moving':s.box.price],
   ...Object.entries(drinks).map(([id,d])=>[closest('perk',id),d.name,d.color,s.perks[id]?'Active':d.price]),
   [closest('forge'),'Forge',colors.forge,forgePrice(s,selected())],
  ];
 }
 function padRoute(i,choose){
  const s=survival;
  if(i<6){
   if(choose)pin(i);
   return destinations(s)[i][1];
  }
  const g=s.gates[i-6];
  if(choose){
   s.pin=g.route;$('districtMapHud').classList.remove('expanded');
  }
  return g.name+(g.owner?' · Open':' · '+g.price+' points');
 }
 function pin(i){
  const s=survival,[q,name,color]=destinations(s)[i];
  // Pin the box object itself so its route follows every teleport.
  s.pin={q,name:i?name:'Box',color};
  $('districtMapHud').classList.remove('expanded');
  notice((Crew.fallen()?'After rescue · ':'')+name+' · '+Math.ceil(dist(q))+' m');
 }
 function mapKey(k,repeat){
  if(!/^Digit[1-6]$/.test(k)||!$('districtMapHud').classList.contains('expanded'))return false;
  if(!repeat)pin(Number(k.slice(-1))-1);
  return true;
 }
 document.addEventListener('pointerdown',e=>{
  if(mode!=='play'||!survival?.city||e.target!==$('districtMini')||e.button!==0)return;
  const hud=$('districtMapHud');
  if(!hud.classList.contains('expanded')){
   if(e.pointerType==='touch'){e.preventDefault();hud.classList.add('expanded');}
   return;
  }
  const r=e.target.getBoundingClientRect(),u=(e.clientX-r.left)*496/r.width,v=(e.clientY-r.top)*496/r.height;
  if(u<220){
   const gate=survival.gates.find(g=>!g.owner&&Math.abs(248+g.z*496/656-v)<19);
   if(gate){survival.pin=gate.route;hud.classList.remove('expanded');notice(gate.route.name);}
  }
  if(u>=220&&v>=62&&v<470)pin(Math.floor((v-62)/68));
 });
 // Route to safe positions within reach, even when the casualty is in a fire.
 const hazard=new Uint8Array(N);
 let trailOwner=null;
 function routeTarget(s){
  if(s.pin?.q.drink&&s.perks[s.pin.q.drink])s.pin=null;
  const friend=Crew.rescueTarget()||Crew.fallen();
  if(!friend){s.rescueRoute=null;return s.down?null:crossing(z,(s.pin?.q||s.box).z)?.route||s.pin;}
  if(s.rescueRoute?.id!==friend.id){
   s.rescueRoute={id:friend.id,name:'Revive P'+friend.id,color:'#ff756c',q:{}};
  }
  const p=s.rescueRoute;
  p.q.x=friend.a;p.q.z=friend.b;
  return p;
 }
 function directions(p,g,X,Z,wide){
  if(!p)return;
  const q=p.q,end=p.id?idx(q.x,q.z):nearest(q.x,q.z,false);
  if(end<0)return;
  if(trailOwner!==p||p.end!==end){
   trailOwner=p;p.end=end;trail.fill(-1);
   let n=0;
   if(p.id||hazard[end]){
    for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
     const k=end+a+b*W;
     if(mask[k]||hazard[k])continue;
     const [u,v]=point(k);
     if(Math.hypot(q.x-u,q.z-v)>2.16||!walkLine(u,v,q.x,q.z))continue;
     trail[k]=k;frontier[n++]=k;
    }
   }else{trail[end]=end;frontier[n++]=end;}
   for(let i=0;i<n;i++){
    const k=frontier[i];
    for(let l=0;l<4;l++){
     const j=k+offsets[l];
     if(trail[j]!==-1||mask[j]||hazard[j]||j%W<4||j%W>W-5||j<6*W||j>=(H-4)*W)continue;
     trail[j]=k;frontier[n++]=j;
    }
   }
  }
  let k=nearest(x,z,false);
  if(k<0||trail[k]<0)return;
  g.save();g.beginPath();g.moveTo(X(x),Z(z));
  let turn=null;
  for(let i=0;k!==trail[k]&&i<1200;i++){
   k=trail[k];
   const [a,b]=point(k);
   g.lineTo(X(a),Z(b));
   if(i<16&&line(x,z,a,b,hazard))turn={x:a,z:b};
  }
  g.lineJoin='round';g.strokeStyle='#041017';g.lineWidth=wide?5:10;g.stroke();
  g.strokeStyle=p.color;g.lineWidth=wide?2.5:6;g.stroke();g.restore();
  return dist(q)>2?turn:null;
 }
 function map(){
  const s=survival,c=$('districtMini'),g=c.getContext('2d'),wide=$('districtMapHud').classList.contains('expanded');
  const scale=wide?c.height/656:c.width/124,center=wide?0:z,cx=wide?-55:x;
  const X=v=>(wide?125:c.width/2)+(v-cx)*scale,Z=v=>c.height/2+(v-center)*scale;
  c.previousElementSibling.textContent=wide?'COUNTY · BRIAR · KEYS':z>80?'CORAL KEYS':z< -48?'NORTH COUNTY':'BRIAR / BLACKOUT';
  g.fillStyle='#08141b';g.fillRect(0,0,c.width,c.height);
  const rect=(a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(X(a-w/2),Z(b-h/2),w*scale,h*scale);};
  countyRects(rect);mapRects(rect);CoralKeys.chart(rect);
  const route=routeTarget(s),turn=directions(route,g,X,Z,wide);
  const cursor=wide&&GamePad.active?GamePad.route:-1;
  if(wide){
   g.textAlign='left';g.fillStyle='#ffbb89';g.font='bold 15px system-ui';
   g.fillText(s.total+' cleared   /   '+s.kits+' kits   /   '+s.points+' pts',228,24,252);
   g.fillStyle='#e3f5f6';g.font='bold 17px system-ui';
   g.fillText(route?.id?'After rescue · '+(s.pin?.name||'Box'):cursor>=0?'↑↓  A · '+padRoute(cursor,false):TouchPad.enabled?'Tap a destination':'Route with keys 1–6',228,49,252);

   destinations(s).forEach(([q,name,color,price],i)=>{
    const y=62+i*68,active=!route?.id&&(s.pin?.q||s.box)===q;
    g.fillStyle=active?'#23434e':'#122731';g.fillRect(220,y,268,64);
    if(cursor===i){g.strokeStyle='#b0ffe3';g.lineWidth=3;g.strokeRect(221,y+1,266,62);}
    g.fillStyle=color;g.fillRect(220,y,4,64);g.font='bold 17px system-ui';
    g.fillText((i+1)+'  '+name,232,y+29,177);
    g.textAlign='right';g.fillText(String(price),478,y+29);g.textAlign='left';
    g.fillStyle='#c2d8dc';g.font='600 14px system-ui';
    const info=q.kind==='forge'?(s.forged[selected()]?'Reroll mods':'2× + two mods'):q.drink?drinks[q.drink].info:s.moveAt?'Moves in '+Math.max(0,Math.ceil(s.moveAt-t))+'s':'15% move chance';
    g.fillText(Math.ceil(dist(q))+' m  ·  '+info,232,y+55,244);
   });
   g.font='bold 14px system-ui';
   for(const [label,a,b] of [['IRONWOOD',0,-311],['AIRFIELD',-77,-179],['ORCHARD VALE',0,-123],['BRIAR',-85,4],['KEYS',-109,308]]){
    g.fillStyle='#071518e8';g.fillRect(X(a)-62,Z(b)-13,124,21);
    g.fillStyle='#fff';g.textAlign='center';g.fillText(label,X(a),Z(b)+3);
   }
  }
  for(const gate of s.gates)if(!gate.owner||cursor===gate.i+6){
   const u=X(gate.x),v=Z(gate.z);
   if(cursor===gate.i+6){g.strokeStyle='#b0ffe3';g.lineWidth=3;g.strokeRect(u-147,v-12,159,24);}
   g.fillStyle=gate.owner?'#b0ffe3':'#ffb455';g.fillRect(u-9,v-6,18,12);
   if(wide){g.textAlign='right';g.font='bold 14px system-ui';g.fillStyle='#09121c';g.fillRect(u-145,v-10,136,20);g.fillStyle='#ffbf65';g.fillText(gate.name+' '+(gate.owner?'Open':gate.price),u-12,v+5,130);}
  }
  const target=route?.q||s.box,aim=turn||target;
  const [tx,tz]=wide?[X(target.x),Z(target.z)]:mapAnchor(c.width,X(x),Z(z),X(target.x),Z(target.z),28);
  for(const q of s.sites)if(q.kind==='perk'){
   MapMarks.draw(g,'perk',q===target?tx:X(q.x),q===target?tz:Z(q.z),wide?15:scale*7,drinks[q.drink].color);
  }
  for(const q of s.sites)if(q.kind==='forge')MapMarks.draw(g,'forge',q===target?tx:X(q.x),q===target?tz:Z(q.z),wide?17:scale*8,colors.forge);
  const onBox=target===s.box;
  MapMarks.draw(g,'crate',onBox?tx:X(s.box.x),onBox?tz:Z(s.box.z),wide?19:32,colors.crate);
  const size=wide?2.6:scale;
  g.save();g.translate(X(x),Z(z));g.rotate(yaw);g.fillStyle='white';g.strokeStyle='#051118';g.lineWidth=2;
  g.beginPath();g.moveTo(0,-5*size);g.lineTo(3*size,3*size);g.lineTo(0,size);g.lineTo(-3*size,3*size);g.closePath();g.fill();g.stroke();g.restore();
  if(route){
   g.strokeStyle=route.color;g.lineWidth=wide?2:4;g.beginPath();
   g.arc(tx,tz,(wide?11:24)+2*Math.sin(t*4),0,7);g.stroke();
  }
  const heading=driving?yaw+Handling.slip*.42+(keys.has('KeyB')?Math.PI:0):yaw+(avatarMode===2?Math.PI:0);
  const angle=Math.atan2(aim.x-x,z-aim.z)-heading;
  $('routeCue').removeAttribute('style');
  const cue=$('routeCue'),help=Crew.rescueProgress();
  cue.classList.toggle('rescuing',!!route?.id||s.down);
  if(help){cue.textContent=(s.down?'P'+help.by+' helping':'Reviving')+' · '+help.progress+'%';return;}
  if(s.down){cue.textContent='Await rescue';return;}
  if(route?.id&&Crew.rescueTarget()){
   cue.textContent=s.hot?'Leave fire':TouchPad.enabled?'Hold Revive':'Hold E · Revive';return;
  }
  cue.style.setProperty('--bearing',angle+'rad');
  const barrier=driving&&s.gates.find(g=>!g.owner&&Math.abs(g.z-z)<7);
  if(barrier){cue.textContent=(GamePad.active?'Y':TouchPad.enabled?'Exit':'G')+' · Exit to open · '+barrier.price+' pts';return;}
  cue.textContent=(route?.name||'Box')+' · '+Math.ceil(dist(target))+' m';
 }
 const fires=[[-92.5,119,1.45],[-101.5,187,1.3],[-111.5,274,1.6],[32.8,118,1.4],[32.8,186,1.7],[32.8,273,1.4],
  [13,65,1.6],[-23,46,1.1],[34,67,1.3],[7,15.96,1.45],[13,8.15,1.08],[-13,15.95,1.3],[-22.6,8.04,1.65],
  [22.6,-8.18,1.16],[-22,-16.1,1.35],[-48.05,-21,1.48],[48.06,24,1.29],
  [-4,-15.95,1.23],[22.3,-35.75,1.8],[-31,36,1.45],[12.5,-57,1.66],
  [-23,-73,1.36],[-30,-106,1.8],[22.05,-101,1.25],[-13,-146,1.3],
  [27,-175,2.12],[45,-184,1.42],[13,-207,1.54],[-30,-166,1.48],[-28,-271,1.6],[24,-265,2.2],[12,-303,1.4]
 ];
 for(const [a,b,h] of fires){
  const center=idx(a,b);
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const k=center+i*W+j,[u,v]=point(k);
   if(Math.hypot(a-u,b-v)<.52*h+.42)hazard[k]=1;
  }
 }
 function ruins(){
  for(const [a,b,h] of fires){
   const d=Math.hypot(a-x,b-z);
   if(d>59)continue;
   box(a,.056,b,1.1*h,.17,.68*h,'#281f1f',4);
   for(let j=0;j<12;j++){
    const v=j*2.4+a,r=(j+1)*.137,dx=Math.cos(v)*r,dz=Math.sin(v)*r;
    box(a+dx,.035,b+dz,.14+(j%4)*.063,.08+(j%3)*.057,.28,j%2?'#372f31':'#544642',4);
    if(d>25)continue;
    const time=(t*(.51+.07*(j%4))+j*.217)%1;
    const size=.026*(1-time);
    box(a+dx*.34+time*.62,.35+time*h*2.45,b+dz*.24,size,size*2.7,size,'#ffb335',80);
   }
  }
  // Wind-blown ash follows the camera in a wrapping volume.
  for(let i=0;i<104;i++){
   const X=(i*7.53+t*.68-x)%19,Z=(i*3.79+t*.16-z)%19;
   const y=7-((t*.73+i*1.21)%7);
   box(x+(X+19)%19-9.5,y,z+(Z+19)%19-9.5,.019,.009,.015,i%7?'#aea49c':'#ff9e5f',80);
  }
 }
 function defenseMesh(q){
  const a=q.x,b=q.z,trap=q.until>t,age=t-q.hitAt;
  const accent=trap?'#5affdf':q.hp?(q.hp<=2?'#ff7058':'#88ecac'):colors.build;
  for(const side of [-1,1]){
   const x=a+side*1.34,height=q.hp?1.42:.45;
   box(x,height/2,b,.15,height,.17,'#364149',4);
   box(x,.07,b,.32,.11,.52,'#242b32',4);
   box(x,height,b,.17,.085,.19,accent,80);
  }
  if(q.hp){
   const wobble=age<.23?Math.sin(age*44)*(.23-age)*.28*q.from:0;
   for(let j=0;j<q.hp;j++){
    const y=.19+j*.208,z=b+(j%2?.012:-.012)-wobble;
    box(a,y,z,2.87,.17,.106,j%2?'#915333':'#b47545',2);
    for(const side of [-1,1])for(const face of [-1,1])
     box(a+side*1.21,y,z+face*.057,.044,.045,.016,'#929991',4);
   }
  }else{
   for(let j=-1;j<=1;j++){
    box(a,.035,b+j*.37,2.7,.06,.105,'#21303a',4);
    box(a,.07,b+j*.37,2.58,.018,.055,accent,6);
   }
   if(trap){
    const u=(t-q.pulse)/.59,burst=u>=0&&u<1;
    const radius=burst?.3+2.7*u:3;
    const point=i=>[a+radius*Math.cos(i*Math.PI/16),.075,b+radius*Math.sin(i*Math.PI/16)];
    for(let i=0;i<32;i+=burst?1:2)atlasBeam(point(i),point(i+1),burst?.038:.017,burst?'#beffff':'#419b9e',80);
   }
  }
  if(age<.48)for(let i=0;i<8;i++){
   const p=a+Math.sin(i*9)*(.36+age*1.5),h=.19+q.hp*.208+age*(i%4)*.75-5*age*age;
   if(h>.03)atlasBeam([p,h,b-q.from*age],[p+.1,h+.12*Math.cos(i+t*13),b-q.from*age+.07],.038,'#c18b57',2);
  }
 }
 function mesh(){
  ruins();gateMesh(survival);powerMesh(survival);
  Rides.draw();
  if(survival.prize&&dist(survival.prize)<40&&t<survival.prize.expires)prizeMesh(survival.prize);
  for(const q of [...survival.sites,...survival.drops]){
   const {x:a,z:b,kind:k}=q,col=colors[k];
   if(k==='crate'){
    if(burstMesh(survival))continue;
    box(a,.4,b,1.48,.74,.83,'#25333c',4);
    for(const side of [-1,1])box(a+side*.58,.44,b,.1,.8,.88,'#c29054',4);
    const open=survival.prize&&survival.prize.x===a&&survival.prize.z===b;
    const angle=open?1.45*Math.min(1,(t-survival.prize.at)*3):1.1*Math.sin(Math.PI*clamp((q.glow-t),0,1));
    const c=Math.cos(angle),sn=Math.sin(angle);
    if(angle>0){
     for(let i=0;i<12;i++){
      const v=(i+.5)*.0725;
      box(a,.78+sn*v,b-.435+c*v,1.52,.083,.084,i===0||i===11?col:'#436870',i===0||i===11?6:4);
     }
     box(a,.785,b,1.34,.018,.74,col,80);
    }else box(a,.78,b,1.52,.08,.87,col,6);
    box(a,48,b,q.glow>t?.7:.22,92,.22,col,80);
    for(let i=0;i<14;i++)box(a,2.1+(t*4+i*1.8)%24,b,.5,.085,.5,'#dbffff',80);
   }else if(dist(q)<35){
    if(k==='forge')forgeMesh(q);
    else if(k==='perk')machine(survival,q);
    else if(k==='supply'&&!q.id){
     box(a,.33,b,1,.62,.72,'#30383a',4);
     box(a,.64,b,1.05,.08,.75,col,6);
     box(a,1.25,b,.48,.14,.14,col,6);box(a,1.25,b,.14,.48,.14,col,6);
    }
    else if(k==='build'){
     defenseMesh(q);
    }else if(k==='wall'){
     box(a,1.36,q.wall,1.83,.92,.1,'#142032',4);
     for(const v of [-1,1])box(a,1.36+v*.42,q.wall,1.85,.055,.14,col,6);
     display(q.key,a,1.43,q.wall+.185*q.face,1.29,q.face===1?0:Math.PI);
    }else if(k==='drop'){
     box(a,.085,b,.86,.07,.49,col,6);
     display(q.key,a,.45+.06*Math.sin(t*3),b,.82,Math.atan2(a-x,z-b)+.42*Math.sin(t*1.4+q.x));
    }
   }
  }
 }
 return {credit,padRoute,openGate,clearReward,mapKey,trade,tradeReady,roll,recover,bump,display,shove,reach,fires,refreshCars,best,help,start,end,pauseMenu,step,mesh,nearby,use,hud,map,inside,reward};
})();
