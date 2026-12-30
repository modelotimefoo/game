'use strict';
// A single local radio channel. New urgent calls invalidate pending decodes.
const Dispatch=(()=>{
 const caption=document.getElementById('radioCaption'),played=new Map(),takes=new Map();
 let mix=null;
 let current=null,bus=null,priority=-1,serial=0,timer,level=.85;
 try{const saved=localStorage.getItem('radioLevel');if(saved!==null&&Number.isFinite(+saved))level=Math.max(0,Math.min(1,+saved));}catch{}
 function stop(){
  serial++;clearTimeout(timer);priority=-1;caption.hidden=true;
  if(current){current.stop();current.disconnect();current=null;}
 }
 function setLevel(v){
  level=v;if(bus)bus.gain.value=v;if(!level){stop();hush();}
  try{localStorage.setItem('radioLevel',String(level));}catch{}
 }
 async function say(id,rank=1,wait=8000){
  const line=radioLines[id],now=performance.now();
  if(!line||priority>rank||now-(played.get(id)??-Infinity)<wait)return false;
  stop();const token=serial;priority=rank;played.set(id,now);
  caption.textContent=(line[2]||'Radio').toUpperCase()+'  ·  '+line[0];caption.hidden=false;
  timer=setTimeout(stop,Math.max(2900,line[0].length*74));
  if(!level||!volume||!ac||!master)return false;
  try{
   if(ac.state==='suspended')await ac.resume();
   if(token!==serial||ac.state!=='running')return false;
   if(!mix){
    const bytes=Uint8Array.from(atob(radioMix),c=>c.charCodeAt(0));
    mix=ac.decodeAudioData(bytes.buffer).catch(err=>{mix=null;throw err;});
   }
   const clip=await mix;
   if(token!==serial)return false;
   const src=ac.createBufferSource(),gain=ac.createGain();
   bus=gain;gain.gain.value=level;src.buffer=clip;src.connect(gain);gain.connect(master);
   src.onended=()=>{gain.disconnect();if(current===src){current=null;priority=-1;}};
   const choices=line[1];
   const index=takes.get(id)??Math.floor(Math.random()*choices.length);
   const [offset,duration]=choices[index];
   takes.set(id,(index+1)%choices.length);
   current=src;src.start(0,offset,duration);
   clearTimeout(timer);timer=setTimeout(stop,Math.max(2400,line[0].length*73,duration*1000+350));
   return true;
  }catch{return false;}
 }
 // Local voices play in space without cutting off the radio.
 const banks=new Map(),nextVoice=new Map(),active=new Set();
 function warm(){
  // Start decoding on the first audio gesture, before a nearby character speaks.
  for(const group of [streetMix,creatureMix]){
   if(banks.has(group))continue;
   const bytes=Uint8Array.from(atob(group[1]),c=>c.charCodeAt(0));
   const decoding=ac.decodeAudioData(bytes.buffer);
   banks.set(group,decoding);decoding.catch(()=>banks.delete(group));
  }
 }
 async function local(key,source,variant=null){
  if(!ac||!master||!volume||!level||mode!=='play')return false;
  if(ac.state==='suspended')try{await ac.resume();}catch{return false;}
  if(ac.state!=='running')return false;
  const [v,pan,oc]=spatial(source),group=creatureMix[0][key]?creatureMix:streetMix;
  const spans=group[0][key],now=ac.currentTime;
  if(!spans||v<.05||now<(nextVoice.get(key)||0)||active.size>=5)return false;
  nextVoice.set(key,now+(key==='growl'?1.65:key==='guard'?2.2:key.startsWith('greeting')?1:.28));
  try{
   if(!banks.has(group)){
    const bytes=Uint8Array.from(atob(group[1]),c=>c.charCodeAt(0));
    banks.set(group,ac.decodeAudioData(bytes.buffer));
   }
   const buffer=await banks.get(group);
   if(mode!=='play'||!level||ac.currentTime-now>.5||active.size>=5)return false;
   const index=variant===null?(takes.get(key)||0):Math.abs(variant);
   const [at,len]=spans[index%spans.length];takes.set(key,index+1);
   const src=ac.createBufferSource(),gain=ac.createGain(),stereo=ac.createStereoPanner?.();
   const scale=group===creatureMix?(key==='growl'?.55:.94):key.startsWith('death')?.65:1;
   src.buffer=buffer;gain.gain.value=level*v*scale*oc;
   src.connect(gain);
   if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(master);}else gain.connect(master);
   src.onended=()=>{active.delete(src);gain.disconnect();stereo?.disconnect();};
   active.add(src);src.start(0,at,len);return true;
  }catch{banks.delete(group);return false;}
 }
 function hush(){for(const src of active)src.stop();active.clear();}
 function bind(){
  const slider=document.getElementById('dialogue');
  slider.value=Math.round(level*100);
  slider.oninput=()=>setLevel(+slider.value/100);
  document.getElementById('testRadio').onclick=()=>{startAudio();say('test',5,0);};
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();hush();}});
 return {warm,say,stop,bind,local,hush};
})();
