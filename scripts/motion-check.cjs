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
  console.log(await p.evaluate(async()=>{
   pointerFallback=true;enterOffice();avatarMode=0;startAudio();await ac.resume();
   const check=(v,m)=>{if(!v)throw Error(m)};
   const analyser=ac.createAnalyser();master.connect(analyser);
   const samples=new Float32Array(analyser.fftSize);
   Motion.sting(false,true);
   await new Promise(r=>setTimeout(r,100));analyser.getFloatTimeDomainData(samples);
   check(samples.some(v=>Math.abs(v)>.001)&&samples.every(Number.isFinite),'silent');
   for(const id of Object.keys(arms)){
    profile.bar[0]=id;selectSlot(0);mag[id]=0;stock[id]=arms[id].pack;
    Motion.blast(id);beginReload();
    const origin=t,span=reload-t;
    check(span>0&&span===actionAnim.dur,id+' duration');
    for(const pct of [.17,.4,.69,.86]){
     t=origin+span*pct;Motion.tick();viewmodel();Motion.present();
     check(V.length&&V.every(Number.isFinite),id+' verts');
     if(pct===.4)check(Motion.pose().pull>.98,id+' pull');
    }
    check(actionAnim.stage===4,id+' foley');
    selectSlot(1);Motion.tick();check(!reload&&!Motion.pose().lift&&!mag[id],id+' cancel');
   }
   check(acousticSurface(18,-80)==='asphalt'&&acousticSurface(-35,-114)==='wood'&&acousticSurface(40,-84)==='gravel','surfaces');
   main();Blackout.start();const s=survival;s.next=t+99;
   const car=Rides.parked[0];x=car.x;z=car.z+1.65;driveToggle();check(driving,'car');
   driveSpeed=6;Motion.engine();driveSpeed=0;driveToggle();Motion.engine();
   x=0;z=12;s.lastDamage=t-1;
   const b={x:.7,z,fx:-1,fz:0,h:95,phase:1,stride:0,cool:0,stun:0,check:t+6};
   s.live=[b];
   function advance(dt){t+=dt;Blackout.step(dt);}
   advance(.03);check(hp===100&&b.strike>t,'telegraph');
   x=-1;advance(.21);check(hp===100&&!b.strike,'dodge');
   x=0;b.cool=0;advance(.03);b.stun=t+.4;advance(.06);
   check(!b.strike&&hp===100,'interrupt');
   b.cool=0;b.stun=0;advance(.03);advance(.2);check(hp<100,'hit');
   mag.glock=0;beginReload();step(1.5);check(mag.glock===arms.glock.mag,'complete');
   check(gl.getError()===0,'GL');
   return {weapons:Object.keys(arms).length,audio:ac.state,damage:100-hp};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
