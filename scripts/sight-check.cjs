const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();avatarMode=0;
   profile.bar=['glock','smoke','usp',null,null];selectSlot(0);
   stock.glock=mag.glock=0;mag.usp=6;stock.usp=12;
   frame(performance.now());
  });
  const button=p.locator('[data-code=KeyR]');
  assert.equal(await button.textContent(),'Swap');
  await button.tap();
  await p.evaluate(()=>{
   const check=(ok,k)=>{if(!ok)throw Error(k);};
   check(held()==='usp'&&mag.usp===6&&stock.usp===12,'touch swap');
   main();Blackout.start();survival.next=t+300;avatarMode=0;
   survival.bar[1]='usp';mag.usp=5;stock.usp=0;
   x=18;z=-75;yaw=pitch=walking=aimSpread=0;lastShot=t-3;
   const cross=$('cross');
   const gap=()=>{CombatHUD.draw(0,1);return parseFloat(cross.style.getPropertyValue('--gap'));};
   const rest=gap();aimSpread=.06;walking=3;
   const moving=gap();scoped=true;check(moving>rest&&gap()<moving,'spread');
   scoped=false;walking=aimSpread=0;
   mag.glock=1;stock.glock=10;shot();
   check(pendingReload&&!reload,'queued reload');
   selectSlot(1);selectSlot(0);step(.12);
   check(!reload&&!pendingReload&&!mag.glock,'cancelled reload');
   mag.glock=1;lastShot=t-3;shot();
   step(.045);check(!reload,'early reload');
   step(.05);check(reload>t,'timed reload');
   t=reload-reloadDuration*.5;gap();
   check(cross.dataset.ammo==='loading'&&cross.style.getPropertyValue('--sweep')==='180deg','ring');
   t=reload+.01;step(.01);check(mag.glock===10&&stock.glock===0,'reload count');
   mag.glock=0;TouchPad.update();
  });
  await p.keyboard.press('r');
  assert.equal(await p.evaluate(()=>held()),'usp');
  for(const [width,height] of [[844,390],[390,844],[360,640]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>{
    frame(performance.now());
    $('radioCaption').hidden=false;$('radioCaption').textContent='RADIO · If you can hear me, stay in the light.';
    $('feed').textContent='New supply route marked on the map.';
    const rect=id=>$(id).getBoundingClientRect(),radio=rect('radioCaption'),feed=rect('feed');
    if(radio.bottom>feed.top||(radio.top<innerHeight/2+16&&feed.bottom>innerHeight/2-16)||feed.bottom>rect('hotbar').top)throw Error('overlap '+JSON.stringify({radio,feed}));
    if(gl.getError())throw Error('WebGL');
   });
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/handling'+width+'.jpg'});
  }
  assert.deepEqual(errors,[]);
  console.log('Touch and keyboard backup, sight spread, reload timing, cancellation, progress and mobile captions passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
