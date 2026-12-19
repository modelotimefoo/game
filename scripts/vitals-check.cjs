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
  for(const [i,width] of [860,420,360,680].entries()){
   await p.setViewportSize({width,height:540});
   console.log(await p.evaluate(i=>{
    if(!i){pointerFallback=true;enterOffice();}
    if(i===1){main();Blackout.start();survival.next=t+60;}
    if(i===3){Blackout.end(false);reset(0);play();}
    const bar=survival?survival.bar:profile.bar;
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    const panel=$('vitals');
    bar[0]='glock';bar[1]=null;selectSlot(0);hp=29;armor=60;stock.glock=24;mag.glock=3;
    frame(performance.now());
    check(!panel.hidden&&panel.classList.contains('critical')&&panel.classList.contains('low'),'health or ammo warning');
    check($('hpValue').textContent==='29'&&$('plateValue').textContent==='60','stats');
    check($('gunState').textContent.includes('Reload'),'reload prompt');
    stock.glock=mag.glock=0;combatReadout();check($('gunState').textContent==='Empty','no ammo');
    stock.glock=24;beginReload();t+=(reload-t)*.5;animateAction('pickup',.45);combatReadout();
    check(panel.classList.contains('loading')&&panel.style.getPropertyValue('--loaded')==='50%','reload timer');
    selectSlot(1);combatReadout();check(!reload&&$('gunReadout').hidden,'cancel');
    selectSlot(0);mag.glock=3;beginReload();t+=(reload-t)*.5;
    if(i===0||i===2){t=reload+.01;step(.01);}
    frame(performance.now());
    if(i===0||i===2)check(!reload&&mag.glock===arms.glock.mag&&$('magValue').textContent===String(mag.glock),'reload complete');
    const rect=panel.getBoundingClientRect();
    for(const name of ['districtMapHud','zone','goal','stat','radar']){
     const b=$(name).getBoundingClientRect();
     if(b.width&&b.height)check(b.right<=rect.left||b.left>=rect.right||b.bottom<=rect.top||b.top>=rect.bottom,name+' overlap');
    }
    check(!gl.getError(),'WebGL');
    return {width:innerWidth,hp,ammo:mag.glock,mode:survival?'Blackout':hub?'city':'mission'};
   },i));
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/vitals'+i+'.jpg'});
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
