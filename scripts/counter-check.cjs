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
  const interact=()=>p.keyboard.press('e');
  const click=async name=>p.evaluate(name=>{
   const b=[...$('buttons').children].find(el=>(el.getAttribute("aria-label")||el.textContent.trim())===name);
   if(!b)throw Error(name+' missing from '+$('buttons').innerText);
   b.click();
  },name);
  const open=async id=>{
   await p.evaluate(id=>{
    if(districtInterior)leaveDistrictInterior();
    const site=Briar.byId[id];
    if(site.kind==='visit')visitBuilding(id);
    else{
     x=id==='mart'?2.9:site.x;z=id==='mart'?21.5:site.z-site.d/2+2.45;
     yaw=Math.PI;pitch=-.18;play();
    }
    if(blocked(x,z)||!aim())throw Error(id+' has no accessible counter');
   },id);
   await interact();
   const menu=await p.evaluate(()=>[$('title').textContent,[...$('buttons').children].map(b=>b.getAttribute("aria-label")||b.textContent.trim()),$('modal').dataset.screen]);
   assert.equal(menu[2],'local');assert.ok(menu[1].length<=4);return menu[1];
  };
  await p.evaluate(()=>{doorOpen=true;officeBuild();hp=75;living().heat=5;});
  let count=0;
  for(const id of ['pharmacy','books','barber','gallery','mart','nightowl','clothes','hardware']){
   const actions=await open(id),rob=actions.find(a=>a.startsWith('Rob store'));
   assert.ok(rob,id+' robbery missing');
   if(process.env.CAPTURE&&id==='pharmacy')await p.screenshot({path:'/tmp/counter.jpg'});
   const bank=await p.evaluate(()=>profile.bank);
   await click(rob);await click('Back');
   assert.equal(await p.evaluate(()=>biz().getaway??null),null);
   await click(rob);await click('Rob store');
   const [amount,chain]=await p.evaluate(()=>{
    const q=biz().getaway;
    if(!q||mode!=='play')throw Error('Missing getaway');
    StreetJobs.tick();StreetLife.status();
    if($('streetStatus').hidden)throw Error('No countdown');
    return [q.amount,q.chain];
   });
   assert.equal(chain,Math.min(5,count+1));
   assert.equal(await p.evaluate(()=>profile.bank),bank);
   if(id==='pharmacy'){
    await p.reload();await p.waitForFunction(()=>Residents.state.ready,null,{polling:100});
    await p.evaluate(()=>{pointerFallback=true;enterOffice();doorOpen=true;officeBuild();});
    assert.equal(await p.evaluate(()=>biz().getaway.id),id);
   }
   await p.evaluate(()=>{
    if(districtInterior)leaveDistrictInterior();
    x=0;z=0;StreetJobs.tick();
    if(!biz().getaway)throw Error('Office awarded payout');
    x=0;z=-12;
    if(Math.hypot(x-Briar.byId[biz().getaway.id].x,z-Briar.byId[biz().getaway.id].z)<22)z=12;
    StreetJobs.tick();StreetJobs.tick();
   });
   assert.equal(await p.evaluate(()=>profile.bank),bank+amount);
   assert.ok(!(await open(id)).some(a=>a.startsWith('Rob store')));
   count++;
  }
  await p.evaluate(()=>{biz().drawers.books=0;});
  const retry=await open('books');
  await click(retry.find(a=>a.startsWith('Rob store')));await click('Rob store');
  assert.ok(await p.evaluate(()=>{
   const bank=profile.bank;biz().getaway.expires=now()-1;StreetJobs.tick();
   return profile.bank===bank&&!biz().getaway&&!biz().escapeChain;
  }));
  const results=await p.evaluate(()=>{
   leaveDistrictInterior();const reports=[];
   for(const lot of cityLots){
    cityState().lots[lot.id]=1;
    propertyCounter(lot.id);
    if($('title').textContent!==lot.name||$('buttons').childElementCount>5)throw Error('Wrong property menu');
    businessMissionPanel(lot.id);
    if($('buttons').textContent.includes('Locked'))throw Error('Locked jobs displayed');
    businessSafePanel(lot.id);
    if($('title').textContent!==lot.name)throw Error('Wrong safe');
    reports.push(lot.id);
   }
   dealerPanel();
   if($('buttons').textContent.includes('City properties'))throw Error('Wrong showroom');
   return reports;
  });
  console.log('Store flows',count,'Properties',results,'Cooldown, reload, failure and payouts passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
