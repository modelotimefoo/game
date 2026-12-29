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
  console.log(await p.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   pointerFallback=true;enterOffice();
   for(const city of [true,false]){
    if(!city){main();Blackout.start();survival.next=t+99;}
    rack()[0]='glock';selectSlot(0);mag.glock=20;stock.glock=40;
    t+=3;activateHeld();check(mag.glock===19,'shot');
    t+=.18;activateHeld();check(mag.glock===19,'early shot');
    t+=.07;tickTap();tickTap();check(mag.glock===18,'one buffered shot');
    t+=.18;activateHeld();selectSlot(1);selectSlot(0);t+=.09;tickTap();check(mag.glock===18,'slot cancellation');
    activateHeld();t+=.18;activateHeld();pause();play();t+=.09;tickTap();check(mag.glock===17,'pause cancellation');
    land();hop();hop();check(jumpUntil<0,'ascending');
    jumpY=.06;jumpV=-3;hop();t+=.03;updateJump(.03,false);
    check(jumpV===4.7&&jumpUntil<0,'landing jump');land();
    scoped=true;const aim=lookGain();rack()[0]='awp';
    check(lookGain()<aim&&aim<1,'scope gain');rack()[0]='glock';scoped=false;
   }
   const s=survival;x=s.box.x;z=s.box.z;
   s.drops.push({x,z,key:'glock',ammo:[0,0],kind:'drop',until:t+12});
   check(Blackout.nearby()===s.box,'box access');
   $('districtMapHud').classList.add('expanded');Blackout.mapKey('Digit1',false);Blackout.map();
   const prev=s.pin.end;s.moveAt=t-.1;Blackout.step(.03);Blackout.map();
   check(s.pin.q===s.box&&s.pin.end>=0&&s.pin.end!==prev,'reroute');
   check(mapAnchor(150,75,75,135,-225,9)[1]===9,'edge');
   s.down=true;TouchPad.update();
   const hidden=k=>document.querySelector('[data-code='+k+']').hidden;
   check(hidden('KeyF')&&hidden('KeyE')&&hidden('Space'),'down controls');
   s.down=false;TouchPad.update();check(!hidden('KeyF')&&!hidden('KeyE')&&!hidden('Space'),'restored');
   return 'Late taps, cancellation, landing, scope, pickups, routing and revive controls passed';
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
