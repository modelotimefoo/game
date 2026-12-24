const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.getByText('Open office',{exact:true}).tap();
  const result=await p.evaluate(()=>{
   pointerFallback=true;doorOpen=true;officeBuild();x=18;z=-80;yaw=0;
   Patrol.report(1);
   const tick=()=>{t+=.05;Patrol.tick(.05);};
   for(let i=0;i<45&&!Patrol.units.length;i++)tick();
   const n=Patrol.units[0];
   if(!n)throw Error('No patrol');
   const check=(expected,name)=>{
    tick();
    if(n.tracking!==expected)throw Error(name+' '+Patrol.label());
   };
   const place=(gap,angle=0)=>Object.assign(n,{x:18,z:z-gap,angle,speed:0,plan:0,path:null});
   place(10,Math.PI);check(true,'front');
   place(10);check(true,'maintain pursuit');
   smoke={x:18,z:z-5,until:t+7};
   check(false,'smoke');
   smoke=null;place(10);check(false,'behind');
   walking=1;stanceY=CROUCH_EYE;place(5);check(false,'sneaking');
   stanceY=STAND_EYE;place(5);check(true,'footsteps');
   const wall={l:16,r:20,f:z-5,k:z-4,v:0,t:4};
   sol.push(wall);place(10,Math.PI);check(false,'wall');
   const canvas=document.createElement('canvas');canvas.width=canvas.height=300;
   const ctx=canvas.getContext('2d'),X=a=>150+(a-x)*5,Z=b=>150+(b-z)*5;
   function fan(){
    ctx.clearRect(0,0,300,300);Patrol.map(ctx,X,Z);
    return ctx.getImageData(150,162,1,1).data[3];
   }
   const covered=fan();sol.pop();t+=.2;
   if(fan()<=covered)throw Error('vision overlay crossed wall');
   driving=true;driveSpeed=0;place(12);check(false,'quiet car');
   keys.add('KeyH');place(12);check(true,'horn');keys.clear();
   driving=false;walking=0;z=-99;stanceY=CROUCH_EYE;
   for(let i=0;i<25;i++){place(25);check(false,'distance');}
   const hidden=Patrol.label();
   if(!hidden.includes('Lying low'))throw Error(hidden);
   place(10);n.angle=Math.PI/2;
   frame(performance.now());
   if($('routeCue').textContent!=='Patrol radar')throw Error('missing patrol map');
   const pixel=$('districtMini').getContext('2d').getImageData(75,75,1,1).data;
   if(pixel[0]<190||pixel[1]<130)throw Error('off center '+pixel);
   if(gl.getError())throw Error('render');
   return hidden;
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/stealth.jpg'});
  assert.equal(await p.evaluate(()=>{Patrol.clear();districtMiniMap();return $('routeCue').textContent;}),'Gold: you · Mint: destination');
  console.log('Sight, smoke, cover, map clipping, footsteps, horn and concealment passed',result);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
