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
  console.log(await p.evaluate(()=>{
   const click=label=>{
    const b=[...$('buttons').children].find(b=>b.textContent.startsWith(label));
    if(!b)throw Error(label+' missing '+$('buttons').textContent);
    b.click();
   };
   profile.bank=50000;living().minute=23*60;
   for(const l of cityLots){
    cityState().lots[l.id]=1;
    const r=economyRec(l.id),prior=businessEconomyMetrics(l,r);
    expansionPanel(l.id,()=>play());
    for(const option of ['Larger safe','Online orders']){click(option);click('Yes, buy');}
    if(!r.vault||!r.online||safeCapacity(r)!==10000||businessEconomyMetrics(l,r).net<=prior.net)throw Error(l.id);
    r.stash=123.5;
   }
   if(profile.bank!==50000-1500*cityLots.length)throw Error('Upgrade price');
   lotsDirectory();click('Collect all');
   if(availableFunds().total!==0||economyRec('print').stash!==.5)throw Error('Collection');
   play();doorOpen=true;officeBuild();x=-80;z=124;yaw=0;hp=100;armor=0;
   const run=n=>{for(let i=0;i<n&&Patrol.wanted;i++){t+=.05;Patrol.tick(.05);}};
   for(const level of [1,3]){
    const bank=profile.bank;
    Patrol.report(level);run(360);
    if(Patrol.wanted||profile.bank!==bank-level*45||hp!==100)throw Error('Arrest '+[level,hp,profile.bank,bank,Patrol.units.length]);
   }
   Patrol.gunfire();run(80);Patrol.mesh();
   if(hp>=100)throw Error('No response');
   run(22);const remaining=hp;run(80);
   if(hp!==remaining)throw Error('Failed to stand down');
   return {properties:cityLots.length,remaining};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
