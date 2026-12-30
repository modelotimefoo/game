'use strict';

// The vertex shader uses the two largest normalized influences per vertex.
// The rest pose is in world metres with -Z forward. All roles share one rig.
const Residents=(()=>{
 const state={ready:false,errors:[],draws:0};
 const people=[],meshes=[],locations={},colors=new Map();
 let program,eyes;
 const vertex=`
 precision highp float;
 attribute vec3 p,n;
 attribute vec2 uv;
 attribute vec4 joints;
 uniform mat4 bones[18];
 uniform vec3 eye,r,u,f,origin;
 uniform vec2 scale,rot,shape;
 uniform float female;
 varying vec3 normal,local,view;
 varying vec2 tex;
 varying float surface;
 void main(){
  local=p;tex=uv;surface=joints.w;
  vec3 raw=p;
  if(joints.w==3.)raw.xz*=-1.;
  if(joints.w<.5){
   float sleeve=step(1.20,p.y)*smoothstep(.19,.28,abs(p.x));
   float jacket=smoothstep(.93,1.02,p.y)*(1.-smoothstep(1.43,1.53,p.y));
   float ankle=1.-smoothstep(.12,.19,p.y);
   float bag=mix(.014,.023,jacket)+.009*ankle;
   bag*=1.-smoothstep(1.47,1.54,p.y);
   bag*=1.-smoothstep(.63-.06*female,.72-.06*female,abs(p.x));
   raw+=n*bag;
   float fabric=smoothstep(.99,1.12,p.y)*(1.-smoothstep(1.4,1.54,p.y))*(1.-smoothstep(.165,.235,abs(p.x)));
   raw.z=mix(raw.z,min(raw.z,-.142-.018*female),fabric*smoothstep(.04,.09,-p.z));
   raw.z+=.004*sin(p.y*86.+p.x*17.)*fabric;
   raw.y=max(.006,raw.y);
   // Tailored coat and trousers. Soften the waist and the fold at the knee.
   raw.z+=.010*sin(p.y*48.)*smoothstep(.06,.17,p.y)*(1.-smoothstep(.35,.51,p.y));
   raw.x+=sign(p.x)*(.017+.018*female)*jacket*(1.-sleeve);
   raw.z+=sign(p.z+.02)*.016*jacket;
  }
  mat4 skin=bones[int(joints.x)]*(joints.z/255.)+bones[int(joints.y)]*(1.-joints.z/255.);
  vec3 a=(skin*vec4(raw,1.)).xyz;
  vec3 norm=mat3(skin)*n;
  if(joints.w==3.)norm.xz*=-1.;
  mat3 turn=mat3(rot.x,0.,rot.y,0.,1.,0.,-rot.y,0.,rot.x);
  vec3 w=origin+turn*(a*shape.xyy);
  normal=turn*norm;
  vec3 v=w-eye;view=-v;
  float d=dot(v,f);
  gl_Position=vec4(dot(v,r)*scale.x,dot(v,u)*scale.y,d*1.00031-.11,d);
 }`;
 const fragment=`
 precision highp float;
 varying vec3 normal,local,view;
 varying vec2 tex;
 varying float surface;
 uniform vec3 jacket,pants,shoe,hair,skinTint,hand,accent,sun;
 uniform float female,variant,hat,accessory;
 uniform sampler2D skinMap,eyeMap;
 float stripe(float v,float center,float width){return 1.-smoothstep(width,width+.002,abs(v-center));}
 void main(){
  vec3 N=normalize(normal),V=normalize(view);
  float y=local.y,x=abs(local.x),z=local.z;
  vec3 base;
  float gloss=0.;
  if(surface>4.5){base=vec3(.12,.17,.19);gloss=.55;}else if(surface>3.5){base=accent;}else if(surface>1.5){
    base=hair*(.92+.13*sin(local.x*495.+local.z*126.));gloss=.17;
    if(hat>.5&&y>1.715-female*.045)base=accent;
  }else if(surface>.5){
    base=texture2D(eyeMap,tex).rgb;gloss=.52;
  }else if(y>1.551-.035*female||(x<.095&&y>1.508-.035*female)){
    base=texture2D(skinMap,tex).rgb*skinTint;
    gloss=.065;
    if(accessory==2.&&y<1.575-.038*female)base=accent;
  }else if(x>.707-female*.066&&y>1.20){
    base=hand;
    if(accessory==1.&&x<.73-.066*female)base=accent;
  }else if(y<.16){
    base=shoe*mix(.56,1.,smoothstep(.03,.043,y));
    base+=.11*stripe(y,.055,.003);gloss=.17;
  }else if(y<1.022){
    base=pants;
    base*=1.-.25*stripe(x,.19,.006);
    if(y>.984)base=z<-.06&&x<.044?vec3(.68,.56,.35):vec3(.115,.106,.10);
    if(y>.71&&y<.878&&x>.14)base*=.87+.13*step(y,.846);
  }else{
    base=jacket;
    float sleeve=step(.268,x);
    float openWidth=variant==1.?max(0.,(y-1.10)*.20):variant==0.?max(.0,(y-1.39)*.31):0.;
    if(variant==4.){
     if(y>1.36&&y<1.39)base=vec3(.81,.88,.9);
     if(z<-.07&&length(vec2(local.x-.092,y-1.30))<.03)base=vec3(.97,.74,.33);
    }
    if(variant==3.&&y>1.32&&y<1.355)base=mix(jacket,vec3(.87,.82,.73),.7);
    if(z<-.068&&x<openWidth)base=vec3(.84,.83,.76);
    else if(z<-.068&&x<openWidth+.009)base=vec3(.25,.27,.25);
    if(sleeve>.5&&x>.615-.055*female)base*=.62;
    if(variant==2.)base*=.83+.17*step(.5,fract(y*18.));
    base*=.97+.03*sin(y*520.+z*62.)*sin(x*443.);
    if(variant==3.&&sleeve>.5)base*=.67;
    if(y<1.057)base*=.77;
    if(x<.19&&x>.065&&z<-.095)base*=1.-.32*stripe(y,1.285,.007);
    if(z>.045&&x<.2)base*=1.-.25*stripe(y,1.385-x*.16,.004);
    if(accessory==2.&&y>1.44&&x<.154)base=accent;
  }
  vec3 L=normalize(vec3(-.52,.88,.44));
  float key=max(0.,dot(N,L));
  float rim=pow(1.-abs(dot(N,V)),3.);
  vec3 diffuse=vec3(.46,.50,.56)+sun*(.35+.66*key)+.09*max(0.,N.y);
  vec3 c=base*diffuse+.14*rim*sun+gloss*pow(max(0.,dot(normalize(V+L),N)),22.);
  gl_FragColor=vec4(mix(c,vec3(.39,.48,.52),smoothstep(18.,60.,length(view))*.48),1.);
 }`;
 function loc(k){return locations[k]??=gl.getUniformLocation(program,k);}
 function buffer(target,data){
  const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;
 }
 async function texture(id){
  const img=new Image();img.src='models/'+id+'.webp';await img.decode();
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.activeTexture(gl.TEXTURE0);return tex;
 }
 // Additional fitted pieces are attached directly to the head joint.
 function dress(data,size,sections,female){
  const vertices=[],indices=[],parts=[];
  function shell(cx,cy,cz,w,h,d,surf){
   const start=size+vertices.length;
   for(let j=0;j<=8;j++)for(let k=0;k<=20;k++){
    const a=k*Math.PI/10,b=j*Math.PI/8,X=Math.cos(a)*Math.sin(b),Z=Math.sin(a)*Math.sin(b),Y=Math.cos(b);
    const n=Math.hypot(X/w,Y/h,Z/d);
    vertices.push([cx+w*X,cy+h*Y-.044*female,cz+d*Z,X/w/n,Y/h/n,Z/d/n,surf]);
    const v=start+j*21+k;
    if(k<20&&j<8)indices.push(v,v+21,v+1,v+1,v+21,v+22);
   }
   parts.push(indices.length+sections[2]);
  }
  shell(0,1.765,.004,.101,.097,.122,4);
  shell(0,1.742,-.112,.093,.009,.086,4);
  for(const sign of [-1,1]){
   shell(sign*.038,1.7,-.088,.034,.023,.011,5);
   shell(sign*.072,1.703,-.036,.004,.006,.061,5);
  }
  shell(0,1.704,-.094,.021,.004,.004,5);
  const packed=new Uint8Array((size+vertices.length)*24),dv=new DataView(packed.buffer);
  packed.set(new Uint8Array(data,232,size*24));
  vertices.forEach((v,i)=>{
   const at=(i+size)*24;
   for(let k=0;k<3;k++){dv.setFloat32(at+k*4,v[k],true);dv.setInt8(at+12+k,Math.round(127*v[3+k]));}
   packed.set([5,5,255,v[6]],at+20);
  });
  const ids=new Uint16Array(sections[2]+indices.length);
  ids.set(new Uint16Array(data,232+size*24));ids.set(indices,sections[2]);
  return {packed,ids,parts};
 }
 async function read(id){
  const [response,tex]=await Promise.all([fetch('models/'+id+'.bin'),texture(id)]);
  if(!response.ok)throw Error(id+' mesh unavailable');
  const data=await response.arrayBuffer(),[size,...sections]=new Uint32Array(data,0,4);
  const joints=Array.from({length:18},(_,i)=>Array.from(new Float32Array(data,16+i*12,3)));
  if(232+size*24+sections[2]*2!==data.byteLength)throw Error('Invalid rig '+id);
  const {packed,ids,parts}=dress(data,size,sections,+(id==="female"));
  const mesh=buffer(gl.ARRAY_BUFFER,packed);
  const elements=buffer(gl.ELEMENT_ARRAY_BUFFER,ids);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bind(vbo);
  return {tex,joints,mesh,elements,sections,parts};
 }
 async function init(){
  try{
   program=gl.createProgram();
   for(const [type,s] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,s);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
   }
   ['p','n','uv','joints'].forEach((key,i)=>gl.bindAttribLocation(program,i,key));
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   const [m,f,e]=await Promise.all([read('male'),read('female'),texture('eyes')]);
   meshes.push(m,f);eyes=e;state.ready=true;
  }catch(error){state.errors.push(error.message);console.warn(error);}
 }
 // Column-major transforms rotate about a rest joint, then inherit the parent.
 const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 function mul(a,b){
  const c=[];
  for(let i=0;i<16;i+=4)for(let k=0;k<4;k++)c[i+k]=a[k]*b[i]+a[k+4]*b[i+1]+a[k+8]*b[i+2]+a[k+12]*b[i+3];
  return c;
 }
 function rot(origin,axis,angle){
  const m=identity.slice(),i=(axis+1)%3,j=(axis+2)%3,c=Math.cos(angle),s=Math.sin(angle);
  m[i*5]=m[j*5]=c;m[i*4+j]=s;m[j*4+i]=-s;
  m[12+i]=origin[i]*(1-c)+s*origin[j];m[12+j]=origin[j]*(1-c)-s*origin[i];return m;
 }
 function pose(actor,j){
  const {motion,clock}=actor;
  const {combat,aim=0,reload=0}=actor.o;
  const grip=actor.o.handling,load=grip?.lift||0,kick=actor.o.kick||0;
  const act=actor.o.activity,amount=act?.amount||0;
  const pick=act?.kind==='pickup',first=actor.o.first;
  const squat=pick&&!first?amount:(actor.o.landing||0)*.39;
  const run=motion==='run'||motion==='flee',duck=motion.startsWith('crouch'),walk=motion==='walk'||motion==='crouchwalk'||run||motion==='lurch';
  const hop=motion==='jump',brace=motion==='guard',hit=motion==='stagger',down=motion==='down';
  const phase=clock*(run?12:duck?6.1:8.3),stride=walk?Math.sin(phase):0;
  const swing=stride*(run?.71:.42),reach=actor.reach||0,bob=walk?Math.cos(phase*2)*(run?.047:.021):0;
  const undead=actor.o.undead,swipe=undead?reach:0;
  const sway=undead?(actor.o.heavy?.145:.086)*Math.sin(phase+.7):0;
  const mats=[identity.slice()];
  mats[0][13]=-.29*squat+bob+(walk?.02:0)-(duck?.26:0);
  if(down){mats[0]=rot(j[0],0,Math.PI/2);mats[0][13]+=.18-j[0][1];}
  const flinch=hit?Math.sin(clock*18)*.105:0;
  const lean=squat?-.68*squat:duck?-.34:hit?.28:run?-.23:motion==='lurch'?-.29:reach?-.18*reach:-.034;
  mats[1]=mul(mats[0],rot(j[1],0,lean-.11*aim-.22*swipe+.1*kick-.12*load));
  mats[2]=mul(mats[1],rot(j[2],1,swing*.23*(1-aim)+.10*reach-.28*load+.33*swipe));
  mats[3]=mul(mats[2],rot(j[3],2,flinch+sway+.025*Math.sin(clock*2.5)+stride*.038));
  mats[4]=mul(mats[3],rot(j[4],0,-lean*.66+flinch*.83));
  mats[5]=mul(mats[4],rot(j[5],1,-sway*1.8+(walk?.054:.21)*Math.sin(clock*1.4)*(1-aim)));
  for(const side of [-1,1]){
   const k=side===-1?6:12,a=side*swing;
   const flex=walk?Math.max(0,side*Math.cos(phase))*(run?1.09:.59):0;
   const thigh=squat?1.07*squat:duck?.89+a:hop?.49+side*.34:a+flex*.39;
   const knee=squat?-1.79*squat:duck?-1.55:hop?-.9:-flex-.035;
   mats[k+3]=mul(mats[0],rot(j[k+3],0,thigh));
   mats[k+4]=mul(mats[k+3],rot(j[k+4],0,knee));
   mats[k+5]=mul(mats[k+4],rot(j[k+5],0,-(thigh+knee)*.87));
   const wave=motion==='greet'&&side===1;
   const active=act&&(side===1||pick||['wash','handoff'].includes(act.kind));
   const wash=act?.kind==='wash',phone=act?.kind==='phone';
   const rub=wash?.19*Math.sin(19*clock)*side:0;
   const reachAngle=pick&&!first?.44:phone?.98:wash?.82:1.28;
   const carrying=actor.o.finish&&side===1;
   const raise=motion==='surrender'?1.88+.04*Math.sin(clock*7):combat?.48+.94*aim+.19*kick-.21*reload+a*.12*(1-aim):undead&&brace?.89+.62*swipe+.21*side:load&&side===-1?.07+load*(.78-.38*grip.pull):carrying?load*.26+kick*.18+(run?.24:.65)+a*.11:active?.07+amount*(reachAngle+rub):wave?1.37:reach>0?.21+reach*1.32:brace?.62:motion==='lurch'?1.26:hit?.97:motion==='use'?.83:hop?.4:run?.15-a:.07-a*.84;
   const bend=motion==='surrender'?1.02:combat?.84-.50*aim+.53*reload+(side<0?.17:0):undead&&brace?.75-.64*swipe:load&&side===-1?.24+load*(.88-.45*grip.pull):carrying?.77+.42*load:active?.23+amount*(phone?1.68:wash?.96:pick&&!first?.08:.22):wave?1.28+.18*Math.sin(clock*8):brace?1.48:motion==='lurch'?.13:reach>0?1.05-.98*reach:run?1.01:motion==='use'?.57:.24;
   const drop=rot(j[k],2,-side*(motion==='surrender'?.84:hop?.94:wave?1.19:1.425));
   const raised=mul(rot(j[k],0,raise),drop);
   const upper=combat?mul(rot(j[k],1,side*(side<0?.48:.27)),raised):load&&side===-1?mul(rot(j[k],1,-.55*load),raised):active?mul(rot(j[k],1,side*amount*(wash?.53:phone?.21:.32)),raised):raised;
   mats[k]=mul(mats[3],upper);
   const elbow=rot(j[k+1],1,side*bend);
   mats[k+1]=mul(mats[k],elbow);mats[k+2]=mats[k+1];
  }
  return new Float32Array(mats.flat());
 }
 function color(hex){
  if(hex.length===4)hex="#"+hex.slice(1).split("").map(c=>c+c).join("");
  if(!colors.has(hex))colors.set(hex,[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255));
  return colors.get(hex);
 }
 function queue(px,pz,y,ang,motion,clock,o,index=0,reach=0){
  if(!state.ready)return false;
  const actor={px,pz,y,ang,motion,clock,o,index,reach};
  if(o.bodyKey){
   if(Falls.dead(o.bodyKey))return true;
   Falls.remember(o.bodyKey,actor);
  }
  if(o.fallen)actor.bones=o.fallen;
  if(o.finish&&armMat[o.finish]){
   const joints=meshes[Math.abs(index)%2].joints;
   actor.bones=pose(actor,joints);
   heldFinish(actor,joints,actor.bones);
  }
  people.push(actor);return true;
 }
 function draw(eye,r,u,f,sx,sy,sun){
  state.draws=0;
  if(!people.length)return;
  gl.useProgram(program);
  for(const [k,v] of Object.entries({eye,r,u,f,sun}))gl.uniform3fv(loc(k),v);
  gl.uniform2f(loc('scale'),sx,sy);
  gl.uniform1i(loc('skinMap'),7);gl.uniform1i(loc('eyeMap'),6);
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,eyes);gl.activeTexture(gl.TEXTURE7);
  gl.disable(gl.CULL_FACE);
  for(let sex=0;sex<2;sex++){
   const g=meshes[sex];gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.uniform1f(loc('female'),sex);
   gl.bindBuffer(gl.ARRAY_BUFFER,g.mesh);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.elements);
   gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.BYTE,true,24,12);
   gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,24,16);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,24,20);
   for(const a of people){
    const {px,pz,y,ang,o,index}=a,i=Math.abs(index);
    if((i%2)!==sex||(px-eye[0])*f[0]+(pz-eye[2])*f[2]<-2.1)continue;
    gl.uniformMatrix4fv(loc('bones[0]'),false,a.bones||pose(a,g.joints));
    gl.uniform3f(loc('origin'),px,y,pz);gl.uniform2f(loc('rot'),Math.cos(ang),Math.sin(ang));
    gl.uniform2f(loc('shape'),o.visitor?1.18:i?.91+((i*23)%13)*.015:1,o.visitor?1.54:i?.926+((i*7)%10)*.012:1);
    const tint=color(o.skin||'#d0a181').map((v,k)=>v/[.82,.625,.52][k]);
    const accessory=o.accessory[0],hat=o.hat[0]!=='none';
    const dyes={jacket:color(o.jacket[2]),pants:color(o.pants[2]),shoe:color(o.shoes[2]),hair:color(o.hair||'#332822'),
     skinTint:tint,hand:o.hands[0]==='plain'?color(o.skin||'#d0a181'):color(o.hands[2]),accent:color(hat?o.hat[2]:o.accessory[2])};
    for(const [k,v] of Object.entries(dyes))gl.uniform3fv(loc(k),v);
    gl.uniform1f(loc('variant'),o.officer?4:i%4);gl.uniform1f(loc('hat'),+hat);gl.uniform1f(loc('accessory'),accessory==='watch'?1:accessory==='scarf'?2:0);
    const [body,h1,h2]=g.sections,second=(i%4)>1;
    gl.drawElements(gl.TRIANGLES,body,gl.UNSIGNED_SHORT,0);
    gl.drawElements(gl.TRIANGLES,second?h2-h1:h1-body,gl.UNSIGNED_SHORT,(second?h1:body)*2);
    if(hat)gl.drawElements(gl.TRIANGLES,g.parts[+(o.hat[0]!=='beanie')]-h2,gl.UNSIGNED_SHORT,h2*2);
    if(accessory==='frames')gl.drawElements(gl.TRIANGLES,g.parts.at(-1)-g.parts[1],gl.UNSIGNED_SHORT,g.parts[1]*2);
    state.draws++;
   }
  }
  people.length=0;gl.enable(gl.CULL_FACE);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
  gl.activeTexture(gl.TEXTURE0);gl.useProgram(prog);bind(vbo);
 }
 function snapshot(a){
  const j=meshes[Math.abs(a.index)%2].joints;
  return {j,pose:pose(a,j)};
 }
 return {state,init,queue,draw,snapshot};
})();

