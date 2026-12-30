const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  p.setDefaultTimeout(180000);
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  const snap=async name=>{
   await p.evaluate(()=>{frame(performance.now());if(gl.getError())throw Error('Render failure');});
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/'+name+'.jpg'});
  };
  const run=fn=>p.evaluate(fn);
  await run(()=>{
   pointerFallback=true;enterOffice();profile.bank=50000;vehicleState().active='sedan';
   x=18;z=72;doorOpen=true;driving=true;officeBuild();
   for(const [a,b] of [[18,124],[18,192],[2,278]]){
    const goal={id:'online-test',x:a,z:b,road:b,online:true};
    if(!CoralKeys.map(goal).includes('<polyline')||Math.hypot(...districtTrail(goal).at(-1).map((v,i)=>v-[a,b][i]))>4)throw Error('Convoy route '+b);
   }
   for(const d of Object.values(CoralKeys.sites)){
    districtPin=d.id;const path=districtTrail(destination());
    if(!path.length||path.some(([a,b])=>!vehicleClear(a,b,Math.PI,vehicles.sedan)))throw Error('Car route '+d.id);
    [x,z]=path.at(-1);driving=false;
    const trail=districtTrail(d);
    if(!trail.length||trail.some(([a,b])=>blocked(a,b,.29)))throw Error('Foot route '+d.id);
    [x,z]=trail.at(-1);if(aim()?.id!==d.id)throw Error('Missing stop '+d.id);
    x=18;z=72;driving=true;
   }
   driving=false;districtPin=null;yaw=Math.PI;pitch=0;districtDirectory('Coral Keys');
  });
  await p.locator('[data-site="beacon"]').dispatchEvent("click");
  await snap('causeway');
  await run(()=>{x=34;z=124;use();});
  const click=label=>runText(label);
  async function runText(label){await p.evaluate(label=>{
   const el=[...$('buttons').children].find(b=>(b.getAttribute("aria-label")||b.textContent).startsWith(label));
   if(!el)throw Error('Missing '+label+' '+$('buttons').textContent);el.click();
  },label);}
  await click('Run contraband');
  await run(()=>{
   if(County.air?.id!=='boat')throw Error('board');
   for(let i=0;i<250&&z<187;i++)driveStep(.04,1,0);
  });
  await snap('speedboat');
  await run(()=>{
   for(let i=0;i<200&&z<273;i++)driveStep(.04,1,0);
   for(let i=0;i<45;i++)driveStep(.04,0,0);
   driveToggle();if(driving||blocked(x,z)||profile.bank!==50480)throw Error('dock '+[x,z,profile.bank]);
   x=32;z=-177;profile.county.owned.plane=true;profile.county.owned.heli=true;use();
  });
  await click('Offshore narcotics · $1,450');
  await run(()=>{
   for(let i=0;i<600&&z<84;i++)driveStep(.04,1,0);
   County.drop();if(County.air.stage)throw Error('early payout');
  });
  await snap('airkeys');
  await run(()=>{
   for(let i=0;i<3;i++){
    const [a,b]=County.goal();
    for(let j=0;j<300&&z<b;j++)driveStep(.04,1,0);
    County.drop();County.drop();
    if(County.air.stage!==i+1)throw Error('drop '+i);
   }
   driveToggle();for(let i=0;i<500&&driving;i++)driveStep(.04,0,0);
   if(driving||aim()?.id!=='strip'||profile.bank!==51930)throw Error('landing '+[x,z,profile.bank]);
   use();
  });
  await click('Free flight · Kestrel');
  await run(()=>{
   keys.add('Space');
   for(let i=0;i<150;i++)driveStep(.04,1,0);
   if(County.air.h<49)throw Error('climb');
   keys.clear();keys.add('KeyC');
   for(let i=0;i<175;i++)driveStep(.04,1,0);
   if(County.air.h<36)throw Error('rooftop clearance');
   keys.clear();driveToggle();for(let i=0;i<550&&driving;i++)driveStep(.04,0,0);
   if(driving||aim()?.id!=='field'||profile.bank!==51930)throw Error('return');
   x=32;z=-154;driveToggle();if(County.air?.job!=='free')throw Error('direct boarding');
  });
  await run(()=>{
   County.reset();driving=false;driveSpeed=0;x=-50;z=186;yaw=0;
   for(let a=-54;a<15;a+=.25){
    if(!vehicleClear(a,192,-Math.PI/2,vehicles.pickup))throw Error('Bridge blocked at '+a);
   }
   if(vehicleClear(-35,189,0,vehicles.sedan))throw Error('Missing bridge rail');
   Crashes.wall(9);use();
  });
  await click('Repair vehicle');
  await click('No, go back');
  const price=await run(()=>Crashes.damage());
  assert.ok(price>0);
  await click('Repair vehicle');await click('Yes, buy');
  assert.deepEqual(await run(()=>[Crashes.damage(),profile.bank]),[0,51930-price]);
  await run(()=>{play();});
  await snap('salvage');
  async function launch(port){
   await p.evaluate(b=>{x=34;z=b;use();},port);
   await click('Reef Runner');await click('Start run');
  }
  await launch(124);
  await snap('runner');
  await run(()=>{
   x=41;z=279;driveToggle();
   if(!County.air||County.air.stage!==0)throw Error('Skipped gates');
   z=192;driveToggle();
   if(driving)throw Error('Cannot abandon');
  });
  assert.equal(await run(()=>profile.bank),51930-price);
  for(const port of [124,279]){
   await launch(port);
   const result=await run(()=>{
    const q=County.air,bank=profile.bank;
    if(z>200)for(let i=0;i<525;i++)driveStep(.04,0,0);
    // Steer with normal inputs and brake on approach, without snapping to gates.
    for(let i=0;i<800;i++){
     const [a,b]=County.goal(),dx=a-x,dz=b-z,d=Math.hypot(dx,dz);
     const ang=Math.atan2(dx,-dz)-yaw;
     const turn=clamp(4*Math.atan2(Math.sin(ang),Math.cos(ang)),-1,1);
     if(q.stage===5&&d<6&&driveSpeed<4)break;
     driveStep(.04,q.stage===5&&d<10?0:Math.cos(ang)>.85?.7:.3,turn);
    }
    driveToggle();
    return [q.stage,driving,profile.bank-bank,q.elapsed,x,z];
   });
   assert.deepEqual(result.slice(0,3),[5,false,port===124?950:650],JSON.stringify(result));
   console.log('Reef Runner',port,result);
  }
  await run(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   const choose=name=>{
    const b=[...$('buttons').children].find(b=>b.textContent.startsWith(name));
    check(b,name+' missing '+$('buttons').innerText);b.click();
   };
   x=-50;z=186;
   for(const [name,hot,late] of [['Dead Reckoning',false],['Lights Out',true],['Salt Flats',true,true]]){
    if(name==='Dead Reckoning')use();
    else{districtDirectory();choose('Crew scores');}
    choose('Island scores');choose(name);
    const state=businessMissionState(),q=state.active,start=profile.bank;
    for(let phase=0;phase<3;phase++){
     check(q.phase===phase,name+' stage '+phase);
     const d=destination();
     districtDirectory();
     check(document.querySelector('svg[aria-label="Coral Keys"]')&&$('text').innerText.includes(d.name),'map '+d.name);
     play();
     driving=true;const route=districtTrail(d);driving=false;
     check(route.length,'parking '+d.name);
     const path=districtTrail(d);
     check(path.length&&path.every(([a,b])=>!blocked(a,b,.25)),'path '+d.name);
     [x,z]=path.at(-1);
     check(aim()?.id===d.id,'prompt '+d.id+' '+x+' '+z+' '+aim()?.label);
     if(phase===1){
      check(Scores.activeCargo()?.id===d.id,'missing case');
      V=[];countyMotion();check(V.length&&V.every(Number.isFinite),'case mesh');
     }
     const stale=Scores.action(d.id)[1];
     use();
     if(!phase)check(Rides.parked.some(c=>c.crew&&Math.hypot(c.x-x,c.z-d.road)<12),'car '+name);
     if(phase===1){
      choose(hot?'High stakes':'Standard');
      if(hot)check(Patrol.wanted&&q.deadline>now(),'pursuit');
      if(late)q.deadline=now()-1;
     }
     stale();
    }
    check(!state.active&&profile.bank===start+q.pay*(hot&&!late?1.5:1),'payout '+name);
    Patrol.clear();
   }
  });
  console.log('Three Keys jobs, pickup routes, cars, pursuit, expiry and repeat input passed');
  await run(()=>{x=34;z=279;use();});
  await click('Black Tide');await click('Start run');
  await run(()=>{
   if(CoralKeys.wet(60,305)||!CoralKeys.wet(...County.goal()))throw Error('Berth boundary');
   for(let i=0;i<120&&z<297;i++)driveStep(.04,1,0);
   for(let i=0;i<55;i++)driveStep(.04,0,0);
   if(!County.air.hold)throw Error('Transfer did not begin '+[x,z]);
  });
  await snap('pelican');
  await run(()=>{
   const start=profile.bank;
   for(let i=0;i<90;i++)driveStep(.04,0,0);
   if(!County.air.seen)throw Error('Missing cargo');
   for(let i=0;i<500;i++){
    const [a,b]=County.goal(),dx=a-x,dz=b-z,d=Math.hypot(dx,dz);
    const ang=Math.atan2(dx,-dz)-yaw;
    if(d<7&&driveSpeed<4)break;
    driveStep(.04,d<11||Math.cos(ang)<.9?0:1,clamp(4*Math.atan2(Math.sin(ang),Math.cos(ang)),-1,1));
   }
   driveToggle();
   if(driving||profile.bank!==start+1250)throw Error('Return trip '+[x,z,driveSpeed,County.air?.elapsed]);
   use();
  });
  await click('Sea routes');await click('Beacon Key');
  await run(()=>{
   const start=profile.bank;
   for(let i=0;i<200&&z<185;i++)driveStep(.04,1,0);
   for(let i=0;i<55;i++)driveStep(.04,0,0);
   driveToggle();
   if(driving||z!==192||profile.bank!==start)throw Error('Free trip');
  });
  console.log('Pelican approach, loading, timed return and guided marina trip passed');
  await run(()=>{
   x=-87;z=124;yaw=-.35;pitch=0;
  });
  await snap('lime');
  await run(()=>{x=-115;z=110;yaw=-.9;});
  await snap('beach');
  await run(()=>{
   x=-114.5;z=124;yaw=0;driving=true;driveSpeed=0;vehicleState().active='sedan';
   for(let i=0;i<250&&driving;i++)driveStep(.04,1,0);
   if(driving||Crashes.damage()!==100||!playerClear(x,z)||CoralKeys.depth(x,z))throw Error('wreck '+[driving,x,z,Crashes.damage()]);
   driveToggle();if(driving)throw Error('Flooded car restarted');
  });
  await click('Recover and repair');await click('Yes, buy');
  await run(()=>{
   if(Crashes.damage()||mode!=='play')throw Error('repair');
   x=2.9;z=21;yaw=Math.PI;pitch=0;scoped=true;
   if(!selected())throw Error('Gun missing');
   for(let i=0;i<15;i++){t+=.04;StreetJobs.tick(.04);}
   if(!StreetJobs.frightened('mart'))throw Error('No threat '+JSON.stringify([selected(),nearMart(),gameShotRay(base()[2],8).kind,height]));
   yaw=0;for(let i=0;i<8;i++){t+=.04;StreetJobs.tick(.04);}
   if(StreetJobs.frightened('mart')||biz().getaway)throw Error('Did not cancel');
   yaw=Math.PI;for(let i=0;i<65;i++){t+=.04;StreetJobs.tick(.04);}
   if(biz().getaway?.id!=='mart'||mode!=='play')throw Error('No getaway');
  });
  console.log('Flood recovery, repair and live cashier hold-up passed');
  assert.deepEqual(errors,[]);console.log('Island paths, speedboat, offshore drops, flight and landing passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
