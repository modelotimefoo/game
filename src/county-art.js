'use strict';

function countyAircraft(id,X,Y,Z,angle,active=false,bank=County.air?.bank||0){
 const start=V.length,heli=id==='heli',paint=heli?'#bb4029':'#a0b5bc',ink='#253646',stripe='#d8872f';
 const part=(x,y,z,w,h,d,c,m=4)=>box(x,y,z,w,h,d,c,m);
 const body=heli?[[-2.25,.34,1.23,.36],[-1.53,.94,1.52,.96],[.84,1,1.56,1.04],[2.2,.45,1.67,.52],[6,.11,2.34,.14]]:
 [[-3.4,.38,1.23,.41],[-2,.7,1.26,.65],[-1.3,.76,1.57,.96],[.74,.73,1.52,.89],[4.75,.14,1.39,.18]];
 const point=([z,w,y,h],i)=>[Math.cos(i*Math.PI/4)*w,y+Math.sin(i*Math.PI/4)*h,z];
 for(let j=1;j<body.length;j++)for(let i=0;i<8;i++){
  const glass=i<4&&(heli?j<=2:j===2||j===3);
  atlasQuad(point(body[j-1],i),point(body[j-1],i+1),point(body[j],i+1),point(body[j],i),glass?'#436e81':i===4||i===7?stripe:paint,glass?54:53);
 }
 const end=body[0];part(0,end[2],end[0],.62,.62,.08,ink);
 for(const s of [-1,1]){
  part(.72*s,1.48,0,.07,1.53,.115,paint);
  if(heli){
   part(s,.16,0,.13,.15,3.9,ink);
   for(const z of [-1,1])part(s*.89,.49,z,.11,.73,.12,ink);
  }else{
   part(s*2.85,2.4,0,5.7,.14,1.55,paint);
   part(s*5.37,2.41,0,.53,.16,1.56,stripe);
   part(s, .75,-.92,.12,1.12,.16,ink);
   part(s,.32,-.92,.23,.56,.52,'#20262d');
   part(s*5.7,2.43,0,.07,.11,.17,s>0?'#4cffa8':'#ff473b',6);
  }
 }
 if(!heli)part(0,.36,-2.99,.18,.64,.36,ink);
 part(0,heli?2.8:2.08,heli?5.89:4.45,.12,1.44,.83,paint);
 part(0,heli?2.4:1.55,heli?5:4,heli?1.86:3.66,.11,.74,paint);
 if(heli){part(0,2.92,0,.13,.9,.13,ink);part(0,2.51,.4,1.25,.42,1.95,paint);}
 const a=active?t*24:.23,cs=Math.cos(a),sn=Math.sin(a);
 for(const i of [0,1]){
  const index=V.length;
  part(0,0,0,heli?10:2.35,.066,.17,ink);
  for(let j=index;j<V.length;j+=10){
   for(const off of [0,3]){
    const k=j+off,u=V[k],v=V[k+1],b=V[k+2],C=i?-sn:cs,S=i?cs:sn;
    V[k]=u*C-b*S;V[k+1]=(off?0:heli?3.34:1.25)+(heli?v:u*S+b*C);V[k+2]=(off||heli?0:-3.52)+(heli?u*S+b*C:v);
   }
  }
 }
 const c=Math.cos(angle),s=Math.sin(angle),roll=active?bank:0;
 const C=Math.cos(roll),S=Math.sin(roll);
 for(let j=start;j<V.length;j+=10)for(const off of [0,3]){
  const k=j+off,pivot=off?0:1.4,dy=V[k+1]-pivot,u=V[k]*C-dy*S,v=V[k+2];
  V[k+1]=pivot+V[k]*S+dy*C;
  V[k]=(off?0:X)+u*c-v*s;V[k+1]+=off?0:Y;V[k+2]=(off?0:Z)+u*s+v*c;
 }
}
function speedboat(X,Z,heading,moving,velocity=driveSpeed){
 const start=V.length,cream='#fff8df',ink='#213347';
 const ring=(v,w,h)=>[[-w,h,v],[w,h,v],[w*.65,-.38,v],[-w*.65,-.38,v]];
 const hull=[ring(-3.4,.05,.69),ring(-1.55,1.08,.41),ring(2.52,1.05,.4)];
 for(let i=1;i<hull.length;i++)for(let j=0;j<4;j++){
  const k=(j+1)%4;
  atlasQuad(hull[i-1][j],hull[i][j],hull[i][k],hull[i-1][k],j? '#de6341':cream,4);
 }
 box(0,.49,.43,1.82,.17,3.75,cream);
 box(0,.65,.9,1.55,.18,2.4,ink);
 box(0,.97,-.56,1.59,.76,.14,'#498896',42);
 for(const s of [-1,1]){
  box(.52*s,.87,1.1,.56,.48,.64,cream);
  box(.52*s,1.09,1.42,.58,.77,.12,cream);
  box(.5*s,.32,2.72,.51,.89,.54,ink);
  box(.93*s,.63,.43,.12,.19,3.7,'#d87739');
  if(moving&&Math.abs(velocity)>1)for(let j=0;j<14;j++){
   const d=(j+t*16)%14;
   const u=s*(.49+d*.155),v=2.9+d*.53,r=.12+d*.023;
   atlasQuad([u-r,.04,v],[u+r,.04,v],[u+s*.18+r,.04,v+.63],[u+s*.18-r,.04,v+.63],j%3?'#9de2d9':'#cef1ea',6);
  }
 }
 if(moving){
  box(-.5,1.32,.86,.49,.61,.38,ink);
  box(-.5,1.79,.78,.31,.38,.33,'#ac774c');
  for(const s of [-1,1])atlasBeam([-.5+s*.24,1.48,.84],[-.5+s*.24,1.15,.14],.13,ink);
 }
 const c=Math.cos(heading),s=Math.sin(heading),y=-.65+.047*Math.sin(t*3+Z*.2);
 for(let j=start;j<V.length;j+=10)for(const k of [j,j+3]){
  const a=V[k],b=V[k+2];
  V[k]=a*c-b*s+(k===j?X:0);V[k+2]=a*s+b*c+(k===j?Z:0);if(k===j)V[k+1]+=y;
 }
}
// Lightweight moving silhouettes above the rural landmarks. Everything at
// street level belongs to an existing visibility batch and collision footprint.
function countySky(){
 const ruined=!!survival?.city;
 if(Math.hypot(x-40,z+161)<65){
  // A tapered cloth windsock hung from the existing mast.
  const ring=(i,j)=>{
   const r=.46-i*.055,angle=j*Math.PI/4,wave=t*3-i*.81;
   return [40-i*.49,5.86-i*.095+Math.cos(angle)*r+.023*i*Math.sin(wave),-161+Math.sin(angle)*r+i*.054*Math.cos(wave*.6)];
  };
  for(let i=0;i<(ruined?3:6);i++)for(let j=0;j<8;j++){
   if(ruined&&i===2&&j%2)continue;
   atlasQuad(ring(i,j),ring(i,j+1),ring(i+1,j+1),ring(i+1,j),i%2?'#fff2d1':'#ef6027',40);
  }
 }
 if(Math.hypot(x+26,z+116)<85){
  const rotor=(r,a)=>[-26+r*Math.cos(a),12.25+r*Math.sin(a),-115.72];
  for(let i=0;i<10;i++){
   if(ruined&&[1,2,5,7].includes(i))continue;
   const a=i*Math.PI/5+(ruined?.16*Math.sin(t):t*.93);
   atlasBeam(rotor(.1,a),rotor(1.07,a),.055,'#394550',46);
   atlasQuad(rotor(.94,a-.06),rotor(1.87,a-.15),rotor(1.87,a+.16),rotor(.94,a+.03),ruined?'#513931':'#e1dbc3',46);
  }
 }
 if(ruined){
  // Rooftop fires stay above the playable space. Ground fires own damage.
  for(const [a,b,h] of [[-35,-115,7.15],[25,-201,11.64],[-37,-267,13.71],[33,-307,8.15]]){
   if(Math.hypot(x-a,z-b)>80)continue;
   for(let i=0;i<5;i++){
    const u=(i*.2+t*.29)%1,v=h+u*6.8,r=.48+u*1.1;
    atlasLathe(a+u*2,b+.27*Math.sin(i+t),[[v,r*.6],[v+.64,r],[v+1.66,r*.49]],i%2?'#302d32':'#403d40',4,6);
   }
   for(let i=-3;i<=3;i++){
    const u=a+i*.22,v=h+1.5+.52*Math.sin(i+t*11)+.2*Math.cos(t*7+i);
    atlasBeam([u,h-.28,b+.55],[u+.31,v,b+.59],.22,i%2?'#ffbd49':'#f35621',6);
   }
  }
  return;
 }
 for(let i=0;i<8;i++){
  const phase=t*.21+i*.09,a=21*Math.sin(phase)+i*.77,b=-109+16*Math.cos(phase)-i*.92;
  if(Math.hypot(x-a,z-b)>72)continue;
  const h=18+i*.18+Math.sin(phase*2),flap=.35*Math.sin(t*5+i);
  for(const side of [-1,1])atlasTri([a-.25,h,b],[a+.23,h,b],[a-.2,h+flap,b+side*.66],'#263641',4);
 }
}
function countyMotion(){
 if(z< -30)countySky();
 if(z>65)for(const p of CoralKeys.islands){
  const b=CoralKeys.sites[p.id].z;
  if(Math.abs(z-b)<90&&!Crew.team().some(q=>q.craft?.[0]==='boat'&&Math.hypot(q.x-41,q.z-b)<10)&&(County.air?.id!=='boat'||County.air.port.id!==p.id&&Math.hypot(x-41,z-b)>12))speedboat(41,b,Math.PI,false);
 }
 if(County.air?.id==='boat'){
  const q=County.air;
  if(q.job==='tide'&&!q.seen){
   const [a,b]=County.goal();
   for(let j=0;j<32;j++){
    const angle=j*Math.PI/16;
    box(a+5*Math.cos(angle),.04,b+5*Math.sin(angle),.35,.12,.35,j<(q.hold||0)*32/3?'#ffcb58':'#68ffdf',6);
   }
   for(let j=-3;j<=3;j++)box(a+j*.29,3.5+Math.abs(j)*.24+Math.sin(t*4)*.18,b,.33,.26,.32,'#68ffdf',6);
  }
  if(q.course)for(let i=q.stage;i<Math.min(q.stage+2,q.course.length);i++){
   const [a,b]=q.course[i],active=i===q.stage,color=active?'#70ffe3':'#fbb657';
   for(const side of [-1,1]){
    const u=a+side*6,h=.12*Math.sin(t*3+u);
    atlasLathe(u,b,[[h-.65,.56],[h+.06,.43],[h+.34,.19]],'#dc5c32',4,8);
    box(u,h+.92,b,.14,1.34,.14,'#fff4d5',4);
    box(u,h+1.74,b,.38,.48,.38,color,6);
    if(active)box(u,h+3.4,b,.08,3,.08,color,6);
   }
   if(active)for(let j=-4;j<=4;j++)box(a+j*.28,3.2+Math.abs(j)*.22+Math.sin(t*4)*.15,b,.3,.25,.23,color,6);
  }
  speedboat(x,z,yaw,true);return;
 }
 const load=Scores.activeCargo();
 if(load&&Math.hypot(x-load.x,z-load.z)<38){
  // The middle storage box in each shed already blocks the player.
  const a=load.x+1.75,b=load.z,top=1.16,trim=load.id==='barn'?'#c5853f':'#8095a3';
  box(a,top+.36,b,1.05,.66,.71,trim,46);
  box(a,top+.7,b,1.1,.08,.76,'#353b41',4);
  for(const side of [-1,1]){
   box(a+side*.37,top+.4,b,.074,.75,.78,'#222b31',4);
   box(a+side*.37,top+.56,b+.4,.11,.11,.024,'#ffcf78',6);
  }
  const y=top+1.31+Math.sin(t*3)*.08;
  for(let i=-3;i<=3;i++)box(a+i*.064,y+.053*Math.abs(i),b,.079,.071,.07,'#78ffe5',6);
 }
 if(County.air)countyAircraft(County.air.id,x,County.air.h,z,yaw,true);
 if(County.air){
  for(const parcel of County.air.parcels||[]){
   const time=t-parcel.start,H=parcel.h-4.9*time*time;
   if(H<=0&&County.air.job==='keys'){
    const elapsed=time-Math.sqrt(parcel.h/4.9);
    box(parcel.x,-.44+.055*Math.sin(time*3),parcel.z,1.1,.62,.82,'#e39a45',4);
    if(elapsed<1.2)for(let j=0;j<16;j++){
     const a=j*Math.PI/8,r=.56+elapsed*2.6;
     box(parcel.x+r*Math.cos(a),-.53+Math.sin(elapsed*2.62)*(.3+.27*(j%3)),parcel.z+r*Math.sin(a),.15,.18,.16,'#d6fff7',6);
    }
   }else if(H>.35){
    box(parcel.x,H,parcel.z,1.18,.72,.84,'#ae6e39',4);
    for(const s of [-1,1])box(parcel.x+s*.33,H,parcel.z,.1,.75,.87,'#302a22',4);
   }
  }
  if(!County.air.returning&&!County.air.seen&&County.air.job!=='free'){
   const [a0,b0]=County.goal(),sea=County.air.job==='keys',r=sea?11.9:15.8;
   if(sea){atlasLathe(a0,b0,[[-.7,.8],[.2,.6],[.4,.3]],'#e37032');box(a0,.92,b0,.21,1.1,.21,'#ffee77',6);}
   for(let i=0;i<48;i++){
    const a=Math.PI*i/24;
    box(a0+r*Math.sin(a),sea?.24:1.6,b0+r*Math.cos(a),.37,.72,.37,'#ffcc66',6);
   }
  }
 }

 for(const id of ['plane','heli']){
  if(County.air?.id===id)continue;
  const [a,b]=County.parked(id);
  if(Math.hypot(x-a,z-b)<93&&!Crew.team().some(q=>q.craft?.[0]===id&&Math.hypot(q.x-a,q.z-b)<9))countyAircraft(id,a,0,b,b>80?0:Math.PI);
 }
 if(Math.hypot(x+35,z+107)>48)return;
 for(const p of profile.county?.plants||[]){
  const crop=County.crops[p.type],stage=clamp(1-(p.until-now())/(crop.seconds*1000),0,1);
  if(p.watered)box(-46+p.bed*2.1,.117,-110.7,1.63,.015,6.82,'#37271f',4);
  for(let j=0;j<6;j++){
   const a=-46+p.bed*2.1,b=-108-j*1.1,h=.25+stage*.8;
   box(a,h/2,b,.11,h,.11,'#556832',4);
   for(const s of [-1,1]){
    box(a+s*h*.24,h*.8,b,.44*h,.21*h,.53*h,'#529441',4);
    if(stage>=1)box(a+s*.29,h*.93,b+.18,.19,.21,.19,crop.color,4);
   }
  }
 }
}
function buildCounty(batch,flat){
 const cream='#ece0bf',dark='#293c40',red='#9c4131',ruined=!!survival?.city;
 const line=(x,z,w,d,c=cream)=>flat(x,z,w,d,-.034,c,40);
 function fence(x,z,w){
  for(let i=0;i<=w;i+=3)box(x+i,.59,z,.16,1.28,.16,'#73543a',34);
  for(const h of [.47,.98])box(x+w/2,h,z,w,.12,.12,'#b69b74',34);
  boundary(x+w/2,z,w,.15);
 }
 // Overlapping skirts lie beyond the county fence, outside playable land.
 function ridge(dx,dz,start,span){
  const origin=dx?61:321,seed=dx*17+dz*43;
  const rows=[[0,-1],[6,3],[14,8],[22,15],[33,22],[50,13],[64,25],[82,33],[111,-1]];
  const normals=new Map();
  let prev;
  for(const [distance,level] of rows){
   const row=[];
   for(let i=0;i<=64;i++){
    const u=start+i*span/64,k=u+seed+distance*.35;
    const folds=Math.sin(k*.093)+.62*Math.sin(k*.22)+.27*Math.cos(k*.63);
    const h=level<0?level:level+folds*Math.min(level*.43,5.2)+1.18*Math.sin(k*4.51);
    const out=origin+distance+(distance?Math.sin(k*.28)*1.4:0);
    row.push(dx?[dx*out,h,u]:[u,h,dz*out]);
    if(!prev||!i)continue;
    const a=prev[i-1],b=prev[i],c=row[i],d=row[i-1];
    const quad=dx>0||dz<0?[a,b,c,d]:[d,c,b,a];
    const first=V.length;
    atlasQuad(...quad,'#547054',36);
    let index=first+3;
    for(const corner of [0,1,2,0,2,3]){
     const pt=quad[corner];
     if(!normals.has(pt))normals.set(pt,[]);
     normals.get(pt).push(index);index+=10;
    }
   }
   prev=row;
  }
  // Average light across adjacent faces without rounding off the skyline.
  for(const group of normals.values()){
   const n=[0,1,2].map(k=>group.reduce((sum,i)=>sum+V[i+k],0));
   const length=Math.hypot(...n)||1;
   for(const i of group)for(let k=0;k<3;k++)V[i+k]=n[k]/length;
  }
 }
 function pine(a,b,h){
  if(Math.abs(a)<60&&b>-320)boundary(a,b,.5,.5);
  atlasLathe(a,b,[[0,.22],[h*.76,.12]],'#725133',34,7);
  canopy(a,h*.59,b,h*.68,h*.98,a+b,.98+.14*Math.sin(a*7+b),true);
 }
 batch(0,-136,140,()=>{
  flat(0,-136,120,176,-.085,'#7c9752',36);
  flat(0,-188,520,279,-.35,'#73835b',36);
  for(const a of [-18,18]){
   flat(a,-136,7.1,176,-.05,'#717578',30);
   for(let j=-51;j>-224;j-=5)if(Math.min(Math.abs(j+100),Math.abs(j+170))>4)line(a,j,.13,2.75,'#e7c476');
   for(const s of [-1,1])for(const [b,d] of [[-72,48],[-135,62],[-199,50]])line(a+s*3.27,b,.09,d);
  }
  for(const b of [-100,-170]){
   for(const [a,w] of [[-40.775,38.45],[0,28.9],[40.775,38.45]])flat(a,b,w,7.1,-.05,'#777778',30);
   for(let a=-57;a<60;a+=5)if(Math.abs(Math.abs(a)-18)>5)line(a,b,2.5,.14,'#f2c577');
  }
  for(const s of [-1,1]){
   box(s*60.2,.45,-136,.4,.98,176,'#756447',34,true);
   for(let j=0;j<45;j++)pine(s*(62+3*Math.sin(j*7)),-54-j*6,6+3*Math.sin(j*4));
   ridge(s,0,-336,294);
  }
  ridge(0,-1,-109,218);
  box(0,.49,-320.2,120,1,.4,'#756447',34,true);
  for(let i=-6;i<=6;i++){
   pine(i*10,-323,8+Math.sin(i)*3);
  }
  for(const a of [-18,18]){
   box(a+4.9,1.5,-55,.15,3,.15,dark,46,true);
   box(a+4.9,2.6,-55,5,1.2,.14,dark,46);
   BriarArt.siteFrame(a+4.9,-54.91,0).sign('NORTH COUNTY',0,2.6,0,4.9,1.1,cream,'#245a45');
  }
 });
 for(const [a,b,w,d] of [[-40,-74,32,34],[0,-74,22,38],[-39,-144,30,32],[0,-136,22,52],[38,-79,25,25],[0,-197,22,36],[-40,-195,30,33]]){
  batch(a,b,32,()=>{
   flat(a,b,w,d,-.075,'#9a7645',36);
   for(let j=0;j<w;j+=1.25){
    const h=.24+.17*Math.sin(j*2);
    box(a-w/2+j+.55,h/2-.04,b,.84,h,d-.65,ruined?(j%3?'#615039':'#473a32'):j%3?'#9b993f':'#b4ab56',45);
   }
   // Flowering hedgerows give way to scorched stubble along the fences.
   for(let i=0;i<21;i++){
    const u=a+(i+.5)*w/21,v=b+d/2+.18+.12*Math.sin(i*31);
    const h=.28+.13*Math.cos(i*42);
    if(ruined){
     atlasBeam([u,-.05,v],[u+.26,h+.08,v],.085,'#41362a',34);
    }else{
     atlasTri([u-.32,-.05,v],[u+.09,h+.17,v],[u+.21,-.05,v+.15],'#607934',45);
     box(u+.09,h+.12,v,.14,.13,.12,['#ffc258','#f9f4db','#df7548'][i%3],45);
    }
   }
   for(let j=-2;j<=2;j++)pine(a+j*4,b-d/2-1,4+Math.cos(j*4));
   fence(a-w/2,b+d/2+.45,w);
  });
 }
 function shed(a,b,w,d,h,color,text){
  const span=w*.205;
  box(a,.002,b,w,.05,d,'#887e6e',31);
  box(a,h/2,b-d/2+.1,w,h,.2,color,34,true);
  for(const side of [-1,1]){
   box(a+side*(w/2-.11),h/2,b,.22,h,d,color,34,true);
   box(a+side*(w-span)/2,h/2,b+d/2-.11,span,h,.22,color,34,true);
   const X=a+side*(w/2-1);
   for(let i=0;i<3;i++)box(X,.51+i*.1,b+(i-1)*1.6,1.45,1+i*.2,1.45,'#88603e',34,true);
   box(a+side*w*.21,h-.18,b,.19,.15,d-.4,'#ffdb96',44);
  }
  for(let j=-w/2+.2;j<w/2;j+=.69)if(Math.abs(j)>w*.30)box(a+j,h/2,b+d/2,.065,h,.09,color,40);
  const y=h+2.15;
  for(const s of [-1,1]){
   const l=a+s*(w/2+.74);
   atlasQuad([l,h-.12,b-d/2-.7],[l,h-.12,b+d/2+.7],[a,y,b+d/2+.7],[a,y,b-d/2-.7],dark,37);
   atlasTri([a-w/2,h,b+s*d/2],[a+w/2,h,b+s*d/2],[a,y,b+s*d/2],color,34);
   box(a+s*w*.42,h*.54,b+d/2+.07,1.32,1.42,.12,'#5b858f',42);
  }
  const front=b+d/2;
  for(const side of [-1,1]){
   const u=a+side*w*.42,v=front+.16,k=h*.54;
   for(const sign of [-1,1]){
    box(u+sign*.69,k,v,.069,1.56,.09,cream,34);
    box(u,k+sign*.74,v,1.43,.085,.09,cream,34);
    if(ruined)atlasBeam([u-.74,k+sign*.56,v+.09],[u+.74,k-sign*.56,v+.09],.19,sign<0?'#876242':'#694936',34);
   }
   if(!ruined){
    box(u,k,v,.045,1.44,.07,cream);
    box(u,k,v,1.32,.047,.07,cream);
   }
   box(u,k+1.04,v,.62,.16,.34,dark,46);
   box(u,k+.96,v+.12,.46,.067,.18,ruined?'#ff421e':'#ffe2a0',44);
   if(ruined){
    for(let i=0;i<6;i++){
     const X=u+(i%3-1)*.38,Y=k-1.17+Math.sin(i*4)*.19;
     box(X,Y,v-.135,.083,.087,.056,'#2e2722',4);
    }
   }
  }
  box(a,(h+3.6)/2,front,w*.59,h-3.6,.23,dark,46);
  for(let j=0;j<3;j++)box(a,3.67+j*.18,front+.14,w*.58,.15,.085,'#77847e',46);
  box(a,h-.41,front+.18,8,1.32,.23,cream);
  BriarArt.siteFrame(a,front+.31,0).sign(ruined?({ 'ORCHARD VALE':'CROP BURN','NORTHWIND AIR':'NO EVAC','IRONWOOD MILL':'LOST CONTACT','FREIGHT DEPOT':'QUARANTINE' }[text]||text):text,0,h-.41,0,7.9,1.24,cream,ruined?'#922a20':'#244039');
  if(survival?.city)return;
  box(a,.52,front+.85,3.1,1.04,.9,'#855a38',34,true);
  box(a,1.09,front+.85,3.34,.14,1.05,cream);
  box(a,1.34,front+.85,.62,.4,.12,'#83e6bc',44);
 }
 buildIronwood(batch,flat,line,pine,shed);
 batch(-35,-112,26,()=>{
  flat(-35,-108,7,9,-.04,'#bfa77b',31);
  shed(-35,-114,10,10,5,red,'ORCHARD VALE');
  atlasLathe(-26,-116,[[0,2],[8,2],[9.5,1.3],[10,.1]],'#a7acab',46);
  boundary(-26,-116,4,4);
  for(const y of [.35,2.7,5.2,7.85])atlasLathe(-26,-116,[[y,2.04],[y+.12,2.04]],dark,46,18);
  box(-26,10.96,-116,.19,2.72,.19,dark,46);
  box(-26,12.25,-115.84,.38,.38,.62,red,46);
  for(const side of [-1,1])box(-26+.31*side,4,-113.94,.062,8,.071,dark,46);
  for(let j=1;j<20;j++)box(-26,j*.409,-113.93,.64,.053,.069,cream,46);
  for(let j=0;j<4;j++){
   const a=-46+j*2.1;
   box(a,.02,-110.7,1.8,.19,7,'#593b29',34,true);
   for(const s of [-1,1])box(a+s*.89,.15,-110.7,.11,.28,7,'#b9966b',34);
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)pine(-55+i*8,-123-j*1.8,4+j);
 });
 batch(38,-169,60,()=>{
  flat(49,-164,12,106,-.062,'#676a70',30);
  flat(32,-154,16,16,-.054,'#898f8f',31);
  flat(32,-178,19,8,-.054,'#898f8f',31);
  for(let i=-210;i<-111;i+=6){
   line(49,i,.19,3);
   for(const s of [-1,1])box(49+s*5.75,.03,i,.16,.16,.16,'#8ec4f7',44);
  }
  for(const b of [-114,-214])for(let i=-4;i<=4;i++)line(49+i,b,.54,3.4);
  for(let j=0;j<40;j++){
   const pt=(r,n)=>[32+r*Math.sin(n*Math.PI/20),-.031,-154+r*Math.cos(n*Math.PI/20)];
   atlasQuad(pt(5,j),pt(5.38,j),pt(5.38,j+1),pt(5,j+1),cream,40);
  }
  for(const s of [-1,1]){line(32+s*1.55,-154,.58,5);line(49+s*5.4,-164,.15,106,'#e3cd96');}
  line(32,-154,3.1,.58);
  shed(32,-186,18,14,5.7,'#597480','NORTHWIND AIR');

  atlasLathe(25,-201,[[0,1.42],[8,1.42],[9,2.74],[11,2.74],[11.35,3],[11.65,.2]],'#c5b79e',35,12);
  atlasLathe(25,-201,[[9.2,2.77],[10.7,2.77]],'#456376',42,12);
  boundary(25,-201,3,3);
  box(40,3,-161,.16,6,.16,dark,46,true);
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6;
   box(25+2.77*Math.cos(angle),9.94,-201+2.77*Math.sin(angle),.13,1.8,.13,dark,46);
  }
  box(25,12.42,-201,.11,1.98,.11,dark,46);
  box(25,13.47,-201,.23,.3,.23,'#ff5837',6);
 });
}

