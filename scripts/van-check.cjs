const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack);});
  page.setDefaultTimeout(15000);
  await page.goto(process.env.GAME_URL||'http://localhost:8000/');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const start=()=>page.evaluate(()=>{pointerFallback=true;enterOffice();});
  await start();
  await page.evaluate(()=>{
   startBusinessMission('icecream',0);
   if(businessMissionState().active)throw Error('Started locked route');
   vehicleState().owned.icecream=true;
   biz().jobs=7;
   dealerPanel();
  });
  await click('Business missions');
  await click('Start job');
  await click('Start at depot');
  await page.keyboard.press('e');
  assert.equal(await page.evaluate(()=>mode),'play');
  // Simulate inputs over a fixed number of physics steps for deterministic braking.
  const driveToStop=()=>page.evaluate(()=>{
   const job=businessMissionState().active;
   const d=vanTarget(job);
   function straight(dest,axis,angle){
    if(Math.abs(dest-(axis==='x'?x:z))<.2)return;
    const sign=Math.sign(dest-(axis==='x'?x:z));
    if(!vehicleClear(x,z,angle,vehicles.icecream))throw Error('Cannot turn here');
    yaw=angle;
    let i=0;
    while(sign*(dest-(axis==='x'?x:z))>.9&&i++<500)driveStep(.025,1,0);
    if(i>=500)throw Error('Blocked en route at '+[x,z]);
    keys.add('Space');
    for(let j=0;j<60;j++)driveStep(.025,0,0);
    keys.delete('Space');
   }
   straight(d.z,'z',Math.PI);
   straight(d.x,'x',-Math.PI/2);
   if(Math.hypot(x-d.x,z-d.z)>2.35)throw Error('Did not reach '+d.name);
   return vanOrder(job);
  });
  const order=await driveToStop();
  await page.keyboard.press('e');
  for(const flavor of order)await click(flavor);
  assert.deepEqual(await page.evaluate(()=>[profile.bank,vehicleState().vanLevel,businessMissionState().active]),[1000,1,null]);
  await click('Van routes');
  await click('Start job');
  await click('Start at depot');
  const next=await driveToStop();
  await page.keyboard.press('e');
  await click(next[0]==='Mint'?'Vanilla':'Mint');
  for(const flavor of next)await click(flavor);
  await page.reload();await start();
  assert.deepEqual(await page.evaluate(()=>[businessMissionState().active.stop,businessMissionState().active.tips]),[1,0]);
  await page.keyboard.press('m');
  await click('Resume at van depot');
  const last=await driveToStop();
  await page.keyboard.press('e');
  for(const flavor of last)await click(flavor);
  assert.equal(await page.evaluate(()=>vehicleState().vanLevel),2);
  const result=await page.evaluate(()=>{
   const state=businessMissionState(),v=vehicleState();
   v.vanPayout=Math.floor(now()/60000)-3;
   let stops=0;
   for(let i=2;i<6;i++){
    const bank=profile.bank,banked=vanIncome();
    startBusinessMission('icecream',i);
    $('buttons').firstElementChild.click();
    const job=state.active;
    while(state.active){
     const target=vanTarget(job),path=districtTrail(target);
     if(!path.length)throw Error('Missing route to '+target.name);
     for(const [a,b] of path){
      if(blocked(a,b,1.59))throw Error('Insufficient van clearance at '+[a,b]);
      x=a;z=b;
     }
     job.travel=3;driveSpeed=0;
     serveVan();
     for(const flavor of vanOrder(job)){
      const choice=[...$('buttons').children].find(b=>b.textContent===flavor);
      choice.click();
     }
     stops++;
     if(stops>20)throw Error('Route failed to advance');
    }
    if(profile.bank!==bank+banked+job.pay+25*vanRoutes[i].length)throw Error('Incorrect route payout');
   }
   v.vanPayout=Math.floor(now()/60000)-15;
   return [v.vanLevel,stops,vanIncome(),collectVanIncome(),collectVanIncome()];
  });
  assert.deepEqual(result,[6,13,6480,true,false]);
  await page.evaluate(()=>cityFinancePanel());
  await click('Manage routes');
  assert.match(await page.locator('#text').innerText(),/6\/6/);
  assert.deepEqual(errors,[]);
  console.log('All six van routes, order retries, reload, payouts and vending cap passed.');
 }finally{await browser.close();}
})();
