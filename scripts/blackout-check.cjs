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
  const shot=async name=>{if(process.env.CAPTURE)await p.screenshot({path:'/tmp/'+name+'.jpg'});};
  await p.evaluate(()=>{pointerFallback=true;main();frame(performance.now());});
  await shot('home');
  await p.getByRole('button',{name:/Blackout/}).click();
  await shot('help');
  await p.getByRole('button',{name:'Start survival'}).click();
  await p.evaluate(()=>{frame(performance.now());});
  await shot('survive');
  console.log(await p.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const s=survival,career=s.career,bank=career.bank;
   check(s.city&&s.count>5000,'city flow '+s.count);
   check(Rides.parked.length>=6,'cars');
   check(s.sites.length===63,'stations');
   const initial=s.count;
   for(const g of s.gates){
    x=g.x;z=g.route.q.z;
    check(Number.isFinite(x)&&playerClear(x,z)&&!playerClear(x,g.z)&&!driveClear(x,g.z,0,vehicles.sedan),'closed '+g.name+' '+[x,z]);
    check(Blackout.nearby()===g,'gate interaction '+g.name);
    s.points=0;use();check(!g.owner,'insufficient points');
    s.points=g.price;use();check(!g.owner,'gate confirmation');use();
    check(g.owner&&s.points===0&&playerClear(x,g.z)&&s.count>initial,'opened '+g.name+' '+s.count);
   }
   check(s.sites.some(o=>o.z>260&&o.kind==='forge'),'Keys forge');
   s.points=500;
   for(const o of s.sites){
    x=o.x;z=o.z;
    check(playerClear(x,z)&&Blackout.nearby()===o,'inaccessible '+JSON.stringify(o));
   }
   const visit=o=>{x=o.x;z=o.z;use();};
   const forge=s.sites.find(q=>q.kind==='forge'),baseDamage=arms.glock.damage;
   visit(forge);check(!s.forged.glock&&s.points===500,'insufficient points');
   s.points=18000;
   $('districtMapHud').classList.add('expanded');
   Blackout.mapKey('Digit6',false);check(s.pin.q.kind==='forge','forge map');s.pin=null;
   for(let i=0;i<=20;i++){
    const old=s.forged.glock,cost=i?750:3000,before=s.points;
    use();check(s.points===before,'confirmation');
    use();const kit=s.forged.glock;
    check(kit.length===2&&kit[0]!==kit[1]&&String(old)!==String(kit),'attachments');
    check(weapon().damage===baseDamage*2&&arms.glock.damage===baseDamage&&s.points===before-cost,'nonstacking');
   }
   check(!s.points,'forge price');s.points=500;
   check(!s.drops.length,'free weapons');s.drops.push({kind:'drop',key:'usp',x:3,z:12,until:t+32});
   visit(s.drops[0]);check(held()==='usp','pickup');
   visit(s.box);check(s.points===500&&!s.prize,'cost');
   s.points=950;visit(s.box);check(s.rolls===1&&!s.points&&s.prize&&mode==='play','box');
   const prize=s.prize.key;t+=1.6;use();check(selected()===prize&&!s.prize,'take');
   const rack=s.sites.find(o=>o.kind==='wall'&&!s.bar.includes(o.key));
   s.points=1200;visit(rack);$('buttons').firstChild.click();check(held()===rack.key,'wall');
   const site=s.sites.find(o=>o.kind==='build');
   visit(site);$('buttons').firstChild.click();check(site.hp===6,'barricade');
   const trap=s.sites.filter(o=>o.kind==='build')[1];
   visit(trap);$('buttons').children[1].click();$('buttons').firstChild.click();check(trap.until>t,'trap');
   const car=Rides.parked[0];x=car.x;z=car.z+1.65;
   driveToggle();check(driving,'drive');
   const time=t;step(.04);check(t>time&&driving,'driving update');
   driveToggle();check(!driving&&playerClear(x,z),'exit');
   x=0;z=12;
   for(let round=1;round<=6;round++){
    t=s.next;step(.04);check(s.wave===round&&s.live.length,'wave '+round);
    for(let i=0;i<1000&&!Number.isFinite(s.next);i++){
     for(const b of s.live)zombieDown(b,false);
     step(.06);
    }
    check(Number.isFinite(s.next),'break');
   }
   const count=s.total;
   t=s.next;step(.04);
   for(let i=0;i<1200&&survival&&hp===100;i++)step(.04);
   check(hp<100,'crowd cannot reach player');
   check(gl.getError()===0,'render');
   endSurvivalTest();
   function endSurvivalTest(){Blackout.end(true);check(!survival&&profile===career&&profile.bank===bank,'career isolation');}
   return {count,sites:s.sites.length,flow:s.count};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