// Ironwood freight district. Keep each yard in its own visibility batch.
function buildIronwood(batch,flat,line,pine,shed){
 const steel='#32444a',rust='#a75231',paint='#e5b558',wood='#9a673a',white='#eff1dc';
 function light(a,b){
  box(a,2.8,b,.14,5.6,.14,steel,46,true);
  box(a,5.6,b,.25,.18,1.8,steel,46);
  box(a,5.48,b,.21,.09,1.76,'#ffde94',44);
  box(a,.34,b,.4,.72,.4,paint,46);
 }
 function catwalk(a,b,y,width){
  box(a,y,b,width,.19,1.24,steel,46);
  for(const s of [-1,1]){
   const z=b+s*.57;
   for(const h of [.51,1])box(a,y+h,z,width,.066,.065,paint,46);
   const bays=Math.ceil(width/2);
   for(let i=0;i<=bays;i++)box(a-width/2+width*i/bays,y+.5,z,.066,1,.066,paint,46);
   for(let i=0;i<bays;i++){
    const x=a-width/2+width*i/bays;
    atlasBeam([x,y-.14,z],[x+width/bays,y-.89,z],.105,steel,46);
   }
   box(a,y-.91,z,width,.12,.11,steel,46);
  }
 }
 function crate(a,b,hue){
  box(a,1.2,b,6,2.5,2.6,hue,46,true);
  for(const s of [-1,1]){
   for(let j=-2.8;j<3;j+=.36)box(a+j,1.2,b+s*1.31,.08,2.36,.06,hue,46);
   for(const y of [.1,2.34])box(a,y,b+s*1.33,6,.1,.11,steel,46);
   for(const side of [-1,1])box(a+s*3.03,1.2,b+side*.51,.07,2.29,.09,white,46);
  }
  box(a-1.85,1.6,b+1.36,1.3,.45,.04,white,40);
 }
 batch(0,-272,80,()=>{
  flat(0,-272,120,96,-.085,'#68744d',36);
  for(const side of [-1,1]){
   box(side*60.2,.45,-272,.4,.98,96,wood,34,true);
   for(const [a,b,len] of [[18,-272,96],[48,-268,40.9]]){
    flat(a*side,b,7.1,len,-.05,'#767a7c',30);
    for(let j=b-len/2+3;j<b+len/2-1;j+=5){
     if(Math.min(Math.abs(j+244),Math.abs(j+292))<5)continue;
     line(a*side,j,.14,2.6,paint);
     for(const s of [-1,1])line(a*side+s*3.28,j,.1,4.8);
    }
   }
   for(let j=0;j<10;j++)pine(side*(55+j%3),-235-j*8,5+(j*7)%4);
   for(const a of [6,30,42])pine(a*side,-316,6+a%5);
   const a=side*18+5;
   box(a,1.6,-231,.18,3.2,.18,steel,46,true);
   box(a,2.8,-231,5.4,1.26,.18,steel,46);
   BriarArt.siteFrame(a,-230.88,0).sign('IRONWOOD',0,2.8,0,5.3,1.2,white,'#874424');
  }
  for(const b of [-244,-292]){
   for(const [a,w] of [[-40.775,38.45],[0,28.9],[40.775,38.45]])flat(a,b,w,7.1,-.05,'#737779',30);
   for(let a=-56;a<58;a+=5)if(Math.min(Math.abs(Math.abs(a)-18),Math.abs(Math.abs(a)-48))>5)line(a,b,2.5,.14,paint);
   for(const a of [-43,-13,13,43])light(a,b+4.8);
  }
 });
 batch(-33,-267,34,()=>{
  flat(-33,-268,21,40,-.065,'#918571',31);
  shed(-33,-258,16,12,6.3,'#92452f','IRONWOOD MILL');
  catwalk(-37,-266,7.6,10);
  for(const a of [-41,-37]){
   atlasBeam([a,9,-267],[a,8,-260],.56,steel,46);
   for(const h of [2,5,8,11])atlasLathe(a,-267,[[h,1],[h+.14,1]],steel,46,12);
   box(a,13.7,-267,.28,.22,.28,'#ff6448',44);
   atlasLathe(a,-267,[[0,1.18],[1,1.18],[1,.88],[13,.69],[13.6,.76]],rust,33,12);
   boundary(a,-267,2.36,2.36);
   for(let y=6;y<13;y+=3)atlasLathe(a,-267,[[y,.94],[y+.72,.91]],white,35,12);
  }
  for(const a of [-38,-28])for(const b of [-275,-282]){
   for(let i=0;i<5;i++)box(a,.18+i*.38,b,7-i*.24,.36,3.6,i%2?wood:'#c18c54',34);
   for(const k of [-2,2])box(a+k,.9,b,.12,1.94,3.64,steel,46);
   boundary(a,b,7,3.65);
  }
 });
 batch(0,-275,30,()=>{
  flat(0,-268,27,40,-.06,'#85857c',31);
  for(const a of [-11,11]){
   box(a,3.25,-279,.28,6.6,16,'#54636a',46,true);
   for(let j=0;j<5;j++)box(a*.97,4,-285+j*3, .12,1.8,2.45,'#97afb3',42);
  }
  for(const b of [-287,-271]){
   for(const a of [-7.25,7.25])box(a,3.24,b,7.5,6.6,.26,steel,46,true);
   box(0,5.75,b,7,1.56,.26,steel,46);
   box(0,5.48,b,6,.35,.34,paint,46);
  }
  box(0,6.66,-279,23,.35,17,'#52636a',37);
  for(const b of [-285,-279,-273]){
   box(0,6.28,b,22,.36,.29,steel,46);
   box(0,6.05,b,6,.12,.25,white,44);
  }
  // Leave both entrances clear for drivers making a delivery.
  catwalk(0,-271,7.9,22);
  box(0,5.92,-270.72,7.4,1.48,.23,steel,46);
  BriarArt.siteFrame(0,-270.58,0).sign(survival?.city?'SECTOR LOST':'RECEIVING  01',0,5.92,0,7.2,1.31,white,survival?.city?'#892a22':steel);
  for(const s of [-1,1]){
   line(s*3,-277,.12,21,paint);
   for(let j=0;j<7;j++)line(s*(.65+j*.32),-265-j*.22,.32,.21,paint);
   for(let j=0;j<12;j++){
    const a=s*(4+j*.59);
    box(a,2.5,-270.81,.065,5.05,.09,'#537179',46);
    line(a,-270,.26,1.24,paint);
   }
   for(const h of [.38,.95,1.52,2.09])box(s*3.62,h,-270.76,.28,.24,.17,paint,46);
   box(s*3.77,4.45,-270.63,.22,.78,.21,'#7bf2bf',44);
   for(const b of [-282,-276]){
    box(s*6,6.86,b,3,.62,2.7,steel,46);
    for(let j=-3;j<=3;j++)box(s*6+j*.36,7.2,b,.16,.09,2.25,'#82918f',46);
   }
  }
  crate(-7,-282,'#904731');crate(7,-276,'#356e72');
  box(1.25,.54,-279,1.6,1.2,1.6,wood,34,true);
  for(const a of [-8,8])crate(a,-256,'#356e72');
  for(const a of [-11,11])light(a,-269);
 });
 batch(33,-280,38,()=>{
  flat(33,-268,21,40,-.062,'#858478',31);
  for(let i=0;i<4;i++)for(const s of [-1,1])crate(33+s*5,-254-i*8,[rust,steel,'#39767b',paint][(i+s+1)%4]);
  for(const b of [-260,-276]){
   for(const a of [24,42]){
    box(a,4.4,b,.7,8.9,.8,paint,46,true);
    box(a,.8,b,1,1.65,1,steel,46);
   }
   catwalk(33,b,10.43,19);
   for(const s of [-1,1]){
    const a=33+9*s;
    atlasBeam([a,5.9,b],[a-3*s,8.6,b],.29,paint,46);
    box(a,11.52,b,.24,.27,.24,'#ff6741',44);
    box(a-1.5*s,8.36,b,1.32,.14,.64,white,44);
    for(let j=0;j<6;j++)box(a,1.9+.41*j,b,.75,.18,.85,steel,46);
   }
   box(33,9,b,20,1.1,1.1,paint,46);
   box(33,8.25,b,3,.6,1.5,steel,46);
   for(const a of [32,34])box(a,6.8,b,.07,2.4,.07,steel,46);
   box(33,5.54,b,3.6,.32,.53,paint,46);
  }
  flat(33,-305,21,17,-.065,'#82817b',31);
  shed(33,-306,18,12,6,'#306774','FREIGHT DEPOT');
  for(const a of [-37,-28,-8,8])for(let j=0;j<3;j++)pine(a+j*1.9,-302-j*3,5+j);
 });
}
