'use strict';

// Urban materials have their own program. No per-object program or texture changes.
const cityMaps=['clean_asphalt','concrete_pavement','red_brick','sandstone_blocks_05',
 'weathered_brown_planks','concrete_wall_004','aerial_grass_rock','grey_roof_01'];
const cityFiles=cityMaps.flatMap(name=>['','-n'].map(s=>'textures/'+name+s+'.webp'));
const CityRender=(()=>{
 const state={ready:false,errors:[],vertices:0,shadows:false};
 let gpu=null,scene=null,signs=[],labelCanvas=null;
 const proj=`
 vec3 lightSpace(vec3 p){
   return vec3((p.x+.72*p.y)/81.,(p.z-.43*p.y)/74.,(30.-p.y)/45.);
 }`;
 const vertex=`
 attribute vec3 pos,norm,col;
 attribute float material;
 uniform vec3 eye,r,u,f;
 uniform vec2 scale;
 uniform float clock;
 varying vec3 w,n,c;
 varying float m,depth;
 void main(){
  w=pos;n=norm;c=col;m=material;
  if(material==49.){
   float breeze=sin(clock*1.47+pos.x*.89+pos.z*.35)+.33*sin(clock*3.1+pos.z*1.8);
   w.xz+=vec2(.048,.027)*breeze*(1.-col.y);
  }
  vec3 v=w-eye;
  depth=dot(v,f);
  gl_Position=vec4(dot(v,r)*scale.x,dot(v,u)*scale.y,depth*1.00031-.11,depth);
 }`;
 const fragment=`
 precision highp float;
 varying vec3 w,n,c;
 varying float m,depth;
 uniform sampler2D baseA,baseB,normals,lettering,shadeMap,leaves;
 uniform vec3 eye,sky;
 uniform float day,warm,clock,loaded,shadeReady,ruined;
 uniform vec3 burn[4];
 uniform vec4 car;
 uniform vec2 lamps[4];
 uniform vec3 beam;
 // Project a rough reflection of a point light onto the pavement.
 float streak(vec2 at,float height,vec3 ray,float rough){
  vec2 delta=at-w.xz;
  float along=dot(delta,ray.xz);
  float crosswise=abs(delta.x*ray.z-delta.y*ray.x);
  float width=.24+rough+.09*max(0.,along);
  float vertical=abs(height*length(ray.xz)-along*ray.y);
  return smoothstep(-.5,.4,along)*(1.-smoothstep(0.,width,crosswise))
   *(1.-smoothstep(.0,height+.55,vertical))*(1.-smoothstep(3.,19.,along));
 }
 ${proj}
 float hash(vec2 v){return fract(sin(dot(v,vec2(41.7,273.3)))*16348.32);}
 float shade(vec3 N){
  vec3 p=lightSpace(w+N*.048);
  vec2 q=p.xy*.5+.5;
  if(shadeReady<.5||max(abs(p.x),abs(p.y))>.998)return 1.;
  float z=p.z*.5+.5-.00072;
  float sum=0.;
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
   vec2 off=(vec2(float(i),float(j))-.5)/2048.;
   vec2 v=texture2D(shadeMap,q+off).rg;
   sum+=step(z,v.r+v.g/255.);
  }
  return sum*.25;
 }
 vec2 coords(vec2 uv,vec2 tile,vec2 grid){
  return (tile+clamp(fract(uv),vec2(.003),vec2(.997)))/grid;
 }
 void main(){
  float id=floor(m+.5);
  vec3 N=normalize(n),albedo=c;
  vec3 view=normalize(eye-w),sun=normalize(vec3(-.72,1.,.43));
  float up=abs(N.y);
  vec2 uv=up>.6?w.xz:abs(N.x)>.6?vec2(w.z,-w.y):vec2(w.x,-w.y);
  float vis=shade(N);
  float fog=smoothstep(18.,156.,depth);
  vec3 result;
  float damp=clamp(1.-day+ruined*.6,0.,1.);
  bool asphalt=id==30.&&up>.9;
  float grain=0.;
  if(id==49.){
   vec4 leaf=texture2D(leaves,c.xy);
   if(leaf.a<.39)discard;
   float lit=max(0.,dot(N,sun));
   float bright=mix(.54,1.,vis)*(.53+.47*lit);
   vec3 green=leaf.rgb*c.z;
   green=mix(green,green*vec3(1.29,.59,.39),ruined);
   result=green*(vec3(.23,.34,.49)+day*(vec3(.23,.21,.16)+vec3(.96,.91,.64)*bright));
   result+=green*vec3(.73,.66,.23)*pow(max(0.,dot(-view,sun)),5.)*day;
  }else if(id==50.){ // printed sign, UV in color.xy
    vec3 ink=texture2D(lettering,c.xy).rgb;
    result=ink*(.96+.09*day);
  }else if(id==44.||id==6.){
    result=c*(1.25-.26*day);
  }else if(id==42.||id==43.){
    // Layered sky, neighbouring roofs and warm rooms behind the glazing.
    vec3 mirror=reflect(-view,N);
    float v=mirror.y+.065*sin(mirror.x*24.+mirror.z*33.);
    float fres=pow(1.-abs(dot(view,N)),3.);
    float roof=.07+.21*hash(floor(mirror.xz*12.));
    float horizon=smoothstep(roof-.014,roof+.014,v);
    vec3 reflection=mix(vec3(.08,.14,.18),sky*vec3(.83,.96,1.)+.10,horizon);
    float slat=smoothstep(.84,.89,fract(uv.y*8.+uv.x*.04));
    vec3 room=(id==43.?vec3(1.,.68,.33):vec3(.11,.16,.18))*(1.-day*.61);
    result=mix(room,reflection,.26+.37*day+.23*fres)+slat*.035+c*.13;
    result+=vec3(1.,.8,.55)*pow(max(0.,dot(mirror,sun)),65.);
  }else if(id==51.||id==52.){
    float closeUp=1.-smoothstep(9.,47.,depth);
    float noise=hash(floor(uv*76.))-.5;
    float variation=.06*noise;
    if(id==51.){
      float board=fract(w.y*6.);
      variation+=.09*board-.29*(1.-smoothstep(.02,.095,board));
    }else{
      variation+=.045*sin(w.x*5.+w.z*3.+sin(w.z*1.6))+.11*noise;
    }
    result=c*(1.+variation*closeUp)*(.27+.73*day)*(.61+.39*vis)*(.78+.22*max(0.,dot(N,sun)));
  }else if(id==56.){
    float wave=sin(w.z*6.+sin(w.x*1.7+clock)+clock*2.);
    result=mix(vec3(.14,.73,.70),vec3(.9,1.,.96),smoothstep(.3,1.,wave+.38*hash(floor(w.xz*13.))))*(.24+.76*day);
  }else if(id==48.){
    vec2 a=w.xz*.41;
    float ripple=sin(a.x*4.+a.y*9.+clock)*.35+sin(a.y*23.-clock*1.3+a.x)*.24;
    result=mix(vec3(.05,.25,.29),sky,.35+ripple*.19)*(.38+.62*day);
    if(w.z>80.||w.x< -60.){
     float shelf=sin(w.x*.13+sin(w.z*.32))+sin(w.z*.24+w.x*.12);
     result=mix(vec3(.018,.37,.47),vec3(.13,.81,.76),clamp(.54+shelf*.16+ripple*.19,0.,1.))*(.25+.75*day);
     result=mix(result,sky,.38*pow(1.-abs(view.y),5.));
    }
    result+=vec3(.96,.85,.58)*smoothstep(.47,.59,ripple)*.48;
  }else{
    float mat=id-30.;
    if(id<30.)mat=id==1.?2.:id==2.?4.:id==3.?1.:id==4.?5.:-1.;
    float spec=0.;
    if(mat>=0.&&mat<8.&&loaded>.5){
      float size=mat==0.?4.:mat==1.?3.6:mat==2.?1.71:mat==3.?3.3:mat==4.?2.6:mat==6.?5.:3.1;
      if(mat==6.&&w.y>.2)uv=w.xz+vec2(.37,.24)*w.y;
      uv/=size;
      vec2 tile=vec2(mod(mat,2.),mod(floor(mat*.5),2.));
      vec2 at=coords(uv,tile,vec2(2.));
      vec2 nm=coords(uv,vec2(mod(mat,4.),floor(mat/4.)),vec2(4.,2.));
      // Differentiate the unwrapped coordinates to avoid a coarse mip seam.
      #ifdef ATLAS_GRAD
       vec2 dx=dFdx(uv)*.5,dy=dFdy(uv)*.5;
       vec3 tex=mat<4.?texture2DGradEXT(baseA,at,dx,dy).rgb:texture2DGradEXT(baseB,at,dx,dy).rgb;
       vec3 normal=texture2DGradEXT(normals,nm,dx*vec2(.5,1.),dy*vec2(.5,1.)).rgb*2.-1.;
      #else
       vec3 tex=mat<4.?texture2D(baseA,at).rgb:texture2D(baseB,at).rgb;
       vec3 normal=texture2D(normals,nm).rgb*2.-1.;
      #endif
      vec3 tangent=up>.6?vec3(1,0,0):abs(N.x)>.6?vec3(0,0,1):vec3(1,0,0);
      vec3 bitangent=up>.6?vec3(0,0,-1):vec3(0,1,0);
      N=normalize(N+(normal.x*tangent+normal.y*bitangent)*.57*(1.-smoothstep(10.,52.,depth)));
      albedo*=tex*(mat==0.?3.14:mat==1.?2.06:mat==2.?2.07:mat==3.?1.55:mat==4.?3.0:mat==5.?2.07:mat==6.?2.33:2.63);
      if(mat==0.){
       grain=clamp(normal.x*.48+normal.y*.38+(tex.g-.26)*1.4,-.42,.42);
       albedo*=1.-.24*damp;
       vec2 lane=abs(abs(w.xz)-vec2(18.,12.));
       lane=min(lane,abs(abs(w.xz)-vec2(52.,40.)));
       float curb=min(lane.x,lane.y);
       float rubber=1.-smoothstep(.07,.38,abs(abs(curb-1.71)-.72));
       albedo*=1.-.095*rubber-.29*smoothstep(2.97,3.54,curb);
       spec=.074*pow(1.-max(0.,dot(view,N)),3.);
      }
      if(mat==6.){
       albedo*=vec3(.98,.95,1.16);
       if(w.y>.2){
        float rock=smoothstep(.26,.78,1.-up+w.y*.012+tex.r*.69);
        albedo=mix(albedo,vec3(.39,.38,.36)*(.6+tex.r*1.7),rock);
       }
      }
    }
    if(id==31.&&up>.9&&w.y<.02){
     vec2 joint=abs(fract(w.xz/1.46+.5)-.5);
     float seam=1.-smoothstep(.003,.014,min(joint.x,joint.y));
     albedo*=1.+(.075*hash(floor(w.xz/1.46))-.04-seam*.41)*(1.-smoothstep(8.,23.,depth));
    }
    if(id==40.&&up>.9&&w.y<-.03&&w.y>-.045){
     float chip=hash(floor(w.xz*48.));
     float wear=hash(floor(w.xz*4.));
     albedo*=1.-(.06+.34*smoothstep(.78,.98,chip+.16*wear))*(1.-smoothstep(5.,23.,depth));
    }
    if(id==41.||id==45.){
     vec2 p=uv*31.;
     albedo*=.90+.13*hash(floor(p))+.04*hash(floor(p*3.));
    }
    if(id==45.)albedo*=.82+.18*sin(w.x*3.+w.z*2.);
    if(id==46.)spec=.35*pow(max(.0,dot(reflect(-view,N),sun)),18.);
    float ndl=max(dot(N,sun),0.);
    float baseOcclusion=mix(.63,1.,smoothstep(0.,.98,w.y)+up*(1.-smoothstep(0.,.98,w.y)));
    vec3 ambient=mix(vec3(.205,.268,.38),vec3(.54,.63,.72),day)*(.91+.14*N.y);
    vec3 direct=vec3(1.,.866,.66)*day*(.97+.18*warm)*ndl*vis;
    vec3 light=ambient*baseOcclusion+direct;
    vec3 sheen=vec3(0.);
    if(damp>.02){
     for(int i=0;i<4;i++){
      vec2 lamp=lamps[i].xy;
      vec3 delta=vec3(lamp.x,4.,lamp.y)-w;
      float radius=dot(delta,delta);
      if(radius<84.){
       float pool=1.-smoothstep(3.,84.,radius);
       light+=vec3(1.,.59,.24)*pool*pool*max(.0,dot(N,normalize(delta)))*1.32*damp;
      }
      if(asphalt&&radius<420.)sheen+=vec3(.94,.51,.18)*streak(lamp,4.,view,.33+grain)*.66;
     }
     if(asphalt)sheen+=vec3(.055,.096,.155)*pow(1.-clamp(view.y,0.,1.),2.);
     if(beam.x>0.){
      vec2 offset=w.xz-car.xy;
      float forward=dot(offset,car.zw);
      float across=abs(dot(offset,vec2(car.w,-car.z)));
      float reach=max(-1.,forward-beam.x);
      float cone=1.-smoothstep(.24+reach*.035,.64+reach*.19,abs(across-beam.y));
      float cutoff=smoothstep(-.16,1.6,reach)*(1.-smoothstep(4.,20.,reach));
      float facing=max(.0,dot(N,normalize(vec3(-car.z,.44,-car.w))));
      light+=vec3(.91,1.,1.12)*cone*cutoff*(.62+facing)*1.69*(1.-smoothstep(1.,2.7,w.y))*damp*damp;
      float rear=-forward-beam.x;
      float spill=(1.-smoothstep(.0,.95,abs(across-beam.y)))*smoothstep(-.8,.1,rear)*(1.-smoothstep(.1,3.1,rear));
      if(asphalt)sheen+=vec3(1.,.042,.008)*spill*beam.z;
     }
    }
    result=albedo*light+spec*vis*day+sheen*damp*clamp(.76+grain*2.,.15,1.4);
  }
  if(ruined>.5){
   float ash=hash(floor(w.xz*3.1));
   float lum=dot(result,vec3(.28,.56,.16));
   result=mix(result,vec3(lum)*vec3(.89,.91,.97),.45)*(.85+.12*ash);
   for(int i=0;i<4;i++){
    vec3 light=burn[i];
    float d=length(w-vec3(light.x,1.,light.y));
    if(asphalt)result+=vec3(1.,.27,.035)*streak(light.xy,1.65,view,.37+grain)*(.6+grain)*(.9+.1*sin(clock*9.+light.x));
    float glow=1.-smoothstep(.1,light.z*4.4,d);
    result+=vec3(1.,.267,.046)*glow*glow*(.85+.08*sin(clock*12.+light.x)+.07*sin(clock*17.+light.y));
   }
   fog=max(fog,smoothstep(12.,91.,depth)*.74);
  }
  // Cool distance haze and a warmer band near the horizon.
  vec3 haze=sky*.83+vec3(.19,.17,.15)*day+vec3(.09,.023,.0)*warm;
  if(ruined>.5)haze=vec3(.24,.153,.17);
  result=mix(result,haze,min(.96,fog*.87+.105*smoothstep(6.,52.,depth)));
  result=max(vec3(0.),(result-.31)*1.055+.31);
  gl_FragColor=vec4(result/(1.+max(vec3(0.),result-.84)*.85),1.);
 }`;
 const skyVS=`
 attribute vec2 pos;
 varying vec3 dir;
 uniform vec3 r,u,f;
 uniform vec2 scale;
 void main(){dir=f+r*pos.x/scale.x+u*pos.y/scale.y;gl_Position=vec4(pos,1.,1.);}`;
 const skyFS=`
 precision highp float;
 varying vec3 dir;
 uniform float day,warm,clock,ruined;
 uniform vec3 sky;
 float hash(vec2 p){return fract(sin(dot(p,vec2(34.43,91.17)))*3841.743);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
 void main(){
  vec3 d=normalize(dir);
  float h=max(d.y,0.);
  vec3 c=mix(sky+vec3(.38,.24,.13)*day+vec3(.30,.08,.01)*warm,sky*vec3(.47,.69,.94),smoothstep(.0,.67,h));
  vec2 st=d.xz/(.12+h)*2.4+vec2(clock*.002,0.);
  float cloud=noise(st)*.57+noise(st*2.1)*.26+noise(st*4.3)*.13+noise(st*9.)*.06;
  float cover=smoothstep(.44,.72,cloud)*smoothstep(.0,.14,h);
  vec3 rim=mix(vec3(.66,.76,.87),vec3(1.,.98,.92),smoothstep(.42,.65,cloud));
  c=mix(c,rim*(.16+.84*day)+warm*vec3(.43,.16,.025),cover*.86);
  c+=vec3(.42,.14,.035)*warm*exp(-h*5.);
  c*=mix(vec3(1.),vec3(.72,.91,1.05),day*smoothstep(.06,.54,h));
  float s=max(0.,dot(d,normalize(vec3(-.72,1.,.43))));
  c+=day*vec3(1.,.82,.51)*(.52*pow(s,18.)+.83*pow(s,320.)+step(.99955,s));
  c+=(1.-day)*smoothstep(.998,1.,hash(floor(d.xz/(.12+h)*340.)))*.7;
  float moon=length(d-normalize(vec3(.145,.31,-1.)));
  c+=vec3(.69,.87,1.)*(1.-day)*(1.-.8*cover)*(.23*exp(-moon*9.)+1.-smoothstep(.028,.031,moon));
  if(ruined>.5){
   c=mix(vec3(.69,.225,.087),vec3(.087,.09,.16),smoothstep(.0,.42,h));
   c=mix(c,vec3(.079,.062,.086),smoothstep(.23,.79,cloud)*.96);
   c+=vec3(1.,.41,.17)*(1.-.8*cover)*(.36*exp(-moon*10.)+1.-smoothstep(.045,.048,moon));
   c+=vec3(1.,.29,.06)*exp(-h*14.)*(.14+.16*noise(st*3.));
  }
  gl_FragColor=vec4(c,1.);
 }`;
 const shadowVS=`
 attribute vec3 pos,col;
 attribute float material;
 varying vec3 cutout;
 ${proj}
 void main(){cutout=vec3(col.xy,material);gl_Position=vec4(lightSpace(pos),1.);}`;
 const shadowFS=`
 precision highp float;
 varying vec3 cutout;
 uniform sampler2D leaves;
 void main(){
  if(abs(cutout.z-49.)<.1&&texture2D(leaves,cutout.xy).a<.42)discard;
  float d=gl_FragCoord.z*255.;
  gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);
 }`;
 function program(vs,fs){
  const p=gl.createProgram();
  for(const [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(p,sh);
  }
  ['pos','norm','col','material'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const locations={};
  return {p,loc:key=>locations[key]??=gl.getUniformLocation(p,key)};
 }
 function buffer(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;}
 function useMesh(b){
  gl.bindBuffer(gl.ARRAY_BUFFER,b);
  for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12);}
 }
 function texture(unit,w,h,point=false){
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,point?gl.NEAREST:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,point?gl.NEAREST:gl.LINEAR);
  for(const mode of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,mode,gl.CLAMP_TO_EDGE);
  return tex;
 }
 function mip(unit,tex){
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 }
 async function materials(){
  const max=gl.getParameter(gl.MAX_TEXTURE_SIZE),low=max<4096||navigator.deviceMemory<4;
  const size=low?1024:2048,normal=low?512:1024;
  const layers=[[2,size*2,size*2],[3,2048,2048],[4,normal*4,normal*2]];
  for(const [unit,w,h] of layers)gpu.maps[unit]=texture(unit,w,h);
  gl.activeTexture(gl.TEXTURE0);
  const read=async(path,i)=>{
   const image=new Image();image.src=path;
   try{await image.decode();}catch{
    image.src=path+'?retry=1';
    try{await image.decode();}catch{throw Error('Cannot decode '+path);}
   }
   let source=image;
   const k=i>>1,unit=i%2?4:k<4?2:3,dim=unit===4?normal:unit===2?size:1024;
   if(image.width!==dim){
    const el=document.createElement('canvas');el.width=dim;el.height=dim;el.getContext('2d').drawImage(image,0,0,dim,dim);source=el;
   }
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gpu.maps[unit]);
   gl.texSubImage2D(gl.TEXTURE_2D,0,(k%(unit===4?4:2))*dim,(unit===4?k>>2:(k%4)>>1)*dim,gl.RGBA,gl.UNSIGNED_BYTE,source);
   gl.activeTexture(gl.TEXTURE0);
  };
  await Promise.all(cityFiles.map(read));
  for(const [unit] of layers)mip(unit,gpu.maps[unit]);
  gl.activeTexture(gl.TEXTURE0);state.ready=true;
 }
 // Ground-contact pass. A small quad fades across each footprint. It follows
 // animation positions without rebaking the static sunlight atlas every frame.
 const contactVS=`
 attribute vec3 pos,norm;
 uniform vec3 eye,r,u,f;
 uniform vec2 scale;
 varying vec3 footprint;
 void main(){
  vec3 v=pos-eye;
  float z=dot(v,f);
  gl_Position=vec4(dot(v,r)*scale.x,dot(v,u)*scale.y,z*1.00031-.11,z);
  footprint=norm;
 }`;
 const contactFS=`
 precision mediump float;
 varying vec3 footprint;
 void main(){
  float fade=1.-smoothstep(.08,1.,dot(footprint.xy,footprint.xy));
  gl_FragColor=vec4(.045,.063,.083,footprint.z*fade);
 }`;
 function contacts(uniforms){
  if(raid||survival)return;
  const data=[];
  const stamp=(a,z0,y,rx,rz,angle,alpha)=>{
   const c=Math.cos(angle),s=Math.sin(angle);
   for(const [u,v] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
    data.push(a+c*u*rx-s*v*rz,y+.008,z0+s*u*rx+c*v*rz,u,v,alpha);
   }
  };
  if(!driving&&avatarMode&&mode==='play'&&!cityDefenseArea(x,z)){
   stamp(x,z,briarGround(x,z),.47,.33,yaw,.57/(1+jumpY));
  }
  const shadeCar=(id,a,b,yaw)=>{
   const [width,,length]=fleetSize[id];
   stamp(a,b,-.05,width*.73,length*.67,yaw,.78);
  };
  if(County.air)stamp(x,z,-.022,County.air.id==='heli'?2.1:4.2,4.5,yaw,.43);
  if(driving&&!County.air)shadeCar(Rides.current(),x,z,yaw);
  for(const n of [...streetNPCs,...Patrol.units])if(!n.dead&&Math.hypot(n.x-x,n.z-z)<26)stamp(n.x,n.z,briarGround(n.x,n.z),.44,.32,0,.55);
  for(const q of districtCars){
   if(q.taken)continue;
   const p=trafficPoint(q);
   if(Math.hypot(p.x-x,p.z-z)<45)shadeCar(q.id,p.x,p.z,p.yaw);
  }
  if(!data.length)return;
  uniforms(gpu.contact);
  gl.bindBuffer(gl.ARRAY_BUFFER,gpu.stream);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STREAM_DRAW);
  for(let i=0;i<2;i++)gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES,0,data.length/6);gl.depthMask(true);gl.disable(gl.BLEND);
 }
 // Depth-tested fire and smoke sheets, drawn back to front after the opaque pass.
 const fireVS=`
 attribute vec3 pos,norm;
 uniform vec3 eye,r,u,f;
 uniform vec2 scale;
 varying vec3 uv;
 void main(){
  vec3 v=pos-eye;
  float depth=dot(v,f);
  gl_Position=vec4(dot(v,r)*scale.x,dot(v,u)*scale.y,depth*1.00031-.11,depth);
  uv=norm;
 }`;
 const fireFS=`
 precision highp float;
 uniform float clock;
 varying vec3 uv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(13.731,87.91)))*18347.35);}
 float noise(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
 }
 void main(){
  float y=uv.y,x=uv.x,tm=clock+uv.z;
  x-=y*.19+sin(y*3.-tm*2.)*.069;
  vec2 q=vec2(x*2.7+uv.z,y*2.1-tm*2.45);
  float plume=.57*noise(q)+.29*noise(q*2.21)+.14*noise(q*5.18);
  float d=abs(x+.32*(plume-.5));
  float flame=1.06-y*.79-d*1.48+(plume-.52)*1.24;
  float alpha=smoothstep(.07,.29,flame)*(1.-smoothstep(1.46,1.88,y));
  float smoke=(1.-smoothstep(.08,.64+.22*y,d))*smoothstep(.22,.73,plume)*smoothstep(.16,.96,y)*(1.-smoothstep(1.55,3.92,y));
  vec3 ember=mix(vec3(1.,.14,.012),vec3(1.,.74,.12),smoothstep(.22,.69,flame));
  ember=mix(ember,vec3(1.,.98,.71),smoothstep(.7,1.04,flame));
  float halo=max(0.,1.-length(vec2(x*.91,y-.31)));
  float opacity=max(alpha,max(.67*smoke,halo*halo*.43));
  vec3 col=mix(vec3(.11,.089,.094),vec3(1.,.24,.02),halo*halo);
  opacity*=1.-smoothstep(1.23,1.5,abs(uv.x));
  gl_FragColor=vec4(mix(col,ember,alpha),opacity);
 }`;
 function fires(eye,r,u,f,sx,sy){
  const vertices=[],sh=gpu.fire;
  const sorted=Blackout.fires.map(([a,b,h])=>[a,b,h,Math.hypot(a-eye[0],b-eye[2])]).sort((a,b)=>b[3]-a[3]);
  for(const [a,b,h,d] of sorted){
   if(d>72||d<.48)continue;
   for(const i of [0,1,2,0,2,3]){
    const dx=i===1||i===2?1.5:-1.5,y=i>=2?4:0;
    vertices.push(a+dx*r[0]*h,.13+y*h,b+dx*r[2]*h,dx,y,a*.19+b*.073);
   }
  }
  if(!vertices.length)return;
  gl.useProgram(sh.p);
  for(const [key,v] of Object.entries({eye,r,u,f}))gl.uniform3fv(sh.loc(key),v);
  gl.uniform2f(sh.loc('scale'),sx,sy);gl.uniform1f(sh.loc('clock'),t);
  gl.bindBuffer(gl.ARRAY_BUFFER,gpu.stream);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STREAM_DRAW);
  for(let i=0;i<2;i++)gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);
  gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,vertices.length/6);
  gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);
  gl.useProgram(prog);bind(vbo);
 }
 // Build one mipmapped cutout atlas at startup, shared across both modes.
 function foliage(){
  const el=document.createElement('canvas');el.width=1024;el.height=512;
  const ctx=el.getContext('2d');
  let seed=1782;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function twig(x,y,u,v,w){
   ctx.lineWidth=w;ctx.strokeStyle='#463d2a';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  }
  function leaf(x,y,r,angle,pine,light){
   const k=light*(.58+rand()*.53);
   ctx.fillStyle='rgb('+[pine?43:72,pine?82:106,pine?59:50].map(c=>Math.round(c*k)).join(',')+')';
   ctx.beginPath();ctx.ellipse(x,y,r,(pine?.22:.48)*r,angle,0,Math.PI*2);ctx.fill();
  }
  // Grow dense sprays from the inside out with highlights on the top leaves.
  for(let i=0;i<73;i++){
   const a=i*2.4,r=(161+23*Math.sin(a*5))*Math.sqrt(rand()),x=256+r*Math.cos(a),y=258+r*Math.sin(a);
   twig(256,314,x,y,2);
   for(let j=0;j<56;j++){
    const b=rand()*6.28,q=rand()*53;
    leaf(x+Math.cos(b)*q,y+Math.sin(b)*q,5+rand()*8,b+.4,false,.68+.59*(1-y/512)+j*.002);
   }
  }
  twig(768,498,768,16,7);
  for(let i=0;i<105;i++){
   const h=i/105,y=420-h*401,side=i%2?1:-1;
   const span=side*(.46+rand()*.54)*(204*(1-h)+9);
   const rise=(.18+rand()*.23)*Math.abs(span);
   twig(768,y,768+span,y+rise,4-3*h);
   for(let j=0;j<Math.abs(span)*1.8;j++){
    const f=rand(),x=768+span*f,v=y+rise*f;
    leaf(x,v+(rand()-.46)*(.18*Math.abs(span)*(1-f)+9),6+rand()*11,side*(rand()*1.9-.48),true,.71+h*.46+f*.27);
   }
  }
  const tex=texture(7,1024,512);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,el);
  mip(7,tex);gl.activeTexture(gl.TEXTURE0);
  return tex;
 }
 function init(){
  if(gpu)return;
  const grad=gl.getExtension('EXT_shader_texture_lod')&&gl.getExtension('OES_standard_derivatives');
  const ext=grad?'#extension GL_EXT_shader_texture_lod : enable\n#extension GL_OES_standard_derivatives : enable\n#define ATLAS_GRAD\n':'';
  gpu={fire:program(fireVS,fireFS),contact:program(contactVS,contactFS),stream:gl.createBuffer(),main:program(vertex,ext+fragment),sky:program(skyVS,skyFS),depth:program(shadowVS,shadowFS),
   tri:buffer(new Float32Array([-1,-1,3,-1,-1,3])),maps:{}};
  const g=gpu;
  g.maps[7]=foliage();
  gl.useProgram(g.depth.p);gl.uniform1i(g.depth.loc('leaves'),7);
  g.maps[5]=texture(5,2048,2048);
  g.maps[6]=texture(6,2048,2048,true);
  g.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,g.fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,g.maps[6],0);
  const dep=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,dep);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,2048,2048);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dep);
  state.shadows=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  materials().catch(e=>{state.errors.push(e.message);console.error(e);});
  gl.useProgram(g.main.p);
  ['baseA','baseB','normals','lettering','shadeMap','leaves'].forEach((name,i)=>gl.uniform1i(g.main.loc(name),i+2));
  gl.useProgram(prog);gl.activeTexture(gl.TEXTURE0);
 }
 function label(text,fg,bg){
  const key=[text,fg,bg].join('|');
  let i=signs.indexOf(key);
  if(i<0){
   i=signs.push(key)-1;
   if(i>=105)throw Error('Sign atlas capacity exceeded');
   const ctx=labelCanvas.getContext('2d'),x=(i%5)*400,y=Math.floor(i/5)*96;
   ctx.fillStyle=bg;ctx.fillRect(x,y,400,96);
   ctx.fillStyle=fg;ctx.font='bold 52px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
   if(text.startsWith('CORSONES')){
    ctx.save();ctx.translate(x+44,y+48);ctx.scale(.48,.85);
    ctx.strokeStyle=fg;ctx.lineWidth=6;
    for(const dx of [-10,10]){ctx.beginPath();ctx.arc(dx,0,34,.65,Math.PI*2-.65);ctx.stroke();}
    ctx.fillRect(-1,-44,2,88);ctx.restore();
    ctx.fillText(text,x+229,y+49,296);
   }else ctx.fillText(text,x+200,y+49,372);
  }
  return [((i%5)*400+5)/2048,(Math.floor(i/5)*96+5)/2048,390/2048,86/2048];
 }
 function bake(){
  const glv=gl.getParameter(gl.VIEWPORT);
  if(state.shadows){
   gl.bindFramebuffer(gl.FRAMEBUFFER,gpu.fbo);gl.viewport(0,0,2048,2048);
   gl.clearColor(1,1,1,1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
   gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,gpu.maps[7]);
   gl.useProgram(gpu.depth.p);gl.disable(gl.CULL_FACE);useMesh(scene.mesh);
   gl.drawArrays(gl.TRIANGLES,0,state.vertices);
   gl.enable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(...glv);
  }
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,gpu.maps[5]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,labelCanvas);
  mip(5,gpu.maps[5]);gl.activeTexture(gl.TEXTURE0);gl.useProgram(prog);bind(vbo);
 }
 function attach(){
  init();
  const key=JSON.stringify([!!survival?.city,cityState().lots,renovated('wing'),renovated('sign'),living().frontLevels]);
  if(scene?.key!==key){
   const prev=V,previousSol=sol;V=[];sol=[];signs=[];
   labelCanvas=document.createElement('canvas');labelCanvas.width=labelCanvas.height=2048;
   const ranges=[];
   function batch(cx,cz,radius,fn){
    const first=V.length/10;fn();
    if(V.length===first*10)return;
    // Include overhangs and foliage outside the nominal parcel.
    let l=Infinity,b=Infinity,n=Infinity,r=-Infinity,h=-Infinity,s=-Infinity;
    for(let i=first*10;i<V.length;i+=10){
     l=Math.min(l,V[i]);r=Math.max(r,V[i]);
     b=Math.min(b,V[i+1]);h=Math.max(h,V[i+1]);
     n=Math.min(n,V[i+2]);s=Math.max(s,V[i+2]);
    }
    ranges.push({x:(l+r)/2,y:(b+h)/2,z:(n+s)/2,w:(r-l)/2+.2,h:(h-b)/2+.2,d:(s-n)/2+.2,first,count:V.length/10-first});
   }
   buildBriar(batch);
   state.vertices=V.length/10;
   if(scene)gl.deleteBuffer(scene.mesh);
   scene={key,mesh:buffer(new Float32Array(V)),sol,ranges};V=prev;sol=previousSol;
   bake();labelCanvas=null;
  }
  sol.push(...scene.sol);
 }
 let streetLights;
 function draw(eye,r,u,f,sx,sy,light){
  const day=clamp((light.light[1]-.18)/.72,0,1);
  function uniforms(sh){
   gl.useProgram(sh.p);
   gl.uniform1f(sh.loc('ruined'),survival?.city?1:0);
   if(survival?.city&&sh===gpu.main){
    const distance=p=>(p[0]-eye[0])**2+(p[1]-eye[2])**2;
    const lights=Blackout.fires.slice().sort((a,b)=>distance(a)-distance(b)).slice(0,4);
    gl.uniform3fv(sh.loc('burn[0]'),lights.flat());
   }
   for(const [name,value] of Object.entries({eye,r,u,f,sky:light.sky}))gl.uniform3fv(sh.loc(name),value);
   gl.uniform2f(sh.loc('scale'),sx,sy);gl.uniform1f(sh.loc('day'),day);gl.uniform1f(sh.loc('warm'),1-Math.abs(2*day-1));gl.uniform1f(sh.loc('clock'),t);
  }
  const sh=gpu.main;uniforms(sh);
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,gpu.maps[7]);
  if(day<.98||survival?.city){
   const distance=p=>(p[0]-eye[0]-f[0]*6)**2+(p[1]-eye[2]-f[2]*6)**2;
   streetLights??=Briar.blocks.flatMap(b=>[[b.l+.45,b.f+.45],[b.r-.45,b.k-.45]]);
   const nearest=streetLights.slice().sort((a,b)=>distance(a)-distance(b)).slice(0,4);
   gl.uniform2fv(sh.loc('lamps[0]'),nearest.flat());
   const id=driving&&!County.air&&Rides.current();
   if(id&&id!=='bike'){
    const [width,,length]=fleetSize[id];
    gl.uniform4f(sh.loc('car'),x,z,Math.sin(yaw),-Math.cos(yaw));
    gl.uniform3f(sh.loc('beam'),length*.5,width*.31,Handling.braking()?.85:.24);
   }else gl.uniform3f(sh.loc('beam'),0,0,0);
  }
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,gpu.maps[6]);gl.activeTexture(gl.TEXTURE0);
  gl.uniform1f(sh.loc('loaded'),state.ready?1:0);gl.uniform1f(sh.loc('shadeReady'),state.shadows?1:0);
  useMesh(scene.mesh);
  const visible=viewBounds(eye,r,u,f,sx,sy);
  for(const b of scene.ranges){
   if(!visible(b.x,b.y,b.z,b.w,b.h,b.d))continue;
   gl.drawArrays(gl.TRIANGLES,b.first,b.count);
  }
  contacts(uniforms);
  uniforms(gpu.sky);gl.bindBuffer(gl.ARRAY_BUFFER,gpu.tri);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
  gl.useProgram(prog);bind(vbo);
 }
 return {label,state,attach,draw,fires};
})();
