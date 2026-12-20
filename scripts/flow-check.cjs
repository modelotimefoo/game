const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  console.log(await p.evaluate(()=>{
   const check=(v,label)=>{if(!v)throw Error(label);};
   pointerFallback=false;
   cv.requestPointerLock=()=>{throw Error('Mouse capture denied');};
   enterOffice();
   check(mode==='play'&&drag&&pointerFallback,'fallback interrupted play');
   doorOpen=true;officeBuild();
   const b=biz(),bank=profile.bank;
   b.escrow={amount:170,title:'Test job'};
   vehicleState().active='sedan';driving=true;x=0;z=12;yaw=Math.PI/2;
   t+=15;officeTick();t+=15;officeTick();
   check(driving&&mode==='play'&&!raid&&b.escrow.amount===170&&profile.bank===bank,'forced raid');
   const start=t;last=performance.now();frame(last+70);
   check(Math.abs(t-start-.07)<.001,'dropped simulation time');
   check(fleetBuffers.has('sedan')&&gl.getUniform(prog,un.fleetMode)===0,'car render state');
   check(!gl.getError(),'render error');
   const buffer=fleetBuffers.get('sedan').buffer;
   keys.add('Space');frame(last+16);keys.clear();
   check(fleetBuffers.get('sedan').buffer===buffer,'vehicle reupload');
   const clip=viewBounds([0,1,0],[1,0,0],[0,1,0],[0,0,-1],1,1);
   check(clip(0,1,-4,1,1,1)&&clip(5,1,-4,1,1,1)&&!clip(0,1,8,1,1,1),'camera planes');
   const gap=cameraBoom('test',1);
   t+=.016;const ease=cameraBoom('test',7);
   check(gap===1&&ease>1&&ease<3&&cameraBoom('test',.8)===.8,'camera clipping');
   check($('stance').classList.contains('dashboard'),'dashboard');
   return {bufferCount:fleetBuffers.size,held:b.escrow.amount};
  }));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/drive-flow.jpg'});
  await p.evaluate(()=>{
   driving=false;x=0;z=-1.87;officeDesk();
   const defend=[...$('buttons').children].find(b=>b.textContent==='Defend now');
   if(!defend)throw Error('defense inaccessible');
   defend.click();
   if(!raid||mode!=='play'||biz().escrow.amount!==170)throw Error('defense start');
  });
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>mode),'menu');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
