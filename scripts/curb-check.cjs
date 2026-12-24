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
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();doorOpen=true;officeBuild();districtPin='tower';
   const car=districtCars.find(q=>q.east),pos=trafficPoint(car);
   x=pos.x+1.6*Math.cos(pos.yaw);z=pos.z+1.6*Math.sin(pos.yaw);
  });
  const press=key=>p.keyboard.press(key);
  await press('g');await press('r');
  assert.equal(await p.evaluate(()=>Rides.buyer()?.name),'Gate 1/2');
  console.log(await p.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const bank=profile.bank,garage=JSON.stringify(vehicleState());
   const first=Rides.buyer(),id=Rides.current(),side=Math.sign(first.x);
   Patrol.clear();x=first.x+side*4.25;z=first.z+9;yaw=-side*Math.atan2(4.25,9);driveSpeed=7;
   check(roughGround(x,z)&&driveClear(x,z,yaw,vehicles[id]),'shoulder setup');
   let rendered=0;
   for(let i=0;i<60&&Rides.buyer()===first;i++){
    t+=.035;driveStep(.035,1,0);
    V=[];Handling.draw();
    check(V.every(Number.isFinite),'invalid dust geometry');
    if(i===1){frame(performance.now());rendered++;}
   }
   check(driving&&Rides.current()===id&&Rides.buyer().name==='Gate 2/2','lost vehicle at first gate');
   frame(performance.now());rendered++;
   const second=Rides.buyer();
   x=second.x;z=second.z+5;yaw=0;
   for(let i=0;i<40&&Rides.buyer()===second;i++){t+=.04;driveStep(.04,1,0);}
   const end=Rides.buyer();
   check(!end.gate&&driving,'second gate');
   x=end.x;z=end.z;driveSpeed=0;Rides.offer();Rides.offer();
   check(!driving&&profile.bank===bank+900&&biz().carsSold===1&&Rides.cooldown(),'sale');
   check(JSON.stringify(vehicleState())===garage,'garage changed');
   frame(performance.now());rendered++;
   const start=[x,z];keys.add('KeyW');step(.04);keys.clear();
   check(Math.hypot(x-start[0],z-start[1])>0&&!gl.getError(),'movement after sale');
   return {rendered,earned:profile.bank-bank};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
