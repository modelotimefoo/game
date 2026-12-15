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
  await p.evaluate(()=>{
   doorOpen=true;officeBuild();x=3;z=7.5;yaw=-Math.PI/2;
   living().frontRep=38;living().heat=0;living().minute=720;
   for(let i=0;i<6;i++)Object.assign(streetNPCs[i],{x:4.22+i*1.17,z,route:[[2,7.5],[12,7.5]],fx:-1,fz:0,pause:10});
   streetNPCs=streetNPCs.slice(0,6);
   frame(performance.now());
  });
  await p.keyboard.press('h');
  assert.equal(await p.evaluate(()=>living().heat),0);
  await p.evaluate(()=>{t+=1;yaw=Math.PI/2;avatarMode=1;});
  await p.keyboard.press('j');
  await p.keyboard.press('j');
  assert.equal(await p.evaluate(()=>living().frontRep),39);
  await p.keyboard.press('h');
  const result=await p.evaluate(()=>{
   const crowd=streetNPCs.map(n=>n.mood);
   const L=living(),l=cityLots[0],r=economyRec(l.id);
   const sales=businessEconomyMetrics(l,r).demand;
   const expiry=L.streetUntil;L.streetUntil=0;
   const ratio=sales/businessEconomyMetrics(l,r).demand;L.streetUntil=expiry;
   t+=.17;frame(performance.now());
   const reach=StreetLife.reach(),pose=StreetLife.pose(streetNPCs[0]);
   let collisions=0,minGap=100;
   for(let i=0;i<850;i++){
    t+=.04;cityLifeTick(.04);
    for(const n of streetNPCs){
     if(blocked(n.x,n.z,.22)||trafficAt(n.x,n.z,.22))collisions++;
     for(const o of streetNPCs)if(o!==n)minGap=Math.min(minGap,Math.hypot(n.x-o.x,n.z-o.z));
    }
   }
   L.minute+=31;
   return {crowd,ratio,reach,pose,hp,collisions,minGap,heat:L.heat,rep:L.frontRep,expiry:StreetLife.affected(L),
    moods:streetNPCs.map(n=>n.mood),draws:Residents.state.draws,gl:gl.getError()};
  });
  console.log(result);
  assert.equal(result.crowd.filter(m=>m==='defend').length,1);
  assert.equal(result.crowd.filter(m=>m==='flee').length,5);
  assert.ok(result.reach>.8&&result.pose==='stagger'&&result.hp<100&&result.hp>0);
  assert.ok(result.collisions===0&&result.minGap>.57&&result.moods.every(m=>!m));
  assert.ok(Math.round(result.heat)===5&&result.rep===38&&Math.abs(result.ratio-.8)<.0001&&result.expiry===0);
  assert.ok(result.draws>0&&result.gl===0);
  await p.evaluate(()=>{StreetLife.reset();resetStreetNPCs();avatarMode=0;x=3;z=7.5;yaw=Math.PI/2;Object.assign(streetNPCs[0],{x:4.2,z});});
  await p.keyboard.press("h");
  assert.deepEqual(await p.evaluate(()=>{t+=.17;frame(performance.now());return [Residents.state.draws,gl.getError(),streetNPCs[0].mood];}),[1,0,"flee"]);
  if(process.env.CAPTURE)await p.screenshot({path:"/tmp/shove.jpg"});
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
