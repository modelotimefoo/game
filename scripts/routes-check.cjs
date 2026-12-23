const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;main();Blackout.start();survival.next=t+300;
   x=survival.box.x;z=survival.box.z+1.8;yaw=0;pitch=-.18;
   survival.points=6000;
   frame(performance.now());
  });
  for(const width of [860,390]){
   await p.evaluate(()=>{window.resized=new Promise(resolve=>addEventListener("resize",()=>resolve(true),{once:true}));});
   await p.setViewportSize({width,height:width===390?844:400});
   await p.evaluate(()=>window.resized);
   await p.evaluate(()=>{x=0;z=innerWidth===390?-245:12;TouchPad.update();});
   await p.locator('[data-code="KeyM"]').tap();
   await p.evaluate(()=>Blackout.map());
   const r=await p.locator('#districtMini').boundingBox();
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/routes'+width+'.jpg'});
   await p.touchscreen.tap(r.x+r.width*.72,r.y+r.height*187/496);
   assert.deepEqual(await p.evaluate(()=>{
    Blackout.map();
    return [survival.pin?.name,survival.pin?.q.z< -100,survival.pin?.end>=0,$('districtMapHud').classList.contains('expanded')];
   }),['Pulse Pop',width===390,true,false]);
  }
  for(const key of ['2','3','4','5','6','7','1']){
   await p.keyboard.press('m');await p.keyboard.press(key);
   const result=await p.evaluate(()=>{
    Blackout.map();
    return [slot,survival.pin?.q.kind||'crate',survival.pin?survival.pin.end>=0:true,survival.points];
   });
   assert.deepEqual(result,[0,({1:'crate',6:'supply',7:'wall'})[key]||'perk',true,6000]);
  }
  await p.keyboard.press('m');await p.keyboard.press('2');
  assert.equal(await p.evaluate(()=>{
   survival.perks.flash=true;Blackout.map();return $('routeCue').textContent.includes('Box');
  }),true);
  assert.deepEqual(errors,[]);
  console.log('Touch map, north and city locations, seven shortcuts, slot preservation and perk completion passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
