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
  await p.evaluate(()=>{pointerFallback=true;enterOffice();});
  await p.keyboard.press('v');
  assert.ok(await p.evaluate(()=>!carry&&!biz().deco.length));
  await p.evaluate(()=>{profile.bar[4]='plant';});
  await p.keyboard.press('v');
  assert.ok(await p.evaluate(()=>carry==='plant'&&slot===4&&!biz().deco.length));
  await p.evaluate(()=>{x=18;z=-70;});
  await p.keyboard.press('v');
  assert.ok(await p.evaluate(()=>held()==='plant'&&!biz().deco.length));
  assert.deepEqual(errors,[]);
  console.log('Empty inventory, preview selection and placement outside office passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
