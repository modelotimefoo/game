const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL);
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.getByText('Open office',{exact:true}).tap();
  assert.equal(await p.evaluate(()=>avatarMode),0);
  await p.evaluate(()=>pause());
  await p.locator('#testRadio').tap();
  const result=await p.evaluate(async()=>{
   const check=(q,m)=>{if(!q)throw Error(m);};
   const meter=master.context.createAnalyser();master.connect(meter);
   const samples=new Float32Array(meter.fftSize);
   let peak=0;
   for(let j=0;j<30;j++){
    await new Promise(r=>setTimeout(r,35));
    meter.getFloatTimeDomainData(samples);peak=Math.max(peak,...samples);
   }
   check(peak>.01&&!$('radioCaption').hidden,'silent '+peak);
   master.disconnect(meter);
   for(const key of Object.keys(radioLines))check(await Dispatch.say(key,5,0),key);
   check(!await Dispatch.say('office',1,0),'priority');
   $('dialogue').value=0;$('dialogue').oninput();
   check(!await Dispatch.say('office',5,0)&&!$('radioCaption').hidden,'muted captions');
   main();manual();check($('dialogue').value==='0','volume reset');
   return {peak,clips:Object.keys(radioLines).length};
  });
  assert.deepEqual(errors,[]);console.log(result);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
