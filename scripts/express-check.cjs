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
  await press('m');
  assert.ok(await p.locator('#modal .county-map').count());
  await p.getByText('Keep driving',{exact:true}).click();
  console.log(await p.evaluate(()=>{
   const check=(v,msg)=>{if(!v)throw Error(msg);};
   const bank=profile.bank,garage=JSON.stringify(vehicleState());
   const validate=()=>{
    const d=destination(),path=districtTrail(d);
    check(path.length&&Math.hypot(path.at(-1)[0]-d.x,path.at(-1)[1]-d.z)<1.4,'GPS '+d.name);
    return d;
   };
   function drive(south){
    const first=validate();
    check(first.z===(south?-170:-100),'gate order');
    x=first.x;z=south?-100:-170;Rides.tick();Rides.offer();
    check(destination()===first&&driving,'out of order');
    z=first.z+(south?-8:8);yaw=south?Math.PI:0;
    for(let i=0;i<600&&destination().gate;i++){
     const last=destination();t+=.025;driveStep(.025,1,0);
     if(destination()!==last)validate();
    }
    const end=destination();
    check(!end.gate&&end.z===(south?40:-292),'drive-through '+z);
    x=end.x;z=end.z;driveSpeed=0;Rides.offer();
    check(driving,'wanted sale');Patrol.clear();driveSpeed=4;Rides.offer();
    check(driving,'moving sale');driveSpeed=0;Rides.offer();Rides.offer();
    check(!driving,'sale refused');
   }
   drive(false);check(profile.bank===bank+900,'clean timed payout '+(profile.bank-bank));
   const truck=districtCars.find(q=>q.mill),pos=trafficPoint(truck);
   x=pos.x+1.6*Math.cos(pos.yaw);z=pos.z+1.6*Math.sin(pos.yaw);driveToggle();
   check(Rides.current()==='pickup','truck theft');
   Rides.countyRun();check(!Rides.buyer()&&!!Rides.cooldown(),'county sale bypassed cooldown');
   biz().nextSaleAt=now()-1;
   Rides.countyRun();driveToggle();t+=91;driveToggle();Rides.countyRun();
   check(Rides.saleCue().includes('expired'),'reset clock');
   Rides.loseBonus();drive(true);
   check(profile.bank===bank+1460&&biz().carsSold===2,'late damaged payout '+(profile.bank-bank));
   check(JSON.stringify(vehicleState())===garage,'garage');
   return {runs:biz().carsSold,earned:profile.bank-bank};
  }));
  await p.evaluate(()=>{
   biz().nextSaleAt=now()-1;
   const pos=trafficPoint(districtCars[3]);
   x=pos.x+1.6*Math.cos(pos.yaw);z=pos.z+1.6*Math.sin(pos.yaw);
  });
  await press('g');await press('r');await press('m');
  await p.getByText('Cancel route',{exact:true}).click();
  assert.ok(await p.evaluate(()=>!Rides.buyer()&&driving));
  await p.evaluate(()=>{t+=92;});
  await press('r');
  assert.match(await p.evaluate(()=>Rides.saleCue()),/expired/);
  await press('m');await p.getByText('Cancel route',{exact:true}).click();
  await press('e');
  assert.match(await p.evaluate(()=>Rides.directions(destination())),/\$470/);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