function castMember(i,jacket,role){
 const complexion=['#d2a186','#97684f','#bd8364','#784c39','#dbae91','#b2795c'][i%6];
 return {index:i+1,skin:role==='undead'?'#98a07e':complexion,hair:['#2b2320','#63433b','#9a7952','#2f2721','#635348'][i%5],
  jacket:[role,role,jacket],pants:['trousers','Trousers',role==='staff'?'#414748':'#393e48'],
  shoes:['shoes','Shoes','#2a2727'],hat:['none','None','#383a39'],hands:['plain','Hands',complexion],accessory:['none','None','#48403b']};
}
// The firing timer expires 105 ms after the AI launches its projectile.
function combatPose(b,finish){
 const active=b.h>0&&!(t<b.stun)&&!b.entry;
 const age=active&&b.fire>0?t-b.fire+.105:1;
 const remaining=b.cool-t;
 const reload=active&&b.rounds>0&&b.rounds%9===0?clamp(Math.min((1.52-remaining)*4,remaining*3),0,1):0;
 const aim=active?clamp((b.lock||0)/.24,0,1)*(1-reload):0;
 return {combat:active,finish,aim, reload,flash:age>=0&&age<.105,
  kick:clamp(1-age/.24,0,1)**2,brass:age>=0&&age<.32?age/.32:0};
}
function castActor(b,i,role){
 if(b.raider&&Residents.state.ready){
  if(!b.h){Falls.fall(b);return true;}
  const j=b.streetLook;
  const o=castMember(j,['#397465','#a0604b','#456688','#ba9249','#754450','#798d93'][j%6],'street');
  o.bodyKey=b;Object.assign(o,combatPose(b,['glock','usp','mp5'][j%3]));
  if(j%3===1)o.hat=['cap','Cap','#313840'];
  if(j%3===2)o.accessory=['scarf','Scarf','#723e37'];
  const pose=t<b.stun?'stagger':b.entry||b.lastMove>.003?'run':'guard';
  return Residents.queue(b.x,b.z,0,Math.atan2(b.fx,-b.fz),pose,t+j,o,j+1,0);
 }
 const color=role==='undead'?(b.heavy?'#9e493f':['#646951','#644b56','#47626d','#7d6c54'][i%4]):roles[b.role].color;
 if(!Residents.state.ready)return false;
 const k=Number.isFinite(b.phase)?b.phase:i;
 const action=role==='undead'?(t<b.stun?'stagger':t<b.reach?'guard':b.fast?'run':'lurch'):
  !b.h?'down':(b.lastMove||0)>.003?b.state==='pursuit'?'run':'walk':'idle';
 if(role!=='undead'&&!b.h)Falls.fall(b);
 return Residents.queue(b.x,b.z,0,Math.atan2(b.fx,-b.fz),action,b.stride!=null&&action!=='guard'&&action!=='stagger'?b.stride*(b.fast?.25:.6)+k:t+k,
  {...castMember(i,color,role),...(role==='undead'||!b.h?{}:combatPose(b,['glock','mp5','m4','ak'][b.role])),bodyKey:b,undead:role==='undead',heavy:b.heavy},i+1,t<b.reach?Math.sin((b.reach-t)*Math.PI/.38):0);
}
