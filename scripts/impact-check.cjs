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
   pointerFallback=true;enterOffice();avatarMode=0;
   const check=(v,key)=>{if(!v)throw Error(key)};
   function geometry(){
    V=[];ShotFX.draw();
    check(V.every(Number.isFinite)&&V.length%30===0,'invalid effect triangles');
    return V;
   }
   const size=[];
   for(const [mat,material] of [[4,'metal'],[2,'wood'],[1,'concrete']]){
    x=18;z=-75;yaw=0;pitch=0;sol=[];
    box(x,1.5,z-3,3,3,.25,'#889998',mat,true);
    const h=gameShotRay(base()[2],12);
    check(h.kind==='wall'&&h.solid===sol[0]&&h.Z===z-2.875,'nearest face');
    check(ShotFX.fire('glock',h,base())===material,material);
    t+=.09;const burst=geometry();size.push(burst.length/10);
    t+=3;const mark=geometry();
    check(mark.length&&mark.length<burst.length,'impact fades');
    for(let i=2;i<mark.length;i+=10)check(mark[i]>h.Z&&mark[i]<h.Z+.02,'wall alignment');
    t+=7;check(!geometry().length,'expired decal');
   }
   check(size[0]>size[2]&&size[2]>size[1],'surface response');
   sol=[];yaw=0;pitch=-.65;
   const floor=gameShotRay(base()[2],20);
   check(floor.kind==='wall'&&!floor.solid&&Math.abs(floor.Y)<.001,'ground');
   for(let i=0;i<32;i++){shots++;ShotFX.fire('m4',floor,base());}
   t+=.5;const burst=geometry().length;
   check(burst>0&&burst<30000,'burst cap');
   officeBuild();check(!geometry().length,'room change');
   main();Blackout.start();survival.next=t+40;
   x=18;z=-75;yaw=0;pitch=-.55;avatarMode=0;
   const start=mag.glock;
   shot();check(mag.glock===start-1,'single round');
   viewmodel();check(V.some((v,i)=>i%10===9&&v===79),'muzzle');
   frame(performance.now());check(!gl.getError(),'effects draw');
   t+=.12;viewmodel();check(!V.some((v,i)=>i%10===9&&v===79),'flash expiration');
   check(geometry().length>0,'survival impacts');
   return {size,burst};
  }));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/flash.jpg'});
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
