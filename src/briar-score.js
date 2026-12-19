'use strict';
// Eight-bar arrangements. Times are scheduled against the audio clock.
const Radio=(()=>{
 let motor,siren,brake=false,nextCar=0;
 function layer(type,hz){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.value=hz;g.gain.value=0;
  o.connect(g);g.connect(master);o.start();return {o,g};
 }
 function street(q){
  const live=mode==='play'&&hub&&!survival&&!raid;
  const moving=live&&driving&&vehicleState().active!=='bike';
  const speed=Math.abs(driveSpeed);
  if(moving&&!motor)motor=[layer('triangle',60),layer('sine',120)];
  if(motor)motor.forEach(({o,g},i)=>{
   const rpm=County.air?(County.air.id==='heli'?63+4*Math.sin(q*44):95+speed*2):46+11*speed-19*Math.floor(speed/4)+(keys.has('KeyW')?9:0);
   o.frequency.setTargetAtTime(rpm*(i+1),q,.084);
   const rotor=County.air?.id==='heli';
   g.gain.setTargetAtTime(moving?(rotor?.052+.035*Math.sin(q*44):.024+Math.min(speed,12)*.002)/(i+1):0,q,rotor?.012:.1);
  });
  const skid=moving&&!County.air&&speed>3&&keys.has('Space');
  if(skid&&!brake){grit(.35,.07,3600);tone(630,265,.31,.016,'triangle');}
  brake=skid;
  const active=live&&!!Patrol.label()&&!districtInterior;
  if(active&&!siren)siren=layer('sine',540);
  if(siren){
   const near=Math.min(35,Patrol.cruiser?Math.hypot(x-Patrol.cruiser.x,z-Patrol.cruiser.z):35,...Patrol.units.map(n=>Math.hypot(n.x-x,n.z-z)));
   siren.o.frequency.setTargetAtTime(620+174*Math.sin(q*4.6),q,.065);
   siren.g.gain.setTargetAtTime(active?.028-near*.00062:0,q,.21);
  }
  if(live&&!driving&&!districtInterior&&q>nextCar&&!cityDefenseArea(x,z)){
   nextCar=q+.5;
   for(const car of districtCars){
    const p=lanePoint(car.at);
    if(car.speed<2||Math.hypot(x-p.x,z-p.z)>7)continue;
    const pan=Math.sin(Math.atan2(p.x-x,z-p.z)-yaw);
    grit(.56,.033,1300,pan);tone(105,61,.64,.028,'triangle',0,pan);nextCar=q+2;break;
   }
  }
 }
 function note(at,pitch,d,level,type='sine',pan=0,end=0){
  const g=ac.createGain(),o=type==='noise'?ac.createBufferSource():ac.createOscillator();
  if(type==='noise'){
   const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=pitch;
   o.buffer=noiseBuffer;o.connect(f);f.connect(g);
  }else{
   o.type=type;o.frequency.setValueAtTime(440*2**((pitch-69)/12),at);
   if(end)o.frequency.exponentialRampToValueAtTime(end,at+d*.58);
   o.connect(g);
  }
  g.gain.setValueAtTime(.0001,at);
  g.gain.exponentialRampToValueAtTime(level,at+Math.min(.096,d*.09));
  g.gain.exponentialRampToValueAtTime(.0001,at+d);
  if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(musicBus);}
  else g.connect(musicBus);
  o.start(at);o.stop(at+d+.02);
 }
 function cue(){
  if(!ac||ac.state!=='running'||!master)return;
  const q=ac.currentTime;street(q);
  const key=mode!=='play'?(session?'pause':'title'):survival||raid?.rare?'visitor':raid?'payback':
   !hub?'site'+mi:Patrol.label()?'chase':County.air?'flight':z<-48?'county':driving?'drive':districtInterior||nearMart()?'market':
   kioskHere()?.kind||(cityDefenseArea(x,z)||ofloor?'office':districtLight().light[0]<.55?'night':'street');
  if(key!==musicKey){
   if(musicBus){const old=musicBus;old.gain.setTargetAtTime(0,q,.11);setTimeout(()=>old.disconnect(),800);}
   musicBus=ac.createGain();musicBus.gain.value=0;musicBus.connect(master);
   musicGain=-1;musicKey=key;musicNext=q+.04;musicStep=0;
  }
  if(musicGain!==musicLevel){musicBus.gain.setTargetAtTime(musicLevel,q,.13);musicGain=musicLevel;}
  if(key==='pause'||musicLevel===0)return;
  const [tonic,bpm,scale]=scoresByZone[key]||fieldScores[mi];
  const beat=60/bpm,fast=['chase','payback','drive'].includes(key),soft=['office','title','visitor'].includes(key);
  const root=tonic>53?tonic-24:tonic-12;
  if(musicNext<q)musicNext=q+.018;
  while(musicNext<q+.24){
   const j=musicStep++,k=j%16,bar=Math.floor(j/16)%8;
   const at=musicNext+(j%2&&!fast?beat*.037:0);musicNext+=beat/4;
   const shift=(fast?[0,0,3,5,0,-2,3,-2]:[0,0,-5,-5,3,3,-2,-2])[bar];
   const bass=root+shift;
   if(!k)for(const [i,v] of [0,scale[1],7,scale.at(-1)].entries())note(at+i*.018,bass+12+v,beat*4.2,.023,'sine',i%2?.38:-.38);
   if([0,6,10].includes(k)||fast&&k===14)note(at,bass+(k===10?7:0),beat*(k?1:1.7),.077,'triangle');
   const melody=[0,-1,1,-1,-1,-1,3,2,-1,-1,1,-1,0,-1,-1,2][k];
   if(melody>=0&&(!soft||bar%2)&&(!fast||k%2===0)){
    const pitch=bass+24+scale[(melody+(bar===7?1:0))%scale.length];
    note(at,pitch,beat*1.14,.038,'sine',-.23);note(at+beat*.75,pitch,beat,.012,'sine',.47);
   }
   if(!soft){
    if(!k||k===10||fast&&k%4===0)note(at,47,.21,.12,'sine',0,39);
    if(k===4||k===12){note(at,1200,.16,.046,'noise',.18);note(at,55,.11,.028,'triangle',0,118);}
    if(k%4===2||fast&&k%2===0)note(at,6800,.064,.021,'noise',-.34);
   }
  }
 }
 return {cue};
})();
