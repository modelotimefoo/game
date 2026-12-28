const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;main();Blackout.start();survival.next=t+300;
   x=survival.box.x;z=survival.box.z+1.8;yaw=0;pitch=-.18;
   survival.points=6000;
   // Exercise trades and expiry repeatedly at one location.
   const roll=Blackout.use;
   window.stay=()=>{const random=Math.random;try{Math.random=()=>.5;roll();}finally{Math.random=random;}};

   frame(performance.now());
  });
  const tap=code=>p.locator('[data-code="'+code+'"]').tap();
  await p.evaluate(()=>{window.originalRandom=Math.random;Math.random=()=>.5;});
  await tap('KeyE');
  await p.evaluate(()=>{Math.random=window.originalRandom;});
  await p.evaluate(()=>{
   const s=survival;use();
   if(!s.prize||s.points!==5050||s.bar.filter(Boolean).length!==1||mode!=='play')throw Error('spin');
   t+=1.7;frame(performance.now());
   if(!$('hint').textContent.includes(arms[s.prize.key].name))throw Error('label');
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/reveal.jpg'});
  assert.equal(await p.locator('[data-code="KeyR"]').textContent(),'Trade');
  await tap('KeyR');
  await p.evaluate(()=>{
   const s=survival,check=(v,m)=>{if(!v)throw Error(m);};
   check(!s.prize&&held()!=='glock'&&slot===0&&s.drops.some(d=>d.key==='glock'&&d.ammo[0]===20),'trade');
   selectSlot(3);stay();const k=s.prize.key;t+=2;use();check(slot===3&&held()===k,'empty');
   for(let i=0;i<5;i++)if(!s.bar[i]){s.bar[i]=Object.keys(arms).find(id=>!s.bar.includes(id));ensureAmmo(s.bar[i]);}
   selectSlot(2);const old=held();stay();const prize=s.prize.key;t+=2;use();
   check(slot===2&&held()===prize&&s.drops.some(d=>d.key===old),'full');
   t+=14;Blackout.step(.01);x=s.box.x;z=s.box.z;use();const bar=s.bar.join();
   t+=14;Blackout.step(.01);check(!s.prize&&s.bar.join()===bar,'expiry');
   const first=s.sites.find(q=>q.kind==='perk');x=first.x;z=first.z+first.face*1.1;yaw=first.face>0?0:Math.PI;pitch=-.19;frame(performance.now());
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/cans.jpg'});
  console.log(await p.evaluate(()=>{
   const s=survival,check=(v,m)=>{if(!v)throw Error(m);};
   const machines=s.sites.filter(q=>q.kind==='perk');check(machines.length===8,'machines');
   s.points=10000;
   for(const q of machines){
    x=q.x;z=q.z;check(Blackout.nearby()===q&&playerClear(x,z),'blocked '+q.drink);
    const before=s.points;use();check(before===s.points&&mode==='play','instant spend');
    use();check(s.perks[q.drink],'purchase');
    frame(performance.now());
   }
   check(s.points===4500,'duplicate charge');
   x=0;z=12;selectSlot(0);mag[held()]=0;
   // The box can roll a slow rifle. Compare this weapon with and without Flash Fizz.
   s.perks.flash=false;reload=0;beginReload();const base=reloadDuration;
   check(reload>t,'base reload');
   s.perks.flash=true;reload=0;beginReload();
   check(reload>t&&Math.abs(reloadDuration-base*.65)<.001,'reload');
   reload=0;hp=50;s.lastDamage=t-3.5;s.heal=0;Blackout.step(.01);check(hp===52,'heal');
   keys.add('KeyW');step(.02);keys.clear();check(walking>=3.59,'speed');
   Blackout.shove();check(Math.abs(s.readyAt-t-.44)<.001,'shove');
   check(!gl.getError(),'gl');
   Blackout.end(false);Blackout.start();check(!Object.keys(survival.perks).length&&survival.drops.length===0,'reset');
   return 'Spin, trade, selected empty slot, full swap, expiry, vending, four perks and reset passed';
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
