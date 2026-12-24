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
  await p.getByText('Open office',{exact:true}).tap();
  const cues=await p.evaluate(()=>{
   pointerFallback=true;doorOpen=true;officeBuild();x=18;z=-155;yaw=0;driving=true;driveSpeed=8;vehicleState().active='sedan';districtPin='field';
   const path=Array.from({length:101},(_,i)=>[18+Math.max(0,i-60)/4,-155-Math.min(i,60)/4]);
   const result=[drivingCue(path,{},25),drivingCue(path.map(([a,b])=>[36-a,b]),{},25),drivingCue(path.slice(0,29),{buyer:true,x:18,z:-162},7),drivingCue(path.slice(0,29),{gate:true},7)];
   t+=10;frame(performance.now());
   const old=V;V=[];roadArrows();const valid=V.length>0&&V.every(Number.isFinite);V=[];driveSpeed=-2;roadArrows();const hidden=!V.length;V=old;
   return [result.map(q=>q?.text),valid,hidden,$('routeCue').textContent];
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/turn.jpg'});
  console.log(cues);
  assert.deepEqual(cues[0],['Right in 15 m','Left in 15 m','Brake · 7 m','Drive through']);
  assert.ok(cues[1]&&cues[2]);
  assert.equal(cues[3],'Right in 15 m');
  assert.ok(await p.locator('#routeCue').evaluate(el=>el.offsetHeight<=20&&el.scrollWidth<=el.clientWidth));
  await p.evaluate(()=>{
   driving=false;driveSpeed=0;districtPin=null;officeBuild();
   const car=districtCars.find(q=>q.east),pos=trafficPoint(car);
   x=pos.x+1.6*Math.cos(pos.yaw);z=pos.z+1.6*Math.sin(pos.yaw);
   driveToggle();TouchPad.update();
  });
  const action=p.locator('[data-code=KeyE]');
  assert.equal(await action.textContent(),'Local');
  const run=p.locator('[data-code=KeyR]');
  assert.ok(await run.isVisible());
  await p.evaluate(()=>{z=-80;TouchPad.update();});
  assert.ok(await run.isHidden());
  await action.tap();
  await p.evaluate(()=>{const d=Rides.buyer();x=d.x;z=d.z;driveSpeed=0;Patrol.clear();TouchPad.update();});
  assert.equal(await action.textContent(),'Sell');
  await action.tap();
  const sale=await p.evaluate(()=>[driving,biz().ledger[0].label]);
  assert.equal(sale[0],false);
  assert.match(sale[1],/Base \$\d+ \+ Clean \$90/);
  console.log(sale[1]);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
