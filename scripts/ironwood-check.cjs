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
   vehicleState().active='sedan';driving=true;
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   let tested=0;
   check(streetNPCs.filter(n=>n.z< -224).length===6,'workers');
   for(let at=0;at<millLap;at+=.1){
    const q=trafficPoint({mill:true,at});
    check(vehicleClear(q.x,q.z,q.yaw,vehicles.pickup),'truck blocked '+at);
   }
   const truck=districtCars.find(o=>o.mill),start=truck.at;
   x=-18;z=-234;
   for(let i=0;i<40;i++)cityLifeTick(.04);
   check(truck.at!==start,'traffic stalled');
   for(const id of ['mill','depot','field','farm']){
    districtPin=id;
    for(const [a,b] of [[18,12],[-48,-268],[48,-268],[0,-292]]){
     x=a;z=b;
     const d=destination(),path=districtTrail(d);
     check(path.length&&Math.hypot(path.at(-1)[0]-d.x,path.at(-1)[1]-d.road)<1.4,'parking '+id+' '+[x,z]);
     for(const [u,v] of path)check(vehicleClear(u,v,0,vehicles.sedan)&&vehicleClear(u,v,Math.PI/2,vehicles.sedan),'clipping '+[u,v]);
     tested++;
    }
   }
   for(const a of [-48,48])for(let b=-292;b<=-244;b+=.25)check(vehicleClear(a,b,0,vehicles.pickup),'side road');
   check(!vehicleClear(18,-319,0,vehicles.sedan)&&blocked(18,-320),'north border');
   const advance=n=>{for(let i=0;i<n;i++){t+=.05;Patrol.tick(.05);}Tour.update();};
   x=-33;z=-244;driving=false;Patrol.report(2);
   x=33;z=-292;driving=true;driveSpeed=0;advance(32);
   check(Patrol.units.length&&Patrol.units.every(n=>n.x<0&&n.z>-266),'backup saw through wall');
   check($('patrolCard').dataset.phase==='hidden','hide bonus');
   driveSpeed=5;advance(2);
   check($('patrolCard').dataset.phase==='search','moving reset');
   driveSpeed=0;advance(164);check(!Patrol.wanted,'escape');
   driving=false;x=-33;z=-244;Patrol.report(2);
   x=33;z=-292;walking=0;stanceY=CROUCH_EYE;advance(25);
   check($('patrolCard').dataset.phase==='hidden','crouch');
   Object.assign(Patrol.units[0],{x:32,z:-292});
   advance(1);check($('patrolCard').dataset.phase==='caught','reacquired');
   Patrol.clear();land();districtPin='mill';x=-18;z=-236;yaw=0;frame(performance.now());
   check(!gl.getError(),'render');
   return {routes:tested,escape:true};
  }));
  if(process.env.CAPTURE){
   for(const [name,a,b,heading] of [['mill',-33,-241,0],['rail',33,-246,0],['gate',18,-219,0]]){
    await p.evaluate(([a,b,heading])=>{driving=false;avatarMode=0;x=a;z=b;yaw=heading;frame(performance.now());},[a,b,heading]);
    await p.screenshot({path:'/tmp/'+name+'.jpg'});
   }
   await p.evaluate(()=>districtDirectory('North County'));
   await p.screenshot({path:'/tmp/ironwood.jpg'});
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
