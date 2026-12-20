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
  console.log(await p.evaluate(()=>{
   pointerFallback=true;enterOffice();doorOpen=true;officeBuild();x=0;z=12;
   const check=(v,m)=>{if(!v)throw Error(m)};
   function click(label){
    const b=[...$('buttons').children].find(o=>o.textContent.startsWith(label));
    check(b,label+' missing '+$('buttons').innerText);b.click();return b;
   }
   const payouts=[];
   for(const [name,hot,fail] of [['Night Shift',true],['False Manifest',false],['Red Harvest',false],['Cold Freight',true],['Afterimage',true],['Red Harvest',true,'timeout'],['Cold Freight',true,'citation']]){
    const bank=profile.bank;
    districtDirectory();click('Crew scores');click('North County jobs');click(name);
    const state=businessMissionState(),q=state.active;
    for(let phase=0;phase<3;phase++){
     check(q.phase===phase,'phase '+phase);
     const d=destination(),title=d.name;
     directionLabel();directionLabel();check(destination().name===title,'title mutation');
     districtDirectory();check($('text').innerText.includes(title),'map '+title);play();
     const path=districtTrail(d);
     check(path.length,'no path '+title+' '+x+','+z);
     for(const [a,b] of path){check(!blocked(a,b,.25),'blocked '+title);x=a;z=b;}
     if(d.id==='gallery'){
      visitBuilding('gallery');neighborhoodCounter();$('buttons').firstChild.click();
     }else{
      check(aim()?.id===d.id,'aim '+title+' '+x+','+z);
      if(phase===1){
       check(Scores.activeCargo()?.id===d.id,'cargo');V=[];countyMotion();check(V.length&&V.every(Number.isFinite),'render');
      }
      use();
      if(phase!==1){const button=$('buttons').firstChild;button.click();button.click();}
     }
     if(phase===0)check(Rides.parked.some(car=>car.crew&&Math.hypot(car.x-d.x,car.z-d.road)<12),'getaway car '+name);
     if(phase===1){
      click(hot?'High stakes':'Standard');check(!Scores.activeCargo(),'package not removed');
      if(hot)check(Patrol.label()&&q.deadline>now(),'pursuit');
      if(fail==='timeout')q.deadline=now()-1;
      if(fail==='citation')Scores.forfeit();
     }
    }
    payouts.push(profile.bank-bank);
    check(!state.active&&profile.bank===bank+q.pay+(hot&&!fail?Math.round(q.pay*.5):0),'cash '+name);
    Patrol.clear();
   }
   return payouts;
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
