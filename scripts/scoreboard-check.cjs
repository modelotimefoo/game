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
  await p.evaluate(()=>{pointerFallback=true;main();Blackout.start();survival.next=t+45;});
  for(const [width,height] of [[844,390],[320,640],[568,320],[390,844]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(120);
   const issues=await p.evaluate(()=>{
    const s=survival;s.points=12345;s.wave=12;hp=27;armor=65;
    frame(performance.now());TouchPad.update();
    const board=$('nightScore'),r=board.getBoundingClientRect(),issues=[];
    if(!board.classList.contains('critical')||$('nightRound').textContent!=='12'||$('nightHP').textContent!=='27'||$('nightPoints').textContent!=='12,345')issues.push('values');
    for(const el of document.querySelectorAll('#nightScore,#districtMapHud,#touchPad button,#vitals,#roundCue')){
     const b=el.getBoundingClientRect();
     if(!b.width||!b.height)continue;
     if(el!==board&&Math.min(b.right,r.right)>Math.max(b.left,r.left)&&Math.min(b.bottom,r.bottom)>Math.max(b.top,r.top))issues.push(el.dataset.code||el.id);
     if(el.dataset.code==='KeyN'&&b.right>$('vitals').getBoundingClientRect().left)issues.push('Ready overlaps ammo');
    }
    return issues;
   });
   console.log(width,issues);
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/score'+width+'.jpg'});
   assert.deepEqual(issues,[]);
  }
  await p.evaluate(()=>{Blackout.end(false);if(!$('nightScore').hidden)throw Error('stale board');});
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
