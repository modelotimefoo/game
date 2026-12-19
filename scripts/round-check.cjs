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
  await p.evaluate(()=>{pointerFallback=true;main();Blackout.start();frame(performance.now());});
  await p.keyboard.down('n');
  await p.evaluate(()=>{
   const s=survival,next=s.next;
   for(let i=0;i<8;i++)step(.04);
   if(!s.readyHold||s.next!==next)throw Error('partial hold');
  });
  await p.keyboard.up('n');
  await p.evaluate(()=>{step(.04);if(survival.readyHold)throw Error('cancel');});
  await p.keyboard.down('n');
  await p.evaluate(()=>{
   for(let i=0;i<19;i++)step(.04);
   if(Math.abs(survival.next-t-3)>.001)throw Error('short countdown');
  });
  await p.keyboard.up('n');
  console.log(await p.evaluate(()=>{
   const s=survival,check=(v,m)=>{if(!v)throw Error(m);};
   t=s.next;step(.04);
   check(s.wave===1&&s.spawnLeft===6&&s.live.length===1,'first wave');
   const b=s.live[0];s.spawnLeft=0;
   x=18;z=-65;yaw=0;avatarMode=0;
   b.x=28;b.z=-65;
   Blackout.hud();
   check($('roundText').textContent==='Last infected · 10 m','distance');
   check(Math.abs(parseFloat($('roundIcon').style.transform.slice(7))-Math.PI/2)<.001,'right');
   yaw=Math.PI/2;Blackout.hud();
   check(Math.abs(parseFloat($('roundIcon').style.transform.slice(7)))<.001,'turn');
   s.spawnLeft=3;Blackout.hud();check($('roundCue').hidden,'queued enemies');
   s.spawnLeft=0;b.x=18;b.z=-128;frame(performance.now());
   const c=$('districtMini'),g=c.getContext('2d');
   const [red,green]=g.getImageData(320,18,1,1).data;
   check(red>200&&red>green*1.5,'offscreen marker');
   check(!gl.getError(),'render');
   return {round:s.wave,final:$('roundText').textContent};
  }));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/hunt.jpg'});
  await p.setViewportSize({width:360,height:540});
  await p.evaluate(()=>{
   const s=survival,b=s.live[0],points=s.points,kits=s.kits;
   s.wave=4;zombieDown(b,false);step(.04);frame(performance.now());
   if(s.points!==points+300||s.kits!==kits+1||!$('roundText').textContent.includes('Heavy'))throw Error('round clear');
   if($('roundCue').getBoundingClientRect().right>$('districtMapHud').getBoundingClientRect().left)throw Error('overlap');
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/round.jpg'});
  await p.evaluate(()=>{
   const s=survival;t=s.next;step(.04);
   if(s.wave!==5||s.spawnLeft!==14)throw Error('next wave');
   const count=s.count;
   s.count=0;s.spawnAt=t;s.repath=t+1;step(.04);
   if(!s.spawnRetry||s.spawnLeft!==14)throw Error('failed spawn charged');
   s.count=count;t=s.spawnAt;step(.04);
   if(s.spawnRetry||s.spawnLeft!==13||s.live.length!==2)throw Error('spawn recovery');
   Blackout.end(false);if(!$('roundCue').hidden)throw Error('cleanup');
  });
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
