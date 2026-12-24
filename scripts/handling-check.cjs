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
   function setup(id,angle=0){
    Handling.reset();keys.clear();vehicleState().active=id;
    x=18;z=-65;yaw=angle;driveSpeed=0;driving=true;
   }
   function run(n,h,f,a){
    const q=vehicles[Rides.current()];
    for(let i=0;i<n;i++){
     t+=h;driveStep(h,f,a);
     check(vehicleClear(x,z,yaw,q),'overlap '+[x,z,yaw]);
    }
   }
   const braking={};
   for(const id of Object.keys(vehicles)){
    setup(id);run(15,.04,0,1);check(yaw===0,id+' static turn');
    driveWheel=0;run(90,.04,1,0);const start=z;
    keys.add('Space');run(30,.04,1,0);
    check(driveSpeed===0&&start-z<5.5&&start>z,id+' brake');
    braking[id]=+(start-z).toFixed(2);
    keys.clear();run(12,.03,-1,0);check(driveSpeed<0,id+' reverse');
    V=[];Handling.lamps();check(id==='bike'||V.length&&V.every(Number.isFinite),'reverse lights');
    keys.add('KeyW');check(Handling.braking(),'counter brake');keys.clear();
   }
   for(const id of Object.keys(vehicles)){
    const runs=[];
    for(const hz of [30,60,120]){
     setup(id,Math.PI/2);driveSpeed=5;
     run(hz,1/hz,1,.13);runs.push([x,z,yaw,driveSpeed]);
    }
    for(const path of runs)check(path.every((v,i)=>Math.abs(v-runs[0][i])<.12),id+' shoulder frame dependence');
   }
   // The rear corner clears the post while rolling, but cannot pivot in place.
   setup('sedan');driveSpeed=3;driveWheel=1;
   sol.push({l:x-.97,r:x-.95,f:z+2.345,k:z+2.365});
   check(!driveClear(x,z,.009,vehicles.sedan),'post setup');
   run(1,.01,1,1);
   check(yaw>.008&&z< -65.02,'steer past post');
   sol.pop();
   const paths=[];
   for(const hz of [30,60,120]){
    setup('coupe');z=-95.2;driveSpeed=10;
    keys.add('Space');run(hz*.4,1/hz,1,1);
    check(Handling.sliding&&Handling.slip<-.1,'drift '+hz);
    paths.push([x,z,yaw,driveSpeed]);keys.clear();
    run(hz*.1,1/hz,0,0);
    V=[];Handling.draw();check(V.length&&V.every(Number.isFinite),'marks');
   }
   for(const path of paths)check(path.every((v,i)=>Math.abs(v-paths[0][i])<.09),'frame dependence');
   setup('sedan',Math.PI/2);driveSpeed=11;run(12,.04,1,0);
   check(x>22&&driveSpeed>0&&roughGround(x,z),'county shoulder '+x);
   const dirtSpeed=id=>{setup(id,Math.PI/2);z=-132;x=24;run(35,.04,1,0);return driveSpeed;};
   check(dirtSpeed('pickup')>dirtSpeed('sedan'),'pickup grip');
   check(!vehicleClear(0,-54.55,0,vehicles.sedan),'pasture fence');
   check(!vehicleClear(-26,-116,0,vehicles.pickup),'silo');
   check(!vehicleClear(32,-154,0,vehicles.sedan),'aircraft');
   check(!vehicleClear(-38,-275,0,vehicles.pickup),'lumber');
   check(vehicleClear(49,-134,0,vehicles.sedan)&&!roughGround(49,-134),'runway');
   setup('sedan',Math.PI/2);z=4;driveSpeed=11;run(12,.04,1,0);
   check(x>20.7&&x<20.81&&!driveSpeed,'building after curb '+x);
   V=[];Handling.draw();check(V.length&&V.every(Number.isFinite),'impact');
   setup('sedan',Math.PI/2);z=35;driveSpeed=10;run(15,.04,1,0);
   check(x>22&&driveSpeed>0,'blocked sidewalk '+x);
   const q={x:19.3,z:-80,id:'sedan',yaw:0};
   Rides.parked.push(q);
   check(driveClear(16.7,-80,0,vehicles.sedan),'parallel clearance');
   check(!driveClear(17.7,-80,0,vehicles.sedan),'side hit');
   check(carsOverlap(16.7,-80,Math.PI/2,vehicles.sedan,q),'angled hit');
   main();Blackout.start();const car=Rides.parked[0];
   x=car.x;z=car.z+1.65;driveToggle();check(driving,'survival');
   run(12,.03,1,0);keys.add('Space');run(12,.03,1,0);check(!driveSpeed,'survival brake');
   keys.clear();frame(performance.now());check(!gl.getError(),'render');
   return {braking,paths};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
