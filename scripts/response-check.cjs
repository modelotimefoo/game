const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();avatarMode=0;
   x=0;z=12;pitch=-.2;yaw=Math.PI/2;
   Patrol.report(3);
   for(let i=0;i<30;i++){t+=.05;Patrol.tick(.05);}
   const n=Patrol.units[0];
   if(!n||!n.speed||n.speed>5.65)throw Error('dispatch');
   Object.assign(n,{x:3,z:12,angle:-Math.PI/2});
   frame(performance.now());
   if(gameShotRay(base()[2],12).hit!==n)throw Error('officer interaction');
   activateHeld();
   if(Patrol.units.includes(n)||!Falls.bodies.has(n)||!Patrol.label())throw Error('officer removal');
   const b=Falls.bodies.get(n);
   for(let i=0;i<160;i++){t+=.025;Falls.tick(.025);}
   if(!b.bones.every(Number.isFinite)||b.p[5][1]>.6||b.p.some(p=>p[1]<0))throw Error('physics '+JSON.stringify(b.p));
   for(const [i,j,len] of b.links){
    const d=Math.hypot(...b.p[i].map((v,k)=>v-b.p[j][k]));
    if(Math.abs(d-len)>.07)throw Error('joint separation');
   }
   frame(performance.now());
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/fall.jpg'});
  const result=await p.evaluate(()=>{
   const check=(yes,msg)=>{if(!yes)throw Error(msg);};
   for(let i=0;i<65;i++){t+=.05;Patrol.tick(.05);}
   check(Patrol.units.length>0,'reinforcements');
   Patrol.clear();
   const v=vehicleState();v.active='sedan';v.owned.sedan=true;
   const keysBefore=JSON.stringify(v);
   const car=districtCars[0],p=lanePoint(car.at);
   x=p.x;z=p.z-1.65;
   driveToggle();check(driving&&Rides.borrowed&&car.taken&&Rides.current()===car.id&&Patrol.label(),'carjack');
   driveStep(.04,1,0);check(driveSpeed>0,'car blocked');
   driveToggle();check(!driving&&Rides.parked.length===1&&!Rides.borrowed&&playerClear(x,z),'parking');
   driveToggle();check(driving&&Rides.borrowed&&!Rides.parked.length,'reentry');
   driveToggle();check(JSON.stringify(v)===keysBefore,'garage');
   Patrol.clear();
   for(const key of ['mart',...kiosks.map(k=>k.id)]){
    const q=key==='mart'?{x:2.9,front:19}:kiosks.find(k=>k.id===key);
    x=q.x;z=q.front+2;frame(performance.now());
    const o=StreetLife.residents().find(o=>o.key===key);
    check(o,'staff '+key);StreetLife.injured(o);check(Falls.bodies.has(key),'staff fall '+key);
   }
   districtInterior='books';officeBuild();frame(performance.now());
   const people=StreetLife.residents();
   check(people.length===2,'interior');
   people.forEach(n=>StreetLife.injured(n));
   check(!StreetLife.residents().length,'interior removal');
   frame(performance.now());
   check(!gl.getError(),'render');
   districtInterior=null;enterOffice();
   check(!Falls.bodies.size,'cleanup');
   for(const [svg,sites] of [[cityMap(),[...Briar.sites,SkyPark.site]],[countyMap(),Object.values(County.sites)]]){
    const map=document.createElement('div');map.innerHTML=svg;
    const marks=Array.from(map.querySelectorAll('[data-mark]'));
    check(marks.length===sites.length,'map count '+marks.length);
    for(const site of sites){
     const icon=marks.find(el=>el.dataset.mark===site.id)?.querySelector('path');
     check(icon?.getAttribute('d')?.startsWith('M')&&icon.getTotalLength()>0,'missing icon '+site.id);
    }
    check(new Set(marks.map(el=>el.querySelector('path').getAttribute('d'))).size===sites.length,'duplicate icons');
   }
   reset(3);mode='play';activeJob={id:2,mission:3,name:'test',title:M.name,price:500};
   const o=field.nodes[0];x=o.x;z=o.z+2;pitch=-.25;yaw=0;avatarMode=0;t+=.9;frame(performance.now());
   check(gameShotRay(base()[2],8).kind==='escort','escort interaction');
   activateHeld();check(field.lost,'lost');t+=2;fieldTick(.04);
   check(mode==='end','retry screen');
   return 'Patrol, joint limits, carjacking, garage, staff, guide and map checks passed';
  });
  console.log(result);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
