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
  await p.evaluate(()=>{t+=12;x=18;z=-81;yaw=pitch=0;doorOpen=true;officeBuild();});
  for(const [width,height] of [[844,390],[390,844],[320,640],[568,320],[667,375]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(120);
   const report=await p.evaluate(()=>{
    const checks=[];
    function draw(i){
     selectSlot(i);frame(performance.now());TouchPad.update();TouchPad.hints();
     const visible=[...document.querySelectorAll('#touchPad button,#touchPad [data-code=stick],#hotbar span')].filter(el=>el.offsetWidth);
     const boxes=visible.map(el=>el.getBoundingClientRect());
     for(const [j,b] of boxes.entries()){
      const name=visible[j].dataset.code||'slot';
      if(b.x<0||b.y<0||b.right>innerWidth+1||b.bottom>innerHeight+1||b.width<40||b.height<40)checks.push(name+' bounds '+[b.x,b.y,b.width,b.height]);
      for(let k=0;k<j;k++){
       const q=boxes[k];
       if(Math.min(b.right,q.right)-Math.max(b.left,q.left)>1&&Math.min(b.bottom,q.bottom)-Math.max(b.top,q.top)>1)checks.push(name+' overlaps '+visible[k].dataset.code);
      }
     }
     return boxes[visible.findIndex(el=>el.dataset.code==='KeyF')].x;
    }
    const a=draw(0),b=draw(1);
    if(a!==b)checks.push('primary moved');
    for(const code of ['KeyR','KeyH','aim','KeyG'])if(document.querySelector('[data-code='+code+']').offsetWidth)checks.push('extra '+code);
    return checks;
   });
   console.log(width,report);
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/thumb'+width+'.jpg'});
   assert.deepEqual(report,[]);
  }
  await p.evaluate(()=>{selectSlot(0);mag.usp=3;stock.usp=15;TouchPad.update();});
  assert.ok(await p.locator('[data-code=KeyR]').isVisible());
  await p.locator('[data-code=KeyR]').tap();
  assert.ok(await p.evaluate(()=>reload>t));
  await p.evaluate(()=>{main();Blackout.help();});
  assert.ok(!(await p.locator('#text').innerText()).includes('WASD'));
  await p.locator('#text summary').tap();
  assert.match(await p.locator('#text').innerText(),/950 points/);
  await p.getByText('Start survival',{exact:true}).tap();
  await p.evaluate(()=>{frame(performance.now());TouchPad.update();});
  await p.locator('[data-code=pause]').tap();
  assert.match(await p.locator('#text').innerText(),/map icon/);
  await p.getByText('Resume',{exact:true}).tap();
  assert.ok(await p.evaluate(()=>mode==='play'&&survival.city));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
