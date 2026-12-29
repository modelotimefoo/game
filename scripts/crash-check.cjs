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
   function setup(){
    Rides.reset();Patrol.clear();Falls.reset();vehicleState().active='sedan';
    driving=true;driveWheel=driveSpeed=0;x=18;z=-70;yaw=0;t+=2;
   }
   function strike(v){
    setup();
    const dir=Math.sign(v),other={id:'sedan',x,z:z-dir*4.8,yaw:0};
    Rides.parked.push(other);driveSpeed=v;
    const before=other.z;
    for(let j=0;j<10;j++){t+=.02;driveStep(.02,0,0);Crashes.tick(.02);}
    check((before-other.z)*dir>0,'momentum '+v);
    check(!carsOverlap(x,z,yaw,vehicles.sedan,other),'overlap');
    return [Crashes.damage(),Math.abs(before-other.z)];
   }
   const low=strike(3),high=strike(10),reverse=strike(-4);
   check(low[0]<high[0]&&low[1]<high[1],'damage scaling');
   setup();
   const n=streetNPCs[0];n.x=x;n.z=z-2.72;driveSpeed=9;
   Residents.queue(n.x,n.z,0,0,'walk',0,{...outfit(),bodyKey:n});
   driveStep(.04,0,0);check(n.dead&&Falls.bodies.get(n)?.old[0][2]>Falls.bodies.get(n).p[0][2],'ragdoll');
   setup();driving=false;
   const car=districtCars[0],p=trafficPoint(car);
   car.speed=10;x=p.x;z=p.z;
   const prev=hp;Crashes.traffic(car,p);
   check(Crashes.down&&hp<prev,'player hit');
   for(let i=0;i<100;i++){t+=.02;Falls.tick(.02);if(Crashes.down)Crashes.recover();}
   check(!Crashes.down&&!trafficAt(x,z,.29)&&!blocked(x,z),'stand up');
   setup();driving=false;Crashes.tick(.02);t+=21;Crashes.tick(.02);
   const fast=Crashes.runner;check(fast,'speeding driver');
   let peak=0,lane=0;
   for(let j=0;j<520;j++){
    t+=.025;trafficStep(.025);
    const o=trafficPoint(fast);
    check(vehicleClear(o.x,o.z,o.yaw,vehicles[fast.id]),'speeding car passed into wall');
    peak=Math.max(peak,fast.speed);lane=Math.max(lane,Math.abs(fast.weave||0));
   }
   check(peak>6&&lane>1,'passing '+[peak,lane]);
   return {low,high,reverse,peak,lane};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
