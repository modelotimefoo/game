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
   pointerFallback=true;enterOffice();avatarMode=0;
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const visit=q=>{x=q.x;z=q.z+q.face*1.18;yaw=q.face===1?0:Math.PI;pitch=-.2;};
   for(const q of Briar.cabinets){
    visit(q);
    check(playerClear(x,z)&&aim()?.kind==='safeJob','campaign '+q.id);
    yaw+=Math.PI;check(aim()?.kind!=='safeJob','looking away');
   }
   const q=Briar.cabinets[0],before=profile.bank;
   visit(q);use();$('buttons').firstChild.click();
   const amount=biz().getaway.amount;
   StreetJobs.tick();check(profile.bank===before&&biz().getaway,'premature payout');
   x=0;z=12;StreetJobs.tick();StreetJobs.tick();
   check(!biz().getaway&&profile.bank===before+amount,'payout');
   visit(q);use();check(!biz().getaway&&mode==='play','cooldown');
   visit(Briar.cabinets[1]);use();$('buttons').firstChild.click();
   biz().getaway.expires=0;StreetJobs.tick();check(!biz().getaway&&profile.bank===before+amount,'expired');
   main();Blackout.start();
   const s=survival;s.points=2000;s.next=t+200;
   for(const q of Briar.cabinets){
    visit(q);check(aim()?.kind==='supply','station '+q.id);
   }
   const buy=label=>{use();const b=[...$('buttons').children].find(b=>b.textContent.includes(label));check(b,label);b.click();$('buttons').firstChild.click();};
   s.points=100;use();check([...$('buttons').children].filter(b=>b.disabled).length===2,'disabled offers');$('buttons').lastChild.click();s.points=2000;
   stock.glock=0;buy('Refill');buy('Restore');buy('automatic');
   check(s.points===0&&s.revive&&armor===100&&stock.glock===arms.glock.pack,'supply ledger');
   const hot=Blackout.fires.filter(([a,b])=>playerClear(a,b));
   [x,z]=hot[0];t+=1;Blackout.step(.04);check(armor===92&&hp===100,'fire shield');
   armor=0;hp=5;t+=1;Blackout.step(.04);check(hp===100&&!s.revive,'revive');
   t+=1;Blackout.step(.04);check(hp===100,'grace');
   t+=4;Blackout.step(.04);check(hp===92,'grace elapsed');
   const b={x,z,h:15,cool:0,stun:0};s.live=[b];x=0;z=12;
   Blackout.step(.04);check(b.dead&&s.total===1,'infected fire');
   s.live=[{x:0,z:21,heavy:true,h:80,cool:0,stun:0,origin:[0,21],check:t,jams:1}];
   Blackout.step(.04);check(s.spawnLeft===1&&s.total===1,'requeue');
   s.spawnAt=0;Blackout.step(.04);check(s.live.length===1&&s.live[0].heavy&&s.live[0].h===80,'preserve heavy');
   Blackout.end(false);check(profile.bank===before+amount,'campaign');
   return {safes:Briar.cabinets.length,amount,fires:hot.length};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
