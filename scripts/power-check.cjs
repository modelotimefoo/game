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
   const s=survival,check=(v,m)=>{if(!v)throw Error(m);};
   s.next=t+500;x=0;z=12;
   const tick=(dt=.03)=>{t+=dt;Blackout.step(dt);};
   for(let i=1;i<=112;i++){s.total=i;Blackout.reward({x:5,z});}
   const order=s.powers.map(q=>q.key);
   check(order.length===8&&new Set(order.slice(0,4)).size===4&&new Set(order.slice(4)).size===4&&order[3]!==order[4],'rotation');
   s.powers=s.powers.slice(0,4);
   s.powers.forEach((q,i)=>{q.x=3+i*1.5;});
   V=[];Blackout.mesh();check(V.every(Number.isFinite),'power meshes');
   s.powers.forEach(q=>q.x=1);
   sol.push({l:.4,r:.6,f:11,k:13,v:0,t:3});tick();sol.pop();
   check(s.collected===0,'wall');
   stock.glock=5;mag.glock=2;beginReload();tick();
   check(s.collected===4&&armor===100&&!reload&&mag.glock===20&&stock.glock===40,'refill');
   tick(4);check(s.effects.frost===12&&s.effects.bounty===20,'break');
   const prior=s.points;s.total=113;Blackout.reward({x:5,z});
   check(s.points===prior+200&&s.bonus===100,'double');
   const enemy={x:3,z,h:100,stride:0,fx:-1,fz:0,phase:0,stun:0,cool:0,check:t+60};
   s.live=[enemy];s.next=Infinity;tick(.1);const slow=enemy.stride;
   tick(12);check(!s.effects.frost,'freeze expiry');
   Object.assign(enemy,{x:3,z,stride:0,stun:0,cool:0});tick(.1);
   check(enemy.stride>slow*2,'slow effect');
   s.live=[];s.spawnLeft=1;s.spawnAt=t+50;tick(9);check(!s.effects.bounty,'expiry');
   s.drops=[];s.spawnLeft=0;s.next=t+300;
   for(const id of ['usp','ak','m4','mp5','awp']){
    s.drops.push({kind:'drop',x,z,key:id,until:t+30});
    use();check(selected()===id,'pickup '+id);
   }
   const dropped=s.drops.find(q=>q.key==='mp5');
   check(dropped&&dropped.ammo[0]===arms.mp5.mag,'swap');
   mag.awp=2;stock.awp=3;x=dropped.x;z=dropped.z;use();
   const rifle=s.drops.find(q=>q.key==='awp');x=rifle.x;z=rifle.z;use();
   check(selected()==='awp'&&mag.awp===2&&stock.awp===3,'ammo preservation');
   for(const id of Object.keys(arms)){V=[];Blackout.display(id,0,1,0,1,.6);check(V.length&&V.every(Number.isFinite),id);}
   tick(30);check(!s.drops.length,'swap expiry');
   const career=s.career;Blackout.end(false);check(profile===career,'campaign');
   return {order,collected:s.collected,bonus:s.bonus};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
