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
   pointerFallback=true;main();Blackout.start();survival.next=t+200;
   x=0;z=12;yaw=Math.PI/2;avatarMode=0;
   mag.glock=0;beginReload();
   survival.live=[{x:.81,z,fx:-1,fz:0,phase:0,stride:0,h:95,stun:0,cool:0,check:t+6}];
   step(.02);
  });
  await p.keyboard.press('h');
  console.log(await p.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   const s=survival,b=s.live[0];
   check(!reload&&s.swing&&b.strike,'input, reload cancel and active threat');
   const advance=n=>{for(let i=0;i<n;i++)step(.025)};
   advance(4);check(b.h===95,'early contact');
   advance(2);check(b.h===65&&!b.strike&&StreetLife.reach()>.9,'interrupt');
   advance(13);check(b.x>2&&hp===100&&!s.swing,'push');
   Blackout.shove();check(!s.swing,'cooldown');
   const enemy=(X,Z=12)=>({...b,x:X,z:Z,cool:t+3,stun:t+2,h:95,push:null});
   const target=enemy(.9),heavy=enemy(.9,12.65),rear=enemy(-.9),far=enemy(3);
   heavy.heavy=true;s.live=[target,heavy,rear,far];s.readyAt=t;
   Blackout.shove();advance(20);
   check(target.x>2&&heavy.x<1.35&&heavy.h===83&&rear.h===95&&far.h===95,'cone, range, mass');
   s.live=[enemy(1.25)];s.readyAt=t;
   const wall={l:.6,r:.8,f:11,k:13,v:0,t:3};
   sol.push(wall);Blackout.shove();advance(20);
   check(s.live[0].h===95,'wall contact');wall.l=1.7;wall.r=1.9;s.readyAt=t;
   Blackout.shove();advance(20);check(s.live[0].h===65&&s.live[0].x<1.5,'wall push');
   sol.pop();s.live=[enemy(1)];s.live[0].h=20;s.readyAt=t;
   Blackout.shove();advance(20);check(s.total===1&&s.points===600,'one kill');
   const playFoot=footAudio;let count=0;footAudio=()=>count++;
   try{
    keys.add('KeyW');advance(17);keys.clear();check(count===1,'walking '+count);
    hop();advance(20);check(!Motion.landing()&&count===1,'air');
    advance(10);check(Motion.landing()>0&&count===2,'touchdown');
    advance(14);check(!Motion.landing(),'recovery');
   }finally{footAudio=playFoot}
   return {kills:s.total,hp,footfalls:count};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
