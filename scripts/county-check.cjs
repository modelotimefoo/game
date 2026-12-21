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
  const snap=async name=>{
   await p.evaluate(()=>{frame(performance.now());if(gl.getError())throw Error('Render failure');});
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/'+name+'.jpg'});
  };
  const click=async name=>p.evaluate(name=>{
   const b=[...$('buttons').children].find(b=>b.textContent.startsWith(name));
   if(!b)throw Error('Missing '+name+' in '+$('buttons').innerText);
   b.click();
  },name);
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();profile.bank=12000;vehicleState().active='sedan';
   for(const id of ['farm','field','home']){
    districtPin=id;driving=true;
    for(const [a,b] of [[-52,40],[52,40],[18,-100],[-18,-170]]){
     x=a;z=b;
     const d=destination(),path=districtTrail(d);
     if(!path.length)throw Error('No route '+[id,x,z]);
     for(const [u,v] of path)if(!vehicleClear(u,v,0,vehicles.sedan)||!vehicleClear(u,v,Math.PI/2,vehicles.sedan))throw Error('Vehicle blocked '+[u,v]);
     [x,z]=path.at(-1);
     if(Math.hypot(x-d.x,z-(d.road||12))>1.5)throw Error('Missed parking '+[id,x,z]);
    }
    driving=false;
    if(id==='home')continue;
    for(const [u,v] of districtTrail(destination())){
     if(blocked(u,v,.3))throw Error('Walk blocked '+[u,v]);
     x=u;z=v;
    }
    if(aim()?.id!==id)throw Error('No counter '+[id,x,z]);
   }
   districtPin=null;x=0;z=12;districtDirectory();
  });
  await p.locator('[data-group="North County"]').click();
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/cmap.jpg'});
  await p.locator('[data-site="farm"]').click();
  await p.evaluate(()=>{if(districtPin!=='farm')throw Error('Map selection');x=-35;z=-99;yaw=0;pitch=0;});
  await snap('barn');
  await p.evaluate(()=>{z=-107;use();});
  await click('Buy farm');await click('Confirm');await click('Plant a bed');await click('Emberbells');await click('Yes, buy');
  await p.evaluate(()=>use());await click('Water crops');
  assert.ok(await p.evaluate(()=>profile.county.plants[0].watered&&profile.county.plants[0].until-now()<=45000));
  assert.equal(await p.evaluate(()=>profile.bank),11520);
  await p.reload();
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();x=-35;z=-107;
   if(profile.county.plants.length!==1)throw Error('Missing crop');
   profile.county.plants[0].until=now()-1;use();
  });
  await click('Harvest');await p.evaluate(()=>{if(profile.county.produce!==95)throw Error('No harvest');use();});
  await click('Route to Milepost');
  await p.evaluate(()=>{
   const path=districtTrail(destination());if(!path.length)throw Error('Market path');
   [x,z]=path.at(-1);yaw=Math.PI;pitch=-.22;use();
  });
  await click('Sell contraband');
  assert.equal(await p.evaluate(()=>profile.bank),11653);
  await p.evaluate(()=>{x=32;z=-166;yaw=0;pitch=0;vehicleState().active=null;});
  await snap('hangar');
  for(const id of ['Kestrel','Skylark']){
   await p.evaluate(()=>{x=32;z=-177;use();});
   await click(id);await click('Buy aircraft');await click('Fly '+id);
   await p.evaluate(()=>{
    for(let i=0;i<100;i++)driveStep(.04,0,0);
    if(!County.air?.h)throw Error('No takeoff');
    yaw=Math.atan2(-35-x,z+107);
   });
   await snap(id);
   await p.evaluate(()=>{
    County.drop();
    if(County.air.seen)throw Error('Dropped too early');
    for(let i=0;i<400&&Math.hypot(x+35,z+107)>=14;i++)driveStep(.04,1,0);
    if(County.air.seen)throw Error('Automatic payout');
   });
   await p.keyboard.press('e');
   assert.ok(await p.evaluate(()=>County.air.seen&&!!County.air.parcel));
   await p.keyboard.press('g');
   await p.evaluate(()=>{
    for(let i=0;i<500&&driving;i++)driveStep(.04,0,0);
    if(County.air||driving||aim()?.id!=='field'||blocked(x,z))throw Error('Landing');
   });
  }
  assert.equal(await p.evaluate(()=>profile.bank),3233);
  await p.reload();
  assert.equal(await p.evaluate(()=>Object.keys(profile.county.owned).length),2);
  await p.evaluate(()=>{pointerFallback=true;enterOffice();x=-35;z=-107;use();});
  for(let i=0;i<3;i++){await click('Add bed');await click('Confirm');}
  assert.equal(await p.evaluate(()=>profile.county.beds),4);
  for(const crop of ['Emberbells','Goldwhisper','Void orchids','Goldwhisper']){
   await click('Plant a bed');await click(crop);await click('Yes, buy');await p.evaluate(()=>use());
  }
  await p.evaluate(()=>{
   if(new Set(profile.county.plants.map(c=>c.bed)).size!==4)throw Error('Duplicated bed');
   for(const c of profile.county.plants)c.until=now()+100;
  });
  await p.waitForFunction(()=>$('buttons').innerText.includes('Harvest ready'),null,{polling:100,timeout:3000});
  await click('Harvest ready');await p.evaluate(()=>use());
  await click('Sell to broker');
  assert.deepEqual(await p.evaluate(()=>[profile.bank,profile.county.plants.length,profile.county.produce]),[3233-1500-270+900,0,0]);
  assert.deepEqual(errors,[]);
  console.log('County routes, planting, offline crop, delivery, two aircraft purchases, smuggling, landings and persistence passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
