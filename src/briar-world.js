'use strict';

// Crossed foliage planes with mirrored backs. The two texture halves contain
// broadleaf sprays and conifers. Rounded normals soften the plane boundaries.
function canopy(x,y,z,width,height,angle,tint,pine=false){
 for(let i=0;i<3;i++){
  const phi=angle+i*Math.PI/3,c=Math.cos(phi),s=Math.sin(phi);
  for(const k of [0,1,2,0,2,3,2,1,0,3,2,0]){
   const u=k===1||k===2?1:0,v=k>=2?1:0;
   const a=(u-.5)*width,b=(v-.5)*height,lean=b*(pine?0:(i-1)*.43);
   V.push(x+c*a-s*lean,y+b,z+s*a+c*lean,c*(u-.5),.12+v*.75,s*(u-.5),
    (pine?.5:0)+.004+.492*u,.992-.984*v,tint,49);
  }
 }
}
function buildBriar(batch){
 const {east,south,half,blocks,sites}=Briar;
 const ruined=!!survival?.city;
 const iron='#313e43',ivory='#e7dec1',sand='#bbb5a7';
 const flat=(x,z,w,d,y,c,m=40)=>atlasQuad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],c,m);
 const gaps=(list,end,start=-end)=>[start,...list.map(v=>v+half)].map((a,i)=>[a,i<list.length?list[i]-half:end]);
 const xs=gaps(east,60),zs=gaps(south,80,-48);
 // Flush cast iron covers sit below tire marks and outside the collision mesh.
 function cover(x,z){
  atlasLathe(x,z,[[-.047,.394],[-.04,.35],[-.039,.326],[-.039,0]],'#30373e',46,20);
  atlasLathe(x,z,[[-.037,.31],[-.037,.29]],'#737774',46,20);
  for(let i=-3;i<=3;i++){
   const d=Math.sqrt(.26**2-(i*.07)**2)*2;
   flat(x+i*.07,z,.026,d,-.035,'#62686b',46);
  }
  for(const i of [-1,1])flat(x,z+i*.17,.12,.048,-.033,'#121923');
 }
 function street(){
  for(const x of east)flat(x,16,half*2,128,-.05,'#646872',30);
  for(const [a,b] of xs){
   for(const z of south)flat((a+b)/2,z,b-a,half*2,-.05,'#646872',30);
   for(const [c,d] of zs){
    const x=(a+b)/2,z=(c+d)/2,w=b-a,h=d-c;
    box(x,-.096,z,w,.16,h,'#b8b4ad',31);
    for(const s of [-1,1]){
     box(x+s*(w/2-.092),-.026,z,.184,.082,h,sand,35);
     box(x,-.026,z+s*(h/2-.092),w-.368,.082,.184,sand,35);
    }
   }
  }
  function markings(axis,lines,intervals){
   for(const q of lines)for(const [a,b] of intervals){
    const stripe=(u,v,w,d,col=ivory,y=-.038)=>axis?flat(q+u,v,w,d,y,col):flat(v,q+u,d,w,y,col);
    const span=b-a;
    if(span<6)continue;
    const mid=(a+b)*.5;
    if(span>14){
     if(axis)cover(q-1.31,mid);else cover(mid,q+1.31);
    }
    for(const s of [-1,1]){
     stripe(s*3.23,(a+b)/2,.083,span-.7);
     stripe(s*.11,(a+b)/2,.068,span-6.4,'#d5a44a');
     const end=s>0?a:b;
     for(let j=-6;j<=6;j++)stripe(j*.485,end+s*1.25,.28,1.72,'#dfdbcf');
     stripe((axis?1:-1)*s*1.66,end+s*2.72,2.94,.24);
     if(span>14){
      const lane=(axis?1:-1)*s*1.66;
      stripe(lane,end+s*5.38,.175,1.58,'#c6c3b6');
      for(const side of [-1,1]){
       const tip=[lane,end+s*4.02],base=[lane+side*.53,end+s*4.96],tail=[lane,end+s*4.72];
       const point=([u,v])=>axis?[q+u,-.038,v]:[v,-.038,q+u];
       const order=side*s*(axis?1:-1)<0?[tip,base,tail]:[tip,tail,base];
       atlasTri(...order.map(point),'#c6c3b6',40);
      }
     }
     const drain=end+s*4;
     stripe(3.37*s,drain,.26,.69,iron);
     for(let n=-3;n<=3;n++)stripe(3.37*s,drain+n*.08,.24,.031,'#909391',-.029);
    }
   }
  }
  markings(true,east,zs);markings(false,south,xs);
 }
 // Drooping strings tie opposite lanterns together above the junctions.
 // Both versions use the same anchors. Broken leads never reach car height.
 function crossing(x,z,seed){
  const edge=half+.45;
  function anchor(i){
   const u=(i-6)/6;
   return [x+edge*u,3.63-(1-u*u)*(ruined?.94:.49),z+edge*u];
  }
  const colors=['#f29564','#27beb7','#fcda7e','#d95474'];
  for(let i=0;i<12;i++){
   if(ruined&&i>=4&&i<8)continue;
   const a=anchor(i),b=anchor(i+1);
   atlasBeam(a,b,.029,'#22262b',46);
   const [u,h,v]=i<6?b:a;
   if(ruined){
    if(i===3||i===8){
     const end=[u+.11,h-.45,v-.08];
     atlasBeam([u,h,v],end,.039,iron,46);
     box(...end,.054,.074,.054,'#ff7826',44);
    }else if(i%3===0)box(u,h-.095,v,.088,.19,.088,'#662c24',46);
    continue;
   }
   if(i%2){
    box(u,h-.061,v,.061,.13,.061,iron,46);
    box(u,h-.181,v,.111,.135,.111,'#ffe5a7',44);
   }
   const c=[(a[0]+b[0])/2+.064,(a[1]+b[1])/2-.39,(a[2]+b[2])/2-.064];
   const f=a.map((n,j)=>n*.8+b[j]*.2),g=b.map((n,j)=>n*.8+a[j]*.2);
   const color=colors[(i+seed)%4];
   atlasTri(f,g,c,color,40);atlasTri(g,f,c,color,40);
  }
  if(!ruined)return;
  // Skidding tire pairs and fractured asphalt around abandoned intersections.
  const dir=seed%2?-1:1;
  for(const side of [-1,1]){
   let X=x-.8+side*.77;
   for(let n=0;n<7;n++){
    const next=X+.067*n*dir,Z=z-3.4+n*.93;
    atlasQuad([X-.086,-.031,Z],[next-.086,-.031,Z+.93],[next+.086,-.031,Z+.93],[X+.086,-.031,Z],'#292627',40);
    X=next;
   }
  }
  for(let n=0;n<17;n++){
   const r=(n%6)*.22,u=x+dir*2+r*Math.cos(n*2.4),v=z+1.4+r*Math.sin(n*2.4);
   box(u,-.025,v,.06+n%5*.039,.044+n%3*.021,.056+n%4*.032,n%3?'#383534':'#797370',35);
  }
 }
 function lamp(x,z,label,side,seed){
  atlasLathe(x,z,[[0,.17],[.16,.17],[.22,.108],[.65,.093],[.72,.068],[3.65,.049],[3.78,.16]],iron,46,8);
  boundary(x,z,.34,.34);
  box(x,4,z,.34,.48,.34,ruined?(seed%3?'#f5723d':'#463a33'):'#ffe3ac',44);
  // Hang small baskets on the sidewalk side of the pole.
  const a=x+side*.51;
  box(x+side*.32,2.58,z,.67,.047,.047,iron,46);
  if(!ruined){
   for(const d of [-1,1])atlasBeam([a,2.58,z],[a+d*.181,2.25,z],.015,iron,46);
   atlasLathe(a,z,[[2.048,0],[2.08,.117],[2.236,.217],[2.261,.22],[2.261,0]],'#b56242',35,8);
   for(let j=0;j<6;j++){
    const u=a+.192*Math.sin(j*2.4),v=z+.192*Math.cos(j*2.4),h=2.246-(j%3)*.061;
    box(u,h,v,.108,.142,.095,j%2?'#467246':'#78a644',40);
    box(u,h+.083,v,.081,.072,.081,['#f78474','#ffca49','#ee71a7'][(j+seed)%3],40);
   }
  }else{
   // Torn hazard pennant with alternating chevrons on both faces.
   box(a,2.263,z,.351,.602,.019,'#282627',40);
   for(const h of [2.11,2.33,2.55]){
    for(const f of [-1,1])atlasBeam([a-.15,h-.117,z+f*.015],[a+.15,h,z+f*.015],.06,'#ffbd47',44);
   }
   for(let j=-1;j<=1;j++)box(a+j*.113,1.92-j*.034,z,.099,.115+j*.068,.015,'#282627',40);
  }
  for(const s of [-.17,.17])for(const b of [-.17,.17])box(x+s,4,z+b,.034,.48,.034,iron);
  atlasLathe(x,z,[[4.24,.35],[4.47,.052],[4.58,.012]],iron,46,8);
  if(label){
   box(x,2.91,z,1.85,.38,.1,'#184539');
   for(const i of [0,2])BriarArt.siteFrame(x,z,i).sign(label,0,2.91,.056,1.8,.35,'#fff6cf','#184539');
  }
 }
 // A repeatable seed keeps each tree stable across rebuilds.
 function tree(x,z,s,seed){
  let a=seed+221;
  const rnd=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296);
  const bark='#694632';
  flat(x,z,1,1,.027,'#685444',34);
  for(const side of [-1,1])for(let i=0;i<4;i++)flat(x+side*(.23+i*.074),z,.041,.98,.035,iron);
  boundary(x,z,.44*s,.44*s);
  atlasLathe(x,z,[[0,.215*s],[.27,.158*s],[2.15*s,.103*s],[3.22*s,.055*s]],bark,34,7);
  for(let i=0;i<6;i++){
   const angle=i*2.4,r=i===5?0:(.82+rnd()*.45)*s;
   const u=x+Math.cos(angle)*r,v=z+Math.sin(angle)*r,h=(i===5?5:3.54+rnd()*.86)*s;
   atlasBeam([x,(1.97+rnd()*.54)*s,z],[u,h,v],.106*s,bark,34);
   const rad=(1.09+rnd()*.41)*s;
   for(const side of [-1,1]){
    const phi=angle+side*1.05;
    atlasBeam([u,h-.31*s,v],[u+rad*.43*Math.cos(phi),h+.15*s,v+rad*.43*Math.sin(phi)],.037*s,bark,34);
   }
   canopy(u,h,v,rad*2.29,rad*2.22,angle+rnd(),.79+(seed%5)*.048+rnd()*.19+(i===5?.13:0));
  }
 }
 function bench(x,z){
  for(let j=-2;j<=2;j++)box(x,.47,z+j*.103,1.98,.075,.088,'#976644',34);
  for(let j=0;j<3;j++)box(x,.68+j*.133,z+.26,1.98,.111,.062,'#9e694a',34);
  for(const s of [-1,1]){
   box(x+s*.76,.52,z+.23,.069,1.04,.065,iron);
   box(x+s*.76,.22,z-.21,.069,.44,.065,iron);
   box(x+s*.76,.665,z,.066,.05,.52,iron);
  }
  boundary(x,z,2,.59);
  benchDetails(x,z);
 }
 // Small personal details sit on existing bench seats, with no collision changes.
 function benchDetails(x,z){
  const u=x+.48;
  if(ruined){
   for(const d of [-1,1])atlasBeam([x-.91,.645,z+.207],[x+.91,.81+d*.18,z+.207],.093,'#d09943',35);
   for(let i=1;i<=7;i++){
    const a=x+Math.cos(i*2.4)*1.05,b=z-.46-i*.112;
    flat(a,b,.19,.274,.039,'#ada68c');
    for(let n=-1;n<=1;n++)flat(a,b+n*.031,.141,.009,.041,'#51493d');
   }
   return;
  }
  flat(u,z,.342,.417,.512,'#fff2d8');
  flat(u,z+.132,.302,.058,.514,'#353e48');
  for(const d of [-1,1])for(let i=0;i<7;i++)flat(u+d*.078,z+.067-i*.036,.128,.013,.514,'#716963');
  atlasLathe(x-.44,z,[[.507,.048],[.641,.062],[.65,.061]],'#b44a3d',40,8);
  atlasLathe(x-.44,z,[[.65,.067],[.674,.067],[.674,0]],ivory,40,8);
 }
 function perimeter(){

  for(const s of [-1,1]){
   flat(70*s,16,20,128,-.2,'#756d62',35);
   box(60.12*s,.59,16,.24,1.18,128,'#998575',33,true);
   box(60.12*s,1.23,16,.3,.1,128,ivory,35);
  }
  for(const [a,w] of [[-41,38],[0,28],[41,38]]){
   box(a,.65,-48.12,w,1.3,.24,'#a47b5f',32,true);
   box(a,1.36,-48.12,w,.12,.32,ivory,35);
  }
  for(const [a,w] of [[-23.5,73],[41.5,37]]){
   box(a,-.42,80.12,w,1.13,.24,sand,33,true);
   for(const h of [.37,.75,1.15])box(a,h,80,w,.065,.072,iron,46);
  }
  for(let j=-60;j<=60;j+=2)if(Math.abs(j-18)>5)box(j,.59,80,.094,1.18,.094,iron,46);
  BriarArt.skyline();
 }
 batch(0,0,200,()=>{street();perimeter();});
 buildCounty(batch,flat);
 CoralKeys.build(batch,flat);
 for(const p of sites)batch(p.x,p.z,Math.max(p.w,p.d)*.8+4,()=>p.kind==='home'?BriarArt.hq():BriarArt.build(p));
 const names=['NORTH ST','FOUNDRY ST','BRIAR ST','THE QUAY','SOUTHBANK'];
 for(const {l,r,f,k,i,j} of blocks)batch((l+r)/2,(f+k)/2,23,()=>{
  lamp(l+.45,f+.45,names[j],1,i+j);lamp(r-.45,k-.45,names[j+1],-1,i+j+1);
  if(i&&j)crossing(east[i],south[j],i+2*j);
  for(const s of [-1,1]){
   const X=s===1?r-.56:l+.56;
   tree(X,(f+k)/2,.85+((i+j)%3)*.08,10+i+j*4+s);
   const Z=s===1?k-.51:f+.51;
   if(j!==2&&!(i===1&&j===0))tree((l+r)/2+s*7,Z,.86,23+i*3+j+s);
  }
 });
 for(const [i,p] of Briar.parks.entries())batch(p.x,p.z,18,()=>{
  for(const s of [-1,1]){
   const X=p.x+s*(p.w+2)/4;
   flat(X,p.z,p.w/2-1,p.d,.023,'#658066',36);
   tree(X+s*2.8,p.z,1.1,i*9+5+s);
   bench(X-s*2.4,p.z+.61);
  }
 });
 for(const side of [-1,1])batch(side*57,16,72,()=>{
  for(const j of [-33,-24,-18,-5,4,18,24,33,49,60,66])tree(side*57.83,j,1.04,j+41+side);
  for(const j of [6,12,26,34,44]){tree(j*side,-45.97,1.08,j+side);bench(j*side,77.25);}
 });
}
