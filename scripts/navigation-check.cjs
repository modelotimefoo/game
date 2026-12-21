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
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();x=0;z=12;yaw=Math.PI/2;
   vehicleState().active='sedan';driving=true;
   const before=yaw;driveStep(.05,0,1);if(yaw!==before)throw Error('Turning at rest');
   districtDirectory();
  });
  const sites=await p.locator('[data-site]').evaluateAll(nodes=>nodes.map(n=>n.dataset.site));
  assert.equal(sites.length,29);assert.ok(sites.includes('skypark'));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/dir.jpg'});
  await p.locator('[data-site="gallery"]').click();
  assert.equal(await p.evaluate(()=>districtPin),'gallery');
  await p.evaluate(()=>{driveSpeed=6;frame(performance.now());});
  assert.equal(await p.locator('#stance b').innerText(),String(await p.evaluate(()=>Math.round(Math.abs(driveSpeed)*3.6))));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/dash.jpg'});
  await p.keyboard.down('b');
  assert.ok(await p.evaluate(()=>vehicleView().f[0]<0&&$('cross').hidden));
  await p.keyboard.up('b');
  assert.ok(await p.evaluate(()=>vehicleView().f[0]>0));
  await p.keyboard.press('m');
  assert.match(await p.locator('[data-pin="gallery"]').textContent(),/Recent/);
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>mode),'play');
  const routes=await p.evaluate(ids=>{
   let count=0;
   for(const id of ids){
    districtPin=id;
    for(const [a,b] of [[-52,-40],[52,40],[0,13.85]]){
     x=a;z=b;driving=true;
     const d=destination(),path=districtTrail(d);
     if(!path.length)throw Error('Missing route '+id);
     for(const [u,v] of path){
      if(!vehicleClear(u,v,Math.PI/2,vehicles.icecream)||!vehicleClear(u,v,0,vehicles.icecream))throw Error('Blocked '+[id,u,v]);
     }
     [x,z]=path.at(-1);
     if(!directionLabel().includes('Park'))throw Error('No parking cue '+id);
     driving=false;
     const walk=districtTrail(d);
     if(!walk.length||Math.hypot(walk.at(-1)[0]-d.x,walk.at(-1)[1]-d.z)>1.4)throw Error('Final walk '+id);
     count++;
    }
   }
   businessMissionState().active={route:true,id:'cafe',i:0,name:'Delivery'};
   districtDirectory();
   if(document.querySelector('[data-site],[data-pin]'))throw Error('Overriding active job');
   return count;
  },sites);
  assert.deepEqual(errors,[]);
  console.log(routes,'drive and walk connections passed, plus map selection, recent stops, job lock and dashboard');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
