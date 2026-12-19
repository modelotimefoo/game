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
  for(const width of [860,420]){
   await p.setViewportSize({width,height:540});
   console.log(await p.evaluate(width=>{
    pointerFallback=true;
    if(width===860)enterOffice();
    else{main();Blackout.start();survival.next=t+99;}
    const bar=survival?survival.bar:profile.bar;
    bar[0]='awp';bar[1]='glock';selectSlot(0);
    mag.awp=4;stock.awp=12;
    x=18;z=22;yaw=0;pitch=0;
    function check(condition,key){if(!condition)throw Error(key);}
    function draw(active,key){
     frame(performance.now());
     check($('optic').hidden===!active,key);
     check((getComputedStyle($('cross')).display==='none')===active,key+' reticle');
     if(active){
      const rect=$('optic').querySelector('svg').getBoundingClientRect();
      check(Math.abs(rect.x+rect.width/2-innerWidth/2)<1&&Math.abs(rect.y+rect.height/2-innerHeight/2)<1,key+' centre');
     }
     check(!gl.getError(),'WebGL');
    }
    avatarMode=0;scoped=true;draw(true,'zoom');
    avatarMode=1;draw(false,'third person');
    avatarMode=0;beginReload();draw(false,'reload');
    selectSlot(1);scoped=true;draw(false,'pistol');
    viewmodel();const first=V.slice();Motion.present();viewmodel();
    check(first.length===V.length&&first.every((n,i)=>n===V[i]),'unstable geometry');
    selectSlot(0);scoped=true;draw(true,'return');
    scoped=false;draw(false,'release');
    return {width,blackout:!!survival};
   },width));
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
