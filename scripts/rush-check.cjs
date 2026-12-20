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
  console.log(await p.evaluate(()=>{
   pointerFallback=true;enterOffice();doorOpen=true;officeBuild();
   const check=(v,k)=>{if(!v)throw Error(k);};
   const b=biz(),bank=profile.bank;
   const visit=id=>{
    const site=Briar.byId[id];
    if(site.kind==='visit')visitBuilding(id);
    else{x=id==='mart'?2.9:site.x;z=id==='mart'?21.5:site.z-site.d/2+2.45;yaw=Math.PI;pitch=-.18;play();}
    StreetJobs.offer(id,()=>{})[1]();
    const button=[...$('buttons').children].find(el=>el.textContent.includes('Rush handoff'));
    check(button,'missing rush '+id);button.click();
    check(b.getaway?.rush&&Patrol.label().includes('★★★'),'start '+id);
    if(districtInterior)leaveDistrictInterior();
    return destination();
   };
   function wait(n){for(let i=0;i<n;i++){t+=.05;StreetJobs.tick();}}
   let tested=0;
   vehicleState().active='sedan';
   for(const id of ['books','gallery','pharmacy','barber','hardware','nightowl','mart','clothes']){
    const d=visit(id);
    check(d.rush&&d.id===b.getaway.rush,'target '+id);
    const foot=districtTrail(d);
    check(foot.length&&Math.hypot(foot.at(-1)[0]-d.x,foot.at(-1)[1]-d.z)<1,'walk '+id);
    driving=true;z=Briar.south.reduce((u,v)=>Math.abs(z-v)<Math.abs(z-u)?v:u);
    const road=districtTrail(d);
    check(road.length&&Math.hypot(road.at(-1)[0]-d.x,road.at(-1)[1]-d.z)<1,'drive '+id);
    x=d.x;z=d.z;driveSpeed=9;wait(35);
    check(b.getaway&&StreetJobs.prompt().includes('Brake'),'drive through');
    driveSpeed=0;wait(20);x+=4;wait(1);x-=4;wait(20);
    check(b.getaway,'hold reset');driving=false;
    b.getaway.expires=now()-1;wait(1);
    check(!b.getaway&&profile.bank===bank,'expired');tested++;
   }
   b.drawers.books=0;districtPin='tower';
   const d=visit('books');
   check(b.getaway.amount===210,'double');districtDirectory();
   check($('title').textContent.includes(d.name),'directory');play();
   x=d.x;z=d.z;wait(34);wait(3);
   check(!b.getaway&&profile.bank===bank+210&&destination().id==='tower','pay once or pin');
   b.drawers.gallery=0;
   const next=visit('gallery'),amount=b.getaway.amount;
   check(amount===540,'streak');
   x=next.x;z=next.z+5;yaw=0;frame(performance.now());
   check(!gl.getError(),'render');
   check(!$('feed').textContent.includes('office phone'),'call during pursuit');
   return {tested,amount,bank};
  }));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/rush.jpg'});
  const agreed=await p.evaluate(()=>[destination().id,biz().getaway.expires]);
  await p.reload();
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(agreed=>{
   pointerFallback=true;enterOffice();
   const d=destination(),before=profile.bank;
   if(!d||d.id!==agreed[0]||biz().getaway.expires!==agreed[1])throw Error('handoff reload');
   driving=true;driveSpeed=0;x=d.x;z=d.z;
   for(let i=0;i<36;i++){t+=.05;StreetJobs.tick();}
   if(biz().getaway||profile.bank!==before+540)throw Error('car payout');
  },agreed);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
