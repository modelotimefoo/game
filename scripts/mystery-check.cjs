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
   pointerFallback=true;main();Blackout.start();
   const s=survival,check=(v,m)=>{if(!v)throw Error(m);};
   const random=Math.random;
   let moves=0;
   try{
    for(let i=0;i<10000;i++){
     const probe={};Math.random=()=>(i+.5)/10000;Blackout.roll(probe);
     if(probe.moveAt)moves++;
    }
    check(moves===1500,'move threshold');
    s.next=t+6000;s.wave=1;Math.random=()=>.02;
    check(!s.drops.length,'starting loot');
    const kill=()=>{s.total++;Blackout.reward({x:0,z:12});};
    kill();check(!s.drops.length,'weapon threshold');
    Math.random=()=>.01999;kill();check(s.drops.pop()?.loot,'first drop');
    while(s.total<55)kill();
    check(!s.drops.length&&s.powers.length===1,'round cap and power pacing');
    s.wave++;kill();check(s.drops.length===1&&s.powers.length===2,'next round');
    s.points=0;x=s.box.x;z=s.box.z+1.8;yaw=0;pitch=-.25;avatarMode=0;
    Blackout.use();check(!s.rolls&&!s.moveAt,'unpaid');
    s.points=1900;Math.random=()=>.15;Blackout.use();
    check(s.prize&&!s.moveAt,'stay');t+=2;Blackout.use();
    Math.random=()=>.14999;Blackout.use();
    check(s.points===0&&s.moveAt>s.prize.expires,'move after reveal');
    t+=2;Blackout.use();check(!s.prize,'pickup');
    s.points=950;Blackout.use();check(s.points===950,'lock');
    return {moves};
   }finally{Math.random=random;}
  }));
  await p.evaluate(()=>{
   const s=survival;window.originBox=[s.box.x,s.box.z];
   t=s.moveAt-.55;Blackout.step(.03);frame(performance.now());
   if(!s.burst||s.box.x!==originBox[0]||s.box.z!==originBox[1])throw Error('burst');
   V=[];Blackout.mesh();if(!V.every(Number.isFinite))throw Error('geometry');
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/burst.jpg'});
  console.log(await p.evaluate(()=>{
   const s=survival,draw=MapMarks.draw;
   let old=originBox;
   for(let i=0;i<52;i++){
    if(i===1){
     x=s.box.x;z=s.box.z;const random=Math.random;
     try{Math.random=()=>.1;Blackout.use();}finally{Math.random=random;}
     if(!s.prize||!s.moveAt)throw Error('second move');
    }else if(i>1)s.moveAt=t+.05;
    t=s.moveAt+.01;Blackout.step(.01);
    const {x:a,z:b}=s.box;
    if(s.prize||s.moveAt||s.burst||Math.hypot(a-old[0],b-old[1])<=5||Rides.hit(a,b,.8))throw Error('relocation '+i);
    old=[a,b];
   }
   try{
    for(const wide of [false,true]){
     const marks=[];MapMarks.draw=(g,id)=>marks.push(id);
     $('districtMapHud').classList.toggle('expanded',wide);Blackout.map();
     if(marks.length!==16||marks.filter(k=>k==='forge').length!==3||marks.filter(k=>k==='perk').length!==12||!marks.includes('crate'))throw Error('map '+marks);
    }
   }finally{MapMarks.draw=draw;}
   return 'Drop cap, pickup, expiry, burst, 52 relocations and both maps passed';
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
