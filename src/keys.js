'use strict';
// The land outline is shared by the bridge railings, water collision and charts.
const CoralKeys=(()=>{
 const islands=[
  {id:'mangrove',name:'Mangrove Marina',l:-166,f:100,k:148,tint:'#59bcb1'},
  {id:'beacon',name:'Beacon Key',l:-30,f:168,k:216,tint:'#ef987c'},
  {id:'conch',name:'Conch Point',l:-180,f:242,k:316,tint:'#efc467'}
 ];
 const sites=Object.fromEntries(islands.map(p=>[p.id,{id:p.id,name:p.name,x:34,z:(p.f+p.k)/2,road:(p.f+p.k)/2}]));
 sites.wrecker={id:'wrecker',name:'Wrecker Cay',x:-50,z:186,road:192,parkX:-49,service:'Repairs'};
 sites.strip={id:'strip',name:'Conch Airstrip',service:'Aircraft',x:-9,z:278,road:278};
 const caches={
  nets:{id:'nets',name:'Mangrove net shed',x:-3,z:117,road:124},
  lantern:{id:'lantern',name:'Beacon lighthouse',x:-23.75,z:185,road:192},
  apron:{id:'apron',name:'Conch cargo apron',x:-20,z:267,road:279}
 };
 const cream='#f4edcf',deep='#234855',light='#86fff0';
 const coves=[
  {id:'lime',name:'Lime Shack',x:-89,z:119,road:124,parkX:-89,tint:'#18a694',food:'Key lime pie'},
  {id:'reef',name:'Reef Grill',x:-98,z:187,road:192,parkX:-98,tint:'#ed775a',food:'Fish tacos'},
  {id:'sun',name:'Sunrise Cafe',x:-108,z:274,road:279,parkX:-108,tint:'#f2ae42',food:'Mango ice'}
 ];
 for(const p of coves)sites[p.id]={...p,service:'Beach food'};
 const west={id:'yard',l:-166,f:168,k:216};
 const shores=[...islands,west];
 // Footpaths end at the strand. Vehicles may cross the surf line.
 function strand(a,b,w,d){boundary(a,b,w,d);sol.at(-1).strand=true;}
 function depth(a,b){
  if(b<94||a>39&&b>320)return 0;
  if(Math.abs(a-18)<5.2&&b<=316||a>=-41&&a<=-30&&Math.abs(b-192)<4.15)return 0;
  let near=Infinity;
  for(const p of shores){
   const r=p===west?-41:36;
   near=Math.min(near,Math.hypot(Math.max(p.l-a,0,a-r),Math.max(p.f-b,0,b-p.k)));
  }
  return near;
 }
 function parasol(a,b,c){
  boundary(a,b,.18,.18);
  box(a,1.22,b,.084,2.5,.084,cream,4);
  const edge=(i,r,y)=>[a+r*Math.cos(i*Math.PI/6),y,b+r*Math.sin(i*Math.PI/6)];
  for(let i=0;i<12;i++){
   const u=edge(i,1.82,2.02),v=edge(i+1,1.82,2.02),tone=i%2?cream:c;
   atlasTri([a,2.7,b],v,u,tone,40);atlasTri([a,2.69,b],u,v,tone,40);
   atlasTri(u,v,edge(i+.5,1.78,1.84),tone,40);
  }
  for(const s of [-1,1]){
   const X=a+s*.87;
   box(X,.31,b,.69,.11,1.42,cream,40,true);
   for(const j of [-1,1]){
    box(X,.13,b+j*.54,.58,.32,.08,'#a97a53',34);
    atlasBeam([X+j*.33,.31,b-.64],[X+j*.33,1.05,b-1.13],.07,cream,4);
   }
   for(let k=-2;k<=2;k++){
    const l=X+k*.12-.06,r=l+.12;
    atlasQuad([l,.37,b+.64],[r,.37,b+.64],[r,.37,b-.61],[l,.37,b-.61],k%2?cream:c,40);
    atlasQuad([l,.37,b-.61],[r,.37,b-.61],[r,1.05,b-1.13],[l,1.05,b-1.13],k%2?cream:c,40);
   }
  }
 }
 function boards(a,b){
  for(let i=-1;i<=1;i++){
   const X=a+i*.68,shade=['#f37560','#eab631','#31b9b4'][i+1];
   const pt=(h,s)=>[X+s*.31*Math.sin(Math.PI*h)**.6+i*h*.14,h*2.37,b-h*.31];
   for(let j=0;j<8;j++){
    const u=j/8,v=(j+1)/8;
    atlasQuad(pt(u,-1),pt(u,1),pt(v,1),pt(v,-1),j===2||j===5?cream:shade,40);
   }
   atlasBeam(pt(.04,0),pt(.97,0),.027,cream,4);
  }
  boundary(a,b-.15,2.14,.37);
 }
 // Rigging and sailcloth outside the playable shipping channel. Each hull
 // has its own batch so a view down the main road can cull the fleet.
 function regatta(batch){
  const ruined=!!survival?.city;
  for(const [i,b] of [109,135,178,201,255,291].entries())for(const side of [-1,1]){
   const a=side<0?(i>3?-192:-179)-i%2*7:76+i%2*8;
   batch(a,b,14,()=>{
    const tint=ruined?'#884635':['#fc765c','#ffbf44','#15b2af'][i%3];
    const rot=i*1.3+.42,heel=ruined?.76+i%2*.48:.08;
    const P=(u,h,v)=>{
     const k=u*Math.cos(heel)+h*Math.sin(heel);
     return [a+k*Math.cos(rot)+v*Math.sin(rot),h*Math.cos(heel)-u*Math.sin(heel)-(ruined?.83:0),b+v*Math.cos(rot)-k*Math.sin(rot)];
    };
    const cloth=(A,B,C,col)=>{atlasTri(A,B,C,col,40);atlasTri(C,B,A,col,40);};
    const span=(j,h)=>P(Math.cos(j*Math.PI/6)*(1.1+h*.28),h,Math.sin(j*Math.PI/6)*(4.5+h*.63));
    for(let j=0;j<12;j++){
     for(const [low,high,col] of [[-.72,.1,tint],[.1,.62,ruined?'#64514a':cream]]){
      atlasQuad(span(j,low),span(j,high),span(j+1,high),span(j+1,low),col,40);
     }
     atlasTri(P(0,.62,0),span(j+1,.62),span(j,.62),'#956d4b',34);
    }
    atlasBeam(P(0,.55,0),P(0,10,0),.13,deep,4);
    for(const s of [-1,1]){
     const tipHeight=s<0?9.6:7.8,tip=P(0,tipHeight,s*.1),foot=P(0,1.7,s*.1);
     const edge=h=>P(0,1.7+h*(tipHeight-1.7),s*(3.4-h*3.3));
     atlasBeam(tip,P(0,.55,4.6*s),.037,deep,4);
     for(let k=0;k<4;k++){
      if(ruined&&(i+k)%3===1)continue;
      cloth(foot,edge(k/4),edge((k+1)/4),k===1?tint:ruined?'#827368':cream);
     }
    }
   });
  }
 }
 function lifeRing(a,y,b){
  const pt=j=>[a+Math.cos(j*Math.PI/8)*.38,y+Math.sin(j*Math.PI/8)*.38,b];
  for(let j=0;j<16;j++)atlasBeam(pt(j),pt(j+1),.14,j%4?'#fa572e':cream,40);
 }
 function counter(a,b,i){
  if(survival?.city){
   box(a,1.63,b-6.83,4.82,1.03,.1,'#5d544e',34);
   for(const s of [-1,1]){
    atlasBeam([a-2.2,1.67+s*.42,b-6.71],[a+2.2,1.67-s*.42,b-6.71],.12,'#f7b33f',40);
    box(a+s*1.69,1.43,b-6,.82,.49,.61,'#464f41',4);
    box(a+s*1.69,1.63,b-6,.87,.11,.65,'#272e29',4);
    box(a+s*1.69,1.39,b-5.68,.39,.08,.02,cream,40);
    box(a+s*1.69,1.39,b-5.68,.08,.32,.02,cream,40);
   }
   box(a,1.69,b-6.61,1.6,.59,.08,'#291e19',4);
   atlasText('EVAC',a,1.69,b-6.56,.081,'#ff8247');
   return;
  }
  for(let j=-4;j<=4;j++){
   const X=a+j*.29;
   atlasLathe(X,b-5.98,[[1.17,.08],[1.39,.108],[1.41,0]],j%2?'#fe9454':'#7ba945',40,7);
   atlasBeam([X,1.4,b-5.98],[X+.07,1.6,b-5.98],.024,cream,40);
  }
  for(const s of [-1,1]){
   const X=a+s*1.86;
   box(X,1.235,b-6,.86,.12,.56,'#bc8356',34);
   for(let j=0;j<6;j++)atlasLathe(X+(j%3-1)*.24,b-6+(j>2?.12:-.12),[[1.29,.06],[1.37,.111],[1.47,.04],[1.48,0]],['#aacc42','#ff7646','#ffc238'][i],40,6);
  }
 }
 function village(batch,flat,p,i){
  const b=p.road,a=p.x,c=p.tint;
  batch(a,b,110,()=>{
   const right=i===1?-56:-24;
   flat((right-151)/2,b,right+151,7,-.045,'#aa9985',31);
   for(const s of [-1,1])flat((right-151)/2,b+s*3.14,right+151,.11,-.029,cream);
   for(let j=-146;j<right;j+=12)flat(j,b,3,.13,-.026,'#fff2bd');
   for(const s of [-1,1])flat(a+s*23,b,6.6,i===2?47:29,-.046,'#d3b78f',31);
  });
  const colors=['#78c7bc','#ff9984','#9fc5de','#f6d38d','#eca5b9'];
  for(const s of [-1,1])for(const j of [-3,-1,0,1,3]){
   const X=a+j*12;
   if(X> -61&&i===1||j===0&&s<0)continue;
   batch(X,b+s*10,12,()=>{
    cottage(X,b+s*10,colors[(j+5+i+(s>0?2:0))%5]);
    palm(X-4.79,b+s*7.2,4.7+Math.sin(X));
    for(const u of [-2,2])canopy(X+u,.55,b+s*5.64,1.84,1.3,X,.96);
    for(let k=0;k<4;k++)box(X-1.66+k*.38,.83,b+s*5.44,.16,.16,.17,k%2?'#ff7167':'#f9b743',40);
   });
  }
  batch(a,b,18,()=>{
   cottage(a,b-10,c);
   const f=BriarArt.siteFrame(a,b-7,0);
   f.block(0,2.77,1.48,5.64,.96,.14,deep);
   f.sign(survival?.city?'QUARANTINE':p.name,0,2.77,1.56,5.38,.87,cream,deep);
   for(let j=-6;j<=6;j++)if(!survival?.city||j%4!==0)f.block(j*.44,2.32,1.02,.44,.13,1.66,j%2?cream:c);
   f.block(0,.52,1.04,4.68,1.1,.68,c,40,true);
   f.block(0,1.12,1.04,4.96,.12,.82,cream,34);
   counter(a,b,i);
   boards(a+4.4,b-5.45);
   for(const s of [-1,1])palm(a+s*6,b-5.4,5.2);
   for(let j=-6;j<6;j++){
    const bulb=k=>[a+k,3.9+.025*k*k,b-5.2];
    atlasBeam(bulb(j),bulb(j+1),.028,deep,4);
    box(...bulb(j),.14,.2,.14,survival?.city?(j%4?deep:'#ff473a'):j%2?'#ffde8c':'#fff4cf',6);
   }
  });
  // A raised watch stand faces the water beyond the village.
  batch(-151,b,20,()=>{
   const u=-151,v=b+10;
   for(const l of [-1,1])for(const k of [-1,1])box(u+1.4*l,.91,v+1.38*k,.19,1.96,.19,cream,40,true);
   box(u,1.92,v,3.7,.18,3.7,'#c2946a',34);
   box(u,2.58,v,3,1.25,2.76,c,51);
   box(u,3.56,v,2.91,.76,2.67,deep,42);
   for(const l of [-1,1])for(const k of [-1,1])box(u+1.43*l,3.58,v+1.31*k,.14,.9,.14,cream,40);
   box(u,4,v,3.64,.16,3.42,cream,40);
   box(u,4.18,v,3.5,.2,3.3,'#f56853',40);
   for(let j=0;j<7;j++)box(u,.13+j*.27,v-3.93+j*.34,1.34,.21,.39,cream,34,true);
   for(const l of [-1,1])atlasBeam([u+l*.76,.9,v-4.05],[u+l*.76,2.8,v-1.48],.09,cream,40);
   box(u,2.6,v+1.41,.22,.83,.07,cream,40);box(u,2.6,v+1.41,.82,.22,.07,cream,40);
   lifeRing(u+1,2.61,v-1.49);
   box(u,5,v,.075,1.6,.075,cream,40);
   atlasTri([u,5.8,v],[u+1.33,5.5,v],[u,5.1,v],'#f16352',40);
  });
  for(const s of [-1,1])for(let j=0;j<5;j++){
   let X=-150+j*19+i*2;
   if(Math.abs(Math.abs(X-a)-23)<6)X-=9;
   const Z=b+s*(i===2?29:18);
   batch(X,Z,10,()=>{
    parasol(X,Z,colors[(i+j)%5]);palm(X+4,Z+s*1.5,4+j%3);
    canopy(X+4,.52,Z,2.4,1.5,j,.93);
    flat(X-3,Z,1.08,2.2,-.041,j%2?'#f08476':'#5dc3bc');
   });
  }
 }
 function palm(a,b,h){
  const tip=[a+.58,h,b+.22];
  atlasBeam([a,0,b],tip,.24,'#957050',34);boundary(a,b,.55,.55);
  for(let i=0;i<11;i++){
   const u=Math.cos(i*2.4),v=Math.sin(i*2.4),r=2.2+i%3*.42;
   const blade=(f,w)=>[tip[0]+r*f*u+v*w,h+Math.sin(f*3.14)*(.6+i%2*.48)-f*f*(i%3*.55+.28)-Math.abs(w)*.54,tip[2]+r*f*v-u*w];
   for(const side of [-1,1])for(let j=0;j<7;j++){
    const f=j/7,g=(j+1)/7,l=side*(.12+.37*Math.sin(f*3.14))*(1-f*.5);
    const shade=['#539537','#65a940','#397a39','#80ac47'][(j+i)%4];
    const A=blade(f,0),B=blade(g,0),C=blade(g+.055,l*.81),D=blade(f+.098,l);
    atlasQuad(A,B,C,D,shade,40);atlasQuad(D,C,B,A,shade,40);
   }
  }
  for(let j=0;j<3;j++)atlasLathe(tip[0]+Math.sin(j*2)*.22,tip[2]+Math.cos(j*2)*.22,[[h-.4,.08],[h-.21,.19],[h,.09]],'#9c853e',40,6);
 }
 function cottage(a,b,c){
  box(a,1.74,b,7,3.48,6,c,51,true);
  for(const s of [-1,1]){
   for(const v of [-1,1])box(a+s*3.49,1.74,b+v*3,.15,3.51,.15,cream,40);
   box(a+s*3.58,1.75,b,.09,1.59,2.3,deep,42);
   for(const v of [-1,1])box(a+s*3.61,1.74,b+v*1.28,.11,1.74,.37,c,51);
  }
  for(const s of [-1,1]){
   const Z=b+s*3;
   const ruined=!!survival?.city;
   if(ruined){
    for(const j of [-1,1])atlasBeam([a-.78,1.2+j*.52,Z+s*.17],[a+.78,1.2-j*.52,Z+s*.17],.16,'#997250',34);
   }else{
    box(a+.43,1.05,Z+s*.17,.12,.15,.09,'#efbf59',4);
    box(a,2.6,Z+s*.13,.29,.38,.21,'#68432c',4);
    box(a,2.6,Z+s*.26,.2,.27,.06,'#ffda84',6);
   }
   for(const X of [a-2.16,a+2.16]){
    box(X,1.7,Z+s*.05,1.76,1.61,.14,cream,35);
    box(X,1.7,Z+s*.14,1.57,1.4,.08,deep,42);
    box(X,1.7,Z+s*.19,.07,1.43,.07,cream);
    box(X,1.7,Z+s*.19,1.57,.07,.07,cream);
    if(ruined){
     for(let j=0;j<2;j++){
      const dy=Math.sin(X+s+j*2)*.29;
      atlasBeam([X-.98,1.31+j*.71+dy,Z+s*.32],[X+.98,1.31+j*.71-dy,Z+s*.32],.19,j?'#855737':'#ad855f',34);
     }
    }else if(Math.sin(X+b*s)>0){
     for(const l of [-1,1])box(X+l*.58,1.7,Z+s*.188,.33,1.38,.01,'#f9d5af',40);
     box(X,.83,Z+s*.22,1.78,.18,.32,'#956147',34);
     for(let j=-2;j<=2;j++)box(X+j*.32,1+.03*(j%2),Z+s*.29,.24,.15,.18,j%2?'#558348':'#fc785b',40);
    }
    for(const side of [-1,1])box(X+side*1.02,1.68,Z+s*.12,.32,1.61,.14,'#27675e',51);
   }
   box(a,1.15,Z+s*.06,1.28,2.3,.14,deep,34);
   for(const j of [-3,3])box(a+j,1.55,Z+s*.95,.16,3.1,.16,cream,35,true);
   box(a,3.04,Z+s*.54,7.5,.18,1.5,cream,35);
   atlasQuad([a-4,3.44,b+3.6*s],[a-4,4.83,b],[a+4,4.83,b],[a+4,3.44,b+3.6*s],cream,46);
   atlasTri([a+s*3.5,3.44,b-3.6],[a+s*3.5,4.83,b],[a+s*3.5,3.44,b+3.6],c,32);
  }
 }
 // The yard road continues straight across Beacon's west shore.
 function salvage(batch,flat){
  batch(-45,192,33,()=>{
   box(-103.5,-.58,192,125,1,48,'#efd6a4',52);
   flat(-50,192,16,30,-.064,'#918779',31);
   flat(-49,192,16,7,-.047,'#62676a',30);
   box(-35.5,-.44,192,11,.76,8.4,'#957050',34);
   for(let n=0;n<31;n++)box(-30.18-n*.355,-.067,192,.34,.07,8.3,n%3?'#b29070':'#997452',34);
   strand(-166,192,.18,48);
   for(const s of [-1,1]){
    strand(-103.5,192+s*24,125,.18);
    strand(-41,192+s*14,.18,20);
    box(-35.5,.32,192+s*4.1,11,.74,.2,cream,35,true);
    for(let j=0;j<=5;j++){
     const a=-30.25-j*2.1;
     box(a,-.08,192+s*4.1,.31,2.08,.31,deep,34);
     box(a,1,192+s*4.1,.32,.12,.32,'#ffd385',6);
    }
    palm(-56,192+s*12,5);
    palm(-44,192+s*13,4.5);
    for(let j=0;j<7;j++)box(-57+j*2,-.13,192+s*15.8,1.6,.6,.82,'#bcab8a',35,true);
   }
   // Open service shed, twin lift columns and a suspended work light.
   for(const a of [-54,-46])for(const b of [180,187])box(a,1.95,b,.36,3.9,.36,deep,4,true);
   box(-50,3.97,183.5,9,.28,8.3,'#b44732',46);
   box(-50,1.9,180,8,3.8,.25,'#72a6a4',32,true);
   box(-50,3.6,187.6,8.65,1,.24,deep,4);
   atlasText('WRECKER CAY',-50,3.59,187.74,.135,'#ffdc88');
   box(-50,3.72,184,3,.12,.34,light,6);
   for(const s of [-1,1]){
    box(-50+s*1.9,1.35,184,.4,2.7,.48,'#eeab31',4,true);
    box(-50+s*1.45,.17,184,1.18,.34,.48,deep,4,true);
   }
   box(-50,.58,181,4,1.16,1,'#c3513e',4,true);
   for(let i=0;i<4;i++)box(-50,.3+i*.23,181.52,3.5,.05,.07,cream);
   for(let i=0;i<3;i++){
    const a=-54+i*4;
    box(a,1.25,201,3.3,2.5,7,['#338082','#c67a44','#46657c'][i],46,true);
    for(const s of [-1,1])box(a+s*.84,1.25,197.44,.09,2.28,.1,cream,4);
   }
  });
 }
 // Stilt depot outside the shipping lane. The transfer berth faces west.
 const station={x:60,z:305,berth:[50,305],width:11,length:14};
 function depot(batch){
  const {x:a,z:b,width:w,length:d}=station;
  batch(a,b,80,()=>{
   for(const i of [-1,1])for(const j of [-1,0,1]){
    const u=a+4.9*i,v=b+6.4*j;
    box(u,.35,v,.5,3.1,.5,deep,34);
    box(u,2,v,.56,.2,.56,light,6);
   }
   box(a,.6,b,w,.54,d,'#926648',34);
   box(a+1,2.6,b+1,6,3.46,8,'#cd5942',32);
   for(const s of [-1,1]){
    box(a+1,2.85,b+1+4.06*s,4.9,1.28,.14,cream,4);
    box(a+1,2.85,b+1+4.16*s,4.68,1.07,.1,deep,42);
    box(a-2.08,2.85,b+1+s*2,.16,1.18,2.44,deep,42);
    box(a-5.45,1.16,b+s*3,.37,.58,2,'#1e292d',4);
    box(a-5.45,1.5,b+s*3,.37,.14,2,'#ffcb58',6);
   }
   box(a+1,4.44,b+1,7,.35,9,cream,46);
   for(const j of [-1,1])box(a+1,5.18,b+1+j*4.42,6,1.31,.2,deep,4);
   atlasText('PELICAN',a+1,5.2,b+5.55,.19,light);
   for(const u of [a-3.5,a-1.8,a-.1])box(u,1.58,b-5,1.53,1.42,1.66,'#cc954c',34);
   box(a+3,7,b+2,.22,5,.22,deep,4);
   for(let i=0;i<4;i++)box(a+3,7+i*.63,b+2,2-i*.28,.09,.12,cream,4);
   box(a+3,9.55,b+2,.43,.43,.43,'#ff6147',6);
  });
 }
 function build(batch,flat){
  regatta(batch);depot(batch);
  salvage(batch,flat);
  coves.forEach((p,i)=>village(batch,flat,p,i));
  for(const p of Object.values(caches))batch(p.x,p.z,16,()=>{
   const a=p.x+1.75,b=p.z;
   // The stolen case sits on a solid pallet alongside the approach.
   box(a,.52,b,1.44,1.04,1.28,'#865636',34,true);
   for(let i=-3;i<=3;i++)box(a+i*.212,1.10,b,.192,.12,1.38,'#bf925f',34);
   for(const s of [-1,1]){
    box(a,.55,b+s*.65,1.44,.2,.05,'#ffc763',4);
    box(a+s*.58,.55,b,.09,1.1,1.35,deep,4);
   }
   if(p.id==='nets'){
    for(const u of [-5.7,-1.3])box(u,1.5,115.6,.2,3,.2,deep,4,true);
    for(let i=0;i<9;i++)box(-5.7+i*.55,3,117,.55,.16,3.6,i%2?cream:'#268984',35);
    for(let j=0;j<6;j++)atlasBeam([-5.6+j*.55,2.8,115.6],[-4.7+j*.55,.3,115.6],.045,cream,35);
   }
   if(p.id==='apron'){
    flat(-20,267,6,8,-.04,deep,30);
    for(const s of [-1,1])flat(-20+s*2.7,267,.14,7.7,-.022,'#ffd57c',40);
   }
  });
  batch(0,200,300,()=>{
   flat(-55,250,840,340,-.32,'#168595',48);
   flat(-267,-120,414,400,-.32,'#168595',48);
   for(const p of shores)for(const s of [-1,1]){
    const edge=s>0?p.k:p.f;
    let prev;
    for(let X=p.l;X<=(p===west?-42:12);X+=2){
     const v=edge+s*(.81+.42*Math.sin(X*.33)+.28*Math.cos(X*.72));
     const row=[[X,-.083,edge],[X,-.29,v],[X,-.308,v+s*1.5]];
     if(prev){
      atlasQuad(prev[0],row[0],row[1],prev[1],'#d6b784',52);
      atlasQuad(prev[1],row[1],row[2],prev[2],'#aafff2',56);
     }
     prev=row;
    }
   }
   flat(18,198,7.6,236,-.046,'#62676a',30);
   for(let j=81;j<314;j+=4)flat(18,j,.11,2,-.029,cream,40);
   for(const s of [-1,1])flat(18+s*3.42,198,.12,236,-.027,cream,40);
   let end=80;
   for(const p of islands){
    const mid=(end+p.f)/2,d=p.f-end;
    for(const s of [-1,1]){
     const a=18+s*4.46;
     box(a,-.29,mid,1.32,.52,d,cream,35);
     box(a+s*.56,.4,mid,.19,.86,d,cream,35,true);
     for(let j=end+2;j<p.f;j+=5){
      box(a+s*.56,.9,j,.24,.17,.24,light,6);
      box(a,-.82,j,.55,1,.7,deep,35);
     }
    }
    end=p.k;
   }
  });
  for(const [i,p] of islands.entries())batch(4,sites[p.id].z,55,()=>{
   const b=sites[p.id].z,w=36-p.l,d=p.k-p.f,a=36-w/2;
   box(a,-.58,b,w,1,d,'#f5deb3',52);
   // Low sand spits and a reef skirt taper to the water outside the walkable edge.
   const step=Math.ceil(d/2);
   for(const s of [-1,1]){
    let last;
    for(let j=0;j<=step;j++){
     const Z=p.f+d*j/step,u=a+w*s/2;
     const r=1.4+.52*Math.sin(j*.7+i)+.55*Math.sin(j*.37+i*3);
     const shore=[[u,-.09,Z],[u+s*r,-.61,Z],[u+s*(r+2),-.67,Z]];
     if(last){
      atlasQuad(last[0],last[1],shore[1],shore[0],'#e5c080',35);
      atlasQuad(last[1],last[2],shore[2],shore[1],'#57cbbe',48);
     }
     last=shore;
    }
    for(let j=0;j<10;j++){
     const X=p.l+2+j*2.12,Z=b+s*(d/2-.42);
     atlasLathe(X,Z,[[-.66,1.57],[.09,1.09],[.26+.18*Math.sin(j),.53],[.33,0]],j%2?'#b7a178':'#c8b488',35,7);
    }
    for(let j=0;j<17;j++)box(36.66,-.078,b+s*(j*.22),1.34,.16,.206,j%3?'#bb855b':'#996949',34);
    for(const j of [1,3.3]){
     const Z=b+s*j;
     box(37.24,-.18,Z,.22,1.8,.21,'#765136',34);
     box(37.24,.74,Z,.25,.09,.24,cream,35);
    }
   }
   flat(11,b,39,25,-.067,'#93b477',36);
   flat(a,b,w,6.6,-.055,'#b9aa85',31);
   for(const edge of [p.f,p.k]){
    strand((p.l+13)/2,edge,13-p.l,.15);
    strand(29.5,edge,13,.15);
   }
   if(p.id==='beacon'){
    for(const s of [-1,1])strand(p.l,b+s*14,.18,20);
   }else strand(p.l,b,.18,d);
   for(const s of [-1,1])strand(36,b+s*(d/4+2),.18,d/2-4);
   boundary(36,b,.18,8);
   if(i===2)strand(18,p.k,10,.15);
   for(const s of [-1,1]){
    cottage(28,b+s*9,p.tint);
    if(i<2)cottage(3,b+s*9,s<0?cream:p.tint);
    for(const u of [11,24,33])palm(u,b+s*(d/2-2.8),4+u%3);
    palm(p.l+3,b+s*5,5.7);
    for(let n=0;n<4;n++)box(35,.15,b+s*(2+n*.48),.29,1.6,.29,deep,34,true);
   }
   box(34.4,1.65,b-2.14,2.4,.72,.14,deep,34);
   atlasText(survival?.city?'SOS':'BOATS',34.4,1.65,b-2.05,.103,survival?.city?'#ff552a':cream);
   lifeRing(35,.71,b-1.82);
   for(const j of [-1,1]){
    const X=28+j*3,Z=b-4.8;
    box(X,2.75,Z,.2,.34,.2,survival?.city?'#ff3528':'#ffe497',6);
    if(survival?.city)atlasBeam([X,.25,Z],[28,2.98,Z],.17,'#75513b',34);
   }
   if(!survival?.city){
    const rope=k=>[28+k*.5,2.41+k*k*.01,b+4.8];
    for(let k=-6;k<6;k++){
     const A=rope(k),B=rope(k+1),C=rope(k+.5);C[1]-=.42;
     atlasBeam(A,B,.024,cream,4);
     const tone=[cream,p.tint,'#ff7958','#ffcc51'][(k+6)%4];
     atlasTri(A,B,C,tone,40);atlasTri(C,B,A,tone,40);
    }
   }
   // A striped shade canopy and a bench at the ferry stop.
   const tones=[p.tint,cream];
   for(const u of [25,31])for(const v of [-1,1])box(u,1.5,b+v*4.8,.096,3,.096,deep,4,true);
   for(let j=0;j<13;j++)box(25+j*.5,3.04,b-4.8,.5,.17,1.9,tones[j%2],35);
   box(28,.36,b-4.8,3,.64,.56,'#ae7248',34,true);
   for(const u of [25,31])box(u,3,b+4.8,.34,.26,.34,light,6);
   if(i===1){
    for(let j=0;j<5;j++)atlasLathe(-18,b-7,[[j*3,2.4-j*.22],[j*3+3,2.18-j*.22]],j%2?'#e56043':cream,35);
    boundary(-18,b-7,4.9,4.9);
    atlasLathe(-18,b-7,[[15,1.9],[15.4,1.9],[15.5,1]],deep);
    atlasLathe(-18,b-7,[[15.5,1],[17,1]],'#ffe096',6);
    atlasLathe(-18,b-7,[[17,1.6],[18,0]],deep);
   }
   if(i===2){
    flat(2,b,12,70,-.035,'#555c63',30);
    for(let j=-30;j<=30;j+=5)flat(2,b+j,.21,2.8,-.02,cream,40);
    for(const s of [-1,1])for(let j=-33;j<=33;j+=6)box(2+s*5.72,.05,b+j,.23,.14,.23,light,6);
    flat(-12,265,12,12,-.04,deep,30);
    for(const j of [-2,2])flat(-12+j,265,.7,6,-.024,cream);
    flat(-12,265,4,.7,-.024,cream);
    cottage(-10,286,'#76b8c4');
    box(-9,1.6,276,4,1,.18,deep,4,true);atlasText('FLIGHTS',-9,1.6,276.11,.121,cream);
   }
  });
 }
 function chart(draw){
  draw(-60,204,300,248,'#175868');
  for(const p of islands){
   const b=sites[p.id].z;
   draw((36+p.l)/2,b,36-p.l,p.k-p.f,'#91ae79');
   draw((36+p.l)/2,b,36-p.l,6,'#ddcf9f');
  }
  draw(-103.5,192,125,48,'#e2bb81');draw(-96,192,108,7,'#ddcf9f');draw(-40,192,32,8,'#ddcf9f');
  draw(station.x,station.z,station.width,station.length,'#f6aa62');
  draw(18,198,8,236,'#ecdcad');draw(2,279,12,70,'#52606a');
 }
 function map(goal=destination()){
  let h='<svg viewBox="-190 68 300 264" role="img" aria-label="Coral Keys">';
  chart((a,b,w,d,c)=>h+='<rect x="'+(a-w/2)+'" y="'+(b-d/2)+'" width="'+w+'" height="'+d+'" fill="'+c+'"/>');
  const marked=goal?.z>=72&&(goal.online||sites[goal.id]||caches[goal.id]);
  if(marked&&!County.air){
   const path=districtTrail(goal).filter(([a,b],i,all)=>b>=68&&(!(i%4)||i===all.length-1));
   if(path.length)h+='<polyline points="'+path.join(' ')+'" stroke="#70ffe3" stroke-width="2.4" stroke-linejoin="round" fill="none"/>';
  }
  for(const p of Object.values(sites)){
   const u=p.food?-144:p.x<0?-51:70,v=p.id==='wrecker'?159:p.z;
   if(v!==p.z)h+='<path d="M'+u+' '+v+' L'+p.x+' '+p.z+'" stroke="#ffc874"/>';
   h+='<g data-site="'+p.id+'"><rect x="'+(u-36)+'" y="'+(v-7)+'" width="72" height="14" rx="3" fill="#14272e"/><text x="'+u+'" y="'+(v+2)+'" text-anchor="middle" font-size="6" fill="white">'+p.name+'</text><circle cx="'+p.x+'" cy="'+p.z+'" r="3" fill="#ffc874"/></g>';
  }
  if(marked)h+='<circle cx="'+goal.x+'" cy="'+goal.z+'" r="5" stroke="#70ffe3" stroke-width="2" fill="none" pointer-events="none"/>';
  h+='<text x="60" y="320" fill="#ffdc98" text-anchor="middle" font-size="6">Pelican Station</text>';
  return h+'<text x="-90" y="78" fill="white" font-size="7">↑ SOUTHBANK</text><circle cx="'+x+'" cy="'+z+'" r="3" fill="#ffcd67"/></svg>';
 }
 function wet(a,b){
  if(Math.abs(a-station.x)<station.width/2+3.5&&Math.abs(b-station.z)<station.length/2+3.5)return false;
  return a>26&&a<68&&b>83&&b<328&&!islands.some(p=>a>p.l-3&&a<39&&b>p.f-3&&b<p.k+3);
 }
 return {depth,station,sites,caches,islands,chart,map,build,wet};
})();
