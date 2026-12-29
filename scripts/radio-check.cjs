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
  console.log(await p.evaluate(async()=>{
   let count=0;
   for(const [groups,bytes] of [streetMix,creatureMix]){
    const decoded=await ac.decodeAudioData(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer);
    for(const [key,spans] of Object.entries(groups)){
     for(const [a,b] of spans){
      const data=decoded.getChannelData(0).subarray(a*decoded.sampleRate,(a+b)*decoded.sampleRate);
      if(a+b>decoded.duration||!data.some(v=>Math.abs(v)>.03))throw Error(key);
      count++;
     }
     if(!await Dispatch.local(key,{x:x+1,z}))throw Error('local '+key);
     Dispatch.hush();
    }
   }
   pause();return {local:count};
  }));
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
   const start=AudioBufferSourceNode.prototype.start;
   let takes=0,record;
   AudioBufferSourceNode.prototype.start=function(when,offset,duration){
    record={offset,duration,clip:this.buffer};
    return start.call(this,when,offset,duration);
   };
   try{
    for(const [key,[text,spans]] of Object.entries(radioLines)){
     const seen=new Set();
     for(const [pos,len] of spans){
      check(await Dispatch.say(key,5,0),key);
      const {clip,offset,duration}=record;
      check(offset>=0&&offset+duration<=clip.duration&&spans.some(([a,b])=>a===offset&&b===duration),key+' bounds');
      const data=clip.getChannelData(0).subarray(offset*clip.sampleRate,(offset+duration)*clip.sampleRate);
      check(data.some(v=>Math.abs(v)>.025)&&$('radioCaption').textContent.includes(text),key+' content');
      seen.add(offset);takes++;
     }
     check(seen.size===spans.length,key+' alternate');
    }
   }finally{AudioBufferSourceNode.prototype.start=start;}
   check(!await Dispatch.say('office',1,0),'priority');
   $('dialogue').value=0;$('dialogue').oninput();
   check(!await Dispatch.say('office',5,0)&&!$('radioCaption').hidden,'muted captions');
   main();manual();check($('dialogue').value==='0','volume reset');
   return {peak,takes,clips:Object.keys(radioLines).length};
  });
  assert.deepEqual(errors,[]);console.log(result);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
