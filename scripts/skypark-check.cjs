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
   pointerFallback=true;enterOffice();
   const check=(v,m)=>{if(!v)throw Error(m);};
   computer();launchApp(0);details('cyclone');$('buttons').firstChild.click();
   check(destination()?.id==='skypark','LotBay directions');
   profile.bar[3]='vest';profile.bar[4]='med';
   districtDirectory();document.querySelector('[data-pin=skypark]').click();
   check(destination().id==='skypark'&&districtTrail(destination()).length,'map route');
   x=0;z=33;check(!blocked(x,z)&&aim()?.kind==='skypark','gate');
   check(orderLock('cyclone'),'locked');use();$('buttons').firstChild.click();
   check(SkyPark.active,'start');
   frame(performance.now());check(!gl.getError(),'render');
   for(let j=0;j<90;j++)step(1/60);
   SkyPark.render();check($('goal').textContent.includes('0.0 s'),'clock started early');
   keys.add('KeyW');for(let i=0;i<60;i++)step(1/60);keys.clear();
   for(let j=0;j<18;j++)step(1/60);check(SkyPark.progress===0&&SkyPark.position[1]===0,'respawn');
   for(const hz of [30,60,120]){
    for(let i=1;i<=12;i++){
     const [a,b]=SkyPark.position,[c,d]=SkyPark.pads[i];
     yaw=Math.atan2(c-a,b-d);keys.add('KeyW');
     for(let j=0;j<Math.round(Math.max(0,Math.hypot(c-a,b-d)-3.45)*hz/5);j++)step(1/hz);
     SkyPark.key('Space');
     for(let j=0;j<Math.ceil(.692*hz)&&mode==='play';j++)step(1/hz);
     keys.clear();
     check(SkyPark.progress===i,'jump '+i+' at '+hz+' Hz '+SkyPark.position);
     if(i===4&&hz===30){
      yaw=0;keys.add('KeyW');for(let j=0;j<hz;j++)step(1/hz);keys.clear();
      for(let j=0;j<18;j++)step(1/60);check(SkyPark.progress===4&&SkyPark.position[1]===SkyPark.pads[4][1],'gold checkpoint');
     }
    }
    check(profile.owned.filter(k=>k==='cyclone').length===1&&!orderLock('cyclone'),'award');
    check(profile.skyTrace&&profile.skySplits.length===3,'ghost and splits');
    if(hz===30)check(!profile.skyGold&&!profile.bar.includes('cyclone'),'fall or full inventory');
    else check(profile.skyGold,'clean gold');
    $('buttons').children[hz===120?2:1].click();
    if(hz!==120){
     SkyPark.render();SkyPark.pause();
     check($('buttons').children[2].textContent==='Hide best run','ghost option');
     $('buttons').firstChild.click();
    }
   }
   check(!SkyPark.active&&z===33,'return');
   check(held()==='cyclone'&&profile.owned.includes('usp')&&profile.bar[4]==='med','safe swap');frame(performance.now());t+=2;shot();
   check(mag.cyclone===159&&!gl.getError(),'minigun');
   return ['36 jumps, falls, reward, replay, live firing passed',profile.skyBest];
  }));
  await p.reload();
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  assert.ok(await p.evaluate(()=>{
   if(!profile.skyGold||!profile.skyBest||!profile.skyTrace||!profile.bar.includes('cyclone')||!profile.owned.includes('usp'))return false;
   pointerFallback=true;enterOffice();x=0;z=33;use();$('buttons').firstChild.click();SkyPark.render();
   SkyPark.pause();return $('buttons').children[2]?.textContent==='Hide best run';
  }),'career reload');
  console.log('Reloaded career with gold finish, ghost, Cyclone and original weapon');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
