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
  await press('g');await press('e');
  const before=await p.evaluate(()=>{
   if(!Rides.buyer()||!Patrol.wanted||!driving)throw Error('carjack or buyer key');
   const d=destination(),path=districtTrail(d);
   if(!path.length||Math.hypot(path.at(-1)[0]-d.x,path.at(-1)[1]-d.z)>1)throw Error('route');
   return {bank:profile.bank,garage:JSON.stringify(vehicleState()),id:d.id};
  });
  await press('g');await press('g');
  assert.equal(await p.evaluate(()=>destination().id),before.id);
  await press('m');
  assert.ok(await p.evaluate(()=>mode==='menu'&&$('text').querySelector('.city-map')!==null));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/buyer-map.jpg'});
  await press('m');
  await p.evaluate(()=>{
   const d=destination();x=d.x;z=d.z;yaw=Math.PI/2;driveSpeed=0;
  });
  await press('e');
  assert.equal(await p.evaluate(()=>driving&&profile.bank),before.bank);
  await p.evaluate(()=>{Patrol.clear();driveSpeed=6;});
  await press('e');
  assert.equal(await p.evaluate(()=>driving&&profile.bank),before.bank);
  await p.evaluate(()=>{driveSpeed=0;frame(performance.now());if(gl.getError())throw Error('buyer marker');});
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/buyer.jpg'});
  await press('e');
  console.log(await p.evaluate(before=>{
   const check=(v,k)=>{if(!v)throw Error(k);};
   const bank=before.bank+400;
   Rides.offer();check(!driving&&profile.bank===bank&&biz().carsSold===1,'clean payout');
   check(destination().id==='tower'&&!Rides.parked.length,'pin and cleanup');
   const source=districtCars.find(q=>q.east);
   check(source.taken,'instant respawn');t+=13;trafficStep(.03);
   check(!source.taken||source.returnAt>t,'respawn blocked');
   const until=biz().nextSaleAt;
   check(until-now()>117000&&until-now()<=120000,'cooldown start');
   const west=districtCars[3],pos=trafficPoint(west);
   x=pos.x+1.6*Math.cos(pos.yaw);z=pos.z+1.6*Math.sin(pos.yaw);driveToggle();Rides.offer();
   check(Rides.current()==='luxury'&&!Rides.buyer()&&Rides.saleCue().includes('Buyer available'),'second theft blocked');
   const original=Date.now;
   Date.now=()=>until-1;Rides.offer();check(!Rides.buyer(),'early sale');
   Date.now=()=>until;Rides.offer();check(Rides.buyer(),'timer expired');
   Date.now=original;biz().nextSaleAt=0;
   const d=destination();Patrol.clear();x=0;z=12;yaw=0;driveSpeed=10;
   for(let i=0;i<16&&driveSpeed;i++)driveStep(.04,1,0);
   check(!driveSpeed,'office wall impact');
   x=d.x;z=d.z;driveSpeed=0;Rides.offer();
   check(profile.bank===bank+380&&biz().carsSold===2,'damage price');
   check(JSON.stringify(vehicleState())===before.garage,'garage changed');
   t+=20;trafficStep(.02);
   check(!west.taken,'traffic replenishment');
   for(let at=0;at<lapLength;at+=.1){
    const p=trafficPoint({east:true,at});
    check(vehicleClear(p.x,p.z,p.yaw,vehicles.luxury),'east lane obstruction '+at);
    if(p.x<24&&p.z>-1&&p.z<30){
     const X=vanStops[0].x,Z=clamp(p.z,4,vanStops[1].z);
     check(vehicleClear(X,Z,Math.PI,vehicles.icecream),'van lane');
     check(!carsOverlap(X,Z,Math.PI,vehicles.icecream,p,'luxury'),'van oncoming clearance');
    }
   }
   biz().nextSaleAt=0;
   const cheap=trafficPoint(districtCars[0]);x=cheap.x;z=cheap.z;driveToggle();Rides.offer();
   check(driving&&!Rides.eligible()&&!Rides.buyer()&&Rides.saleCue().includes('Buyers want'),'ineligible car');
   return {sales:biz().carsSold,earned:profile.bank-before.bank,traffic:districtCars.length};
  },before));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
