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
   const gate=survival.gates[2];
   Blackout.padRoute(10,true);Blackout.map();
   if(!(gate.route.end>=0)||!$('routeCue').textContent.includes('Mangrove'))throw Error('Route skipped a locked gate');
   // Subsequent tests teleport to both ends of the map.
   for(const g of survival.gates)Blackout.openGate(g,1);
   survival.pin=null;

  });
  for(const width of [860,390]){
   await p.evaluate(()=>{window.resized=new Promise(resolve=>addEventListener("resize",()=>resolve(true),{once:true}));});
   await p.setViewportSize({width,height:width===390?844:400});
   await p.evaluate(()=>window.resized);
   await p.evaluate(()=>{x=0;z=innerWidth===390?-245:12;TouchPad.update();});
   if(width===390)await p.locator('#districtMini').tap();
   else await p.locator('[data-code="KeyM"]').tap();
   await p.evaluate(()=>Blackout.map());
   const r=await p.locator('#districtMini').boundingBox();
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/routes'+width+'.jpg'});
   await p.touchscreen.tap(r.x+r.width*.72,r.y+r.height*232/496);
   assert.deepEqual(await p.evaluate(()=>{
    Blackout.map();
    return [survival.pin?.name,survival.pin?.q.z< -100,survival.pin?.end>=0,$('districtMapHud').classList.contains('expanded')];
   }),['Pulse Pop',width===390,true,false]);
  }
  for(const key of ['2','3','4','5','6','1']){
   await p.keyboard.press('m');await p.keyboard.press(key);
   const result=await p.evaluate(()=>{
    Blackout.map();
    return [slot,survival.pin?.q.kind,survival.pin?survival.pin.end>=0:true,survival.points];
   });
   assert.deepEqual(result,[0,key==='1'?'crate':key==='6'?'forge':'perk',true,6000]);
  }
  await p.keyboard.press('m');await p.keyboard.press('2');
  assert.equal(await p.evaluate(()=>{
   survival.perks.flash=true;Blackout.map();return $('routeCue').textContent.includes('Box');
  }),true);
  // Inspect the drawn path with a stationary teammate at the center of a fire.
  await p.evaluate(()=>{
   x=0;z=12;
   const c=$('districtMini'),g=c.getContext('2d'),stroke=g.stroke,lineTo=g.lineTo,begin=g.beginPath;
   const fallen=Crew.fallen;
   let points=[],route=[];
   g.beginPath=function(){points=[];return begin.call(this);};
   g.lineTo=function(u,v){points.push([(u-248)/4,(v-248)/4+z]);return lineTo.call(this,u,v);};
   g.stroke=function(){if(this.strokeStyle==='#ff756c'&&this.lineWidth===6)route=points;return stroke.call(this);};
   try{
    Crew.fallen=()=>({id:2,a:7,b:15.96});
    Blackout.map();
    if(!route.length||Math.hypot(route.at(-1)[0]-7,route.at(-1)[1]-15.96)>2.2)throw Error('missing rescue path');
    for(const [u,v] of route)for(const [a,b,h] of Blackout.fires){
     if(Math.hypot(u-a,v-b)<.52*h+.4)throw Error('fire on route');
    }
   }finally{Crew.fallen=fallen;g.stroke=stroke;g.lineTo=lineTo;g.beginPath=begin;}
   Blackout.map();
   if(!$('routeCue').textContent.includes('Box'))throw Error('box route recovery');
  });
  assert.deepEqual(errors,[]);
  console.log('Touch map, north and city locations, six shortcuts, slot preservation and perk completion passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
