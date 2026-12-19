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
  const results=await p.evaluate(()=>{
   pointerFallback=true;enterOffice();
   vehicleState().active='coupe';driving=true;
   x=18;z=21;yaw=0;pitch=0;
   const results={};
   function sample(label,minute){
    living().minute=minute;frame(performance.now());
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const pixels=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    if(gl.getError())throw Error('WebGL error in '+label);
    let light=0,count=0;
    for(let row=Math.floor(.42*h);row<h*.55;row+=2){
     for(let col=Math.floor(.45*w);col<w*.55;col+=2){
      const i=4*(row*w+col);
      light+=pixels[i]*.21+pixels[i+1]*.72+pixels[i+2]*.07;
      count++;
     }
    }
    results[label]=Math.round(light/count);
   }
   sample('day',720);sample('night',1280);
   vehicleState().active='bike';sample('unlit',1280);
   main();fitToast('Campaign','Test alert');Blackout.start();
   if($('fitToasts').childElementCount)throw Error('Campaign message in survival');
   sample('blackout',1280);
   return results;
  });
  console.log(results);
  assert.ok(results.night>results.unlit+5,'headlights illuminate road');
  assert.ok(results.day>results.unlit&&results.blackout>5,'visible street');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
