const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  console.log(await p.evaluate(()=>{
   pointerFallback=true;main();Blackout.start();
   const s=survival,check=(v,k)=>{if(!v)throw Error(k);};
   const visit=q=>{x=q.x;z=q.z;return Blackout.nearby().label;};
   const rack=s.sites.find(q=>q.kind==='wall'&&q.key==='mp5');
   s.points=1000;visit(rack);Blackout.use();$('buttons').firstChild.click();
   check(held()==='mp5'&&s.points===450,'initial purchase');
   Blackout.use();check(s.points===450,'full ammo charged');
   mag.mp5=15;stock.mp5=30;s.points=74;
   check(visit(rack).includes('+45 ammo · 75 pts'),'quote');
   Blackout.use();check(s.points===74&&mag.mp5===15&&stock.mp5===30,'short funds');
   s.points=75;beginReload();Blackout.use();$('buttons').firstChild.click();
   check(!reload&&mag.mp5===30&&stock.mp5===60&&s.points===0,'partial refill');
   const spare={kind:'drop',key:'mp5',x:0,z:12,ammo:[2,3],until:t+20};
   s.drops.push(spare);visit(spare);Blackout.use();
   check(s.drops.includes(spare),'full ammo consumed pickup');
   selectSlot(0);mag.glock=0;beginReload();const finish=reload;
   mag.mp5=28;stock.mp5=20;Blackout.use();
   check(held()==='glock'&&finish&&finish===reload,'interrupted other reload');
   check(mag.mp5===30&&stock.mp5===23&&!s.drops.includes(spare),'spent ammo transfer');
   Blackout.hud();
   const key=i=>$('hotbar').children[i].firstElementChild.dataset;
   check(key(1).ammo==='30 / 23'&&key(0).state==='reload','ammo readout');
   mag.mp5=stock.mp5=0;Blackout.hud();check(key(1).state==='empty','empty warning');
   s.points=150;visit(rack);Blackout.use();$('buttons').firstChild.click();
   check(!s.points&&stock.mp5===60&&mag.mp5===30,'full refill');
   s.rolls=2;check(visit(s.box).includes('Moves after roll'),'box prompt');
   return {slots:s.bar,points:s.points};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
