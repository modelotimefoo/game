const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.locator('[data-career]').waitFor();
  await p.getByText('Open office',{exact:true}).tap();
  const snap=async name=>{if(process.env.CAPTURE)await p.screenshot({path:'/tmp/place-'+name+'.jpg'});};
  const tap=selector=>p.locator(selector).tap();
  const refresh=()=>p.evaluate(()=>{frame(performance.now());TouchPad.update();});
  const find=p.getByRole('searchbox');
  await p.evaluate(()=>{doorOpen=true;officeBuild();x=18;z=12;t+=10;});
  await refresh();await tap('#districtMini');
  await snap('wide');
  await find.fill('airport');
  await tap('.search-pins [data-pin=field]');
  assert.equal(await p.evaluate(()=>districtPin),'field');
  await refresh();await tap('[data-code=KeyM]');
  await find.fill('zzzzz');assert.match(await p.locator('.place-picker p').innerText(),/No matches/);
  await find.fill('parkour');await find.press('Enter');
  assert.equal(await p.evaluate(()=>districtPin),'skypark');
  for(const [width,height] of [[390,844],[320,640],[568,320]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(120);await refresh();
   await tap('#districtMini');
   await snap(width);
   assert.ok(await p.evaluate(()=>{
    const r=$('buttons').getBoundingClientRect(),v=$('text').getBoundingClientRect();
    return r.bottom<=innerHeight&&r.top>=v.bottom-1&&r.right<=innerWidth&&v.height>100;
   }),'footer '+width);
   if(width<height){
    await tap('.map-toggle');assert.ok(await p.locator('.city-map').isVisible());
    await tap('.map-toggle');
   }
   await tap('[data-group="Walk-in buildings"]');
   await tap('[data-pin=terminal]');
   assert.equal(await p.evaluate(()=>districtPin),'terminal');
  }
  await refresh();await tap('#districtMini');
  await find.fill('mercer');await snap('result');
  await tap('.search-pins [data-pin=hotel]');
  await p.evaluate(()=>{businessMissionState().active={route:true,id:'cafe',i:0,name:'Delivery'};districtDirectory();});
  await snap('job');
  assert.equal(await p.locator('[data-pin],.place-picker,[data-site]').count(),0);
  await tap('#buttons button:first-child');
  assert.equal(await p.evaluate(()=>mode==='play'&&!!businessMissionState().active),true);
  assert.deepEqual(errors,[]);
  console.log('Touch map, search, portrait switch, route pinning, mission lock and return passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
