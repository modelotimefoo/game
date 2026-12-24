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
  await p.evaluate(()=>{
   x=18;z=-70;yaw=0;pitch=-.26;t+=10;selectSlot(1);TouchPad.update();frame(performance.now());
   const g=gadgetFlight(held());
   if(!g||g.tx!==x||g.tz>=z-3)throw Error('open trajectory');
   const obstacle={l:x-1,r:x+1,f:z-2,k:z-1.8,v:1.58,t:3};
   sol.push(obstacle);
   const shorter=gadgetFlight(held());
   if(!shorter||shorter.tz<=g.tz)throw Error('overhead clearance');
   Object.assign(obstacle,{v:0,k:z-.3});
   activateHeld();sol.pop();
   if(held()!=='smoke'||tossed.length)throw Error('blocked throw spent item');
  });
  const button=p.locator('[data-code=KeyF]');
  assert.equal(await button.textContent(),'Throw');
  const rect=await button.boundingBox();
  const start={id:7,x:rect.x+rect.width/2,y:rect.y+rect.height/2};
  const session=await p.context().newCDPSession(p);
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
  await touch('Start',start);await touch('Cancel');
  assert.equal(await p.evaluate(()=>held()),'smoke');
  await touch('Start',start);await touch('Move',{...start,x:start.x-55,y:start.y+19});
  const landing=await p.evaluate(()=>{
   if(held()!=='smoke'||tossed.length||yaw>=0)throw Error('drag aim');
   frame(performance.now());
   const g=gadgetFlight(held());
   return [g.tx,g.tz];
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/throw.jpg'});
  await touch('End');
  const result=await p.evaluate(()=>{
   const g=tossed[0];
   if(!g||held()||keys.has('KeyF'))throw Error('release');
   t=g.due;tickGadgets();drawBar();
   const label=i=>$('hotbar').children[i].querySelector('b').textContent;
   if(label(1)!=='Smoke 7s')throw Error(label(1));
   const end=[smoke.x,smoke.z];
   selectSlot(2);activateHeld();t=tossed[0].due;tickGadgets();drawBar();districtMiniMap();
   if(label(2)!=='Decoy 5s'||!label(1).includes('Smoke'))throw Error('concurrent');
   t+=8;step(.04);drawBar();
   if(label(1)!=='Empty'||label(2)!=='Empty'||gl.getError())throw Error('expired');
   return end;
  });
  assert.deepEqual(result,landing);assert.deepEqual(errors,[]);
  console.log('Clearance, blocked retention, touch cancel, drag, release, preview position and timers passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
