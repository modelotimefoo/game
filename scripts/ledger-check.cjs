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
  await p.evaluate(()=>{pointerFallback=true;enterOffice();renderScale=.74;});
  const test=await p.evaluate(()=>{
   const c=cityState(),L=living(),minute=Math.floor(now()/60000);
   L.minute=720;L.frontRep=10;profile.bank=5000;c.payout=minute-15;
   let safe=0,rent=0;
   for(const l of cityLots){
    c.lots[l.id]=1;
    const r=economyRec(l.id);r.staff=0;r.stash=0;r.last=minute-4;
    const m=businessEconomyMetrics(l,r);
    if(businessEconomyMetrics(l,{...r,staff:1}).net<=m.net)throw Error('Negative hire '+l.name);
    safe+=Math.floor(4*m.net);rent+=l.rent*12;
   }
   const v=vehicleState();v.owned.icecream=true;v.vanLevel=2;v.vanPayout=minute-15;
   const due=availableFunds(),expected=rent+safe+720;
   if(due.total!==expected)throw Error(JSON.stringify({expected,due}));
   cityFinancePanel();$('buttons').firstElementChild.click();
   if(availableFunds(true).total!==0||profile.bank!==5000+expected)throw Error('Incorrect collection');
   localSafe('print');
   const hire=[...$('buttons').children].find(b=>b.textContent.startsWith('Hire staff'));
   hire.click();const confirm=$('buttons').lastElementChild;
   confirm.click();confirm.click();
   if(profile.bank!==5000+expected-125||economyRec('print').staff!==1)throw Error('Purchase repeated');
   propertyCounter('print');
   return {expected,safe,rent,buttons:$('buttons').childElementCount};
  });
  console.log(test);
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/desk.jpg'});
  await p.keyboard.press('ArrowDown');
  assert.equal(await p.evaluate(()=>document.activeElement===$('buttons').children[1]),true);
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>mode),'play');
  await p.evaluate(()=>{play();x=0;z=-1.8;yaw=0;});
  for(const view of [0,1]){
   for(const kind of ['pickup','phone','door','handoff','wash','keypad']){
    const state=await p.evaluate(([view,kind])=>{
     avatarMode=view;animateAction(kind,1);t+=.44;frame(performance.now());
     return [gl.getError(),activityPose()?.amount,Residents.state.draws];
    },[view,kind]);
    assert.ok(!state[0]&&state[1]>.9&&state[2]>0,JSON.stringify(state));
    if(process.env.CAPTURE&&kind==='pickup')await p.screenshot({path:'/tmp/lift'+view+'.jpg'});
   }
  }
  await p.evaluate(()=>{
   panel('SETTINGS','Audio',settings(),[['Return',()=>play()]]);
   $('musicVol').value=27;$('musicVol').dispatchEvent(new Event('input'));
  });
  await p.reload();
  assert.equal(await p.evaluate(()=>musicLevel),.27);
  assert.deepEqual(errors,[]);
  console.log('Two views, six interaction poses, collections and investment checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
