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
   main();Blackout.start();
   const s=survival;
   function setup(speed,id='sedan'){
    Handling.reset();keys.clear();vehicleState().active=id;
    x=18;z=-65;yaw=0;driveSpeed=speed;driving=true;s.live=[];
   }
   function infected(offset,ahead,heavy=false){
    const b={x:x+offset,z:z-ahead,stride:0,fx:0,fz:1,h:heavy?231:49,heavy,phase:0,cool:0,stun:0,check:t+6};
    s.live.push(b);
    Residents.queue(b.x,b.z,0,0,'walk',0,{bodyKey:b,undead:true});
    return b;
   }
   function advance(dt=.04){t+=dt;driveStep(dt,0,0);}
   const initial=s.points;
   setup(9);
   const front=infected(0,2.95),behind=infected(0,-2.5),side=infected(1.21,1.3);
   advance();
   check(front.dead&&!behind.dead&&side.push&&side.h===49,'contact direction');
   check(s.points===initial+100&&s.total===1&&driveSpeed<8,'award and drag');
   const body=Falls.bodies.get(front);
   check(body&&body.old[0][2]>body.p[0][2],'forward impulse');
   Falls.tick(.04);check(body.p.flat().every(Number.isFinite),'ragdoll');
   advance();check(s.total===1,'single award');
   setup(-4.5);
   const rear=infected(0,-2.8);
   advance();Blackout.hud();
   check(rear.dead&&s.chain===2&&$('status').textContent.includes('RAM ×2'),'reverse chain');
   const back=Falls.bodies.get(rear);
   check(back.old[0][2]<back.p[0][2],'reverse impulse');
   setup(9);
   const heavy=infected(0,2.9,true);heavy.strike=t+.1;
   advance();const remaining=heavy.h;
   check(remaining>0&&remaining<231&&!heavy.strike&&heavy.stun>t&&driveSpeed===0,'heavy stop');
   driveSpeed=4;advance();check(heavy.h===remaining,'double damage');
   setup(1.7);const slow=infected(0,2.76);advance();check(slow.h===49,'crawl');
   t+=3;s.effects.bounty=8;
   for(const hz of [30,60,120]){
    setup(6,'pickup');const target=infected(0,3.45),points=s.points;
    for(let i=0;i<hz/6;i++)advance(1/hz);
    check(target.dead&&s.points===points+200,'bounty '+hz);
    if(hz===30)check(s.chain===1,'chain expired');
   }
   check(s.total===5&&s.bonus===300,'count');
   Blackout.end(false);check(!survival&&!driving,'cleanup');
   return {kills:s.total,bonus:s.bonus,heavyHP:remaining};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
