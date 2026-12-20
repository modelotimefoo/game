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
   pointerFallback=true;enterOffice();doorOpen=true;officeBuild();
   const check=(v,m)=>{if(!v)throw Error(m)};
   const garage=JSON.stringify(vehicleState());
   for(const site of Object.values(County.sites)){
    x=site.x;z=site.z;Rides.stage(site);Rides.stage(site);
    check(Rides.parked.length===1,'staging');
    const q=Rides.parked[0];
    check(vehicleClear(q.x,q.z,q.yaw,vehicles[q.id]),'road');
    x=q.x;z=q.z+1.7;driveToggle();check(driving&&Rides.borrowed,'drive');
    driveToggle();check(!driving&&playerClear(x,z),'park');Rides.reset();
   }
   check(garage===JSON.stringify(vehicleState()),'ownership');
   const detour=StreetLife.route({x:-41,z:-114},-35,-114);
   check(detour.length>3&&detour.every(([a,b])=>!blocked(a,b,.22)),'barn detour '+detour.length);
   x=18;z=-65;yaw=0;vehicleState().active='compact';driving=true;driveSpeed=9;
   Patrol.report(2);
   let sightings=0;
   function update(){
    t+=.04;Patrol.tick(.04);
    const car=Patrol.cruiser;
    if(car){
     sightings++;
     check(vehicleClear(car.x,car.z,car.yaw,vehicles.sedan),'clipped');
     check(Math.hypot(x-car.x,z-car.z)>=6,'player overlap');
     check(trafficAt(car.x,car.z,.3),'collision');
    }
   }
   for(let i=0;i<85;i++){z-=.36;update();}
   check(Patrol.cruiser&&sightings>32,'dispatch '+sightings);
   const first=Patrol.cruiser.z;
   keys.add('KeyB');frame(performance.now());keys.clear();
   check(gl.getError()===0,'render');
   const start= z;
   for(let i=1;i<=22;i++){
    yaw=Math.PI*i/44;x=18+4.5*(1-Math.cos(yaw));z=start-4.5*Math.sin(yaw);update();
   }
   for(let i=0;i<65;i++){x+=.36;update();}
   const c=Patrol.cruiser;
   check(c&&c.x>25&&c.z<first-3,'corner '+JSON.stringify(c));
   driveSpeed=0;const money=profile.bank;
   for(let i=0;i<170;i++)update();
   check(!Patrol.label()&&!Patrol.cruiser&&profile.bank===money-90,'citation '+Patrol.label());
   x=18;z=-62;yaw=0;vehicleState().active="coupe";driveSpeed=12.5;Patrol.report(2);
   for(let i=0;i<215;i++){z-=.5;update();}
   check(Patrol.label().includes('Searching'),'escape '+Patrol.label());
   for(let i=0;i<45;i++){z-=.5;update();}
   check(Patrol.label().includes('Pulling away'),'moving escape '+Patrol.label());
   driveSpeed=0;
   for(let i=0;i<360;i++)update();
   check(!Patrol.label()&&profile.bank===money-90,'escape failed');
   x=18;z=-65;driveSpeed=8;Patrol.report(3);
   for(let i=0;i<70;i++){z-=.32;update();}
   check(Patrol.cruiser,'re-dispatch');
   driving=false;driveSpeed=0;update();
   check(Patrol.units.length&&Patrol.units.some(o=>!blocked(o.x,o.z,.25)),'foot transition');
   Patrol.clear();check(!Patrol.cruiser,'clear');
   main();Blackout.start();Patrol.report(3);update();check(!Patrol.cruiser&&!Patrol.label(),'isolation');
   return {sightings,detour:detour.length};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
