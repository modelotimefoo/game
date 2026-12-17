const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{pointerFallback=true;enterOffice();renderScale=.74;});
  const results=await p.evaluate(()=>{
   doorOpen=true;officeBuild();x=3;z=7.5;yaw=Math.PI/2;pitch=-.15;avatarMode=0;t+=2;
   const n=streetNPCs[0];Object.assign(n,{x:5,z,pause:10});
   const L=living();L.frontRep=30;L.heat=0;
   const wall={l:4,r:4.2,f:7,k:8,v:0,t:3};
   sol.push(wall);
   const occluded=gameShotRay(base()[2],10).kind;
   sol.pop();
   activateHeld();t+=.4;
   const pose=StreetLife.pose(n),scatter=streetNPCs.filter(o=>o.mood==='flee').length;
   for(let i=0;i<900;i++){t+=.04;cityLifeTick(.04);}
   const removed=n.dead&&!StreetLife.residents().includes(n);
   Object.assign(n,{x:4,z,pause:10});StreetLife.shove();t+=.9;StreetLife.shove();t+=.5;
   return {occluded,pose,scatter,removed,repeat:StreetLife.pose(n),rep:L.frontRep,heat:L.heat};
  });
  console.log(results);
  assert.equal(results.occluded,'wall');assert.equal(results.pose,'down');assert.ok(results.removed&&results.scatter>1);assert.equal(results.repeat,'down');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
