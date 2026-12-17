const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();
   const check=(ok,m)=>{if(!ok)throw Error(m)};
   const click=i=>$('buttons').children[i].click();
   for(let i=0;i<5;i++){
    for(const lot of cityLots)if(i||lot.id==='print')cityState().lots[lot.id]=1;
    districtDirectory();
    const board=[...$('buttons').children].find(b=>b.textContent.includes('Crew scores'));
    check(board,'map');board.click();click(i);
    const state=businessMissionState(),q=state.active;
    check(q?.crew&&q.i===i,'start '+i);
    const start=profile.bank;
    for(let phase=0;phase<3;phase++){
     check(q.phase===phase,'phase '+i+' '+phase);
     const d=destination();
     districtDirectory();play();
     x=d.x;z=d.z;
     if(phase===1){
      districtInterior=d.id;neighborhoodCounter();click(0);click(i?1:0);
      if(i){
       check(Patrol.label()&&q.deadline>now(),'high stakes');
       if(i===2)Scores.forfeit();
       if(i===3)q.deadline=now()-100;
      }
     }else{
      propertyCounter(d.id);
      const b=$('buttons').firstElementChild;b.click();b.click();
     }
    }
    check(!state.active&&state.scores[i]===1,'finish '+i);
    check(profile.bank===start+q.pay*([1,4].includes(i)?1.5:1),'payment '+i);
    Patrol.clear();
   }
  });
  assert.deepEqual(errors,[]);
  console.log('Five scores, bonus, timeout, citation and duplicate clicks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
