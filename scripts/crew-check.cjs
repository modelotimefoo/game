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
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();cityState().lots.print=1;
   profile.bank=1000;living().heat=0;
   startBusinessMission('print',0);
   districtInterior='gallery';routeCounter(districtStop('gallery'))();
   $('buttons').firstElementChild.click();
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/score.jpg'});
  const betray=()=>p.getByRole('button',{name:/Double-cross/}).click();
  await betray();
  assert.deepEqual(await p.evaluate(()=>[profile.bank,biz().getaway.amount,!!Patrol.label(),districtInterior,living().heat]),[1260,130,true,null,15]);
  await p.evaluate(()=>{
   x=0;z=12;StreetJobs.tick();StreetJobs.tick();Patrol.clear();
   const state=businessMissionState();state.done.print=6;
   localJobs('print');
  });
  assert.equal(await p.evaluate(()=>profile.bank),1390);
  await p.getByRole('button',{name:'Replay score'}).click();
  await p.evaluate(()=>{
   districtInterior='gallery';routeCounter(districtStop('gallery'))();
   $('buttons').firstElementChild.click();
  });
  await betray();
  const result=await p.evaluate(()=>{
   biz().getaway.expires=now()-1;StreetJobs.tick();
   const s=businessMissionState();
   return [profile.bank,biz().getaway,s.repeats.print,s.done.print,jobSalesBonus('print')];
  });
  assert.deepEqual(result,[1650,null,1,6,15]);
  assert.deepEqual(errors,[]);
  console.log('Pursuit, timed loss, single bonus payout, replay and sales cap passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
