'use strict';
// The land outline is shared by the bridge railings, water collision and charts.
const CoralKeys=(()=>{
 const islands=[
  {id:'mangrove',name:'Mangrove Marina',l:-12,f:108,k:140,tint:'#59bcb1'},
  {id:'beacon',name:'Beacon Key',l:-30,f:174,k:210,tint:'#ef987c'},
  {id:'conch',name:'Conch Point',l:-28,f:242,k:316,tint:'#efc467'}
 ];
 const sites=Object.fromEntries(islands.map(p=>[p.id,{id:p.id,name:p.name,x:34,z:(p.f+p.k)/2,road:(p.f+p.k)/2}]));
 sites.strip={id:'strip',name:'Conch Airstrip',x:-9,z:278,road:278};
 const cream='#f4edcf',deep='#234855',light='#86fff0';
 function palm(a,b,h){
  const tip=[a+.58,h,b+.22];
  atlasBeam([a,0,b],tip,.24,'#957050',34);boundary(a,b,.55,.55);
  for(let i=0;i<9;i++){
   const u=Math.cos(i*2.4),v=Math.sin(i*2.4),r=2+i%3*.32;
   const A=[tip[0]+r*u*.52,h+.7,tip[2]+r*v*.52],B=[tip[0]+r*u,h-.52+i%3*.16,tip[2]+r*v];
   for(const s of [-1,1]){
    const C=[A[0]+s*.46*v,h+.38,A[2]-s*.46*u];
    atlasTri(tip,A,C,s>0?'#428753':'#659747',36);atlasTri(A,B,C,'#4e924f',36);
   }
  }
 }
 function cottage(a,b,c){
  box(a,1.74,b,7,3.48,6,c,32,true);
  for(const s of [-1,1]){
   const Z=b+s*3;
   for(const X of [a-2.16,a+2.16]){
    box(X,1.7,Z+s*.05,1.76,1.61,.14,cream,35);
    box(X,1.7,Z+s*.14,1.57,1.4,.08,deep,42);
    box(X,1.7,Z+s*.19,.07,1.43,.07,cream);
   }
   box(a,1.15,Z+s*.06,1.28,2.3,.14,deep,34);
   for(const j of [-3,3])box(a+j,1.55,Z+s*.95,.16,3.1,.16,cream,35,true);
   box(a,3.04,Z+s*.54,7.5,.18,1.5,cream,35);
   atlasQuad([a-4,3.44,b+3.6*s],[a-4,4.83,b],[a+4,4.83,b],[a+4,3.44,b+3.6*s],cream,46);
   atlasTri([a+s*3.5,3.44,b-3.6],[a+s*3.5,4.83,b],[a+s*3.5,3.44,b+3.6],c,32);
  }
 }
 function build(batch,flat){
  batch(0,200,300,()=>{
   flat(0,250,500,340,-.68,'#168595',48);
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
   box(a,-.58,b,w,1,d,'#edd69e',35);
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
   flat(a,b,w-4,d-4,-.067,'#86ab6b',36);
   flat(a,b,w,6.6,-.055,'#b9aa85',31);
   for(const edge of [p.f,p.k]){
    boundary((p.l+13)/2,edge,13-p.l,.15);
    boundary(29.5,edge,13,.15);
   }
   boundary(p.l,b,.18,d);boundary(36,b,.18,d);
   if(i===2)boundary(18,p.k,10,.15);
   for(const s of [-1,1]){
    cottage(28,b+s*9,p.tint);
    if(i<2)cottage(3,b+s*9,s<0?cream:p.tint);
    for(const u of [11,24,33])palm(u,b+s*(d/2-2.8),4+u%3);
    palm(p.l+3,b+s*5,5.7);
    for(let n=0;n<4;n++)box(35,.15,b+s*(2+n*.48),.29,1.6,.29,deep,34,true);
   }
   box(34.4,1.65,b-2.14,2.4,.72,.14,deep,34);
   atlasText('BOATS',34.4,1.65,b-2.05,.103,cream);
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
  draw(0,204,200,248,'#175868');
  for(const p of islands){
   const b=sites[p.id].z;
   draw((36+p.l)/2,b,36-p.l,p.k-p.f,'#91ae79');
   draw((36+p.l)/2,b,36-p.l,6,'#ddcf9f');
  }
  draw(18,198,8,236,'#ecdcad');draw(2,279,12,70,'#52606a');
 }
 function map(goal=destination()){
  let h='<svg viewBox="-110 68 220 264" role="img" aria-label="Coral Keys">';
  chart((a,b,w,d,c)=>h+='<rect x="'+(a-w/2)+'" y="'+(b-d/2)+'" width="'+w+'" height="'+d+'" fill="'+c+'"/>');
  const marked=goal?.z>=72&&(goal.online||sites[goal.id]);
  if(marked&&!County.air){
   const path=districtTrail(goal).filter(([a,b],i,all)=>b>=68&&(!(i%4)||i===all.length-1));
   if(path.length)h+='<polyline points="'+path.join(' ')+'" stroke="#70ffe3" stroke-width="2.4" stroke-linejoin="round" fill="none"/>';
  }
  for(const p of Object.values(sites)){
   const u=p.x<0?-64:70;
   h+='<g data-site="'+p.id+'"><rect x="'+(u-36)+'" y="'+(p.z-7)+'" width="72" height="14" rx="3" fill="#14272e"/><text x="'+u+'" y="'+(p.z+2)+'" text-anchor="middle" font-size="6" fill="white">'+p.name+'</text><circle cx="'+p.x+'" cy="'+p.z+'" r="3" fill="#ffc874"/></g>';
  }
  if(marked)h+='<circle cx="'+goal.x+'" cy="'+goal.z+'" r="5" stroke="#70ffe3" stroke-width="2" fill="none" pointer-events="none"/>';
  return h+'<text x="-90" y="78" fill="white" font-size="7">↑ SOUTHBANK</text><circle cx="'+x+'" cy="'+z+'" r="3" fill="#ffcd67"/></svg>';
 }
 function wet(a,b){
  return a>26&&a<68&&b>83&&b<328&&!islands.some(p=>a>p.l-3&&a<39&&b>p.f-3&&b<p.k+3);
 }
 return {sites,islands,chart,map,build,wet};
})();
