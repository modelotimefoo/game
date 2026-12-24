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
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();x=18;z=-80;yaw=0;driving=true;driveSpeed=0;vehicleState().active='sedan';
   Handling.reset();frame(performance.now());TouchPad.update();
   if(Handling.parking())throw Error('guide while idle');
  });
  const reverse=p.locator('[data-code=KeyS]');
  const box=await reverse.boundingBox();
  const session=await p.context().newCDPSession(p);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:box.x+box.width/2,y:box.y+box.height/2}]});
  await p.evaluate(()=>{
   if(!keys.has('KeyS'))throw Error('reverse touch');
   step(.04);if(driveSpeed>=0||Handling.parking()?.edges.length!==19)throw Error('open reverse');
  });
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.keyboard.down('b');
  await p.evaluate(()=>{
   driveSpeed=0;t+=.12;driveWheel=.54;keys.add('KeyD');
   frame(performance.now());
   const path=Handling.parking();
   if(!path||Math.abs(path.edges.at(-1)[0]-x)<1||gl.getError())throw Error('rear view');
   V=[];Handling.draw();
   if(!V.length||V.some((value,i)=>i%10===4&&value<.99))throw Error('guides must face up');
   if($('feed').getBoundingClientRect().bottom>$('stance').getBoundingClientRect().top)throw Error('dashboard overlap');
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/reversing.jpg'});
  await p.evaluate(()=>{
   keys.delete('KeyD');driveWheel=0;driveSpeed=0;z=-80;x=18;yaw=0;
   Rides.parked.push({x:18,z:-74,id:'sedan',yaw:0});t+=.12;
   frame(performance.now());
   const guide=Handling.parking();
   if(Math.abs(guide.clearance-1.2)>.01||$('stance').dataset.proximity!=='near')throw Error('sedan gap '+guide.clearance);
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/clearance.jpg'});
  await p.evaluate(()=>{
   for(let i=0;i<45;i++){
    t+=.04;driveStep(.04,-1,0);
    if(!driveClear(x,z,yaw,vehicles.sedan))throw Error('overlap');
   }
   drawBar();
   if(driveSpeed!==0||$('stance').querySelector('em').textContent!=='STOP')throw Error('stop');
   for(let i=0;i<12;i++){t+=.04;driveStep(.04,1,1);}
   if(driveSpeed<=0||yaw<=0||Handling.parking())throw Error('drive out');
   main();Blackout.start();
   const car=Rides.parked.find(q=>q.id!=='bike');
   x=car.x;z=car.z+1.65;driveToggle();keys.add('KeyB');t+=.2;
   if(!driving||!Handling.parking())throw Error('survival');
   frame(performance.now());if(gl.getError())throw Error('survival render');
  });
  assert.deepEqual(errors,[]);
  console.log('Touch reverse, curved guide, measured clearance, contact, steering away and Blackout passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
