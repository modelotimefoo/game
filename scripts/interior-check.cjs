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
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();const b=biz();
   b.built.push('wing','loft');b.jobs=6;profile.raidDone=3;cityState().tier=2;
   Object.assign(suite(),{bed:'linen',display:'screen',owned:{dresser:true,closet:true,chair:true,rug:true}});
   Object.assign(bath().owned,{vanity:true,tile:true,rack:true,shower:true});
   officeBuild();
  });
  for(const [name,a,b,angle,elev] of [['bench',-3.76,.36,0,-.09],['board',-7.95,.36,Math.PI,0],['desk',-.4,.1,0,-.07],['bedroom',2.53,-2.79,.71,-.36],['loft',-.89,2.7,.43,-.14]]){
   const kind=await p.evaluate(([a,b,angle,elev,loft])=>{
    if(loft){ofloor=1;officeBuild();}
    x=a;z=b;yaw=angle;pitch=elev;frame(performance.now());
    return aim()?.kind;
   },[a,b,angle,elev,name==='loft']);
   if(name==='bench')assert.equal(kind,'cityArm');
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/office-'+name+'.jpg'});
  }
  console.log(await p.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   ofloor=0;officeBuild();cityState().lots.print=1;
   const click=label=>{
    const el=[...$('buttons').children].find(b=>b.textContent.startsWith(label));
    check(el,'No '+label+' in '+$('buttons').textContent);el.click();
   };
   x=-7.04;z=.35;yaw=Math.PI;pitch=0;
   check(aim()?.kind==='bizMissions','jobs focus');
   use();click(cityLots.find(q=>q.id==='print').name);click('Back');click('Properties');
   click(cityLots.find(q=>q.id==='print').name);click('Back to properties');click('Leave');
   x=-8.76;check(aim()?.kind==='cityLots','properties focus');
   x=-6.32;z=-7.43;
   check(blocked(x,-6.48,.12),'pallet');
   cityRear=true;officeBuild();check(walkLine(cityDoorX,-7,cityDoorX,-4),'rear door');
   const bar=profile.bar.slice();profile.bar.fill('smoke');
   biz().orders.push({k:'toolchest',ready:now()-10});fitLastTick=-1000;fitPoll();
   V=[];deliveryParcels();check(V.length&&biz().orders.length===1,'waiting parcel');
   profile.bar[4]=null;fitLastTick=-1000;fitPoll();
   check(profile.bar[4]==='toolchest'&&!biz().orders.length,'automatic delivery');
   profile.bar=bar;ofloor=1;officeBuild();
   const keys=Object.keys(goods);
   x=2;z=4;yaw=0;pitch=0;profile.bar[4]='toolchest';selectSlot(4);rotate=.5;
   check(placementOK(carry,...placement()),'open loft');
   place();check(biz().deco.some(o=>o.k==='toolchest'&&o.f===1&&o.r===.5),'place angled chest');
   pack();check(held()==='toolchest'&&rotate===.5&&!biz().deco.length,'recover chest');
   selectSlot(0);
   let rotations=0;
   for(const key of keys)for(let i=0;i<16;i++){
    V=[];furnish(key,0,0,i/4,'ok');
    const p=decorRect(key,0,0,i/4);
    for(let j=0;j<V.length;j+=10)check(V[j]>=p.l-.0001&&V[j]<=p.r+.0001&&V[j+2]>=p.f-.0001&&V[j+2]<=p.k+.0001,key+' envelope');
    rotations++;
   }
   check(intersectsDecor(footprint(0,0,.86,.21,.5),footprint(.25,.25,.015,.9)),'thin wall');
   const b=biz();x=.95;z=2.6;b.deco=[];b.legacy=[];
   for(const f of [0,1])for(const [i,k] of keys.entries())b.deco.push({k,f,x:i%2?-5:0,z:i%2?0:-5.48,r:i/4});
   const count=b.deco.length;
   for(const f of [0,1]){
    ofloor=f;officeBuild();
    for(const [i,p] of decorPlaced.entries()){
     check(!decorFixed.some(q=>intersectsDecor(p,q)),'fixture '+i);
     check(!decorPlaced.slice(i+1).some(q=>intersectsDecor(p,q)),'decor '+i);
    }
    const prior=JSON.stringify(b.deco);officeBuild();check(prior===JSON.stringify(b.deco),'second migration');
    check(decorPlaced.length>4,'usable space');
   }
   check(b.deco.length+b.legacy.length===count,'ownership');
   ofloor=0;officeBuild();
   for(const target of [cityArmPoint,cityLotsPoint,bizMissionPoint]){
    x=target.x;z=target.z+(target===cityArmPoint?1.93:-1.62);yaw=target===cityArmPoint?0:Math.PI;
    pitch=Math.atan2(target.y-height,Math.abs(z-target.z));
    check(playerClear(x,z)&&aim()?.kind===target.kind,'unreachable '+target.kind);
   }
   hp=40;cityResupply();check(hp===100&&armor>=70,'workshop refill');
   check(!officeStations().some(o=>o.kind==='works'),'duplicate');
   return {rotations,count,placed:b.deco.length,packed:b.legacy.length};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
