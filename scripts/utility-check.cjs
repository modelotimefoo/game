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
  const update=()=>p.evaluate(()=>{hud();drawBar();TouchPad.update();TouchPad.hints();});
  await update();
  assert.ok(await p.evaluate(()=>TouchPad.enabled&&drag&&!document.pointerLockElement));
  await p.evaluate(()=>{
   x=18;z=-70;yaw=0;pitch=0;selectSlot(1);TouchPad.update();
  });
  await p.locator('[data-code=KeyF]').tap();
  await p.evaluate(()=>{
   const check=(v,k)=>{if(!v)throw Error(k);};
   check(!held()&&tossed[0]?.k==='smoke','touch smoke');
   for(let i=0;i<32;i++)step(.04);
   check(smoke&&inSmoke(x,z,x,z-7),'smoke sight');
   mesh();check(!gl.getError(),'smoke render');
   selectSlot(2);
  });
  await p.keyboard.press('f');
  console.log(await p.evaluate(()=>{
   const check=(v,k)=>{if(!v)throw Error(k);};
   check(!held()&&tossed[0]?.k==='decoy','F decoy');
   for(let i=0;i<32;i++)step(.04);
   check(decoy&&decoy.next>t,'decoy beep');
   t+=8;step(.03);check(!smoke&&!decoy,'expiration');
   profile.bar[1]='med';selectSlot(1);hp=100;activateHeld();check(held()==='med','full HP');
   hp=42;activateHeld();check(hp===77&&!held(),'med');
   profile.bar[2]='vest';selectSlot(2);armor=0;activateHeld();check(armor===70&&!held(),'armor');
   profile.bar[2]='smoke';driving=true;activateHeld();check(held()==='smoke','retained when driving');driving=false;
   check(!document.getElementById('roomBadge').getBoundingClientRect().height,'stray badge');
   return 'Free roam smoke, decoy, med, armor and solo HUD passed';
  }));
  await p.evaluate(()=>{x=0;z=33;use();});
  await p.getByText('Start course',{exact:true}).tap();
  await p.evaluate(()=>frame(performance.now()));
  const centre=async(code,id)=>{
   const {x,y,width,height}=await p.locator('[data-code="'+code+'"]').boundingBox();
   return {x:x+width/2,y:y+height/2,id};
  };
  const jump=await centre('Space',2),stick=await centre('stick',1);
  assert.ok(jump.x>422&&stick.x<422);
  const client=await p.context().newCDPSession(p);
  const touch=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
  await touch('Start',stick);
  const forward={...stick,y:stick.y-48};
  await touch('Move',forward);
  await touch('Start',forward,jump);
  assert.equal(await p.evaluate(()=>{for(let i=0;i<43;i++)step(1/60);return SkyPark.progress;}),1);
  await touch('End');
  await p.locator('[data-code="pause"]').tap();
  await p.getByText('Return to park',{exact:true}).tap();
  assert.ok(await p.evaluate(()=>!SkyPark.active&&mode==='play'));
  console.log('Touch stick, simultaneous jump, pause and return passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
