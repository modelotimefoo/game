'use strict';
// A single local radio channel. New urgent calls invalidate pending decodes.
const Dispatch=(()=>{
 const caption=document.getElementById('radioCaption'),played=new Map(),clips=new Map();
 let current=null,bus=null,priority=-1,serial=0,timer,level=.85;
 try{const saved=localStorage.getItem('radioLevel');if(saved!==null&&Number.isFinite(+saved))level=Math.max(0,Math.min(1,+saved));}catch{}
 function stop(){
  serial++;clearTimeout(timer);priority=-1;caption.hidden=true;
  if(current){current.stop();current.disconnect();current=null;}
 }
 function setLevel(v){
  level=v;if(bus)bus.gain.value=v;if(!level)stop();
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
   if(!clips.has(id)){
    const bytes=Uint8Array.from(atob(line[1]),c=>c.charCodeAt(0));
    clips.set(id,ac.decodeAudioData(bytes.buffer));
   }
   const clip=await clips.get(id);
   if(token!==serial)return false;
   const src=ac.createBufferSource(),gain=ac.createGain();
   bus=gain;gain.gain.value=level;src.buffer=clip;src.connect(gain);gain.connect(master);
   src.onended=()=>{gain.disconnect();if(current===src){current=null;priority=-1;}};
   current=src;src.start();
   clearTimeout(timer);timer=setTimeout(stop,Math.max(2400,clip.duration*1000+350));
   return true;
  }catch{clips.delete(id);return false;}
 }
 function bind(){
  const slider=document.getElementById('dialogue');
  slider.value=Math.round(level*100);
  slider.oninput=()=>setLevel(+slider.value/100);
  document.getElementById('testRadio').onclick=()=>{startAudio();say('test',5,0);};
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 return {say,stop,bind};
})();
