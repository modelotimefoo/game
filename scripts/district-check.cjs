const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  page.setDefaultTimeout(40000);
  const errors=[];
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  await page.goto(process.env.GAME_URL||'http://localhost:8000/');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const press=k=>page.keyboard.press(k);
  const start=()=>page.evaluate(()=>{pointerFallback=true;enterOffice();doorOpen=true;officeBuild();x=1;z=6.5;});
  await start();
  await page.evaluate(()=>{if(!cityBuyLot(cityLots.find(l=>l.id==='print')))throw Error('Purchase failed');});
  // Use the actual collision boxes and validate each quarter-meter step.
  const follow=async()=>page.evaluate(()=>{
   const d=destination(),path=districtTrail(d);
   if(!path.length)throw Error('No path to '+d.name);
   for(const [a,b] of path){
    if(blocked(a,b)||!walkLine(x,z,a,b))throw Error('Blocked at '+[a,b]);
    x=a;z=b;
   }
   yaw=districtStop(d.id)?Math.PI:0;pitch=-.25;
   return aim()?.building||aim()?.lot;
  });
  await press('m');
  await click('Businesses');
  await click('Briar Jewelers');
  assert.equal(await follow(),'print');
  await press('e');
  await click('Mission board');
  await click('Start job');
  assert.equal(await follow(),'gallery');
  await press('e');
  await press('e');
  await click('Job · Display Case Job');
  await click('Take follow-up · +$105');
  assert.equal(await page.evaluate(()=>profile.bank),150);
  await page.reload();
  await start();
  assert.equal(await follow(),'books');
  await press('e');
  await press('e');
  await click('Job · Display Case Job');
  await click('Collect $365');
  await click('Leave store');
  assert.deepEqual(await page.evaluate(()=>[profile.bank,businessMissionState().done.print,businessMissionState().active]),[515,1,null]);
  // Exercise every lead and both payout branches using isolated stage fixtures.
  const count=await page.evaluate(()=>{
   let n=0;
   Object.assign(cityState().lots,{studio:1,tower:1,laundry:1,cafe:1});
   const state=businessMissionState();
   for(const id of Object.keys(districtLeads)){
    for(const [i,lead] of districtLeads[id].entries()){
     if(!districtStop(lead[0])||!districtStop(lead[3])||lead[0]===lead[3])throw Error('Invalid stops');
     for(const extra of [false,true]){
      state.done[id]=i;
      const bank=profile.bank;
      startBusinessMission(id,i);
      const j=state.active;
      completeBusinessMission(id);
      if(j!==state.active)throw Error('Route paid at mission board');
      districtInterior=lead[0];
      routeCounter(districtStop(lead[0]))();
      if(extra){
       $('buttons').children[1].click();
       districtInterior=lead[3];
       routeCounter(districtStop(lead[3]))();
      }
      const button=$('buttons').firstElementChild;
      button.click();button.click();
      if(state.active||state.done[id]!==i+1||profile.bank!==bank+j.pay+(extra?routeBonus(j):0))throw Error('Settlement error: '+j.name);
      districtInterior=null;
      n++;
     }
    }
   }
   return n;
  });
  assert.equal(count,60);
  assert.deepEqual(await page.evaluate(()=>{
   const lot=cityLots.find(q=>q.id==='print'),r=economyRec('print');
   const improved=businessEconomyMetrics(lot,r);
   const state=businessMissionState();
   state.done.print=0;
   const base=businessEconomyMetrics(lot,r);
   return [improved.jobBonus,Math.round(improved.sales/base.sales*100),base.jobBonus];
  }),[15,115,0]);
  await page.evaluate(()=>startBusinessMission('print',0));
  await press('m');
  await click('Cancel district job');
  await click('Cancel job');
  assert.equal(await page.evaluate(()=>businessMissionState().active),null);
  // Existing saves may contain an unfinished timed job from an earlier build.
  await page.evaluate(()=>{
   const state=businessMissionState();
   state.done.laundry=0;
   state.active={id:'laundry',name:'Hotel Linens',i:0,pay:150,ready:now()-1};
   frontPanel('laundry');
  });
  const previous=await page.evaluate(()=>profile.bank);
  await click('Mission board');
  await click('Collect job payout');
  assert.deepEqual(await page.evaluate(()=>[profile.bank,businessMissionState().done.laundry]),[previous+150,1]);
  await page.evaluate(()=>frontPanel('cafe'));
  await click('Mission board');
  assert.match(await page.locator('#text').innerText(),/6\/6 complete/);
  assert.deepEqual(errors,[]);
  console.log('District route, reload, collision and 60 payout checks passed.');
 }finally{await browser.close();}
})();
