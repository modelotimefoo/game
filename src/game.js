
'use strict';const $=s=>document.getElementById(s), cv=$('cv'), gl=cv.getContext('webgl',{antialias:true}), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
if(!gl){$('title').textContent='WebGL unavailable';$('text').textContent='Open the downloaded file in a desktop browser with WebGL enabled.';throw Error('WebGL unavailable');}
const vs=`attribute vec3 pos,norm,col;attribute float material;uniform vec3 eye,r,u,f;uniform vec2 scale;varying vec3 w,n,c;varying float m,d;
uniform vec4 fleetPose;
uniform float fleetMode;
void main(){
 w=pos;n=norm;c=col;m=material;
 if(fleetMode>0.){
  mat2 rot=mat2(fleetPose.z,fleetPose.w,-fleetPose.w,fleetPose.z);
  w.xz=rot*pos.xz+fleetPose.xy;w.y-=.049;
  n.xz=rot*norm.xz;
  if(material==47.){
   c=fleetMode>1.?vec3(1.,.19,.034):vec3(.76,.052,.034);m=6.;
  }else m=material==6.?6.:material==42.?54.:material==40.?55.:53.;
 }
 vec3 v=w-eye;d=dot(v,f);gl_Position=vec4(dot(v,r)*scale.x,dot(v,u)*scale.y,d*1.00031-.11,d);}`;
const fs=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 w,n,c;varying float m,d;uniform float scene;uniform float darkmode;uniform vec3 spots[6];uniform vec3 tint;uniform sampler2D relief;uniform sampler2D streets;uniform sampler2D districtSurfaces;uniform float texturedHub;uniform sampler2D detail;uniform sampler2D armTex;uniform vec3 eye;uniform vec3 atlasGrade;uniform vec3 atlasFog;uniform vec4 atlasBounds;uniform float atlasLighting;uniform vec3 districtSun;float hash(vec2 p){return fract(sin(dot(p,vec2(41.17,73.23)))*4375.13);}float light(vec3 p,float r){return max(0.,1.-length(p-w)/r);}void main(){vec2 uv=abs(n.y)>.5?w.xz:(abs(n.x)>.5?w.zy:w.xy);float s=hash(floor(uv*75.));vec3 b=c*(.94+s*.12)*texture2D(detail,uv*1.45+m*.171).rgb;if(m>.5&&m<1.5){vec2 q=uv*vec2(2.7,5.2);q.x+=mod(floor(q.y),2.)*.5;vec2 a=fract(q);float g=step(.055,min(a.x,1.-a.x))*step(.085,min(a.y,1.-a.y));b=mix(vec3(.38,.31,.27),b*(.75+.3*hash(floor(q))),g);}else if(m>1.5&&m<2.5){float row=floor(uv.y*5.);b*=mix(.47,.79+.16*sin(uv.y*142.+sin(uv.x*4.))+hash(vec2(row,2.))*.2,step(.045,fract(uv.y*5.))*step(.018,fract(uv.x*.65+row*.37)));}else if(m>2.5&&m<3.5){vec2 q=uv*2.6,a=fract(q);float g=step(.035,min(min(a.x,a.y),min(1.-a.x,1.-a.y)));b=mix(vec3(.28,.27,.25),b*mix(.48,1.2,mod(floor(q.x)+floor(q.y),2.)),g);}else if(m>3.5&&m<4.5){b*=.87+.14*hash(floor(uv*vec2(105.,5.)))+.27*max(0.,1.-abs(fract(uv.y*1.3)-.5)*3.);}else if(m<5.5&&m>4.5){b*=.82+.15*sin(uv.x*190.)*sin(uv.y*176.)+.10*s;}else if(m>6.5&&m<7.5){vec2 a=fract(uv*vec2(1.6,3.2));b*=mix(.57,1.12,step(.045,min(min(a.x,1.-a.x),min(a.y,1.-a.y))));}else if(m>19.5){float grain=texture2D(detail,uv*(m==22.?7.:4.)).r;float ribs=.88+.12*sin((m==21.?uv.x:uv.y)*115.);b=c*(.82+.28*grain)*(m==20.?1.:ribs);}else if(m>18.5){float grain=texture2D(detail,uv*.72).r;b=c*(.93+.15*grain);}else if(m>8.5){b=c;}else if(m>7.5){b*=.80+.18*sin((uv.x+uv.y)*295.)+.1*s;}else if(m>5.5){gl_FragColor=vec4(c*(.95+.05*s),1);return;}if(m>59.5&&m<68.&&texturedHub>1.5){
 float id=floor(m-59.5);
 vec2 cell=vec2(mod(id,2.),mod(floor(id*.5),2.));
 vec2 coord=(cell+clamp(fract(uv/3.5),.005,.995))*.5;
 vec3 surface=id<4.?texture2D(streets,coord).rgb:texture2D(districtSurfaces,coord).rgb;
 b=c*(.35+surface*(id==0.?2.85:id==4.?2.2:1.46));
 vec2 nm=(vec2(mod(id,4.),floor(id*.25))+clamp(fract(uv/3.5),.005,.995))/vec2(4.,2.);
 vec3 bump=texture2D(relief,nm).rgb*2.-1.;
 b*=clamp(dot(bump,vec3(.41,.56,1.)),.60,1.24);
 if(abs(n.y)<.2)b*=.7+.3*smoothstep(.0,.73,w.y);
}
if(texturedHub>.5&&scene>.5&&(abs(m-2.)<.1||abs(m-19.)<.1||m<.1)){
 vec2 offset=abs(m-2.)<.1?vec2(0.):vec2(1.,0.);
 vec3 detailColor=texture2D(districtSurfaces,(offset+clamp(fract(uv/2.9),.004,.996))*.5).rgb;
 b=mix(b,c*detailColor*(abs(m-2.)<.1?2.64:2.08),abs(m-2.)<.1?.89:.61);
}
if(m>52.5&&m<55.5){
 vec3 N=normalize(n),V=normalize(eye-w);
 vec3 R=reflect(-V,N);
 float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
 float sun=pow(max(0.,dot(R,normalize(vec3(-.72,1.,.43)))),54.);
 float band=floor(atan(R.z,R.x)*6.);
 float roof=.055+.25*hash(vec2(band,1.));
 float horizon=smoothstep(roof-.025,roof+.025,R.y);
 vec3 env=mix(vec3(.045,.076,.092),mix(vec3(.68,.78,.88),vec3(.17,.39,.62),smoothstep(.18,.99,R.y)),horizon);
 float rim=1.-smoothstep(.01,.065,abs(R.y-roof));
 float brightness=clamp(districtSun.g+.24,.42,1.);
 vec3 coat=(env+vec3(.41,.46,.51)*rim)*brightness;
 if(m>54.5)b=c*(.77+.17*s)+coat*edge*.15;
 else if(m>53.5)b=vec3(.018,.048,.067)+coat*(.49+.39*edge);
 else b=c*(.55+.46*smoothstep(-.45,1.,N.y))*(1.-edge*.28)+coat*(.085+.6*edge);
 if(m<54.5)b+=vec3(1.,.85,.66)*sun*brightness;
}
if(scene>.5&&m>2.5&&m<8.5&&abs(m-6.)>.4){
 float pore=texture2D(detail,uv*.54).r;
 float brush=sin(uv.y*320.+pore*6.)*.045;
 b*=.86+.26*pore+brush;
 if(abs(m-3.)<.4)b+=.055*vec3(.83,.91,.98)*sin(uv.x*7.+uv.y*5.+pore*4.);
}
b=mix(b,c*.90,smoothstep(10.,46.,d)*(m>18.5?0.:.52));vec3 l=vec3(.73,.75,.77);if(scene<.5)l+=vec3(.52,.49,.44)*light(vec3(0,2.6,0),8.);else{l+=vec3(.47,.28,.18)*(light(vec3(-5,2.6,4),7.)+light(vec3(5,2.6,4),7.));l+=vec3(.23,.37,.39)*(light(vec3(-5,2.6,-4),7.)+light(vec3(2,2.8,-4),5.));}float pool=0.;for(int i=0;i<6;i++){vec3 spot=spots[i];pool=max(pool,max(0.,1.-length(w.xz-spot.xy)/spot.z));}l=(vec3(.38,.43,.48)+tint*pool*(1.-darkmode*.71))*mix(1.,.84,darkmode);if(scene<.5)l=vec3(.98,1.,1.04);float side=.73+.26*max(0.,dot(n,normalize(vec3(-.5,1.,.28))));vec3 fcol=vec3(.11,.08,.11);float fog=clamp((d-5.)/38.,0.,.56);
if(scene>.5&&atlasLighting>.5){if(atlasLighting>1.5){float r=max(max(atlasBounds.x-w.x,w.x-atlasBounds.y),max(atlasBounds.z-w.z,w.z-atlasBounds.w));float outdoors=smoothstep(-.4,3.2,r);l+=atlasGrade*(.16+.29*outdoors)*mix(1.,.5,darkmode);fcol=mix(atlasFog,atlasFog*.56,.25);fog=clamp((d-6.)/76.,0.,.48);if(abs(n.y)>.65&&w.y<.09&&w.y>-.07)b*=.94+.12*texture2D(detail,w.xz*.11).r;}else{float taskLight=max(0.,1.-length(w-vec3(0.,2.08,-4.8))/5.4);l+=atlasGrade*taskLight*(atlasLighting<.95?.11:.51);fog*=.43;
 float exterior=smoothstep(5.2,6.25,max(abs(w.x),abs(w.z)));
 l+=districtSun*exterior*(.72+.33*max(0.,dot(n,normalize(vec3(.42,.76,-.45)))));
 fcol=mix(fcol,atlasFog,exterior);
 fog=mix(fog,clamp((d-9.)/90.,0.,.58),exterior);}}
if(m>78.5&&m<79.5){
 vec2 p=c.xy;
 float a=atan(p.y,p.x+.00001)+c.z;
 float radius=length(p);
 float spikes=pow(.5+.5*cos(7.*a+.86*sin(4.*a)),4.);
 float hot=1.-smoothstep(.14,.49+.29*spikes,radius);
 float halo=1.-smoothstep(.12,.96,radius);
 vec3 fire=mix(vec3(1.,.32,.045),vec3(1.,.98,.79),hot*hot);
 gl_FragColor=vec4(fire,min(1.,hot+.46*halo*halo));return;
}
if(m>69.5&&m<77.5){
 float slot=floor(m+.5)-70.;
 vec2 base=vec2(mod(slot,2.),floor(slot*.5));
 vec2 local=c.gb;
 vec2 st=(base+(.003+.994*local))/vec2(2.,4.);
 vec4 mat=texture2D(armTex,st);
 vec2 edge=min(local,1.-local);
 float rim=1.-smoothstep(.0,.036,min(edge.x,edge.y));
 vec3 view=normalize(eye-w);
 float facing=clamp(dot(view,n),0.,1.);
 float sheen=pow(1.-facing,3.);
 vec3 halfDir=normalize(view+vec3(-.43,.74,.57));
 float highlight=pow(max(dot(n,halfDir),0.),mix(56.,7.,mat.a));
 float top=clamp(n.y*.5+.5,0.,1.);
 vec3 ref=mix(vec3(.073,.052,.04),vec3(.22,.29,.36),top);
 b=mat.rgb*c.r*(.86+.24*top)+ref*(.15+sheen*.65+highlight)*(1.-mat.a*.75);
 b+=vec3(.20,.21,.22)*rim*(.4+top)*(1.-mat.a*.6);
}
gl_FragColor=vec4(m>79.5?c:mix(b*l*side,fcol,fog),1.);}`;
const prog=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){ $('title').textContent='Graphics error';$('text').textContent=gl.getShaderInfoLog(s);throw Error(gl.getShaderInfoLog(s));}gl.attachShader(prog,s);}gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);const attributes={},vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);for(const [i,size,off] of [['pos',3,0],['norm',3,12],['col',3,24],['material',1,36]]){const a=attributes[i]=gl.getAttribLocation(prog,i);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,40,off);}const un={};for(const k of ['fleetPose','fleetMode','eye','r','u','f','scale','scene','darkmode','detail','tint','armTex','atlasGrade','atlasFog','atlasBounds','atlasLighting','districtSun','relief','streets','districtSurfaces','texturedHub'])un[k]=gl.getUniformLocation(prog,k);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(.06,.08,.11,1);
const STAND_EYE=1.72, CROUCH_EYE=.91;
const wood='#86533a',dark='#4c2c27',white='#e5d4b7',brick='#a85f4c',red='#ad4148',steel='#bad0d2',black='#322d36',brass='#d7a75b';let V=[],sol=[],n=0,x=0,z=7,yaw=0,pitch=0,height=STAND_EYE,mode='menu',drag=false,down=false,sens=1,last=0,started=false;const keys=new Set();
function box(x,y,z,a,b,d,col,m=0,solid=false){const l=x-a/2,r=x+a/2,f=z-d/2,k=z+d/2,v=y-b/2,t=y+b/2,c=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255),q=[[l,v,f],[r,v,f],[r,t,f],[l,t,f],[l,v,k],[r,v,k],[r,t,k],[l,t,k]];for(const [nn,ii] of [[[0,0,-1],[3,2,1,0]],[[0,0,1],[4,5,6,7]],[[-1,0,0],[0,4,7,3]],[[1,0,0],[2,6,5,1]],[[0,1,0],[7,6,2,3]],[[0,-1,0],[0,1,5,4]]])for(const a of [0,1,2,0,2,3])V.push(...q[ii[a]],...nn,...c,m);if(solid)sol.push({l,r,f,k,v,t,mat:m});}
function wall(x,z,w,d,m=1){box(x,1.55,z,w,3.1,d,m?brick:white,m,true);}
function floor(x,z,w,d,m,c,top=0){box(x,top-.08,z,w,.16,d,c,m);}
function lamp(x,z,w=1.4){box(x,2.98,z,w,.11,.37,black,4);box(x,2.916,z,w*.86,.025,.25,'#ffda97',6);}
function table(x,z,w=1.3,d=.85,c=wood){box(x,.79,z,w,.12,d,c,2,true);for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.1),.36,z+b*(d/2-.1),.08,.72,.08,dark,2);}
function chair(x,z,s){box(x,.42,z,.44,.12,.43,red,5,true);box(x,.74,z+s*.19,.44,.48,.07,wood,2);for(const a of [-1,1])for(const b of [-1,1])box(x+a*.16,.19,z+b*.16,.06,.38,.06,dark,2);}
const alphabet={B:'65656',D:'65556',L:'44447',M:'57755',P:'75744',U:'55557',V:'55552',W:'55775',Y:'55222',A:'25755',C:'74447',E:'74647',F:'74644',G:'74557',H:'55755',I:'72227',K:'55655',N:'57775',O:'75557',R:'65655',S:'74117',T:'72222',X:'55255'};
function sign(s,x,y,z,dir=1){const u=.059;box(x,y,z,s.length*4*u+.14,.42,.035,dark,2);[...s].forEach((ch,i)=>[...(alphabet[ch]||'00000')].forEach((r,j)=>{for(let b=0;b<3;b++)if(+r&(4>>b))box(x+dir*((i-s.length/2)*4+b+1)*u,y+(2-j)*u,z+dir*.03,u*.9,u*.9,.02,'#ffcf89',6);}));}

let ac=null, master=null, compressor=null, noiseBuffer=null, volume=.65, nextAlarm=0, travel=0;
function startAudio(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();compressor=ac.createDynamicsCompressor();master.gain.value=volume;compressor.threshold.value=-17;compressor.knee.value=16;compressor.ratio.value=5;compressor.attack.value=.004;compressor.release.value=.18;master.connect(compressor);compressor.connect(ac.destination);Dispatch.warm();noiseBuffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.6),ac.sampleRate);const a=noiseBuffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}if(ac.state!=='running')ac.resume().catch(()=>{});}catch(e){ac=null;master=null;}}
function voice(g,pan){if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(master);}else g.connect(master);}
function tone(a,b,d,amp,type='sine',delay=0,pan=0){if(!master||ac.state!=='running'||volume===0)return;const o=ac.createOscillator(),g=ac.createGain(),q=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(a,q);o.frequency.exponentialRampToValueAtTime(b,q+d);g.gain.setValueAtTime(.0001,q);g.gain.exponentialRampToValueAtTime(amp,q+.008);g.gain.exponentialRampToValueAtTime(.0001,q+d);o.connect(g);voice(g,pan);o.start(q);o.stop(q+d+.01);}
function grit(d,amp,hz,pan=0,delay=0){if(!master||ac.state!=='running'||volume===0)return;const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),q=ac.currentTime+delay;o.buffer=noiseBuffer;o.loop=true;o.playbackRate.value=.93+Math.random()*.14;f.type='lowpass';f.frequency.value=hz;g.gain.setValueAtTime(.0001,q);g.gain.exponentialRampToValueAtTime(amp,q+.009);g.gain.exponentialRampToValueAtTime(.0001,q+d);o.connect(f);f.connect(g);voice(g,pan);o.start(q,Math.random()*.30);o.stop(q+d+.01);}
const floorVoices={carpet:[100,.08,640,.052,0],wood:[148,.13,1600,.082,430],tile:[116,.10,3100,.10,950],metal:[93,.19,3500,.103,689],concrete:[95,.11,2100,.091,245],asphalt:[88,.095,1200,.103,0],gravel:[98,.15,3900,.11,0]};
function acousticSurface(a,b){if(approach)return 'concrete';if(hub){if(!ofloor&&!districtInterior){const street=Motion.surface(a,b);if(street)return street;}if(!ofloor&&b>5.53){if(b>18.64&&a>-5&&a<7)return 'tile';return b>=8.6&&b<=16.48?'asphalt':'concrete';}if(biz().deco.some(o=>o.k==='rug'&&o.f===ofloor&&Math.hypot(a-o.x,b-o.z)<.58))return 'carpet';if(!ofloor&&a<-2.9&&b>2.25)return 'tile';return ofloor||renovated('flooring')?'wood':'concrete';}const [u,v]=tile(a,b),m=media(u,v);return ({5:'carpet',2:'wood',7:'metal',3:'tile'})[m]||(M.theme===2&&deck===0?'gravel':'concrete');}
function spatial(p){if(!p)return [1,0,1];const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),open=ray(x,z,p.x,p.z,height,p.cy||1.35);return [1/(1+d*.19+d*d*.008)*(open?1:.41),clamp((dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(2,d),-.85,.85),open?1:.49];}
function footAudio(surface,low=false,weight=1,p=null){if(importedAudio.step&&samplePlay('step',p,(low?.16:.36)*weight))return;const [f,d,h,a,ring]=floorVoices[surface]||floorVoices.concrete,[v,pan,oc]=spatial(p),g=a*(low?.31:1)*weight*v,seed=.87+Math.random()*.26;tone(f*seed,f*.53,d,g*.69,'sine',0,pan);grit(d*.73,g,h*oc*(low?.74:1),pan);if(!low)tone(f*1.6,f*.81,.078,g*.23,"triangle",.055,pan);grit(d*.77,g*.46,h*oc*.72,pan,.046);if(ring)tone(ring*seed,ring*.89,d*1.02,g*.23,'sine',.013,pan);}
const shotVoices={cyclone:[.41,2700,99,.087],glock:[.48,3650,143,.105],usp:[.20,1680,186,.074],mp5:[.40,2860,161,.106],ak:[.63,3530,112,.178],m4:[.55,4390,135,.126],awp:[.73,3160,81,.225]};
function gunAudio(id,p){if(samplePlay(id,p,p?.role!==undefined?.70:.95)){if(!approach&&(!hub||z<5.5))grit(.12,.047*spatial(p)[0],1100,spatial(p)[1],.064);return;}const [amp,high,low,tail]=shotVoices[id]||shotVoices.glock,[v,pan,oc]=spatial(p),g=amp*v,j=.93+Math.random()*.14,exterior=hub?z>5.55&&!nearMart():M.theme===2&&deck===0;grit(.035,g,high*oc*j,pan);grit(tail,g*.61,Math.max(350,high*.38*oc),pan,.008);tone(low*j,low*.43,tail,g*.53,'sine',0,pan);grit(tail*(exterior?1.42:1.8),g*(exterior?.18:.29),high*.29*oc,pan,exterior?.102:.052);if(!p||v>.48){grit(.047,g*.11,5720,pan,.086);tone(2350*j,1690,.070,g*.062,'sine',.094,pan);}}
function grunt(p,down=false){
 const index=p?(p.streetLook??bots.indexOf(p))+1:outfit().index;
 Dispatch.local((down?'death':'damage')+(index%2?'F':'M'),p);
}
const foley={metal:[.06,3900,840,.10,.045],wood:[.14,1050,146,.14,.045],fabric:[.23,610,75,.073,.085],glass:[.10,5840,1760,.074,.052],paper:[.21,2920,170,.083,.070],pack:[.23,1830,136,.10,.096],cash:[.15,3320,628,.077,.079],snack:[.25,4400,275,.071,.092],drink:[.20,2000,421,.077,.10],gear:[.12,2580,508,.094,.036],plant:[.17,1450,230,.085,.073],safe:[.22,2760,321,.15,.069],door:[.25,980,114,.15,.14],phone:[.095,1070,377,.108,.045],switch:[.09,3350,295,.12,.056],lift:[.48,913,120,.126,.16],console:[.08,2430,581,.088,.062],ui:[.053,1530,530,.052,.019],power:[.34,1180,94,.15,.047],radio:[.23,1740,330,.12,.046],impact:[.16,3300,475,.12,.021],engine:[.59,940,83,.16,.14],horror:[.58,625,51,.16,.11],armor:[.20,1350,186,.11,.11]};
function tactile(key,p,scale=1){const [d,h,f,g,delay]=foley[key]||foley.ui,[v,pan,oc]=spatial(p),a=g*v*scale,j=.90+Math.random()*.20;grit(d*.72,a*.86,h*oc,pan);tone(f*j,Math.max(30,f*.75),d,a*.54,key==='cash'||key==='metal'?'sine':'triangle',0,pan);grit(d*.58,a*.54,h*.66*oc,pan,delay);if(['glass','metal','safe','console','phone'].includes(key))tone(f*j*1.8,f*1.3,d*.69,a*.28,'sine',delay,pan);}
function itemAudio(k,scale=1){const type=arms[k]?'metal':({rug:'fabric',sofa:'fabric',bench:'fabric',screen:'fabric',shelf:'wood',table:'wood',credenza:'wood',clock:'wood',plant:'plant',art:'glass',water:'drink',lamp:'glass',locker:'metal',board:'metal',coffee:'glass',fan:'gear',med:'pack',vest:'armor',smoke:'metal',decoy:'gear'})[k]||'pack';tactile(type,null,scale);}
function sfx(k,b){const [v,pan]=spatial(b);switch(k){case 'step':footAudio(acousticSurface(x,z),crouch||keys.has('ControlLeft')||keys.has('ControlRight'),1.17);break;case 'guard':gunAudio(({0:'glock',1:'mp5',2:'m4',3:'ak'})[b?.role],b);break;case 'hit':grunt(null);tactile('armor',null,.80);break;case 'off':if(b&&samplePlay('impact',b,.38))break;tactile(b?'impact':'power',b);break;case 'seen':tactile('radio',b,.77);tone(495,617,.065,.09*v,'sine',.091,pan);break;case 'alarm':tone(330,540,.36,.114,'triangle');tone(540,342,.4,.117,'triangle',.37);tactile('radio');break;case 'reload':if(samplePlay('reload',null,.62))break;tactile('gear');tone(460,266,.076,.095,'triangle',.056);break;case 'decoy':tactile('gear');tone(675,933,.10,.072,'sine',.08);break;case 'emp':case 'stun':tactile('power',b);tone(450,82,.19,.109,'triangle',0,pan);break;case 'core':tactile('console');tone(392,493,.16,.09,'sine',.057);break;case 'win':case 'loss':(k==='win'?[196,294,392,494]:[196,147,98]).forEach((f,i)=>tone(f,f,.38,.087,'sine',i*.105));break;default:tactile(k,b);}}
let ambience=null,bedAt=0,bedKey='',lastAudioZone='';
function ambienceTick(){if(!ac||ac.state!=='running'||volume===0||ac.currentTime<bedAt)return;bedAt=ac.currentTime+.22;const key=mode!=='play'?'quiet':survival?'horror':approach?'street':raid?.rare?'horror':hub?(nearMart()?'market':z>5.53?'street':'office'):power?'quiet':M.theme===2?'street':mi===6||mi>=9&&deck===2?'server':'office';if(key===bedKey&&ambience)return;if(ambience){const q=ac.currentTime;ambience.g.gain.setTargetAtTime(.0001,q,.17);ambience.o.stop(q+.65);ambience=null;}bedKey=key;if(key==='quiet')return;const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=noiseBuffer;o.loop=true;o.playbackRate.value=key==='street'?.76:.55;f.type='lowpass';f.frequency.value=({street:540,office:180,market:310,server:410,horror:105})[key];g.gain.value=.0001;o.connect(f);f.connect(g);g.connect(master);g.gain.setTargetAtTime(key==='street'?.066:key==='server'?.058:.041,ac.currentTime,.24);o.start();ambience={o,g};}

const dyn=gl.createBuffer(), viewbuf=gl.createBuffer(), lightsLoc=gl.getUniformLocation(prog,'spots[0]');
const cyan='#78ebdc', gold='#ffcc75', redAlert='#ff5367', T=1.65, cols=27, rows=23;
const world=(a,b)=>[(a-13)*T,(b-11)*T], tile=(a,b)=>[Math.round(a/T+13),Math.round(b/T+11)], idx=(a,b)=>b*cols+a;
const L=(a,b,c)=>[...world(a,b),c];

const opsData=[
['Take Out the Competition','Briar Motor Court','Florida, USA','hunt','Eliminate all three rival captains. Their escorts are optional. Leave through any entrance.', '#bc9f77','#586267',[.85,.70,.53],13,[[5,1,5,14,4,7,8,12],[15,2,15,15,5,8,11,12],[6,3,14,3,9,10],[7,11,13,11,8,12],[1,9,4,9,2],[16,9,19,9,18],[8,12,8,14],[12,12,12,14,13]],[[3,4,'West motel row','motel'],[17,4,'East motel row','motel'],[10,7,'Empty swimming pool','pool'],[10,13,'Vacancy office','motel']],[[3,6],[17,7],[10,5]],[],['Pool gate','Laundry alley','Vacancy drive']],
['Hold the Beat','Ghost Frequency','Osaka, Japan','hold','Hijack the broadcast from the DJ booth, then hold the dance floor against responding guards. Your progress pauses outside the zone.','#514667','#3b304f',[.72,.42,1.05],10,[[2,5,8,5,4,7],[12,5,18,5,13,16],[6,1,6,4,3],[14,1,14,4,3],[5,6,5,13,8,11],[15,6,15,13,8,11],[2,14,18,14,4,9,10,11,16],[8,2,12,2,10]],[[10,8,'Neon dance floor','stage'],[4,7,'Karaoke booths','neon'],[16,7,'Synth bar','neon'],[10,4,'DJ gantry','neon']],[],[[10,7,'Start pirate broadcast']],['Ticket doors','Backstage stairs','Bar entrance']],
['No Loose Cargo','Blue Crane Terminal','Rotterdam, Netherlands','sabotage','Destroy three controllers in any order, then use the crane cab to reroute the containers and collect the manifest at dispatch.','#6d8890','#4d646c',[.49,.82,1.0],9,[[4,1,4,5,4],[4,8,4,14,10],[8,3,8,12,8,9],[12,4,12,14,7,8,12],[16,2,16,13,5,6,8,12],[6,1,14,1,9,10],[5,15,15,15,6,10,14],[1,6,3,6,2],[5,5,7,5,6],[13,9,15,9,14],[9,10,11,10,9,11],[17,14,19,14,18]],[[2,6,'Quay lane','cargo'],[6,3,'Crane cab','crane'],[14,13,'Dispatch','cargo'],[18,8,'Reefer row','cargo']],[],[[2,3,'Blue crane controller'],[10,8,'Transfer controller'],[18,12,'Reefer controller'],[6,3,'Reroute the crane'],[14,13,'Take the manifest']],['Truck ramp','Quayside','Customs gate']],
['The Long Walk','The Sunken Riad','Marrakech, Morocco','escort','Break your crew’s smuggler out of custody in the north gallery. Stay close while they follow you to any exit.','#bd8d69','#9e7656',[1.0,.75,.43],10,[[2,4,18,4,3,6,10,14,17],[2,12,18,12,4,7,10,13,16],[6,5,6,11,6,8,10],[14,5,14,11,6,8,10],[7,1,7,3,2],[13,1,13,3,2],[5,13,5,15,14],[15,13,15,15,14],[2,7,4,7,3],[16,7,18,7,17]],[[10,8,'Fountain courtyard','fountain'],[10,2,'North gallery','riad'],[3,10,'Market arcade','riad'],[18,9,'Tile arcade','riad']],[],[[10,2,'Free the guide']],['Carriage arch','Market gate','Garden arch']],
['Whiteout Protocol','Station Nine','Svalbard, Norway','defuse','Trespass at Station Nine to save the syndicate’s stolen cargo. Isolate two coolant banks within 120 seconds. Each bank buys 12 seconds. Reset the north relay and release the shipment at the backup plant.','#a5b6c5','#798c9a',[.65,.83,1.1],10,[[7,1,7,15,3,7,11,14],[13,1,13,15,2,6,10,13],[1,6,6,6,3,6],[14,5,19,5,17],[3,8,3,10,9],[17,7,17,9,8],[8,9,12,9,9,11],[1,11,6,11,5],[14,10,19,10,15],[9,4,11,4,10],[9,12,11,12,9,11]],[[4,3,'Heat exchanger','ice'],[16,6,'Cryo lab','ice'],[10,2,'North relay','ice'],[16,13,'Backup plant','crane']],[],[[4,3,'Isolate coolant A'],[16,6,'Isolate coolant B'],[10,2,'Reset the north relay'],[17,13,'Release the shipment']],['Airlock','Snowcat ramp','Maintenance lock']],
['Sour Grapes','Vila Fantasma','Douro Valley, Portugal','hunt','Eliminate the three armed rival vintners. Circle through the vines or cut through the barrel cellar.', '#aa8b67','#695d49',[.99,.73,.46],10,[[2,4,18,4,5,9,10,11,15],[6,1,6,3,2],[14,1,14,3,2],[6,6,6,14,8,12],[14,6,14,14,8,12],[9,6,9,12,7,10],[11,6,11,12,7,10],[2,15,8,15,4,6],[12,15,18,15,14,16]],[[10,5,'Long cellar aisle','wine'],[5,10,'West vines','vine'],[15,10,'East vines','vine'],[10,2,'Press room','wine']],[[5,6],[15,6],[10,3]],[],['Tasting gate','West vines','Press court']],
['One Last Ride','Luna Refund Park','Quebec, Canada','escape','The park takings are stolen. Flip the midway override, then escape through the south Turnstile before it locks. The other doors are entry only.','#925f89','#4b4d6c',[.94,.58,1.04],10,[[2,3,13,3,4,8,10],[7,4,7,12,6,8,9,11],[13,4,13,12,5,8,9,11],[8,12,12,12,10],[3,7,6,7,5],[14,7,18,7,16],[3,11,6,11,4],[14,12,18,12,17],[3,14,8,14,5],[12,14,17,14,15]],[[10,8,'Carousel island','carousel'],[5,6,'Prize lane','arcade'],[15,10,'Bumper cars','arcade'],[10,14,'Exit midway','neon']],[],[[10,8,'Flip midway override']],['Turnstile','Prize loading gate','Ride maintenance']],
['The Quiet Ledger','Sundial Capital Annex','Dubai, UAE','sequence','Steal the board’s confidential records for a rival. Copy the corporate ledger and boardroom access key in either order, decrypt the records at the north terminal, wipe the audit log and upload from the atrium. The ledger funds one free counter-campaign at the office computer.','#92745d','#65665c',[.93,.67,.44],10,[[2,3,8,3,4,7],[12,3,18,3,14,16],[7,4,7,12,5,8,11],[13,4,13,12,5,8,11],[2,7,6,7,4],[14,9,18,9,16],[2,13,8,13,5,7],[12,13,18,13,13,16],[9,5,11,5,10],[9,11,11,11,10],[2,9,6,9,3,5],[14,7,18,7,15,17],[5,10,5,12,11]],[[10,8,'Executive atrium','dish'],[4,5,'Records archive','crane'],[16,11,'Boardroom access','crane'],[10,2,'Operations floor','neon']],[],[[4,5,'Copy corporate ledger'],[16,11,'Clone boardroom access key'],[10,2,'Decrypt the ledger'],[4,11,'Erase the audit log'],[10,8,'Upload evidence package']],['Lobby','West loading bay','Staff entrance']],
['Crash the Auction','Masquerade Exchange','Venice, Italy','intercept','Eliminate the courier before they get to the service gate, then extract. The chase starts when you enter or trip the site alert.','#a57564','#755e72',[.99,.69,.82],9,[[2,4,7,4,4,6],[14,5,18,5,16],[5,5,5,12,7,8,11],[15,6,15,13,8,11],[6,11,14,11,8,10,12],[1,13,7,13,4],[8,2,13,2,10],[13,6,13,9,8],[7,7,7,9,8],[9,14,14,14,10,12]],[[10,8,'Auction ballroom','palazzo'],[5,8,'Mask gallery','palazzo'],[15,8,'Canal arcade','canal'],[17,3,'Courier dock','canal']],[[6,8]],[],['Grand stairs','Mask arcade','Canal service gate']],
['Hostile Takeover','The Lunar Annex','Fictional Moon base','finale','Eliminate the two rival directors, then hold the reactor shutdown zone. Extract by any airlock.','#74869e','#455971',[.61,.75,1.12],10,[[5,1,5,15,4,8,12],[15,1,15,15,4,8,12],[6,4,14,4,7,10,13],[6,12,14,12,7,10,13],[7,5,7,11,6,8,10],[13,5,13,11,6,8,10],[1,6,4,6,3],[16,6,19,6,18],[1,10,4,10,3],[16,10,19,10,17],[9,14,11,14,10]],[[10,8,'Gravity reactor','reactor'],[3,8,'West airlock ring','lunar'],[17,8,'East airlock ring','lunar'],[10,2,'Command bridge','lunar']],[[3,4],[17,12]],[[10,8,'Begin reactor shutdown']],['Crew airlock','Cargo airlock','Emergency airlock']]
];
const OP_L=3,OP_U=3,OP_R=23,OP_D=19;
function opsDeck(i){const [name,site,country,mode,brief,wc,fc,tint,entry,wall,rooms,targets,nodes,entries]=opsData[i],abs=([a,b])=>[a+OP_L,b+OP_U],ls=rooms.map(([a,b,label,kind])=>({x:a+OP_L,z:b+OP_U,label,kind}));const walls=wall.map(([a,b,c,d,...g])=>[a+OP_L,b+OP_U,c+OP_L,d+OP_U,...g.map(v=>v+(a===c?OP_U:OP_L))]);const exit=abs([entry,16]),points=[...targets, ...[[2,13],[18,13],i===0?[3,8]:[2,7],[18,6],[9,2],[11,14],[9,7],[11,7],[6,15],[14,15]]];const used=new Set();const open=([a,b])=>!wall.some(([x,z,y,q,...g])=>x===y?a===x&&b>=z&&b<=q&&!g.includes(b):b===z&&a>=x&&a<=y&&!g.includes(a));const safe=p=>open(p)&&!nodes.some(([a,b])=>a===p[0]&&b===p[1]);const guards=points.slice(targets.length).filter(p=>safe(p)&&!targets.some(q=>q.join()===p.join())).slice(0,Math.min(7,3+Math.floor(i/2)));const routes=[...targets.map(p=>[abs(p)]),...guards.map((p,j)=>[abs(p),abs(guards[(j+1)%guards.length]),abs(guards[(j+2)%guards.length])])];const doors=[[...exit,0,1,0],[OP_L,OP_U+(i===8?7:9),-1,0,Math.PI/2],[OP_R,OP_U+(i===8?3:6),1,0,-Math.PI/2]].map(([a,b,dx,dz,y],j)=>({a,b,dx,dz,y,label:entries[j]}));return [{name,site,country,theme:10+i,floor:site,field:true,openRoof:['sabotage','escort'].includes(mode)||[5,6,7].includes(i),wallColor:wc,floorColor:fc,tint,bounds:[OP_L,OP_R,OP_U,OP_D],rooms:ls,walls,tasks:[[brief,...abs([1,1]),'field']],links:[],exit,doors,bonus:abs([19,2]),power:abs([1,14]),cover:[],cameras:[],routes,lights:[[10,8],[10,14],[10,3],[4,8],[16,8],[7,11]].map(p=>L(...abs(p),9.5)),nodes:nodes.map(([a,b,label],j)=>({j,label,a:a+OP_L,b:b+OP_U})),targets:targets.length}];}
let field=null;
function fieldInit(){if(!M.field){field=null;return;}const data=opsData[mi];field={mode:data[3],nodes:M.nodes.map(o=>{const [x,z]=world(o.a,o.b);return {...o,x,z,kind:'fieldNode',y:data[3]==='sabotage'?1.09:1.12};}),targets:bots.slice(0,M.targets),done:false,deadline:0,hold:0,nextWave:0,wave:0,spin:0,guide:null};field.targets.forEach((b,i)=>{b.fieldTarget=['The Broker','The Enforcer','The Fixer'][i];b.h=Math.max(b.h,mi===9?115:65);b.cool=t+.95;});if(field.mode==='intercept'){field.targets[0].fieldTarget='The Courier';field.courierPath=[[6,8],[6,6],[9,6],[11,4],[14,3],[17,3],[19,3],[20,3]].map(([a,b])=>world(a+OP_L,b+OP_U));field.courierIndex=1;}}
function fieldReady(n){if(field.lost||n.done)return false;if(field.mode==='finale'&&field.targets.some(b=>b.h))return false;const parallel={sequence:2,defuse:2,sabotage:3}[field.mode];
 if(parallel&&n.j>=parallel)return field.nodes.slice(0,n.j).every(o=>o.done);return true;}
function fieldNotice(){if(!field)return '';if(field.lost)return 'Guide lost';const s=field,alive=s.targets.filter(g=>g.h).length,n=s.nodes.filter(o=>o.done).length,timer=s.deadline?` / ${Math.max(0,Math.ceil(s.deadline-t))}s`:'';if(!s.done&&['sequence','sabotage','defuse'].includes(s.mode)){
 const label=s.mode==='sabotage'&&n<3?'Shoot cargo controllers':s.mode==='defuse'&&n<2?'Isolate coolant banks':s.mode==='sequence'&&n<2?'Copy ledger and access key':s.nodes.find(fieldReady)?.label;
 return label+' · '+n+'/'+s.nodes.length+timer;
}if(s.done)return s.mode==='escape'?'Override active / South Turnstile only'+timer:s.guide?'Escort to an exit · Guide '+Math.ceil(Math.hypot(s.guide.x-x,s.guide.z-z))+' m away':'Objective complete / Extract at a marked entrance';return ({hunt:`Take out the competition / ${alive} target${alive===1?'':'s'} left`,hold:s.holdArm?`${s.holdStatus||"Holding"} · Dance floor / ${Math.floor(s.hold)}/22s`: 'Start the broadcast at the DJ booth',escort:'Free the guide in the north gallery',escape:'Flip the override / Then run to the south Turnstile',intercept:`Stop the courier${timer}`,finale:alive?`Take out both directors / ${alive} left`:s.holdArm?`${s.holdStatus||"Holding"} · Reactor / ${Math.floor(s.hold)}/26s`:'Begin reactor shutdown'})[s.mode];}
function fieldDone(){if(field.done)return;field.done=true;task=taskList.length;sfx('core');notice(fieldNotice());}
function fieldAim(f){if(!field)return null;let best=null,grade=.62;for(const o of field.nodes){if(!fieldReady(o)||field.mode==='sabotage'&&o.j<3)continue;const a=o.x-x,b=o.z-z,d=o.y-height,r=Math.hypot(a,b,d),q=(a*f[0]+d*f[1]+b*f[2])/Math.max(.001,r);if(r<2.3&&(r<1.16||q>grade)&&ray(x,z,o.x,o.z,height,o.y)){best=o;grade=q;}}return best;}
function fieldUse(o){if(!fieldReady(o))return notice('Finish the preceding objective first.');if(field.mode==='hold'||field.mode==='finale'){o.done=true;field.holdArm=o;field.nextWave=t+.8;field.hold=0;notice('Hold the ring. Guards are responding.');return;}if(field.mode==='escort'){o.done=true;field.guide={x:o.x,z:o.z,trail:[],plan:0,fx:0,fz:1};fieldDone();return;}if(field.mode==='escape'){o.done=true;field.deadline=t+29;fieldDone();return;}if(!operation){operation={o,end:t+(field.mode==='defuse'?3.1:field.mode==='sequence'?2.6:1.45),start:t,field:true};notice('Stay by the panel.');}}
function fieldNodeDone(o){if(!field||!fieldReady(o))return;o.done=true;
 const extra=field.mode==='defuse'&&o.j<2&&field.deadline;
 if(extra)field.deadline+=12;
 notice(o.label+(extra?' / +12s':' / complete'));if(field.nodes.every(q=>q.done))fieldDone();}
function fieldExit(o){if(!field)return true;if(!field.done||field.lost)return false;if(field.mode==='escape'&&t>field.deadline)return false;if(field.mode==='escape'&&o.door?.label!==M.doors[0].label){notice('Only the south Turnstile is unlocked.');return false;}if(field.guide&&(Math.hypot(x-field.guide.x,z-field.guide.z)>3||!walkLine(x,z,field.guide.x,field.guide.z))){notice('Wait for the guide to reach you.');return false;}return true;}
function fieldExpired(){
 if(hub||raid||!field?.deadline||t<=field.deadline||(field.done&&field.mode!=='escape'))return false;
 operation=null;notice('Window missed.');finish(false);return true;
}
function fieldTick(dt){if(!field||hub||raid)return;const s=field;if(s.lost){if(t>=s.lost)finish(false);return;}if(!approach&&!s.deadline&&!s.done&&s.mode==='defuse')s.deadline=t+120;if((!approach||broadcast)&&!s.deadline&&!s.done&&s.mode==='intercept')s.deadline=t+62;if(fieldExpired())return;if(s.mode==='intercept'&&s.deadline&&!s.done&&s.targets[0].h){const c=s.targets[0],q=s.courierPath[s.courierIndex];if(!q){finish(false);return;}c.sus=0;c.state='patrol';go(c,...q,dt,2.02);if(Math.hypot(c.x-q[0],c.z-q[1])<.30)s.courierIndex++;}if(s.targets.length&&!s.targets.some(g=>g.h)&&(['hunt','intercept'].includes(s.mode))){s.deadline=0;fieldDone();}if(s.holdArm&&!s.done){const o=s.holdArm,r=4.05,close=Math.hypot(o.x-x,o.z-z)<r;const contested=bots.some(b=>b.h&&Math.hypot(b.x-o.x,b.z-o.z)<2.3&&walkLine(b.x,b.z,o.x,o.z));
 s.holdStatus=!close||!walkLine(x,z,o.x,o.z)?'Return to ring':contested?'Contested':'Holding';
 if(s.holdStatus==='Holding')s.hold+=dt;if(t>=s.nextWave&&s.wave<4){const spawn=([[2,13],[18,13],[10,2],[6,15]][s.wave++]);s.nextWave=t+5.4;const P=MissionAtlas.spawn(spawn,o),b=makeBot([P,[o.x,o.z]]);Object.assign(b,{role:1,h:33,rounds:0,burst:0,lock:0,d:0,state:'search',last:[o.x,o.z],until:t+30,waryUntil:t+30});bots.push(b);if(!broadcast){broadcast={x:o.x,z:o.z,deck,time:t};markContact(o.x,o.z,'sight');}}if(s.hold>=(s.mode==='finale'?26:22))fieldDone();}if(s.guide){
 const g=s.guide;
 const direct=walkLine(g.x,g.z,x,z);
 if(direct&&Math.hypot(g.x-x,g.z-z)<=1.1){g.trail=[];return;}
 if(direct&&g.lastMove!==0){g.trail=[];steer(g,x,z,dt*3.6);return;}
 if(t>=g.plan||!g.trail.length){
  g.trail=MissionAtlas.follow(g);g.plan=t+.38;
 }
 while(g.trail.length&&Math.hypot(g.x-g.trail[0][0],g.z-g.trail[0][1])<.11)g.trail.shift();
 const next=g.trail[0];
 if(next)steer(g,...next,dt*3.6);
 else if(direct)steer(g,x,z,dt*3.6);
}}

const opsAccent=['#ddaa66','#ef64ce','#e79751','#64b7ae','#84d3ed','#bb8160','#f5c170','#dfaf6d','#eeafbd','#73d7e9'];
const opsSky=[[.23,.21,.23],[.09,.065,.18],[.15,.24,.30],[.35,.23,.17],[.23,.32,.39],[.30,.21,.17],[.16,.10,.23],[.19,.14,.19],[.19,.13,.24],[.025,.032,.082]];
// Facades beyond the mission perimeter, in local coordinates facing the site.
const districtStyles=[
 ['stilt','#797f6c','#c4b08b','#53636a','#7b7b53',2],
 ['neon','#414d62','#e76cb3','#283645','#597cad',4],
 ['dock','#777475','#d9a755','#4b5963','#65838e',3],
 ['riad','#b97957','#dfad78','#8b5345','#589589',3],
 ['arctic','#a15643','#d7d4bd','#e0e6e7','#748f9c',2],
 ['quinta','#c9bb9b','#ded1ad','#9e5c42','#517984',3],
 ['park','#688483','#e6b974','#803c4b','#9a6759',2],
 ['desert','#9c7f64','#cab291','#656e6d','#7b9aa3',2],
 ['palazzo','#b28572','#d9c5a1','#845247','#5c8585',4],
 ['lunar','#657f95','#aab8b8','#485d73','#78c9d9',3]
];
function districtBuilding(x0,z0,face,w,d,floors,variant){
 const [kind,clad,trim,roof,glass]=districtStyles[mi],side=face%2,dir=face===0||face===3?1:-1;
 const B=(u,y,v,a,h,b,c,m=0)=>side?box(x0+dir*v,y,z0+u,b,h,a,c,m):box(x0+u,y,z0+dir*v,a,h,b,c,m);
 const stilts=kind==='stilt',raised=stilts?1.32:kind==='arctic'?.4:.05,fh=kind==='dock'?3:kind==='lunar'?2.25:2.48;
 const wallMat={stilt:2,neon:4,dock:21,riad:19,arctic:2,quinta:19,park:2,desert:19,palazzo:1,lunar:4}[kind];
 const style=variant%3, rooftop=raised+floors*fh, facade=d/2;
 if(stilts||kind==='arctic'){for(const u of [-w*.43,0,w*.43])for(const v of [-d*.42,d*.42])B(u,raised/2,v,.24,raised+.1,.24,kind==='stilt'?'#544e41':'#606d76',2);}
 B(0,raised-.06,0,w+.24,.16,d+.24,trim,wallMat);
 for(let f=0;f<floors;f++){
  const taper=style===1&&f>0?.78:style===2&&f===floors-1&&f>0?.88:1;
  const W=w*taper,D=d*taper,H=raised+f*fh, F=D/2;
  B(0,H+fh/2,0,W,fh,D,style===2&&f===0?roof:clad,wallMat);
  B(0,H+fh-.08,0,W+.22,.15,D+.2,trim,4);
  const cols=Math.max(2,Math.floor(W/(kind==='lunar'?1.9:1.5)));
  for(let j=0;j<cols;j++){
   const u=(j+.5-cols/2)*W/cols, wide=kind==='dock'||kind==='lunar', a=wide?1.06:.70,h=kind==='palazzo'||kind==='riad'?1.09:.73,Y=H+(f===0?1.38:1.35);
   B(u,Y,F+.052,a+.15,h+.12,.10,trim,4);B(u,Y,F+.113,a,h,.034,(j+f+variant)%4===0?glass:'#283b45',(j+f+variant)%4===0?6:4);
   if(!wide){B(u,Y,F+.143,.045,h,.022,trim,4);B(u,Y-.16,F+.143,a,.034,.022,trim,4);}
   if(kind==='riad'||kind==='palazzo'){B(u,Y+h*.54,F+.09,a*.7,.18,.12,trim,19);B(u,Y+h*.62,F+.114,a*.42,.06,.07,trim,19);}
   if(stilts||kind==='quinta')for(const s of [-1,1])B(u+s*(a/2+.16),Y,F+.126,.21,h+.06,.066,glass,2);
  }
  for(const s of [-1,1])for(let j=-1;j<=1;j++){B(s*(W/2+.042),H+1.38,j*D*.27,.09,.67,.62,trim,4);B(s*(W/2+.100),H+1.38,j*D*.27,.029,.55,.51,j===0?glass:'#34434a',4);}
  if((stilts&&f===0)||(kind==='palazzo'&&f===1)||(kind==='park'&&f===0)){
   B(0,H+.05,F+.57,W+.28,.16,1.25,trim,2);
   B(0,H+.84,F+1.15,W+.22,.075,.08,trim,4);
   for(let j=0;j<=8;j++)B((j/8-.5)*W,H+.44,F+1.15,.043,.78,.045,trim,4);
   if(f===0){B(0,H+2.19,F+.55,W+.43,.16,1.39,roof,wallMat);for(const s of [-1,1])B(s*W*.46,H+1.1,F+1.04,.12,2.2,.12,trim,2);}
  }
 }
 const ratio=floors===1?1:style===1?.78:style===2?.88:1,W=w*ratio,D=d*ratio;
 B(0,raised+.95,facade+.115,kind==='dock'?w*.36:.84,1.84,.13,roof,wallMat);
 if(stilts){for(let i=0;i<7;i++){const h=raised*(7-i)/7;B(0,h/2,facade+1.3+i*.26,1.05,h,.28,'#8c7959',2);}B(0,-.035,0,w+4,.05,d+5,'#3e6460',19);for(const s of [-1,1])for(let j=0;j<6;j++)B(s*(w*.56+(j%3)*.26),.17+j%3*.1,facade+.55+j*.32,.042,.36+j%3*.2,.047,'#817c44',2);}
 if(['stilt','arctic','quinta','park','dock'].includes(kind)){
   const ridge=kind==='arctic'?1.55:kind==='dock'?.76:1.13;
   for(let k=0;k<12;k++){const center=(k+.5)/12-.5,v=center*(D+.62),rise=ridge*(1-2*Math.abs(center));B(0,rooftop+rise*.5,v,W+.43,rise+.15,(D+.64)/12,roof,kind==='quinta'?7:21);}
   if(kind==='quinta'||kind==='arctic')B(W*.29,rooftop+ridge*.74,0,.42,1.52,.49,clad,1);
 }else{
   B(0,rooftop+.11,0,W+.37,.22,D+.32,roof,4);
   if(kind==='riad'||kind==='palazzo'){B(0,rooftop+.32,D/2,W+.23,.37,.19,trim,19);for(let j=-2;j<=2;j++)B(j*W*.20,rooftop+.61,D/2,.31,.23,.21,trim,19);}
   if(kind==='neon'){B(W*.43,raised+fh*.96,facade+.16,.20,fh*1.38,.14,trim,6);for(let j=0;j<5;j++)B(W*.34,raised+1+j*.35,facade+.16,.37,.07,.14,j%2?glass:trim,6);B(0,rooftop+.56,0,W*.64,.91,D*.64,roof,4);}
   if(kind==='desert'||kind==='lunar'){for(let j=0;j<6;j++)B(0,rooftop+.24+j*.24,0,W*(.56-j*.071),.26,D*(.60-j*.077),j%3?trim:roof,4);B(0,rooftop+1.99,0,.08,1.36,.08,roof,4);B(0,rooftop+2.68,0,.14,.12,.14,glass,6);}
 }
 if(kind==='park'||kind==='dock')for(let j=0;j<5;j++)B((j-2)*.71,raised+2.04,facade+.27,.58,.13,.43,j%2?glass:trim,6);
 if(kind==='lunar'){B(0,raised+.46,facade+.46,w*.83,.15,.84,roof,4);for(const s of [-1,1])B(s*w*.41,raised+.88,facade+.48,.17,1.10,.19,glass,6);}
}
function regionalDistrict(){
 const [L,R,U,D]=M.bounds,[lo,n]=world(L,U),[hi,s]=world(R,D),cx=(lo+hi)/2,cz=(n+s)/2;
 const [kind,clad,trim,roof,glass,levels]=districtStyles[mi];
 const land=['#4c6051','#434c59','#546471','#8f765d','#9baab4','#637150','#626a67','#917f6b','#59696a','#525d70'][mi];
 box(cx,-.195,cz,126,.16,116,land,19);
 // Keep the scenic facades outside the movement area.
 for(const X of [lo-8.2,hi+8.2])boundary(X,cz,.16,s-n+18.6);
 for(const Z of [n-8.8,s+8.2])boundary(cx,Z,hi-lo+17,.16);
 for(const [face,a,b] of [[0,cx,n-17],[2,cx,s+18],[3,lo-15,cz],[1,hi+15,cz]]){
  const side=face%2;
  for(let i=0;i<3;i++){
   const drift=(i-1)*11.5+(face%2?1.5:-.5),X=a+(side?0:drift),Z=b+(side?drift:0),v=i+face;
   const f=Math.max(1,levels+((v%3)-1));
   districtBuilding(X,Z,face,5.2+v%4*.91,4.1+v%3*.48,f,v);
  }
 }
 // Near silhouettes make the region visible from each exterior entry without affecting navigation.
 for(const side of [-1,1]){
  const X=cx+side*11.6,Z=s+14.1;
  if(kind==='stilt'){districtBuilding(X,Z,2,6.6,4.8,side<0?2:1,side<0?5:3);}
  else if(kind==='dock'){for(let i=0;i<4;i++){box(X+i*.76,.78+(i%2)*1.48,Z,1.48,1.46,4.1,i%2?clad:glass,21);}}
  else if(kind==='palazzo'){box(X,-.052,Z,9,.04,6,'#386b70',19);for(const k of [-1,1])box(X+k*2.9,.47,Z,.14,1.1,.14,trim,2);}
  else{box(X,.48,Z,4,.94,.61,roof,4);for(const k of [-1,1])box(X+k*1.7,1.19,Z,.15,.63,.14,trim,6);}
 }
 // Give the mission itself a distinct skyline; details do not become walkable floors.
 if(!M.openRoof){
   const typ=mi===0?'stilt':kind;
   for(const u of [-1,1]){const X=cx+u*(hi-lo)*.31,Z=s-1.1;
    if(typ==='stilt'){for(let k=0;k<7;k++){const q=(k-3)*.61,H=.19+(3-Math.abs(k-3))*.18;box(X,3.3+H/2,Z+q,7.4,H,.63,roof,21);}}
    else if(kind==='neon'){box(X,3.84,Z,5,1.1,2.5,clad,4);box(X,4.42,Z,5.1,.13,2.66,trim,6);}
    else if(kind==='riad'||kind==='palazzo'){box(X,3.50,Z,6,.46,1,trim,19);for(let k=-3;k<=3;k++)box(X+k*.82,3.86,Z,.38,.27,.58,clad,1);}
    else{box(X,3.75,Z,5.2,.94,2.5,clad,4);for(let k=-2;k<=2;k++)box(X+k*.93,3.80,Z+1.27,.62,.23,.047,glass,6);}
   }
 }
}

// Atlas art pass. Everything static is batched with the existing level mesh.
const atlas=[
 ['BRIAR MOTOR COURT','PUMP LOG','The night clerk logged a blown pump fuse. The temporary line now runs under the west boardwalk, and the office kept a room key in the cash drawer.','Boardwalk and cypress landing','Motel rooms, pool court, laundry and pump station'],
 ['GHOST FREQUENCY','SET LIST','The final set was marked as silent on the running order. The crew moved their spare patch cables from the booth to the back passage before doors opened.','Neon signal tower','Club stage, speaker banks, patch booth and service alley'],
 ['BLUE CRANE TERMINAL','CARGO RECORD','A refrigerated container was taken off its assigned rail slot. The dispatch copy has a different seal number than the one at the quay.','Blue gantry and container quay','Controller bays, stacked cargo and dispatch lanes'],
 ['THE SUNKEN RIAD','GARDEN NOTE','The courtyard water was shut off this morning. The gardener left the brass lanterns burning along the gallery so the guide could find the way back.','Lantern arcade and tiled garden','Courtyard basin, mosaic galleries and shaded alcoves'],
 ['STATION NINE','SHIFT REPORT','A snow drift closed the old instrument path. The shift team marked a new route with red stakes and put the spare thermometers beside the coolant racks.','Snow berm and instrument mast','Coolant banks, service pipes and research workstations'],
 ['VILA FANTASMA','CELLAR LEDGER','The cellar ledger has one row without a vintage. The corresponding barrels carry slate tags instead of the estate stamp.','Terraced vineyard and stone press','Trellises, barrel racks and harvest benches'],
 ['LUNA REFUND PARK','RIDE CHECK','The operator circled the last inspection box but left it unsigned. The ticket booth drawer still holds a strip of never-punched tickets.','Ferris wheel and ticket midway','Prize stalls, queue stripes and shuttered concessions'],
 ['CLOUDLINE OBSERVATORY','SKY LOG','The night observer recorded a clear sky and a second signal outside the expected band. Both relay cabinets were tagged for repeat calibration.','Telescope dome and relay field','Instrument stations, cable runs and uplink platform'],
 ['MASQUERADE EXCHANGE','LOT CARD','The last lot was withdrawn before bidding opened. A second copy of the card was printed for the service landing rather than the main hall.','Canal steps and lantern balconies','Auction cases, reception hall and service galleries'],
 ['THE LUNAR ANNEX','MAINTENANCE LOG','The habitat crew shifted two spare cells from the array to the annex. The entry log shows the delivery, but nobody signed the receiving line.','Solar farm and habitat ring','Airlock guides, coolant lines and reactor consoles']
];
const atlasGrades=[[.70,.63,.46],[.49,.39,.63],[.46,.63,.74],[.87,.64,.43],[.59,.72,.88],[.86,.68,.45],[.69,.48,.66],[.75,.60,.46],[.70,.50,.63],[.48,.59,.75]];
const atlasTone=['#d1a36a','#d061bb','#db9f58','#6fb9aa','#9bd1e1','#b88a57','#edb572','#c9a57c','#e5acbe','#7dbed5'];
const atlasLabels=[['MOTOR COURT','LAUNDRY','PUMP ROOM'],['MAIN STAGE','PATCH BAY','SERVICE'],['QUAY','DISPATCH','RAIL BAY'],['GALLERY','COURTYARD','GARDEN'],['COOLANT','LAB WING','AIRLOCK'],['PRESS ROOM','VINE ROWS','CELLAR'],['MIDWAY','PRIZE BOOTH','TICKETS'],['RELAY WEST','OBSERVATORY','RELAY EAST'],['AUCTION HALL','SERVICE','CANAL DOCK'],['AIRLOCK','REACTOR','SERVICE']];
const rgbAtlas=new Map();
function atlasTri(a,b,c,col,m=0){const [u,v,w]=b.map((x,i)=>x-a[i]),[p,q,r]=c.map((x,i)=>x-a[i]),X=v*r-w*q,Y=w*p-u*r,Z=u*q-v*p,n=Math.hypot(X,Y,Z);if(n<.00001)return;let C=rgbAtlas.get(col);if(!C){C=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255);rgbAtlas.set(col,C);}for(const P of [a,b,c])V.push(...P,X/n,Y/n,Z/n,...C,m);}
function atlasQuad(a,b,c,d,col,m=0){atlasTri(a,b,c,col,m);atlasTri(a,c,d,col,m);}
function atlasBeam(a,b,w,col,m=4){const d=b.map((v,i)=>v-a[i]),n=Math.hypot(...d);if(n===0)return;const f=d.map(x=>x/n),side=Math.hypot(f[0],f[2])>.02?[-f[2],0,f[0]]:[1,0,0],k=Math.hypot(...side),u=side.map(x=>x/k*w/2),v=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];const pts=o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>o.map((x,j)=>x+u[j]*a+v[j]*b));const A=pts(a),B=pts(b);for(let i=0;i<4;i++){const j=(i+1)%4;atlasQuad(A[j],A[i],B[i],B[j],col,m);}atlasQuad(A[0],A[1],A[2],A[3],col,m);atlasQuad(B[3],B[2],B[1],B[0],col,m);}
function atlasLathe(x,z,levels,col,m=4,N=18){const p=(i,[y,r])=>[x+Math.cos(i*2*Math.PI/N)*r,y,z+Math.sin(i*2*Math.PI/N)*r];for(let j=1;j<levels.length;j++)for(let i=0;i<N;i++)atlasQuad(p(i,levels[j-1]),p(i,levels[j]),p(i+1,levels[j]),p(i+1,levels[j-1]),col,m);}
function atlasFrame(label,x,y,z,w=1.5){box(x,y,z,w,.42,.07,'#243743',4);box(x,y-.18,z+.05,w,.025,.028,'#91adb1',6);atlasText(label,x,y,z+.043,Math.min(.047,(w-.12)/(label.length*4)));}
function atlasText(s,x,y,z,u=.047,col='#d6ddd0'){[...s].forEach((ch,i)=>[...(alphabet[ch]||'00000')].forEach((r,j)=>{for(let k=0;k<3;k++)if(r&(4>>k))box(x+((i-s.length/2)*4+k+1)*u,y+(2-j)*u,z,u*.89,u*.89,.012,col,6);}));}
function atlasPole(x,z,h,col,light=true){atlasLathe(x,z,[[.01,.18],[.16,.18],[.21,.092],[h,.054]],col,4,8);box(x,h,z,.20,.09,.22,col,4);if(light){box(x,h-.13,z,.124,.14,.145,'#edc895',6);box(x,h+.02,z,.235,.055,.24,col,4);}}
function atlasPlant(x,z,s,col,leaf='#56815b'){atlasLathe(x,z,[[.01,.23*s],[.34*s,.30*s],[.39*s,.31*s]],col,0,8);for(let j=0;j<7;j++){const a=j*2.4,r=(.16+j%3*.085)*s;atlasBeam([x,.22*s,z],[x+Math.cos(a)*r,(.61+j%4*.17)*s,z+Math.sin(a)*r],(.07+j%2*.035)*s,leaf,5);}}
function atlasShelf(x,z,color,items=0){for(const s of [-1,1])box(x+s*.58,.95,z,.085,1.86,.44,color,4);for(let j=0;j<4;j++){const y=.28+j*.45;box(x,y,z,1.21,.058,.47,color,4);for(let k=0;k<4;k++){const X=x+(k-1.5)*.253,H=.12+((j*3+k*7)%4)*.047;if(items===1){atlasLathe(X,z+.04,[[y+.032,.068],[y+.082,.079],[y+H,.054],[y+H+.05,.031],[y+H+.062,0]],['#517577','#7f5949','#a28966'][(j+k)%3],4,8);box(X,y+.106,z+.119,.08,.05,.012,'#d0b787',5);}else{box(X,y+.034+H/2,z+.012,.19,H,.29,['#5f7d79','#a78358','#6a697a','#925f53'][(k+j+items)%4],items===2?7:5);box(X,y+.085,z+.164,.11,.047,.013,'#c8baa1',5);}}}}
function atlasBarrel(x,z,y=.01,s=1){atlasLathe(x,z,[[y,0],[y,.28*s],[y+.14*s,.34*s],[y+.61*s,.34*s],[y+.79*s,.27*s],[y+.79*s,0]],'#886348',2,12);for(const h of [.12,.34,.64])atlasLathe(x,z,[[y+h*s,.346*s],[y+(h+.039)*s,.346*s]],'#42494b',4,12);}
function atlasMosaic(x,z,w,d,kind){const col=kind===8?['#ab7890','#c5a588','#4c555d','#ceb7a9']:['#b9a07c','#478284','#dfbd80','#626b5d'];for(let j=0;j<10;j++)for(let i=0;i<16;i++){const X=x+w*(i/16-.47),Z=z+d*(j/10-.45),c=col[(i%4===0||j%4===0)?2:(i+j)%2];box(X,.016,Z,w*.058,.018,d*.092,c,19);if((i+j)%4===0)atlasQuad([X-.12,.027,Z],[X,.027,Z+.12],[X+.12,.027,Z],[X,.027,Z-.12],col[3],6);}}
function atlasArch(x,y,z,r,col){const P=(a,s,k)=>[x+Math.cos(a)*s,y+Math.sin(a)*s,z+k];for(let j=0;j<16;j++){const a=j*Math.PI/16,b=(j+1)*Math.PI/16,k=j%3===0?'#e1c292':col;atlasQuad(P(a,r,.13),P(a,r+.19,.13),P(b,r+.19,.13),P(b,r,.13),k,19);atlasQuad(P(b,r,-.13),P(b,r+.19,-.13),P(a,r+.19,-.13),P(a,r,-.13),k,19);atlasQuad(P(a,r,-.13),P(a,r,.13),P(b,r,.13),P(b,r,-.13),col,19);}for(const d of [-1,1]){box(x+d*(r+.085),y*.5,z,.18,y,.26,col,19);box(x+d*(r+.085),.1,z,.29,.2,.39,col,19);}}
function atlasSiteSigns(){const A=atlasTone[mi];for(const o of M.doors){const [X,Z]=world(o.a,o.b),w=o.dx?1.82:3.28,n=V.length;atlasFrame(o.dx?o.label.toUpperCase():atlas[mi][0],0,3.02,0,w);for(let j=n;j<V.length;j+=10){const u=V[j],v=V[j+2],nx=V[j+3],nz=V[j+5];if(o.dx){V[j]=X+o.dx*(.94+v);V[j+2]=Z-o.dx*u;V[j+3]=o.dx*nz;V[j+5]=-o.dx*nx;}else{V[j]=X+u;V[j+2]=Z+.97+v;}}for(const k of [-1,1]){if(o.dx)box(X+o.dx*.96,2.55,Z+k*.80,.065,.048,.26,A,6);else box(X+k*.80,2.55,Z+.96,.26,.048,.065,A,6);}}}
function atlasTerrain(){atlasSiteSigns();const [l,r,u,d]=M.bounds,[lo,n]=world(l,u),[hi,s]=world(r,d),c=(lo+hi)/2,back=n-22,front=s+18,A=atlasTone[mi];
 // Stage three depth bands: use close edge lights, a district landmark, and a distant silhouette.
 for(let i=0;i<19;i++){const X=lo+i*(hi-lo)/18;box(X,-.052,s+9.2,.62,.02,.092,A,4);if(i%3===1)atlasPole(X,s+8.8,2.45,'#445458');}
 for(const X of [lo-9,hi+9])for(let i=0;i<6;i++)atlasPole(X,n+i*(s-n)/5,2.34,'#556061',i%2===0);
 if(mi===0){
  box(c,-.059,front+2,61,.021,13,'#356763',19);for(let i=0;i<27;i++){const X=c-24+(i*11%47),Z=front-3+i%7*.6;box(X,-.041,Z,.9+(i%3)*.7,.012,.06,'#507c72',6);if(i%2)atlasPlant(X,Z+2,.9,'#536753','#69754e');}
  for(let i=0;i<37;i++){const X=c-6+i*.31;box(X,.28,front-.6,.302,.12,2.2,i%3?'#826c50':'#998462',2);if(i%5===0)for(const q of [-1,1])box(X,.48,front-.6+q*1.08,.15,.95,.16,'#685948',2);}
  for(const q of [-1,1]){box(c-.42,.92,front-.6+q*1.08,11.7,.105,.094,'#a8976e',2);for(let i=0;i<7;i++){const X=c+q*(17+(i*7)%16),Z=back+(i*11)%12;atlasLathe(X,Z,[[0,.46],[.7,.28],[4+i%4*.49,.12]],'#52614c',2,7);for(let k=0;k<4;k++){box(X+Math.sin(k*2)*.71,3.2+i%4*.49+k*.34,Z+Math.cos(k*2)*.73,2.35,.59,1.78,k%2?'#4b694d':'#586e51',5);}}}
  const start=V.length;atlasFrame('BRIAR LANDING',c,2.0,front-2.35,3);for(let i=start;i<V.length;i+=10){V[i]=2*c-V[i];V[i+2]=2*(front-2.35)-V[i+2];V[i+3]*=-1;V[i+5]*=-1;}
 }else if(mi===1){
  const X=c+5,Z=front+7;box(X,8,Z,4.3,16,4.2,'#3e4565',4);for(let j=0;j<10;j++){const y=2+j*1.34;box(X,y,Z-2.14,3.87,.085,.09,j%2?A:'#67bfd9',6);for(let k=-2;k<=2;k++)box(X+k*.71,y+.49,Z-2.14,.41,.63,.06,(k+j)%3?'#3e607a':'#a168b3',6);}
  for(const q of [-1,1]){atlasBeam([X+q*1.8,12,Z-2.27],[X+q*1.8,17,Z-2.27],.1,A,6);for(let j=0;j<9;j++){const T=c+q*15,z=front-3.0-j*.21;box(T+q*j*.17,2.84+j*.08,z,1.2,.21,.75,j%2?'#4792a2':'#ba64ad',6);}}
  for(let i=0;i<9;i++){const X=lo+i*3.7;box(X,-.035,s+9.8,.9,.014,2.6,i%3?'#68738b':'#777080',4);}
 }else if(mi===2){
  box(c,-.059,front+8,76,.023,15,'#42677b',19);box(c,1.26,front+8,18,2.54,4.3,'#4b5d68',4);box(c,2.86,front+8,15.3,.63,4.85,'#998262',4);box(c+5,4.19,front+8,4.8,2.1,3.05,'#899894',4);
  for(let i=0;i<8;i++)box(c-6+i*1.6,2.04,front+5.82,.35,.16,.062,A,6);
  for(const X of [c-13,c+10]){const Z=front+2;for(const q of [-1,1]){atlasBeam([X+q*2.3,0,Z],[X+q*.92,9.2,Z],.33,'#496e8e');atlasBeam([X+q*2.3,0,Z+2],[X+q*.92,9.2,Z],.14,'#7391a2');}atlasBeam([X-4,9.2,Z],[X+5,9.2,Z],.31,'#6384a1');for(let k=-4;k<5;k++)atlasBeam([X+k,9.15,Z],[X+k+.7,10.3,Z],.12,'#9eabac');atlasBeam([X+3.7,9.1,Z],[X+3.7,5.2,Z],.05,'#778990');box(X+3.7,5.14,Z,.26,.25,.31,A,6);}
 }else if(mi===3){
  for(let i=0;i<5;i++){const X=c-8+i*4;atlasArch(X,2,front-2,1.28,'#ba916e');atlasPlant(X-1.7,front-2.42,1.35,'#a06c54','#6e8259');atlasPole(X,front-2.2,2.63,'#67544b');}
  atlasMosaic(c,front-1,18,6,3);for(const X of [c-17,c+16]){box(X,3.95,front+7,3.2,7.9,3.1,'#b18365',19);box(X,8.08,front+7,3.4,.29,3.4,'#d4ab89',19);for(let j=0;j<5;j++)box(X+(j-2)*.57,8.43,front+5.48,.31,.41,.34,'#b88567',19);}
 }else if(mi===4){
  for(let i=0;i<15;i++){const X=c-21+i*3.1,Z=front+1+(i%3)*2;atlasLathe(X,Z,[[.01,0],[.015,2.8],[.15+i%4*.15,1.3],[.58+i%4*.25,0]],i%2?'#a0b2bf':'#bdcbd0',19,9);atlasPole(X,front-2,1.3,'#a35f51',i%3===0);}
  for(let j=0;j<8;j++){const X=c-42+j*12,Z=front+22+j%3*4,H=8+j%4*3;for(let k=0;k<5;k++)atlasTri([X-10,0,Z-k],[X+k*.9-2,H-k*.65,Z+1+k],[X+9,0,Z+k],j%2?'#687b8b':'#85919a',19);}
  atlasBeam([c,.1,front],[c,10.4,front],.16,'#be8473');for(let j=0;j<5;j++){atlasBeam([c-1,8+j*.41,front],[c+1,8+j*.41,front],.072,'#cad7dc');}box(c,10.51,front,.17,.20,.17,'#fa8d78',6);
 }else if(mi===5){
  for(let j=0;j<6;j++){const y=j*.34,z0=front-3+j*2;box(c,y-.17,z0,55,.34,2.1,'#6e6957',1);box(c,y+.016,z0,55,.041,2.0,'#6b7650',19);for(let i=0;i<19;i++){const X=c-25+i*2.74;box(X,y+.53,z0,.071,1.03,.079,'#886f56',2);for(let k=0;k<3;k++)box(X+(k-1)*.53,y+.52+k*.15,z0,.93,.27,.43,k%2?'#777d53':'#657c53',5);}box(c,y+.723,z0,52,.025,.034,'#838172',4);}
  for(let i=0;i<5;i++)atlasBarrel(c-5+i*.73,front-3.9,.015,.91);
 }else if(mi===6){
  const X=c+4,Z=front+6,Y=7.4,R=5.25;for(const q of [-1,1])atlasBeam([X+q*3.1,0,Z],[X,Y,Z],.27,'#8b6571');for(let j=0;j<24;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12,p=[X+R*Math.cos(a),Y+R*Math.sin(a),Z],next=[X+R*Math.cos(b),Y+R*Math.sin(b),Z];atlasBeam(p,next,.115,j%2?A:'#b4798e',6);if(j%2===0){atlasBeam([X,Y,Z],p,.045,'#627782');box(p[0],p[1]-.41,Z,.64,.62,.57,j%4?'#b17480':'#6f9d9b',4);box(p[0],p[1]-.4,Z-.30,.43,.26,.03,A,6);}}
  box(X,Y,Z,.66,.66,.43,'#eed39a',6);for(let i=0;i<6;i++){const X=c-18+i*2.35;atlasPole(X,front-2,2.3,'#7d5868');box(X,2.52,front-2,1.84,.16,.86,i%2?'#b77999':'#9a985c',5);}
 }else if(mi===7){
  const X=c+4,Z=front+2;atlasLathe(X,Z,[[0,4.6],[3.2,4.6],[4,4.29],[5.4,3.51],[6.33,2.3],[6.71,.94],[6.8,0]],'#879b9b',4,30);atlasLathe(X,Z,[[3.05,4.64],[3.22,4.64]],'#b2b5a2',4,30);box(X,4.55,Z-3.74,1.4,2.52,.062,'#425a65',4);box(X,4.52,Z-3.79,.071,2.66,.09,A,6);for(let j=0;j<6;j++){const X=c-24+j*8;atlasLathe(X,front+10,[[.01,0],[.02,2.8],[1+j%3,1.15],[1.7+j%3,0]],'#8d785f',19,7);}
 }else if(mi===8){
  box(c,-.058,front-2,88,.018,7.8,'#3c6875',19);for(let i=0;i<35;i++){const X=c-26+i*1.56;box(X,-.042,front-3+(i%7)*.45,.68+i%4*.36,.008,.042,i%2?'#66767b':'#507985',6);if(i%3===0)atlasPole(X,front-5,1.30,'#956f5d',false);}
  for(const X of [c-11,c+11]){const Z=front-2;for(let i=0;i<11;i++){const h=(5-Math.abs(i-5))*.108;box(X,h/2,Z+(i-5)*.47,2.45,h+.15,.48,'#9c9189',19);for(const q of [-1,1]){box(X+q*1.16,h+.38,Z+(i-5)*.47,.079,.82,.088,'#5d5965',4);box(X+q*1.16,h+.78,Z+(i-5)*.47,.10,.081,.49,'#877d83',4);}}}
 }else{
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){const X=c-12+i*5.7,Z=front-1+j*4.4;atlasBeam([X,0,Z],[X,1.85,Z],.10,'#8a99a8');for(let a=0;a<4;a++)for(let b=0;b<2;b++){const u=X+(a-1.5)*.73,v=Z+(b-.5)*.72,y=1.64+b*.40;atlasQuad([u-.35,y-.19,v-.35],[u-.35,y+.19,v+.35],[u+.35,y+.19,v+.35],[u+.35,y-.19,v-.35],(a+b)%2?'#395b80':'#4779a1',6);}atlasBeam([X-1.53,1.39,Z-.72],[X+1.53,1.39,Z-.72],.06,'#a5bac4');}
  const X=c-10,Z=front+12;atlasLathe(X,Z,[[0,3.5],[1.9,3.5],[3.8,3],[5.2,1.5],[5.8,0]],'#7a8aa0',4,28);atlasLathe(X,Z,[[1.29,3.54],[1.40,3.54]],'#75c8da',6,28);
  for(let i=0;i<100;i++)box(c-61+(i*73%121),9+(i*41%24),front+26+(i%3)*7,.055+i%3*.028,.063,.048,i%3?'#647892':'#b3c7d9',6);
 }
}
const atlasArchivePoint={kind:'atlasArchive',x:0,y:2.01,z:-5.31,label:'Read the field archive'};
const atlasLightsPoint={kind:'atlasLights',x:.91,y:1.22,z:-5.18,label:'Switch the briefing wall lights'};
let atlasNote=null;
function atlasFlags(){return profile.atlasFlags && typeof profile.atlasFlags==='object'?profile.atlasFlags:(profile.atlasFlags={});}
function atlasNotesPanel(){const marks=atlasFlags(),count=atlas.filter((_,i)=>marks[i]===true).length;panel('CORSONES CONSULTING / OPERATIONS','Field Archive',`<p>${count} of ${atlas.length} field notes recovered. The notes are optional and do not change mission objectives.</p><div class="atlas-files">${atlas.map((row,i)=>`<details ${marks[i]===true?'':'class="unread"'}><summary>${missions[i].site} <span>${marks[i]===true?'FILED':'UNRECOVERED'}</span></summary><p>${missions[i].country} &middot; ${row[3]}</p><p>${row[4]}.</p>${marks[i]===true?`<p><strong>${row[1]}</strong><br>${row[2]}</p>`:'<p>Look for a small amber document holder inside the site.</p>'}</details>`).join('')}</div>`,[['Back to office',play]]);}
function atlasRead(){if(devRun){return notice(atlas[mi][2]);}const flags=atlasFlags();const found=flags[mi]===true;flags[mi]=true;save();if(!found)tactile('switch');notice((found?'':'Filed in office archive: ')+atlas[mi][2]);}
function atlasAim(){if(!atlasNote||approach||hub||!M.field)return null;const f=base()[2],dx=atlasNote.x-x,dy=atlasNote.y-height,dz=atlasNote.z-z,D=Math.hypot(dx,dy,dz);return D<1.82&&D>.04&&(dx*f[0]+dy*f[1]+dz*f[2])/D>.955&&clearShot(x,z,atlasNote.x,atlasNote.z,height,atlasNote.y)?atlasNote:null;}
function atlasNoteBox(X,Z){box(X,1.02,Z,.42,.27,.11,'#534d3e',4);box(X,1.02,Z+.064,.335,.213,.02,'#b78550',6);for(let i=0;i<3;i++)box(X-.02,1.08-i*.052,Z+.080,.225-i*.032,.018,.012,'#e1be86',6);}
function atlasWallPositions(a,b,used){for(const t of [0,-1,1,-2,2])for(const j of [0,-1,1,-2,2]){const U=a+t,Q=b+j;if(U<=M.bounds[0]||U>=M.bounds[1]||Q<=M.bounds[2]||Q>=M.bounds[3]||ord(U,Q)==='#'||ord(U,Q-1)!=='#')continue;const key=U+':'+Q;if(used.has(key))continue;const [X,Z]=world(U,Q),F=Z-T/2+.27;if(sol.some(o=>!o.boundary&&X+.63>o.l&&X-.63<o.r&&F+.24>o.f&&F-.24<o.k))continue;if(M.nodes.some(n=>Math.hypot(U-n.a,Q-n.b)<1.45))continue;used.add(key);return [X,F];}return null;}
// Each site has its own overhead silhouette and matching floor inlay.
function contractRoom(X,Z,A){
 const light=power?4:6,metal='#374454',warm='#ffda94';
 const hue=['#ffe2ab','#7de9fd','#ffc454','#ffe09a','#c7fbff','#ffbb78','#ff6e69','#c1caff','#ffdaae','#7ce6fd'][mi];
 if([0,3,5,8].includes(mi)){
  const n=[6,0,0,8,0,5,0,0,12][mi];
  const rug=['#733b36','','','#225654','','#572d43','','','#562e50'][mi];
  box(X,.006,Z,1.46,.008,1.46,rug,19);
  box(X,2.88,Z,.048,.42,.048,metal,4);
  atlasLathe(X,Z,[[2.73,.045],[2.65,.28],[2.53,.24],[2.5,.025]],hue,light,n);
  for(let i=0;i<n;i++){
   const pt=(j,r,y)=>[X+r*Math.cos(j*2*Math.PI/n),y,Z+r*Math.sin(j*2*Math.PI/n)];
   atlasBeam(pt(i,.49,.017),pt(i+1,.49,.017),.018,A,4);
   atlasBeam(pt(i,.26,2.64),pt(i+.5,.08,2.49),.022,metal,4);
   if(mi===8)atlasBeam(pt(i,.23,2.58),pt(i,.23,2.4),.034,warm,light);
  }
 }else if(mi===1||mi===6||mi===7){
  for(const r of [.32,.61]){
   atlasLathe(X,Z,[[2.81,r],[2.79,r+.042],[2.73,r+.042],[2.72,r]],r>.5?hue:A,light,mi===1?4:16);
   atlasLathe(X,Z,[[.021,r],[.021,r+.037]],A,light,mi===1?4:16);
  }
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4;
   box(X+.61*Math.cos(a),2.705,Z+.61*Math.sin(a),.074,.069,.074,j%2?hue:warm,light);
  }
 }else{
  box(X,2.86,Z,1.56,.12,1.24,metal,4);
  for(const s of [-1,1]){
   box(X,2.785,Z+s*.49,1.42,.054,.11,hue,light);
   box(X+s*.675,.018,Z,.095,.01,1.42,A,4);
  }
  for(let i=-3;i<=3;i++){
   box(X+i*.17,2.77,Z,.064,.083,.71,'#858e96',4);
   box(X,.018,Z+i*.14,.83,.012,.061,metal,4);
  }
 }
}
function atlasInterior(){atlasNote=null;const A=atlasTone[mi],used=new Set();
 for(let i=0;i<M.rooms.length;i++){const r=M.rooms[i],[X,Z]=world(r.x,r.z),p=atlasWallPositions(r.x,r.z,used);if(ord(r.x,r.z)!=='#'){
  contractRoom(X,Z,A);
  for(const q of [-1,1]){box(X+q*.55,.012,Z, .035,.014,1.08,A,19);box(X,.012,Z+q*.54,1.1,.014,.035,A,19);}
  if(i===0||i===2){for(let k=-2;k<=2;k++)box(X+k*.14,.017,Z-.36,.09,.013,.12,A,4);}
 }
 if(!p)continue;const [px,pz]=p;
 atlasFrame(atlasLabels[mi][i%3],px,2.17,pz-.15,1.27);
 const cls=r.kind;
 if(['motel','wine','palazzo','riad'].includes(cls)){
   atlasShelf(px,pz,'#786651',mi===5||mi===3?1:0);if(cls==='motel'){box(px,1.88,pz,.86,.026,.43,'#8c836b',5);for(let k=0;k<3;k++)box(px-.3+k*.27,1.94,pz,.22,.095,.28,k%2?'#a59780':'#817b69',5);}
 }else if(['neon','stage','arcade','carousel'].includes(cls)){
   box(px,.76,pz,1.17,1.48,.46,'#443e55',4);for(let k=0;k<3;k++){const Z=pz+.24,Y=.4+k*.39;box(px,Y,Z,1.04,.32,.028,'#625974',7);for(let j=0;j<7;j++)box(px-.43+j*.144,Y+.06,Z+.025,.080,.027,.013,j%3?A:'#71a8ba',6);if(k===1)for(let j=0;j<5;j++)box(px-.4+j*.20,Y-.07,Z+.03,.052,.052,.026,'#ada78e',4);}
 }else if(['cargo','crane','ice','lunar','reactor','dish'].includes(cls)){
   box(px,.65,pz,1.18,1.29,.46,mi===4?'#6b8392':'#576d76',4);for(let k=0;k<3;k++){const X=px+(k-1)*.355;box(X,.64,pz+.24,.30,.98,.048,'#6e8286',21);box(X,.92,pz+.273,.16,.14,.014,A,6);for(let j=0;j<3;j++)box(X,.43+j*.078,pz+.27,.21,.024,.018,'#46545a',4);}
 }else{atlasPlant(px-.45,pz,.66,mi===5?'#806d54':'#84675e');atlasPlant(px+.44,pz,.55,'#7d7d66');box(px,.24,pz,1.21,.12,.45,'#7f8071',19);}
 // Place against a wall; the furniture fits in the wall-side third of a tile.
 if(!atlasNote&&!blocked(px,pz+1.54,.29)&&!inYard(px,pz+1.54)&&clearShot(px,pz+1.54,px,pz+.36,1.55,1.02)){atlasNote={kind:'atlasNote',label:'Read '+atlas[mi][1].toLowerCase(),x:px,y:1.02,z:pz+.36};atlasNoteBox(px,pz+.30);}
 }
 if(!atlasNote){const opts=M.rooms.map(r=>world(r.x,r.z));const [X,Z]=opts.find(([a,b])=>!blocked(a,b,.33))||world(M.bounds[0]+2,M.bounds[2]+2);atlasNote={kind:'atlasNote',label:'Read '+atlas[mi][1].toLowerCase(),x:X,y:.48,z:Z+.1};box(X,.24,Z,.39,.47,.25,'#5d594d',4);box(X,.483,Z,.245,.025,.178,A,6);}
 const [L,R,U,D]=M.bounds;
 for(let b=U;b<=D;b++)for(let a=L;a<=R;a++){
  const [X,Z]=world(a,b);if(ord(a,b)==='#')continue;
  const h=(a*29+b*47+mi*23)%137;
  if(h%9===0){for(let q=0;q<3;q++){const u=(h%7-3)*.071+q*.074;box(X+u,.009+q*.0008,Z+.23-q*.089,.2+q*.035,.009,.026+q*.021,mi===4?'#a5b7c3':mi===9?'#526577':'#6c6859',19);}}
  if(ord(a,b-1)==='#'&&h%6===0){box(X,.33,Z-T/2+.024,T*.97,.063,.048,A,4);box(X,2.51,Z-T/2+.035,T*.97,.09,.067,'#50636a',4);if(h%2){box(X,2.22,Z-T/2+.094,.38,.16,.12,'#535e58',4);box(X,2.20,Z-T/2+.159,.30,.039,.031,A,6);}}
 }
 const center=world(L+10,U+8);
 if(mi===3||mi===8)atlasMosaic(center[0],center[1]+.12,5.2,3.55,mi);
 if(mi===0){for(const q of [-1,1])for(let i=0;i<4;i++){const [X,Z]=world(L+10+q*4,U+3+i*2);if(ord(L+10+q*4,U+3+i*2)==='#')continue;box(X,.025,Z,.66,.032,.43,'#678484',3);for(let j=0;j<4;j++)box(X-.25+j*.163,.033,Z,.018,.016,.33,'#9b8d72',19);}}
 if(mi===2||mi===4||mi===7||mi===9){for(const q of [-1,1]){const [X,Z]=world(L+10+q*2,U+8);for(let j=-4;j<=4;j++){const v=Z+j*.84;if(ord(...tile(X,v))!=='#')box(X,.023,v,.034,.025,.79,A,4);}}}
 if(mi===5){for(const a of [L+5,L+15])for(const j of [-1,0,1]){const [X,Z]=world(a,U+5+j*3);if(!blocked(X+.7,Z,.20))atlasBarrel(X+.7,Z,.012,.58);}}
 if(mi===6){for(let i=0;i<12;i++){const X=center[0]-2.64+i*.48;box(X,.018,center[1]+3.54,.29,.013,.078,i%2?A:'#e0c9ab',6);}}
}
function atlasOffice(){const off=profile.atlasDim===true,glow=off?'#425355':'#8fc2b4',warm='#e3c39b',wall='#3c5055';
 for(const X of ofloor?[-3.9,-1.95,0,1.95,3.9]:[0]){box(X,1.37,-5.369,1.90,2.64,.047,ofloor?'#626f6e':'#4d6063',19);box(X+.94,1.37,-5.337,.037,2.64,.038,'#34464d',4);}
 for(const y of [.28,2.52,2.89])box(ofloor?0:-1.61,y,-5.328,ofloor?9.54:6.25,.046,.042,y===2.89?glow:'#81948c',y===2.89?6:4);atlasText(ofloor?'OPERATIONS SECOND FLOOR':'CORSONES CONSULTING',ofloor?0:-.26,2.724,-5.312,ofloor?.053:.046,'#e5c489');
 box(0,1.965,-5.286,1.92,.99,.094,'#796951',2);box(0,1.965,-5.225,1.84,.87,.036,'#33474d',4);atlasText('FIELD ARCHIVE',0,2.266,-5.199,.033,warm);
 const marks=atlasFlags();for(let i=0;i<atlas.length;i++){const X=(i%5-2)*.355,Y=1.72+Math.floor(i/5)*.27;box(X,Y,-5.193,.318,.185,.025,marks[i]===true?'#849b83':'#51636a',5);box(X-.121,Y+.053,-5.174,.032,.031,.012,marks[i]===true?warm:glow,6);for(let j=0;j<3;j++)box(X+.01,Y+.038-j*.037,-5.171,.195-j*.026,.012,.008,'#b0a28a',4);}
 box(.91,1.22,-5.273,.31,.19,.095,wall,4);box(.91,1.22,-5.213,.18,.061,.024,glow,6);
 for(const X of [-3.15,3.15]){box(X,2.93,-2,1.31,.14,.46,'#3e4d50',4);box(X,2.85,-2,1.13,.03,.31,off?'#788b8b':warm,6);box(X,2.87,1.9,1.21,.12,.34,'#3e4d50',4);box(X,2.802,1.9,1.01,.013,.24,off?'#788b8b':warm,6);}
 if(!ofloor){
  for(const X of [-1.6,1.6]){box(X,.012,-2.87,.043,.017,1.65,glow,4);for(let j=0;j<6;j++)box(X,.015,-2.23-j*.27,.09,.019,.08,'#9a9078',19);}
  atlasOfficeExtra(glow,warm,false);

 } else {
  for(let j=0;j<5;j++){const X=-2.8+j*1.4;box(X,.017,-1.45,1.36,.023,4.12,j%2?'#526866':'#596f70',5);}
  for(const x of [-3.9,3.9]){atlasShelf(x,-4.98,'#657a79',x===3.9?2:0);atlasPlant(x,4.85,.85,'#7c7260');
   sol.push({l:x-.62,r:x+.62,f:-5.22,k:-4.74,v:0,t:1.88},{l:x-.25,r:x+.25,f:4.6,k:5.1,v:0,t:.47});}
  // Clear-glass-free planning table; collision is explicit and matches its footprint.
  table(2.22,-.73,2.13,1.08,'#817464');box(2.22,.850,-.73,1.64,.024,.86,'#435b63',19);
  for(let j=0;j<9;j++){box(1.6+j*.149,.867,-.78,.108,.011,.55,(j%3)?'#777d69':glow,6);box(1.64+j*.142,.877,-.88+j%4*.095,.077,.009,.055,warm,6);}
  for(const x of [1.68,2.75]){chair(x,.21,1);chair(x,-1.66,-1);}
  atlasFrame('PLANNING',2.83,2.23,-5.201,1.45);atlasFrame('RECORDS',-2.83,2.23,-5.201,1.45);atlasOfficeExtra(glow,warm,true);
 }
}
function atlasOfficeExtra(glow,warm,up){
 const west=-4.84,east=4.84;
 if(up){
  box(west,1.78,-.90,.055,1.54,3.48,'#5c5145',2);box(west+.038,1.78,-.90,.026,1.37,3.33,'#344f58',4);
  for(let i=0;i<12;i++)box(west+.055,1.78,-2.38+i*.265,.012,1.24,.012,'#4d6470',6);
  for(let i=0;i<6;i++)box(west+.058,1.18+i*.236,-.90,.012,.012,3.13,'#4d6470',6);
  const pins=[[1.92,1.87],[.38,2.17],[.16,2.12],[.01,1.98],[.22,2.30],[.49,2.06],[1.75,2.13],[1.82,1.38],[.14,2.05],[-1.17,1.53]];
  for(let i=0;i<pins.length;i++){const [z0,Y]=pins[i];const Z=-1.05+z0*.62;box(west+.07,Y,Z,.029,.046,.052,atlasFlags()[i]?warm:atlasTone[i],6);atlasBeam([west+.061,Y,Z],[west+.062,1.42,-.48],.009,'#809385',4);}
  for(const [i,Z] of [-2.9,-1.1,.7,2.5].entries()){box(east,1.69,Z,.061,.76,1.09,'#677e7e',4);box(east-.045,1.69,Z,.026,.63,.96,'#405759',4);for(let n=0;n<5;n++)box(east-.066,1.46+n*.10,Z+(n%2)*.062,.018,.026,.64-n*.054,n===i?glow:'#70847b',6);}
 }else{
  box(.95,.023,6.03,2.18,.026,.63,'#465e5c',5);for(let j=0;j<9;j++)box(.05+j*.224,.042,6.03,.036,.012,.57,'#788879',5);

  for(let j=0;j<3;j++){const Z=-4.25+j*.65;box(west,2.72,Z,.102,.12,.55,'#4d6262',4);box(west+.055,2.669,Z,.043,.019,.47,warm,6);}
 }
}
const atlasAudioTimes=[4.5,1.8,5.2,3.6,5.4,5.9,5.4,3.8,4.9,4.6];
let atlasAudioAt=0;
function atlasSound(){if(!ac||ac.state!=='running'||volume===0||mode!=='play'||hub||survival||!M.field||ac.currentTime<atlasAudioAt)return;
 atlasAudioAt=ac.currentTime+atlasAudioTimes[mi]+Math.random()*1.7;
 const [X,Z]=world(OP_L+10,OP_U+(approach?15:8)),[v,p]=spatial({x:X,z:Z,cy:1.27}),m=Math.max(.00014,(approach?.027:.019)*v),pan=p;
 if(mi===0){if(approach){tone(1060,1330,.14,m*.72,'sine',0,pan);tone(1200,1020,.13,m*.57,'sine',.22,pan);}else grit(.43,m,590,pan);}
 else if(mi===1){for(let i=0;i<3;i++)tone(68,52,.21,m*(i===0?1:.62),'sine',i*.32,pan);}
 else if(mi===2){grit(.31,m,720,pan);tone(205,170,.19,m*.56,'triangle',.37,pan);}
 else if(mi===3){grit(.61,m*.71,1580,pan);tone(423,309,.18,m*.40,'sine',.3,pan);}
 else if(mi===4){grit(1.08,m*(approach?1.31:.83),approach?740:420,pan);}
 else if(mi===5){tone(170,137,.19,m*.68,'triangle',0,pan);grit(.40,m*.58,700,pan,.22);}
 else if(mi===6){[392,494,523].forEach((f,i)=>tone(f,f*.996,.34,m*.78,'sine',i*.21,pan));}
 else if(mi===7){tone(815,619,.12,m*.70,'sine',0,pan);tone(680,671,.22,m*.68,'sine',.22,pan);}
 else if(mi===8){grit(.82,m*.70,950,pan);tone(313,291,.43,m*.47,'sine',.28,pan);}
 else if(!approach){tone(75,66,.74,m,'sine',0,pan);tone(350,315,.18,m*.56,'sine',.49,pan);}
}
function atlasMotion(){if(hub||!M.field)return;const [L,R,U,D]=M.bounds,[lo,n]=world(L,U),[hi,s]=world(R,D),A=atlasTone[mi],inside=!approach;
 if(!inside&&mi===4){for(let i=0;i<42;i++){const u=x+(i*3.917%15-7.5),z0=z+(i*7.819%15-7.5),Y=3.36-((t*.56+i*.341)%3.35);box(u+Math.sin(Y+i)*.44,Y,z0,.031,.032,.034,i%4?'#b6c6cf':'#e2e7e5',6);}}
 else if(!inside&&(mi===0||mi===8)){for(let i=0;i<18;i++){const Z=s+15.2+i%4*.49,X=lo+i*(hi-lo)/17;box(X+Math.sin(t*.9+i)*.55,-.025,Z,.24+.73*Math.abs(Math.sin(t*.71+i)),.009,.034,mi===0?'#658985':'#688992',6);}}
 else if(inside&&(mi===1||mi===7||mi===9)){const [x0,z0]=world(L+10,U+8);for(let j=0;j<7;j++){const X=x0+(j-3)*.34,Y=2.72+.035*Math.sin(t*3+j);box(X,Y,z0,.14,.032,.065,Math.floor(t*3+j)%4?A:'#d5d5ca',6);}}
 else if(inside&&mi===3){const [X,Z]=world(L+10,U+8);for(let j=0;j<11;j++){const a=j*2.4,R=.24+.15*Math.sin(t*2+j),Y=.47+((j*.133+t*.44)%1)*.37;box(X+Math.cos(a)*R,Y,Z+Math.sin(a)*R,.016,.048,.016,'#7fb9b2',6);}}
 else if(!inside&&mi===6){const X=(lo+hi)/2+4,Z=s+24;for(let j=0;j<12;j++){const a=j*Math.PI/6,Y=7.4+5.25*Math.sin(a);box(X+5.25*Math.cos(a),Y,Z-.12,.10,.10,.09,Math.floor(t*4-j)%3===0?'#fff0b9':A,6);}}
}

function opsArchitecture(){MissionAtlas.trim();const ac=opsAccent[mi],P=(a,b)=>world(a+OP_L,b+OP_U),B=(a,b,y,w,h,d,c,m=0,solid=false)=>box(...[P(a,b)[0],y,P(a,b)[1],w,h,d,c,m,solid]);const rim=(a,b,w,d,c,y=.022)=>{const [X,Z]=P(a,b);for(const k of [-1,1]){box(X+k*w/2,y,Z,.045,.035,d,c,6);box(X,y,Z+k*d/2,w,.035,.045,c,6);}};const pillar=(a,b,c,hh=2.9)=>{B(a,b,hh/2,.35,hh,.35,c,2,true);B(a,b,hh-.11,.48,.11,.48,ac,6);};const crate=(a,b,c,w=1.12,d=.96)=>{B(a,b,.43,w,.85,d,c,2,true);B(a,b,.82,w+.015,.049,d+.02,ac,4);};
 for(const [a,b] of [[1,1],[19,1],[1,15],[19,15]]){const [X,Z]=P(a,b);box(X,2.55,Z,.14,3.1,.14,M.wallColor,4);box(X,2.36,Z,.42,.084,.39,ac,6);}
 for(const o of M.doors){const [X,Z]=world(o.a,o.b);box(X,2.51,Z,o.dx?.15:1.52,.093,o.dx?1.52:.15,ac,6);if(!o.dx)sign(o.label.toUpperCase(),X,2.76,Z+.26,1);}
 if(mi===0){rim(10,7.4,8.7,5.2,'#83a8a5');B(10,7.4,.01,8.6,.020,5.13,'#35676d',3);for(const [a,b] of [[7.3,7],[12.7,8],[3,11],[17,11]]){B(a,b,.29,1.85,.55,.67,'#7e7770',5,true);B(a,b,.585,1.86,.08,.69,'#b1a493',5);}for(const a of [2.2,17.8])for(let b=2;b<=12;b+=2.4){B(a,b,2.24,.83,.14,.07,ac,6);B(a,b,.44,1.28,.86,.66,'#796a57',2,true);}B(11.7,14,1.45,2.05,2.8,.18,'#495a60',0,true);const [X,Z]=P(11.7,14);sign('VACANCY',X,2.01,Z-.121,-1);}
 if(mi===1){for(let i=0;i<8;i++)for(let j=0;j<5;j++)B(6.5+i,7.7+j,.014,T*.83,.026,T*.83,(i+j)%3===0?'#a25ca6':(i+j)%3===1?'#675abf':'#3d859b',0);rim(10,9.7,12.1,6.8,'#c580ea');for(const a of [4,16])for(const b of [3.5,7.3,12.1]){B(a,b,.43,1.59,.80,.59,'#654561',5,true);B(a,b,.82,1.64,.09,.62,'#ad5fb5',4);}for(const a of [7,13]){pillar(a,4,'#484c65');B(a,6,2.68,.12,.105,7.7,'#80d2f3',6);}B(10,5.9,1.2,2.27,.22,.57,'#363948',4,true);}
 if([2,4,7].includes(mi)){
  for(const o of M.nodes){
   const a=o.a-OP_L,b=o.b-OP_U;
   rim(a,b,1.84,1.84,ac,.034);
   if(mi===2)for(let i=-3;i<=3;i++)B(a+i*.136,b+.54,.029,.135,.034,.22,i%2?'#e3ac40':'#233542',4);
   if(mi===4)for(const u of [-.39,.39])B(a+u,b,2.79,.092,.1,1.88,'#93dcff',6);
   if(mi===7)for(let i=0;i<3;i++)B(a,b,2.82+i*.068,1.46-i*.24,.035,.52,ac,6);
  }
 }
 if(mi===2){for(const [a,b,c] of [[4,2.4,'#52819c'],[4,11.7,'#52819c'],[8,6,'#9b6954'],[12,10,'#8c6e59'],[16,10,'#648856']]){B(a,b,2.31,1.24,.17,2.37,c,4);for(let n=-4;n<=4;n++)B(a+.66,b+n*.211,1.31,.038,2.31,.048,c,4);}for(const [a,b] of [[2,11],[6,7],[10,13],[18,9]])crate(a,b,'#7b7258');for(const a of [5.3,7])B(a,2.2,2.38,.18,4.64,.21,'#dbac59',4,true);B(6.2,2.2,4.62,4.32,.20,.23,'#dbac59',4);for(const a of [2,6,10,14,18])for(let b=2;b<16;b+=1.7)B(a+.46,b,.01,.046,.022,.84,'#dca75a',0);}
 if(mi===3){rim(10,8,8.9,7.7,'#dfbc81');B(10,8,.16,2.53,.29,2.53,'#5d9e97',3,true);B(10,8,.33,2.16,.036,2.16,'#4a9fa8',6);B(10,8,.62,.25,.66,.25,'#d0b488',3);for(const a of [5.0,15])for(const b of [5,11]){pillar(a,b,'#c29c78',2.6);B(a,b,2.50,.68,.13,.68,'#caa875',3);}for(const [a,b] of [[3,3],[17,5],[3,13],[17,13]]){B(a,b,.31,.52,.61,.52,'#ad7054',2,true);B(a,b,.80,.44,.51,.46,'#63896a',5);}for(const a of [7,13])B(a,8,.023,1.2,.045,1.8,'#b48a64',3);}
 if(mi===4){for(const [a,b] of [[5.5,3],[4.8,8],[16,7],[16,12],[8.8,5],[11.8,13.5]]){B(a,b,.55,.94,1.06,.99,'#7192a1',4,true);B(a,b,1.16,.89,.218,.94,'#addcde',0);B(a,b,1.286,.23,.045,.27,ac,6);}for(const a of [8.2,11.8])B(a,8,2.78,.075,.066,10.3,'#b8e3ec',6);for(let a=1;a<20;a+=.48)B(a,14.5,.012,.214,.024,.26,'#cad9dd',0);}
 if(mi===5){for(const a of [2.6,7.8,12.2,17.4])for(const b of [2.9,6.7,10.6,13.8]){B(a,b,.38,.71,.74,.72,'#745344',2,true);B(a,b,.37,.031,.75,.75,'#b08863',4);B(a,b,.696,.735,.065,.735,'#a5805d',2);}for(const a of [4.55,15.45])for(const b of [5.1,9.2,13.55])B(a,b,.64,2.46,.62,.21,'#54684a',5,true);for(const b of [3,7,11])B(10,b,2.73,2.95,.10,.19,'#906b53',2);rim(10,8.4,3.7,15,'#c5a06d');}
 if(mi===6){rim(10,8,8.4,7.8,'#c374bf');for(let n=0;n<12;n++){const a=n*Math.PI/6;B(10+2.2*Math.cos(a),8+1.78*Math.sin(a),2.66,.28,.13,.28,n%2?'#ed8cba':'#ffd085',6);}B(10,7.35,1.65,.43,3.18,.43,'#ac77aa',4,true);B(10,7.6,2.76,4.6,.16,.19,'#d1a4be',4);for(const [a,b] of [[4.65,5],[15,9],[6,13],[15,3.1]]){B(a,b,.62,1.25,1.24,.85,'#765e9a',4,true);B(a,b,1.28,1.17,.15,.88,'#eaaea5',6);}for(let i=0;i<8;i++)B(9.5+i%2,12+i*.36,.02,.22,.026,.33,'#ffd18d',6);}
 if(mi===7){for(const [a,b] of [[3,4],[16.7,11],[5,12],[15,4.3]])crate(a,b,'#9b856d');B(10,7.1,1.05,.79,2.08,.77,'#899493',4,true);for(let n=0;n<12;n++){const a=n*Math.PI/6;B(10+1.72*Math.cos(a),7.1+1.42*Math.sin(a),2.57,.53,.14,.50,'#a6ada3',4);B(10+.94*Math.cos(a),7.1+.79*Math.sin(a),2.35,.51,.112,.49,'#c0b6a4',4);}B(10,7.1,2.3,1.76,.16,1.71,'#a6ada3',4);rim(10,8,6.0,6.0,'#aa9169');}
 if(mi===8){rim(10,8,8.3,7.3,'#d5af99');for(const a of [4.1,15.9])for(const b of [6.1,10]){pillar(a,b,'#b48778');B(a,b,.42,.80,.08,.83,'#d3a685',4);}for(const a of [8.1,11.9])for(const b of [7.1,9.6])B(a,b,.43,.95,.80,.66,'#79566c',5,true);for(const b of [4,8,12]){B(10,b,2.69,.13,.65,.13,'#d0a160',4);B(10,b,2.34,.95,.12,.95,'#c19876',4);for(const d of [-1,1])B(10+d*.38,b,2.39,.12,.19,.12,'#eed3ac',6);}B(19,8,.014,2.62,.027,8.7,'#427781',0);}
 if(mi===9){for(let j=0;j<12;j++){const a=j*Math.PI/6;const A=10+3.7*Math.cos(a),D=8+3.35*Math.sin(a);B(A,D,2.67,.38,.11,.38,j%3?'#71bdde':'#e2d4ed',6);B(10+2.05*Math.cos(a),8+1.86*Math.sin(a),.022,.44,.025,.43,'#68b4db',6);}B(10,7.28,1.45,.95,2.55,.77,'#6688a2',4,true);for(let y=.42;y<2.4;y+=.28)B(10,7.28,y,1.03,.07,.84,'#8bd8e8',6);for(const [a,b] of [[3,5],[17,10],[7,14],[13,2]]){B(a,b,.42,1.16,.83,.90,'#526c85',4,true);B(a,b,.87,.71,.11,.68,'#85aec8',4);}}
}
function opsMesh(){if(!field||hub)return;const color=opsAccent[mi];for(const n of field.nodes){if(n.done&&field.mode!=='sabotage')continue;const Y=n.done?.34:.53;box(n.x,Y,n.z,.59,n.done?.65:1.06,.53,n.done?'#43484a':'#38535c',4);if(!n.done){box(n.x,1.061,n.z,.54,.10,.47,fieldReady(n)?color:'#475052',6);if(field.mode==='sabotage'&&n.j<3){box(n.x,1.13,n.z,.23,.12,.22,'#ed886b',6);box(n.x,1.30,n.z,.055,.31,.055,color,6);}}}if(mi===6){const [X,Z]=world(13,11);for(let j=0;j<8;j++){const a=t*.58+j*Math.PI/4;box(X+2.25*Math.cos(a),1.48+.17*Math.sin(t*2+j),Z+1.97*Math.sin(a),.31,.25,.32,j%2?'#ed8cba':'#ffd085',6);}}if(mi===9){const [X,Z]=world(13,10.28);for(let j=0;j<6;j++){const a=t*.91+j*Math.PI/3;box(X+.84*Math.sin(a),1.52+.4*Math.sin(t+j),Z+.84*Math.cos(a),.09,.09,.09,'#a4e7ff',6);}}if(field.holdArm&&!field.done){const {x:X,z:Z}=field.holdArm;for(let j=0;j<32;j++){const a=j*Math.PI/16;box(X+4.02*Math.cos(a),.037,Z+4.02*Math.sin(a),.13,.041,.13,color,6);}}for(const b of field.targets)if(b.h){box(b.x,1.23,b.z,.56,.14,.32,'#a45e56',0);box(b.x,2.09+.056*Math.sin(t*5),b.z,.12,.11,.12,'#ffab81',6);}if(field.guide||field.mode==='escort'&&!field.done){const g=field.guide||field.nodes[0];const cloth={bodyKey:g,jacket:['guide','Guide','#c59b61'],pants:['field','Pants','#5d6774'],shoes:['boot','Boots','#3d4846'],hat:['none','No hat','#443d39'],accessory:['none','No accessory','#999999'],hands:['plain','Hands','#b28670']};avatarRig(g.x,g.z,0,Math.atan2(g.fx||0,-(g.fz||1)),field.guide&&Math.hypot(x-g.x,z-g.z)>1.4?'walk':'idle',t,cloth);}}

const missions=opsData.map(([name,site,country,mode,brief],i)=>({name,site,country,mode,brief,theme:10+i,fee:[450,650,1650,1100,2350,1750,2050,3800,2900,3500][i],floors:[[site]],clue:'Optional intel secured. Bonus awarded on extraction.'}));
function decksFor(i){return opsDeck(i);}
const roles=[{name:'Sentry',hp:85,react:.46,range:9,spd:2.25,burst:1,gap:.94,color:'#526b76',damage:.80},{name:'Scout',hp:70,react:.69,range:12,spd:3.15,burst:2,gap:.80,color:'#74825e',damage:.68},{name:'Response',hp:110,react:.43,range:10,spd:2.68,burst:3,gap:.79,color:'#475976',damage:1},{name:'Heavy',hp:160,react:.31,range:9,spd:1.85,burst:2,gap:.79,color:'#786356',damage:1.22}];
let deck=0,decks=[],taskList=[],floorBots=[],floorCams=[],floorPower=[],floorSecurity=[],floorIntel=[],operation=null,transferUntil=0,radio=null,hitTime=0,impact=null;
const themes=[{wall:'#a39a88',floor:'#567172',m:5,props:'#80664f'},{wall:'#79949f',floor:'#9eaeae',m:7,props:'#537687'},{wall:'#8b766e',floor:'#646779',m:0,props:'#897057'},{wall:'#879194',floor:'#697d82',m:3,props:'#82918b'}];
let mi=0,M=missions[0],model=0,difficulty='standard',scores={},cells=0,grid=[],bots=[],cameras=[],bolts=[],objectives=[],power=false,task=0,bonus=false,hp=100,ammo=5,reserve=20,reload=0,decoy=null,t=0,flash=0,lastShot=-10,walking=0,alarm=false,shots=0,disabled=0,alerts=0,seenPeak=0,noteUntil=0,beam=null,crouch=false,showMap=false,exposure=0,noise=0,floorNoise=1,airDue=0,recoil=0,alarmTime=0,session=false;

const arms={glock:{name:'Glock-18',kind:'PISTOL',price:0,mag:20,pack:40,rate:.24,damage:38,range:15,spread:.026,auto:false,noise:14,reward:300},usp:{name:'USP-S',kind:'SUPPRESSED PISTOL',price:500,mag:12,pack:36,rate:.32,damage:48,range:18,spread:.017,auto:false,noise:3.2,reward:300},mp5:{name:'MP5-SD',kind:'SUPPRESSED SMG',price:1500,mag:30,pack:60,rate:.10,damage:36,range:19,spread:.032,auto:true,noise:5.5,reward:500},ak:{name:'AK-47',kind:'RIFLE',price:2700,mag:30,pack:60,rate:.118,damage:58,range:25,spread:.022,auto:true,noise:20,reward:300},m4:{name:'M4A1-S',kind:'SUPPRESSED RIFLE',price:2900,mag:20,pack:60,rate:.12,damage:54,range:25,spread:.016,auto:true,noise:6.5,reward:300},awp:{name:'AWP',kind:'PRECISION RIFLE',price:4750,mag:5,pack:15,rate:1.06,damage:150,range:36,spread:.009,auto:false,noise:24,reward:100}};
const kits={ghost:{quiet:1,speed:1}};
const upgrades=[{name:'Leaky sublet',price:0,desc:'Cracked windows, a leak bucket, a worn desk, and a cramped washroom.'},{name:'Workshop',price:1700,desc:'Repaired windows, cleaned washroom, better lighting, and 20% quicker reloads.'},{name:'Operations suite',price:3800,desc:'Planning screens, a conference area, and 25% faster terminal jobs. Keeps the workshop perk.'}];
for(const [id,price] of Object.entries({glock:420,usp:550,mp5:1390,ak:2400,m4:2950,awp:4200}))arms[id].price=price;
const fresh=()=>({bank:800,next:0,clears:0,loss:0,office:0,owned:['glock','usp'],business:null,bar:['usp','smoke','decoy',null,null],vault:[],vaultCash:0,cart:{},raidDone:0,vaultFound:false});
let hub=false,contact=null,contactAt=-99,searchNote=false,loadout={side:'usp',primary:null},kit=kits.ghost;

let profile=fresh(), replaying=false, armor=0, smokeCount=0, smoke=null, payout=0, mag={}, stock={}, trigger=false, scoped=false, broadcast=null, combatAt=0, aimSpread=0;
const dollars=n=>'$'+Math.round(n).toLocaleString('en-US');
function load(cloud){try{const v=cloud||JSON.parse(localStorage.getItem('corsones-safehouse-v1')||'null');if(v&&Number.isInteger(v.next)&&v.next>=0&&v.next<=missions.length&&Number.isFinite(v.bank)){profile={...fresh(),...v};scores=v.scores||{};if(!v.bar){const q=v.classes?.[v.active];profile.bar=[q?.side||'usp',q?.primary||null,'smoke','decoy',null];profile.raidDone=Math.floor(profile.next/2);if(v.owned?.includes('glock')&&!profile.bar.includes('glock')){profile.bar[4]='glock';}if(v.owned)for(const k of v.owned)if(arms[k]&&!profile.bar.includes(k)&&!biz().inventory.includes(k))biz().inventory.push(k);}}}catch(e){}}
function save(){if(devRun||survival)return;Careers.save({...profile,scores});}
function selected(){return arms[held()]?held():null;}
const upgraded=id=>survival?.city&&survival.forged?.[id]?2:1;
function weapon(){
 const id=selected(),w=arms[id]||arms.glock,kit=survival?.city&&survival.forged?.[id];
 if(!kit)return w;
 return {...w,damage:w.damage*2,rate:w.rate*(kit.includes(3)?.85:1),spread:w.spread*(kit.includes(1)?.6:1),kickScale:kit.includes(2)?.55:1};
}
function inSmoke(a,b,c,d){if(!smoke)return false;const dx=c-a,dz=d-b,u=clamp(((smoke.x-a)*dx+(smoke.z-b)*dz)/Math.max(.001,dx*dx+dz*dz),0,1);return Math.hypot(a+dx*u-smoke.x,b+dz*u-smoke.z)<2.25;}
function skin(){const W=128,a=new Uint8Array(W*W*3);for(let y=0;y<W;y++)for(let x=0;x<W;x++){const h=((x*1837+y*32633+x*y*131)^(x*733+y*147))&255, band=Math.sin(x*Math.PI/8)*Math.cos(y*Math.PI/16);const c=clamp(223+h*.105+band*9+(h<14?-29:0),0,255);a.set([c,c,c],(x+y*W)*3);}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,W,W,0,gl.RGB,gl.UNSIGNED_BYTE,a);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(un.detail,0);}

function makeGrid(){grid=Array.from({length:rows},(_,b)=>Array.from({length:cols},(_,a)=>a===0||b===0||a===cols-1||b===rows-1?'#':'.'));if(M.bounds){const [l,r,u,d]=M.bounds;for(let b=1;b<rows-1;b++)for(let a=1;a<cols-1;a++)if(a<l||a>r||b<u||b>d)grid[b][a]='#';}for(const [x1,z1,x2,z2,...gaps] of M.walls){if(x1===x2){for(let b=z1;b<=z2;b++)if(!gaps.includes(b))grid[b][x1]='#';}else for(let a=x1;a<=x2;a++)if(!gaps.includes(a))grid[z1][a]='#';}for(const [a,b] of [...M.tasks.map(v=>[v[1],v[2]]),M.exit,M.bonus,M.power,...(M.doors||[]).map(o=>[o.a,o.b]),...M.links].filter(Boolean))grid[b][a]='.';}
const ord=(a,b)=>grid[b]?.[a]||'#';
function media(a,b){if(M.field)return [0,0,7,3,4,2,0,0,3,7][mi];a-=4;b-=3;if(M.theme===0)return a<6||a>12?5:2;if(M.theme===1)return (a>=7&&a<=11)||b<5?7:5;if(M.theme===2)return b<7||a>=13?7:0;return a>6&&a<12?3:5;}
function lampTint(){if(M.field)return opsAccent[mi];return ['#ffcf93','#a7efff','#aba9ff','#ffd3bf'][M.theme];}

const landmarkNames=[['Records office'],['Loading archive'],['Freight yard','Packing workshop'],['Reception lobby','Server hall','Executive vault']];
function siteDetails(){const accent=['#8f9d80','#af946d','#ba9b58','#818da6'][M.theme],label=M.floor;for(const [at,o] of objectives.entries()){const {x:X,z:Z}=o;if(o.kind==='lift'){for(const side of [-1,1]){box(X+side*.60,2.54,Z,.07,.20,.09,'#53656a',4);box(X+side*.63,.014,Z,.045,.02,1.25,accent,4);}box(X,2.52,Z,1.22,.095,.10,'#566d72',4);}else if(o.kind==='exit'){box(X,2.57,Z,.42,.084,.083,'#90cbb3',6);for(const side of [-1,1])box(X+side*.70,.017,Z,.04,.02,1.02,accent,4);}else if(o.k>=0){box(X,.018,Z,.97,.023,.90,'#526568',4);box(X,.032,Z+.49,.85,.015,.039,accent,6);if(o.kind==='relay'){box(X-.33,1.08,Z,.09,.22,.31,'#6e8379',4);}else if(o.kind==='key'){box(X+.18,1.18,Z-.18,.18,.014,.132,'#cfc6a3',5);}else if(o.kind==='core'){for(let j=0;j<4;j++)box(X-.24+j*.15,1.24,Z-.19,.081,.06,.07,j===2?gold:'#6a8f90',6);}}}
for(let a=1;a<cols-1;a++)for(let b=1;b<rows-1;b++){if(ord(a,b)==='#')continue;const [X,Z]=world(a,b),north=ord(a,b-1)==='#',west=ord(a-1,b)==='#';if(north){box(X,.105,Z-T/2+.032,T,.15,.058,mi===2?'#5f6560':'#67736d',4);if((a*3+b*7)%13===0){const face=Z-T/2+.058;if(mi===0){box(X,1.73,face,.66,.46,.043,'#666c5e',4);box(X,1.73,face+.031,.60,.40,.023,'#b2aa92',5);for(let i=0;i<3;i++)box(X-.19+i*.19,1.71+(i%2)*.04,face+.051,.105,.21,.013,'#c6c0a3',0);}else if(mi===1||mi===2){box(X,2.13,face,.77,.16,.055,accent,4);for(let i=0;i<6;i++)box(X-.30+i*.12,2.13,face+.035,.045,.115,.02,'#4d5855',4);}else{box(X,1.78,face,1.05,.69,.069,'#48545d',8);box(X,1.78,face+.043,.93,.57,.02,deck===1?'#44676d':'#879e9b',4);}}}if(west)box(X-T/2+.033,.10,Z,.055,.14,T,'#65716d',4);if(mi===2&&deck===0&&b>=8&&(a===6||a===12))box(X,.015,Z,.045,.012,T*.87,'#ada169',4);}
const first=objectives.find(o=>o.k>=0);if(first){const [a,b]=tile(first.x,first.z);if(ord(a,b-1)==='#')sign(label.toUpperCase(),first.x,2.24,first.z-T*.5+.036);}}

function wallBreaker(o){const [X,Z]=world(...M.power),a=X-T/2+.13;o.x=a+.16;o.z=Z;const light=floorPower[deck],security=floorSecurity[deck];box(a,1.40,Z,.24,.79,.64,'#58696a',4);box(a+.129,1.4,Z,.033,.67,.55,'#384c50',4);box(a+.155,1.47,Z,.034,.32,.44,'#263a40',8);for(let i=0;i<3;i++){box(a+.19,1.61-i*.14,Z+.05,.043,.073,.22,'#adab91',4);box(a+.212,1.61-i*.14,Z-.13,.025,.05,.054,i===0?(light?'#c47d60':'#83d5a1'):i===1?(security?'#c47d60':'#83d5a1'):'#83b9ce',6);}box(a,2.37,Z+.03,.061,1.17,.062,'#697a79',4);box(a+.15,1.23,Z,.042,.088,.19,'#d4b37a',6);}
function breakerPanel(){tactile('switch',null,.68);const d=deck,lights=floorPower[d],cams=floorSecurity[d];panel('SITE UTILITIES / FLOOR '+(d+1),'Breaker cabinet','<p>Switch circuits independently. This cabinet controls this floor only.</p><p><b>Overhead lights:</b> '+(lights?'OFF · emergency markers remain on':'ON')+'<br><b>Security cameras:</b> '+(cams?'OFFLINE':'ONLINE')+'<br><b>Emergency supply:</b> ON · lifts, extraction and contract terminals stay usable.</p>',[[lights?'Restore overhead lights':'Cut overhead lights',()=>{power=floorPower[d]=!lights;build();sfx('off');breakerPanel();}],[cams?'Restore cameras':'Cut camera circuit',()=>{floorSecurity[d]=!cams;if(!cams)for(const c of cameras)c.sus=0;build();sfx('off');breakerPanel();}],['Close cabinet',()=>play()]]);}

const floorUse=[['copy','payroll'],['claims','binders'],['archive','archive'],['freight','dispatch'],['freight','dispatch'],['claims','lab'],['utility','server','server'],['claims','finance','legal'],['lobby','finance','archive','boardroom'],['lobby','finance','server','boardroom','vault']];
function roomProp(type,X,Z,i){const B=(dx,y,dz,w,h,l,c,m=4)=>box(X+dx,y,Z+dz,w,h,l,c,m);const paper='#c5bba1',metal='#687876',body='#546360',green='#71928c';if(['freight','dispatch','archive','binders','server','utility','vault'].includes(type)){B(0,.38,0,.69,.72,.53,body);B(0,.76,0,.72,.052,.57,metal);if(type==='freight'){for(let j=0;j<3;j++)B(-.26+j*.26,.071,0,.085,.13,.62,'#846d50',2);B(0,.91,0,.64,.27,.49,'#a68a61',2);B(0,.93,.258,.09,.22,.011,paper);B(.17,.97,.27,.085,.08,.012,metal);}else if(type==='server'||type==='utility'||type==='vault'){B(0,1.09,0,.63,.86,.49,type==='vault'?'#62686a':'#384d58');for(let k=0;k<6;k++){B(0,.80+k*.108,.25,.55,.068,.038,metal);B(.20,.80+k*.108,.277,.052,.029,.015,k%3?green:'#b69666',6);}if(type==='vault'){B(0,1.16,.29,.26,.25,.041,'#596764');B(.07,1.16,.32,.072,.035,.057,'#a4a69a');}}else{for(let j=0;j<4;j++){B(-.24+j*.15,1,0,.11,.43,.34,j%2?'#756c58':'#9a9078',2);B(-.24+j*.15,1.047,.178,.072,.092,.012,paper);}B(0,1.22,0,.71,.043,.55,metal);}}else{B(0,.79,0,.77,.09,.58,type==='lab'?'#b4bcb1':'#826a4a',2);for(const d of [-1,1])B(d*.30,.37,0,.065,.74,.42,metal);if(type==='lab'){B(-.15,.95,0,.23,.24,.30,'#728f89');B(-.15,1.10,0,.071,.09,.13,'#435649');for(let j=0;j<3;j++){B(.071+j*.079,.91,.11,.048,.14,.049,['#82a5a4','#a1a67b','#b69373'][j],6);B(.071+j*.079,.991,.11,.053,.027,.054,metal);}}else if(type==='copy'){B(0,.94,0,.53,.24,.39,'#a3a695');B(.05,1.074,.02,.45,.04,.33,body);B(0,.875,.244,.43,.025,.12,paper);B(.23,1.106,-.05,.09,.022,.08,green,6);}else if(type==='lobby'||type==='boardroom'){B(-.19,1.05,-.08,.16,.42,.16,'#9f9072');B(-.19,1.27,-.08,.26,.141,.25,'#729376',5);B(.16,.855,.08,.22,.041,.18,paper);}else{B(-.08,1.06,-.11,.44,.29,.091,'#34464a');B(-.08,1.066,-.053,.36,.207,.013,green,6);for(let j=0;j<3;j++)B(-.10,1.00+j*.047,-.041,.23-j*.02,.012,.009,'#bdd0b1',6);B(-.08,.86,.13,.32,.039,.12,metal);B(.27,.87,.08,.12,.045,.20,i%2?'#887955':paper);}}}
function roomDetails(){const used=new Set();for(const [j,r] of M.rooms.entries()){const [X,Z]=world(r.x,r.z);if(ord(r.x,r.z)==='#')continue;box(X,.014,Z,1.68,.024,1.38,M.theme===0?'#647c72':'#657a85',4);lamp(X,Z,2.3);const key=r.x+':'+r.z;if(used.has(key)||objectives.some(o=>Math.hypot(o.x-X,o.z-Z)<1.25)||blocked(X,Z,.45))continue;used.add(key);const wall=[[-1,0],[1,0],[0,-1],[0,1]].find(([a,b])=>ord(r.x+a,r.z+b)==='#');const type=mi===0&&j>1?'payroll':floorUse[mi][deck]||floorUse[mi][j%2]||floorUse[mi][0];const [a,b]=wall||[0,0];roomProp(type,X+a*.35,Z+b*.35,j);if(ord(r.x,r.z-1)==='#')sign(r.label.toUpperCase().slice(0,17),X,2.18,Z-T*.5+.036);}}
function officeDressing(u){
 // Keep the annex arch, street entrance and bedroom threshold open.
 for(const a of [-5,5]){
  if(a>0&&!renovated('wing'))continue;
  box(a,2.86,0,.26,.47,a<0?1.65:2.65,'#35464b',4);
  box(a,2.61,0,.28,.034,1.39,'#ffdea2',6);
 }
 box(.66,.026,2.51,1.67,.012,4.84,'#35505a',19);
 for(const side of [-1,1])box(.66+side*.74,.035,2.51,.024,.007,4.72,'#bd9f68',4);
 workshopMesh();
 if(!renovated('wing')){
  box(4.84,1.69,.06,.1,1.15,2.2,'#24363c',4);
  for(let j=0;j<11;j++){
   const h=.14+((j*7)%9)*.077;
   box(4.77,1.22+h/2,-.78+j*.17,.06,h,.14,u?'#83c6ad':'#ac9d76',4);
  }
 }
}

function build(){makeGrid();V=[];sol=[];const theme=M.field?{wall:M.wallColor,floor:M.floorColor,m:0,props:M.wallColor}:themes[M.theme];for(let b=0;b<rows;b++)for(let a=0;a<cols;a++){const [X,Z]=world(a,b);if(!deck&&M.doors&&(a<M.bounds[0]||a>M.bounds[1]||b<M.bounds[2]||b>M.bounds[3]))continue;if(ord(a,b)==='#'){box(X,1.55,Z,T,3.1,T,M.field&&mi===2?['#526d82','#907054','#647966','#807272'][Math.abs(a+b%3)%4]:theme.wall,M.field?60+[2,5,5,3,5,3,2,5,3,5][mi]:M.theme===2?1:0,true);box(X,.21,Z,T+.014,.17,T+.014,'#3e515b',4);continue;}const mat=media(a,b),col=M.field?theme.floor:mat===5?'#4b6567':mat===7?'#798c95':mat===2?'#957254':theme.floor;floor(X,Z,T,T,M.field?60+[1,4,0,1,1,4,0,1,4,5][mi]:mat,col);if(M.field?!M.openRoof:M.theme!==2||deck>0||b<10)box(X,3.21,Z,T,.18,T,M.field?M.wallColor:'#657178',M.field?0:7);if((a*13+b*7)%17===0){box(X,.007,Z,.59,.013,.49,'#455760',4);for(let i=-2;i<=2;i++)box(X+i*.086,.018,Z,.031,.006,.35,'#293843',4);}if((a*5+b*13)%21===1){for(let k=0;k<3;k++)box(X+k*.07,.012,Z-k*.09,.07,.019,.11,'#77817a',5);}}
 for(const [a,b] of M.cover){const [X,Z]=world(a,b);if(theme.m===5){table(X,Z,1.22,.73);box(X,.59,Z-.34,1.14,1.18,.085,'#6c756a',5,true);chair(X+.31,Z+.59,1);box(X,.99,Z-.15,.54,.27,.11,'#455359',4);box(X,.99,Z-.082,.44,.18,.015,'#53978e',6);box(X-.36,.88,Z+.19,.20,.065,.19,'#998966',5);}else if(M.theme===1){box(X,.95,Z,1.16,1.9,.82,'#384c57',7,true);for(let j=0;j<7;j++){box(X,.39+j*.21,Z+.429,1.09,.145,.027,'#637985',4);box(X+.34,.39+j*.21,Z+.451,.095,.03,.021,j%3?cyan:gold,6);}}else{box(X,.55,Z,1.11,1.10,.95,theme.props,M.theme===2?2:7,true);for(const d of [-1,1]){box(X+d*.37,.57,Z+.48,.088,.94,.028,'#d79857',4);box(X+d*.37,1.109,Z,.088,.018,.95,'#d79857',4);}box(X,.71,Z+.49,.27,.16,.022,'#dfc184',5);}}
 for(let a=1;a<cols-1;a++)for(let b=1;b<rows-1;b++){if(ord(a,b)==='#'||(a*7+b*19)%16!==0)continue;const [X,Z]=world(a,b);if(ord(a,b-1)==='#'){const face=Z-T*.5+.025;if(M.theme===0){box(X,1.78,face,.96,.59,.06,'#6c4d41',2);box(X,1.78,face+.037,.86,.50,.024,'#97abb1',7);for(let i=0;i<6;i++)box(X-.32+i*.122,1.68+i%3*.048,face+.056,.079,.22+i%3*.10,.018,'#465972',4);}else{box(X,1.63,face,.86,.54,.10,'#384c59',7);for(let i=0;i<6;i++){box(X,1.43+i*.074,face+.055,.70,.032,.02,'#748089',4);box(X+.39,1.43+i*.074,face+.072,.028,.028,.019,gold,6);}}}if(ord(a-1,b)==='#'){box(X-T*.5+.07,2.55,Z,.10,.12,T,'#465d65',4);box(X-T*.5+.132,2.67,Z,.024,.028,T,'#83928f',4);}}
 for(let a=1;a<cols-1;a++)for(let b=1;b<rows-1;b++)if(ord(a,b)!=='#'&&(a*17+b*23)%28===0){const [X,Z]=world(a,b);if(M.theme===2){for(let k=0;k<3;k++)box(X-.31+k*.22,.01,Z+k*.07,.43,.012,.24,'#506780',4);}else{box(X+.58,.024,Z-.52,.28,.02,.30,M.theme===0?'#8d7560':'#827f5e',8);}}
 if(M.theme===2){box(0,8,-1,33,.11,27,'#202f51',6);for(let i=0;i<36;i++){const a=(i*7.11)%29-14.5,b=(i*3.93)%23-11.5;box(a,7.93,b,.038+(i%3)*.012,.018,.05,'#7183a7',6);}}
 for(const [X,Z] of M.lights){box(X,2.99,Z,1.16,.14,.42,'#344754',4);box(X,2.908,Z,1.02,.022,.31,power?'#52646a':lampTint(),power?4:6);}
 if(!deck&&M.doors)groundShell();
 for(const o of objectives){if(o.kind==='exit')continue;if(o.kind==='power'){wallBreaker(o);continue;}if(o.kind==='lift'){box(o.x,.02,o.z,1.31,.038,1.31,'#4d7881',7);box(o.x,2.55,o.z,.12,.20,.12,cyan,6);for(const d of [-1,1])box(o.x+d*.58,.043,o.z,.038,.025,1.22,cyan,6);continue;}box(o.x,.46,o.z,.76,.92,.62,'#3c4a56',7,true);box(o.x,.937,o.z,.78,.032,.64,'#7d8f95',4);for(const d of [-1,1])box(o.x+d*.26,.57,o.z+.32,.047,.52,.036,'#b19976',4);}
 if(M.theme===2){for(let a=1;a<cols-1;a++){const [X,Z]=world(a,15);box(X,2.48,Z,1.36,.097,.102,'#637889',4);box(X,2.72,Z,.048,.48,.06,'#6d7a81',4);} }
 if(M.field){opsArchitecture();if(!deck){regionalDistrict();atlasTerrain();atlasInterior();}}else{siteDetails();roomDetails();}model=V.length/10;gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);V=[];}

const config={story:{sense:.68,damage:8,ammo:30,decoy:4},standard:{sense:1,damage:13,ammo:20,decoy:3},expert:{sense:1.35,damage:19,ammo:10,decoy:2}};
function makeBot(path,heavy=false){const [a,b]=path[0],voice={pitch:.81+Math.random()*.46,body:.82+Math.random()*.39,breath:.56+Math.random()*.92};return {x:a,z:b,voice,fx:0,fz:1,h:heavy?145:100,route:path,phase:Math.random()*6,rifle:mi>0||heavy,i:path.length>1?1:0,sus:0,state:'patrol',last:[a,b],until:0,stun:0,cool:1.3+t,wait:0,path:[],plan:0,heavy};}
function reset(i=mi,outside=false,route=-1){Falls.reset();actionAnim.kind='';cityFx=[];field=null;lastUsePose=-10;avatarStride=0;tossed=[];approach=null;fieldSensors=[];outsideDoors=null;hub=false;raid=null;contact=null;contactAt=-99;searchNote=false;kit=kits.ghost;mi=i;M=decksFor(i)[0];activeDifficulty=difficulty;bodies.clear();t=0;const cfg=config[difficulty];[x,z]=world(...M.exit);z-=.25;yaw=0;pitch=0;height=STAND_EYE;land();power=false;task=0;bonus=false;hp=100;ammo=5;reserve=cfg.ammo;cells=cfg.decoy;reload=0;decoy=null;bolts=[];flash=0;lastShot=-10;shots=disabled=alerts=seenPeak=0;alarm=false;alarmTime=0;travel=noise=exposure=airDue=recoil=0;nextAlarm=0;beam=null;crouch=false;showMap=true;mapMode=1;mapPaint='';gear=1;armor=0;smokeCount=0;smoke=null;broadcast=null;combatAt=0;payout=0;trigger=scoped=false;aimSpread=0;mag={};stock={};for(const k of profile.bar.filter(k=>arms[k])){mag[k]=arms[k].mag;stock[k]=arms[k].pack;}cells=0;slot=profile.bar.findIndex(k=>arms[k]);if(slot<0)slot=0;runBar=profile.bar.slice();notice('Use M to locate targets, objectives and exits.');$('hurt').style.opacity=0;

decks=decksFor(i);taskList=decks.flatMap((f,d)=>f.tasks.map(([label,a,b,kind])=>({d,label,a,b,kind})));floorPower=decks.map(()=>false);floorSecurity=decks.map(()=>false);floorIntel=decks.map(()=>false);floorBots=decks.map((f,d)=>f.routes.map((r,j)=>{const b=makeBot(r.map(v=>world(...v)),false);b.role=mi===0?0:((j+d+(mi>=6?1:0))%4);b.h=roles[b.role].hp;b.heavy=b.role===3;b.rifle=b.role>=2;b.burst=0;b.rounds=0;b.lock=0;b.d=d;return b;}));floorCams=decks.map(f=>f.cameras.map(([a,b,angle],j)=>{const [x,z]=world(a,b);return {x,z,angle,cy:2.24,phase:j*2,sus:0,mute:0,state:'patrol'};}));operation=null;transferUntil=0;radio=null;impact=null;hitTime=0;switchDeck(0,...decks[0].exit);z-=.25;if(outside)startApproach(route);}
function switchDeck(d,a,b){tossed=[];land();height=STAND_EYE;deck=d;M=decks[d];if(M.exit&&!M.doors)M.doors=siteDoors(M);if(d===0&&!outsideDoors){outsideDoors=approachPoints();initSensors();floorBots[0].push(...outdoorPatrols());}[x,z]=world(a,b);bots=floorBots[d];cameras=floorCams[d];power=floorPower[d];if(radio){radio.who.state='search';radio.who.sus=.45;radio.who.until=t+2;radio=null;}bolts=[];smoke=null;decoy=null;operation=null;const obj=(kind,label,a,b,k=-1)=>{const [x,z]=world(a,b);return {x,z,kind,label,k};};objectives=(M.field?[]:taskList).map((q,k)=>({...q,k})).filter(q=>q.d===d).map(q=>obj(q.kind,q.label,q.a,q.b,q.k));objectives.push(obj('intel','Collect optional intel',...M.bonus),obj('power','Open breaker cabinet',...M.power));if(M.doors)for(const door of M.doors){const o=obj('exit','Extract via '+door.label,door.a,door.b);o.x+=door.dx*.53;o.z+=door.dz*.53;o.door=door;objectives.push(o);}for(const [a,b,to,ta,tb] of M.links)objectives.push({...obj('lift','Lift to '+decks[to].floor,a,b),to,ta,tb});build();if(M.field&&!field)fieldInit();hud();}
function reserveResponse(){if(!broadcast||!contact||contact.deck!==deck||t-contact.time>14||t<transferUntil)return;const candidates=floorBots.flatMap((list,d)=>d===deck?[]:list.filter(g=>g.h).map(g=>[g,d]));if(!candidates.length)return;const [b,d]=candidates.sort((a,b)=>Math.abs(a[1]-deck)-Math.abs(b[1]-deck))[0];let entry=M.links.filter(l=>Math.sign(l[2]-deck)===Math.sign(d-deck));if(!entry.length)entry=M.links;if(!entry.length)return;const [a,c]=entry.sort((u,v)=>Math.hypot(...world(u[0],u[1]).map((q,i)=>q-[contact.x,contact.z][i]))-Math.hypot(...world(v[0],v[1]).map((q,i)=>q-[contact.x,contact.z][i])))[0];floorBots[d].splice(floorBots[d].indexOf(b),1);[b.x,b.z]=world(a,c);b.d=deck;b.state='pursuit';b.plan=0;b.lock=0;b.last=[contact.x,contact.z];b.cool=t+1;bots.push(b);transferUntil=t+4.7;notice('Response team arriving by lift.');}
function notice(s){$('feed').textContent=s;noteUntil=t+4.1;}
function panel(tag,name,body,actions,m='menu'){Dispatch.stop();Dispatch.hush();fitting.tryOn=null;mode=m;clearPresses();TouchPad.reset();const screen=$('modal'),title=tag==='CORSONES CONSULTING / FIELD DIVISION';const kind=title?'title':/AFTER ACTION|REPORT/.test(tag)?'report':/PHONE|INCOMING CALL/.test(tag)?'comms':/CONTRACT BOARD/.test(tag)?'dossier':/BRIAR STREET \/|STORE/.test(tag)?'counter':/PAUSED|TRAINING|SETTINGS|SAVE/.test(tag)?'system':'station';if(screen.setAttribute){screen.setAttribute('data-screen',kind);screen.setAttribute('data-theme',tag.startsWith('BLACKOUT')?'night':'city');}const label=$('screenLabel');if(label)label.textContent=tag.startsWith('BLACKOUT')?'BRIAR DISTRICT / SURVIVAL':({title:'',report:'FIELD REPORT',comms:'DESK PHONE / LINE 01',dossier:'FIELD DIVISION / DEPLOYMENT',counter:'BRIAR STREET / SERVICE COUNTER',system:'OPERATOR TERMINAL',station:'CORSONES CONSULTING / WORKSTATION'})[kind];$('modal').classList?.toggle('title-screen',tag==='CORSONES CONSULTING / FIELD DIVISION');down=false;trigger=scoped=false;keys.clear();if(document.pointerLockElement===cv)document.exitPointerLock();$('tag').textContent=tag;$('title').textContent=name;$('text').innerHTML=body;$('buttons').replaceChildren();if(Crew.code&&tag.includes('PAUSED'))actions.push(['Copy invite · '+Crew.code,Crew.invite]);for(const [text,fn] of actions){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',()=>{if(!b.isConnected)return;startAudio();tactile('ui',null,.51);fn();});$('buttons').append(b);}Identity.render(tag,title);
  if(title){
   const options=$('buttons').children;
   options[0].dataset.mode='Career';options[1].dataset.mode='Endless';options[2].dataset.mode='Online';options[3].dataset.career='';
  }
  $('modal').hidden=false;if($('musicVol'))$('musicVol').oninput=e=>{profile.musicLevel=musicLevel=Number(e.target.value)/100;save();};$('buttons').firstElementChild?.focus({preventScroll:true});const sheet=screen.querySelector?.('article');if(sheet)sheet.scrollTop=0;}
let gear=1, pointerFallback=false, renderScale=.78, slowFrames=0, fastFrames=0;
function useDragLook(){
 if(mode!=='play'||drag||document.pointerLockElement===cv)return;
 drag=pointerFallback=true;down=trigger=scoped=false;
 notice('Drag to look · F to fire');
}
function play(fallback=pointerFallback){pcApp='';startAudio();drag=pointerFallback=TouchPad.enabled||fallback;started=true;mode='play';$('modal').hidden=true;cv.focus();if(!drag&&document.pointerLockElement!==cv){const err=useDragLook;try{if(!cv.requestPointerLock)return err();cv.requestPointerLock()?.catch?.(err);}catch(e){err();}}}
const controls='<p><b>Xbox controller</b> · Sticks move and look · LS sprint · RS shove · LT aim · RT shoot or use gear · X interact · Y vehicle · A jump or brake · B crouch · LB / D-pad right cycle slots · RB reload or trade · View map · Menu pause · D-pad up greet or ready, down camera, left pack décor. Drive with RT / LT and steer with the left stick. A / B adjust altitude. D-pad navigates menus, A selects, B returns. Hold D-pad left in multiplayer for squad calls.</p>'+(TouchPad.enabled?TouchPad.help:'<p><b>WASD + mouse</b> move/look · <b>B</b> cycle third-/first-person camera · <b>Shift</b> sprint · <b>C</b> toggle crouch or <b>Ctrl</b> hold · <b>E</b> interact · <b>1–5 / wheel</b> choose slot · <b>Right click</b> aim · <b>Click/F</b> fire · <b>R</b> reload · <b>U</b> use selected gear · <b>M</b> map · <b>Esc</b> pause</p>');
function settings(){return '<label>Difficulty <select id="diff"><option value="story">Story</option><option value="standard">Operative</option><option value="expert">Blackout</option></select> <small>APPLIES ON DEPLOY</small></label><label>Mouse sensitivity <input id="sense" type="range" min="0.35" max="2.5" step="0.05" value="'+sens+'"></label>'+GamePad.options()+'<label>Sound volume <input id="volume" type="range" min="0" max="100" value="'+Math.round(volume*100)+'"></label><label>Dialogue <input id="dialogue" type="range" min="0" max="100"><button type="button" id="testRadio">Radio check</button></label><label>Music <input id="musicVol" type="range" min="0" max="100" value="'+Math.round(musicLevel*100)+'"></label><label><input id="dragmode" type="checkbox" '+(pointerFallback?'checked':'')+'> Drag-to-look fallback (F fires)</label><label><input id="fitHints" type="checkbox" '+(profile.helpHints!==false?'checked':'')+'> Gameplay hints</label>';}
function bindSettings(){const q=$('diff');if(!q)return;Dispatch.bind();GamePad.bind();q.value=difficulty;$('fitHints').onchange=e=>{profile.helpHints=e.target.checked;if(!profile.helpHints)document.querySelectorAll('#fitToasts .tip').forEach(q=>q.remove());save();};q.addEventListener('change',e=>{difficulty=config[e.target.value]?e.target.value:'standard';});$('sense').addEventListener('input',e=>sens=Number(e.target.value));$('volume').addEventListener('input',e=>{volume=Number(e.target.value)/100;if(master)master.gain.value=volume;});$('dragmode').addEventListener('change',e=>pointerFallback=e.target.checked);}

function main(){if(devRun)leaveDev();avatarMode=0;$('nightScore').hidden=true;pcApp='';Crew.leave();gnome=null;Rides.reset();Falls.reset();field=raid=null;County.reset();Tour.end();Patrol.clear();districtInterior=null;districtPin=null;driving=false;approach=null;session=false;hub=true;ofloor=0;M=officeScene();officeBuild();x=6;z=13.6;yaw=-.58;pitch=.19;land();height=STAND_EYE;panel('CORSONES CONSULTING / FIELD DIVISION','Corsones Consulting','<div class="homeBalance">'+dollars(profile.bank)+' &nbsp; / &nbsp; '+biz().jobs+' paid jobs</div>',[['Open office',()=>{enterOffice();Dispatch.say('office',1,60000);}],['Blackout · Zombie survival',Blackout.help],['Play with friends',()=>Crew.menu()],[Careers.title(),()=>Careers.menu()],...(!businessMissionState().active&&!dueRaid()?[['Guided tutorial',Tour.start]]:[]),['Settings',manual]]);}

function confirmReset(){panel('CORSONES CONSULTING','Start over?','<p>This clears saved cash, contracts, inventory, and renovations.</p>',[['Reset business',()=>{profile=fresh();scores={};save();main();}],['Cancel',main]]);}
function manual(){panel('SETTINGS','Settings & controls',controls+'<p>Walk near downed enemies with a weapon selected to collect reserve ammo. Doors marked cyan are lifts. The minimap follows your current floor. Press M to enlarge it or hide it. Timed objectives reset if you walk away.</p><p>Hold shadows and crouch to stay unnoticed. A “searching” guard has not called it in. Once a sighting becomes a radio call, breaking sight or stopping the caller can prevent lockdown. If the call completes, every guard rushes the shared last-known position and attacks on sight. Smoke breaks sight. Guards sweep around the last report and can be redirected by a decoy; they do not get your live position behind cover.</p><p>Office tip: look for a loose panel on the left wall near the computer. Cash and items in the safe are protected. Use F or U on a selected item, V to place décor, and X to pack it back up.</p><p>Contract payouts fund equipment and renovations. Your hotbar determines which items you carry. Failed contracts pay nothing. Larger sites enter the offer pool as you complete jobs.</p>'+settings(),[['Back to main menu',main],...(HomeScreen.mobile()?[['Home Screen guide',HomeScreen.guide]]:[]),['Manage save',confirmReset],['Sound effects library',soundStudio]]);bindSettings();}

let activeJob=null;

const doorNames=['Front lobby','West service entrance','East staff entrance'];
const doorNotes=['Main walk from the street to reception.','Side path beside the service wing.','Staff walkway along the east wing.'];
function doorDiagram(f,selected){const [l,r,u,d]=f.bounds,doors=siteDoors(f),scale=7,ox=a=>16+(a-l)*scale,oz=b=>14+(b-u)*scale,W=32+(r-l)*scale,H=37+(d-u)*scale;let walls='';for(const [x,z,y,q] of f.walls)walls+='<path d="M'+ox(x)+' '+oz(z)+'L'+ox(y)+' '+oz(q)+'" stroke="#405b5a" stroke-width="1.5"/>';return '<svg class="doorDiagram" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plan view, front to the south with west and east side doors" viewBox="0 0 '+W+' '+H+'"><rect x="'+ox(l)+'" y="'+oz(u)+'" width="'+((r-l)*scale)+'" height="'+((d-u)*scale)+'" fill="#203334" stroke="#6c8a81"/>'+walls+doors.map((v,i)=>'<circle cx="'+ox(v.a)+'" cy="'+oz(v.b)+'" r="'+(i===selected?6:4)+'" fill="'+(i===selected?'#e0c386':'#9ac5a8')+'"/>').join('')+'<text x="'+W/2+'" y="'+(H-5)+'" text-anchor="middle" fill="#b0c4b9" font-size="7">SOUTH / STREET</text></svg>';}
function signContract(){const b=biz(),o=b.paper;if(!o)return notice('Answer the phone to put an offer on the desk.');if(dueRaid())return notice('Contract payment pending · Return to the office alone.');const site=missions[o.mission],baseFloor=decksFor(o.mission)[0];let route=Number.isInteger(o.entry)?clamp(o.entry,0,2):0;const render=()=>{panel('CORSONES CONSULTING / CONTRACT BOARD','Deployment dossier','<div class="briefmeta"><strong>'+(site.site||site.name)+'</strong><span>'+dollars(o.price)+' AGREED FEE</span></div><p>'+site.country+' / '+site.brief+'</p><div class="route-layout">'+doorDiagram(baseFloor,route)+'<fieldset class="routes"><legend>Choose where to start</legend>'+baseFloor.doors.map(({label:n},i)=>'<label><input type="radio" name="route" value="'+i+'" '+(route===i?'checked':'')+'><span><b>'+n+'</b><small>'+doorNotes[i]+'</small></span></label>').join('')+'</fieldset></div><p class="dossierNote">You spawn outside your selected door. '+(site.mode==='escape'?'Only the south Turnstile works for extraction.':'All three entrances are extraction options once the objective is complete.')+'</p>',[['Sign and deploy',()=>{if(!profile.bar.some(k=>arms[k])){const e=document.querySelector('.dossierNote');if(e)e.textContent='Equip a weapon in your hotbar before signing.';return;}deployContract(route);}],['Return to desk',()=>play()]]);document.querySelectorAll('input[name="route"]').forEach(el=>el.addEventListener('change',()=>{route=Number(el.value);o.entry=route;const old=document.querySelector('.doorDiagram');if(old)old.outerHTML=doorDiagram(baseFloor,route);save();}));};render();}
function deployContract(route){driving=false;driveSpeed=0;const b=biz(),o=b.paper;if(!o)return notice('Answer the phone to put an offer on the desk.');if(dueRaid())return notice('Contract payment pending · Return to the office alone.');if(!profile.bar.some(k=>arms[k]))return notice('Put a weapon on the hotbar before signing.');b.paper=null;if(b.deal?.id===o.id)b.deal=null;o.entry=route;b.inFlight={...o};tactile('paper');save();session=true;replaying=false;reset(o.mission,true,route);if(cityState().tier>=2)armor=Math.max(armor,70);activeJob=o;play();Dispatch.say('contract');notice('Approach · '+doorNames[route]+' · Walk inside');}
const goods={plant:{name:'Rubber plant',price:180,color:'#55856b'},rug:{name:'Woven rug',price:270,color:'#985a51'},lamp:{name:'Floor lamp',price:320,color:'#d1a779'},shelf:{name:'Bookcase',price:480,color:'#855e46'},sofa:{name:'Waiting-room sofa',price:690,color:'#567f84'},art:{name:'Framed print on stand',price:350,color:'#728bb2'}};
Object.assign(goods,{clock:{name:'Standing office clock',price:105,color:'#594c42'},credenza:{name:'Oak credenza',price:385,color:'#85674f'},coffee:{name:'Coffee cart',price:255,color:'#687e79'},bench:{name:'Leather lobby bench',price:410,color:'#64625f'},locker:{name:'Steel filing cabinet',price:235,color:'#728380'},board:{name:'Rolling whiteboard',price:175,color:'#c5ccbe'},fan:{name:'Pedestal fan',price:140,color:'#779392'},screen:{name:'Privacy screen',price:195,color:'#808f85'},table:{name:'Meeting table',price:445,color:'#8c745b'},water:{name:'Water cooler',price:210,color:'#819ba1'}});


const utility={smoke:{name:'Smoke canister',price:115,desc:'Blocks police and guard sight for seven seconds.'},decoy:{name:'Sound decoy',price:80,desc:'Redirects nearby patrols or an active search.'},vest:{name:'Armor vest',price:300,desc:'Equips 70 armor.'},med:{name:'Medical pouch',price:175,desc:'Restores up to 35 health.'}};

const gearLook={smoke:['#48736d','#b1d4c4',20],decoy:['#394f61','#efb26a',21],med:['#954b58','#f2e6d2',22],vest:['#555f47','#a9ae8d',23]};
const decorIcon={clock:'M27 10h10v38H27z M29 15h6v7h-6z',credenza:'M10 24h44v19H10z M15 43h4v5h-4zm30 0h4v5h-4z',coffee:'M13 26h38v17H13z M17 15h16v11H17z M14 43h5v6h-5zm31 0h5v6h-5z',bench:'M12 31h40v9H12z M15 23h5v25h-5zm29 0h5v25h-5z',locker:'M19 10h26v38H19z M23 22h18v2H23zm0 10h18v2H23z',board:'M10 11h44v25H10z M17 36h4v12h-4zm26 0h4v12h-4z',fan:'M30 29h4v18h-4z M20 45h24v4H20z M32 9a11 11 0 1 0 0 22 11 11 0 0 0 0-22z',screen:'M14 11h36v30H14z M15 41h4v8h-4zm30 0h4v8h-4z',table:'M7 23h50v8H7z M12 31h5v17h-5zm35 0h5v17h-5z',water:'M23 10h18v15H23z M20 25h24v23H20z'};
function gearModel(k,X,Y,Z,scale=1){const [c,a,m]=gearLook[k],q=(dx,dy,dz,w,h,l,col=c,mat=m)=>box(X+dx*scale,Y+dy*scale,Z+dz*scale,w*scale,h*scale,l*scale,col,mat);if(k==='smoke'){q(0,0,0,.112,.185,.105);q(0,0,0,.128,.173,.078);for(const d of [-1,1])q(0,d*.061,.001,.131,.014,.108,a,0);q(0,.102,0,.094,.027,.082,'#34454d',4);q(.053,.122,0,.052,.019,.030,a,4);}if(k==='decoy'){q(0,0,0,.161,.105,.083);q(0,.009,.045,.120,.067,.013,'#25343e',4);for(let i=0;i<5;i++)q(-.038+i*.017,.007,.053,.007,.036,.009,a,0);q(.052,.059,0,.012,.011,.027,a,6);}if(k==='med'){q(0,0,0,.190,.137,.092);q(0,-.013,.051,.164,.089,.011,c);q(0,.008,.060,.051,.014,.007,a,0);q(0,.008,.061,.014,.051,.008,a,0);q(0,.059,.031,.168,.012,.051,'#59333b',4);}if(k==='vest'){q(0,0,0,.212,.153,.079);for(const d of [-1,1])q(d*.065,.087,0,.038,.063,.067);for(let i=0;i<3;i++)q(0,-.039+i*.029,.048,.170,.012,.018,a,0);}}
function gearHeld(k){V=[];const o=outfit(),v=.022*Math.sin(t*8)*Math.min(1,walking),y=-.245+v;box(.24,y-.105,-.38,.14,.19,.26,o.jacket[2],5);box(.192,y-.057,-.48,.11,.106,.13,o.hands[2]);gearModel(k,.172,y+.032,-.54,1.14);}
let tossed=[];
let gadgetRoom=null,gadgetFloor=0;
function throwable(k){return k==='smoke'||k==='decoy';}
function gadgetPoint(g,u){
 return [g.fromX+(g.tx-g.fromX)*u,.15+g.h*(1-u)+4*g.lift*u*(1-u),g.fromZ+(g.tz-g.fromZ)*u];
}
function gadgetFlight(k){
 if(!throwable(k)||driving||survival||SkyPark.active||tossed.some(g=>g.k===k)||(k==='smoke'?smoke:decoy))return null;
 const dx=Math.sin(yaw),dz=-Math.cos(yaw),h=height-.24;
 const reach=clamp((k==='smoke'?4.7:4.2)+Math.sin(pitch)*3.6,1.2,6.8);
 const endX=x+dx*reach,endZ=z+dz*reach;
 // Only test nearby solids. Expand by the canister radius, including overhead beams.
 const nearby=[];
 for(const o of sol){
  if(o.l>Math.max(x,endX)+.14||o.r<Math.min(x,endX)-.14||o.f>Math.max(z,endZ)+.14||o.k<Math.min(z,endZ)-.14||o.t<=.02)continue;
  nearby.push({l:o.l-.13,r:o.r+.13,f:o.f-.13,k:o.k+.13,v:o.v-.14,t:o.t+.13});
 }
 const g={k,slot,x,z,fromX:x,fromZ:z,h,start:t};
 for(let d=reach;d>.55;d-=.16){
  g.tx=x+dx*d;g.tz=z+dz*d;g.lift=Math.min(.85,d*.16);
  if(blocked(g.tx,g.tz,.13))continue;
  let a=gadgetPoint(g,0),clear=true;
  for(let i=1;i<=12&&nearby.length;i++){
   const b=gadgetPoint(g,i/12);
   if(nearby.some(o=>segmentHit(a[0],a[2],b[0],b[2],a[1],b[1],o)<1)){clear=false;break;}
   a=b;
  }
  if(clear){g.due=t+.45+d*.085;return g;}
 }
 return null;
}
function tossGadget(k){
 if(tossed.some(g=>g.k===k)||(k==='smoke'?smoke:decoy))return notice(k==='smoke'?'Smoke already deployed.':'Decoy already deployed.');
 const g=gadgetFlight(k);
 if(!g)return notice('Aim into clear space. Item kept.');
 if(hub&&!raid){gadgetRoom=districtInterior;gadgetFloor=ofloor;}
 tossed.push(g);takeSlot();lastUsePose=t;itemAudio(k);
}
function gadgetMesh(){
 for(const g of tossed)gearModel(g.k,...gadgetPoint(g,clamp((t-g.start)/(g.due-g.start),0,1)),1.32);
 const k=held();
 if(!throwable(k)||mode!=='play')return;
 const g=gadgetFlight(k);
 if(!g)return;
 const color=k==='smoke'?'#70ffe2':'#ffbe54';
 for(let i=4;i<16;i++){
  const u=i/16;
  atlasBeam(gadgetPoint(g,u),gadgetPoint(g,u+.029),.023,color,6);
 }
 const ring=i=>[g.tx+.32*Math.cos(i*Math.PI/8),.075,g.tz+.32*Math.sin(i*Math.PI/8)];
 for(let i=0;i<16;i++)atlasBeam(ring(i),ring(i+1),.034,color,6);
}
function gadgetMap(ctx,X,Z){
 if(!smoke&&!decoy&&!tossed.length)return;
 ctx.save();
 for(const g of [...tossed,smoke,decoy]){
  if(!g)continue;
  const a=X(g.tx??g.x),b=Z(g.tz??g.z),cloud=g===smoke||g.k==='smoke';
  const color=cloud?'#70ffe2':'#ffbe54';
  ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(a,b,2.5,0,Math.PI*2);ctx.fill();
  if(g.due)continue;
  const r=cloud?2.25:14;
  ctx.globalAlpha=cloud?.86:.52;ctx.setLineDash(cloud?[]:[3,3]);
  ctx.beginPath();ctx.arc(a,b,Math.abs(X(r)-X(0)),0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=1;
 }
 ctx.restore();
}
function slotLabel(k){
 if(TouchPad.enabled&&utility[k])return {smoke:'Smoke',decoy:'Decoy',vest:'Armor',med:'Med kit'}[k]||itemName(k);
 return itemName(k);
}
function gadgetClock(i){
 const g=smoke?.slot===i?smoke:decoy?.slot===i?decoy:tossed.find(o=>o.slot===i);
 if(!g)return '';
 const label=g===smoke||g.k==='smoke'?'Smoke':'Decoy';
 return label+(g.due?' ↑':' '+Math.max(0,Math.ceil(g.until-t))+'s');
}
function tickGadgets(){for(let i=tossed.length-1;i>=0;i--){const g=tossed[i];if(t<g.due)continue;tossed.splice(i,1);if(g.k==='smoke'){smoke={x:g.tx,z:g.tz,slot:g.slot,until:t+7};if(!samplePlay('impact',smoke,.30))tactile('metal',smoke,.56);grit(.65,.084,1500,0,.045);}else{decoy={x:g.tx,z:g.tz,slot:g.slot,until:t+5,next:t};sfx('decoy',decoy);}}if(decoy&&t>=(decoy.next??Infinity)){decoy.next=t+1.15;if(!hub||raid)sound(decoy.x,decoy.z,10,'decoy');tone(703,484,.13,.13*spatial(decoy)[0],'triangle',0,spatial(decoy)[1]);}}
const audioRecipes={kestrel:[.42,189,.08,.15],ranger:[.56,123,.12,.24],meridian:[.68,83,.21,.32],glock:[.48,136,.10,.19],usp:[.28,200,.08,.14],mp5:[.37,165,.09,.16],ak:[.64,94,.18,.28],m4:[.55,116,.13,.24],awp:[.73,69,.24,.40]},audioSlots=['glock','usp','mp5','ak','m4','awp','reload','dry','step','impact'];
const importedAudio={},builtAudio={};let lastAudio={};
function makeGunSample(id,index){const [level,f,body,tail]=audioRecipes[id],sr=ac.sampleRate,len=Math.ceil(sr*(tail+.36)),buf=ac.createBuffer(1,len,sr),a=buf.getChannelData(0);let lp=0,old=0,rand=(374761393+id.charCodeAt(0)*8361+index*12357)>>>0;for(let i=0;i<len;i++){rand=(Math.imul(rand,1664525)+1013904223)>>>0;const u=rand/2147483648-1,t=i/sr;lp+=(u-lp)*(.12+f/3000);const high=u-old;old=u;const snap=(.62*high+.16*u)*Math.exp(-t/(.009+body*.04));const trunk=(lp*.83+Math.sin(6.283*f*(t+t*t*-1.7))*.51)*Math.exp(-t/body*4.4);const r1=Math.max(0,t-.043-index*.009),r2=Math.max(0,t-.092);const room=(r1>0?Math.exp(-r1/(tail*.44))*lp*.31:0)+(r2>0?Math.exp(-r2/(tail*.56))*u*.063:0);const click=Math.abs(t-.054-index*.006)<.008?.085*high*(1-Math.abs(t-.054-index*.006)/.008):0;a[i]=Math.tanh((snap+trunk+room+click)*1.48)*level*Math.min(1,(len-i)/150);}return buf;}
function samplePlay(k,p,gain=1){if(!ac||!master||ac.state!=='running')return false;let list=importedAudio[k];if(!list?.length){if(!audioRecipes[k])return false;list=builtAudio[k]??=Array.from({length:3},(_,i)=>makeGunSample(k,i));}let j=Math.floor(Math.random()*list.length);if(list.length>1&&j===lastAudio[k])j=(j+1)%list.length;lastAudio[k]=j;const [v,pan,oc]=spatial(p),s=ac.createBufferSource(),g=ac.createGain(),lp=ac.createBiquadFilter();s.buffer=list[j];s.playbackRate.value=.96+Math.random()*.08;lp.type='lowpass';lp.frequency.value=oc<.8?1150:11500;g.gain.value=gain*v;s.connect(lp);lp.connect(g);if(ac.createStereoPanner){const sp=ac.createStereoPanner();sp.pan.value=pan;g.connect(sp);sp.connect(master);}else g.connect(master);s.start();return true;}
function soundStudio(){panel('DEVELOPER / AUDIO','Sound effects library','<p>Built-in shots are designed audio. Import downloaded recordings to replace them for this session. The game never uploads your files.</p><label>Sound slot <select id="audioSlot">'+audioSlots.map(k=>'<option value="'+k+'">'+(arms[k]?.name||k)+'</option>').join('')+'</select></label><p><label>Local WAV, MP3, or OGG files <input id="audioFiles" type="file" accept="audio/*,.ogg,.wav,.mp3" multiple></label></p><p id="audioState" role="status">Choose up to four takes for the selected sound.</p><p><a href="https://opengameart.org/content/the-free-firearm-sound-library" target="_blank" rel="noopener noreferrer">CC0 firearm recordings</a> · <a href="https://opengameart.org/content/gun-reload-sounds" target="_blank" rel="noopener noreferrer">CC0 reloads</a> · <a href="https://kenney.nl/assets/impact-sounds" target="_blank" rel="noopener noreferrer">CC0 footsteps and impacts</a></p>',[['Preview selected sound',()=>{const k=$('audioSlot').value;if(!samplePlay(k,null,.66))$('audioState').textContent='Import a recording for this slot first.';}],['Clear selected imports',()=>{delete importedAudio[$('audioSlot').value];$('audioState').textContent='Restored built-in sound.';}],['Back to main menu',main]]);$('audioFiles').onchange=async e=>{const k=$('audioSlot').value,status=$('audioState'),files=[...e.target.files].slice(0,4),loaded=[];startAudio();if(!ac)return status.textContent='Audio is unavailable in this browser.';for(const f of files){if(f.size>8e6)continue;try{const b=await ac.decodeAudioData(await f.arrayBuffer());if(b.duration<12)loaded.push(b);}catch(_){}}if(loaded.length)importedAudio[k]=loaded;status.textContent=loaded.length?loaded.length+' take(s) loaded for '+(arms[k]?.name||k)+'.':'No clip loaded. Use a supported audio file under 8 MB and 12 seconds.';};}
let slot=0,runBar=[],raid=null,shopCat='all',shopSort='featured',shopQuery='',lastHud='';
const item=k=>arms[k]||goods[k]||utility[k], itemName=k=>item(k)?.name||'Empty';
const rack=()=>survival?survival.bar:hub&&!raid?profile.bar:runBar;
const held=()=>rack()[slot];
function selectSlot(i){queuedTap=null;pendingReload=null;slot=(i+5)%5;reload=0;scoped=false;carry=goods[held()]?held():null;drawBar();}
function moveIntoBar(k){const i=profile.bar.indexOf(null);if(i<0)return false;profile.bar[i]=k;selectSlot(i);return true;}
function takeSlot(){rack()[slot]=null;carry=null;if(!raid&&!hub&&replaying)return;profile.bar[slot]=null;save();}
function icon(k){if(Relics.items[k])return '<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M5 17h33l9 6h13v9H32l-6 14H14l5-14H5Z" fill="#567081"/><path d="M10 22h30m-30 6h18m20 0h11" stroke="'+Relics.items[k].color+'" stroke-width="4"/></svg>';const simple={raygun:'<path d="M10 14h28v3h11v4h9v9H32l-4 15H17l4-15H10Z" fill="#8ac5ae"/><path d="M17 18h17v6H17Zm34 3h7v7h-7Z" fill="#dbffb6"/>',rocket:'<path d="M5 18h51v12H32v13H22l3-13H5Z" fill="#b0a679"/><path d="M55 15h5v18h-5ZM37 14h10v4H37Z" fill="#82a398"/>',plant:'<path d="M24 39h16l-3 12H27z" fill="#bf8871"/><path d="M32 39V15m0 13c-14 0-15-12-13-13 10 0 13 7 13 13m0-4c1-10 8-14 14-14 1 8-5 14-14 14" fill="#64ae87" stroke="#86caa3"/>',rug:'<path d="M15 16h35l5 31H9z" fill="#ac6b64"/><path d="M20 22h25l2 17H17z" fill="#e1a879"/><path d="M24 26h17l-8 9z" fill="#7d596b"/>',lamp:'<path d="M30 24h4v23h-4zm-8 23h20v4H22z" fill="#a9bcc0"/><path d="M23 10h18l7 17H16z" fill="#f4cc83"/>',shelf:'<path d="M14 9h37v42H14z" fill="#9f765a"/><path d="M19 15h27v13H19zm0 17h27v13H19z" fill="#21333b"/><path d="M22 17h5v10h-5zm8 1h7v9h-7zm5 15h7v11h-7z" fill="#e2aa74"/><path d="M21 34h9v10h-9z" fill="#719da2"/>',sofa:'<path d="M13 27v-9q0-4 5-4h28q5 0 5 4v9h6v18H7V27z" fill="#65a1ae"/><path d="M15 32h34v8H15z" fill="#45727e"/>',art:'<path d="M30 38h4v8l9 5h-4l-7-3-8 3h-4l10-5z" fill="#aa876a"/><path d="M12 10h40v29H12z" fill="#a78f74"/><path d="M16 14h32v21H16z" fill="#74a8b9"/><path d="m17 34 11-15 5 8 5-5 9 12z" fill="#405e71"/>',smoke:'<rect x="23" y="19" width="17" height="31" rx="3" fill="#6a8b86"/><path d="M26 12h12v8H26zM27 33h9" stroke="#a8d0cd" stroke-width="3"/>',decoy:'<rect x="16" y="29" width="33" height="17" rx="3" fill="#7997a0"/><path d="M28 25q4-5 8 0m-12-4q8-9 16 0m-20-5q12-12 24 0" fill="none" stroke="#ffbf79" stroke-width="2"/>',vest:'<path d="M18 14h9l5 6 5-6h9l7 31H11z" fill="#80948b"/><path d="M21 26h22v14H21z" fill="#48646a"/>',med:'<rect x="11" y="17" width="42" height="30" rx="4" fill="#a75e60"/><path d="M29 23h6v18h-6zm-6 6h18v6H23z" fill="#f3ead4"/>'};const guns={glock:['#7995a8','M8 19h43v10H34l-6 19H16l4-18H8z'],usp:['#aaa0ac','M5 18h54v9H34l-6 21H17l4-20H5z'],mp5:['#66969a','M4 19h55v11H39l-5 15-8-1 4-14-10 16H12l4-15H4z'],ak:['#c29167','M3 20h59v7H44l-4 19-12-2 5-15H23l-8 13H9l6-15H3z'],m4:['#7b9c89','M3 20h59v8H40v15H29l3-15H19l-4 13H8l4-14H3z'],awp:['#93aa78','M2 23h60v6H42l-6 12H26l3-11H17l-7 10H5zM25 13h23v5H25z']};const g=guns[k]||guns[({kestrel:'mp5',ranger:'m4',meridian:'awp'})[k]];return '<svg aria-hidden="true" viewBox="0 0 64 56">'+(simple[k]||(decorIcon[k]?'<path fill="'+(goods[k]?.color||'#7faba0')+'" d="'+decorIcon[k]+'" stroke="#d7e3dc" stroke-width="1" fill-rule="evenodd"/>':'')||(g?'<path d="'+g[1]+'" fill="'+g[0]+'"/><path d="M12 22h37" stroke="#c3d4d5" opacity=".55"/>':'<path d="M19 19h26v23H19z" fill="#344d57"/>'))+'</svg>';}
function drawBar(){Tour.update();StreetLife.status();if(mode==='play')districtControls();const e=$('hotbar'),indicator=$('stance');e.hidden=mode!=='play';indicator.hidden=e.hidden;if(e.hidden)return;const low=stanceY<(STAND_EYE+CROUCH_EYE)/2;indicator.classList.toggle('dashboard',!!driving);
 if(driving){
  e.hidden=true;
  const car=County.air?County.fleet[County.air.id]:vehicles[Rides.current()];
  const parking=Handling.parking(),gap=parking?.clearance;
  const warning=gap<.4?'STOP':gap<3.6?gap.toFixed(1)+' m':'';
  const gear=warning||(Crew.passenger?'RIDER':County.air?County.air.id==='boat'?'SEA':Math.round(County.air.h)+' M':keys.has('KeyB')?'REAR':Handling.sliding?'SLIDE':Handling.braking()?'BRAKE':driveSpeed<-.08?'REV':driveSpeed>.08?roughGround(x,z)?'OFF ROAD':'DRIVE':'IDLE');
  const speed=Math.round(Math.abs(driveSpeed)*3.6);
  const wear=Crashes.damage(),stamp=[car.name,speed,gear,wear].join('|');
  if(indicator.dataset.stamp!==stamp){
   indicator.dataset.stamp=stamp;
   indicator.dataset.proximity=gap<.6?'stop':gap<1.6?'near':'';
   indicator.innerHTML='<small>'+car.name+(wear?' · '+(100-wear)+'% condition':'')+'</small><b>'+speed+'</b> KM/H <em>'+gear+'</em>';
   indicator.style.setProperty('--pace',Math.min(100,speed*2)+'%');
  }
  return;
 }
 if(indicator.dataset.stamp!==undefined||indicator.dataset.low!==String(low)){
  delete indicator.dataset.stamp;indicator.textContent=low?'CROUCHED':'STANDING';indicator.dataset.low=String(low);
 }
 const k=rack(),timers=!survival&&(smoke||decoy||tossed.length)?k.map((v,i)=>v?'':gadgetClock(i)):null;
 const sig=k.join('|')+':'+slot+':'+(timers?timers.join('|'):'');if(sig===lastHud)return;lastHud=sig;e.innerHTML=k.map((v,i)=>'<span class="'+(i===slot?'active':'')+'"'+(!v&&!timers?.[i]?' data-empty="true"':'')+'><i>'+ (i+1)+'</i>'+icon(v)+'<b>'+(timers?.[i]||slotLabel(v))+'</b></span>').join('');}
function activateHeld(){const k=held();if(!k)return notice('This slot is empty.');if(driving)return notice('Park before using an item.');if(hub&&!raid&&!survival&&goods[k])return place();if(k==='smoke'||k==='decoy')return tossGadget(k);else if(k==='med'){if(hp>=100)return notice('Health is already full.');hp=Math.min(100,hp+35);lastUsePose=t;itemAudio('med');takeSlot();notice('Health restored.');}else if(k==='vest'){if(armor>=70)return notice('You already have armor.');armor=70;lastUsePose=t;itemAudio('vest');takeSlot();notice('Armor equipped.');}else if(arms[k])pressFire(k);else notice('Use décor in the office.');}

let safeMessage='';
function safeMove(i){const v=profile.vault,h=profile.bar,hand=h[slot],inside=v[i];if(!hand&&!inside){safeMessage='Both slots are empty.';return stashMenu(true);}if(inside&&hand&&v.includes(null)){safeMessage='Use an empty safe slot first, or select an empty hotbar slot to retrieve this item.';return stashMenu(true);}tactile('safe',null,.64);itemAudio(inside||hand,.86);v[i]=hand||null;h[slot]=inside||null;carry=goods[h[slot]]?h[slot]:null;safeMessage=inside&&hand?'Items swapped.':inside?'Item retrieved.':'Item stored.';save();stashMenu(true);}
function vaultTransfer(dir){const raw=$('vaultAmount').value.trim(),n=Number(raw),avail=dir>0?profile.bank:profile.vaultCash;if(!/^\d+$/.test(raw)||!Number.isSafeInteger(n)||n<=0||n>avail){safeMessage='Enter a whole amount from $1 to '+dollars(avail)+'.';return stashMenu(true);}tactile('cash');profile.vaultCash+=n*dir;cash(-n*dir,dir>0?'Vault deposit':'Vault withdrawal',true);safeMessage=dollars(n)+(dir>0?' deposited.':' withdrawn.');stashMenu(true);}
function stashMenu(){const v=profile.vault;panel('CORSONES CONSULTING / PROTECTED STORAGE','Wall safe','<p>Selected hand: <b>Slot '+(slot+1)+' · '+itemName(profile.bar[slot])+'</b>. Choose an empty safe slot to store it. Select an empty hotbar slot to retrieve. If the safe is full, choose an occupied slot to swap.</p><div class="vault-grid">'+v.map((k,i)=>'<button type="button" data-vault="'+i+'">'+icon(k)+'Slot '+(i+1)+' · '+itemName(k)+'</button>').join('')+'</div><label>Active hotbar slot <select id="vaultHand">'+profile.bar.map((k,i)=>'<option value="'+i+'" '+(i===slot?'selected':'')+'>'+(i+1)+' · '+itemName(k)+'</option>').join('')+'</select></label><div class="vault-cash"><label>Cash amount <input id="vaultAmount" type="number" min="1" step="1" value="100"></label><button id="vaultIn" type="button">Deposit</button><button id="vaultOut" type="button">Withdraw</button></div><p>Available '+dollars(profile.bank)+' · Protected '+dollars(profile.vaultCash)+'</p><p aria-live="polite">'+safeMessage+'</p>',[['Close safe',()=>{safeMessage='';play();}]]);$('text').querySelectorAll('[data-vault]').forEach(el=>el.addEventListener('click',()=>safeMove(Number(el.dataset.vault))));$('vaultHand').addEventListener('change',e=>{selectSlot(Number(e.target.value));safeMessage='';stashMenu(true);});$('vaultIn').addEventListener('click',()=>vaultTransfer(1));$('vaultOut').addEventListener('click',()=>vaultTransfer(-1));}
function unlockSafe(){tactile('safe');profile.vaultFound=true;safeMessage='';save();officeBuild();stashMenu(true);}
const allGoods=()=>[...Object.keys(arms),...Object.keys(goods),...Object.keys(utility)];
const cat=k=>arms[k]?'weapon':goods[k]?'decor':'utility';
const desc=k=>arms[k]?arms[k].kind+' · '+arms[k].mag+' rounds · '+(arms[k].auto?'Automatic':'Single shot')+' · '+(arms[k].noise<8?'Low report':'Loud report'):utility[k]?.desc||'Place, rotate, or move it between rooms after delivery.';



function owned(k){return arms[k]&&(profile.owned.includes(k)||biz().orders.some(o=>o.k===k));}







const projects=[{id:'sign',name:'Street sign',price:450,jobs:0,seconds:5,copy:'Replace the faded frontage sign with a lit company sign.'},{id:'windows',name:'Window repair',price:625,jobs:0,seconds:7,copy:'Replace shattered glass and bent blinds.'},{id:'flooring',name:'New flooring',price:790,jobs:0,seconds:8,copy:'Replace the battered ground-floor finish and refresh the washroom.'},{id:'workshop',name:'Equipment bench',price:1150,jobs:1,seconds:9,copy:'Adds tool racks and cuts reload times by 20%.'},{id:'wing',name:'East Wing',price:2900,jobs:3,seconds:15,copy:'Adds a reception room and more space for furniture.'},{id:'loft',name:'Loft Renovation',price:5250,jobs:6,seconds:22,copy:'Renovates the upstairs suite and adds faster terminal work.'}];
const renovated=id=>biz().built.includes(id);
const clients=['Mara / Meridian','Noah / Alder','Inez / Harbor','Priya / Grayline','Drew / Northspan'];
let ofloor=0,carry=null,rotate=0,lastRing=-99,officePoll=0,phoneDue=0;
const now=()=>Date.now();
function biz(){return profile.business||(profile.business={jobs:0,rep:0,offers:0,deal:null,incoming:null,work:null,story:null,built:[],project:null,orders:[],inventory:[],deco:[],ledger:[],seq:1});}

function businessUpgrade(){const b=biz();if(!b.totals){const old=b.ledger.filter(q=>!/(deposit|withdraw)/i.test(q.label));const revenue=old.reduce((n,q)=>n+Math.max(0,q.delta),0),expenses=old.reduce((n,q)=>n+Math.max(0,-q.delta),0);b.totals={revenue,expenses};b.archiveNote=old.length>0&&b.ledger.length>=30;b.recent=old.filter(q=>/^(Story:|Completed:|Reduced fee:|Recovery:)/.test(q.label)).slice(0,6).map(q=>({title:q.label,client:'Legacy entry',amount:q.delta,result:q.delta>0?'Paid':'Closed'}));b.fieldClears=profile.next||0;b.paper=null;b.inFlight=null;b.work=null;b.incoming=null;b.deal=null;b.story=null;const oldVault=profile.vault.filter(Boolean);profile.vault=[...oldVault.slice(0,5),null,null,null,null,null].slice(0,5);b.legacy=b.inventory.splice(0).concat(oldVault.slice(5));save();}return b;}
function cash(delta,label,transfer=false){if(!transfer&&!label.startsWith('Milepost'))tactile(delta>0?'cash':'console',null,.68);const b=businessUpgrade();profile.bank+=delta;if(!transfer){if(delta>=0)b.totals.revenue+=delta;else b.totals.expenses-=delta;}b.ledger.unshift({delta,label,transfer});b.ledger=b.ledger.slice(0,30);save();}

function makeOffer(){const b=businessUpgrade(),n=b.offers++,c=clients[n%clients.length],ceiling=clamp((b.fieldClears||0)+1,1,missions.length),unseen=Array.from({length:ceiling},(_,i)=>i).filter(i=>!b.siteClears?.[i]),m=unseen.length?unseen[unseen.length-1]:n%ceiling,site=missions[m],fee=site.fee+Math.round(Math.random()*2)*55+Math.min(8,b.rep)*18;return {id:n+1,name:c,line:site.site+' · '+site.floors.length+' '+(site.floors.length===1?'floor':'floors')+'. '+site.brief,title:site.name,mission:m,price:fee,round:0,reply:''};}
function ring(){const [v,pan]=spatial({x:.50,z:-3.48,cy:1.02});for(const lag of [0,.21]){tone(780,762,.15,.153*v,'triangle',lag,pan);tone(1036,1008,.119,.079*v,'sine',lag+.013,pan);grit(.12,.057*v,2240,pan,lag);}}
function officeTick(){paybackTick();if(raid)return;County.update();economyTick();livingTick(.20);const b=biz(),ts=now();if(b.project&&ts>=b.project.ready){const q=projects.find(p=>p.id===b.project.id);b.built.push(q.id);b.project=null;save();officeBuild();tactile('wood');notice(q.name+' is open.');}if(b.work&&ts>=b.work.ready){const w=b.work;b.work=null;b.jobs++;b.rep=clamp(b.rep+(w.win?1:-1),0,12);cash(w.price,(w.win?'Completed: ':'Reduced fee: ')+w.name);sfx('core');notice((w.win?'Job completed: ':'Client reduced the fee: ')+dollars(w.price)+' collected.');}if(!b.escrow&&!b.incoming&&!b.deal&&!b.paper&&t>=phoneDue){b.incoming=makeOffer();save();}if(b.incoming&&!b.escrow&&hub&&!districtInterior&&!ofloor&&cityDefenseArea(x,z)&&t-lastRing>3.8){lastRing=t;ring();notice('The office phone is ringing. Press E at the handset.');}}

function phone(){animateAction('phone',.9);tactile('phone');const b=businessUpgrade();if(!b.deal&&b.incoming){b.deal=b.incoming;b.paper={...b.deal};tactile('paper');b.incoming=null;save();}const d=b.deal;if(!d){panel('CORSONES CONSULTING / PHONE','Office phone','<p>No caller on the line.</p>',[['Request another lead',()=>{b.incoming=makeOffer();save();phone();}],['Back to office',()=>play()]]);return;}
const options=[['Leave contract on desk',()=>{b.paper={...d};b.deal=null;phoneDue=t+8;save();notice('Contract on the desk. Press E on the paper to choose your approach.');play();}],['Decline offer',()=>{if(b.paper?.id===d.id)b.paper=null;b.deal=null;phoneDue=t+6;save();notice('Offer declined. No charge.');play();}]];
if(!d.round){if(!d.counter){const extra=Math.max(25,Math.round(d.price*(.10+Math.random()*.065)/5)*5);d.counter={extra,ask:d.price+extra,prob:clamp(.58+Math.random()*.18-extra/d.price*.5,.45,.75)};save();}options.unshift(['Counter at '+dollars(d.counter.ask)+' (+'+dollars(d.counter.extra)+')',haggle]);}options.push(['Hang up for now',()=>play()]);panel('CORSONES CONSULTING / INCOMING CALL',d.name,'<div class="briefmeta"><strong>'+d.title+'</strong><span>'+dollars(d.price)+' OFFER</span></div><p>“'+d.line+'”</p><p class="dossierNote">'+(d.reply||'Make one counteroffer or keep the current fee on the desk.')+'</p>',options);}
function haggle(){const b=biz(),d=b.deal;if(!d||d.round||!d.counter)return;d.round=1;const won=Math.random()<d.counter.prob;if(won)d.price=d.counter.ask;d.reply=won?'Counteroffer accepted. New fee: '+dollars(d.price)+'.':'Counteroffer declined. Original fee remains '+dollars(d.price)+'.';if(b.paper?.id===d.id)b.paper={...d};save();phone();}

function records(){const b=businessUpgrade(),{revenue,expenses}=b.totals;panel('OFFICE COMPUTER / FILES','Files','<div class="file-grid"><section>Revenue<b>'+dollars(revenue)+'</b></section><section>Expenses<b>'+dollars(expenses)+'</b></section><section>Net profit<b>'+dollars(revenue-expenses)+'</b></section></div><p>Available '+dollars(profile.bank)+' · Vault '+dollars(profile.vaultCash)+' · '+b.jobs+' paid jobs</p><p><small>Starting cash and vault transfers are excluded from profit.'+(b.archiveNote?' Older saves include only the retained transaction history.':'')+'</small></p><h2>Recent jobs</h2>'+(b.recent.length?'<ol>'+b.recent.map(j=>'<li><b>'+j.title+'</b> · '+j.client+' · '+j.result+' · '+dollars(j.amount)+'</li>').join('')+'</ol>':'<p>No completed or failed jobs yet.</p>'),[['Back to computer',computer]]);}
function computer(){quickOfficePC();}
function construction(){upgradeHub();}



function placement(){const q=v=>Math.round(v*4)/4,dy=-Math.sin(pitch),reach=dy>.19?clamp((height-.04)*Math.cos(pitch)/dy,1.05,3.05):1.65;return [q(x+Math.sin(yaw)*reach),q(z-Math.cos(yaw)*reach)];}
// Measure the visible mesh, including leaves, armrests, handles and stand feet.
const decorSizes=new Map();
function decorSize(key){
 if(decorSizes.has(key))return decorSizes.get(key);
 const prior=V;V=[];
 try{
  decorModel(key,0,0,0,'ok');
  let w=0,d=0,h=0;
  for(let i=0;i<V.length;i+=10){
   w=Math.max(w,Math.abs(V[i]));d=Math.max(d,Math.abs(V[i+2]));h=Math.max(h,V[i+1]);
  }
  const size=[w,d,h];decorSizes.set(key,size);return size;
 }finally{V=prior;}
}
function footprint(a,b,w,d,r=0){
 const c=Math.cos(r*Math.PI/2),s=Math.sin(r*Math.PI/2);
 const u=Math.abs(c)*w+Math.abs(s)*d,v=Math.abs(s)*w+Math.abs(c)*d;
 return {a,b,w,d,c,s,l:a-u,r:a+u,f:b-v,k:b+v};
}
function decorRect(key,a,b,r){const [w,d]=decorSize(key);return footprint(a,b,w,d,r);}
function intersectsDecor(p,q,pad=.065){
 if(p.r+pad<=q.l||q.r+pad<=p.l||p.k+pad<=q.f||q.k+pad<=p.f)return false;
 // Test both local axes of each rectangle, including edge crossings.
 const x=q.a-p.a,z=q.b-p.b,co=Math.abs(p.c*q.c+p.s*q.s),si=Math.abs(p.s*q.c-p.c*q.s);
 return Math.abs(x*p.c+z*p.s)<p.w+q.w*co+q.d*si+pad&&
  Math.abs(z*p.c-x*p.s)<p.d+q.d*co+q.w*si+pad&&
  Math.abs(x*q.c+z*q.s)<q.w+p.w*co+p.d*si+pad&&
  Math.abs(z*q.c-x*q.s)<q.d+p.d*co+p.w*si+pad;
}
let decorFixed=[],decorPlaced=[];
function reserveOffice(){
 decorFixed=sol.filter(o=>o.l<11&&o.r> -12&&o.f<5.6&&o.k> -5.6&&o.v<1.8&&o.t>.04)
  .map(o=>footprint((o.l+o.r)/2,(o.f+o.k)/2,(o.r-o.l)/2,(o.k-o.f)/2));
 for(const q of decorDoorZones[ofloor])decorFixed.push(footprint(q.x,q.z,q.rx,q.rz));
 for(const q of [...officeStations(),...cityPoints()]){
  if(q.x>=-12&&q.x<=11&&Math.abs(q.z)<5.6)decorFixed.push(footprint(q.x,q.z,.73,.73));
 }
 // Keep permanent approaches open even when a station is inactive.
 const lanes=ofloor?[
  [0,-1.2,.58,3.3],[-1.7,2.4,2.25,.55],[-3.9,-4.88,.72,.37],[3.9,-4.88,.72,.37],
  [-3.9,4.78,.45,.46],[3.9,4.78,.45,.46]
 ]:[
  [.55,1.2,1.05,4.1],[-.94,-2.74,2.07,.65],[-3.78,-3.48,1.18,1.09],
  [-3.5,3.87,1.52,1.61],[3.4,-3.7,1.68,1.84],[-3.32,1.49,.64,1.42],
  [-4.2,0,4.82,.58],[cityDoorX,-2.54,.72,2.91],[-9.66,-2.98,1.5,.54],
  [-7.9,1.96,1.72,.56]
 ];
 if(!ofloor&&renovated('wing'))lanes.push([5.1,0,4.2,.59],[9,-1.82,.58,1.96]);
 for(const q of lanes)decorFixed.push(footprint(...q));
}
function decorFits(rect){
 if(!Number.isFinite(rect.l+rect.r+rect.f+rect.k)||rect.f< -5.04||rect.k>5.06)return false;
 if(rect.l< -4.57&&(ofloor||rect.r> -5.36||rect.l< -11.62||rect.k>2.93))return false;
 if(rect.r>4.57&&(ofloor||!renovated('wing')||rect.l<5.36||rect.r>10.58))return false;
 return !decorFixed.some(o=>intersectsDecor(rect,o))&&!decorPlaced.some(o=>intersectsDecor(rect,o));
}
function placementOK(k,a,c){
 if(!goods[k]||!decorAvailable())return false;
 const rect=decorRect(k,a,c,rotate);
 return decorFits(rect)&&!intersectsDecor(rect,footprint(x,z,.32,.32))&&walkLine(x,z,a,c);
}
function furnish(k,a,b,r,preview=false){
 const start=V.length;
 decorModel(k,a,b,r,preview);
 if(cityDecorTier[k]){
  const co=Math.cos(r*Math.PI/2),si=Math.sin(r*Math.PI/2);
  for(let i=start;i<V.length;i+=10){
   const u=V[i]-a,v=V[i+2]-b,n=V[i+3],m=V[i+5];
   V[i]=a+u*co-v*si;V[i+2]=b+u*si+v*co;V[i+3]=n*co-m*si;V[i+5]=n*si+m*co;
  }
 }
 if(!preview&&k!=='rug'){
  const {l,r:right,f,k:back}=decorRect(k,a,b,r);
  sol.push({l,r:right,f,k:back,v:0,t:decorSize(k)[2]});
 }
}
function furnishOffice(b){
 decorPlaced=[];reserveOffice();
 const pieces=(b.deco??=[]).filter(o=>o.f===ofloor&&goods[o.k]),invalid=[];
 for(const o of pieces){
  const rect=decorRect(o.k,o.x,o.z,o.r??0);
  if(decorFits(rect))decorPlaced.push(rect);else invalid.push(o);
 }
 let packed=0;
 // Keep good placements, then search along free walls facing the room.
 const rooms=ofloor?[[-4.56,4.56,-5,5]]:[[-4.56,4.56,-5,5],[-11.6,-5.4,-5,2.9]];
 if(!ofloor&&renovated('wing'))rooms.push([5.4,10.55,-5,5]);
 for(const o of invalid){
  let best=null,score=Infinity;
  const depth=decorSize(o.k)[1]+.12;
  function trySpot(a,b,r){
   const dist=Math.hypot(a-(Number.isFinite(o.x)?o.x:0),b-(Number.isFinite(o.z)?o.z:0));
   if(dist>=score)return;
   const rect=decorRect(o.k,a,b,r);
   if(!decorFits(rect)||intersectsDecor(rect,footprint(x,z,.36,.36)))return;
   score=dist;best={a,b,r,rect};
  }
  for(const [l,r,f,k] of rooms){
   for(let i=l;i<r;i+=.25){trySpot(i,f+depth,0);trySpot(i,k-depth,2);}
   for(let j=f;j<k;j+=.25){trySpot(l+depth,j,3);trySpot(r-depth,j,1);}
  }
  if(best){
   Object.assign(o,{x:best.a,z:best.b,r:best.r});decorPlaced.push(best.rect);
  }else{
   b.deco.splice(b.deco.indexOf(o),1);(b.legacy??=[]).push(o.k);packed++;
  }
 }
 for(const o of b.deco)if(o.f===ofloor&&goods[o.k])furnish(o.k,o.x,o.z,o.r??0);
 if(invalid.length&&!survival&&!devRun){
  save();fitToast('Office layout updated',packed?'Extra items will return to free hotbar slots.':'Moved obstructed furniture to open wall space.');
 }
}
function decorAvailable(){return hub&&!raid&&!survival&&!driving&&!districtInterior&&(ofloor||cityDefenseArea(x,z));}
function place(){
 if(!decorAvailable())return notice('Return to the office to place décor.');
 if(!carry){
  const next=profile.bar.findIndex(k=>goods[k]);
  if(next<0)return notice('Order décor from the office computer or collect it from the safe.');
  selectSlot(next);return notice(goods[carry].name+' · Preview selected');
 }
 animateAction('pickup',.55);
 fitHint('rotate',TouchPad.enabled?'Tap Rotate to turn the piece, then Place.':'Q and R rotate décor. X picks up a nearby piece.');
 const [a,c]=placement();if(held()!==carry){carry=null;return;}if(!placementOK(carry,a,c)){tactile('switch',null,.34);return notice('Leave room for walkways, furniture and doors.');}itemAudio(carry,1.05);biz().deco.push({k:carry,x:a,z:c,f:ofloor,r:rotate});notice(goods[carry].name+' placed.');takeSlot();officeBuild();}
function turnDecor(n){tactile('gear',null,.35);rotate=((rotate+n*.25)%4+4)%4;}
function pack(){if(!decorAvailable())return notice('Return to the office to pack décor.');fitHint('pack','Move close to a decoration to pack it into an empty slot.');const b=biz();let best=-1,d=1.8;for(const [i,o] of b.deco.entries())if(o.f===ofloor&&Math.hypot(o.x-x,o.z-z)<d){d=Math.hypot(o.x-x,o.z-z);best=i;}if(best<0)return notice('Move closer to a decoration.');const o=b.deco[best];if(!moveIntoBar(o.k))return notice('Hotbar full. Store an item first.');animateAction('pickup',.94);itemAudio(o.k);b.deco.splice(best,1);carry=o.k;rotate=o.r;save();officeBuild();notice(goods[o.k].name+(TouchPad.enabled?' packed. Tap Place to set it down.':' packed. V to place it again.'));}
function decorModel(k,x,z,r,preview=false){if(cityDecorTier[k])return cityDecorMesh(k,x,z,preview);const C=preview?(preview==='bad'?'#e17d6a':'#6fc9af'):goods[k].color,an=(r||0)*Math.PI/2,co=Math.cos(an),si=Math.sin(an),part=(dx,y,dz,w,h,l,c,m)=>{const n=V.length;box(dx,y,dz,w,h,l,preview?C:c,preview?6:m);for(let i=n;i<V.length;i+=10){const a=V[i],b=V[i+2],u=V[i+3],v=V[i+5];V[i]=x+a*co-b*si;V[i+2]=z+a*si+b*co;V[i+3]=u*co-v*si;V[i+5]=u*si+v*co;}};if(k==='rug')part(0,.022,0,1.24,.028,.79,C,5);if(k==='plant'){part(0,.18,0,.32,.35,.32,'#a4674f',7);for(let i=0;i<5;i++)part(Math.sin(i*2)*.15,.4+i*.10,Math.cos(i*2)*.13,.26,.14,.27,C,5);}if(k==='lamp'){part(0,.09,0,.33,.15,.30,'#4d5360',4);part(0,.65,0,.055,1.17,.055,C,4);part(0,1.26,0,.33,.24,.33,C,6);}if(k==='shelf'){part(-.40,.68,0,.055,1.35,.32,C,2);part(.40,.68,0,.055,1.35,.32,C,2);for(let i=0;i<4;i++){part(0,.16+i*.37,0,.86,.045,.32,C,2);for(let j=0;j<5;j++)part(-.28+j*.126,.31+i*.36,0,.087,.24,.21,j%2?'#728975':'#b19577',5);}}if(k==='sofa'){part(0,.24,0,1.18,.36,.62,C,5);part(0,.52,-.24,1.18,.49,.16,C,5);for(const d of [-1,1])part(d*.53,.43,0,.16,.30,.60,C,5);}if(k==='art'){part(0,.53,0,.08,1.05,.10,'#8a6c56',2);part(0,1.13,0,.65,.50,.08,C,7);for(let j=0;j<4;j++)part(-.23+j*.15,1.06+j*.05,.051,.12,.16,.015,j%2?'#dbb783':'#a4c4b1',5);}
const P=part;if(k==='clock'){P(0,.65,0,.09,1.22,.12,C,2);P(0,1.30,0,.38,.38,.18,C,2);P(0,1.30,.099,.31,.31,.016,'#e6dbc2',4);P(0,1.36,.114,.021,.117,.012,'#383e3b',4);P(.05,1.30,.114,.106,.018,.012,'#383e3b',4);P(0,.05,0,.42,.09,.26,C,2);}if(k==='credenza'||k==='locker'){const w=k==='locker'?.54:1.20,h=k==='locker'?1.25:.71;P(0,h/2,0,w,h,.46,C,k==='locker'?4:2);for(let n=0;n<3;n++){const Y=h*(.19+n*.29);P(0,Y,.238,w-.055,h*.26,.025,C,4);P(0,Y+.045,.264,.15,.036,.037,'#a8b4ac',4);}P(0,h+.027,0,w+.035,.055,.49,C,2);}if(k==='coffee'||k==='table'){const w=k==='table'?1.38:.68,d=k==='table'?.76:.45;P(0,.79,0,w,.10,d,C,2);for(const a of [-1,1])for(const b of [-1,1])P(a*(w/2-.09),.37,b*(d/2-.073),.067,.74,.065,'#465451',4);if(k==='coffee'){P(-.16,.99,-.06,.25,.30,.24,'#454f4e',4);P(-.16,.91,.09,.16,.12,.10,'#8a6f54',4);for(let i=0;i<3;i++)P(.11+i*.061,.883,.06,.05,.082,.05,'#cab59b',0);}}if(k==='bench'){P(0,.38,0,1.2,.17,.44,C,5);for(const i of [-1,1])P(i*.49,.16,0,.09,.32,.37,'#465453',4);P(0,.49,0,1.17,.09,.41,'#82766a',5);}if(k==='board'||k==='screen'){for(const i of [-1,1]){P(i*.43,.57,0,.058,1.14,.058,'#505c58',4);P(i*.43,.045,0,.08,.09,.41,'#505c58',4);}P(0,k==='board'?1.23:.82,0,.91,k==='board'?.57:1.05,.085,C,k==='board'?0:5);if(k==='board'){P(-.17,1.25,.052,.24,.025,.012,'#778b8c',4);P(.10,1.09,.051,.22,.024,.013,'#738a80',4);P(0,.91,.058,.88,.038,.08,'#9ba6a1',4);}}if(k==='fan'){P(0,.04,0,.46,.08,.42,C,4);P(0,.58,0,.055,1.08,.055,C,4);P(0,1.15,0,.42,.42,.102,C,4);P(0,1.15,.055,.35,.35,.012,'#2d413f',4);for(let i=0;i<6;i++)P(-.13+i*.052,1.15,.07,.013,.33,.015,C,4);}if(k==='water'){P(0,.43,0,.34,.86,.33,'#abb7b0',4);P(0,1.04,0,.29,.37,.29,C,4);P(0,1.17,0,.31,.08,.31,'#a8c3c6',4);P(0,.71,.173,.22,.14,.02,'#5d7475',4);P(-.055,.74,.20,.046,.05,.045,'#629ca9',6);P(.055,.74,.20,.046,.05,.045,'#a6634e',6);}}



let gnome=null,gnomeDue=Infinity;
const neighbors=(x,z)=>[[x,z],[x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]].find(([a,b])=>!blocked(a,b,.20));
const oddChance=roll=>roll<.10;
function oddRaid(num){const saved=profile.nightRoll;if(saved?.num===num)return saved.rare;const rare=oddChance(Math.random());profile.nightRoll={num,rare};save();return rare;}
function gnomeHome(){return [-4.32,1.55];}
function resetGnome(){gnome=null;gnomeDue=t+17+Math.random()*14;}
function spawnGnome(aid=false){const [a,b]=neighbors(...gnomeHome())||[-2,1.6];gnome={x:a,z:b,fx:1,fz:0,role:0,plan:0,path:[],i:0,aid,goHome:false,next:t+2.2,glow:0};}
function wanderGnome(dt){if(ofloor||raid)return;if(!gnome&&t>=gnomeDue)spawnGnome();if(!gnome)return;const g=gnome,walk=[[ -3.35,1.8],[-2.42,2.45],[-1.0,2.84],[1.15,2.3],[-1.6,1.8],gnomeHome()];let q=walk[g.i],look=neighbors(...q)||q;if(Math.hypot(g.x-look[0],g.z-look[1])<.25){if(++g.i>=walk.length){resetGnome();gnomeDue=t+38+Math.random()*42;return;}g.plan=0;}else go(g,...look,dt,.89);}
function bossLoss(n){CombatHUD.incoming(raid?.boss);const taken=Math.min(armor,Math.ceil(n*.44));armor-=taken;Motion.armorBreak(taken);hp=Math.max(0,hp-(n-taken));flash=.62;sfx('hit');if(!hp)raidEnd(false);}
function startNight(){const [a,b]=neighbors(0,4.72)||[2.2,4.62];raid.boss={x:a,z:b,fx:0,fz:-1,h:680,plan:0,path:[],last:[0,-1.87],wind:null,recover:0,attackAt:t+2,pattern:0,stagger:0};spawnGnome(true);tactile('horror');notice('The lights dim. Something tall is in the office.');}
function nightTick(dt){const b=raid.boss;if(!b||b.h<=0)return raidEnd(true);const g=gnome,d=Math.hypot(x-b.x,z-b.z),vis=!inSmoke(b.x,b.z,x,z)&&ray(b.x,b.z,x,z,1.52,height-.08);if(vis)b.last=[x,z];
 if(g){const near=Math.hypot(g.x-b.x,g.z-b.z);if(t>=g.next){if(near<8.6&&ray(g.x,g.z,b.x,b.z,.56,1.18)){g.glow=t+.38;b.h=Math.max(0,b.h-(b.h<340?32:25));b.wind=null;b.stagger=t+1.15;b.attackAt=t+2.9;g.next=t+5.4;tone(520,770,.21,.13,'sine');notice('The gnome breaks its focus. Attack while it is stunned.');if(!b.h)return raidEnd(true);}else g.next=t+.45;}if(near>2.0){const [a,c]=neighbors(b.x+Math.sin(t*.75)*2.1,b.z+Math.cos(t*.75)*2.1)||[-2,1.2];go(g,a,c,dt,2.55);}}
 if(t<b.stagger)return;
 if(b.wind){if(t<b.wind.until)return;const q=b.wind;b.wind=null;const dist=Math.hypot(x-q.x,z-q.z);if(q.kind==='mark'){if(dist<1.63&&ray(b.x,b.z,x,z,1.32,height))bossLoss(41);}else if(vis&&d<8.6&&height>1.29){bossLoss(31);}if(!raid)return;b.recover=t+1.2;b.attackAt=t+(b.h<340?2.25:3.1);tone(104,58,.28,.17,'triangle');return;}
 if(t<b.recover)return;
 if(vis&&t>=b.attackAt&&d<9){const kind=(b.pattern++%2===0)?'mark':'sweep';b.wind={kind,x,z,until:t+(kind==='mark'?1.03:1.00)};tone(kind==='mark'?190:320,130,.53,.17,'triangle');return;}
 if(d>2.65||!vis)go(b,...b.last,dt,b.h<340?2.1:1.68);
}
function gnomeModel(){if(!gnome||ofloor)return;const g=gnome,j=.04*Math.sin(t*10),a=g.x,b=g.z;for(const i of [-1,1])atlasLathe(a+i*.096,b+i*j,[[0,.069],[.095,.087],[.16,.049]],'#453744',5,10);
 const y=.015*Math.abs(Math.sin(t*10));
 atlasLathe(a,b,[[.1,.13],[.16,.18],[.27+y,.16],[.4+y,.106]],'#407563',5,14);
 atlasLathe(a,b,[[.35+y,.09],[.47+y,.132],[.57+y,.114]],'#d79773',0,16);
 atlasLathe(a+g.fx*.083,b+g.fz*.083,[[.21+y,.002],[.39+y,.108],[.445+y,.1]],'#eee4cb',5,12);
 atlasLathe(a,b,[[.54+y,.15],[.58+y,.153],[.61+y,.128],[.86+y,.01]],'#aa3446',5,16);
 for(const i of [-1,1])atlasLathe(a+g.fx*.12+i*g.fz*.045,b+g.fz*.12-i*g.fx*.045,[[.47+y,.01],[.50+y,.016],[.51+y,.003]],'#342d30',5,8);
 if(t<g.glow){box(a,.59,b,.50,.052,.50,'#89e9c1',6);const q=raid?.boss;if(q)for(let i=1;i<=8;i++){const f=i/9;box(a+(q.x-a)*f,.53+f*.72,b+(q.z-b)*f,.07,.07,.07,'#a6f0c7',6);}}}
function nightModel(){const b=raid?.boss;if(!b||!b.h)return;const a=b.x,c=b.z,fl=t<b.stagger?'#7bc4ac':b.wind?'#cab1e2':'#d3cbda';const d=.05*Math.sin(t*3);
 if(Residents.state.ready){
  const look=castMember(3,'#292439','visitor');look.visitor=true;look.skin=fl;look.hair='#ddd6e9';
  Residents.queue(a,c,0,Math.atan2(x-a,c-z),t<b.stagger?'stagger':b.wind?'guard':'lurch',t*.57,look,4);
 }else{box(a,2.57+d,c,.31,.46,.28,fl,0);box(a,1.71,c,.55,.95,.33,'#222031',5);box(a,1.9,c+.176,.12,.52,.025,'#51475e',8);for(const i of [-1,1]){box(a+i*.19,.57,c,.145,1.08,.16,'#1c1b2a',5);box(a+i*(b.wind?.48:.36),1.49+d,c,.121,1.24,.115,'#32273b',5);box(a+i*(b.wind?.48:.36),.83+d,c,.104,.19,.112,'#9c8aa2',0);}}if(b.wind?.kind==='mark')for(let i=0;i<24;i++){const k=i*Math.PI/12;box(b.wind.x+Math.cos(k)*1.63,.055,b.wind.z+Math.sin(k)*1.63,.17,.036,.17,'#e383b5',6);}}
function bossHud(){const hud=$('nightBoss'),q=raid?.boss;hud.hidden=!(q&&mode==='play');if(hud.hidden)return;$('nightHealth').value=q.h;$('nightCue').textContent=t<q.stagger?'GNOME STUN · Attack now':q.wind?.kind==='mark'?'SHADOW MARK · Leave the ring':q.wind?.kind==='sweep'?'HIGH SWEEP · Crouch or break sight':'';}
const safeSpot={kind:'safe',x:-4.83,z:-3.65,label:'Inspect loose wall panel'};
function dueRaid(){return !!businessUpgrade().escrow;}
function paybackTick(extracted=false){
 if(mode!=='play'||!hub||raid||survival||driving||districtInterior||ofloor||County.air||
    !cityDefenseArea(x,z)||!biz().escrow||biz().businessMissions?.active||biz().getaway||activeJob||Patrol.wanted)return;
 if(!extracted&&Crew.city&&Crew.team().length)return;
 raid={num:profile.raidDone+1,driveAt:t,starts:t+4.1,ends:t+79};raid.rare=oddRaid(raid.num);if(raid.rare){raid.ends=t+104;gnome=null;}runBar=profile.bar.slice();if(!runBar.some(k=>arms[k]))runBar[0]='glock';
 slot=Math.max(0,runBar.findIndex(k=>arms[k]));carry=null;hp=100;armor=0;mag={};stock={};for(const k of runBar.filter(k=>arms[k])){mag[k]=arms[k].mag;stock[k]=arms[k].pack;}reload=0;lastShot=-10;shots=disabled=alerts=seenPeak=0;tossed=[];smoke=decoy=radio=beam=impact=contact=null;contactAt=-99;broadcast={time:t};markContact(0,-1.87,'sight');alarm=false;deck=0;floorBots=[[]];bots=floorBots[0];cameras=[];bolts=[];play();Dispatch.say(raid.rare?'boss':raid.num%2?'van':'ambush',4);tactile('engine',{x:3,z:10.68});notice(raid.rare?'The lights flicker · Something is inside':'A van pulls up · Protect the office');}

function shoveRaider(){
 if(!raid||raid.rare||t<(raid.pushAt||0))return;
 raid.pushAt=t+.72;Motion.swish();
 const [n]=bots.filter(n=>n.raider&&n.h>0&&Math.hypot(n.x-x,n.z-z)<1.85&&
  (n.x-x)*Math.sin(yaw)-(n.z-z)*Math.cos(yaw)>.25&&walkLine(x,z,n.x,n.z))
  .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
 if(!n)return;
 n.stun=t+.86;n.lock=0;Motion.thump(n);
 for(let i=0;i<6;i++){
  const a=n.x+.11*Math.sin(yaw),b=n.z-.11*Math.cos(yaw);
  if(blocked(a,b,.29))break;
  n.x=a;n.z=b;
 }
}
function raidTick(dt){if(t>=raid.ends)return raidEnd(false);if(t<raid.starts)return;if(raid.rare){if(!raid.boss)startNight();return nightTick(dt);}if(!raid.spawned){raid.spawned=true;raid.steal=0;for(let j=0;j<Math.min(4,2+raid.num);j++){const xx=2.5+j*.52,zz=9.65+j*.36;const g=makeBot([[xx,zz],[.95,6.55],[.91,3.75],[0,-2.45]],false);g.role=j===0?2:j===1?1:3;g.h=35;g.raider=true;g.streetLook=(raid.num*3+j)%12;g.state='pursuit';g.fx=0;g.fz=-1;g.burst=g.rounds=g.lock=0;g.d=0;g.cool=t+.9;g.entry=1;bots.push(g);}sfx('alarm');notice('The van stops. The crew is moving to your front door.');}
for(const g of bots){if(!g.h||g.entry===0||t<g.stun)continue;const q=g.route[g.entry];if(!q){g.entry=0;continue;}if(Math.hypot(q[0]-g.x,q[1]-g.z)<.38){g.entry++;g.plan=0;if(g.entry===2&&!doorOpen){doorOpen=true;tactile('door',{x:.95,z:5.5},1.65);officeBuild();notice('The crew breached the front door.');}if(g.entry>=g.route.length)g.entry=0;}else go(g,...q,dt,2.55);}
ai(dt);if(!raid||mode!=='play')return;if(bots.every(g=>!g.h))return raidEnd(true);const atDesk=bots.some(g=>g.h&&Math.hypot(g.x,g.z+2.45)<.92);raid.steal=atDesk?raid.steal+dt:Math.max(0,raid.steal-dt);if(raid.steal>=9)return raidEnd(false);}
function recordJob(job,reward,result){const b=biz();b.recent.unshift({title:job.title,client:job.name,amount:reward,result});b.recent=b.recent.slice(0,6);}
function raidEnd(win){if(!raid)return;const num=raid.num,b=biz(),hold=b.escrow,amount=hold?.amount||0;profile.raidDone=num;profile.nightRoll=null;b.escrow=null;raid=null;gnome=null;bots=[];bolts=[];flash=0;$('hurt').style.opacity=0;if(hold)recordJob(hold,win?amount*2:0,win?'Payback repelled':'Payout lost to Payback');if(win&&amount){b.jobs++;cash(amount*2,'Payback secured: '+hold.title);}else save();sfx(win?'win':'loss');panel('CORSONES CONSULTING / PAYBACK REPORT',win?'Office secured':'Payout lost','<p>'+(win?'Double contract payout: '+dollars(amount*2):'Latest contract forfeited: '+dollars(amount))+'</p><p>Previous earnings and the wall safe were untouched.</p>'+(hold?.intel?'<p>Sundial intel secured.</p>':''),[['Return to office',enterOffice]],'end');Dispatch.say(win?'missionAccomplished':'missionFailed',3,0);}
const officePoints=[{kind:'desk',x:-.29,z:-3.55,label:'Contracts desk'}];
function wingLift(){return renovated('wing')?9:3.82;}
function officeStations(){const b=biz();if(ofloor)return [{kind:'stairs',x:-3.55,z:3.85,label:'Lift to ground floor'},{kind:'pc',x:0,z:-4.12,label:'Office computer'}];const k=kioskHere();return [zombiePoster,...baseRoomStations(),...businessSafeStations(),...(k?[{kind:k.kind,x:k.x,z:k.front+3.78,label:k.name+' counter'}]:[]),...(nearMart()?[{kind:'mart',x:2.9,z:22.94,label:'Milepost counter'}]:[]),{kind:'door',x:.95,z:5.47,label:doorOpen?'Close front door':'Open front door'},...officePoints.filter(o=>o.kind!=='desk'||b.paper&&!b.escrow).map(o=>o.kind==='desk'?{...o,label:'Sign contract · '+b.paper.title}:o),{...safeSpot,label:profile.vaultFound?'Hidden safe':safeSpot.label},{kind:'phone',x:.50,z:-3.48,label:b.incoming?'Answer ringing phone':'Office phone'},{kind:'pc',x:-2.04,z:-3.62,y:1.32,label:'Office computer'},...(renovated('loft')?[{kind:'stairs',x:wingLift(),z:renovated('wing')?-3.5:1.8,label:'Lift to office loft'}]:[])];}

let jumpUntil=-1,queuedTap=null;
function clearPresses(){jumpUntil=-1;queuedTap=null;}
let jumpY=0,jumpV=0,stanceY=STAND_EYE;
function land(){clearPresses();Motion.resetFeet();jumpY=jumpV=0;stanceY=STAND_EYE;crouch=false;}
function hop(){if(mode!=='play'||driving||survival?.down)return;
 if(jumpY>.008||jumpV!==0){
  if(jumpV<0)jumpUntil=t+.12;
  return;
 }
 jumpUntil=-1;jumpV=4.7;grit(.15,.06,1300);}
function updateJump(dt,wantsCrouch){const target=wantsCrouch?CROUCH_EYE:STAND_EYE;const delta=target-stanceY;stanceY=Math.abs(delta)<=dt*7.4?target:stanceY+Math.sign(delta)*dt*7.4;if(jumpV||jumpY){jumpV-=13.6*dt;jumpY+=jumpV*dt;if(jumpY<=0){Motion.land(wantsCrouch);jumpY=jumpV=0;footAudio(acousticSurface(x,z),wantsCrouch,1.55);if(!hub||raid)sound(x,z,wantsCrouch?1.45:3.2);if(t<=jumpUntil)hop();}}height=stanceY+jumpY;}
function tri(points,col,m=0){const c=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255);for(const q of points)V.push(...q,0,0,1,...c,m);}
function streetWindows(u){const wall=fitColor('office','paint',u?'#9a998a':'#999180'),z=-5.50;for(const [x,w] of [[-4.55,.9],[0,2.10],[4.55,.9]])box(x,1.55,z,w,3.1,.22,wall,0,true);for(const x of [-2.5,2.5]){box(x,.45,z,2.90,.90,.23,wall,0,true);box(x,2.78,z,2.9,.64,.23,wall,0,true);sol.push({l:x-1.45,r:x+1.45,f:z-.045,k:z+.045,v:.88,t:2.48});box(x,1.68,z-.16,2.86,1.50,.05,u?'#7a9c9e':'#779ba1',6);for(let i=0;i<7;i++){const v=x-1.28+i*.39,h=.32+(i*11%8)*.11;box(v,1.01+h/2,z-.095,.31,h,.024,i%3?'#4b646b':'#596e73',4);for(let k=0;k<3;k++)if((i+k)%2===0&&k*.19<h-.05)box(v,1.08+k*.19,z-.073,.048,.055,.02,'#cfc297',6);}for(const l of [-1,1]){box(x+l*1.45,1.68,z+.09,.095,1.58,.10,'#505652',4);box(x,1.68+l*.79,z+.09,2.96,.09,.11,'#676960',4);}box(x,.90,z+.17,3.05,.085,.34,'#706e60',4);if(!u){const dx=x+.12;for(const [a,b,c,d,e,f] of [[-1.38,2.41,-.37,2.41,-.81,1.88],[-1.38,2.40,-.83,1.86,-1.38,1.17],[1.38,2.41,.35,2.41,.75,2.03],[1.38,.96,.56,.96,.89,1.40],[-1.37,.96,-.28,.96,-.77,1.31]])tri([[dx+a,b,z+.16],[dx+c,d,z+.16],[dx+e,f,z+.16]],'#a4b6ac',4);for(let i=0;i<24;i++){const X=x+Math.sin(i*4.4)*1.32,Z=-5.1+(i*17%13)*.087;tri([[X,.028,Z],[X+.095,.029,Z+.021],[X+.02,.03,Z+.112]],i%2?'#879e96':'#b6c6bb',4);}for(let i=0;i<6;i++){box(x,2.25-i*.095,z+.18,2.66-(i%2)*.25,.034,.067,'#8d876d',4);}}else{box(x,1.68,z+.12,.053,1.49,.08,'#848c85',4);box(x,1.53,z+.12,2.84,.06,.07,'#848c85',4);}}}
function washroom(u){const dirty=!u;box(-3.43,-.068,4.06,2.98,.16,2.76,dirty?'#6b766f':'#a6ada2',0);for(let k=0;k<11;k++){box(-4.9+k*.277,.018,4.05,.013,.012,2.70,'#53645e',4);box(-3.48,.019,2.73+k*.247,2.96,.012,.013,'#53645e',4);}const c=fitColor('bath','paint',dirty?'#7b8074':'#a5aba0');fitFloorMesh('bath',-3.43,4.06,2.94,2.70,.027);fitBase('bath',-2.026,4.04,.04,2.65);if(bath().light!==false)fitGlow('bath',-3.34,3.96,.95,.57,2.87);box(-1.94,1.53,4.04,.12,3.06,2.68,c,0,true);box(-4.42,1.48,2.70,1.04,2.96,.14,c,0,true);box(-2.28,1.48,2.70,.63,2.96,.14,c,0,true);box(-3.39,2.78,2.70,1.65,.36,.15,c,0);box(-3.39,2.42,2.61,1.56,.29,.07,'#354941',4);sign('WC',-3.39,2.42,2.55,-1);box(-4.25,1.02,4.95,.47,.45,.24,'#a8b0a5',0,true);box(-4.25,.40,4.59,.40,.67,.51,'#b2bbb0',0,true);box(-4.25,.77,4.59,.48,.11,.52,'#c8d0c1',0);box(-4.25,.825,4.58,.25,.018,.28,'#59716f',4);if(!bath().owned.vanity){box(-2.68,.87,4.82,.66,.17,.44,'#b7c2b6',0,true);box(-2.68,.37,4.92,.18,.75,.22,'#939e94',0);box(-2.68,.965,4.71,.38,.017,.21,'#697f7b',4);box(-2.68,1.027,4.97,.08,.14,.074,'#a9b4ab',4);box(-2.68,1.54,5.31,.68,.61,.03,'#829499',4);}if(bath().light!==false)lamp(-3.37,4.19,1);if(dirty){box(-2.72,.02,3.94,.58,.024,.26,'#485e59',4);box(-3.88,.04,4.02,.16,.061,.12,'#b5ae96',0);}}
function sharedDesk(u){
 const oak=u?'#976748':'#765241',steel='#26353e';
 table(-.94,-3.63,3.56,1.03,oak);
 chair(-.64,-4.65,-1);
 box(-.94,.405,-3.26,3.34,.72,.08,steel,4);
 for(let i=0;i<25;i++)box(-2.5+i*.13,.41,-3.206,.083,.70,.046,oak,2);
 box(-.94,.76,-3.18,3.41,.036,.035,'#d7ac68',4);
 // An actual six-icon desktop on the in-world monitor.
 box(-2.04,1.01,-3.71,.082,.35,.09,steel,4);
 box(-2.04,1.32,-3.68,1.02,.61,.08,steel,4);
 box(-2.04,1.32,-3.635,.95,.54,.02,'#10362e',6);
 for(let i=0;i<desktopApps.length;i++)box(-2.04+(i-2)*.17,1.32,-3.618,.097,.097,.013,'#dec08a',6);
 box(-2.04,.875,-3.32,.62,.05,.22,steel,8);
 for(let j=0;j<3;j++)for(let i=0;i<11;i++)box(-2.30+i*.052,.905,-3.39+j*.06,.044,.013,.048,'#798489',4);
 box(-1.56,.89,-3.36,.106,.064,.165,steel,4);
 box(.50,.912,-3.48,.49,.11,.30,steel,7);
 box(.50,1.003,-3.52,.43,.07,.10,'#202a30',8);
 for(let i=0;i<12;i++)box(.4+(i%3)*.071,.977,-3.40+Math.floor(i/3)*.035,.034,.014,.026,'#b2bbba',4);
 box(-.66,.857,-3.55,1.34,.012,.64,'#254744',5);
 for(let j=0;j<3;j++)box(-.94+j*.024,.871+j*.013,-3.53,.41,.01,.46,'#c1ad85',5);
 box(-1.28,1.22,-3.94,.048,.74,.06,steel,4);
 box(-1.11,1.605,-3.94,.44,.068,.17,steel,4);
 box(-1.11,1.559,-3.94,.40,.023,.15,'#ffe6a9',6);
}
function officeWear(u){
 if(!u)for(let j=0;j<8;j++)box(-2.6+j*.28,.019,-2.76,.15,.005,.022,'#75695d',5);
}

let doorOpen=false;
function frontDoor(){if(doorOpen&&Math.abs(x-.95)<1.19&&Math.abs(z-5.5)<.4)return notice('Step clear of the front door.');animateAction('door',.7);doorOpen=!doorOpen;tactile(doorOpen?'door':'switch');officeBuild();notice(doorOpen?'Front door open':'Front door closed');}

let approach=null;
function boundary(x,z,w,d){sol.push({l:x-w/2,r:x+w/2,f:z-d/2,k:z+d/2,v:0,t:3.1,boundary:true});}
function tree(x,z,h,i){box(x,h*.27,z,.22,h*.54,.23,'#524538',2);box(x,h*.64,z,h*.43,h*.52,h*.42,i%2?'#3e664a':'#385642',5);box(x,h*.83,z,h*.29,h*.34,h*.29,'#547359',5);}
function vista(cx,cz,street=false){box(cx,-.117,cz,210,.16,205,'#526749',0);floor(cx,cz,192,street?8:7,19,'#484f51',-.015);for(let n=-22;n<=22;n++){if(street&&Math.abs(n)<5)continue;box(cx+n*4,.019,cz,1.55,.018,.058,'#b9a56a',4);}for(const lane of [-1,1])for(let i=0;i<23;i++){const x=cx-77+i*7.2,z=cz+lane*(street?27+i%3*4:23+i%3*6);tree(x,z,3.6+i%5*.68,i);}}

function siteDoors(f){const [l,r,u,d]=f.bounds,c=f.exit[0],wall=(a,b)=>f.walls.some(([x,z,y,q,...g])=>x===y?a===x&&b>=z&&b<=q&&!g.includes(b):b===z&&a>=x&&a<=y&&!g.includes(a)),pick=(a,ideal)=>Array.from({length:d-u-1},(_,i)=>u+i+1).sort((x,y)=>Math.abs(x-ideal)-Math.abs(y-ideal)).find(b=>!wall(a,b)&&!f.cover.some(([X,Z])=>Math.abs(X-a)<1&&Math.abs(Z-b)<1)&&!f.tasks.some(([,X,Z])=>X===a&&Z===b)&&!(f.power[0]===a&&f.power[1]===b))??ideal;return [[c,d,0,1,0],[l,pick(l,u+Math.floor((d-u)*.66)),-1,0,Math.PI/2],[r,pick(r,u+1),1,0,-Math.PI/2]].map(([a,b,dx,dz,y],i)=>({a,b,dx,dz,y,label:doorNames[i]}));}
function approachPoints(){return (M.doors||siteDoors(M)).map(({a,b,dx,dz,y,label})=>[label,...world(a+dx,b+dz),a,b,y]);}
function markDoors(){if(!M.doors)return;for(const o of M.doors){const [X,Z]=world(o.a,o.b),side=!!o.dx,xx=X+o.dx*(T*.5-.055),zz=Z+o.dz*(T*.5-.055);box(xx,1.16,zz,side?.09:1.26,2.27,side?1.26:.09,'#3e5654',4);box(xx,2.40,zz,side?.22:1.39,.16,side?1.39:.22,'#8ebda3',6);box(xx-(side?o.dx*.06:0)+(side?0:.43),1.03,zz-(side?0:o.dz*.06)+(side?.41:0),.09,.08,.09,'#c1ae80',4);if(!side)sign('EXIT',xx,2.68,zz-.06,-1);}}
const RADIO_WAIT=.5;let fieldSensors=[],outsideDoors=null;
function segmentHit(a,b,c,d,y0,y1,o){let lo=0,hi=1;for(const [p,v,min,max] of [[a,c-a,o.l,o.r],[b,d-b,o.f,o.k],[y0,y1-y0,o.v,o.t]]){if(Math.abs(v)<1e-8){if(p<=min||p>=max)return Infinity;continue;}const s=(min-p)/v,e=(max-p)/v;lo=Math.max(lo,Math.min(s,e));hi=Math.min(hi,Math.max(s,e));if(hi<=lo)return Infinity;}return lo;}
function clearShot(a,b,c,d,y0,y1){return !sol.some(o=>segmentHit(a,b,c,d,y0,y1,o)<1);}
function firingHeight(b){if(inSmoke(b.x,b.z,x,z))return null;for(const h of [height-.26,height-.065,Math.max(jumpY+.22,height-.56)])if(clearShot(b.x,b.z,x,z,1.34,h))return h;return null;}
function allyInLane(b,h){const dx=x-b.x,dz=z-b.z,q=dx*dx+dz*dz;if(q<.05)return false;return bots.some(g=>{if(g===b||!g.h)return false;const u=((g.x-b.x)*dx+(g.z-b.z)*dz)/q;return u>.09&&u<.96&&Math.hypot(g.x-b.x-dx*u,g.z-b.z-dz*u)<.30&&1.34+(h-1.34)*u>.22;});}
function inYard(a=x,b=z){if(hub||deck||!M.bounds)return false;const [l,r,u,d]=M.bounds,[L,U]=world(l,u),[R,D]=world(r,d);return a<L-T*.5||a>R+T*.5||b<U-T*.5||b>D+T*.5;}
function seam(x,z,w,d){box(x,1.57,z,w,3.14,d,(M.wallColor||themes[M.theme].wall),1,true);}
function groundShell(){const [l,r,u,d]=M.bounds,[L,U]=world(l,u),[R,D]=world(r,d),lo=L-T*.5,hi=R+T*.5,n=U-T*.5,s=D+T*.5,cx=(L+R)/2,cz=(U+D)/2,W=hi-lo,B=s-n,H=3.24*decks.length;vista(cx,s+10);floor(cx,s+5,W+12,5.8,0,'#8b907e',-.009);for(const X of [lo-3.0,hi+3.0])floor(X,cz,4.3,B+13,0,'#858c7c',-.018);floor(cx,n-3,W+12,5.6,0,'#7e8977',-.024);for(const row of [n,s])for(let a=l;a<=r;a++){const [X]=world(a,0);const door=M.doors.find(o=>o.dz&&row===s&&a===o.a);if(door){for(const q of [-1,1])seam(X+q*.735,row,.18,.19);box(X,2.70,row,1.44,.49,.21,'#61706b',1);box(X,2.37,row,1.27,.12,.22,'#92d8b3',6);floor(X,row+1.28,1.52,2.55,0,'#b2b2a0',.010);sign('ENTRY',X,2.85,row+.15);}else{seam(X,row,T+.012,.19);if(row===s){const glass=mi===3||mi===4||mi===6?.47:.90;box(X,1.74,row+.108,1.09,glass,.045,'#557577',4);box(X,1.74,row+.138,.051,glass,.023,'#84938a',4);box(X,1.63-glass*.5,row+.156,1.17,.065,.075,'#929b8e',4);}}}
for(const [q,X] of [[-1,lo],[1,hi]])for(let b=u;b<=d;b++){const [,Z]=world(0,b),door=M.doors.find(o=>o.dx===q&&o.b===b);if(door){for(const v of [-1,1])seam(X,Z+v*.735,.19,.18);box(X,2.70,Z,.21,.49,1.43,'#61706b',1);box(X,2.37,Z,.22,.12,1.27,'#92d8b3',6);floor(X+q*1.56,Z,3.15,1.53,0,'#a8ac9b',.010);}else seam(X,Z,.19,T+.012);}
if(H>3.25){const C=(M.wallColor||themes[M.theme].wall);for(const Z of [n,s])box(cx,3.18+(H-3.18)/2,Z,W,H-3.18,.22,C,1);for(const X of [lo,hi])box(X,3.18+(H-3.18)/2,cz,.22,H-3.18,B,C,1);for(let y=4.75;y<H;y+=3.24)for(let X=lo+1.2;X<hi-.7;X+=2.4)box(X,y,s+.145,1.3,.95,.063,'#57757a',4);}box(cx,H+.06,cz,W+.2,.19,B+.2,'#566661',4);
for(const q of [-1,1]){boundary(cx+q*(W/2+7.9),cz,.22,B+22);boundary(cx,cz+q*(B/2+10.1),W+16,.22);}
const props=mi===3||mi===4?'freight':mi===5||mi===6?'utility':mi>=8?'lobby':'dispatch';for(const [j,X,Z] of [[0,lo-4.6,s+3.3],[1,hi+4.7,s+3.6],[2,lo-4.2,n-3.3]]){roomProp(props,X,Z,j);box(X,.48,Z,.73,.94,.56,mi>=8?'#637972':'#64746c',4,true);}for(const e of fieldSensors){for(const off of [-1.17,1.17])box(e.x+off*e.sz,.55,e.z+off*e.sx,.10,1.10,.10,'#8c8264',4);}}
function outdoorPatrols(){if(mi<3||!M.doors)return [];const [l,r,u,d]=M.bounds,[L,U]=world(l,u),[R,D]=world(r,d);return [[[-4,3.9],[1.7,4.8],[-4.2,-1.1]],...(mi>=7?[[[4,2.2],[4.1,-3.7],[5,4.4]]]:[])].map((rr,i)=>{const b=makeBot(rr.map(([a,z])=>[(i?R:L)+a,D+z]));Object.assign(b,{role:mi>=7?2:0,h:roles[mi>=7?2:0].hp,rounds:0,burst:0,lock:0,d:0,field:true});return b;});}
function initSensors(){fieldSensors=mi>=6?outsideDoors.slice(0,mi>=8?2:1).map((o,i)=>{const [,X,Z,,,angle]=o;return {x:X-Math.sin(angle)*3,z:Z+Math.cos(angle)*3,sx:Math.abs(Math.sin(angle)),sz:Math.abs(Math.cos(angle)),active:true,i};}):[];}
function sensorAim(){if(!approach)return null;for(const e of fieldSensors)if(e.active&&Math.hypot(x-e.x,z-e.z)<1.25)return {kind:'sensor',label:'Disable perimeter sensor',e};return null;}
function scanSensors(ox,oz){for(const e of fieldSensors){if(!e.active||height-jumpY<1.18)continue;const a=e.sx?ox:oz,b=e.sx?x:z,k=e.sx?e.x:e.z;if((a-k)*(b-k)>0||Math.abs(b-a)<.001)continue;const n=(k-a)/(b-a),across=e.sx?oz+(z-oz)*n-e.z:ox+(x-ox)*n-e.x;if(Math.abs(across)>1.16)continue;e.active=false;tactile('switch');notice('Perimeter sensor tripped · Guards are checking this area.');for(const g of bots)if(g.h&&Math.hypot(g.x-e.x,g.z-e.z)<16){investigate(g,e.x,e.z,.20);g.waryUntil=t+6;}if(broadcast)markContact(e.x,e.z,'noise');}}

function startApproach(route=-1){approach=outsideDoors;const [,X,Z,,,angle]=outsideDoors[route]||outsideDoors[0],setback=route<0?4.4:1.45;x=X-Math.sin(angle)*setback;z=Z+Math.cos(angle)*setback;yaw=angle;pitch=0;land();height=STAND_EYE;}
let devRun=null,avatarMode=0;
function leaveDev(){if(!devRun)return;profile=devRun.career;devRun=null;activeJob=null;raid=null;replaying=false;}

function developerMaxBuild(){if(devRun)leaveDev();devRun={career:profile,maxBuild:true};profile=JSON.parse(JSON.stringify(profile));const b=businessUpgrade();profile.bank=999999;profile.vaultCash=99999;profile.office=9;profile.next=missions.length;profile.vaultFound=true;profile.raidDone=20;profile.bar=['glock','m4','awp','raygun','rocket'];b.jobs=99;b.rep=12;b.fieldClears=missions.length;b.built=[...new Set([...(b.built||[]),...projects.map(q=>q.id)])];b.project=null;b.incoming=null;b.deal=null;b.paper=null;b.inFlight=null;const c=cityState();c.tier=3;for(const q of cityLots)c.lots[q.id]=2;const L=living();L.frontRep=100;L.heat=0;for(const id of enterpriseSet)L.frontLevels[id]=5;const v=vehicleState();for(const id of Object.keys(vehicles))v.owned[id]=true;v.active='luxury';v.vanLevel=6;const f=fitState();for(const id of Object.keys(goods))f.owned[id]=Math.max(1,f.owned[id]||0);f.loot.jewelry=12;f.loot.contraband=12;const su=suite();su.owned={bed:true,display:true,bath:true};su.bed='premium';su.display='premium';save();enterOffice();x=0;z=10.5;yaw=Math.PI;pitch=-.08;land();officeBuild();notice('DEVELOPER MAX BUILD · spawned outside in the rebuilt district');}

function devMenu(){if(devRun)leaveDev();panel('DEVELOPER / MAP SELECTOR','Developer map selector','<p>Open any contract without unlocking it. Test runs do not affect your career save.</p><label>Start at <select id="devEntry"><option value="0">South entrance</option><option value="1">West entrance</option><option value="2">East entrance</option></select></label>',[...missions.map((m,i)=>[(i+1)+'. '+m.name+' / '+m.country,()=>devLaunch(i,Number($('devEntry').value))]),['Back to main menu',main]]);}
function devLaunch(i,door){leaveDev();devRun={career:profile};profile=JSON.parse(JSON.stringify(profile));profile.bar=['glock','m4','awp','med','smoke'];avatarMode=0;session=true;reset(i,true,door);activeJob={title:missions[i].name,name:'Developer preview',price:0};play();notice('Developer preview · Esc for map selector');}
function devResult(win){panel('DEVELOPER / FIELD REPORT',win?'Test extraction complete':'Test run ended','<p>No changes were made to career progress.</p>',[['Select another map',devMenu],['Return to main menu',main]],'end');}
// Move inward immediately at an obstruction. Ease back out as the view clears.
// A new scene, teleport or camera change must never inherit the old distance.
const boom={};
function cameraBoom(key,limit){
 const dt=t-boom.at;
 if(boom.key===key&&boom.scene===sol&&dt>=0&&dt<.15&&Math.hypot(x-boom.x,z-boom.z)<3)
  limit=Math.min(limit,boom.distance+(limit-boom.distance)*(1-Math.exp(-dt*10)));
 Object.assign(boom,{key,scene:sol,at:t,x,z,distance:limit});
 return limit;
}
function avatarCamera(r,u,f){
 // Front-facing outfit preview keeps its orbiting portrait camera.
 if(avatarMode===2){
  const dx=Math.sin(yaw),dz=-Math.cos(yaw);let d=2.52;
  for(;d>.67;d-=.15)if(!blocked(x+dx*d,z+dz*d,.12)&&ray(x,z,x+dx*d,z+dz*d,height,Math.max(1.4,height+.25)))break;
  if(d<=.67)return null;
  const eye=[x+dx*d,Math.max(1.40,height+.39),z+dz*d],ay=jumpY+(height-jumpY<1.2?.58:.98),dir=[x-eye[0],ay-eye[1],z-eye[2]],n=Math.hypot(...dir),F=dir.map(v=>v/n),R=[dz,0,-dx],U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
  return {eye,r:R,u:U,f:F};
 }
 // Third-person camera sits behind the operative but looks along the
 // same forward vector used by movement and hitscan aiming.
 const bx=-Math.sin(yaw),bz=Math.cos(yaw),sideX=Math.cos(yaw)*.22,sideZ=Math.sin(yaw)*.22,eyeY=Math.max(2.08,height+.48);
 let d=3.15,eye=null;
 for(;d>.72;d-=.15){
  const ex=x+bx*d+sideX,ez=z+bz*d+sideZ;
  if(!blocked(ex,ez,.16)&&ray(x,z,ex,ez,height,eyeY)&&(!hub||walkLine(x,z,ex,ez))){eye=[ex,eyeY,ez];break;}
 }
 if(!eye){boom.key=null;return null;}
 const follow=cameraBoom('shoulder',d);
 if(follow<d){
  const a=x+bx*follow+sideX,b=z+bz*follow+sideZ;
  if(!blocked(a,b,.16)&&ray(x,z,a,b,height,eyeY)&&(!hub||walkLine(x,z,a,b)))eye=[a,eyeY,b];
 }
 return {eye,r,u,f};
}
const fitting={angle:-.40,pose:'idle',last:-1000,canvas:null,dirty:true,dragging:false};
function wardrobePreview(){return '<div class="fitting"><canvas id="fittingModel" width="200" height="245" aria-label="Live 3D model wearing your equipped clothing">3D outfit preview</canvas><div class="fitting-controls"><button id="fitLeft" type="button" aria-label="Rotate left">&#8634;</button><button id="fitRight" type="button" aria-label="Rotate right">&#8635;</button><label class="vis-label" for="fitPose">Animation</label><select id="fitPose"><option value="idle">Idle</option><option value="walk">Walk</option><option value="run">Run</option><option value="crouch">Crouch</option><option value="jump">Jump</option><option value="reload">Reload</option></select></div></div>';}
function bindFitting(){const cvp=$('fittingModel');if(!cvp)return;fitting.canvas=cvp;fitting.dirty=true;$('fitPose').value=fitting.pose;$('fitPose').onchange=e=>{fitting.pose=e.target.value;fitting.dirty=true;};for(const [id,dir] of [['fitLeft',-1],['fitRight',1]])$(id).onclick=()=>{fitting.angle+=dir*.46;fitting.dirty=true;};let last=0;cvp.onpointerdown=e=>{last=e.clientX;fitting.dragging=true;cvp.setPointerCapture(e.pointerId);};cvp.onpointermove=e=>{if(fitting.dragging){fitting.angle+=(e.clientX-last)*.016;last=e.clientX;fitting.dirty=true;}};cvp.onlostpointercapture=()=>{fitting.dragging=false;};}
function avatarRig(px,pz,y0,ang,pose,clock,o,gun=null,kick=0){
 if(Residents.queue(px,pz,y0,ang,pose,clock,o,o.index||0,o.reach||0))return;
 const sy=Math.sin(ang),cy=Math.cos(ang),walk=pose==='walk'||pose==='run'||pose==='crouchwalk',run=pose==='run',duck=pose==='crouch'||pose==='crouchwalk',hop=pose==='jump',busy=pose==='reload'||pose==='use',speed=run?12:duck?6.5:8.3,phase=clock*speed,gait=walk?Math.sin(phase)*(run?.49:duck?.18:.32):0,bob=walk?Math.cos(phase*2)*.023:Math.sin(clock*2.7)*.012;
 const detail=Math.hypot(px-x,pz-z)<10||gun?.preview;
 const skin=o.skin||'#b28670',hair=o.hair||'#3a3732',zip='#45464a',jacket=o.jacket[2],pants=o.pants[2],boots=o.shoes[2],hands=o.hands[2];
 function part(X,Y,Z,W,H,D,C,M=0,R=0,T=1,shape=null){const start=V.length,cs=Math.cos(R),sn=Math.sin(R);if(shape)contourPart(shape,W,H,D,C,M,detail);else box(0,0,0,W,H,D,C,M);for(let i=start;i<V.length;i+=10){const a=V[i],b=V[i+1],c=V[i+2],nx=V[i+3],ny=V[i+4],nz=V[i+5],t=1+(T-1)*(b/H+.5),u=X+a*t,v=Y+b*cs-c*sn,w=Z+b*sn+c*cs;V[i]=px+cy*u-sy*w;V[i+1]=y0+v;V[i+2]=pz+sy*u+cy*w;const v2=ny*cs-nz*sn,w2=ny*sn+nz*cs;V[i+3]=cy*nx-sy*w2;V[i+4]=v2;V[i+5]=sy*nx+cy*w2;}}
 function limb(A,B,ww,dd,C,M,T=1){const [a,b,c]=A,[d,e,f]=B;part((a+d)*.5,(b+e)*.5,(c+f)*.5,ww,Math.hypot(b-e,c-f)+.018,dd,C,M,Math.atan2(c-f,b-e),T,'joint');}
 const hip=(duck?.73:1.01)+bob,chest=hip+.285,lean=duck?-.17:run?-.12:0,head=chest+.358,armTop=chest+.18;
 part(0,hip,.014,.35,.19,.23,pants,5,0,1,'joint');part(0,chest,lean,.445,.435,.26,jacket,5,run?.18:duck?.22:0,1.09,'coat');part(0,chest-.052,lean-.122,.018,.298,.014,zip,4);part(0,chest+.211,lean-.025,.177,.079,.168,jacket,5);for(const d of [-1,1])part(d*.121,chest-.08,lean-.126,.105,.075,.013,jacket,5);
 part(0,head-.153,lean,.127,.147,.13,skin,0,0,1,'joint');
 part(0,head,lean,.206,.256,.212,skin,0,0,1,'face');
 part(0,head+.104,lean+.005,.214,.095,.222,hair,5,0,.99,'hair');
 part(0,head+.038,lean+.051,.185,.186,.112,hair,5,0,1,'joint');
 if(detail){
  for(const side of [-1,1]){
   part(side*.047,head+.037,lean-.098,.047,.009,.012,hair);
   part(side*.095,head+.055,lean-.022,.014,.072,.055,hair,5);
   part(side*.073,chest+.068,lean+.123,.122,.008,.008,zip,5);
   part(side*.099,chest-.12,lean+.112,.033,.056,.012,jacket,5);
  }
  part(0,chest+.196,lean,.266,.091,.232,jacket,5,0,.92,'joint');
  part(0,hip+.073,.009,.337,.052,.23,zip,5,0,1,'joint');
 }
 for(const d of [-1,1]){part(d*.105,head-.021,lean-.002,.027,.058,.047,skin);part(d*.049,head+.015,lean-.096,.034,.014,.013,'#cfc9ba');part(d*.049,head+.015,lean-.103,.014,.016,.012,'#424d47');}part(0,head-.02,lean-.108,.034,.061,.036,skin);part(0,head-.069,lean-.099,.054,.012,.013,'#77594e');
 if(o.hat[0]!=='none'){part(0,head+.123,lean,.232,.085,.221,o.hat[2],5,0,.86,'hair');if(o.hat[0]!=='beanie')part(0,head+.092,lean-.139,.224,.022,.137,o.hat[2],5);}
 if(o.accessory[0]==='frames'){for(const d of [-1,1])part(d*.055,head+.02,lean-.12,.084,.041,.018,o.accessory[2],4);part(0,head+.024,lean-.124,.043,.012,.015,o.accessory[2],4);}if(o.accessory[0]==='scarf'){part(0,head-.137,lean,.199,.092,.198,o.accessory[2],5);part(.054,chest+.117,lean-.135,.062,.17,.019,o.accessory[2],5);}
 if(armor>0&&px===x&&pz===z&&!gun?.preview){part(0,chest-.017,lean-.127,.327,.274,.066,'#555f47',23);part(0,chest-.045,lean-.167,.295,.087,.021,'#777f60',23);}
 for(const j of [-1,1]){const a=j*.111,shift=gait*j,foot=(duck?.21:hop?.31:.133)+(walk?Math.max(0,shift)*.38:0),kneeZ=duck?-.22:hop?-.21:shift*.52-.024,footZ=duck?.018:hop?.06:shift-.018;const knee=[a,(hip+foot)*.51,kneeZ],ankle=[a,foot,footZ];limb([a,hip-.045,.015],knee,.164,.182,pants,5,1.12);limb(knee,ankle,.132,.141,pants,5,1.12);part(a,foot-.060,footZ-.043,.149,.125,.247,boots,4,0,1,'boot');part(a,foot-.107,footZ-.045,.153,.023,.251,'#2c3535',4,0,1,'joint');
 const shoulder=[j*.246,armTop,lean],armed=!!gun&&!run||busy,elbow=[j*.255,chest-(armed?.088:.138),lean+(armed?-.098:-shift*.45)],hand=[j*.255,chest-(armed?.02:.31),lean+(armed?-.28+kick*.045:-shift*.91)];if(busy){elbow[2]-=.07;hand[1]+=Math.sin(clock*12)*.092;hand[2]-=.057;}
 limb(shoulder,elbow,.131,.151,jacket,5,1.12);limb(elbow,hand,.108,.115,jacket,5,1.10);part(...hand,.102,.109,.104,hands,o.hands[0]==='plain'?0:5,0,1,'joint');if(j===-1&&o.accessory[0]==='watch')part(hand[0],hand[1]+.057,hand[2],.121,.024,.117,o.accessory[2],4);
 if(j===1&&gun){const r=gun.kind&&!gun.kind.includes('PISTOL');part(hand[0]-.016,hand[1]+.046,hand[2]-(r?.102:.048),.071,.059,r?.38:.20,'#414b53',4);part(hand[0]-.016,hand[1]-.008,hand[2]-.033,.06,.098,.052,'#323b42',4);if(r)part(hand[0]-.019,hand[1]+.048,hand[2]-.31,.032,.031,.13,'#202830',4);}
 }
}
let avatarStride=0,lastUsePose=-10;
function avatarMesh(){const duck=survival?.down||height-jumpY<1.23,pose=jumpY>.045?'jump':reload?'reload':t-lastUsePose<.47?'use':walking>4?'run':walking>.4?(duck?'crouchwalk':'walk'):duck?'crouch':'idle';avatarRig(x,z,jumpY+briarGround(x,z),yaw,pose,pose==='walk'||pose==='run'||pose==='crouchwalk'?avatarStride:t,{...outfit(),landing:Motion.landing(),handling:Motion.pose(),kick:recoil*recoil,activity:activityPose(),finish:!activityPose()&&!StreetLife.reach()?selected():null,reach:StreetLife.reach()},selected()?weapon():null,recoil);}
function paintFitting(now,w,h){const p=$('fittingModel');if(!p||p!==fitting.canvas||(!fitting.dirty&&now-fitting.last<48))return;const W=Math.min(p.width,w),H=Math.min(p.height,h);if(W<45||H<60)return;fitting.last=now;fitting.dirty=false;gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W,H);gl.viewport(0,0,W,H);gl.clearColor(.102,.155,.178,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(un.eye,0,1.05,-3.34);gl.uniform3f(un.r,-1,0,0);gl.uniform3f(un.u,0,1,0);gl.uniform3f(un.f,0,0,1);gl.uniform2f(un.scale,2.84*H/W,2.84);gl.uniform1f(un.scene,0);gl.uniform1f(un.darkmode,0);V=[];const t0=now/1000;box(0,-.052,0,1.52,.092,1.16,'#425758',0);avatarRig(0,0,fitting.pose==='jump'?.30*Math.abs(Math.sin(t0*3.8)):0,fitting.angle,fitting.pose,t0,fitting.tryOn||outfit(),fitting.pose==='reload'?{preview:true,kind:'PISTOL'}:null);drawDynamic(viewbuf);Residents.draw([0,1.05,-3.34],[-1,0,0],[0,1,0],[0,0,1],2.84*H/W,2.84,[.94,.86,.78]);p.getContext('2d').drawImage(cv,0,h-H,W,H,0,0,p.width,p.height);gl.disable(gl.SCISSOR_TEST);}

const wardrobeCatalog={
 jacket:[['standard','Field jacket','#48545d',0],['slate','Slate jacket','#536d80',110],['olive','Olive jacket','#687450',110],['rust','Rust bomber','#9d5745',155],['cream','Cream work coat','#c6ae8d',170],['black','Black overcoat','#282f3a',235]],
 pants:[['charcoal','Charcoal trousers','#535964',0],['khaki','Khaki chinos','#ae966e',85],['denim','Dark denim','#394f75',115],['cargo','Olive cargo pants','#626a44',145]],
 shoes:[['boots','Black field boots','#2e353d',0],['sneaker','White sneakers','#dfd8cb',85],['brown','Brown work boots','#765846',105]],
 hat:[['none','No hat','#52443e',0],['cap','Slate cap','#536d80',0],['beanie','Red knit cap','#9d5745',85],['tan','Tan work cap','#baa784',95]],
 hands:[['plain','No gloves','#a88473',0],['gloves','Black gloves','#38464a',0],['tan','Tan leather gloves','#a58152',80]],
 accessory:[['clear','No eyewear','#aa8b77',0],['watch','Field watch','#ad9d78',0],['frames','Smoke glasses','#374951',95],['scarf','Wool scarf','#a76b59',115]]};
const wardrobeSlots={jacket:'Jackets',pants:'Trousers',shoes:'Footwear',hat:'Headwear',hands:'Gloves',accessory:'Accessories'};
function wardrobe(){const b=biz();if(!b.wardrobe){const owned={},worn={};for(const [slot,list] of Object.entries(wardrobeCatalog)){owned[slot]=list.filter(q=>!q[3]).map(q=>q[0]);worn[slot]=list[0][0];}for(const [key] of wardrobeCatalog.jacket)if(b.jackets?.[key]||b.jacket===key){if(!owned.jacket.includes(key))owned.jacket.push(key);}if(owned.jacket.includes(b.jacket))worn.jacket=b.jacket;b.wardrobe={owned,worn};}return b.wardrobe;}
const wardrobeItem=(slot,id)=>wardrobeCatalog[slot].find(q=>q[0]===id)||wardrobeCatalog[slot][0];
// Only catalogue indices cross the room boundary. Account data and inventory stay private.
const characterLooks={
 model:[['Classic',0],['Alternate',1]],
 tone:[['Sand','#d0a181'],['Ivory','#e9bfa0'],['Honey','#b7805d'],['Bronze','#97684f'],['Umber','#704833'],['Espresso','#513229']],
 hair:[['Chestnut','#332822'],['Black','#201c1b'],['Copper','#87422a'],['Blond','#b98a57'],['Silver','#a9a59d']]
};
function characterCodes(){
 const w=wardrobe();
 return [...Object.keys(characterLooks).map(k=>w.character?.[k]||0),
  ...Object.keys(wardrobeSlots).map(k=>Math.max(0,wardrobeCatalog[k].findIndex(row=>row[0]===w.worn[k])))];
}
function outfit(codes=characterCodes()){
 const pick=(k,i)=> (characterLooks[k][codes[i]]||characterLooks[k][0])[1];
 const o={index:pick('model',0),skin:pick('tone',1),hair:pick('hair',2)};
 Object.keys(wardrobeSlots).forEach((k,i)=>o[k]=wardrobeCatalog[k][codes[i+3]]||wardrobeCatalog[k][0]);
 return o;
}
function characterRoom(back){
 const w=wardrobe(),codes=characterCodes();
 const labels={model:'Model',tone:'Skin tone',hair:'Hair',...wardrobeSlots};
 const fields=Object.entries(labels).map(([k,label],i)=>{
  const choices=characterLooks[k]||wardrobeCatalog[k];
  const options=choices.map((row,j)=>{
   if(!characterLooks[k]&&!w.owned[k].includes(row[0]))return '';
   return '<option value="'+j+'" '+(j===codes[i]?'selected':'')+'>'+row[characterLooks[k]?0:1]+'</option>';
  });
  return '<label>'+label+'<select data-look="'+k+'">'+options.join('')+'</select></label>';
 });
 panel('PLAY WITH FRIENDS','Your character','<div class="wardrobe-layout">'+wardrobePreview()+'<div class="crewStyle">'+fields.join('')+'</div></div><p>Changes save to your '+(Careers.signedIn?'account':'guest career on this device')+'. Buy more clothing at Briar Outfitters.</p>',[['Done',back]]);
 bindFitting();
 for(const el of document.querySelectorAll('[data-look]'))el.onchange=()=>{
  const k=el.dataset.look,n=+el.value;
  if(characterLooks[k]){w.character??={};w.character[k]=n;}
  else{
   const id=wardrobeCatalog[k][n]?.[0];if(!w.owned[k].includes(id))return;
   w.worn[k]=id;
  }
  fitting.dirty=true;save();tactile('fabric');
 };
}

function wardrobePanel(shop=false,slot='jacket',msg=''){const w=wardrobe(),o=outfit(),list=wardrobeCatalog[slot].filter(row=>shop||w.owned[slot].includes(row[0]));panel(shop?'BRIAR STREET / OUTFITTERS':'CORSONES CONSULTING / BEDROOM CLOSET',shop?'Briar Outfitters':'Your wardrobe','<div class="wardrobe-layout">'+wardrobePreview()+'<div><p class="dossierNote" id="wardrobeStatus">'+(msg||(shop?'Choose an item to try it on before buying.':'Starter items and all purchased clothing are stored here.'))+'</p><label>Category <select id="wardrobeSlot">'+Object.entries(wardrobeSlots).map(([k,n])=>'<option value="'+k+'" '+(k===slot?'selected':'')+'>'+n+'</option>').join('')+'</select></label><p>Wearing: <b>'+o[slot][1]+'</b></p>'+(shop?'<p>'+dollars(profile.bank)+' available</p>':'')+'</div></div>',[...list.filter(([id])=>shop?!w.owned[slot].includes(id):w.worn[slot]!==id).map(([id,n,col,price])=>[shop?(w.owned[slot].includes(id)?n+' · Owned':n+' · '+dollars(price)):(w.worn[slot]===id?n+' · Wearing':'Wear '+n),()=>{if(shop)return tryOn(slot,id);else{w.worn[slot]=id;save();}tactile('fabric');wardrobePanel(shop,slot,'Now wearing '+n+'.'); }]),[shop?'Leave outfitter':'Close closet',()=>play()]]);$('wardrobeSlot').onchange=e=>wardrobePanel(shop,e.target.value);bindFitting();}
const suiteStock=[['oak','Bed','Oak double bed',320],['linen','Bed','Linen platform queen',690],['tv','TV','Wall-mounted television',280],['screen','TV','Wide-screen television',570],['dresser','Furniture','Walnut dresser',240],['chair','Furniture','Reading chair and lamp',185],['rug','Furniture','Woven bedroom rug',125],['closet','Furniture','Built-in wardrobe',390],['wall','Finish','Paint and paneling',160]];
function suite(){const b=biz();return b.suite||(b.suite={owned:{},bed:'basic',display:'none'});}
function bedroomShop(){const o=suite();panel('CORSONES CONSULTING / BEDROOM','Bedroom furniture and appliances','<p>New items install automatically. Use Interior Studio for paint, flooring, bed frames, and bedding.</p>',[['Interior Studio',()=>fitPanel('bedroom','bed')],...suiteStock.map(([id,group,n,c])=>{const eq=group==='Bed'?o.bed===id&&!fitItem('bedroom','bed'):group==='TV'?o.display===id:!!o.owned[id];return [eq?n+' · Installed':o.owned[id]?'Install '+n:n+' · '+dollars(c),()=>{if(eq)return;if(!o.owned[id])return fitInstall(suiteStock,'suite',id,bedroomShop);if(group==='Bed'){o.bed=id;delete fitState().active['bedroom:bed'];}if(group==='TV')o.display=id;save();officeBuild();bedroomShop();}];}),['Return',()=>play()]]);}
const bathStock=[['tile','Porcelain tile and paint',150],['vanity','Walnut vanity and backlit mirror',260],['shower','Glass shower and rain head',340],['rack','Towel rack and linens',85]];
function bath(){const b=biz();return b.bath||(b.bath={owned:{}});}
function bathMenu(){const q=bath();panel('CORSONES CONSULTING / BATHROOM','Bathroom fixtures','<p>Fixtures install automatically. Mix paint, flooring, light and trim separately in Interior Studio.</p>',[['Interior Studio',()=>fitPanel('bath','paint')],...bathStock.map(([id,n,c])=>[q.owned[id]?n+' · Installed':n+' · '+dollars(c),()=>{if(!q.owned[id])fitInstall(bathStock,'bath',id,bathMenu); }]),['Return',()=>play()]]);}
let washUntil=-1;
function washHands(){animateAction('wash',1.4);washUntil=t+2.2;grit(.6,.04,2050);tactile('switch');notice('Sink running.');}
function bathDetails(){box(-2.035,1.31,3.28,.058,.18,.129,'#efe4cf',4);box(-2.072,1.31,3.28,.032,.087,.057,'#577069',4);const q=bath(),u=q.owned;if(u.tile){floor(-3.44,4.02,2.86,2.56,3,'#b2b9ab',.019);box(-4.87,1.06,4.01,.045,1.88,2.49,'#83a39a',3);box(-3.44,1.06,5.36,2.87,1.88,.05,'#9baa9f',3);}if(u.vanity){box(-2.67,.45,4.94,.82,.83,.64,'#89654f',2,true);box(-2.68,.935,4.76,.82,.097,.51,'#e0d5c2',0);box(-2.68,.99,4.73,.39,.022,.22,'#677f7c',4);box(-2.68,1.056,4.945,.08,.15,.07,'#a9b4ab',4);box(-2.68,1.54,5.279,.75,.65,.035,'#94b4ac',4);box(-2.68,1.93,5.237,.80,.058,.055,'#dce4bb',6);}if(u.shower){box(-4.39,.075,3.32,.88,.14,1.10,'#8a9d93',3);for(const Z of [2.83,3.80])box(-4.83,1.13,Z,.06,2.18,.05,'#80a69f',4);box(-4.40,2.18,3.73,.57,.065,.07,'#9cb4ac',4);box(-4.40,2.17,3.38,.22,.062,.20,'#c0cec4',4);box(-4.0,1.05,3.71,.025,2.0,.063,'#7daba5',6);}if(u.rack){for(const y of [1.20,1.52])box(-2.07,y,3.83,.1,.045,.59,'#a8b2a0',4);box(-2.15,1.34,3.84,.052,.43,.48,'#c3bb9d',5);}if(q.light!==false)box(-3.50,2.93,4.18,.79,.05,.33,'#d8d8b2',6);}
function groundBedroom(){const q=suite(),u=q.owned,wallC=fitColor('bedroom','paint',u.wall?'#a0a48d':'#7d8882');fitBase('bedroom',3.35,-2.04,3.10,.037);fitGlow('bedroom',2.85,-3.73,.87,.43,2.87);floor(3.37,-3.72,3.02,3.36,2,u.wall?'#a1856c':'#76695a',.021);fitFloorMesh('bedroom',3.37,-3.72,3.02,3.36,.033);box(3.35,1.53,-1.95,3.24,3.06,.14,wallC,0,true);box(1.73,1.53,-4.73,.14,3.06,1.46,wallC,0,true);box(1.73,1.53,-2.16,.14,3.06,.46,wallC,0,true);box(1.73,2.735,-3.02,.14,.65,1.46,wallC,0);box(1.70,2.402,-3.02,.19,.077,1.51,'#566a63',4);atlasFrame('BEDROOM',3.35,2.38,-1.83,1.42);const bx=3.85,bz=-4.22,bw=q.bed==='basic'?1.18:q.bed==='oak'?1.42:1.62,frame=q.bed==='basic'?'#62675e':q.bed==='oak'?'#886148':'#b49d86';if(!fitBedMesh(bx,bz)){box(bx,.21,bz,bw,.39,1.96,frame,2,true);box(bx,.48,bz,bw-.04,.19,1.9,'#ccc7b3',5);box(bx,.60,bz+.31,bw-.02,.091,1.15,q.bed==='linen'?'#768d86':'#8e7163',5);box(bx,.605,bz-.59,bw*.68,.13,.43,'#d8d6c7',5);box(bx,.55,bz-1.01,bw,.91,.12,frame,2);}const cw=u.closet?1.0:.74,cab=u.closet?'#957256':'#726e5f';box(4.55,1.04,-2.61,.59,2.07,cw,cab,2,true);for(const j of [-1,1]){box(4.228,1.06,-2.61+j*cw*.25,.067,1.88,cw*.47,cab,2);box(4.183,1.05,-2.61+j*.063,.029,.19,.034,'#bfb190',4);}if(q.display!=='none'){const w=q.display==='screen'?1.28:.93;box(2.75,1.58,-2.058,w,w*.58,.09,'#394246',4);box(2.75,1.58,-2.122,w*.90,w*.50,.028,q.tvOn?'#719a9a':'#253438',q.tvOn?6:4);}const top=u.dresser?.84:.74;
 box(2.34,top/2,-4.92,.78,top,.54,'#856d54',2,true);
 box(2.34,top+.04,-4.92,.37,.071,.24,'#d1b288',5);
 if(u.dresser)for(let i=0;i<3;i++){
  box(2.34,.18+i*.238,-4.64,.7,.21,.035,'#966a48',2);
  box(2.34,.19+i*.238,-4.608,.147,.028,.028,'#c0a57d',4);
 }
 if(u.chair){box(2.12,.32,-2.30,.50,.57,.47,'#80695c',5,true);box(2.12,.64,-2.08,.51,.45,.075,'#80695c',5);}if(u.rug){box(2.63,.039,-3.35,.82,.025,1.76,'#9d8872',5);for(const j of [-1,1])box(2.63+j*.343,.055,-3.35,.027,.01,1.71,'#c4a785',5);}box(2.85,2.98,-3.73,.87,.075,.43,'#ddd2ae',6);}
function baseRoomStations(){return [{kind:'rest',x:3.78,z:-3.11,y:.62,label:'Rest at bed'},{kind:'closet',x:4.18,z:-2.55,label:'Open bedroom closet'}, {kind:'bedroom',x:2.31,z:-4.72,label:'Bedroom upgrades'},...(suite().display!=='none'?[{kind:'bedtv',x:2.75,z:-2.20,y:1.55,label:'Toggle bedroom TV'}]:[]),{kind:'bathup',x:-3.00,z:5.07,label:'Bathroom upgrades'},{kind:'wash',x:-2.68,z:4.53,label:'Use bathroom sink'},{kind:'bathlight',x:-2.22,z:3.28,y:1.31,label:'Toggle bathroom light'}];}

const kiosks=Briar.kiosks;
function kioskHere(){return !ofloor&&kiosks.find(k=>Math.abs(x-k.x)<2.65&&z>k.front&&z<k.front+5.7);}

function openKiosk(kind){
 if(kind==='clothes')return wardrobePanel(true);
 const shop=kiosks.find(v=>v.kind===kind),cafe=kind==='cafe',back=()=>openKiosk(kind);
 const rows=cafe?[['Coffee',12,12],['Breakfast sandwich',24,35]]:[['Workshop floor mat',85,'rug'],['Rolling whiteboard',175,'board'],['Steel filing cabinet',235,'locker']];
 panel('BRIAR STREET / '+shop.sign,shop.name,dollars(profile.bank)+' available',[
  ...rows.map(([n,c,id])=>[n+' · '+dollars(c),()=>cafe?fitConfirm(n,c,back,()=>{
   hp=Math.min(100,hp+id);tactile(id===12?'drink':'snack');cash(-c,shop.name+' · '+n);return true;
  },'Restore '+id+' HP now.'):fitConfirm(n,c,back,()=>fitOrder({k:id,name:n},c,shop.name+' · '+n))]),['Back',()=>shopCounter(kind)]]);
}
const scoresByZone={county:[55,84,[0,4,7,11,14]],flight:[50,104,[0,5,7,12,16]],drive:[47,102,[0,3,7,10,14]],chase:[45,124,[0,3,5,7,10]],night:[43,82,[0,3,7,10,14]],title:[55,72,[0,7,12,3]],office:[62,69,[0,3,7,10,14]],street:[46,78,[0,7,10,12]],market:[58,96,[0,4,7,11,14]],clothes:[57,88,[0,3,7,10,15]],cafe:[60,73,[0,4,7,11,14]],hardware:[52,83,[0,5,7,12]],payback:[43,112,[0,1,7,8]],visitor:[38,60,[0,1,6,7]]};
const fieldScores=[[50,67,[0,3,7,10]],[47,70,[0,5,7,14]],[43,66,[0,1,7,10]],[45,86,[0,7,10,15]],[48,87,[0,2,7,12]],[53,64,[0,2,5,9]],[42,80,[0,1,5,8]],[51,74,[0,3,7,14]],[49,77,[0,4,8,11]],[40,71,[0,3,6,10]]];
let musicGain=null,musicBus=null,musicKey='',musicNext=0,musicStep=0,musicLevel=.48;
function musicCue(){Radio.cue();}

const nearMart=()=>!ofloor&&z>18.65&&z<26&&x>-5&&x<7;
function martShop(){const items=[['Chips',8,10],['Granola bar',12,16],['Sports drink',18,26]];panel('BRIAR STREET / MILEPOST MARKET','Snack counter','<p>Eat or drink here to restore health. Balance: '+dollars(profile.bank)+' · Health: '+hp+'/100.</p>',[...items.map(([n,c,h])=>[n+' · '+dollars(c)+' · +'+h+' HP',()=>purchasePrompt(n,c,martShop,'Restore '+h+' HP now.',()=>{tactile(n==='Sports drink'?'drink':'snack');hp=Math.min(100,hp+h);cash(-c,'Milepost: '+n);play();notice(n+' · '+hp+'/100 health');})]),['Back',()=>shopCounter('mart')]]);}

function clerkModel(){if(survival||ofloor||districtInterior||Math.abs(z-23)>27)return;const x=2.9,Z=24.16,raised=StreetJobs.frightened("mart");
 if(!Residents.queue(x,Z,.031,0,raised?'surrender':'idle',t,{...castMember(3,'#973c31','staff'),bodyKey:'mart'},4)){
 box(x,1.54,Z,.26,.28,.24,'#b48d74',0);box(x,1.69,Z,.27,.08,.25,'#5d594e',4);box(x,1.09,Z,.46,.61,.30,'#8b493e',5);for(const d of [-1,1]){box(x+d*.27,raised?1.31:1.08,Z-(raised?.29:.07),.14,raised?.15:.32,raised?.56:.16,'#a58670',0);box(x+d*.12,.44,Z,.18,.76,.19,'#45565b',5);}}}
function productShelf(x,z,color){box(x,.63,z,.76,1.26,1.44,'#485a58',4,true);for(let j=0;j<4;j++){box(x,.18+j*.29,z,.83,.05,1.49,'#a6ada1',4);for(let i=0;i<7;i++)box(x-.42,.28+j*.29,z-.57+i*.19,.14,.18,.12,color[(i+j)%color.length],5);}}

function vanModel(tick){const r=raid;if(!r||r.rare)return;const p=clamp((t-r.driveAt)/4,0,1),x=-14+17*(p*p*(3-2*p)),z=10.68;box(x,.63,z,3.85,1.05,1.46,'#39444a',4);box(x-.42,1.30,z,2.61,.43,1.40,'#46525a',4);box(x+1.24,1.23,z,.70,.26,1.27,'#687c83',4);for(const a of [-1.2,1.22])for(const b of [-.73,.73])box(x+a,.28,z+b,.52,.53,.19,'#222629',8);for(const d of [1,-1]){box(x+1.94,.58,z+d*.52,.08,.18,.28,'#f3d8a2',6);box(x-1.94,.58,z+d*.52,.08,.15,.26,'#b46162',6);}}
const POSTER_BITS='DScyVCMqLjo+IAwTEjc4YCYeajoUflIUcDgYYBEefiwaj0UVezIXaw8fkz4Wq2ALhSYejxgfxjEOlyMcfRoivjYRoigZgBUhpDkRmzYVZBEibDQeh0cadCsbUA0cajEagVEYcDcWXCUeCDdIEgwTLzE6XCYuBiYyADBCBy85JTg6Mg4SEy4sbh4fnjYZplYYyXUZpCcipyEh1l4T1l8QrhckzS8a/HMH0kMgvSkr80wWtkQsoD428E8ezjUmxysm/1ML2y8ZrxcsymsXyF8WohwjmiIjwHkcsWIYpDMcaBwhBzZCJQwTGy83CCw6BDNFYE42CzpILC81ORAQEzAuQBkbmx0bqzYbwHIYv2IenRYltzAd7WgOmUEkZjY5XFZFPFBLJU1RGUpQHEtKGklKHktNLE9NPU9KXVVDa0FCk0cu6GgPtTAclBAmvFogyX4Xqz4cjhsgRBQbBiIpNBATMS0zDjpJWVE7SB8Paz4sGTM9NhIRFj86OyEfexcdoyMgt00axWURqC8ftTccl2cpBjtLCjY7ACYwABwqCScpJ0AsQVgvRV8zOVg3DDs2ACk0ACs3CDc+BD1NlGg3sDUnpjMiy24VwFMYoiMgfRogSyMfFC0wNw8PHjpGb0c0SyEOABYjMxgSaS8cQRYSFDo4UC8llDwohhYmmCoXnVcde2I2VV1BHUNDDiAmEB4bLD0kc4c4qsVHwt9RwuFSyulTw+RUp81QbplJJVQ+Dy4tDSYrG0FJUltKdWM/mF8kly0ejBYkmDgpVyooETxBPRMUajMjNBwXABooBg4TAB0lIBkZZRYODDU4QBgmdS0hf0QdZU8oLUVGCDJDAi46EDQxFTgxZYVAu9xQ0O9Uv+JVlMBbirleoMlawOFSyulS2PRUwuRWXZRVCUZIFj02FUM+DjtEIUJJW1pIgE0yfy0lVBglBzlHWxUVJBoaACEsBQ0TXRsiBw0TAB0mBRIYAyo7Vigfb0YcNElFAjFGACw9BjY+FU5JElZOi7hU3fpYwuJUvdxRkr1ceq5ifK5ieKtjq9JYvN1UkLxcze5V5P9Xg7lcFF9VG0g5L2FEJllEBzpFMFhQZ1ZDTCcqASk/BhYeABwnDQgRUxYfWCgjgjgkFA4VARETBCIyQkouHkxLBzxCDE5NBlBbCV1hC11acqxZh5w8SF4vqspPtNZVkLxceq1gfK5jd6pjlsFdnsdaps9bhadFUmUtwd1NcaRUAhIdIEg3Kn5gG15PC0ZCFUtPOUxKBSM0ABIbFxEVhC4oWxciCBcVQSMepEkpNiAbByYvACs7FkpDH2xcCl5hBFVdBD1DHEIxboo8AgwUka5DtttYl79ajrxciLlghrdjhrhlfrNieq5dr9JXdI89MUAlCA4QrNNSMWFCBysuDDs6AyYtG2xdFEc/ASo4BSAuLRsWoVEpWS4fChISMCUUHSETLhcZXRwhAiErFz04JmxaG2pcDVdUCWdmABckZoI5HCsdhqRBo79Ib4E2mbpRkcJfgLJeOFk3PWE+appYir5jpMZXnrZFvd5OVWkwIy0dLTkgAycvBi8zBC8yDFVRE1NHFT03BB8rWRkaOCQYHiASKyIVAQoRLCESKCQTDxAPCCEoHEU8JWpZFWFWAhkfBElMAxUaGiUaBhQXLTsiAA8XESIfIjomk79cLk83AAwWAAYQChwefKpZPFgyDRIVEiAaSlwrAAYSAAoWAg4UAQYPA0pMCj8+E0I7FUlDCCUvDxsYLigVLCMVBQ0SDxkWCRUUGRMPMiQQCyEmHVVJFUY+BDA0BDg7AAEJAhMZAA4YAgwVOEYkfKVVmcNgpMJUbpFKARUcAA4YBBEVAAgVR2k+eJdHuNZTi6hEAAgTBBQaBBQZAQ4UAAQNCURBD0A6GUI2EkhCCCMvMykUKCsbLEMsCRYXMkAgSlwpBA0UKSQTJTApCjI0CzAuBC80AyktAQkQAQ0VAAwUAxEWdIs7o8BQvNpWosRWXYJHEjAnVG42IDclT2gzN1Mzye1jlbhU0fVbY3k0AQANBhEWAQ4WAQUNBUJDDEpGCzk2BiouIjc1JhwQY4M6fJhEQVYroL9Hkq5FaYU5HRYNKjkuAA4ZAhwkAxwjAQYNAQgQCBMVBxMXEykgEiAcGTMkh7JXBB4kDiIhCTc2GTImCBodDBYaRF02xuRfrMpRor1KMUMlAAAQAAQOAQsSAQoRAhohAz1BAxYcAA8bIjMxNzMYcY05o8NGcYw5j65Dr9FKhqdDOzUWKTQrAB0nAxIYAQsSAgoRBi4xLnldoMFQqMRPpMtaZolIXYdOAjpAAy0zAywxAAgTAwkRAA0YFTgzfqlSLD0iAAERHCodGSgeIUEzAxwjAQgPAQcOAhYdBRsgABUhJTAvVE0euuNSstVJWW4sR1kniKU9qtJOZGIlJzAoABolAwoPAg8VBCktB1VVB1dcjsBaxuRYdplNdZlLF0A1ATo/BlFSBCUqBCMmAjI0BhccABwnN2hGVWo0r8lMs9NZmcBfZKRpAVZhAyguAQYOAQsSAxEWAB4nFTE7SE8neZY7ITMdAxcaGh8THygXWXMzVlUiLTMoABYiAwkPAh4lBEpOBSImAQkSEykln8BTQFkzGC0lBB0hAywxBDg9AjU7FyEjKjEtAScsDzo3P4xlXIhOcZZLlr1apctiNYRpAE1dBVNcARwlAgsRBA4TABcjKERALTAeAxAVDw4WBx0iJjAeJCIUFCUaKiQQPUw4ABMjBBgcAzhAAiUsAAgRAhIXAAANTHFFVHVFAAETBRAVAhwhBTA3AEpRHBkdkxgMCy0zE2JZEEpFAAMWAAAYPVY0lsRoBjI7AAUOAys1A0tUAhsgBR0gACAtOlVFKDYnABwjZCMUbyQVLk04CEA0GyMZRjAPN1hFAh0oAxUaBC0xAQcRRF8vGjcmBxgZDU5SKGdTAggPAxsgCScrBzA2AEdTHAwQzyYTYygiAFVdAxciCxsZDyokHDMjJmRXABUcBxUTAhUeAycvBBUbBhwfACcyNGBORzcoUSkkpzoWlC4Y3U41bVRAClRILzUeOFZBASoyBBQZAgsRAhEXEiIdIDwmOVQqAEFcAjE+Ag0SE0dHElRUB19mAi46Tg8L2zAbnBwRAUtRAzY+HzMgOF41KUowADVFIUInIkwwAiAqBQkNABMaAAYNAiMpMGBKVDQdjCUYsm0eh08egk42/lYxbE9DElE8TVc0AicvAxMXAx4jAQ0TAA4YABIZAiYtAzVDAg0UAyUtEVxfAy82AlFcCBwkYxQNwikZ4DEYTTUqATk+AxEZABQcACQrBT1BAx0hAR8jASUsAAISMGE1NF8sBCoqP1g5RRwTpEwZzY8nO0k5AAkQRDotzlE0M1xES1UuCSQnAQkPAyAjAhUbBB0iBBoeAAkSAhUbAgwRAkhXA09bBBkgA0pQLxYWryASzSoZ3S8cyjgaCBUXAxYcARogAiwvAyAkARUcASgxGEMzRGUyJUAlLE8qBC0sQVIuUxoSvlcbuYQlABomcE4aDCYjy1s6VFtASVEqCyAlAQkPBCcrAyQqBCctET48IDcpAgsTBBkgBCs2BDdCAjY+Cjk9Mw4Oeh0V3y4atSEZyT4eRjojABchFz4yC1BFAxoeECskBSwzDCgmJEkyABklAAoUBR0iU0gjgiwagzAbUkolDiQkeHk6SUIfj1JEN006UVAoBR8oAgkOAyEnBBQZBCYsAE1dJmlZHjAiABYmAAsWAAoVAjc8CRIYPxAP2CwZuicanyIY4z8glFcoADg5FTYtBCQnAi0zDywnCTI9ABEhAA4bBCMpAhIXCh8mW0wmUiQVnCAfMDEpAAkWPXlQLT4qQ0o8HCEbU04nCCQoAhQbAxYcABIdAC83AzA4CDE0HjQnGEozKWQ2HFA0Ai82FQ0QbxgSoSIW0isa0zAfw0EivnkuDDUwACEoAyAlAg8XAxMXASEuCigvCRweAioyAhYcDCcsQUwrfScYiyAhEiYgYEIVTpFbHUAxRjAmTDUjTFs5Bi0vBBQaARQbYX02GkU1ABIlDywoGC0jDTMpG0QnGlA4AjlBLAsLbhsTuicWzCsa2jAf2jQh6n0wM0EnACcwBR4gAwsQAAgRDx4bGy8iBg8SAxcdAxohCistW1UvmB0dYSUdmWsZvHYbea5ZLlQ2PzwzPUAwWlgvCi0sAgcOAiUrLUssDSolVHE6JkEpDCQiAA8bABMcACg1DykuMg0MUBYThRsTwCsc3Dcl1jom5UollmUvACMpBi8wAyQnAQcQERsWDBgWBiYmAg0SBAkPDDEwPEYygUQT1IwgxH8hlWghpshSTWw4SDs1PVRIR1AuCSosAQkQAxgdACw2ACszKkkuGzYmFicdDSEbAiEmARkeFwsOFQwPQBMRvicW5CoY2y8h3zwo5zol0FMkEDYtATA0BCgrAyUqABIaECEdBxkaBiAhAAAMFS8qnIMt+psb3Iskt30hh2QfocBJQGs5Ty4qmk0+RGA9CzEvAw4VAhMYBBUaASYtCiEiEiceHDMkKTEaBhgbBSwvJw4OORAPcBcRYRsVfVMvaTwebDMXiSkZ7GoqPUUpACApBS4xAh0kAA0WAREWBRocAA0bLS8dupAr+LAo8Zgj04MkiWkkXVEhYF47QU8yUDkox0k7a2tDDTgxAwkQAxshARQcAxshDBwZAx0fBiIiIjIiFyYbAg0YOA4OPCAaOiwadE4dX1s2lHU0tXwodmo2WzwfaFMlATQ3CzMsBRgSHj4hBiAXAB0nZGAr0KQ03Kox66Yq1IconH0pmHAkkW4iChQnEyM1TkY5rF86cW9CCjMxAxEYAysxAiUrAhEXAAkPARYaAx0fDiYgIi4cTC4WKR0WfnhFgVUe65gpelwpkFEUq3krSTsgSjkdIhQSAj47O243NGQtP24wLE0mnYgx8L84z6IzzKQy4qQtzYMs1IMm1YoglG4jIBASqkYbMygyJioqYGc8BjI1AgoQAiEnBRUXAhYcDyMhChgVBB4hARwfTjoaaUYYg2cyiHZCa08jvJM/ooA9n24qpGslgV0lhWYtIicdBzk0ACAeACIeQkwj27U5+MU8268416oz364z8a8w85krtHwpgWklaFslDw8aw1URfCsQBg0fWmRCETs2AwQLBQgNAxofBiQnER4ZEyQcAQwTAA4TeD8WRiQXintCY1YwsphP1LNavaBQcWAzhHA85cRghXdEcFIiBRgaGkYzkJI7/89D/cpA7r867L064rAz37A47qsyyo0ujncqh2slgWgjABUwEw0VDRIaBRgoX2dAFUA2AwQJBCMnBSYqCBcYBBofEicgFzAmAA8WFRYVSDUgsZZMsZNIUkgraFkwlnk6eVgljXE6k4BDp5JMWkslY1gpyLFX/+Nw+MhD98Q7+MQ48sA53bE33K4477Ez3JIrzIcmvYYjk3QjECk5QyMlABYoBhMjXFw0Dzw1AxIWAiQpAgkOBSAhCSAfBBseCyspCScmGh8UJikfo4dF6sBcx6RQ9Mda8sde3L1h4Ltcim4yY1ovXGE39N2H9tp+4sx2+ddi+MM4+cQ38sI847g54rQ27bMx5pgsw4Uun4IrcmAlJSIhJRskJTM2DBwqVlguDUk+BCImAxUZAwoOAhsbCygkCSYkACMpMDYgHx4UChASbl82xaRT47tX7sRc+c9k0bNZb1QjUT8ZABMcIyga/+mH/+aF+tZy/91c/MY69cM77b033rQ34LM18bEv3pMwzIsrxogmgGcjRUlBQEIwUEMpYT0eTUYiHTcnAA0SBBITAxARBBQTBSAiBCUoEyokGxkSKiMYLBwVHSEZnYVFz6xU6cJd3blZDyIhcEoZrHMjbE8hHB4acWErb2gzcIRKtqE85bo7+co9+8k427E2264y9q0o0IknwognnoAubV4jP047PEU3R1Q7TVE3V1UvXVgqPjQeAA0RBBwaAjtAAiMoABkjEy8sADE9LyITGxoXAAkTSz4jvp1P0bBZlH5DPD8rOCYWkVQXeEQWbkgYX10tACIoACIjBSsdFC0eQEAdeWMgo4Qr2Kot/7Mi+Z8e658krocqdWEjUToUVj4YVUsnSlY2QWBENG1aWHZeISMbAT1DBVBVACkxYEserXopUEMkEAkLBS4yAEtYAB8rVEkp2rVZxaNPLCoeOyISWjETMxUMKzUpSHlSFjAnHkEnM1kqEzMkBTEvABMiAAALK1M9Tl0zpmwhzYQip4Aig2giBQoQEhANLh0LRiwOXD0RSUsmRlcxYkobABwnAjc+GCok75omp3AitmscBAwSAi84J0w/HExHABgkroxDREQqAgoUCg4SABUeBCcsAjQ5FjgvBzAtAyIiABMXFTQlCCQjBRwhBRMXGkw/BDk6jDgxaDQuGysfPC4SChgZDhkZCBEUCRATCAwQEgsMXjgLZUsZABsnBEdKDT08hE4UgkwWLSAWAwoULh8OVDQKTy0LDQkPGCQgCgkOCg0SOB0SEQ0QARAZJSAXJSYWAjEzARIXESsgFjsuAhYcAhAXBQwREUtBL0tD0U0wRFM7ABMaAAMPBx4hBR0eBiopEyAbIR0REhIPNCcQKiUUAAsWAxMaAEdNATQ7AiwxATM3AQMLFx4aPjUaHykhAzpCBVxgC1BRBUBEDC4yMywZBwcNXDkXVkUZACQpBCcnAxgaBCUjAyAhAg8UCAoQC05CbkU8fTIzACQkBAgOCBkaBCwsAhgZBUxFB05GE0w/FS8lQjMUKyMSARIVCygXCDUsAlxfAllaAh4lAx4mATY+AEBIAEFLA0dOC1tdBk5QAj1BACk3MEUwPTQZKxwRRToXAB8lAygpDyMdCTErAyQlABwjAAUQCkU+oz00eUAyDzInICwhEy8nBS8tAhMVCCMfC3NjDFlPH2FJWFIkUDENIywVI1gmGEcsAVVXAzE1AhQeAA0VAQsSAwwSAhMaAhcfABAYCAcMUCcYdD4adk8aKSkXFhMOEikkACAnCTAtPnVFCjItABccITIlNjkkTEosgVgmSEIrKTIpHSIfDg4TBDY0BCYlBRUUCV1TCHJgD3VWY1okKScZPTEUCh8YADQ4CDAuBhARAxAUCw0OBQwQAQkQAgQLAwgNBAUKIxYRRCsdYjshjVYeTEEdADI8BDg6ACErJVg5JHhQCTsxj2kgl1gbe0cjTC4hNR0ZJxYWGBISDQ4PBgwPBjk2Cjw0BhsaBmNaMlJOI2ZVWVklGBwXKTEhISAQACkqACEcBRYTJhwUKBsUDg0PAAcQAi42A0NOBD9IIB8cKxsUHBQUPyQURUcnAUxVBTM3CyspPF4yCC8qFUk4qF4VHhQaICwqEigrDBUZGBITKhYUHxURCw4QBikoCDAsCEI9AV5XhAoYkTgzTlImEg4OCyUnT08oSUojPUEiLDkkAAkRAgcPGBEQSzgaAz9GAkFLAVFcCSwxCwgLKx0XTy4dTz8cB0FCAC85Llc4MWY/ADA1NkIpj0wYChMeMTEoFSkqYlAoeUISIRYRBAkPAAgQDBkYAFdQAGdfA2plCxseGUE+UVYyCA4SABIZGyohHyogQkEnrZZEcF8qMikXFhITX0AVDC4vBDE4BT1EByUqCwoMPCgYilkerHMfNEQvCSwqP2U5BjQtCC8tVzIVcjUYDSkoHTEtQTMfdkgabzwVm1UVcUkTQy4ReiYjaS4kS009EkpDFkA4AHZoOU40EhkYMisYKyISQDEUIC0ghHk6Wm8/e28wFhYTQykRQzgaABElACw5ABklBgQMIxUUQiYYVTIaXz4XHzopGikcICkdDBUVdzoWVykZFzErCygoIR4bt3Y9p1khh0gYYDcYTCsRIBIajyIkdB8cDhkbL0cxYDsxVzczGyAeABQTBhMQhF0aNTAWTksqdm84h3s4RTscKh4SUj4YSz8cTUQdSDwZTTwYSToYRDcYSzoaZEobREMgX1sqVUgeLi8cdjYUHhweCzo3AAQSfl06rmo3JBoQRSgXXS8VOSETFB4kDwoRABAWABkhEjw0Szgyfyw1kjw/jkRERzgzFygiVEQeOzMZREAhQkInLS8cSzkYdFYfeVgci2IalGsdjGkgrH0j150m050o05cmrn8jYlopFBwXICEZjk8YiE4YZ08mNycWd0IZXzAXX0YqbkwfQSsUCBUYAAkQAAgOAgsSAyUnBDs5ClRJKVNLW2JSZEM8pzQ7VTQlTkQcMy4bg1sakG4nb2c1NDMfMzYiblEdn3EhgWAgLjMeMTAblmwhnGwdQDEWJjAeEislDTkycU8cMiARPBwOQSAOZDcVbjgSKRsRZUIhOiYXUjEcFBERBiImFT88CCksBiovGVlUL0xFKT8/Ch8nABEaniAvYEQyRUspMDkmh4c3/8IqiZVGTFQzZFYoTz4ahFwcr3shTz8cMS0afWUhU0kbNioTPDAXTjoapGEakVAUnFEQNiQQdjoTvVYYrVIWYjUTIxYRMCAXHxcUAwoOCDEyEj46ET49DTs/DicqBDM7ABgiAA0UEg4WrSswJiwoVnNIuaRNMG9MNlczBCMfNjkhGE09BEQ/UlsyXk8jMzoiVVwyoVYjeysaSzkfKy4amFEUPR0OBQYPaDARs1YTl0QTiDwVhj8WVSoWLxgQDAwPEA4RWisVAQUNAQsRECssBhgbABofARwjBhAUAhIUHxIYoyouEQsQABEaY3ZMFywmAAoUDBERKTwoOGpLnmw0k2gyMVg9J2xGSTIgmyYafRkVHyojNU4vViQLAAQRAQsRFA8RdTQTKRkQLxcROB4TXjcWWzUSJhkQFhARSSMTAQ0TBRIXDyIjBBAVDxEWDQwPCBkZABgYLhUamyMoCw4SAQIMHkQ5KEEuEBoXICocCltQJzwudC4Jcy8KOlQxO49UMyUaIgkQCAcPASQgNGQ9ORkNAggRBAwRCg0SRR8TFRAQAAUQaj4ToE0UXC4SWDIQExIRAAUPAA0SDRkbDCQiNBEZNBIYBxATCBgZABgZQRgclywrAhQYAREbPWBCMDokAAwWCwwWGSQnDCwvACwwAEdBCnJUGIBZBU9AACQoCCgoDSosHiwsORsTAgkQAAkREg4QIRMRAAQPLB4SfTwSGhEPAAIQLBcRNRsRBgsQAB4iDyIjECIhFw0TFRMVCx0cBBYZAA4SSxgdfCYmACgrBSwwLCUXVS8KklMMf04SNyMVEw0TEhgXFBsbGi0tHzk4OTU0TSwqOR0hVyssRiInHhMVFQ4OCwwQGBMSCwwQAAgRLBgRJhYSAAURBAsRHRMRJRQRBxIVDTQ2EiYnChUZHA8UBBEVARAVBRYaARkcURwgXhkdCQMMQycOhUsNkFEOnVcLWT0UFR4ZPhMbTBQbbRcgXBghQBgeKBYaKRcWMh0VAQ8TAB4hACQpBBccBw0RAxUZBB0eDiEeLSIXGw4NAggQDA0QHBIQDRETDxUVDCgqFCUmCBYYBRQWAQ0UAhAVBCkrAiMjWR4eRBUbBwsPFxQSKh0QUS4PPigQBhIUBAsTMx0jFxIXDRccAhocEBwcABgaAAwSGxUSBRMXBg4SChcaARwiARsfAxAVAhMYEiEeJjcoDiEeBAsRCg4RBg0SCBEUIiYc';
const zombiePoster={kind:'zposter',x:-4.834,z:1.38,y:1.77,label:'Play GNOME OF THE DEAD'};
let survival=null;
function renderZombiePoster(){const z0=zombiePoster.z,y0=1.77,H=1.24,W=.83;box(-4.879,y0,z0,.025,H+.065,W+.065,'#383e33',4);const raw=atob(POSTER_BITS);for(let r=0;r<60;r++)for(let c=0;c<40;c++){const n=(r*40+c)*3,C=[raw.charCodeAt(n)/255,raw.charCodeAt(n+1)/255,raw.charCodeAt(n+2)/255],l=z0+W/2-c*W/40,q=l-W/40,hi=y0+H/2-r*H/60,lo=hi-H/60;for(const [y,z] of [[lo,l],[lo,q],[hi,q],[lo,l],[hi,q],[hi,l]])V.push(-4.862,y,z,1,0,0,...C,6);}box(-4.854,2.385,z0,.027,.23,.83,'#293b30',4);box(-4.842,1.075,z0,.027,.16,.83,'#6e824f',4);const text=(str,y,h,c)=>[...str].forEach((ch,i)=>[...(alphabet[ch]||'00000')].forEach((row,j)=>{for(let k=0;k<3;k++)if(Number(row)&(4>>k))box(-4.827,y+(2-j)*h,z0-((i-str.length/2)*4+k+1)*h,.015,h*.9,h*.9,c,6);}));text('GNOME OF',2.425,.018,'#ffd886');text('THE DEAD',2.323,.018,'#d4eb96');text('PRESS E',1.075,.016,'#f0f6c1');}
function startSurvival(){if(!hub||raid||survival||ofloor)return;const restore=saveSurvivalState();const oldBar=profile.bar,gunBar=oldBar.map(k=>arms[k]?k:null);if(!gunBar.some(Boolean)){gunBar[0]='glock';gunBar[1]='m4';}cityRear=false;cityFx=[];officeBuild();survival={restore,bar:gunBar,wave:0,next:t+2.3,openAt:t+.85,started:t,live:[],faded:[],spawnLeft:0,total:0,gnomeKills:0,gnomeAt:t+1.2,nextStep:t+.25,beam:null,lastDamage:t-.5};carry=null;hp=100;armor=0;reload=0;mag={};stock={};lastShot=t-10;walking=0;scoped=trigger=false;avatarMode=0;beam=impact=null;flash=0;recoil=aimSpread=0;slot=gunBar.findIndex(Boolean);gnome={x:-.24,z:4.18,fx:0,fz:1,glow:0};if(blocked(gnome.x,gnome.z,.14)){const q=[[-1.37,4.12],[2.33,4.1],[.63,3.02],[-3.47,1.1]].find(([a,b])=>!blocked(a,b,.14));if(q)[gnome.x,gnome.z]=q;}land();height=STAND_EYE;notice('GNOME OF THE DEAD / The front door is about to open.');tactile('horror',null,.7);hud();}
function saveSurvivalState(){const keep={cityRear,cityFx,t,x,z,yaw,pitch,height,jumpY,jumpV,stanceY,crouch,walking,hp,armor,doorOpen,carry,slot,mag,stock,reload,reloadId,lastShot,shots,disabled,aimSpread,recoil,beam,impact,flash,scoped,trigger,gnome,avatarMode,avatarStride,lastUsePose,travel,noise};return ()=>{({cityRear,cityFx,t,x,z,yaw,pitch,height,jumpY,jumpV,stanceY,crouch,walking,hp,armor,doorOpen,carry,slot,mag,stock,reload,reloadId,lastShot,shots,disabled,aimSpread,recoil,beam,impact,flash,scoped,trigger,gnome,avatarMode,avatarStride,lastUsePose,travel,noise}=keep);};}
function endSurvival(overrun){const s=survival;if(!s)return;survival=null;s.restore();keys.clear();trigger=false;scoped=false;$('hurt').style.opacity=flash;officeBuild();hud();if(!overrun){notice('Arcade closed. The office is back to normal.');play();return;}panel('SECRET ARCADE / GNOME OF THE DEAD','Overrun!','<p>You reached <b>wave '+s.wave+'</b> and cleared <b>'+s.total+'</b> zombies. The gnome got <b>'+s.gnomeKills+'</b> of them.</p><p>Your office, health, loadout and ammo are back to where they were before the round.</p>',[['Return to the office',()=>{play();notice('Back to business.');}],['Play again',()=>{play();startSurvival();}]]);}
function waveStart(s){s.wave++;if(s.wave===5){cityRear=true;officeBuild();for(const q of s.live)q.plan=0;tactile('door');}s.spawnLeft=Math.min(68,s.spawnLeft+Math.min(33,3+s.wave*2));s.spawnAt=t+.21;s.nextStep=t+Math.max(8,19-s.wave*.78);s.next=Infinity;notice('WAVE '+s.wave+' / '+(s.wave===5?'Rear entrance breached. Watch both doors!':s.wave===1?'They found the front door.':s.wave%3===0?'The gnome says to reload NOW.':'More footsteps outside.'));tone(126,61,.51,.098,'sawtooth');}
function zombieDown(b,ally,impulse){if(b.dead)return;b.dead=true;Falls.fall(b,impulse);const s=survival;if(s.city&&Crew.guest)return;s.total++;if(s.city)Blackout.reward(b);if(ally)s.gnomeKills++;if(!Falls.bodies.has(b))s.faded.push({x:b.x,z:b.z,until:t+.52});if(s.faded.length>12)s.faded.shift();}
function survivalStep(dt){if(survival.city)return Blackout.step(dt);const s=survival;if(!doorOpen&&t>=s.openAt){doorOpen=true;officeBuild();tactile('door');notice('FRONT DOOR OPEN / Unlimited reserve. Reload with R.');}s.live=s.live.filter(b=>!b.dead);s.faded=s.faded.filter(b=>b.until>t);if(t>=s.next||s.wave&&t>=s.nextStep&&(s.live.length||s.spawnLeft))waveStart(s);if(s.wave&&!s.spawnLeft&&!s.live.length&&!Number.isFinite(s.next)){s.next=t+2.35;notice('Wave '+s.wave+' clear. Reload while you can.');}if(s.spawnLeft&&t>=s.spawnAt&&s.live.length<34){const j=s.spawnLeft--,fast=s.wave>=3&&j%3===0;const rear=s.wave>=5&&j%2===0,X=(rear?cityDoorX:.94)+(j%3-1)*.43,Z=rear?-9.1-j%3*.38:7.65+j%3*.53;s.live.push({x:X,z:Z,rear,fx:0,fz:rear?1:-1,plan:0,path:[],pass:false,stun:0,cool:0,phase:j*1.8,fast,h:Math.min(135,37+s.wave*4+(fast?0:11))});s.spawnAt=t+Math.max(.27,.96-s.wave*.088);if(j%3===0)grit(.44,.037,210,0,.03);}
 for(const b of s.live){if(b.dead||t<b.stun)continue;const d=Math.hypot(x-b.x,z-b.z),spd=Math.min(5.55,1.32+s.wave*.24+(b.fast?.78:0));if(b.rear?b.z>-4.86:b.z<4.98)b.pass=true;const tx=b.pass?x:(b.rear?cityDoorX:.95)+(b.phase%4-2)*.058,tz=b.pass?z:b.rear?-4.63:4.87;if(d>.56||!b.pass)go(b,tx,tz,dt,spd);if(d<.82&&t>=b.cool&&t-s.lastDamage>.24&&clearShot(x,z,b.x,b.z,1.13,1.13)){b.cool=t+1;s.lastDamage=t;CombatHUD.incoming(b);hp=Math.max(0,hp-Math.min(29,7+s.wave*2));flash=.78;tactile('impact',null,.7);if(!hp)return endSurvival(true);}}
 if(gnome&&t>=s.gnomeAt){const g=gnome,list=s.live.filter(b=>!b.dead&&Math.hypot(b.x-g.x,b.z-g.z)<9&&clearShot(g.x,g.z,b.x,b.z,.55,1.16)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));const q=list[0];if(q){const d=Math.max(.01,Math.hypot(q.x-g.x,q.z-g.z));g.fx=(q.x-g.x)/d;g.fz=(q.z-g.z)/d;g.glow=t+.14;q.h-=38;q.stun=t+.17;s.beam={x:q.x,z:q.z,until:t+.13};s.gnomeAt=t+.84;tone(770,385,.105,.046,'triangle');if(q.h<=0)zombieDown(q,true);}else s.gnomeAt=t+.19;}
 if(reload&&t>=reload){mag[reloadId]=arms[reloadId].mag;reload=0;sfx('reload');}aimSpread=Math.max(0,aimSpread-dt*.061);recoil=Math.max(0,recoil-dt*5);if((trigger||keys.has('KeyF'))&&selected()&&weapon().auto)shot();flash=Math.max(0,flash-dt*2.0);$('hurt').style.opacity=flash;if(t>noteUntil)$('feed').textContent='';hud();}
function zombieModel(b,collect){if(!collect&&castActor(b,Math.abs(Math.floor(b.phase||0)),'undead'))return;const phase=Math.sin(t*(b.fast?13:7)+b.phase),gait=phase*.18,bd=t<b.stun?.035:0;const paint=(a,y,z,w,h,d,c,m=5)=>{const X=b.x+a*(-b.fz)+z*b.fx,Z=b.z+a*b.fx+z*b.fz;if(collect)collect(X,y+bd,Z,w,h,d,y>=1.52);else box(X,y+bd,Z,w,h,d,c,m);};const green=b.fast?'#8b9d60':'#789553',shirt=b.fast?'#7a5a58':['#4a6b55','#657052','#706b54'][Math.floor(b.phase)%3];for(const i of [-1,1]){paint(i*.13,.40,gait*i,.19,.76,.22,'#3f4b42');paint(i*.13,.11,.11+gait*i,.20,.18,.33,'#333b35');paint(i*.26,1.22+phase*i*.04,.155,.12,.24,.30,shirt);paint(i*.27,1.19+phase*i*.054,.337,.13,.13,.24,green);paint(i*.27,1.17+phase*i*.05,.483,.112,.105,.115,green);}paint(0,1.11,.015,.47,.58,.30,shirt);paint(0,1.64+phase*.018,.05,.25,.26,.23,green,0);paint(0,1.78+phase*.018,.016,.247,.042,.194,'#3e4d37');for(const i of [-1,1])paint(i*.05,1.667+phase*.018,.173,.041,.026,.036,'#c8ec88',6);paint(0,1.579,.17,.088,.037,.028,'#384c35');}
function survivalMesh(){const s=survival;if(!s)return;if(s.city)Blackout.mesh();for(const b of s.live)if(!b.dead)zombieModel(b);for(const b of s.faded){const k=(b.until-t)/.52;box(b.x,.10,b.z,.46*k,.16*k,.62*k,'#5d754b',0);}if(gnome&&s.beam&&t<s.beam.until){for(let i=1;i<=10;i++){const q=i/11;box(gnome.x+(s.beam.x-gnome.x)*q,.55+.57*q,gnome.z+(s.beam.z-gnome.z)*q,.055,.05,.055,'#b2f5a7',6);}}}

const fitRegions={office:'Main office',annex:'Supply annex',bedroom:'Bedroom',bath:'Bathroom',loft:'Upstairs'};
const fitPaint=[['Chalk','#c6c5ad',90],['Sage','#7d9679',95],['Terracotta','#a86b59',105],['Ink blue','#455e79',120],['Buttercream','#c6ad77',105],['Lavender gray','#92849e',115],['Graphite','#4e5558',110],['Sea glass','#719c99',125]];
const fitFloor=[['Honey oak','#a38358',140,2],['Smoked walnut','#634b3d',180,2],['Slate tile','#667a80',155,0],['Ivory terrazzo','#b9ae97',195,0],['Blue carpet','#4b6479',135,5],['Brick mosaic','#947060',175,0]];
const fitBeds=[['Oak platform','#886148',230,1.40,.63],['Steel loft look','#52606d',275,1.25,1.03],['Linen upholstered','#b59d8d',335,1.53,1.18],['Velvet brass','#5f475d',410,1.58,1.23],['Walnut sleigh','#624634',485,1.60,1.08],['Japanese low platform','#94704f',310,1.48,.52]];
const fitLinen=[['Ivory cotton','#d7d1b8',45],['Forest quilt','#4a7661',75],['Rust waffle','#a76150',65],['Midnight plaid','#53688b',70],['Lilac linen','#9685a9',85],['Charcoal herringbone','#5a5c63',95]];
const fitLights=[['Warm amber','#edd19d',80],['Cool white','#c3d9e5',85],['Mint glow','#a1d7ba',110],['Violet glow','#be9cdc',120]];
const fitTrim=[['Light oak','#aa8b63',70],['Brushed steel','#a3b7bf',90],['Blackened trim','#323a40',75],['Antique brass','#b4a374',110]];
const fitTables={paint:fitPaint,floor:fitFloor,bed:fitBeds,linen:fitLinen,light:fitLights,trim:fitTrim};
const fitTypes={paint:'Wall paint',floor:'Flooring',light:'Lighting',trim:'Baseboards',bed:'Bed frame',linen:'Bedding'};

const fitBuyers={print:{name:'Briar Printworks Collectibles',kind:'jewelry',item:'Stolen jewelry',value:285},studio:{name:'Neon Studios Trade Counter',kind:'contraband',item:'Fictional narcotics crates',value:390}};
const fitBusiness=Object.assign(Briar.byId.laundry,{c:'#6a807f',cost:950,rent:27,tier:0});
let fitLastTick=0,fitRoom='office',fitCategory='paint';
const fitSeen=new Set();
function fitState(){const b=biz();return b.fitout||(b.fitout={active:{},owned:{},loot:{jewelry:0,contraband:0}});}
function fitToast(title,body,isHint=false){if(isHint&&profile.helpHints===false)return;const root=$('fitToasts');if(!root)return;const a=document.createElement('div'),b=document.createElement('b'),c=document.createElement('span');a.className='fit-toast'+(isHint?' tip':'');b.textContent=title;c.textContent=body;a.append(b,c);root.append(a);while(root.children.length>4)root.firstElementChild.remove();setTimeout(()=>a.remove(),6500);}
function fitHint(id,body){if(profile.helpHints===false||fitSeen.has(id))return;fitSeen.add(id);fitToast('Tip',body,true);}
function fitKey(region,category){return region+':'+category;}
function fitItem(region,category){const i=fitState().active[fitKey(region,category)];return Number.isInteger(i)?fitTables[category][i]:null;}
function fitColor(region,category,fallback){return fitItem(region,category)?.[1]||fallback;}
function fitLabel(o){return o.name|| (o.style?fitTables[o.style.category][o.style.i][0]+' / '+fitRegions[o.style.region]:itemName(o.k));}
function fitOrder(o,price,label){const b=biz();if(!hub||raid||survival||profile.bank<price||b.orders.length>=12)return false;o.no=b.seq++;o.ready=now()+6500;o.announced=false;b.orders.push(o);cash(-price,label);save();fitToast('Order confirmed',fitLabel(o)+' will arrive automatically.');return true;}
function fitConfirm(title,price,back,action,copy='Automatic delivery in 7 seconds.'){const okay=profile.bank>=price;panel('BRIAR DISTRICT / CONFIRM PURCHASE','Buy '+title+'?',`<p>${copy}</p><p><b>${dollars(price)}</b> &middot; ${dollars(profile.bank)} available</p>${okay?'':'<p>Not enough cash for this purchase.</p>'}`,[...(okay?[["Yes, buy",()=>{if(action())back();else {back();fitToast('Purchase not completed','Check available cash, stock, and pending deliveries.');}}]]:[]),['No, go back',back]]);}

function fitPanel(region=fitRoom,cat=fitCategory){if(!fitRegions[region])region='office';if(!fitTypes[cat]||((cat==='bed'||cat==='linen')&&region!=='bedroom'))cat='paint';fitRoom=region;fitCategory=cat;
 const f=fitState(),key=fitKey(region,cat),active=f.active[key],styles=fitTables[cat],tabs=(objs,attr,sel)=>Object.entries(objs).map(([k,n])=>`<button type="button" ${attr}="${k}" aria-pressed="${sel===k}">${n}</button>`).join('');
 const groups=Object.fromEntries(Object.entries(fitTypes).filter(([k])=>region==='bedroom'||!['bed','linen'].includes(k)));
 const options=styles.map(([name,color,price],i)=>{const own=f.owned[key]?.includes(i),ordered=biz().orders.some(o=>o.style?.region===region&&o.style.category===cat&&o.style.i===i);return `<button type="button" class="fit-card" data-fit-pick="${i}" ${active===i||ordered?'disabled':''}><span class="fit-sample" style="background:${color}"></span><b>${name}</b><small>${active===i?'Installed':ordered?'On order':own?'Install (owned)':dollars(price)}</small></button>`;}).join('');
 panel('CORSONES CONSULTING / INTERIOR STUDIO',fitRegions[region]+' finishes',`<p>Choose a room and finish. Switch owned styles for free.</p><div class="fit-tabs">${tabs(fitRegions,'data-fit-room',region)}</div><div class="fit-tabs">${tabs(groups,'data-fit-cat',cat)}</div><div class="fit-grid">${options}</div><p>${active!==undefined?'<button type="button" id="fitDefault">Restore original '+fitTypes[cat].toLowerCase()+'</button>':''}</p>`,[...(['bath','bedroom'].includes(region)?[['Furniture',region==='bath'?bathMenu:bedroomShop]]:[]),['Shop décor',()=>{shopCat='decor';shopQuery='';storefront();}],['Back to office',officeHome]]);
 document.querySelectorAll('[data-fit-room]').forEach(e=>e.onclick=()=>fitPanel(e.dataset.fitRoom,cat));document.querySelectorAll('[data-fit-cat]').forEach(e=>e.onclick=()=>fitPanel(region,e.dataset.fitCat));document.querySelectorAll('[data-fit-pick]').forEach(e=>e.onclick=()=>{const i=+e.dataset.fitPick,style=styles[i];if(f.owned[key]?.includes(i)){f.active[key]=i;save();officeBuild();fitPanel(region,cat);return;}fitConfirm(style[0],style[2],()=>fitPanel(region,cat),()=>fitOrder({style:{region,category:cat,i}},style[2],'Interior: '+style[0]),'<span class="fit-sample" style="background:'+style[1]+'"></span>'+fitRegions[region]+' · '+fitTypes[cat]+' · Installs automatically');});if($('fitDefault'))$('fitDefault').onclick=()=>{delete f.active[key];save();officeBuild();fitPanel(region,cat);};
}
function fitReceive(o){const b=biz(),idx=b.orders.indexOf(o);if(idx<0||o.ready>now())return false;if(o.style){const {region,category,i}=o.style,key=fitKey(region,category),f=fitState();f.owned[key]??=[];if(!f.owned[key].includes(i))f.owned[key].push(i);f.active[key]=i;}else if(o.install==='suite'){const [id,group]=suiteStock.find(q=>q[0]===o.k);const q=suite();q.owned[id]=true;if(group==='Bed'){q.bed=id;delete fitState().active['bedroom:bed'];}if(group==='TV')q.display=id;}else if(o.install==='bath'){bath().owned[o.k]=true;}else{const free=profile.bar.indexOf(null);if(free<0)return false;profile.bar[free]=o.k;if(free===slot)carry=goods[o.k]?o.k:null;if(arms[o.k]&&!profile.owned.includes(o.k))profile.owned.push(o.k);if(goods[o.k])fitHint('placeDecor','Select your decor, aim at clear floor, and press V to place. Q and R rotate it.');}b.orders.splice(idx,1);fitToast('Delivered',fitLabel(o)+(o.style||o.install?' is installed.':' is in your hotbar.'));return true;}
function fitInstall(stock,where,id,back){const entry=stock.find(q=>q[0]===id);const bathItem=where==='bath',label=entry[bathItem?1:2],price=entry[bathItem?2:3];if(biz().orders.some(o=>o.install===where&&o.k===id))return fitToast('Already on order','It will install automatically.');fitConfirm(label,price,back,()=>fitOrder({k:id,install:where,name:label},price,'Fixture: '+label));}

function fitPoll(){
 const ts=now();
 if(ts-fitLastTick<320||!session||!hub||raid||survival)return;
 fitLastTick=ts;
 const b=biz();
 if(!b.orders.length&&!b.legacy?.length)return;
 let changed=false,refresh=false;
 for(const o of [...b.orders]){
  if(o.ready>ts)continue;
  if(!o.install&&!o.style&&!profile.bar.includes(null)){
   if(!o.announced){o.announced=true;fitToast('At the rear pallet','Free a slot to receive '+fitLabel(o)+' automatically.');}
   continue;
  }
  if(fitReceive(o)){changed=true;refresh||=!!(o.install||o.style);}
 }
 while(b.legacy?.length&&profile.bar.includes(null)){
  const k=b.legacy.shift();profile.bar[profile.bar.indexOf(null)]=k;
  if(arms[k]&&!profile.owned.includes(k))profile.owned.push(k);
  changed=true;
 }
 if(changed){
  save();drawBar();tactile('pack');
  if(refresh&&!districtInterior)officeBuild();
  if(!$('modal').hidden){
   if($('shopItems'))drawStore();
   if(refresh&&document.querySelector('[data-fit-pick]'))fitPanel();
  }
 }
 deliveryStatus();
}


function fitFloorMesh(room,x,z,w,d,y){const q=fitItem(room,'floor');if(!q)return;floor(x,z,w,d,q[3],q[1],y);}
function fitGlow(room,x,z,w,d,y){const q=fitItem(room,'light');if(q){box(x,y,z,w+.11,.075,d+.10,'#505c60',4);box(x,y-.048,z,w,.018,d,q[1],6);}}
function fitBase(room,x,z,w,d,y=0){const q=fitItem(room,'trim');if(q)box(x,y+.082,z,w,.155,d,q[1],4);}
function fitBedMesh(bx,bz){const q=fitItem('bedroom','bed'),linen=fitItem('bedroom','linen');if(!q&&!linen)return false;const id=fitState().active['bedroom:bed'],s=suite(),w=q?.[3]||(s.bed==='basic'?1.18:s.bed==='oak'?1.42:1.62),frame=q?.[1]||'#8e7666',base=id===5?.26:id===1?.49:.41,h=q?.[4]||.87,c=linen?.[1]||'#8e7163';
 box(bx,base/2,bz,w,base,1.91,frame,id===1?4:2,true);box(bx,base+.093,bz,w-.045,.187,1.84,'#d8d3be',5);box(bx,base+.205,bz+.31,w-.024,.083,1.10,c,5);box(bx,base+.226,bz-.59,w*.72,.11,.40,'#ebe3ce',5);box(bx,h*.5,bz-.981,w+.035,h,.12,frame,id===2||id===3?5:4);
 if(id===1||id===3)for(const k of [-1,1]){box(bx+k*w*.47,h*.52,bz-.94,.048,h*1.05,.057,id===3?'#c0a371':frame,4);box(bx+k*w*.47,.35,bz+.89,.045,.67,.059,id===3?'#c0a371':frame,4);}if(id===4)box(bx,.36,bz+.97,w,.72,.13,frame,2);if(id===2||id===3)for(let j=-2;j<=2;j++)box(bx+j*.23,h*.72,bz-.909,.046,.046,.022,id===3?'#d4ad82':'#8d7567',5);if(linen)for(let i=0;i<5;i++)box(bx,base+.249,bz-.12+i*.20,w-.095,.011,.017,linen[1],6);return true;
}
function fitLootAward(){const f=fitState(),kind=mi%2===0?'jewelry':'contraband',n=bonus?2:1;f.loot[kind]+=n;save();fitToast('Loot recovered',n+' '+(kind==='jewelry'?'jewelry':'fictional narcotics')+' lot'+(n===1?'':'s')+' added to your stash.');fitHint('loot','Open City Properties to locate the two trade counters. Selling is optional.');}
function fitSell(id,n){const b=fitBuyers[id],f=fitState(),lot=cityLots.find(l=>l.id===id);if(!b||!lot||!hub||raid||survival||Math.hypot(x-lot.x,z-(lot.z+lot.d/2+.23))>3.25||!Number.isInteger(n)||n<1||n>f.loot[b.kind])return false;f.loot[b.kind]-=n;cash(n*b.value,'Fenced loot · '+b.item);save();fitToast('Sale complete',n+' lot'+(n===1?'':'s')+' sold for '+dollars(n*b.value)+'.');return true;}
function fitTrade(id){const b=fitBuyers[id],n=fitState().loot[b.kind];const confirm=n=>panel('BRIAR DISTRICT / TRADE COUNTER','Sell '+n+' lot'+(n===1?'':'s')+'?',`<p>${b.item} &middot; ${dollars(n*b.value)}. This only affects your in-game stash and cash.</p>`,[['Yes, sell',()=>{fitSell(id,n);fitTrade(id);}],['Keep the loot',()=>fitTrade(id)]]);panel('BRIAR DISTRICT / TRADE COUNTER',b.name,`<p>Buys ${b.item.toLowerCase()} only &middot; ${dollars(b.value)} per lot.</p><p>Stashed: <b>${n}</b>. Successful contracts award loot; selling is optional. You do not have to own this property.</p>`,[...(n?[['Sell one lot',()=>confirm(1)],...(n>1?[['Sell all '+n,()=>confirm(n)]]:[])]:[]),['Back',()=>propertyCounter(id)],['Leave',()=>play()]]);}

const dealerPoint={kind:'dealer',...Briar.door(Briar.byId.motors),y:1.25,label:'Enter Briar Motors showroom'};
const bizMissionPoint={kind:'bizMissions',x:-7.04,z:2.99,y:1.5,label:'Jobs · View payouts'};
const vehicles={bike:{name:'Briar City Bike',price:280,jobs:0,speed:1.65,color:'#b9a76d',kind:'bike'},compact:{name:'Used Compact',price:1250,jobs:2,speed:2.05,color:'#66858b',kind:'car'},sedan:{name:'Consulting Sedan',price:2600,jobs:4,speed:2.28,color:'#566777',kind:'car'},pickup:{name:'Utility Pickup',price:3900,jobs:6,speed:2.20,color:'#6e755e',kind:'truck'},coupe:{name:'Performance Coupe',price:6200,jobs:8,speed:2.58,color:'#95594f',kind:'car'},luxury:{name:'Executive Luxury',price:9400,jobs:10,speed:2.42,color:'#353f49',kind:'car'},icecream:{name:'Briar Ice Cream Van',price:7200,jobs:7,speed:1.95,color:'#d9c49a',kind:'van'}};
const businessMissions=Object.fromEntries(Object.entries(districtLeads).map(([id,rows])=>[id,rows.map((row,i)=>[row[5],row[6],i+1])]));
businessMissions.icecream=['Stolen Silver','The Bootleg Run','Festival Fakes','Black Market Express','Stolen Crown','Midnight Syndicate'].map((name,i)=>[name,[175,290,520,620,875,1200][i],i+1]);
function vehicleState(){const b=biz();return b.vehicles||(b.vehicles={owned:{},active:null,vanLevel:0,vanPayout:Math.floor(now()/60000),mission:null,done:{}});}
function businessMissionState(){
 const state=biz().businessMissions??={done:{},active:null},q=state.active;
 if(q&&businessMissions[q.id]?.[q.i])q.name=businessMissions[q.id][q.i][0];
 return state;
}

function vehicleAction(id){const q=vehicles[id],v=vehicleState();if(!q||biz().jobs<q.jobs)return;if(!v.owned[id])return fitConfirm(q.name,q.price,dealerPanel,()=>{if(profile.bank<q.price)return false;cash(-q.price,'Vehicle: '+q.name);v.owned[id]=true;v.active=id;save();officeBuild();fitToast('Vehicle purchased',q.name+' is ready outside Briar Motors.');fitHint('vehicle','Press G on an open street to drive. Use Briar Motors to switch vehicles.');return true;},'Purchase this vehicle from Briar Motors.');v.active=v.active===id?null:id;save();officeBuild();dealerPanel();}

function vehicleMesh(x0,z0,id,show=true){const q=vehicles[id];if(!q)return;if(q.kind==='bike'){for(const s of [-1,1])atlasLathe(x0,z0+s*.55,[[.22,.33],[.25,.33]],'#30383b',4,12);box(x0,.56,z0,.11,.62,1.15,q.color,4);box(x0,.85,z0-.18,.56,.07,.08,'#424b4b',4);return;}const van=q.kind==='van',truck=q.kind==='truck',w=van?1.63:1.48,d=van?3.1:truck?2.85:2.55,h=van?1.65:.92;box(x0,h*.50+.27,z0,w,h,d,q.color,21,true);box(x0,.76,z0-d*.16,w*.84,.49,d*.43,'#41555d',4);for(const sx of [-1,1])for(const sz of [-1,1])atlasLathe(x0+sx*w*.43,z0+sz*d*.31,[[.18,.27],[.31,.27]],'#2d3437',4,10);box(x0,.22,z0,w*.86,.12,d*.74,'#4b5351',4);if(van){box(x0,1.45,z0+.36,w*.88,.43,d*.43,'#f1e5bd',5);atlasFrame('ICE CREAM',x0,1.49,z0+d/2+.053,1.28);box(x0+.59,1.08,z0+d*.13,.29,.48,.94,'#8fb6b4',6);}if(show&&vehicleState().active===id)box(x0,2.15,z0,.11,.11,.11,'#9be7bd',6);}

function vanIncome(){const v=vehicleState(),minute=Math.floor(now()/60000);if(!v.vanPayout)v.vanPayout=minute;const n=Math.max(0,Math.min(12,minute-v.vanPayout));return v.owned.icecream?v.vanLevel*vanRate*n:0;}
function collectVanIncome(){const n=vanIncome();if(!n)return false;vehicleState().vanPayout=Math.floor(now()/60000);cash(n,'Smuggling income');save();return true;}
function businessMissionPanel(id){return localJobs(id);}
function startBusinessMission(id,i,repeat=false){const s=businessMissionState(),list=businessMissions[id]||[],done=s.done[id]||0;if(s.active||!list[i])return;
 if(repeat){
  if(!districtLeads[id]||done!==list.length||i!==(s.repeats?.[id]||0)%list.length)return;
 }else if(i!==done)return;
 const [name,pay]=list[i];
 if(id==='icecream'){
  if(!vehicleState().owned.icecream)return;
  return confirmVanRoute(i,name,pay);
 }
 if(districtLeads[id]){
  if(!cityState().lots[id])return;
  s.active={id,i,name,pay,repeat,route:true,extra:false};
  districtPin=null;
  save();
  play();
  fitToast(name,routeDescription(s.active)+' · M for map');
  return;
 }
 return notice('No route is available for this job.');}
function completeBusinessMission(id){const s=businessMissionState(),q=s.active;if(!q||q.route||q.id!==id||q.ready>now())return;s.active=null;s.done[id]=(s.done[id]||0)+1;heat(4);cash(q.pay,'Crew job · '+q.name);if(id==='icecream'){collectVanIncome();vehicleState().vanLevel=Math.min(6,Math.max(vehicleState().vanLevel,s.done[id]));vehicleState().vanPayout=Math.floor(now()/60000);fitToast('Van operation upgraded','Smuggling route is now level '+vehicleState().vanLevel+'.');}else fitToast('Business job complete',q.name+' paid '+dollars(q.pay)+'.');save();businessMissionPanel(id);}
function businessMissionHub(){
 const state=businessMissionState(),job=state.active;
 const choices=cityLots.filter(l=>cityState().lots[l.id]&&districtLeads[l.id]).map(l=>{
  const list=businessMissions[l.id],n=state.done[l.id]||0;
  const next=list[n]||list[(state.repeats?.[l.id]||0)%list.length];
  return [l.name+' · '+(n>=list.length?'Replay / ':'')+next[0]+' / '+dollars(next[1]),()=>localJobs(l.id,businessMissionHub)];
 });
 localPanel('Jobs',job?'In progress · '+job.name:choices.length?'Choose a job to preview its route and payout.':'Buy a storefront for six jobs or start a crew score.',[
  job&&['Resume · '+job.name,()=>job.vanRoute?dispatchVan(job):leadFor(job)||job.crew?districtDirectory():localJobs(job.id,businessMissionHub)],
  ...(!job?choices:[]),
  !job&&['Crew scores',()=>Scores.board()],
  !job&&vehicleState().owned.icecream&&['Smuggling routes',()=>localJobs('icecream',businessMissionHub)],
  ['Properties',lotsDirectory],leaveLocal
 ],'Corsones Consulting');
}
// Expanded business progression, driving model, district income labels, and Payback alarms.
let driving=false,driveSpeed=0,driveWheel=0;
function driveToggle(){if(Crashes.down)return;if(County.air)return County.land();
 if(driving&&!Crew.passenger&&z>=94&&CoralKeys.depth(x,z)>0)return notice('Return to dry sand to park');
 if(hub&&!survival&&!raid&&!driving&&!ofloor&&!districtInterior&&!Crew.passenger&&County.board())return;
 if(Crew.toggleRide())return;Handling.park();if(Rides.toggle())return;animateAction('keypad',.55);const id=vehicleState().active;if(!driving&&(!hub||raid||survival||ofloor||districtInterior||!id||cityDefenseArea(x,z)||nearMart()))return fitToast('Cannot drive here',id?'Vehicles can only be used outside on Briar Street.':'Select an owned vehicle at Briar Motors first.');if(!driving&&Rides.recovery(id))return;if(!driving&&(!vehicles[id]||!driveClear(x,z,yaw,vehicles[id])))return fitToast('Find open space','Stand in a clear road lane away from traffic and curbs.');driving=!driving;driveSpeed=0;driveWheel=0;tactile('engine');}
function driveStep(dt,f,a){if(Crew.passenger)return true;if(County.air){County.flight(dt,f,a);return true;}const q=vehicles[Rides.current()];if(!q||!hub||raid||survival&&!survival.city){driving=false;return false;}const ox=x,oz=z;Handling.step(dt,f,a,Rides.current());if(!driving)return true;if(!survival)Rides.tick();const job=biz().businessMissions?.active;
 if(!survival&&!Rides.borrowed&&job?.vanRoute&&vehicleState().active==='icecream')job.travel=Math.min(3,(job.travel||0)+Math.hypot(x-ox,z-oz));
 walking=Math.abs(driveSpeed);avatarStride+=Math.hypot(x-ox,z-oz)/2;return true;}
function businessBanked(id){const l=cityLots.find(q=>q.id===id),n=cityState().lots[id]||0;if(!l||!n)return 0;const minute=Math.floor(now()/60000),elapsed=Math.max(0,Math.min(12,minute-(cityState().payout||minute)));return elapsed*l.rent*(n===2?2:1);}
function businessIncomeSummary(){return cityLots.map(l=>{const n=cityState().lots[l.id]||0;return `${l.name}: ${n?dollars(l.rent*(n===2?2:1))+'/min · '+dollars(businessBanked(l.id))+' ready':'not owned'}`;}).join(' | ')+(vehicleState().owned.icecream?' | Ice Cream Van: '+dollars(vanRate*vehicleState().vanLevel)+'/min · '+dollars(vanIncome())+' ready':'');}


// Physical business safes and revised robbery interactions.
const incomeRates={print:16,cafe:22,studio:32,tower:48,laundry:20};
function economyState(){const b=biz();return b.economy||(b.economy={});}
function economyRec(id){const e=economyState(),r=e[id]||(e[id]={level:0,last:Math.floor(now()/60000),stash:0});r.level=clamp(Number(r.level)||0,0,4);r.staff=clamp(Number(r.staff)||0,0,3);r.stash=Math.max(0,Number(r.stash)||0);r.arrears=Math.max(0,Number(r.arrears)||0);r.grossSales=Math.max(0,Number(r.grossSales)||0);r.operatingCosts=Math.max(0,Number(r.operatingCosts)||0);return r;}
function businessMarketPulse(l,minute){
 const L=living(),gameMinute=minute??(L.day*1440+L.minute),cycle=Math.floor(gameMinute/30),seed=[...l.id].reduce((n,c)=>n+c.charCodeAt(0),0),phase=((cycle+seed)%8+8)%8;
 const events=[['Steady neighborhood trade',1],['Lunch-hour footfall',1.16],['Local promotion buzz',1.12],['Quiet shopping period',.86],['Community event nearby',1.20],['Routine weekday trade',.96],['Competitor promotion',.82],['Evening walk-ins',1.08]];
 const event=events[phase];
 return {label:event[0],multiplier:event[1],nextChange:(cycle+1)*30-gameMinute};
}
function businessEconomyMetrics(l,r){
 const L=living(),frontLevel=L.frontLevels[l.id]||1,pulse=businessMarketPulse(l);
 const rivals=clamp(L.rivalPressure[l.id]||0,0,60),demand=clamp((.72+L.frontRep*.006+(frontLevel-1)*.09)*pulse.multiplier*(1-rivals*.004),.55,1.5)*(shopOpen()?1:r.online?.75:.45)*(StreetLife.affected(L)?.8:1);
 const jobBonus=jobSalesBonus(l.id);
 const sales=incomeRates[l.id]*(r.level+1)*demand*(1+r.staff*.27)*(1+jobBonus/100);
 const wages=r.staff*1.8*(shopOpen()?1:.5),upkeep=1.25+r.level*.45+(frontLevel-1)*.35,costs=wages+upkeep;
 return {demand,sales,jobBonus,wages,upkeep,costs,net:sales-costs,open:shopOpen(),frontLevel,pulse,rivals};
}
function economyTick(){
 const minute=Math.floor(now()/60000);
 for(const l of cityLots){
  if(!cityState().lots[l.id])continue;
  const r=economyRec(l.id),elapsed=Math.max(0,Math.min(180,minute-r.last));
  if(!elapsed)continue;
  const m=businessEconomyMetrics(l,r);
  for(let i=0;i<elapsed;i++){
   r.grossSales+=m.sales;r.operatingCosts+=m.costs;
   if(m.net<0)r.arrears+=-m.net;
   else{const paid=Math.min(r.arrears,m.net);r.arrears-=paid;r.stash=Math.min(safeCapacity(r),r.stash+m.net-paid);}
  }
  r.last=minute;
 }
}
function businessSafePoint(l){return {kind:'businessSafe',lot:l.id,x:l.x-l.w*.28,z:l.z+l.d/2+.72,y:.62,label:l.name+' safe stash'};}
function businessSafePanel(id){return localSafe(id);}
function businessSafesMesh(){economyTick();for(const l of cityLots){if(!cityState().lots[l.id])continue;const p=businessSafePoint(l),r=economyRec(l.id);box(p.x,.39,p.z,.72,.74,.58,'#303a3d',4,true);box(p.x,.49,p.z+.30,.48,.23,.025,r.stash?'#86c49d':'#546663',6);box(p.x,.63,p.z+.305,.09,.09,.026,'#d7b875',6);}}
function businessSafeStations(){return cityLots.filter(l=>cityState().lots[l.id]).map(businessSafePoint);}
function clerkState(){const b=biz();return b.clerkState||(b.clerkState={alive:true,register:0,cooldown:0,threatened:false});}
function clerkVoice(kind){const lines={greet:['Welcome in.','Counter is open.'],threat:['Okay. Stay back. I am opening the register.','Do not come closer. Take it and leave.'],shot:['The clerk drops behind the counter.'],empty:['The register is already empty.']},line=lines[kind][Math.floor(Math.random()*lines[kind].length)];if(kind==='greet')Dispatch.local('greetingM',{x:2.9,z:24.16});notice(line);return line;}



const decorDoorZones={0:[{x:-4.9,z:0,rx:1.43,rz:.75},{x:5,z:0,rx:.95,rz:.88},{x:-7.35,z:2.6,rx:1.25,rz:.56},{x:-4.56,z:-1.86,rx:.32,rz:.57},{x:.95,z:5.48,rx:1.38,rz:1.18},{x:-4.92,z:2.35,rx:1.20,rz:1.55},{x:1.73,z:-3.02,rx:1.15,rz:1.16},{x:-2.02,z:4.05,rx:1.15,rz:1.20}],1:[{x:-3.55,z:3.85,rx:1.35,rz:1.35}]};
let upgradePreviewId='sign',upgradePreviewYaw=.35;
function upgradePreviewSVG(q){const c={sign:'#d4aa70',windows:'#83aab2',flooring:'#9a7959',workshop:'#687979',wing:'#8b9a91',loft:'#8a7d72'}[q.id],a=upgradePreviewYaw,cs=Math.cos(a),sn=Math.sin(a),pts=(x,y,z)=>[170+(x*cs-z*sn)*34,112-y*32+(x*sn+z*cs)*12],poly=(vs,fill,stroke='#1b292c')=>`<polygon points="${vs.map(v=>pts(...v).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;let body='';if(q.id==='sign'){body+=poly([[-1.7,0,0],[1.7,0,0],[1.7,1.4,0],[-1.7,1.4,0]],c);body+=poly([[-1.5,.22,-.06],[1.5,.22,-.06],[1.5,1.18,-.06],[-1.5,1.18,-.06]],'#25393e');}else if(q.id==='windows'){for(const x of [-1.1,0,1.1])body+=poly([[x-.42,.1,0],[x+.42,.1,0],[x+.42,1.5,0],[x-.42,1.5,0]],'#7fa7ad');}else if(q.id==='flooring'){for(let i=-2;i<3;i++)body+=poly([[-1.7,.03,i*.34],[1.7,.03,i*.34],[1.7,.03,i*.34+.28],[-1.7,.03,i*.34+.28]],i%2?c:'#765e49');}else if(q.id==='workshop'){body+=poly([[-1.6,0,-.55],[1.6,0,-.55],[1.6,.18,.55],[-1.6,.18,.55]],c);for(const x of [-1.35,1.35])body+=poly([[x,0,-.48],[x+.13,0,-.48],[x+.13,.92,-.48],[x,.92,-.48]],'#3c4748');body+=poly([[-1.45,.43,.52],[1.45,.43,.52],[1.45,1.55,.52],[-1.45,1.55,.52]],'#45585c');}else{body+=poly([[-1.7,0,-1.1],[1.7,0,-1.1],[1.7,1.65,-1.1],[-1.7,1.65,-1.1]],c);body+=poly([[1.7,0,-1.1],[1.7,0,1.1],[1.7,1.65,1.1],[1.7,1.65,-1.1]],'#64736e');if(q.id==='loft')body+=poly([[-1.7,1.65,-1.1],[1.7,1.65,-1.1],[1.7,2.15,.1],[-1.7,2.15,.1]],'#4b5553');}return `<svg class="upgrade-3d" viewBox="0 0 340 205" role="img" aria-label="3D preview of ${q.name}"><rect width="340" height="205" fill="#102127"/><ellipse cx="170" cy="155" rx="116" ry="25" fill="#0a161a"/>${body}<text x="18" y="27" fill="#cce3d6" font-size="13">${q.name}</text></svg>`;}
function upgradeHub(id=upgradePreviewId){const b=biz();let q=projects.find(x=>x.id===id&&x.id!=='workshop')||projects.find(x=>x.id!=='workshop'&&!renovated(x.id))||projects[0];upgradePreviewId=q.id;const status=renovated(q.id)?'INSTALLED':b.project?.id===q.id?'UNDER CONSTRUCTION':b.project?'Finish current project first':b.jobs<q.jobs?'LOCKED · '+q.jobs+' PAID JOBS REQUIRED':profile.bank<q.price?'NEED '+dollars(q.price-profile.bank):'READY TO BUILD';panel('CORSONES CONSULTING / UPGRADE BENCH','Expand your office',`<div class="upgrade-layout"><div><div class="upgrade-list">${projects.filter(x=>x.id!=='workshop').map(x=>`<button type="button" data-upgrade="${x.id}" aria-pressed="${x.id===q.id}"><b>${x.name}</b><small>${renovated(x.id)?'Installed':dollars(x.price)}</small></button>`).join('')}</div></div><section class="upgrade-preview">${upgradePreviewSVG(q)}<div class="preview-turn"><button id="previewLeft" type="button">↺ Rotate</button><button id="previewRight" type="button">Rotate ↻</button></div><h2>${q.name}</h2><p>${q.copy}</p><div class="briefmeta"><strong>${dollars(q.price)}</strong><span>${status}</span></div></section></div>`,[...(!renovated(q.id)&&!b.project&&b.jobs>=q.jobs&&profile.bank>=q.price?[[`Build ${q.name} · ${dollars(q.price)}`,()=>purchasePrompt(q.name,q.price,()=>upgradeHub(q.id),upgradePreviewSVG(q)+q.copy+' · '+q.seconds+' seconds',()=>{if(b.project||renovated(q.id)||b.jobs<q.jobs)return; b.project={id:q.id,ready:now()+q.seconds*1000};cash(-q.price,'Construction: '+q.name);upgradeHub(q.id);})]]:[]),['Back to office',officeHome]]);document.querySelectorAll('[data-upgrade]').forEach(e=>e.onclick=()=>upgradeHub(e.dataset.upgrade));$('previewLeft').onclick=()=>{upgradePreviewYaw-=.38;upgradeHub(q.id)};$('previewRight').onclick=()=>{upgradePreviewYaw+=.38;upgradeHub(q.id)};}
function workshopMesh(){
 const oak='#a7774c',steel='#354551',teal='#8de1c9',X=-3.85;
 // Work surface, steel legs, tool drawers, pegboard and task lighting.
 box(X,.84,-1.8,1.78,.115,.78,oak,2,true);
 for(const a of [-.78,.78])for(const b of [-.28,.28])box(X+a,.39,-1.8+b,.075,.78,.075,steel,4);
 box(X,1.51,-2.14,1.74,1.28,.08,steel,4,true);
 for(let i=0;i<13;i++)for(let j=0;j<5;j++)box(X-.74+i*.122,1.26+j*.144,-2.094,.024,.024,.013,'#16232a',4);
 for(let i=0;i<4;i++){
  box(X-.42,.148+i*.182,-1.73,.57,.169,.52,'#436567',4);
  box(X-.42,.18+i*.182,-1.458,.25,.032,.026,'#b7c1bb',4);
  box(X-.63+i*.15,1.48,-2.05,.045,.38-i*.035,.045,'#b2bfbd',4);
  box(X-.63+i*.15,1.32,-2.05,.073,.17,.07,i%2?'#df974d':'#54b1a5',4);
 }
 box(X+.35,.916,-1.71,.82,.035,.46,'#244b4d',4);
 for(let i=0;i<3;i++)box(X+.51,1+i*.14,-1.98,.39,.115,.18,'#ab8541',4);
 box(X-.45,.99,-1.78,.37,.18,.26,'#942f32',4);
 box(X-.45,1.095,-1.78,.18,.035,.07,'#292f33',4);
 atlasFrame('WORKSHOP',X,2.13,-2.08,1.63);
 box(X,2.39,-2,1.79,.065,.33,steel,4);
 box(X,2.345,-1.96,1.56,.017,.18,teal,6);
}
function annexBoards(){
 // The job map and property listings face into the room from its south wall.
 for(const [q,title,col] of [[bizMissionPoint,'JOBS','#d6a96c'],[cityLotsPoint,'PROPERTIES','#74cebc']]){
  const a=q.x;
  box(a,1.57,3.125,1.54,1.58,.08,'#886340',2);
  box(a,1.5,3.072,1.42,1.22,.04,'#22383f',4);
  const start=V.length;atlasFrame(title,a,2.19,3.03,1.42);
  for(let i=start;i<V.length;i+=10){V[i]=2*a-V[i];V[i+2]=6.06-V[i+2];V[i+3]*=-1;V[i+5]*=-1;}
  for(let j=0;j<6;j++){
   const u=a+(j%3-1)*.435,v=1.27+Math.floor(j/3)*.48;
   box(u,v,3.04,.366,.38,.018,j%2?'#d5d0ba':'#b5c7c6',5);
   box(u,v+.11,3.026,.30,.084,.014,col,4);
   for(let l=0;l<3;l++)box(u,v+.01-l*.052,3.026,.264-l*.038,.02,.014,'#304657',4);
   box(u,v+.18,3.019,.04,.04,.04,'#b6453a',4);
  }
 }
}


const districtBuildings=Briar.shops.map((d,i)=>Object.assign(d,{color:['#82705c','#66847d','#805e55','#746b78'][i]}));
let streetNPCs=[],districtInterior=null;
function visitBuilding(id){
 const d=districtBuildings.find(q=>q.id===id);if(!d)return;
 if(driving)return notice('Press G to park before entering.');
 if(d.kind==='filler')return notice(d.name+' · Closed');
 districtInterior=id;const front=d.z-d.d/2;x=d.x;z=front+1.25;yaw=Math.PI;pitch=0;height=STAND_EYE;land();officeBuild();hud();tactile('door');notice('Entered '+d.name+'. Explore the counter and use the front door to leave.');play();
}
function leaveDistrictInterior(){
 const d=districtBuildings.find(q=>q.id===districtInterior);if(!d)return;
 const front=d.z-d.d/2;districtInterior=null;x=d.x;z=front-1.15;yaw=Math.PI;pitch=0;height=STAND_EYE;land();officeBuild();hud();tactile('door');notice('Back on Briar Street.');play();
}
function districtShopUse(){return neighborhoodCounter();}
function districtInteriorMesh(d){
 const front=d.z-d.d/2,back=d.z+d.d/2,left=d.x-d.w/2,right=d.x+d.w/2,H=3.25,wall='#5a6662';
 floor(d.x,d.z,d.w-.20,d.d-.20,2,'#ad8b6e',-.005);
 box(d.x,H/2,back-.08,d.w,H,.16,d.color,19,true);
 box(left+.08,H/2,d.z,.16,H,d.d,wall,19,true);box(right-.08,H/2,d.z,.16,H,d.d,wall,19,true);
 const side=(d.w-1.55)/2;
 box(d.x-(1.55+side)/2,H/2,front+.08,side,H,.16,wall,19,true);
 box(d.x+(1.55+side)/2,H/2,front+.08,side,H,.16,wall,19,true);
 box(d.x,H+.04,d.z,d.w-.12,.12,d.d-.12,'#43504c',4);
 box(d.x-0.88,1.20,front+.05,.10,2.35,.12,'#343c3a',4);box(d.x+.88,1.20,front+.05,.10,2.35,.12,'#343c3a',4);
 box(d.x,2.46,front+.05,1.84,.16,.14,'#9b8666',4);
 table(d.x,front+3.05,Math.min(2.8,d.w*.52),.72,'#5f5144');
 box(d.x,1.08,front+2.68,Math.min(2.8,d.w*.52),.55,.64,'#5f5144',4,true);
 counterDressing(d);shopInterior(d);
 for(let i=0;i<3;i++)lamp(d.x+(i-1)*1.65,d.z,1.0);
 atlasFrame(d.sign,d.x,2.52,front-.12,Math.min(3.4,d.w*.65));
 if(d.id==='pharmacy'){box(d.x,2.72,back-.22,1.05,.16,.16,'#7eb4a0',6);sign('RX',d.x,2.68,back-.10);}
 if(d.id==='barber'){box(d.x,1.15,back-.65,.72,1.15,.72,'#805c50',4,true);box(d.x,2.1,back-.45,.52,.12,.52,'#d8b67a',6);}
}
function cityLifeBuild(){
 if(districtInterior){const d=districtBuildings.find(q=>q.id===districtInterior);if(d)districtInteriorMesh(d);return;}
 CityRender.attach();
 if(!doorOpen){
  box(.95,1.24,5.5,1.76,2.48,.12,'#284541',4,true);
  for(const s of [-1,1]){
   box(.95,1.51,5.5+s*.068,1.48,1.13,.014,'#628483',4);
   box(1.58,.91,5.5+s*.105,.21,.044,.086,'#edc178',4);
  }
 }
 if(!streetNPCs.length)resetStreetNPCs();
}
function cityLifePoints(){if(districtInterior){const d=districtBuildings.find(q=>q.id===districtInterior);if(!d)return[];const front=d.z-d.d/2;return [{kind:'districtShop',x:d.x,z:front+2.10,y:1.18,label:d.id==='pharmacy'?'Pharmacy counter':d.id==='books'?'Browse books':d.id==='barber'?'Barber counter':'Gallery desk'},{kind:'districtExit',x:d.x,z:front+.42,y:1.2,label:'Exit to Briar Street'}];}return districtBuildings.map(d=>({kind:'districtBuilding',building:d.id,x:d.x,z:d.z-d.d/2-.55,y:1.15,label:d.kind==='filler'?d.name:d.name+' / enter'}));}

function cityLifeMesh(){if(!hub||survival||ofloor)return;if(!districtInterior){deliveryParcels();walkInMesh();briarStaff();if(!raid&&!survival){trafficMesh();Rides.draw();Patrol.mesh();vanMarker();roadArrows();}}if(districtInterior){const d=districtBuildings.find(q=>q.id===districtInterior);if(d){const outfits={books:{jacket:['clerkBooks','Jacket','#526b65'],pants:['clerkBooksPants','Pants','#414b4b'],shoes:['clerkBooksShoes','Shoes','#302f2d'],hat:['none','No hat','#555'],accessory:['none','None','#777'],hands:['plain','Hands','#b18c70']},pharmacy:{jacket:['clerkRx','Jacket','#e6e7df'],pants:['clerkRxPants','Pants','#657579'],shoes:['clerkRxShoes','Shoes','#3b4548'],hat:['none','No hat','#555'],accessory:['none','None','#777'],hands:['plain','Hands','#b18c70']},barber:{jacket:['clerkBarber','Jacket','#76584d'],pants:['clerkBarberPants','Pants','#333b40'],shoes:['clerkBarberShoes','Shoes','#302f2d'],hat:['none','No hat','#555'],accessory:['none','None','#777'],hands:['plain','Hands','#b18c70']},gallery:{jacket:['clerkGallery','Jacket','#5b657c'],pants:['clerkGalleryPants','Pants','#4a4a52'],shoes:['clerkGalleryShoes','Shoes','#302f2d'],hat:['none','No hat','#555'],accessory:['none','None','#777'],hands:['plain','Hands','#b18c70']}};const front=d.z-d.d/2;avatarRig(d.x-.65,front+3.68,0,0,StreetJobs.frightened(d.id)?'surrender':Math.hypot(x-d.x,z-front-3.68)<3.5&&t%7<1.5?'greet':'idle',t,{...(outfits[d.id]||outfits.books),index:d.style+1,bodyKey:d.id});const customer={bodyKey:'guest-'+d.id,index:3,jacket:['shopper'+d.id,'Jacket',d.id==='pharmacy'?'#9b765b':d.id==='gallery'?'#687e83':'#8a7865'],pants:['shopperPants'+d.id,'Pants','#424a50'],shoes:['shopperShoes'+d.id,'Shoes','#33383a'],hat:['none','No hat','#555'],accessory:['none','None','#777'],hands:['plain','Hands','#b18c70']};avatarRig(d.x+1.92,front+2.04,0,-1.9,biz().getaway?.id===d.id?'guard':'idle',t*.22,customer);}return;}for(const [i,n] of streetNPCs.entries()){if(Math.hypot(n.x-x,n.z-z)>(scoped?120:48))continue;const cloth={bodyKey:n,index:i+1,skin:['#945f43','#d9a98b','#ac7859','#694538'][i%4],hair:['#362c23','#764d3c','#373433','#92704b','#514640'][i%5],jacket:['npc'+i,'Jacket',['#397465','#a0604b','#456688','#ba9249','#754450','#798d93','#c3b399'][i%7]],pants:['p'+i,'Pants','#4b5558'],shoes:['s'+i,'Shoes','#353b3d'],hat:['none','No hat','#555'],accessory:['none','None','#777'],hands:['plain','Hands','#a88770']};cloth.hands[2]=cloth.skin;cloth.pants[2]=['#3e4649','#676151','#313949','#555462','#464d42'][i%5];
 if(i%6===1)cloth.accessory=['frames','Glasses','#334348'];
 if(i%6===3)cloth.accessory=['scarf','Scarf','#735443'];
 if(i%4===2)cloth.hat=['cap','Cap','#393844'];
 if(n.z< -224){cloth.jacket[2]=i%2?'#d5782c':'#397273';cloth.hat=['cap','Cap',i%2?'#f4bc52':'#243740'];}
 cloth.reach=n.swing?Math.max(0,1-(n.swing-t)/.22):0;avatarRig(n.x,n.z,briarGround(n.x,n.z),Math.atan2(n.fx,-n.fz),StreetLife.pose(n),(n.mood||n.pause>0?t:t*n.speed*.81)+n.phase,cloth);}}

const frontProfiles={laundry:{cover:'Laundry and linen service',shadow:'Counterfeit designer clothing'},print:{cover:'Commercial printing',shadow:'Off-books document jobs'},cafe:{cover:'Cafe and catering',shadow:'Stolen goods exchange'},studio:{cover:'Photography studio',shadow:'High-risk private commissions'},tower:{cover:'Property management',shadow:'Secure meeting and storage network'}};
const recurringPeople=[['Mara','Printworks employee'],['Cal','Cafe employee'],['June','Studio employee'],['Theo','Property caretaker'],['Rin','Courier'],['Nico','Local resident'],['Sol','Shop employee'],['Ari','Night customer'],['Pax','Delivery driver'],['Bea','Resident'],
 ...['Lena','Drew','Ina','Cam','Faye','Kit','Nell','Omar','Gia','Jon','Ada','Ray','Kai','Alex','Eve','Bo','Kim','Milo','Rose','Felix','Liv','Seth','Amy','Dev','Joy','Neil','Uma','Tim','Jo','Luis'].map(name=>[name,'Neighbor'])];
function living(){const b=biz();const L=b.living??=( {minute:8*60,day:1,heat:0,frontRep:1,event:null,intel:0,trophies:{},frontLevels:{print:1,cafe:1,studio:1,tower:1},rivalPressure:{}});
 L.rivalPressure??={};
 // Earlier saves used the session timer, which resets on page load.
 if(L.event && !Number.isFinite(L.deadline))L.deadline=cityMinute(L)+150;
 L.intel??=0;
 return L;
}
function cityMinute(L){return L.day*1440+L.minute;}
function clockText(){const L=living(),h=Math.floor(L.minute/60)%24,m=Math.floor(L.minute%60);return 'DAY '+L.day+' · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');}
function shopOpen(){const h=(living().minute/60)%24;return h>=7&&h<22;}
function heat(delta,why=''){const L=living();L.heat=clamp(L.heat+delta,0,100);if(why)notice(why+' · HEAT '+Math.round(L.heat));save();}
function frontRep(delta){const L=living();L.frontRep=clamp(L.frontRep+delta,0,100);save();}
function upgradeFront(id){const L=living(),lvl=L.frontLevels[id]||1,cost=900*lvl;if(lvl>=5)return notice('This front is fully developed.');if(profile.bank<cost)return notice('Not enough cash.');cash(-cost,'Business renovation');L.frontLevels[id]=lvl+1;L.rivalPressure[id]=clamp((L.rivalPressure[id]||0)+8,0,60);frontRep(3);officeBuild();frontPanel(id);}
function launchLoyaltyCampaign(id){const L=living(),cost=450;if(!cityLots.some(l=>l.id===id&&cityState().lots[id]))return notice('You need to own this storefront first.');if(profile.bank<cost)return notice('Not enough cash for a customer-retention campaign.');cash(-cost,'Customer-retention campaign');L.rivalPressure[id]=clamp((L.rivalPressure[id]||0)-18,0,60);frontRep(1);save();fitToast('Customer loyalty improved','Rival pressure reduced at '+cityLots.find(l=>l.id===id).name+'.');frontPanel(id);}
function frontPanel(id){return propertyCounter(id);}
const rivalCompanies={print:'Northstar Press',cafe:'Copper Kettle Group',studio:'Verdant Wellness',tower:'Meridian Leisure',laundry:'Freshfold Linen Co.'};
function rivalName(id){return rivalCompanies[id]||'District Holdings';}
function rivalOffer(){const L=living(),owned=cityLots.filter(q=>cityState().lots[q.id]);if(!owned.length)return null;const lot=owned[Math.floor(cityMinute(L)/360)%owned.length],rival=rivalName(lot.id);return {kind:'rival_offer',name:rival+' promotion',copy:rival+' is offering discounts near '+lot.name+'. Fund a customer-response campaign to blunt the impact.',target:lot.id,rival,cost:250,pressure:12};}
function resolveRivalOffer(response){
 const useIntel=response==='intel',accept=useIntel||response==='pay';
 const L=living(),e=L.event;
 if(!e||e.kind!=='rival_offer')return;
 const lot=cityLots.find(q=>q.id===e.target);
 if(useIntel&&!L.intel)return;
 if(response==='pay'&&profile.bank<e.cost)return fitToast('Insufficient cash','You need '+dollars(e.cost)+' to counter this promotion.');
 L.event=null;
 L.deadline=cityMinute(L);
 L.rivalPressure[e.target]=clamp((L.rivalPressure[e.target]||0)+(accept?-e.pressure:6),0,60);
 if(accept){
  if(useIntel)L.intel--;
  else cash(-e.cost,'Counter-campaign against '+e.rival);
  frontRep(1);
  fitToast('Counter-campaign launched',lot.name+' is holding its customers.');
 }else fitToast('Rival promotion gains ground',e.rival+' increased pressure at '+lot.name+'.');
 save();
 if(response!=='expire')operationsBoard();
}
function livingEvent(){
 const L=living();
 if(L.event)return;
 const rival=rivalOffer(),pool=[['Stolen collection','A fence wants the stolen collection before dawn.',240,2],['Counterfeit sale','The crew needs someone to sell a forged painting.',520,8],['Equipment fault','A front needs repairs before the next payout.',-180,0],['Festival racket','A promoter offers a cut of illegal ticket sales.',310,5],['Unwanted attention','Someone has been asking questions around the block.',0,10]];const e=pool[(L.day+Math.floor(L.minute/90))%pool.length];L.event=(rival&&(L.day+Math.floor(L.minute/120))%3===0)?rival:{name:e[0],copy:e[1],value:e[2],heat:e[3]};
 L.deadline=cityMinute(L)+150;
 fitToast(L.event.name,L.event.copy+' Office PC → Operations.');
 save();
}
function resolveLivingEvent(){
 const L=living(),e=L.event;
 if(!e||e.kind==='rival_offer')return;
 L.event=null;
 L.deadline=cityMinute(L);
 if(e.value){cash(e.value,e.name);frontRep(e.value>0?1:-1);}
 if(e.heat)heat(e.heat,e.name);
 save();
 operationsBoard();
}
function livingTick(dt){
 const L=living();
 L.minute+=dt*1.15;
 if(L.minute>=1440){L.minute-=1440;L.day++;L.heat=Math.max(0,L.heat-7);}
 if(L.heat>0)L.heat=Math.max(0,L.heat-dt*.008);
 const minute=cityMinute(L);
 if(L.event&&minute>=L.deadline){
  if(L.event.kind==='rival_offer')resolveRivalOffer('expire');
  else {L.event=null;save();}
 }else if(!L.event&&minute>=(L.deadline===undefined?L.day*1440+495:L.deadline+105))livingEvent();
}
function operationsBoard(){
 const L=living(),owned=cityLots.filter(q=>frontProfiles[q.id]&&cityState().lots[q.id]),e=L.event;
 const actions=[];
 let eventCard='<p>No pending events.</p>';
 if(e){
  let terms;
  if(e.kind==='rival_offer'){
   const pressure=L.rivalPressure[e.target]||0;
   terms='Pressure '+pressure+'/60 · Counter → '+Math.max(0,pressure-e.pressure)+' and +1 rep · Ignore or expire → '+Math.min(60,pressure+6);
   if(L.intel)actions.push(['Use Sundial intel · Free',()=>resolveRivalOffer('intel')]);
   if(profile.bank>=e.cost)actions.push(['Fund counter-campaign · $250',()=>purchasePrompt('Counter-campaign',e.cost,operationsBoard,'Protect this storefront from rival pressure.',()=>resolveRivalOffer('pay'))]);
   else terms+=' · Need '+dollars(e.cost)+' for a paid campaign';
   actions.push(['Ignore rival promotion',()=>resolveRivalOffer('ignore')]);
  }else{
   terms=(e.value<0?'Cost ':'Income ')+dollars(Math.abs(e.value))+' · Heat '+(e.heat>0?'+':'')+e.heat;
   actions.push(['Handle current event',resolveLivingEvent]);
  }
  eventCard=`<article class="city-row"><b>${e.name} · ${Math.max(0,Math.ceil(L.deadline-cityMinute(L)))} game min left</b><small>${e.copy}</small><small>${terms}</small></article>`;
 }
 actions.push(['Financial overview',cityFinancePanel],['District map',districtDirectory],['Back to office',()=>play()]);
 panel('OFFICE / OPERATIONS','Operations',`
  <p class="chips">${clockText()} · ${dollars(profile.bank)} · REP ${Math.round(L.frontRep)} · HEAT ${Math.round(L.heat)}</p>
  ${eventCard}
  <p><b>Sundial intel · ${L.intel||0}</b> · Each extraction from The Quiet Ledger earns one free counter-campaign.</p>
  <div class="shop-grid">${owned.map(q=>`<section><h2>${q.name}</h2><p>${rivalName(q.id)} · Pressure ${L.rivalPressure[q.id]||0}/60</p><button data-front="${q.id}">Manage</button></section>`).join('')||'<p>No storefronts acquired yet.</p>'}</div>`,actions);
 document.querySelectorAll('[data-front]').forEach(el=>el.onclick=()=>frontPanel(el.dataset.front));
}
function trophyOfficeMesh(){
 const frames=[[biz().jobs>=1,'FIRST CONTRACT'],[biz().jobs>=5,'FIVE JOBS'],[cityLots.some(q=>cityState().lots[q.id]),'FIRST FRONT']];
 for(const [i,[earned,label]] of frames.entries())if(earned)atlasFrame(label,-6.31,2.12-i*.53,-5.32,1.74);
 if(profile.raidDone>=3){
  box(-6.3,.43,-4.95,.61,.86,.57,'#4f6265',4,true);
  box(-6.3,.91,-4.95,.49,.10,.43,'#2d353a',4);
  box(-6.3,1.17,-4.95,.26,.42,.24,gold,6);
 }
}
function namedNpcMesh(){for(let i=0;i<streetNPCs.length;i++){const n=streetNPCs[i];n.person??=recurringPeople[i%recurringPeople.length];}}

const enterpriseSet=new Set(['print','studio','tower']);
const enterpriseInfo={print:{name:'Briar Jewelers',sign:'BRIAR JEWELERS',cover:'Jewelry repair and resale',private:'Stolen jewelry'},studio:{name:'Juniper Apothecary',sign:'JUNIPER',cover:'Health and wellness storefront',private:'Banned plant trade'},tower:{name:'Foundry Social Club',sign:'SOCIAL CLUB',cover:'Members club and gaming lounge',private:'Illegal betting ring'}};
function enterpriseApply(){for(const l of cityLots){const q=enterpriseInfo[l.id];if(q){l.name=q.name;l.sign=q.sign;const f=frontProfiles[l.id];f.cover=q.cover;f.shadow=q.private;}}}
function autoExtractTick(){
 if(hub||raid||!approach||task!==taskList.length||(!activeJob&&!biz().inFlight&&!devRun))return false;
 const exit=objectives.find(o=>o.kind==='exit'&&Math.hypot(o.x-x,o.z-z)<=1.22);
 if(!exit||!fieldExit(exit))return false;
 const job=activeJob||biz().inFlight;
 if(job)job.extractedVia=exit.door?.label||'Walked out';
 finish(true);return true;
}




let walkInSeller=null;
function requestWalkInGoods(){if(walkInSeller)return notice('A seller is already approaching.');walkInSeller={x:-12.5,z:-16.6,tx:cityLots.find(q=>q.id==='print').x,tz:cityLots.find(q=>q.id==='print').z+cityLots.find(q=>q.id==='print').d/2+.9,phase:0,ready:false};fitToast('Walk-in seller','A citizen is on the way to Briar Jewelers. Meet them at the storefront.');play();}
function walkInTick(dt){if(!hub||!walkInSeller)return;const n=walkInSeller,dx=n.tx-n.x,dz=n.tz-n.z,d=Math.hypot(dx,dz);if(d>.22){n.x+=dx/d*dt*.9;n.z+=dz/d*dt*.9;n.phase+=dt;}else n.ready=true;}
function walkInMesh(){if(!walkInSeller)return;const n=walkInSeller,cloth={bodyKey:n,index:4,jacket:['walkin','Coat','#745f55'],pants:['walkinp','Pants','#444f52'],shoes:['walkins','Shoes','#303638'],hat:['none','No hat','#555'],accessory:['none','None','#777'],hands:['plain','Hands','#a88770']};avatarRig(n.x,n.z,0,0,n.ready?t%8<2?'greet':'idle':'walk',t+n.phase,cloth);}
function receiveWalkIn(){animateAction('handoff',.9);if(!walkInSeller?.ready)return notice('The walk-in seller has not arrived yet.');if(Math.hypot(x-walkInSeller.x,z-walkInSeller.z)>1.6)return notice('Meet the seller outside Briar Jewelers.');citizenGoods();walkInSeller=null;notice('Item received. It is now in the jewelry inventory.');}

function citizenGoods(){const f=fitState();f.loot.jewelry=(f.loot.jewelry||0)+1;heat(2);fitToast('Walk-in seller','A fence left a stolen pendant. Jewelry inventory +1.');save();}
function enterprisePanel(id){return propertyCounter(id);}


const cityDoorX=-8.6, cityDoorZ=-5.50;
let cityRear=false,cityFx=[];
const cityLots=Briar.plots.filter(l=>l.id!=='laundry').map((l,i)=>Object.assign(l,{
 cost:[650,1100,1950,3350][i],rent:[18,32,59,104][i],tier:i,c:['#966354','#657e71','#665d87','#5a7281'][i]
}));
const cityTiers=[{name:'Workshop',cost:450,copy:'Faster reloads, free ammo and health at the armory. Unlocks the Ranger C4, MP5 and tool chest.'},{name:'Outfitters',cost:1050,copy:'Armory resupply adds armor. Unlocks the M4, AK, sniper rifle, and studio decor.'},{name:'Prototype Lab',cost:1850,copy:'Unlocks the Ray Gun, Rocket Launcher, and reactor display.'}];
const cityWeaponTier={ranger:1,frost:1,arc:2,nova:3,mp5:1,m4:2,ak:2,awp:2,raygun:3,rocket:3};
const cityDecorTier={toolchest:1,neonsign:2,reactorcase:3};
function cityInit(){Object.assign(arms,Relics.items,{
  cyclone:{name:'Cyclone minigun',kind:'ROTARY',price:0,mag:160,pack:480,rate:.053,damage:31,range:35,spread:.037,auto:true,noise:22,reward:0},
  kestrel:{name:'Kestrel 9',kind:'COMPACT SMG',price:720,mag:24,pack:96,rate:.077,damage:23,range:14,spread:.039,auto:true,noise:12,reward:245},
  ranger:{name:'Ranger C4',kind:'CARBINE',price:1700,mag:24,pack:96,rate:.125,damage:47,range:29,spread:.018,auto:true,noise:15,reward:350},
  meridian:{name:'Meridian 12',kind:'MARKSMAN RIFLE',jobs:3,price:2100,mag:12,pack:48,rate:.31,damage:89,range:46,spread:.007,auto:false,noise:20,reward:380},
  raygun:{name:'Ray Gun',kind:'PLASMA PISTOL',price:1050,mag:9,pack:36,rate:.32,damage:79,range:23,spread:.004,auto:false,noise:5,reward:300},rocket:{name:'Rocket Launcher',kind:'HEAVY LAUNCHER',price:1550,mag:1,pack:6,rate:.75,damage:160,range:25,spread:.008,auto:false,noise:32,reward:300}});Object.assign(goods,{toolchest:{name:'Workshop tool chest',price:180,color:'#9b6554'},neonsign:{name:'Studio neon column',price:330,color:'#cb8de0'},reactorcase:{name:'Reactor display',price:540,color:'#75d8ad'}});}
function cityState(){const b=biz();if(!b.city)b.city={tier:0,lots:{},payout:0};if(!b.city.tier&&b.built?.includes('workshop'))b.city.tier=1;return b.city;}
function cityBuyTier(){const c=cityState(),p=cityTiers[c.tier];if(!hub||raid||survival||!p||profile.bank<p.cost)return false;cash(-p.cost,p.name+' build-out');c.tier++;if(c.tier===1&&!renovated('workshop'))biz().built.push('workshop');officeBuild();save();return true;}
function cityRent(){const c=cityState(),minute=Math.floor(now()/60000);if(!c.payout){c.payout=minute;return 0;}const n=Math.max(0,Math.min(12,minute-c.payout));return n*cityLots.reduce((v,l)=>v+(c.lots[l.id]?l.rent*(c.lots[l.id]===2?2:1):0),0);}
function cityCollect(){const n=cityRent();if(n<=0||survival||raid)return false;cityState().payout=Math.floor(now()/60000);cash(n,'Briar District property income');save();return true;}
function cityBuyLot(l){const c=cityState(),n=c.lots[l.id]||0,price=n?Math.round(l.cost*.65):l.cost;if(!hub||raid||survival||n>=2||c.tier<l.tier||profile.bank<price)return false;cityRent();if(!Object.values(c.lots).some(Boolean))c.payout=Math.floor(now()/60000);else cityCollect();if(!n)economyRec(l.id).last=Math.floor(now()/60000);c.lots[l.id]=n+1;cash(-price,(n?'Renovated ':'Acquired ')+l.name);officeBuild();save();return true;}
function cityBuy(k){const u=arms[k]||goods[k],tier=cityWeaponTier[k]||cityDecorTier[k]||0;if(!u||orderLock(k)||cityState().tier<tier||owned(k))return false;return fitOrder({k},u.price,'Armory order: '+u.name);}
function cityResupply(){if(cityState().tier<1||raid||survival)return;hp=100;if(cityState().tier>=2)armor=Math.max(armor,70);for(const k of profile.bar)if(arms[k]){mag[k]=arms[k].mag;stock[k]=arms[k].pack;}reload=0;notice('Armory resupplied.');}
function cityFinancePanel(){
 const b=businessUpgrade(),L=living(),owned=cityLots.filter(l=>cityState().lots[l.id]),active=businessMissionState().active;
 economyTick();const propertyReady=cityRent(),safeReady=owned.reduce((n,l)=>n+economyRec(l.id).stash,0),revenue=b.totals.revenue||0,expenses=b.totals.expenses||0;
 const rows=owned.map(l=>{const r=economyRec(l.id),m=businessEconomyMetrics(l,r);return '<article class="city-row"><b>'+l.name+'</b><small>'+dollars(m.sales)+'/min sales'+(m.jobBonus?' (+'+m.jobBonus+'% from jobs)':'')+' · '+dollars(m.costs)+'/min costs · '+dollars(m.net)+'/min net · '+r.staff+'/3 staff · '+dollars(Math.floor(r.stash))+' / '+dollars(safeCapacity(r))+' stored · Income '+r.level+'/4 · '+(r.online?'Online orders active':'Online orders available')+' · rivals '+Math.round(m.rivals)+'/60 · '+m.pulse.label+(r.arrears?' · '+dollars(r.arrears)+' arrears':'')+'</small><button data-finance-safe="'+l.id+'">Manage operations</button></article>';}).join('')||'<p>No owned businesses yet. Acquire a property to establish your first public-facing operation.</p>';
 const recent=(b.ledger||[]).slice(0,6).map(q=>'<article class="city-row"><b>'+q.label+'</b><small class="'+(q.delta>=0?'positive':'negative')+'">'+(q.delta>=0?'+':'−')+dollars(Math.abs(q.delta))+'</small></article>').join('');
 const funds=availableFunds();
 panel('CORSONES CONSULTING / FINANCE','Financial overview',
 statStrip([['Balance',dollars(profile.bank)],['Ready',dollars(funds.total)],['Lifetime net',dollars(revenue-expenses)]])+
 '<p>Rent '+dollars(funds.rent)+' · Safes '+dollars(funds.profit)+' · Van racket '+dollars(funds.van)+'</p>'+
 (vehicleState().owned.icecream?`<article class="city-row"><b>Smuggling van · Level ${vehicleState().vanLevel}/6</b><small>${dollars(vanRate*vehicleState().vanLevel)}/min · ${dollars(vanIncome())} banked · 12-minute cap</small><button id="vanBoard">Manage routes</button></article>`:'')+
 '<details><summary>Collection tips</summary>Rent and van income fill in 12 minutes. Shop profits repay arrears before entering the safe. Expand a full safe or collect more often.</details><h3>Owned operations</h3>'+rows+
 '<details><summary>Recent ledger</summary>'+recent+'</details>',
 [...(funds.total?[['Collect all · '+dollars(funds.total),()=>{availableFunds(true);cityFinancePanel();}]]:[]),['Properties',lotsDirectory],['Back to office',quickOfficePC],['Return to game',()=>play()]]);
 if($('vanBoard'))$('vanBoard').onclick=()=>businessMissionPanel('icecream');
 document.querySelectorAll('[data-finance-safe]').forEach(el=>el.onclick=()=>businessSafePanel(el.dataset.financeSafe));
}
function cityPanel(tab='hq'){
 if(tab==='lots')return lotsDirectory();
 if(tab==='finance')return cityFinancePanel();
 const c=cityState(),p=cityTiers[c.tier],balance=dollars(profile.bank),nav=[leaveLocal],row=(label,description,i)=>'<article class="city-row"><b>'+label+'</b><small>'+description+'</small>'+i+'</article>';
 if(tab==='hq')return localPanel('Headquarters',p?p.copy:'All tiers built',[
  p&&['Build '+p.name+' · '+dollars(p.cost),()=>fitConfirm(p.name,p.cost,()=>cityPanel(),()=>cityTiers[c.tier]===p&&cityBuyTier(),p.copy)],
  ['Back to office',officeHome]
 ]);
 let content='';
 if(tab==='arm'){content=(c.tier?'<button id="cityRefill">Resupply equipped gear</button>':'<p>Unlock resupply on the office computer under Equipment upgrades.</p>')+[...new Set([...profile.owned.filter(k=>arms[k]),...Object.keys(cityWeaponTier),...Object.keys(cityDecorTier)])].map(k=>{const n=cityWeaponTier[k]||cityDecorTier[k],u=arms[k]||goods[k],has=arms[k]&&profile.owned.includes(k),ordered=arms[k]&&owned(k)&&!has;return row(u.name,has?'Owned':'Tier '+n+' · '+dollars(u.price),has&&profile.vault.includes(k)?'<button disabled>In wall safe</button>':has?'<button data-equip="'+k+'">Equip in selected slot</button>':'<button data-citybuy="'+k+'" '+(ordered||c.tier<n?'disabled':'')+'>'+(ordered?'On order':c.tier<n?'Build '+cityTiers[n-1].name:'Preview')+'</button>');}).join('')+'<p>Purchases fill free hotbar slots automatically. Use V to place décor.</p>';}
 panel('Workshop / '+balance,'Equipment and supplies','<div class="city-list">'+content+'</div>',nav);
 const r=(id,fn)=>{const el=$(id);if(el)el.onclick=fn;};r('cityRefill',()=>{cityResupply();play();notice('Armory resupplied.');});r('cityIncome',()=>{cityCollect();cityPanel('lots');});document.querySelectorAll('[data-citybuy]').forEach(el=>el.onclick=()=>details(el.dataset.citybuy,()=>cityPanel('arm')));document.querySelectorAll('[data-equip]').forEach(el=>el.onclick=()=>{const k=el.dataset.equip;if(!profile.owned.includes(k)||profile.vault.includes(k))return;const i=profile.bar.indexOf(k),old=profile.bar[slot];if(i===slot)return;if(old&&!arms[old]&&i<0){if(goods[old])biz().orders.push({k:old,ready:now(),id:biz().seq++});else return notice('Select an empty or weapon slot first.');}if(i>=0)profile.bar[i]=old;profile.bar[slot]=k;selectSlot(slot);save();cityPanel('arm');});
}
const cityRearPoint={kind:'cityRear',x:cityDoorX,y:1.27,z:cityDoorZ,label:'Open or close rear door'};
const cityArmPoint={kind:'cityArm',x:-3.85,z:-1.53,y:1.14,label:'Workshop · Equipment and supplies'};
const cityLotsPoint={kind:'cityLots',x:-8.76,z:2.99,y:1.5,label:'Properties · Buy or manage'};
function cityPoints(){if(districtInterior)return ofloor?[]:cityLifePoints();return ofloor?[]:[...(walkInSeller?.ready?[{kind:'walkIn',x:walkInSeller.x,z:walkInSeller.z,y:1.1,label:'Receive walk-in goods'}]:[]),...cityLifePoints(),cityRearPoint,cityArmPoint,cityLotsPoint,bizMissionPoint,dealerPoint,...(!raid&&!survival?cityLots.map(l=>({x:l.x,z:l.z+l.d/2+1.18,y:1.25,lot:l.id,kind:enterpriseSet.has(l.id)&&cityState().lots[l.id]?'enterprise':fitBuyers[l.id]?'fitTrade':'cityLots',label:cityState().lots[l.id]?l.name+' / manage front':fitBuyers[l.id]?.name||l.name+' / property office'})):[])];}
function cityDefenseArea(a,b){return (b>-5.31&&b<5.31&&a>-4.76&&a<(renovated('wing')?10.76:4.76))||(a>-11.76&&a<-4.67&&b>-5.31&&b<3.05);}
function cityDoor(){animateAction('door',.7);if(raid||survival)return; if(cityRear&&Math.abs(x-cityDoorX)<1.15&&Math.abs(z-cityDoorZ)<.52)return notice('Step clear of the rear door.');cityRear=!cityRear;officeBuild();tactile('door');notice(cityRear?'Rear door open.':'Rear door closed.');if(cityRear)fitHint('door','Rear exit open. Watch this door from wave 5 onward.');}
// Keep the door leaves and the approach clear on both sides of the sill.
function pallet(){
 const a=-6.32,b=-6.48;
 for(const dx of [-.62,0,.62])box(a+dx,.083,b,.126,.14,1.09,'#89613e',2);
 for(let j=-3;j<=3;j++){
  box(a,.168,b+j*.158,1.52,.056,.132,j%2?'#b78252':'#cd995f',2);
  for(const dx of [-.62,.62])box(a+dx,.2,b+j*.158,.025,.009,.025,'#3b4245',4);
 }
 sol.push({l:a-.76,r:a+.76,f:b-.545,k:b+.545,v:0,t:.2});
}
function deliveryParcels(){
 if(Math.hypot(x+6.32,z+6.48)>30)return;
 const b=biz(),waiting=b.orders.filter(o=>!o.install&&!o.style&&o.ready<=now()).length+(b.legacy?.length||0);
 for(let i=0;i<Math.min(waiting,6);i++){
  const a=-6.32+(i%2?1:-1)*.34,y=.395+Math.floor(i/2)*.4;
  box(a,y,-6.48,.64,.396,.74,'#c39059',5);
  box(a,y,-6.48,.092,.403,.75,'#e4bc82',4);
  box(a+.16,y,-6.857,.18,.14,.012,'#ffefcd',5);
 }
}
function cityOfficeAnnex(){pallet();const A=fitColor('annex','paint','#677877');floor(-8.5,-1.1,7,8.8,0,'#6d7773');fitFloorMesh('annex',-8.5,-1.1,7,8.8,.018);fitBase('annex',-11.864,-1.1,.04,8.6);fitBase('annex',-8.5,3.16,6.8,.04);fitGlow('annex',-8.6,-.6,2.17,.44,2.79);box(-8.5,3.14,-1.1,7,.12,8.8,'#abbaae',7);
 for(const [a,b,w,d] of [[-12,-1.1,.22,8.8],[-8.5,3.3,7,.22],[-10.85,-5.5,2.3,.22],[-6.25,-5.5,2.5,.22],[-5,-4.30,.20,2.4]])box(a,1.55,b,w,3.10,d,A,19,true);
 for(const x0 of [cityDoorX-1.08,cityDoorX+1.08])box(x0,1.39,-5.5,.11,2.78,.22,'#3c4a4d',4);box(cityDoorX,2.83,-5.5,2.32,.56,.22,A,4);
 if(!cityRear){box(cityDoorX,1.26,-5.5,2.12,2.52,.12,'#4d6063',21,true);for(const q of [-1,1]){box(cityDoorX,1.07,-5.5+q*.075,.65,.068,.038,'#ccad77',6);box(cityDoorX,1.89,-5.5+q*.071,1.47,.35,.021,'#718b8a',4);}}
 else {for(const q of [-1,1])box(cityDoorX+q*1.02,1.27,-5.95,.10,2.49,.94,'#4d6063',21,true);}
 atlasFrame('REAR EXIT',cityDoorX,2.75,-5.31,1.69);const mark=V.length;atlasFrame('REAR ENTRY',cityDoorX,2.75,-5.69,1.69);for(let i=mark;i<V.length;i+=10){V[i]=2*cityDoorX-V[i];V[i+2]=-11.38-V[i+2];V[i+3]*=-1;V[i+5]*=-1;}
 atlasFrame('LOCKERS',-10.33,2.18,-5.32,1.8);
 for(let i=0;i<3;i++){const X=-10.9+i*.54;box(X,.935,-4.92,.48,1.87,.52,'#586d70',4,true);box(X,1.36,-4.64,.30,.19,.038,i<cityState().tier?'#88d6b2':'#c99d6f',6);}

 for(const z0 of [-3.2,-.6,2.1]){box(-8.58,2.95,z0,2.11,.13,.43,'#43545a',4);box(-8.58,2.877,z0,1.90,.025,.36,'#c2dccc',6);}
 for(let i=0;i<9;i++)box(-8.60,.011,-5.06+i*.53,.061,.013,.28,'#8bb0a0',6);
}
function cityDecorMesh(k,a,b,preview){const c=preview?(preview==='bad'?'#e17d6a':'#6fc9af'):goods[k].color;if(k==='toolchest'){box(a,.43,b,.84,.81,.55,c,4);for(let i=0;i<4;i++){box(a,.18+i*.173,b+.284,.74,.142,.028,'#6a5e59',4);box(a,.23+i*.173,b+.314,.39,.029,.027,'#c3b29a',6);}}else if(k==='neonsign'){box(a,.09,b,.34,.18,.34,'#3e4a51',4);box(a,.77,b,.21,1.17,.18,'#57616a',4);for(let j=0;j<8;j++){box(a,.27+j*.143,b+.102,.126,.082,.032,j%2?c:'#8fbcda',6);}}else{box(a,.32,b,.68,.64,.59,'#465962',4);atlasLathe(a,b,[[.65,.22],[.78,.18],[.98,.11],[1.06,0]],c,6,10);for(const j of [-1,1])box(a+j*.29,.84,b,.04,.40,.51,'#728582',4);}}
function cityWeaponModel(k){const p=k==='raygun',b=-.22+recoil*.04-.055*Motion.pose().pull,s=.22,q=(dx,dy,dz,w,h,l,c,m=4)=>finishBox(s+dx,b+dy,dz,w,h,l,c,m===4?armMat[k]:m);q(.01,-.12,-.39,.14,.15,.27,outfit().jacket[2],5);q(.005,-.067,-.49,.095,.11,.13,outfit().hands[2],0);if(p){q(0,.012,-.54,.155,.12,.30,'#4a6b6a');q(0,.055,-.60,.117,.075,.17,'#7cdbaf',6);q(0,.011,-.735,.079,.071,.14,'#aeb88b');q(0,.011,-.80,.12,.10,.036,'#77f1bd',6);for(const f of [-1,1])q(f*.079,.019,-.572,.014,.023,.17,'#9ce4bb',6);}else{q(0,.026,-.56,.20,.17,.44,'#53635c');q(0,.033,-.79,.23,.21,.13,'#495653');q(0,.034,-.862,.165,.14,.026,'#313b43');q(0,.135,-.60,.11,.061,.095,'#7eaa83',6);q(-.11,.009,-.53,.038,.08,.22,'#b4a178');}}
function cityBlast(f,X,Y,Z,hit){const dist=Math.hypot(X-x,Y-height,Z-z);const at=[x+f[0]*Math.max(.1,dist-.13),height+f[1]*Math.max(.1,dist-.13),z+f[2]*Math.max(.1,dist-.13)];cityFx.push({p:at,o:[x,height-.15,z],rocket:true,at:t});const [A,B,C]=at,R=3.25;
 const list=survival?survival.live:[...bots,...(raid?.boss?[raid.boss]:[])];let damaged=false;for(const b of list){const d=Math.hypot(b.x-A,b.z-C);if(!b.h||b.dead||d>R||(b!==hit&&!clearShot(A,C,b.x,b.z,Math.max(.14,B),1.05)))continue;damaged=true;b.h=Math.max(0,b.h-upgraded('rocket')*(b===hit?180:160*(1-d/(R+.22))));b.stun=t+.22;if(!b.h){if(survival)zombieDown(b,false);else if(b===raid?.boss){raidEnd(true);break;}else{Falls.fall(b);disabled++;payout+=arms.rocket.reward;}}else if(!survival)b.sus=1;}
 if(!survival&&hit&&!hit.done&&field?.mode==='sabotage'&&hit.j<3&&field.nodes.includes(hit))fieldNodeDone(hit);else if(!survival&&field?.mode==='sabotage')for(const n of field.nodes)if(n.j<3&&!n.done&&Math.hypot(n.x-A,n.z-C)<R&&clearShot(A,C,n.x,n.z,Math.max(.14,B),n.y))fieldNodeDone(n);
 if(damaged)hitTime=t+.22;grit(.34,.13,430);tone(85,32,.34,.067,'triangle');}
function cityCombatMesh(){cityFx=cityFx.filter(e=>t-e.at<.48);for(const e of cityFx){const d=t-e.at,[X,Y,Z]=e.p;if(e.ring){Relics.ring(e,d);continue;}if(!e.rocket){if(d<.12)atlasBeam(e.o,e.p,.031,e.color||'#8df5b5',e.color?80:6);continue;}const r=.15+d*3.35;for(let j=0;j<16;j++){const a=j*Math.PI/8,H=Math.max(.09,Y+.31*Math.sin(j*1.7));box(X+Math.cos(a)*r,H,Z+Math.sin(a)*r,.21*(1-d),.25*(1-d),.21*(1-d),j%3?'#ffb66e':'#e8ddd0',6);}if(d<.08)atlasBeam(e.o,e.p,.065,'#ebbc8c',6);}}

function officeBuild(){
 districtField=null;
 if(districtInterior){
  V=[];sol=[];cityLifeBuild();
  const d=districtStop(districtInterior);
  boundary(d.x,d.z-d.d/2,1.65,.12);
  model=V.length/10;gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);V=[];
  return;
 }
 V=[];sol=[];const u=renovated('workshop')?1:0,b=biz(),wing=b.built.includes('wing')&&!ofloor;
if(!ofloor){
 for(const type of ['heli','plane']){
  const [a,b]=County.parked(type);boundary(a,b,2,type==='heli'?4:6);
 }
 renderZombiePoster();box(-4.90,.92,safeSpot.z,.12,.77,.67,'#4b5452',4);box(-4.85,.92,safeSpot.z,.045,.67,.57,profile.vaultFound?'#56747f':'#828479',profile.vaultFound?7:0);if(profile.vaultFound)box(safeSpot.x+.063,.93,safeSpot.z,.03,.10,.17,cyan,6);}if(ofloor){floor(0,0,10,11,2,'#8a6955');fitFloorMesh('loft',0,0,10,11,.018);fitBase('loft',-4.89,0,.045,10.8);fitBase('loft',0,5.39,9.8,.045);fitGlow('loft',0,0,2.58,.58,2.87);for(const [x,z,w,d] of [[0,-5.5,10,.2],[0,5.5,10,.2],[-5,0,.2,11],[5,0,.2,11]])box(x,1.55,z,w,3.1,d,fitColor('loft','paint','#859494'),0,true);box(0,3.14,0,10,.12,11,'#a8bbc0',7);box(0,3.055,0,4.12,.04,2.4,'#aacbd2',6);table(0,-4.12,1.68,.83,'#83694f');box(0,1.10,-4.12,.61,.39,.12,steel,4);box(0,1.10,-4.05,.51,.29,.02,cyan,6);for(const a of [-3,3])lamp(a,-1,1.8);box(-3.55,.025,3.85,1.15,.046,1.10,cyan,6);}else{floor(0,0,10,11,renovated('flooring')?2:0,renovated('flooring')?'#835e45':'#625b56');fitFloorMesh('office',0,0,10,11,.015);fitBase('office',0,-5.375,9.75,.04);fitBase('office',-2.55,5.36,4.68,.04);fitGlow('office',0,-.55,1.98,.55,2.86);for(const [x,z,w,d] of [[-5,-3.13,.2,4.74],[-5,3.16,.2,4.68],...(wing?[[5,-3.40,.2,4.2],[5,3.40,.2,4.2]]:[[5,0,.2,11]])])box(x,1.55,z,w,3.1,d,fitColor('office','paint',u===0?'#908676':u===1?'#a49e8c':'#91a4a3'),u===0?1:0,true);if(M?.theme===-1){M.tint=u===0?[.68,.59,.46]:[.88,.82,.72];M.lights=u===0?[[0,-1,5],[-3,0,2],[3,0,2],[0,3,2],[0,-4,2],[0,0,2]]:[[0,-1,7],[-3,0,5],[3,0,5],[0,3,5],[0,-4,4],[0,0,3]];}box(0,3.14,0,10,.12,11,u===0?'#68686a':'#b6b2a4',7);for(const [x,z] of (u===0?[[0,-2]]:u===1?[[-2,-2],[2,1]]:[[-2,-2],[2,-2],[-2,2],[2,2]]))lamp(x,z,1.8);streetWindows(renovated('windows'));washroom(renovated('flooring')||bath().owned.tile);bathDetails();groundBedroom();sharedDesk(u);officeWear(renovated('flooring'));
if(wing){floor(8,0,6,11,2,'#917257');for(const [a,c,w,d] of [[8,-5.5,6,.2],[11,0,.2,11]])box(a,1.55,c,w,3.1,d,'#8d9e97',0,true);box(8,3.14,0,6,.12,11,'#a7afaa',7);lamp(8,-2.8,1.75);lamp(8,2.8,1.75);sign('EAST WING',8,2.55,-5.37);table(7.38,-2.55,1.96,.88,'#7d5e49');chair(7.38,-3.55,-1);
 for(const a of [6.8,7.96])chair(a,-1.59,1);
 for(const a of [6.89,7.87])box(a,.865,-2.56,.37,.02,.44,'#c9c3a6',5);
 box(7.38,.864,-2.55,.27,.029,.66,'#34625a',5);}else if(b.project?.id==='wing'){for(let i=0;i<5;i++)box(4.84,1.41,-1+i*.49,.064,.13,.35,i%2?gold:'#3e3b35',4);}}
if(!ofloor){if(renovated('loft')){if(!wing)box(3.82,.05,1.8,1.1,.044,1.08,cyan,6);else box(9,.051,-3.5,1.15,.046,1.10,cyan,6);}cityOfficeAnnex();businessSafesMesh();cityLifeBuild();namedNpcMesh();officeDressing(u);}
SkyPark.gate();
 if(!ofloor){annexBoards();trophyOfficeMesh();}
 atlasOffice();furnishOffice(b);
 model=V.length/10;gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);V=[];
}



function officeScene(){return {name:'Corsones Consulting',floor:'Corsones Consulting',lights:profile.office===0?[[0,-1,5],[-3,0,2],[3,0,2],[0,3,2],[0,-4,2],[0,0,2]]:[[0,-1,7],[-3,0,5],[3,0,5],[0,3,5],[0,-4,4],[0,0,3]],tint:profile.office===0?[.68,.59,.46]:[.88,.82,.72],theme:-1};}
function enterOffice(){Rides.reset();Falls.reset();County.reset();actionAnim.kind='';StreetLife.reset();driving=false;driveSpeed=0;field=null;districtInterior=null;washUntil=-1;tossed=[];approach=null;hub=true;raid=null;hp=100;activeJob=null;mag={};stock={};lastShot=-10;reload=0;recoil=aimSpread=0;session=true;ofloor=0;doorOpen=false;cityRear=false;cityFx=[];carry=null;lastRing=-99;phoneDue=t+1.2;officePoll=0;selectSlot(slot);M=officeScene();bots=[];cameras=[];objectives=[];bolts=[];smoke=decoy=radio=broadcast=beam=impact=operation=null;power=showMap=false;x=0;z=-1.87;yaw=-.19;pitch=-.12;resetGnome();Scores.resume();height=STAND_EYE;land();flash=0;$('hurt').style.opacity=0;officeBuild();hud();notice(dueRaid()?'Contract payment pending':TouchPad.enabled?'Drag left stick to move · Swipe to look · Tap Use at the phone':'The phone is on your right. Press E at a station.');play();}
function officeDesk(){if(biz().paper)return signContract();if(dueRaid())return notice('Contract payment pending · Return to the office alone.');notice('No unsigned contract. Answer the phone first.');}
function officeAim(){
 if(!ofloor&&!districtInterior&&!survival&&!raid&&!driving){
  const safe=StreetJobs.safeAim();
  if(safe)return safe;
 }
 if(!ofloor&&!districtInterior&&(z<-48||z>80))return County.aim();
 if(districtInterior){
  const [counter,exit]=cityLifePoints(),o=Math.cos(yaw)>0?exit:counter;
  return Math.hypot(o.x-x,o.z-z)<2.72&&Math.abs(o.x-x)<1.6?o:null;
 }
 const f=base()[2];
 if(!ofloor&&!raid&&!survival&&!driving&&z>.16&&z<3.02&&f[2]>.32){
  const d=(3.03-z)/f[2],a=x+d*f[0],h=height+d*f[1];
  const board=a<-7.9?cityLotsPoint:bizMissionPoint;
  if(d<3.25&&Math.abs(a-board.x)<.88&&h>.59&&h<2.55&&ray(x,z,a,3.02,height,h))return board;
 }
 let best=null,high=0;for(const o of [...officeStations(),...(!survival?[atlasArchivePoint,atlasLightsPoint,...cityPoints()]:[])]){const a=o.x-x,b=o.z-z,d=(o.y??(o.kind==='stairs'?.21:1.06))-height,r=Math.hypot(a,b,d),q=(a*f[0]+d*f[1]+b*f[2])/Math.max(.001,r);if(r<2.72&&(o.kind==='door'||o.kind==='cityRear'||ray(x,z,o.x,o.z,height,height+d))&&q>Math.max(o.kind==='stairs'?.57:.73,best?high:.0)){best=o;high=q;}}
 if(!best&&!ofloor&&!survival){
  const target=destination();
  if(target&&Math.hypot(x-target.x,z-target.z)<1.1){
   return cityPoints().find(o=>o.lot===target.id||o.building===target.id||target.id==='motors'&&o.kind==='dealer');
  }
 }
 return best;
}
function pause(err=''){if(SkyPark.active)return SkyPark.pause();if(survival?.city)return Blackout.pauseMenu(err);if(survival){panel('SECRET ARCADE PAUSED','Gnome of the Dead','<p>Unlimited reserve ammo. Press R to reload.</p>',[['Resume wave',()=>play()],...(err?[['Resume with drag-to-look',()=>play(true)]]:[]),["End round and reset office",()=>endSurvival(false)]]);return;}if(devRun){panel('OPERATION PAUSED','Developer test run','<p>Career bank, items and progress are unchanged.</p>',[['Resume test',()=>play()],['Select another map',devMenu],['Return to main menu',main]]);return;}if(!session)return main();if(raid){panel('PAYBACK PAUSED','Defend the office','<p>Your safe is protected. Leaving a live raid counts as a loss.</p>',[['Resume defense',()=>play()],['Retreat from office',()=>raidEnd(false)]]);return;}if(hub){panel('SAFEHOUSE PAUSED','Corsones Consulting','<p>'+err+'</p>'+settings(),[['Resume office',()=>play()],['Main menu',main]]);bindSettings();return;}panel('OPERATION PAUSED',M.name,'<p>'+err+'</p>'+controls+settings(),[['Resume',()=>play()],['Abandon contract',()=>{mode='play';finish(false); }]]);bindSettings();}

function finish(win){if(devRun)return devResult(win);if(mode!=='play'&&mode!=='menu')return;if(raid)return raidEnd(win);const b=businessUpgrade(),job=activeJob||b.inFlight;if(!job)return;activeJob=null;b.inFlight=null;const reward=win?job.price+(bonus?175:0)+(alerts===0?125:0):0;const intel=win&&missions[job.mission]?.name==='The Quiet Ledger';
const intelReport=intel?'<p><b>Sundial intel secured</b> · Use it in Office computer → Operations to counter one rival promotion for free.</p>':'';
if(intel){const L=living();L.intel++;}
if(win){heat(8);fitLootAward();b.returnCycle=(b.returnCycle??b.fieldClears??0)+1;b.siteClears??={};b.siteClears[mi]=true;b.fieldClears++;b.rep=clamp(b.rep+1,0,12);if(b.fieldClears%2===0){b.escrow={...job,amount:reward,intel:!!intel};save();enterOffice();paybackTick(true);return;}b.jobs++;}recordJob(job,reward,win?'Extracted':'Failed');if(reward)cash(reward,'Contract: '+job.title);else save();sfx(win?'win':'loss');panel('AFTER ACTION / CONTRACT',win?'Job complete':'Job failed','<p>'+job.title+' · '+job.name+'</p>'+(win&&job.extractedVia?'<p>Extraction: '+job.extractedVia+'</p>':'')+'<p>Payout: <b>'+dollars(reward)+'</b> · Bank: '+dollars(profile.bank)+'</p>'+intelReport,[
 ...(!win&&Number.isInteger(job.mission)?[['Retry contract',()=>{
  if(mode!=='end'||activeJob||b.inFlight)return;
  b.paper={...job};deployContract(job.entry??0);
 }]]:[]),['Return to office',enterOffice]],'end');Dispatch.say(win?'missionAccomplished':'missionFailed',3,0);}
function blocked(a,b,r=.23){return sol.some(o=>a>o.l-r&&a<o.r+r&&b>o.f-r&&b<o.k+r);}
function ray(a,b,c,d,h1=1.23,h2=h1){const l=Math.hypot(c-a,d-b);for(let s=.09;s<l-.13;s+=.15){const f=s/l,X=a+(c-a)*f,Z=b+(d-b)*f,Y=h1+(h2-h1)*f;if(sol.some(o=>X>o.l&&X<o.r&&Z>o.f&&Z<o.k&&Y>o.v&&Y<o.t))return false;}return true;}
function pathfind(a,b,c,d){const [u,v]=tile(a,b),[h,k]=tile(c,d);let path=[],start=idx(u,v),end=idx(h,k);if(u<0||u>=cols||v<0||v>=rows||h<0||h>=cols||k<0||k>=rows)return path;const prev=new Int16Array(cols*rows).fill(-1),q=[start];prev[start]=start;let best=start,delta=999;for(let i=0;i<q.length;i++){const j=q[i],U=j%cols,W=Math.floor(j/cols),D=Math.abs(U-h)+Math.abs(W-k);if(D<delta){best=j;delta=D;}if(j===end)break;for(const [A,B] of [[U-1,W],[U+1,W],[U,W-1],[U,W+1]]){const K=idx(A,B);if(ord(A,B)==='#'||prev[K]!==-1||blocked(...world(A,B),.22))continue;prev[K]=j;q.push(K);}}for(let j=best;j!==start;j=prev[j])path.unshift(world(j%cols,Math.floor(j/cols)));return path;}
function steer(b,a,c,s){b.lastMove=s;const dx=a-b.x,dz=c-b.z,d=Math.hypot(dx,dz);if(d<.04)return;const fx=dx/d,fz=dz/d;b.fx=fx;b.fz=fz;const X=b.x+fx*Math.min(d,s),Z=b.z+fz*Math.min(d,s),near=(x,z)=>bots.some(o=>o!==b&&o.h&&Math.hypot(o.x-x,o.z-z)<.46&&Math.hypot(o.x-x,o.z-z)<Math.hypot(o.x-b.x,o.z-b.z));const ox=b.x,oz=b.z;if(!blocked(X,b.z,.22)&&!near(X,b.z))b.x=X;if(!blocked(b.x,Z,.22)&&!near(b.x,Z))b.z=Z;b.lastMove=Math.hypot(b.x-ox,b.z-oz);}
function walkLine(x,z,a,b){const d=Math.hypot(a-x,b-z),n=Math.max(1,Math.ceil(d/.2));for(let i=1;i<=n;i++)if(blocked(x+(a-x)*i/n,z+(b-z)*i/n,.22))return false;return true;}

function officePath(x,z,a,b){const nx=121,nz=125,load=(x,z)=>[Math.round((x+30)*2),Math.round((z+31)*2)],real=(a,b)=>[a/2-30,b/2-31], [sx,sz]=load(x,z),[ex,ez]=load(a,b),start=sx+sz*nx;const q=[start],prev=new Int16Array(nx*nz).fill(-1);prev[start]=start;let best=start,dist=999;for(let i=0;i<q.length;i++){const j=q[i],U=j%nx,W=Math.floor(j/nx),d=Math.hypot(U-ex,W-ez);if(d<dist){best=j;dist=d;}if(d===0)break;for(const [A,B] of [[U-1,W],[U+1,W],[U,W-1],[U,W+1]]){const K=A+B*nx;if(A<1||A>=nx-1||B<1||B>=nz-1||prev[K]>=0)continue;const target=real(A,B);if(blocked(...target,.22)||!walkLine(...real(U,W),...target))continue;prev[K]=j;q.push(K);}}const out=[];for(let j=best;j!==start;j=prev[j])out.unshift(real(j%nx,Math.floor(j/nx)));return out;}
function go(b,a,c,dt,spd){if(!hub&&!deck&&(inYard(b.x,b.z)||inYard(a,c))&&!walkLine(b.x,b.z,a,c)){const waypoint=outsideDoors?.map(e=>world(e[3],e[4])).filter(([X,Z])=>walkLine(b.x,b.z,X,Z)).sort((q,v)=>Math.hypot(q[0]-a,q[1]-c)-Math.hypot(v[0]-a,v[1]-c))[0];if(waypoint&&Math.hypot(waypoint[0]-b.x,waypoint[1]-b.z)>.24){steer(b,...waypoint,dt*spd);return;}}if(walkLine(b.x,b.z,a,c)){steer(b,a,c,dt*spd);return;}if(t>=b.plan){b.path=(raid||hub)?officePath(b.x,b.z,a,c):pathfind(b.x,b.z,a,c);b.plan=t+.45;}if(b.path.length&&Math.hypot(b.path[0][0]-b.x,b.path[0][1]-b.z)<.14)b.path.shift();if(b.path.length)steer(b,...b.path[0],dt*spd);}
function seesPlayer(b){return [height-.04,height-.32,Math.max(jumpY+.22,height-.53)].some(h=>clearShot(b.x,b.z,x,z,b.cy||STAND_EYE,h));}
function see(b,dt,range,wide){const dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz),dot=(dx*b.fx+dz*b.fz)/Math.max(.001,d);const visible=(dot>wide||d<.85)&&d<range*(.49+.51*exposure)&&!inSmoke(b.x,b.z,x,z)&&seesPlayer(b);if(visible){b.sus=clamp(b.sus+dt*(.17+exposure*.82+Math.max(0,1-d/4)*.42)*clamp(.30+(dot-wide)*1.7+Math.max(0,1-d/2),.28,1.25)*config[activeDifficulty].sense,0,1);if(b.sus>=.36&&b.sus<.99&&b.state==='patrol'){b.state='search';b.last=[x,z];b.until=t+3;b.plan=0;sfx('seen',b);guardCall(b);notice('Visual contact building. Break line of sight.');}}else b.sus=Math.max(0,b.sus-dt*.43);return visible;}

function guardCall(b){if(b?.voice)Dispatch.local('guard',b);}
function raise(b){if(!b)return;if(b.h){b.knownUntil=t+8;b.waryUntil=t+8;}if(broadcast||radio)return;radio={who:b,deadline:t+RADIO_WAIT,x,z};if(b)b.state='calling';notice('RADIO CALL IN PROGRESS · Break sight or stop the caller.');sfx('seen',b);guardCall(b);}
function lockdown(b){if(broadcast)return;radio=null;alerts++;notice('RADIO ALERT: ALL GUARDS RESPONDING.');broadcast={time:t};markContact(x,z,'sight');combatAt=t;alarm=true;nextAlarm=t;for(const g of floorBots.flat())if(g.h){g.state='pursuit';g.plan=0;g.until=Infinity;g.last=[x,z];g.cool=t+.42+g.phase*.095;}if(b)b.state='pursuit';transferUntil=t+3.7;}
function investigate(b,a,c,blur=0){if(!b.h||broadcast||b.state==='calling')return;const angle=(b.phase+t*.41)*7,px=a+Math.cos(angle)*blur,pz=c+Math.sin(angle)*blur;b.state='search';b.last=blocked(px,pz)?[a,c]:[px,pz];b.until=t+4.4+b.phase*.43;b.lookAt=t+.45+b.phase*.095;b.searchHeading=Math.atan2(a-b.x,c-b.z);b.plan=0;}

function markContact(a,b,kind){const now=t;if(kind==='sight'){contactAt=now;searchNote=false;}contact={x:a,z:b,deck,time:now,kind};}
function sound(a,c,loud,kind='noise'){let heard=false;for(const b of bots){if(!b.h)continue;const clean=ray(b.x,b.z,a,c,.85);if(Math.hypot(a-b.x,c-b.z)>=loud*(clean?1:.39))continue;heard=true;investigate(b,a,c,clean?.14:1.10);if(kind==='gunfire')b.waryUntil=t+7;}
if(heard&&broadcast&&t-contactAt>.45&&loud>=2.25){const [u,v]=tile(a,c),[X,Z]=kind==='decoy'||raid?[a,c]:world(u,v);markContact(X,Z,kind);}}
function sweep(b,style,dt){const local=contact&&contact.deck===deck?contact:null;if(!local||t-local.time>19){b.state='sweep';const q=b.route[b.i];if(Math.hypot(q[0]-b.x,q[1]-b.z)<.25){b.i=(b.i+1)%b.route.length;b.plan=0;}else go(b,...q,dt,1.48);return;}
b.state='sweep';if(!searchNote&&t-contactAt>1.15){searchNote=true;notice('Contact lost. Security is sweeping the last reported area.');}const moved=!b.searchOrigin||Math.hypot(b.searchOrigin[0]-local.x,b.searchOrigin[1]-local.z)>.55;if(moved){b.searchOrigin=[local.x,local.z];b.searchTarget=b.searchOrigin;b.searchStep=0;b.nextCheck=0;b.plan=0;}let q=b.searchTarget;if(Math.hypot(b.x-q[0],b.z-q[1])<.48||t>b.nextCheck&&b.nextCheck>0){const [aa,bb]=tile(local.x,local.z);const checks=[[1,0],[-1,0],[0,1],[0,-1],[2,0],[0,2],[-2,0],[0,-2]];for(let i=0;i<checks.length;i++){const [a,c]=checks[(i+Math.floor(b.phase)+b.searchStep)%checks.length],u=world(aa+a,bb+c);if((raid||ord(aa+a,bb+c)!=='#')&&!blocked(...u,.23)){b.searchTarget=u;break;}}b.searchStep++;b.nextCheck=t+4;b.plan=0;q=b.searchTarget;}go(b,...q,dt,style.spd*.78);}
function ai(dt){seenPeak=0;if(radio){const g=radio.who;if(!g||g.h===0||(g.h===undefined&&(floorSecurity[deck]||t<g.mute))||t<(g.stun||0)||!seesPlayer(g)||inSmoke(g.x,g.z,x,z)){if(g){g.state='search';g.sus=.48;g.until=t+3;g.last=[radio.x,radio.z];}radio=null;notice('Radio interrupted. They will check the last sighting.');}else {radio.x=x;radio.z=z;if(t>=radio.deadline)lockdown(g);}}reserveResponse();for(const c of cameras){c.fx=Math.sin(c.angle+Math.sin(t*.78+c.phase)*.86);c.fz=-Math.cos(c.angle+Math.sin(t*.78+c.phase)*.86);if(floorSecurity[deck]||t<c.mute){c.sus=0;c.state='patrol';continue;}const vis=see(c,dt,11,.65);if(vis&&c.sus>=1){if(broadcast)markContact(x,z,'sight');else raise(c);}if(!vis&&c.sus<.1)c.state='patrol';if(c.state==='search'&&t>c.until)c.state='patrol';seenPeak=Math.max(seenPeak,c.sus);}
for(const b of bots){if(b.fieldTarget==='The Courier'&&field?.deadline&&b.h)continue;if(!b.h)continue;if(!b.entry)b.lastMove=0;const d=Math.hypot(x-b.x,z-b.z),angle=((x-b.x)*b.fx+(z-b.z)*b.fz)/Math.max(.001,d),targetH=d<19&&(d<1.15||angle>(b.lock>0?-.25:.28))?firingHeight(b):null,los=targetH!==null;const orig=roles[b.role],style=raid?{...orig,react:Math.min(orig.react,.34),spd:2.65,burst:4,gap:.57,damage:orig.damage*1.28}:orig;if(!broadcast&&b.state!=='calling'){const vis=see(b,dt,style.range,t<(b.waryUntil||0)?.24:.50);if(vis&&(b.sus>=1||t<(b.waryUntil||0)))raise(b);seenPeak=Math.max(seenPeak,b.sus);if(decoy&&Math.hypot(decoy.x-b.x,decoy.z-b.z)<10&&t-b.wait>.65){investigate(b,decoy.x,decoy.z);b.wait=t;}
if(t>b.wait){const body=bots.find(q=>!q.h&&!bodies.has(q)&&Math.hypot(q.x-b.x,q.z-b.z)<3.6&&ray(b.x,b.z,q.x,q.z,1.45,.4));if(body){bodies.add(body);investigate(b,body.x,body.z);notice('A guard found a downed teammate and is searching.');}}}
if(t<(b.stun||0)){b.lock=0;continue;}const engaged=broadcast||b.state==='calling'||t<(b.knownUntil||0);if(engaged&&los){b.knownUntil=t+7;b.lock+=dt;if(broadcast){b.state='pursuit';markContact(x,z,'sight');}b.last=[x,z];if(d>.03){b.fx=(x-b.x)/d;b.fz=(z-b.z)/d;}if(d<15&&b.lock>=Math.min(style.react,broadcast?style.react:.25)&&t>=b.cool&&!allyInLane(b,targetH)){const a=(x-b.x)/Math.max(.03,d),c=(z-b.z)/Math.max(.03,d);const sway=(Math.sin(t*8+b.phase))*(b.role===2?.040:b.role===3?.057:.052);const speed=22;bolts.push({origin:{x:b.x,z:b.z},x:b.x+a*.5,z:b.z+c*.5,y:1.34,vy:(targetH-1.34)*speed/Math.max(d,.7),vx:(a+c*sway)*speed,vz:(c-a*sway)*speed,until:t+bulletTrace/speed,range:style.range,mult:style.damage});b.rounds++;b.burst=(b.burst+1)%style.burst;b.cool=t+(b.rounds%9===0?1.65:b.burst?.16:style.gap)+b.phase*.018;b.fire=t+.105;sfx('guard',b);}if(broadcast&&!b.entry&&d>4.5)go(b,x,z,dt,style.spd);}else if(broadcast){b.lock=0;if(!b.entry)sweep(b,style,dt);}
else if(b.state==='search'||t<(b.knownUntil||0)){b.lock=0;if(t>b.until){b.state='patrol';b.plan=0;}else if(t<(b.lookAt||0)||Math.hypot(b.last[0]-b.x,b.last[1]-b.z)<=.33){const a=(b.searchHeading??Math.atan2(b.fx,b.fz))+Math.sin(t*1.8+b.phase)*.92;b.fx=Math.sin(a);b.fz=Math.cos(a);}else go(b,...b.last,dt,1.25+b.phase*.036);}else{const q=b.route[b.i];if(Math.hypot(q[0]-b.x,q[1]-b.z)<.23){if(!b.pauseAt)b.pauseAt=t+.48+b.phase*.24;const a=Math.atan2(b.fx,b.fz)+Math.sin(t*2+b.phase)*dt*1.9;b.fx=Math.sin(a);b.fz=Math.cos(a);if(t>=b.pauseAt){b.i=(b.i+1)%b.route.length;b.plan=0;b.pauseAt=0;}}else go(b,...q,dt,.85+b.phase*.059);}if(b.lastMove>.002&&t>(b.audioStep||0)){b.audioStep=t+.47+Math.random()*.09;footAudio(acousticSurface(b.x,b.z),false,.60,b);}}
bolts=bolts.filter(b=>{const X=b.x+b.vx*dt,Z=b.z+b.vz*dt,Y=b.y+b.vy*dt;if(t>b.until||Y<0||Math.abs(X)>150||Math.abs(Z)>330||!clearShot(b.x,b.z,X,Z,b.y,Y)||sol.some(o=>X>o.l&&X<o.r&&Z>o.f&&Z<o.k&&Y>o.v&&Y<o.t))return false;const dx=X-b.x,dz=Z-b.z,v=clamp(((x-b.x)*dx+(z-b.z)*dz)/Math.max(.00001,dx*dx+dz*dz),0,1);if(Math.hypot(b.x+dx*v-x,b.z+dz*v-z)<.35&&b.y+(Y-b.y)*v<height+.11&&b.y+(Y-b.y)*v>jumpY+.12){CombatHUD.incoming(b.origin||{x:x-b.vx,z:z-b.vz});let damage=Math.ceil(config[activeDifficulty].damage*(b.mult||1)*(b.origin?damageScale(Math.hypot(x-b.origin.x,z-b.origin.z),b.range||15):1));if(armor){const absorb=Math.min(armor,Math.ceil(damage*.49));armor-=absorb;Motion.armorBreak(absorb);damage-=absorb;}hp=Math.max(0,hp-damage);flash=.67;sfx('hit');if(!hp)finish(false);return false;}b.x=X;b.z=Z;b.y=Y;return true;});
}
const bodies=new Set();let activeDifficulty='standard';
function base(){const s=Math.sin(yaw),c=Math.cos(yaw),p=Math.sin(pitch),q=Math.cos(pitch);return [[c,0,s],[-s*p,q,c*p],[s*q,p,-c*q]];}
function targetAt(a,y,b){const f=base()[2],dx=a-x,dy=y-height,dz=b-z,d=dx*f[0]+dy*f[1]+dz*f[2];return [d,Math.hypot(dx-d*f[0],dy-d*f[1],dz-d*f[2])];}

// Resolve every shot as a single camera ray against the closest world or target surface.
const isBullet=id=>!Relics.items[id]&&id!=='rocket'&&id!=='raygun';
// The longest diagonal in the playable world is under 400 metres.
const bulletTrace=512;
function damageScale(distance,full){
 return clamp(1-(distance-full)/(3*full)*.75,.25,1);
}
function gameShotRay(f,range){
 const ex=x+f[0]*range,ey=height+f[1]*range,ez=z+f[2]*range;
 let stop=1,solid=null,hit=null,kind='miss',head=false;
 for(const o of sol){if(o.boundary)continue;const q=segmentHit(x,z,ex,ez,height,ey,o);if(q<stop){stop=q;solid=o;kind='wall';}}
 if(ey<0&&height>0){const q=height/(height-ey);if(q<stop){stop=q;solid=null;kind='wall';}}
 const probe=(who,type,ax,ay,az,bx,by,bz,cx,cy,cz,w,h,d,isHead)=>{
  const q=segmentHit(ax,az,bx,bz,ay,by,{l:cx-w/2,r:cx+w/2,f:cz-d/2,k:cz+d/2,v:cy-h/2,t:cy+h/2});
  if(q<stop){stop=q;solid=null;hit=who;kind=type;head=isHead;}
 };
 const worldPart=(b,type,cx,cy,cz,w,h,d,critical=false)=>probe(b,type,x,height,z,ex,ey,ez,cx,cy,cz,w,h,d,critical);
 if(gnome&&hub&&!ofloor&&!districtInterior)worldPart(gnome,'gnome',gnome.x,.42,gnome.z,.36,.84,.36);
 if(survival){for(const b of survival.live)if(!b.dead)zombieModel(b,(X,Y,Z,w,h,d,critical)=>worldPart(b,'zombie',X,Y,Z,w,h,d,critical));}
 else{
  for(const b of bots){if(!(b.h>0))continue;const sx=-b.fz,sz=b.fx,fx=b.fx,fz=b.fz,ax=x-b.x,az=z-b.z,bx=ex-b.x,bz=ez-b.z;
   const ux=ax*sx+az*sz,vx=bx*sx+bz*sz,uz=ax*fx+az*fz,vz=bx*fx+bz*fz;
   guardModel(b,0,(u,Y,v,w,h,d,critical)=>probe(b,'guard',ux,height,uz,vx,ey,vz,u,Y,v,w,h,d,critical));
  }
  if(field?.mode==='escort'&&!hub&&!field.lost){
   const g=field.guide||field.nodes[0];worldPart(g,'escort',g.x,.9,g.z,.55,1.8,.47);
  }
  if(hub&&!raid)for(const n of StreetLife.residents()){
   worldPart(n,'resident',n.x,.71,n.z,.56,1.42,.46);
   worldPart(n,'resident',n.x,1.59,n.z,.39,.34,.38,true);
  }
  const boss=raid?.boss;if(boss?.h>0){worldPart(boss,'boss',boss.x,2.58,boss.z,.48,.49,.48,true);worldPart(boss,'boss',boss.x,1.74,boss.z,.83,1.19,.72);worldPart(boss,'boss',boss.x,.64,boss.z,.62,1.28,.57);}
  if(!floorSecurity[deck])for(const b of cameras)if(!(t<b.mute))worldPart(b,'camera',b.x,2.24,b.z,.54,.44,.54);
  if(field?.mode==='sabotage'&&!field.done)for(const n of field.nodes)if(n.j<3&&!n.done)worldPart(n,'node',n.x,n.y-.14,n.z,.62,.67,.56);
 }
 return {hit,kind,head,solid,X:x+(ex-x)*stop,Y:height+(ey-height)*stop,Z:z+(ez-z)*stop};
}

// All modes use the same spread for the shot ray and the sight.
function shotSpread(w){
 return (walking>1.7?w.spread*.36:0)+(scoped?.15:.42)*aimSpread;
}
let pendingReload=null,lastDry=-Infinity;
// Keep one deliberate late tap through the end of a semi-auto cooldown.
function pressFire(id){
 const w=weapon(),wait=lastShot+w.rate-t;
 if(!w.auto&&wait>0&&wait<=.095&&mag[id]&&!reload&&!survival?.swing&&!survival?.down&&avatarMode!==2){
  queuedTap={bar:rack(),id,ready:lastShot+w.rate};
  return;
 }
 queuedTap=null;shot();
}
function tickTap(){
 const q=queuedTap;
 if(!q)return;
 if(driving||reload||survival?.down||survival?.swing||avatarMode===2||q.bar!==rack()||q.id!==selected()||t>q.ready+.08){
  queuedTap=null;return;
 }
 if(t>=q.ready){queuedTap=null;shot();}
}
function tickReload(){
 const q=pendingReload;
 if(!q)return;
 if(q.bar!==rack()||selected()!==q.id||driving||survival?.down||reload||mag[q.id]||t<q.fired){
  pendingReload=null;return;
 }
 if(t>=q.at){pendingReload=null;beginReload();}
}
function backupSlot(){
 if(survival?.city&&Blackout.tradeReady())return -1;
 if(!selected()||mag[held()]!==0||stock[held()]!==0||driving||survival?.down)return -1;
 const bar=rack();
 for(let n=1;n<bar.length;n++){
  const i=(slot+n)%bar.length,key=bar[i];
  if(arms[key]&&(mag[key]??arms[key].mag)>0)return i;
 }
 return -1;
}
function reloadOrSwap(){
 const i=backupSlot();
 if(i<0)return beginReload();
 selectSlot(i);ensureAmmo(held());tactile('switch',null,.6);
 notice(weapon().name+' · '+mag[held()]+' loaded');
}
function shot(){if(Crashes.down)return;if(driving||survival?.down||survival?.swing)return;if(avatarMode===2){avatarMode=0;return;}const id=selected();if(!id)return;const w=weapon();ensureAmmo(id);if(mode!=='play'||reload||t<lastShot+w.rate)return;if(!mag[id]){lastShot=t;if(stock[id]&&!reload){beginReload();return;}if(t>=lastDry&&t-lastDry<.65)return;lastDry=t;if(!samplePlay('dry',null,.53))tactile('switch',null,.55);return notice(backupSlot()>=0?(TouchPad.enabled?'Tap Swap':'R · Switch weapon'):'Out of ammunition.');}mag[id]--;lastShot=t;recoil=1;shots++;GamePad.pulse(id==='rocket'?.65:.12,w.auto?.29:.48,w.auto?48:80);Crew.fire();sound(x,z,w.noise,'gunfire');if(!mag[id]&&stock[id]&&!reload)pendingReload={id,bar:rack(),fired:t,at:t+.09};Motion.blast(id);
const [right,up,forward]=base(),spread=shotSpread(w);
const angle=Math.random()*Math.PI*2,radius=Math.sqrt(Math.random())*spread,dx=Math.cos(angle)*radius,dy=Math.sin(angle)*radius;
const f=forward.map((v,i)=>v+right[i]*dx+up[i]*dy),len=Math.hypot(...f);for(let i=0;i<3;i++)f[i]/=len;
const conventional=isBullet(id);
if(hub&&!survival&&!raid&&(conventional||id==='rocket'||id==='raygun')){if(!Patrol.wanted)StreetLife.scatter(x,z);Patrol.gunfire();}
const result=gameShotRay(f,conventional?bulletTrace:w.range),{hit,head,kind,X,Y,Z}=result;
const scale=conventional?damageScale(Math.hypot(X-x,Y-height,Z-z),w.range):1;
const damage=Math.max(1,Math.round(w.damage*scale));
const surface=conventional?ShotFX.fire(id,result,[right,up,forward]):null;
aimSpread=Math.min(.075,aimSpread+w.spread*.36);pitch=clamp(pitch+Math.min(.018,w.spread*.39)*(w.kickScale||1),-1.48,1.48);
beam={id,x:x+f[0]*1.1,z:z+f[2]*1.1,y:height+f[1]*1.1-.16,until:t+.065};
if(Relics.items[id])Relics.pulse(id,hit,kind,X,Y,Z);
if(kind==='gnome'){gnome=null;gnomeDue=Infinity;tactile('impact');notice('Gnome lost');return;}
if(kind==='escort'){Falls.fall(hit);field.lost=t+1.35;operation=null;notice('Guide lost');return;}
if(kind==='resident'){CombatHUD.hit(hit,head);impact={until:t+.2,miss:false,head};return StreetLife.injured(hit,conventional?Math.round(damage*(head?2.25:1)):100);}
if(hub&&!raid&&!survival&&!Patrol.label()){Patrol.report(1);StreetLife.scatter(x,z);}
if(id==='rocket')return cityBlast(f,X,Y,Z,hit);if(id==='raygun')cityFx.push({p:[X,Y,Z],o:[x,height-.15,z],at:t});
if(!hit){if(kind==='wall')tactile((surface||acousticSurface(X,Z))==='metal'?'metal':surface==='wood'?'wood':'impact',{x:X,z:Z,cy:Math.max(.1,Y)},.74);impact={until:t+.14,head:false,miss:true};return;}
CombatHUD.hit(hit,head,kind==='camera'||kind==='node');hitTime=t+.22;impact={until:t+.22,head,miss:false};
if(kind==='zombie'){Blackout.credit(hit,'hit',head);hit.h-=damage*(head?2.25:1);hit.stun=Math.max(hit.stun||0,t+.12);if(hit.h<=0)zombieDown(hit,false);else grit(.09,.09,260,0,.025);return;}
if(kind==='node'){tactile('metal',hit);fieldNodeDone(hit);return;}
if(hit===raid?.boss){hit.h=head&&scale===1?0:Math.max(0,hit.h-damage*(head?3:1)*(t<hit.stagger?1.24:1));tactile('horror',hit,.58);if(!hit.h)raidEnd(true);return;}if(hit.h===undefined){hit.mute=Infinity;hit.sus=0;sfx('off',hit);notice('Camera disabled.');return;}hit.h=head&&scale===1?0:Math.max(0,hit.h-damage*(head?3:1));grunt(hit,!hit.h);hit.cool=Math.max(hit.cool,t+.20);hit.lock=0;if(!hit.h){Falls.fall(hit);disabled++;if(hit.raider)return;payout+=w.reward;notice((hit.fieldTarget?hit.fieldTarget+' down':'Guard down')+' / '+dollars(w.reward)+' on extraction');}else{hit.sus=1;if(seesPlayer(hit)&&!inSmoke(hit.x,hit.z,x,z))raise(hit);else{investigate(hit,x,z,.8);hit.waryUntil=t+7;}}}
function ensureAmmo(id){if(id&&mag[id]===undefined){mag[id]=arms[id].mag;stock[id]=arms[id].pack;}if(id&&survival&&!survival.city)stock[id]=Infinity;}
let reloadId='',reloadDuration=0;function beginReload(){if(survival?.swing)return;const id=selected();if(!id)return;ensureAmmo(id);if(mag[id]<weapon().mag&&stock[id]&&!reload){reloadId=id;reloadDuration=(id==='awp'?1.9:1.35)*(renovated('workshop')?.8:1);if(survival?.perks?.flash)reloadDuration*=.65;if(survival?.forged?.[id]?.includes(0))reloadDuration*=.75;reload=t+reloadDuration;animateAction('reload',reload-t);actionAnim.stage=0;tactile('gear',null,.63);}}
function throwSmoke(){if(hub&&!raid)return;if(!smokeCount)return notice('No smoke canisters.');if(smoke)return notice('Smoke already deployed.');const a=Math.sin(yaw),b=-Math.cos(yaw);let d=4.6;while(d>.55&&(!ray(x,z,x+a*d,z+b*d,.7)||blocked(x+a*d,z+b*d,.12)))d-=.2;if(d<=.55)return notice('Aim into open space.');smokeCount--;smoke={x:x+a*d,z:z+b*d,until:t+7};tactile('metal',null,.56);grit(.54,.105,1600,0,.09);notice('Smoke active. Guards cannot see through it.');}
function deploy(){if(hub&&!raid)return;if(!cells)return notice('No decoys remaining.');if(decoy)return notice('Your decoy is already active.');const a=Math.sin(yaw),b=-Math.cos(yaw);let d=4;while(d>.55&&(!ray(x,z,x+a*d,z+b*d,.52)||blocked(x+a*d,z+b*d,.12)))d-=.2;if(d<=.55)return notice('Aim the decoy at an open route.');cells--;sfx('decoy');decoy={x:x+a*d,z:z+b*d,until:t+5};if(!hub||raid)sound(decoy.x,decoy.z,10,'decoy');notice('Decoy active. Patrols will investigate.');}
function available(o){if(o.kind==='lift')return true;return o.kind==='intel'?!floorIntel[deck]:o.kind==='power'?true:o.kind==='exit'||o.k>=task;}
function aim(){if(SkyPark.near())return {kind:"skypark",label:"Skypark · Voxel parkour"};if(Crew.atCase())return {kind:"crewLoot",label:Crew.caseHint()};if(survival?.city)return Blackout.nearby();if(survival)return null;if(field&&!hub&&!approach){const n=fieldAim(base()[2]);if(n)return n;const note=atlasAim();if(note)return note;}if(approach){const sensor=sensorAim();if(sensor)return sensor;if(task===taskList.length){const near=objectives.find(o=>o.kind==='exit'&&Math.hypot(o.x-x,o.z-z)<2.3);if(near)return near;}return null;}if(raid)return null;if(hub)return officeAim();let best=null,score=-1;const f=base()[2];for(const o of objectives){if(!available(o))continue;const yy=o.kind==='exit'?1.42:o.kind==='lift'?.20:o.kind==='power'?1.38:1.22,dx=o.x-x,dz=o.z-z,dy=yy-height,d=Math.hypot(dx,dz,dy),dot=(dx*f[0]+dy*f[1]+dz*f[2])/Math.max(.001,d);if(d>(o.kind==='exit'?2.6:2.25)||dot<(o.kind==='lift'?.53:.81)||dot-d*.03<score||!ray(x,z,o.x,o.z,height,yy))continue;best=o;score=dot-d*.03;}return best;}

function use(){if(Crashes.down)return;if(SkyPark.near())return SkyPark.enter();if(Crew.atCase())return animateAction("interact",.65);if(survival?.city)return Blackout.use();const o=aim();if(o?.kind==="county")return County.open(o.id);if(o)animateAction(o.kind==='door'?'door':o.kind==='phone'?'phone':'interact',.55);if(survival)return;if(o?.kind==='safeJob')return StreetJobs.safeMenu(o.id);if(o?.kind==='zposter')return startSurvival();if(o?.kind==='atlasNote')return atlasRead();if(hub&&!raid&&o?.kind==='atlasArchive')return atlasNotesPanel();if(hub&&!raid&&o?.kind==='atlasLights'){profile.atlasDim=!profile.atlasDim;officeBuild();save();tactile('switch');return notice(profile.atlasDim?'Briefing lights dimmed.':'Briefing lights on.');}if(approach&&o?.kind==='sensor'){o.e.active=false;tactile('switch');return notice('Perimeter sensor disabled.');}if(approach&&o?.kind!=='exit')return;if(hub){if(driving)return notice('Press G to park before interacting.');if(raid)return notice('Defend the office before using stations.');if(!o)return notice('Get closer and face a station.');if(districtInterior){if(o.kind==='districtExit')return leaveDistrictInterior();if(o.kind==='districtShop')return districtShopUse();return notice('Use the counter or front door.');}return ({districtBuilding:()=>visitBuilding(o.building),enterprise:()=>enterprisePanel(o.lot),walkIn:receiveWalkIn,dealer:dealerPanel,bizMissions:businessMissionHub,fitTrade:()=>propertyCounter(o.lot),businessSafe:()=>businessSafePanel(o.lot),cityRear:cityDoor,cityArm:()=>cityPanel('arm'),cityLots:()=>o.lot?propertyCounter(o.lot):lotsDirectory(),desk:officeDesk,door:frontDoor,mart:()=>shopCounter('mart'),clothes:()=>shopCounter('clothes'),cafe:()=>shopCounter('cafe'),hardware:()=>shopCounter('hardware'),safe:unlockSafe,closet:()=>wardrobePanel(),bedroom:bedroomShop,bathup:bathMenu,wash:washHands,bathlight:()=>{const b=bath();b.light=b.light===false;officeBuild();save();tactile('switch');notice(b.light?'Bathroom light on.':'Bathroom light off.');},rest:()=>{hp=100;tactile('fabric');notice('Rested.');},bedtv:()=>{const b=suite();b.tvOn=!b.tvOn;save();officeBuild();tactile('switch');notice(b.tvOn?'TV on':'TV off');},phone,pc:computer,stairs:()=>{ofloor=ofloor?0:1;[x,z]=ofloor?[-3.55,3.65]:[wingLift(),renovated('wing')?-3.3:1.63];land();height=STAND_EYE;yaw=ofloor?0:Math.PI;pitch=0;officeBuild();notice(ofloor?'Second floor':'Ground floor · East Wing');}}[o.kind])();}if(!o)return notice('Move close to a marked console, lift, or extraction point.');if(o.kind==='lift'){if(o.to>deck&&taskList[task]?.d===deck)return notice('Finish the active objective on this floor first.');switchDeck(o.to,o.ta,o.tb);yaw=0;pitch=0;if(broadcast){transferUntil=t+2.7;}notice('Arrived: '+M.floor);tactile('lift');return;}if(o.kind==='fieldNode')return fieldUse(o);if(o.kind==='exit'){if(task===taskList.length){if(!fieldExit(o))return;if(activeJob)activeJob.extractedVia=o.door?.label||'Ground floor';tactile('door');finish(true);}else notice('Complete your remaining objectives first.');return;}if(o.kind==='power')return breakerPanel();if(o.kind==='intel'){bonus=floorIntel[deck]=true;tactile('paper');notice(missions[mi].clue);return;}if(o.k!==task)return notice('Complete the prior objective first.');if(operation)return;const duration={key:0,data:mi===0?1.4:5,core:2.2,relay:3.1}[o.kind]||0;if(!duration)return completeTask();operation={o,end:t+duration*(renovated('loft')?.75:1),start:t};notice('Stay near the terminal while it runs.');}
function completeTask(){const kind=taskList[task]?.kind;operation=null;task++;if(kind==='key')tactile('gear');else if(kind==='core')tactile('pack');else sfx('core');const q=taskList[task];notice(!q?'Package secured. Reach extraction.':q.d!==deck?'Find a lift to '+decks[q.d].floor+'.':q.label+' is ready.');}
function hud(){if(survival?.city)return Blackout.hud();if(survival){const q=survival,id=selected();ensureAmmo(id);$('zone').textContent='GNOME OF THE DEAD';$('goal').textContent=q.wave?'WAVE '+q.wave+' / '+q.total+' cleared / Gnome: '+q.gnomeKills:'GET READY / Watch the front door';$('stat').textContent='';$('status').textContent='';$('radar').hidden=true;drawBar();return;}if(approach){$('zone').textContent=M.site;$('goal').textContent=task===taskList.length?'PERIMETER · Walk through a marked exit to finish':'PERIMETER · Walk through a lit doorway';$('stat').textContent=broadcast?'SITE ALERT':'';$('radar').hidden=true;if(field&&!hub){$('goal').textContent=fieldNotice();$('zone').textContent=M.site+' / '+M.country;}drawBar();return;}if(hub&&!raid){$('zone').textContent=County.air?County.fleet[County.air.id].name:z>80?'Coral Keys':z<-224?'Ironwood':z<-48?'North County':districtInterior?districtStop(districtInterior).name:driving?'Briar District':cityDefenseArea(x,z)?'Corsones Consulting':'Briar District';$('goal').textContent=County.air?County.instruction():directionLabel()||(driving?'Hold B to look back · Space to brake · G to park':districtInterior?(districtBuildings.find(q=>q.id===districtInterior)?.name+' · E interact / front door to exit'):(ofloor?'Second floor':nearMart()?'Milepost Market':kioskHere()?.name||(cityDefenseArea(x,z)?'Ground floor':z>80?'Coral Keys':z>35?'Briar Quay':z<-48?'North County':z<-12?'North District':'Briar Street'))+' · '+(carry?'V place · Q/R rotate 22.5° · X pick up':cityDefenseArea(x,z)||ofloor?'E interact · V place décor · X move décor':'M district map · E interact'));ensureAmmo(selected());$('stat').textContent=clockText()+' · '+dollars(profile.bank)+' BANK · HEAT '+Math.round(living().heat)+(dueRaid()?' · PAYMENT PENDING':'');$('status').textContent='';$('radar').hidden=true;return;}$('zone').textContent=M.floor;$('goal').textContent=raid?(t<raid.starts?'PAYBACK INBOUND · '+Math.ceil(raid.starts-t)+'s':'PAYBACK · '+(raid.rare?(raid.boss?'The Long Visitor':'Unknown presence'):bots.filter(b=>b.h).length+' intruders')+' · '+Math.max(0,Math.ceil(raid.ends-t))+'s'+(raid.steal>0?' · ROBBERY '+Math.round(raid.steal/9*100)+'%':'')):task<taskList.length?'0'+(task+1)+' / '+taskList[task].label+(taskList[task].d!==deck?' · FLOOR '+(taskList[task].d+1):''):'EXIT / Walk through the green door to finish automatically.';$('stat').textContent=selected()?'':itemName(held());$('status').textContent=raid?'OFFICE DEFENSE':alarm?(t-contactAt<.7?'LOCKDOWN · VISUAL CONTACT':'LOCKDOWN · SEARCHING'):radio?'CALLING FOR BACKUP':bots.some(b=>b.h&&b.state==='pursuit')?'PURSUIT':bots.some(b=>b.h&&b.state==='search')?'SEARCHING':power?'POWER CUT':'UNDETECTED';for(const [id,v] of [['lightbar',exposure],['soundbar',noise],['susbar',seenPeak]])$(id).style.setProperty('--fill',Math.round(v*100)+'%');$('radar').hidden=!showMap||mode!=='play';}


let actionAnim={kind:'',start:-99,dur:0,data:null};
function animateAction(kind,dur=.65,data=null){actionAnim={kind,start:t,dur,data};}
function animP(){return clamp((t-actionAnim.start)/Math.max(.01,actionAnim.dur),0,1)}
function activityPose(){
 const {kind,start,dur}=actionAnim;
 if(!hub||raid||(survival&&!survival.city)||driving||t<start||t>=start+dur||kind==='reload'||!kind)return null;
 const p=animP(),u=p<.48?p/.48:(1-p)/.52;
 return {kind,p,amount:u*u*(3-2*u)};
}
function actionAnimMesh(){
 const activity=activityPose();if(!activity)return;
 const {kind,amount:h,p}=activity;
 if(kind==='pickup'||kind==='handoff'){
  const Y=-.63+.45*h,Z=-.68+.21*h;
  if(survival?.city&&actionAnim.data?.weapon)return Blackout.display(actionAnim.data.weapon,0,Y,Z,.47,.42-.65*p);
  if(actionAnim.data==='cash'){
   for(let i=0;i<4;i++){
    const a=.035*Math.sin(p*5+i*.31),b=Y+i*.026;
    box(a,b,Z,.215,.024,.105,'#88a581',4);
    box(a,b,Z,.048,.026,.108,'#f3dc9a',4);
   }
   return;
  }
  box(0,Y,Z,.35,.22,.25,'#b18b63',2);
  box(0,Y,Z+.127,.058,.22,.005,'#e3c88f',4);
  box(.09,Y+.02,Z+.13,.085,.06,.005,'#efe5cf',0);
 }else if(kind==='phone'){
  box(.23,-.45+h*.35,-.42,.105,.19,.022,'#192128',4);
  box(.23,-.45+h*.35,-.406,.084,.154,.005,'#5ed6ca',6);
 }
}

let mapMode=1,mapPaint='',mapBase=null;
function map(){const mc=$('map'),g=mc.getContext('2d');if(!g)return;const [l,r,u,d]=M.bounds,w=Math.min(540/(r-l+3),460/(d-u+3)),h=w,ox=(540-w*(r-l+3))/2-(l-1)*w,oy=(460-h*(d-u+3))/2-(u-1)*h,stamp=mi+':'+deck+':'+mapMode,radar=$('radar');radar.classList.toggle('expanded',mapMode===2);if(mapPaint!==stamp||!mapBase){mapPaint=stamp;mapBase=document.createElement('canvas');mapBase.width=mc.width;mapBase.height=mc.height;const k=mapBase.getContext('2d');k.fillStyle='#13212a';k.fillRect(0,0,mc.width,mc.height);for(let rr=u-1;rr<=d+1;rr++)for(let c=l-1;c<=r+1;c++){const mat=media(c,rr);const wall=ord(c,rr)==='#';
 k.fillStyle=wall?'#63767b':M.field?'#1b3138':mat===5?'#244b48':mat===7?'#344957':'#293a46';
 k.fillRect(ox+c*w,oy+rr*h,w+.5,h+.5);
 if(wall){k.fillStyle='#93a2a5';k.fillRect(ox+c*w,oy+rr*h,w,1.5);}
 else if(M.field){k.fillStyle=atlasTone[mi]+(M.rooms.some(q=>Math.abs(q.x-c)<=1&&Math.abs(q.z-rr)<=1)?'45':'14');k.fillRect(ox+c*w,oy+rr*h,w-1,h-1);}}if(mapMode===2){k.font='600 15px system-ui';k.textAlign='center';for(const r of M.rooms){const X=ox+(r.x+.5)*w,Z=oy+(r.z+.5)*h;k.fillStyle='#10232be8';const tw=k.measureText(r.label).width+9;k.fillRect(X-tw/2,Z-13,tw,19);k.fillStyle=M.field?atlasTone[mi]:'#e0eee7';k.fillText(r.label,X,Z+1);}}k.fillStyle='#d2eee3';k.font='bold 19px system-ui';k.fillText('N',mc.width-27,25);$('mapTitle').textContent=M.floor+' · '+(deck+1)+'/'+decks.length;$('mapLegend').textContent=mapMode===2?'Gold task · Mint exits · Dotted route · M hide':'M · Enlarge and label rooms';}
 g.drawImage(mapBase,0,0);if(field){MissionAtlas.draw(g,ox,oy,w);const mark=(X,Z,c)=>{const [a,b]=tile(X,Z);g.fillStyle=c;g.beginPath();g.arc(ox+(a+.5)*w,oy+(b+.5)*h,Math.min(7,w*.29),0,Math.PI*2);g.fill();};for(const n of field.nodes)if(!n.done)mark(n.x,n.z,fieldReady(n)?'#ffce72':'#899398');for(const b of field.targets)if(b.h)mark(b.x,b.z,'#fa8979');if(field.guide)mark(field.guide.x,field.guide.z,'#a8e7bc');}const at=(x,z)=>[ox+(x/T+13.5)*w,oy+(z/T+11.5)*h];g.lineWidth=2.5;for(const o of objectives){if(!available(o)||o.k>task||(field&&o.kind==='exit'))continue;const [X,Z]=at(o.x,o.z);g.fillStyle=o.kind==='lift'?'#7cf3fd':o.kind==='power'?'#83b9f1':o.kind==='exit'?'#74e9ae':o.kind==='intel'?'#d6aafc':'#ffc577';g.fillRect(X-4,Z-4,8,8);if(mapMode===2){g.font='bold 12px system-ui';const txt={lift:'Lift',power:'Breaker',exit:'Exit',intel:'Intel'}[o.kind]||'Objective';g.strokeStyle='#10212a';g.lineWidth=3;g.strokeText(txt,X+7,Z+4);g.fillText(txt,X+7,Z+4);}}const [X,Z]=at(x,z);g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(X,Z,4,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(X,Z);g.lineTo(X+Math.sin(yaw)*15,Z-Math.cos(yaw)*15);g.stroke();}

function guardModel(b,i,collect){if(!collect&&castActor(b,i,'patrol'))return;const f=b.fx,g=b.fz,rx=-g,rz=f;const part=(u,y,v,w,h,d,c,m)=>{if(collect){collect(u,y,v,w,h,d,y>=1.67);return;}const n=V.length;box(0,y,0,w,h,d,c,m);for(let j=n;j<V.length;j+=10){const a=V[j],z=V[j+2],nx=V[j+3],nz=V[j+5];V[j]=b.x+rx*a-f*z+rx*u+f*v;V[j+2]=b.z+rz*a-g*z+rz*u+g*v;V[j+3]=rx*nx-f*nz;V[j+5]=rz*nx-g*nz;}};const cloth=roles[b.role].color,skin=['#c3997c','#946c57','#d0a38d','#855f50','#c29982'][i%5];if(!b.h){part(0,.18,0,.52,.31,1.54,cloth,5);part(0,.15,.83,.28,.22,.27,skin,0);return;}const stride=Math.sin(t*(b.state==='pursuit'?12:7)+b.phase)*((b.lastMove||0)>.003?.16:0), bob=Math.abs(stride)*.15, armor=b.heavy?'#3e3b40':'#36464d';for(const side of [-1,1]){part(side*.135,.46,side*stride,.22,.83,.24,cloth,5);part(side*.135,.13,.08+side*stride,.23,.21,.34,'#272e34',8);part(side*.325,1.27+bob,.08,.16,.42,.24,cloth,5);part(side*.24,1.24+bob,.30,.14,.145,.23,cloth,5);part(side*.16,1.22+bob,.43,.115,.115,.12,skin,0);}part(0,1.19+bob,0,.52,.61,.31,cloth,5);part(0,1.22+bob,.098,.47,.48,.23,armor,8);for(let n=-1;n<=1;n++)part(n*.115,1.12+bob,.239,.09,.19,.056,'#52605d',5);part(0,1.57+bob,0,.14,.13,.14,skin,0);part(0,1.72+bob,0,.27,.28,.24,skin,0);part(0,1.84+bob,-.028,.3,.115,.265,b.heavy?'#46474f':'#2a3236',8);part(0,1.806+bob,.152,.28,.036,.104,'#2b3439',8);for(const side of [-1,1])part(side*.061,1.735+bob,.125,.04,.025,.018,'#382f33',0);part(-.14,1.4+bob,.223,.069,.043,.020,b.state==='pursuit'||b.state==='calling'?redAlert:b.state==='search'?gold:cyan,6);if(collect)return;const len=[.25,.38,.59,.69][b.role];part(.105,1.27+bob,.48,.145,.095,len,'#87959d',[9,11,13,12][b.role]);part(.1,1.185+bob,.42,.091,.13,.10,'#25363c',8);if(b.rifle)part(.105,1.27+bob,.80,.057,.064,.23,'#53626e',[13,12][b.role-2]);if(b.role===3){part(0,1.64+bob,.14,.32,.12,.10,'#505a5f',8);part(0,1.31+bob,-.255,.37,.49,.21,'#4e5552',8);}if(b.role===1)part(-.23,1.56+bob,0,.09,.22,.065,'#67836d',8);if(t<b.fire)part(.105,1.28+bob,b.rifle?.97:.67,.13,.14,.19,gold,6);}
function cityGadgets(){
 if(smoke){
  gearModel('smoke',smoke.x,.13,smoke.z,1.2);
  const r=Math.min(1,(smoke.until-t)*2,.35+(t+7-smoke.until)*2);
  for(let i=0;i<46;i++){
   const a=i*2.399+t*.26,d=r*(.1+(i*17%31)/16);
   box(smoke.x+Math.sin(a)*d,.33+(i*19%29)*.067+.1*Math.sin(t+i),smoke.z+Math.cos(a)*d,.78*r,.68*r,.78*r,['#69797b','#859495','#798b8e'][i%3],5);
  }
 }
 if(decoy){
  gearModel('decoy',decoy.x,.075,decoy.z,1.4);
  const w=.25+(t*1.4)%1;
  box(decoy.x,.2,decoy.z,.1,.1,.1,gold,6);
  box(decoy.x,.02,decoy.z,w,.01,.025,gold,6);
  box(decoy.x,.02,decoy.z,.025,.01,w,gold,6);
 }
}
function mesh(){V=[];if(!survival)gadgetMesh();Falls.draw();ShotFX.draw();if(hub&&!raid&&!survival)cityGadgets();if(hub&&districtInterior){cityLifeMesh();return;}atlasMotion();cityCombatMesh();if(hub){if(!ofloor&&t<washUntil){box(-2.68,1.006,4.91,.019,.174,.019,'#98c6bf',6);for(let i=0;i<3;i++)box(-2.69+i*.028,.926+.03*Math.abs(Math.sin(t*13+i)),4.89-i*.031,.013,.016,.012,'#8bb0ab',6);}vanModel();clerkModel();cityLifeMesh();gnomeModel();nightModel();survivalMesh();if(raid){bots.forEach((b,i)=>guardModel(b,i));if(smoke)gearModel('smoke',smoke.x,.13,smoke.z,1.2);if(decoy)gearModel('decoy',decoy.x,.075,decoy.z,1.4);for(const b of bolts)box(b.x,b.y,b.z,.05,.05,.05,gold,6);if(smoke)for(let i=0;i<30;i++){const a=i*2.399+t*.16,r=.35+(i*17%31)/18;box(smoke.x+Math.sin(a)*r,.37+(i*19%29)*.064,smoke.z+Math.cos(a)*r,.56,.48,.54,'#819393',5);}if(decoy)box(decoy.x,.18,decoy.z,.22,.21,.22,gold,6);}if(!profile.office){const h=2.9-(t*.8)%2.6;if(!ofloor)box(1.81,h,-2.2,.018,.05,.018,'#83abb2',6);}const b=biz();if(!ofloor){if(b.paper){box(-.29,.875,-3.48,.46,.021,.34,'#f3ead4',6);for(let i=0;i<4;i++)box(-.335,.889,-3.58+i*.049,.29-(i%2)*.07,.006,.013,'#596568',4);}if(b.incoming)box(.50,1.056+Math.sin(t*9)*.025,-3.48,.15,.07,.15,gold,6);}if(carry&&decorAvailable()){
 const [a,c]=placement();
 if(placementOK(carry,a,c))furnish(carry,a,c,rotate,'ok');
 else for(const angle of [-.785,.785])atlasBeam([a-.2,.08,c-angle*.25],[a+.2,.08,c+angle*.25],.045,'#ff6055',80);
}return;}if(!deck)for(const e of fieldSensors)if(e.active)box(e.x,1.08,e.z,e.sx?.02:2.32,.018,e.sx?2.32:.02,'#ba7956',6);bots.forEach((b,i)=>guardModel(b,i));opsMesh();if(smoke)gearModel('smoke',smoke.x,.13,smoke.z,1.2);if(decoy)gearModel('decoy',decoy.x,.075,decoy.z,1.4);
for(const c of cameras){const col=floorSecurity[deck]||t<c.mute?'#405052':c.state==='pursuit'?redAlert:c.sus>.1?gold:cyan;box(c.x,2.64,c.z,.088,.68,.09,steel,4);box(c.x,2.24,c.z,.36,.24,.28,'#607785',7);box(c.x+(c.fx||0)*.20,2.24,c.z+(c.fz||0)*.20,.13,.105,.13,col,6);}
for(const b of bolts){box(b.x,b.y,b.z,.044,.044,.044,gold,6);atlasBeam([b.x,b.y,b.z],[b.x-b.vx*.025,b.y-b.vy*.025,b.z-b.vz*.025],.022,'#ed9464',6);}if(smoke)for(let i=0;i<38;i++){const a=i*2.399+t*.16,r=.38+(i*17%31)/18;box(smoke.x+Math.sin(a)*r,.37+(i*19%29)*.064,smoke.z+Math.cos(a)*r,.49+(i%3)*.19,.48,.54,['#69797b','#859495','#798b8e'][i%3],5);}for(const o of objectives){if(!available(o)||o.kind==='exit')continue;if(o.kind==='lift'){box(o.x,.12+Math.sin(t*3)*.04,o.z,.15,.08,.15,cyan,6);continue;}const col=o.kind==='intel'?'#d1a2ff':o.kind==='power'?'#6b9bff':o.k===task?cyan:'#5c7a83';box(o.x,1.06,o.z,.53,.23,.38,'#879c9f',4);box(o.x,1.19,o.z,.44,.035,.34,col,o.k>task?4:6);if(o.kind==='core')box(o.x,1.30+Math.sin(t*3)*.05,o.z,.25,.19,.25,col,6);}
if(decoy){box(decoy.x,.09,decoy.z,.36,.17,.36,black,8);const y=.27+Math.sin(t*9)*.05;box(decoy.x,y,decoy.z,.18,.12,.18,gold,6);const w=.4+(t*1.4)%1;box(decoy.x,.018,decoy.z,w,.012,.03,gold,6);box(decoy.x,.018,decoy.z,.03,.012,w,gold,6);}if(beam&&t<beam.until&&(avatarMode||!beam.id||Relics.items[beam.id]||beam.id==='rocket'||beam.id==='raygun'))box(beam.x,beam.y,beam.z,.09,.09,.09,gear===1?cyan:gold,6);
if(M.theme===2&&tile(x,z)[1]>=7){for(let i=0;i<72;i++){const a=x+((i*2.347)%14-7),b=z+((i*4.61)%14-7),y=3.2-((i*.273+t*4)%3.2);if(ord(...tile(a,b))!== '#'&&tile(a,b)[1]>=7)box(a,y,b,.019,.21,.019,'#7285a0',6);}}}

function viewmodel(){V=[];if(Relics.items[selected()])return Relics.model(selected());if(selected()==='raygun'||selected()==='rocket')return cityWeaponModel(selected());fieldModel(selected());}
function bind(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [i,size,off] of [['pos',3,0],['norm',3,12],['col',3,24],['material',1,36]])gl.vertexAttribPointer(attributes[i],size,gl.FLOAT,false,40,off);}
function drawDynamic(buffer){bind(buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,V.length/10);}
// Match mouse travel to the projected view when aiming.
function lookGain(){
 if(!scoped||driving||!selected()||reload&&selected()==='awp')return 1;
 return Math.tan((selected()==='awp'?30:54)*Math.PI/360)/Math.tan((hub&&!raid?76:68)*Math.PI/360);
}
const input=['KeyN','KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyF','KeyE','KeyQ','KeyC','KeyB','KeyM','KeyR','KeyG','Space','KeyV','KeyX','KeyU','Digit3','Digit4','Digit5','Digit1','Digit2'];
document.addEventListener('pointerlockchange',()=>{if(mode==='play'&&!drag&&document.pointerLockElement!==cv)pause();});document.addEventListener('pointerlockerror',useDragLook);document.addEventListener('mousemove',e=>{if(mode==='play'&&!driving&&(document.pointerLockElement===cv||(drag&&down))){const gain=.00225*sens*lookGain();yaw=(yaw+(e.movementX||0)*gain)%(Math.PI*2);pitch=clamp(pitch-(e.movementY||0)*gain,-1.48,1.48);}});cv.addEventListener('contextmenu',e=>{if(mode==='play')e.preventDefault();});cv.addEventListener('mousedown',e=>{if(mode!=='play'||driving)return;if(SkyPark.active){if(drag)down=true;return;}if(e.button===2)scoped=true;if(e.button===0){if(drag){down=true;if(utility[held()])activateHeld();}else{trigger=true;activateHeld();}}});cv.addEventListener('wheel',e=>{if(mode==='play'){e.preventDefault();if(e.deltaY)selectSlot(slot+(e.deltaY>0?1:-1));}},{passive:false});document.addEventListener('mouseup',e=>{if(e.button===0)down=trigger=false;if(e.button===2)scoped=false;});window.addEventListener('blur',()=>{clearPresses();keys.clear();down=trigger=scoped=false;});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
document.addEventListener('keydown',e=>{if(mode!=='play')return;const k=e.code;if(Crashes.down&&k!=='Escape')return;if(survival?.down&&!['Escape','KeyB','KeyM'].includes(k))return;if(survival?.city&&Blackout.mapKey(k,e.repeat)){e.preventDefault();return;}if(input.includes(k)){
 if(k==='KeyN'&&(!survival?.city||e.repeat||!Number.isFinite(survival.next)))return;
 e.preventDefault();keys.add(k);
}if(SkyPark.active){if(!e.repeat)SkyPark.key(k);return;}if(Crew.passenger&&!['KeyG','KeyM','KeyB','Escape'].includes(k))return;if(County.air&&k==='KeyE'&&!e.repeat)return County.drop();if(County.air&&!['KeyG','Escape'].includes(k))return;if(survival?.city&&k==='KeyG'&&!e.repeat)return driveToggle();if(driving&&!survival&&k==='KeyR'&&!e.repeat&&Rides.eligible())return Rides.countyRun();if(driving&&!survival&&k==='KeyE'&&!e.repeat)return Rides.stolen()?Rides.offer():serveVan();if(driving&&k==='KeyH'&&!e.repeat)return Handling.horn();if(driving&&!['KeyM','KeyG','Escape'].includes(k))return;if(e.repeat||survival&&['KeyX','KeyV','KeyQ','KeyU','KeyG'].includes(k))return;if(survival?.city&&k==='KeyM')return $('districtMapHud').classList.toggle('expanded');
 if(k==='KeyT')return Tour.end();if(k==='KeyH')return survival?.city?Blackout.shove():raid?shoveRaider():StreetLife.shove();if(k==='KeyJ')return StreetLife.greet();if(k==='Space'&&!driving)hop();if(k==='KeyF'&&(!e.repeat||arms[held()]?.auto))activateHeld();if(k==='KeyE')use();if(k==='KeyG'&&hub&&!raid&&!survival)driveToggle();if(k==='KeyU')activateHeld();if(k==='KeyC'){crouch=!crouch;tactile('fabric',null,.48);}if(k==='KeyQ'&&hub&&!raid&&carry)turnDecor(-1);if(k==='KeyB'&&!e.repeat){boom.key=null;avatarMode=(avatarMode+1)%3;notice(['First-person view','Third-person outfit view','Front outfit view'][avatarMode]);}if(k==='KeyM'&&hub&&!raid&&!survival){districtDirectory();return;}if(k==='KeyM'&&!hub){mapMode=(mapMode+1)%3;showMap=mapMode!==0;};if(k==='KeyV'&&hub&&!raid)place();if(k==='KeyX'&&hub&&!raid)pack();if(k==='KeyR'){if(survival?.city&&Blackout.trade())return;if(hub&&!raid&&carry)turnDecor(1);else reloadOrSwap();}if(/^Digit[1-5]$/.test(k))selectSlot(Number(k.slice(-1))-1);if(k==='Escape'&&drag)pause();});document.addEventListener('keyup',e=>keys.delete(e.code));
function scavenge(){const id=selected();if(!id)return;ensureAmmo(id);const limit=arms[id].pack+arms[id].mag*2;for(const b of bots){if(b.h>0||b.looted||Math.hypot(b.x-x,b.z-z)>1.08||!ray(x,z,b.x,b.z,.26,.26))continue;const n=Math.min(limit-stock[id],Math.max(3,Math.ceil(arms[id].mag*(b.role>=2?.75:.55))));if(n<=0)continue;b.looted=true;stock[id]+=n;notice('+'+n+' reserve rounds · '+arms[id].name);tactile('metal',null,.85);}}
function step(dt){if(SkyPark.active)return SkyPark.tick(dt);t+=dt;
 if(hub&&!raid&&!survival){
  if(gadgetRoom!==districtInterior||gadgetFloor!==ofloor){
   tossed=[];smoke=decoy=null;gadgetRoom=districtInterior;gadgetFloor=ofloor;
  }
  if(tossed.length||decoy)tickGadgets();
  if(decoy&&t>=decoy.until)decoy=null;
  if(smoke&&t>=smoke.until)smoke=null;
 }
 tickReload();tickTap();Motion.tick();Falls.tick(dt);if(Crashes.down&&Crashes.recover()){cityLifeTick(dt);hud();return;}if(survival?.down)return Blackout.step(dt);Patrol.tick(dt);if(!survival)StreetJobs.tick(dt);if(fieldExpired()||autoExtractTick())return;const f=GamePad.forward||TouchPad.forward||+(keys.has('KeyW')||keys.has('ArrowUp'))-+(keys.has('KeyS')||keys.has('ArrowDown')),a=GamePad.side||TouchPad.side||+keys.has('KeyD')-+keys.has('KeyA');if(!driving&&keys.has('ArrowLeft'))yaw-=dt*1.8;if(!driving&&keys.has('ArrowRight'))yaw+=dt*1.8;const c=crouch||keys.has('ControlLeft')||keys.has('ControlRight');if(driving&&driveStep(dt,f,a)){if(survival?.city)return Blackout.step(dt);cityLifeTick(dt);walkInTick(dt);updateJump(dt,false);if(t>noteUntil)$('feed').textContent='';if(t>=officePoll){officePoll=t+.20;officeTick();}hud();return;}walking=(f||a)?(c?1.62:TouchPad.sprint||keys.has('ShiftLeft')||keys.has('ShiftRight')?4.95*kit.speed:3.0):0;if(survival?.perks?.dash)walking*=1.2;const s=walking*dt/Math.max(1,Math.hypot(f,a)),dx=(Math.sin(yaw)*f+Math.cos(yaw)*a)*s,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*a)*s;const ox=x,oz=z;if(playerClear(x+dx,z)&&(!survival||(survival.city?Blackout.inside(x+dx,z):cityDefenseArea(x+dx,z))))x+=dx;if(playerClear(x,z+dz)&&(!survival||(survival.city?Blackout.inside(x,z+dz):cityDefenseArea(x,z+dz))))z+=dz;updateJump(dt,c);const stride=Math.hypot(x-ox,z-oz);avatarStride+=stride/(walking||1);Motion.feet(stride,c,dt);if(stride<.00005)walking=0;if(!hub&&!deck){scanSensors(ox,oz);const out=inYard();if(!!approach!==out){approach=out?outsideDoors:null;tactile('door',null,.55);}}if(survival){survivalStep(dt);return;}if(hub&&!raid){cityLifeTick(dt);walkInTick(dt);const zone=nearMart()?'market':'other';if(zone!==lastAudioZone){if(zone==='market')tone(960,735,.17,.071,'sine');lastAudioZone=zone;}if(reload&&t>=reload){const k=Math.min(arms[reloadId].mag-mag[reloadId],stock[reloadId]);mag[reloadId]+=k;stock[reloadId]-=k;reload=0;sfx('reload');}aimSpread=Math.max(0,aimSpread-dt*.061);recoil=Math.max(0,recoil-dt*5);if((trigger||keys.has('KeyF'))&&selected()&&weapon().auto)shot();if(t>noteUntil)$('feed').textContent='';wanderGnome(dt);if(t>=officePoll){officePoll=t+.20;officeTick();}hud();return;}const moved=Math.hypot(x-ox,z-oz),[A,B]=tile(x,z),surface=media(A,B),out=M.theme===2&&deck===0&&B>=10;floorNoise=(surface===5?.63:surface===7?1.42:1)*(out?.57:1);const l=Math.max(...M.lights.map(([u,v,r])=>Math.max(0,1-Math.hypot(u-x,v-z)/r)));exposure=clamp((.22+.78*l)*(power?.42:1)*(c?.57:1)+(walking>4?.15:0),.07,1);noise=moved>.001?clamp((walking/5)*floorNoise*kit.quiet*(c?.36:1),0,1):Math.max(0,noise-dt*3);if(moved){travel+=moved;if(travel>=(c?.97:1.17)){travel=0;if(jumpY<.035)footAudio(acousticSurface(x,z),c,walking>4?1.35:1);sound(x,z,noise*7.7);}}
if(out&&t>airDue){grit(.39,.011,950);airDue=t+.4;}if(!raid&&alarm&&t>=nextAlarm){nextAlarm=t+2.2;sfx('alarm');}tickGadgets();if(decoy&&t>decoy.until)decoy=null;if(smoke&&t>=smoke.until)smoke=null;aimSpread=Math.max(0,aimSpread-dt*.061);if(reload&&t>=reload){const k=Math.min(arms[reloadId].mag-mag[reloadId],stock[reloadId]);mag[reloadId]+=k;stock[reloadId]-=k;reload=0;sfx('reload');}if(operation){if(Math.hypot(operation.o.x-x,operation.o.z-z)>2.55||(operation.field&&!ray(x,z,operation.o.x,operation.o.z,height,operation.o.y))){operation=null;notice('Operation interrupted. Return to the console.');}else if(t>=operation.end){if(operation.field){const o=operation.o;operation=null;fieldNodeDone(o);}else completeTask();}}if((trigger||keys.has('KeyF'))&&selected()&&weapon().auto)shot();scavenge();if(raid)raidTick(dt);else {fieldTick(dt);if(mode!=='play')return;ai(dt);}flash=Math.max(0,flash-dt*2.7);recoil=Math.max(0,recoil-dt*6);$('hurt').style.opacity=flash;hud();if(t>noteUntil&&$('feed').textContent)$('feed').textContent='';}
// Conservative side-plane tests for an axis-aligned box, in world coordinates.
function viewBounds(eye,r,u,f,sx,sy){
 const planes=[];
 for(const [axis,scale] of [[r,sx],[u,sy]])for(const sign of [-1,1]){
  const a=f[0]+sign*scale*axis[0],b=f[1]+sign*scale*axis[1],c=f[2]+sign*scale*axis[2];
  planes.push([a,b,c,Math.abs(a),Math.abs(b),Math.abs(c)]);
 }
 return (X,Y,Z,w,h,d)=>{
  const dx=X-eye[0],dy=Y-eye[1],dz=Z-eye[2];
  for(const p of planes)if(dx*p[0]+dy*p[1]+dz*p[2]+w*p[3]+h*p[4]+d*p[5]<0)return false;
  return true;
 };
}
function frame(now){if(!survival)fitPoll();Motion.engine();ambienceTick();atlasSound();musicCue();const elapsed=Math.max(0,(now-last)/1000||0);
 // Catch up short stalls in bounded simulation steps. Never replay an inactive tab.
 const dt=elapsed>.2?.045:Math.min(.09,elapsed);last=now;GamePad.poll(dt);
 if(mode!=='play'||elapsed>.2){slowFrames=fastFrames=0;}else if(elapsed>.034){fastFrames=0;if(++slowFrames>=8){renderScale=Math.max(.48,renderScale-.08);slowFrames=0;}}else if(elapsed<.024){slowFrames=0;if(++fastFrames>=100){renderScale=Math.min(.92,renderScale+.04);fastFrames=0;}}if(mode==='play'){
  if(dt>.045){step(dt*.5);if(mode==='play')step(dt*.5);}
  else step(dt);
 }
 if(SkyPark.active){SkyPark.render();requestAnimationFrame(frame);return;}
 Crew.update();TouchPad.update();combatReadout();const o=mode==='play'&&!driving?aim():null;$('hint').textContent=operation?(operation.o.label||'WORKING')+' · '+Math.min(100,Math.floor(100*(t-operation.start)/(operation.end-operation.start)))+'%':o?(TouchPad.enabled?'Use · ':'[E] ')+o.label:mode==='play'?(driving?Rides.saleCue():Rides.hint()):'';$('engage').textContent=mode!=='play'?'':radio?'RADIO '+Math.max(0,radio.deadline-t).toFixed(1)+'s':impact&&t<impact.until&&impact.head?'HEAD HIT':'';if(TouchPad.enabled)TouchPad.hints();if(GamePad.active&&mode==='play')$('hint').textContent=$('hint').textContent.replace('[E]','[X]').replace('[G]','[Y]').replace('Space ·','A ·');const optic=mode==='play'&&scoped&&selected()==='awp'&&!avatarMode&&!driving&&!reload&&!survival?.swing;
 $('optic').hidden=!optic;$('cross').hidden=mode!=='play'||avatarMode===2||driving;$('stealth').hidden=hub&&!raid||mode!=='play';$('radar').hidden=!(!hub&&!approach&&showMap&&mode==='play');const dm=$('districtMapHud');if(dm){dm.hidden=!(hub&&!raid&&!ofloor&&!districtInterior&&(!survival||survival.city)&&mode==='play');if(!dm.hidden){const c=$('districtMini'),size=survival?.city?496:150;if(c.width!==size)c.width=c.height=size;if(survival?.city)Blackout.map();else districtMiniMap();}}if(!hub&&!approach&&showMap&&mode==='play')map();const s=Math.min((devicePixelRatio||1)*renderScale,renderScale,1280/innerWidth,820/innerHeight),w=Math.max(1,Math.round(innerWidth*s)),h=Math.max(1,Math.round(innerHeight*s));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}if(mode!=='play')paintFitting(now,w,h);gl.viewport(0,0,w,h);const sunlight=survival?.city?{sky:[.09,.105,.17],light:[.49,.52,.68]}:hub&&!survival?districtLight():null;
 gl.uniform1i(un.relief,4);gl.uniform1i(un.streets,2);gl.uniform1i(un.districtSurfaces,3);gl.uniform1f(un.texturedHub,CityRender.state.ready?(hub?1:2):0);
 gl.uniform3fv(un.districtSun,districtInterior?[.78,.71,.57]:sunlight?.light||[0,0,0]);
 if(sunlight)gl.uniform3fv(un.atlasFog,sunlight.sky);
 if(survival?.city)gl.clearColor(...sunlight.sky,1);else if(survival)gl.clearColor(.044,.080,.065,1);else if(M.field&&!hub)gl.clearColor(...opsSky[mi],1);else if(sunlight)gl.clearColor(...sunlight.sky,1);else if(approach)gl.clearColor(.145,.205,.237,1);else gl.clearColor(.06,.08,.11,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const [r,u,f]=base(),p=1/Math.tan((scoped&&!driving&&!(reload&&selected()==='awp')?(selected()==='awp'?30:54):hub&&!raid?76:68)*Math.PI/360);const cam=mode==='play'&&driving?(County.air?County.view():vehicleView()):mode==='play'&&(avatarMode||Crashes.down)?avatarCamera(r,u,f):null;CombatHUD.draw(cam?Math.atan2(cam.f[0],-cam.f[2]):yaw,p);gl.uniform3fv(un.eye,cam?.eye||[x,height,z]);gl.uniform3fv(un.r,cam?.r||r);gl.uniform3fv(un.u,cam?.u||u);gl.uniform3fv(un.f,cam?.f||f);gl.uniform2f(un.scale,p*h/w,p);gl.uniform1f(un.scene,1);gl.uniform1f(un.atlasLighting,survival?.city?1:survival?0:hub?(profile.atlasDim?.8:1):M.field?2:0);if(M.field&&!hub){gl.uniform3fv(un.atlasGrade,atlasGrades[mi]);gl.uniform3fv(un.atlasFog,opsSky[mi]);gl.uniform4f(un.atlasBounds,-16.8,16.8,-13.6,13.6);}else gl.uniform3f(un.atlasGrade,1.0,.83,.64);gl.uniform1f(un.darkmode,raid?.boss?.h? .48:power?1:0);gl.uniform3fv(lightsLoc,M.lights.flat());gl.uniform3fv(un.tint,M.tint);bind(vbo);gl.drawArrays(gl.TRIANGLES,0,model);if(hub&&!ofloor&&!districtInterior)CityRender.draw(cam?.eye||[x,height,z],cam?.r||r,cam?.u||u,cam?.f||f,p*h/w,p,sunlight||districtLight());// Use the actual camera, including the rear view, for vehicle visibility.
 fleetView=hub?viewBounds(cam?.eye||[x,height,z],cam?.r||r,cam?.u||u,cam?.f||f,p*h/w,p):null;
 mesh();Crew.mesh();if(hub&&!ofloor&&!districtInterior&&!raid)countyMotion();if(cam&&!County.air){if(driving){movingVehicle();Handling.lamps();}else if(!Crashes.down)avatarMesh();}
 if(fleetView){gl.uniform1f(un.fleetMode,0);fleetView=null;}
 drawDynamic(dyn);Residents.draw(cam?.eye||[x,height,z],cam?.r||r,cam?.u||u,cam?.f||f,p*h/w,p,districtInterior||hub&&cityDefenseArea(x,z)?[.83,.74,.64]:sunlight?.light||[.73,.78,.83]);if(survival?.city)CityRender.fires(cam?.eye||[x,height,z],cam?.r||r,cam?.u||u,cam?.f||f,p*h/w,p);drawBar();bossHud();if(mode==='play'&&!cam&&StreetLife.reach()&&Residents.state.ready){
 const strength=StreetLife.reach();
 gl.clear(gl.DEPTH_BUFFER_BIT);
 Residents.queue(0,.23,-1.54-.08*(1-strength),0,'idle',t,outfit(),0,strength);
 Residents.draw([0,0,0],[1,0,0],[0,1,0],[0,0,-1],p*h/w,p,sunlight?.light||[.8,.8,.8]);
}else if(mode==='play'&&!cam&&activityPose()&&Residents.state.ready){
 gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.uniform3f(un.eye,0,0,0);gl.uniform3f(un.r,1,0,0);gl.uniform3f(un.u,0,1,0);gl.uniform3f(un.f,0,0,-1);gl.uniform1f(un.scene,0);
 V=[];actionAnimMesh();drawDynamic(viewbuf);
 Residents.queue(0,.22,-1.54,0,'idle',t,{...outfit(),activity:activityPose(),first:true});
 Residents.draw([0,0,0],[1,0,0],[0,1,0],[0,0,-1],p*h/w,p,[.85,.8,.75]);
}else if(mode==='play'&&!cam&&!optic&&(selected()||gearLook[held()])){gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform3f(un.eye,0,0,0);gl.uniform3f(un.r,1,0,0);gl.uniform3f(un.u,0,1,0);gl.uniform3f(un.f,0,0,-1);gl.uniform1f(un.scene,0);if(selected()){viewmodel();Motion.present();}else gearHeld(held());actionAnimMesh();
 const flare=V.at(-1)===79;
 if(flare){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}
 drawDynamic(viewbuf);
 if(flare)gl.disable(gl.BLEND);}requestAnimationFrame(frame);}
cityInit();cityLots.push(fitBusiness);enterpriseApply();Careers.boot(cloud=>{load(cloud);musicLevel=clamp(profile.musicLevel??.48,0,1);businessUpgrade();if(!biz().blockMigration){for(const k of (profile.office>=1?['windows','flooring','workshop']:[]))if(!renovated(k))biz().built.push(k);biz().blockMigration=true;save();}if(biz().inFlight){biz().paper=biz().inFlight;biz().inFlight=null;save();}skin();armSkins();reset(0);main();Crew.invitation();Residents.init();requestAnimationFrame(frame);});
