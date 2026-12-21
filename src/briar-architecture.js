'use strict';

// A facade's local X points to the viewer's right, local Z points out of the wall.
const BriarArt=(()=>{
 const palettes=[
  ['#a56149','#e9d2aa','#214549','#af4330',32],
  ['#e6d1b0','#fff1d6','#293f44','#15514d',33],
  ['#954f39','#dbbb8a','#263f38','#317768',32],
  ['#dbad71','#fff0d6','#39454b','#c75a38',35],
  ['#849da0','#efe0c5','#173d48','#357583',35],
  ['#ede2cf','#f9ecce','#554033','#9c4744',33]
 ];
 const graphite='#26333c',brass='#dea857',milk='#f6e7c7';
 function siteFrame(cx,cz,side){
  const [a,b]=[[1,0],[0,1],[-1,0],[0,-1]][side];
  const point=(x,y,z)=>[cx+a*x-b*z,y,cz+b*x+a*z];
  function block(x,y,z,w,h,d,c,m=40,solid=false){
   box(...point(x,y,z),a?w:d,h,a?d:w,c,m,solid);
  }
  function pane(x,y,z,w,h,c,m=40){
   atlasQuad(point(x-w/2,y-h/2,z),point(x+w/2,y-h/2,z),point(x+w/2,y+h/2,z),point(x-w/2,y+h/2,z),c,m);
  }
  function sign(text,x,y,z,w,h,fg,bg){
   const [u,v,du,dv]=CityRender.label(text,fg,bg);
   for(const [i,j] of [[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]])V.push(...point(x+w*(i-.5),y+h*(.5-j),z),-b,0,a,u+i*du,v+j*dv,1,50);
  }
  return {block,pane,sign,point};
 }
 function frame(p,side){
  return siteFrame(p.x+([0,-1,0,1][side])*p.w/2,p.z+([1,0,-1,0][side])*p.d/2,side);
 }
 function windowBay(f,x,y,w,h,trim,lit,balcony,shutters){
  const {pane,block}=f;
  pane(x,y,.013,w+.23,h+.23,'#292e2e');
  pane(x,y,.022,w+.11,h+.12,trim);
  pane(x,y,.031,w,h,'#34546a',lit?43:42);
  pane(x,y,.043,.046,h,trim);pane(x,y+.12,.045,w,.057,trim);
  if(w>1.12)for(const dir of [-1,1])pane(x+dir*w*.32,y,.042,.025,h,graphite);
  block(x,y-h/2-.086,.098,w+.36,.129,.235,trim,35);
  if(shutters){
   for(const side of [-1,1]){
    const sx=x+side*(w*.5+.245);
    block(sx,y,.055,.285,h+.09,.098,'#315e55',34);
    for(let j=0;j<7;j++)pane(sx,y-h*.38+j*h*.127,.112,.26,.035,'#233e38');
   }
  }else block(x,y+h/2+.16,.073,w+.34,.14,.17,trim,35);
  if(balcony){
   const by=y-h/2;
   block(x,by-.065,.34,w+.56,.12,.72,trim,35);
   block(x,by+.7,.685,w+.54,.058,.056,graphite,46);
   block(x,by+.17,.685,w+.52,.041,.048,graphite,46);
   for(let i=0;i<=9;i++)pane(x+(i/9-.5)*(w+.5),by+.34,.69,.033,.70,graphite);
   for(const s of [-1,1])block(x+s*(w+.25),by+.7,.337,.045,.052,.68,graphite,46);
  }
 }
 function awning(f,x,y,width,tint){
  const {block,point}=f;
  const count=2*Math.floor(width/.63)+1,u=width/count;
  for(let i=0;i<count;i++){
   const a=x-width/2+i*u,b=a+u,col=i%2?milk:tint;
   const p=point(a,y,.06),q=point(b,y,.06),r=point(b,y-.39,1.08),s=point(a,y-.39,1.08);
   atlasQuad(p,s,r,q,col,41);atlasQuad(q,r,s,p,col,41);
   block(a+u/2,y-.485,1.08,u,.19,.035,col,41);
  }
  for(const s of [-1,1])atlasBeam(point(x+s*(width*.5-.07),y-.58,.08),point(x+s*(width*.5-.07),y-.42,1.04),.038,graphite,46);
 }
 function storefront(p,f,open,owned){
  const {block,pane,sign}=f,w=p.w;
  const [,trim,paint,stripe]=palettes[p.style],span=(w-2.05)/2,center=(w+2.05)/4;
  const bg=owned?'#15544b':paint;
  for(const s of [-1,1]){
   const X=s*center;
   block(X,1.76,.074,span,3.51,.14,bg,41,open);
   const pos=f.point(X,0,.155);
   boundary(pos[0],pos[2],span,.31);
   block(X,.37,.165,span-.1,.69,.12,paint,34);
   pane(X,.36,.236,span-.31,.45,brass);pane(X,.36,.246,span-.365,.40,paint,41);
   pane(X,1.66,.174,span-.26,1.85,'#345169',43);
   const bays=Math.max(2,Math.ceil(span/1.45));
   for(let i=1;i<bays;i++)block(X+span*(i/bays-.5),1.70,.198,.048,1.93,.088,paint);
   for(const y of [.75,2.31,2.61])block(X,y,.21,span,.058,.105,trim);
   block(s*(w/2-.135),1.68,.216,.235,3.36,.23,trim,35);
   block(s*.972,1.54,.133,.145,3.09,.235,paint);
   if(span>=1.6)awning(f,X,2.995,span-.24,stripe);
  }
  if(!open){
   block(0,1.37,.052,1.82,2.74,.10,paint,34);
   for(const s of [-1,1]){
    block(s*.434,1.57,.127,.77,1.83,.035,'#28434c',42);
    block(s*.09,1.14,.178,.036,.46,.07,brass,46);
    pane(s*.436,.36,.111,.7,.39,bg);
   }
  }
  block(0,3.23,.145,w-.2,.64,.24,bg,41);
  for(const y of [2.94,3.515])block(0,y,.278,w-.16,.042,.045,brass,46);
  sign(p.sign,0,3.235,.275,Math.min(w-.48,p.sign.length*.353+.74),.545,'#ffe4ab',bg);
  block(0,3.644,.122,w+.09,.134,.46,trim,35);
  if(!open&&p.kind!=='row')sign(p.kind==='visit'?'OPEN':owned?'MANAGE':'FOR SALE',-.425,1.555,.166,.65,.235,'#fff7d4',bg);
  if(owned){
   const level=living().frontLevels[p.id]||1;
   for(let i=0;i<level;i++)block((i-(level-1)/2)*.16,2.82,.20,.078,.078,.028,brass,44);
  }
 }
 function upper(p,side,start=1){
  const f=frame(p,side),w=side%2?p.d:p.w,[wall,trim,paint]=palettes[p.style];
  // No window trim in a narrow party-wall gap.
  if(side%2&&Briar.sites.some(q=>q.id!==p.id&&Math.abs(q.z-p.z)<(p.d+q.d)/2&&
    (q.x-p.x)*(side===1?-1:1)>0&&Math.abs(q.x-p.x)-(p.w+q.w)/2<.78))return;
  const count=Math.max(2,Math.floor(w/2.28));
  for(let level=start;level<p.levels;level++){
   const y=level===0?1.72:3.95+(level-1)*3.08+1.48;
   for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5);
    const lit=(i*23+side*13+level*31+p.style)%7<2;
    windowBay(f,x,y,Math.min(w/count*.50,1.53),level===0?1.84:1.62,trim,lit,
     level===1&&(p.style===1||p.style===2)&&side%2===0,p.style===3&&level>0&&side%2===0);
   }
   f.block(0,y+1.42,.045,w,.074,.116,trim,35);
  }
  if(p.levels>1){
   for(const s of [-1,1])f.block(s*(w/2-.15),(p.h+3.7)/2,.034,.226,p.h-3.72,.103,trim,35);
   if(side%2===0&&p.style!==4){
    for(let j=0;j<count*3;j++)f.block(w*((j+.5)/(count*3)-.5),p.h-.045,.157,.127,.18,.25,trim,35);
   }
  }
 }
 function roof(p){
  const [wall,trim,paint]=palettes[p.style];
  box(p.x,p.h+.07,p.z,p.w+.26,.16,p.d+.32,trim,35);
  box(p.x,p.h+.22,p.z,p.w+.34,.16,p.d+.48,paint,46);
  box(p.x,p.h+.31,p.z,p.w+.16,.06,p.d+.16,'#746969',37);
  const X=p.x+p.w*.22,Z=p.z-p.d*.23;
  box(X,p.h+.88,Z,1.22,1.08,.92,wall,32);
  box(X,p.h+1.49,Z,1.43,.155,1.11,trim,35);
  if(p.levels>=4){
   box(p.x-1.5,p.h+.87,p.z,2.22,1.09,2.06,'#93988c',46);
   for(let j=0;j<5;j++)box(p.x-1.5,p.h+.54+j*.153,p.z+1.044,1.86,.065,.04,graphite,46);
  }
 }
 function retailInside(p){
  const [wall,trim,paint]=palettes[p.style],back=p.z+p.d/2,front=p.z-p.d/2;
  box(p.x,.011,p.z,p.w,.04,p.d,'#976948',34);
  box(p.x,1.865,back-.105,p.w,3.73,.21,wall,35,true);
  for(const s of [-1,1])box(p.x+s*(p.w/2-.10),1.865,p.z,.20,3.73,p.d-.001,wall,35,true);
  const counter=p.kind==='market'?2.9:p.x,Z=p.kind==='market'?23.54:front+4.33;
  box(counter,.54,Z,2.58,1.08,.69,paint,34,true);
  box(counter,1.11,Z,2.68,.085,.78,trim,35);
  box(counter+.73,1.285,Z,.36,.27,.28,graphite,46);
  box(counter+.73,1.29,Z-.15,.32,.19,.03,'#86e4c8',44);
  const attendantX=p.kind==='market'?2.9:p.x,attendantZ=p.kind==='market'?24.16:front+5.1;
  if(!survival?.city)boundary(attendantX,attendantZ,.52,.45);
  const posters={
   clothes:['SPRING COLLECTION','TAILORING'],nightowl:['ESPRESSO   3','COLD BREW   5'],
   hardware:['TOOLS & SUPPLIES','PICKUP'],mart:['FRESH PRODUCE','DAILY SPECIALS']
  };
  const rear=siteFrame(p.x,back-.22,2);
  for(const side of [-1,1]){
   const X=p.x+side*(p.w/2-.41);
   const panelW=Math.min(2.85,p.w*.37);
   rear.block(side*p.w*.205,2.03,.03,panelW,1.52,.05,paint,34);
   rear.sign(posters[p.id][side>0?0:1],side*p.w*.205,2.22,.07,panelW-.1,.39,'#ffe6ae',paint);
   for(let j=0;j<3;j++)rear.pane(side*p.w*.205,1.86-j*.16,.074,panelW*(.53+.07*j),.023,trim);
   if(p.id==='clothes'){
    box(X,1.87,p.z,.075,.07,4.7,brass,46);
    box(X,.27,p.z,.58,.48,4.82,paint,34,true);
    for(let i=0;i<13;i++){
     const Z=p.z+(i-6)*.335,col=['#ab6046','#588275','#e3bd75','#384350','#d3ba99'][(i>>1)%5];
     box(X,1.715,Z,.035,.29,.032,brass,46);
     box(X,1.22,Z,.39,.83,.21,col,41);
     for(const d of [-1,1])box(X+d*.235,1.40,Z,.094,.32,.20,col,41);
    }
    continue;
   }
   for(let j=0;j<4;j++){
    box(X,.54+j*.48,p.z,.56,.074,p.d*.77,paint,34,j===0);
    for(let i=0;i<12;i++){
     const Z=p.z+(i-5.5)*p.d*.06,Y=.582+j*.48;
     const color=[trim,'#ab6046','#d3a347','#538177','#435065'][(i*3+j)%5];
     if(p.id==='nightowl'||(p.id==='mart'&&side===1)){
      atlasLathe(X,Z,[[Y,.091],[Y+.21,.098],[Y+.25,.063],[Y+.3,.06],[Y+.315,0]],color,41,6);
      if(j%2===0)box(X-side*.09,Y+.12,Z,.02,.11,.103,trim);
     }else{
      const h=.21+((i+j)%3)*.068;
      box(X,Y+h/2,Z,.36,h,.29,color,41);
      box(X-side*.186,Y+h*.63,Z,.015,.075,.18,trim);
     }
    }
   }
  }
  for(const i of [-1,0,1])box(p.x+i*p.w*.265,3.26,p.z,1.1,.078,.5,'#ffe1ae',44);
  box(p.x,3.43,p.z,p.w,.2,p.d,'#c9c4ac',35);
 }
 function motors(p){
  const f=frame(p,2);
  const front=p.z-p.d/2;
  box(p.x,1.865,p.z,p.w,3.73,p.d,'#254856',42,true);
  for(let i=-4;i<=4;i++)f.block(i*1.94,1.82,.11,.089,3.68,.18,graphite,46);
  f.block(0,3.32,.21,p.w,.69,.32,graphite);
  f.sign(p.sign,0,3.32,.39,5.7,.64,'#f1c891',graphite);
  f.block(0,2.88,.65,p.w,.086,1.48,brass,46);
  f.block(0,1.02,.39,1.24,.59,.23,graphite,46);
  boundary(p.x,front-.26,1.24,.52);
  f.sign('SHOWROOM',0,1.05,.523,1.18,.36,'#b9ecd7',graphite);
  for(const s of [-1,1]){
   const face=frame(p,s===1?3:1);
   for(let k=0;k<6;k++)face.block(-5+k*2,1.8,.04,.065,3.6,.09,graphite,46);
   face.block(0,3.3,.08,p.d,.5,.18,graphite);
  }
  for(const [i,id] of ['coupe','luxury'].entries()){
   const x0=p.x+(i?5:-5),z0=front-1.18;
   streetCar(id,x0,z0,Math.PI/2,false,true);
   boundary(x0,z0,fleetSize[id][2],fleetSize[id][0]);
  }
 }
 // Ground floors use the outdoor coordinate system, so actors, sight lines
 // and the camera can cross thresholds without a loading transition.
 function hall(p){
  const [wall,trim,paint]=palettes[p.style],back=p.z-p.face*p.d/2;
  const storage=['customs','exchange','foundry','quay','lofts','hardware'].includes(p.id);
  box(p.x,.002,p.z,p.w,.048,p.d,storage?'#98948a':'#976548',storage?31:34);
  box(p.x,1.86,back+p.face*.11,p.w,3.72,.22,wall,35,true);
  box(p.x,3.61,p.z,p.w,.21,p.d,trim,35);
  for(const side of [-1,1]){
   const edge=p.x+side*(p.w/2-.12);
   box(edge,1.86,p.z,.24,3.72,p.d,wall,35,true);
   box(edge-side*.13,1.07,p.z,.045,.12,p.d,paint,41);
   const a=edge-side*.64;
   if(storage){
    for(let i=0;i<3;i++){
     const b=p.z+(i-1)*p.d*.23,h=.66+(i+1)%3*.39;
     box(a,h/2,b,.98,h,1.08,'#916642',34,true);
     for(const y of [.14,h-.09])box(a,y,b,1,.083,1.1,'#433d37',46);
    }
   }else{
    box(a,.31,p.z,.88,.58,2.42,paint,41,true);
    box(a+side*.34,.86,p.z,.2,.67,2.42,paint,41);
    for(const i of [-1,1])box(a,.65,p.z+i*.6,.84,.13,1.12,trim,41);
   }
   box(p.x+side*p.w*.25,3.47,p.z,1.34,.08,.29,survival?.city?'#d47042':'#ffe2a7',44);
  }
  const f=siteFrame(p.x,back+p.face*.23,p.face>0?0:2);
  f.sign(p.sign,0,2.06,.02,Math.min(5,p.w-.7),.65,trim,paint);
  if(p.kind==='row'){
   const q=Briar.cabinets.find(q=>q.id===p.id),supply=survival?.city;
   const rack=siteFrame(q.x,q.z,q.face>0?0:2),accent=supply?'#ce99ff':'#ffd177';
   rack.block(0,1,0,1.14,1.86,.65,graphite,46,true);
   rack.block(0,.9,.34,1,1.4,.045,'#465557',41);
   rack.sign(supply?'SUPPLY':'VAULT',0,1.76,.34,.98,.24,accent,'#142131');
   for(const i of [-1,1]){
    rack.block(-.47,.9+i*.43,.39,.09,.21,.09,brass,46);
    rack.block(0,.9+i*.63,.37,.84,.025,.02,accent,6);
   }
   rack.block(.26,.97,.39,.31,.49,.055,graphite,41);
   for(let i=0;i<9;i++)rack.block(.18+i%3*.08,.87+Math.floor(i/3)*.09,.43,.05,.05,.02,accent,6);
   rack.block(-.18,1,.44,.28,.06,.12,milk,46);
  }
  if(!storage)box(p.x,.035,p.z,Math.min(p.w*.49,4),.01,p.d*.62,paint,41);
 }
 function build(p){
  const [wall,trim,paint,stripe,mat]=palettes[p.style],front=p.face===1?0:2;
  const owned=cityState().lots[p.id],open=p.kind==='market'||p.kind==='kiosk';
  const enter=p.kind==='row'||!!survival?.city;
  if(open)retailInside(p);
  else if(enter)hall(p);
  else if(p.kind==='motors')motors(p);
  else box(p.x,1.86,p.z,p.w,3.74,p.d,wall,mat,true);
  if(enter||p.kind!=='motors')storefront(p,frame(p,front),enter||open,owned);
  box(p.x,(p.h+3.73)/2,p.z,p.w,p.h-3.73,p.d,wall,mat);
  for(let i=0;i<4;i++)upper(p,i,i===front||open||p.kind==='motors'?1:0);
  roof(p);
 }
 function hq(){
  // The playable office has its own ground-level floor plan. The shell starts above it.
  const p=Briar.byId.home;
  const right=renovated('wing')?11:5;
  const main={...p,x:0,z:0,w:10,d:11};
  const f=frame(main,0),paint='#284541',trim='#dfd6bc';
  for(const [x,w] of [[-2.5,5],[3.45,3.1]]){
   f.block(x,1.55,0,w,3.1,.22,'#9d5941',32,true);
   const center=x<0?-2.46:3.46;
   for(const y of [.57,2.39])f.block(center,y,.125,x<0?3.58:2.34,.12,.28,trim,35);
   f.block(center,1.48,.118,x<0?3.36:2.12,1.72,.028,paint);
   f.pane(center,1.48,.14,x<0?3.14:1.90,1.49,'#4a6668',42);
   for(const j of [-1,0,1])f.block(center+j*(x<0?.78:.49),1.49,.164,.056,1.51,.083,trim);
  }
  f.block(.95,2.84,0,1.9,.62,.22,paint);
  for(const x of [.02,1.88])f.block(x,1.27,.017,.09,2.54,.28,paint);
  if(renovated('wing'))f.block(8,1.55,0,6,3.1,.22,'#9d5941',32,true);
  const brand=renovated('sign')?'CORSONES CONSULTING':'CORSONES  /  SUITE B';
  f.block(0,2.91,.22,10,.60,.29,paint);
  f.sign(brand,0,2.91,.375,6.4,.58,'#f2ce83',paint);
  f.block(0,3.25,.24,10.22,.11,.53,trim,35);
  f.block(.95,2.54,.59,2.72,.09,1.32,brass,46);
  // Continuous brick cladding covers the annex, the east return and the expansion.
  for(const [X,Z,side,w,n] of [[-8.5,3.42,0,7,3],[-12.12,-1.1,1,8.8,3],[right+.12,0,3,11,4],[-5.12,4.5,1,2,0],...(right>5?[[8,5.62,0,6,2]]:[])]){
   const front=siteFrame(X,Z,side);
   front.block(0,1.55,-.01,w,3.12,.03,'#9d5941',32);
   for(let j=0;j<n;j++)windowBay(front,((j+.5)/n-.5)*w,1.54,1.34,1.55,trim,j%2===0,false,false);
   front.block(0,3.135,.02,w,.16,.22,trim,35);
   front.block(0,.24,.04,w,.46,.11,'#887464',33);
  }
  const annex=siteFrame(-8.5,3.42,0);
  annex.block(0,2.81,.079,6.81,.42,.118,paint);
  annex.sign('CORSONES  /  ANNEX',0,2.81,.147,4.27,.4,'#ffe4ab',paint);
  const parts=[{...main,w:right+5,x:(right-5)/2,h:9.9},{...p,w:7,d:8.8,x:-8.5,z:-1.1,h:6.86,levels:2}];
  for(const q of parts){
   box(q.x,(q.h+3.15)/2,q.z,q.w,q.h-3.15,q.d,'#935038',32);
   for(let j=0;j<4;j++)if(!(j===3&&q.x<0)&&!(j===1&&q.x>=0))upper(q,j);
   roof(q.x<0?{...q,x:q.x-.09,w:q.w-.18}:q);
  }
 }
 function skyline(){
  // Outlying buildings are outside the accessible street grid.
  for(let edge=1;edge<3;edge++)for(let j=0;j<(edge===0?13:17);j++){
   const X=(j-(edge===0?6:8))*9.4,offset=68+Math.sin(j*8+edge)*2;
   const a=edge===0?X:edge===1?-offset:offset,z=edge===0?-offset+10:X;
   if(z<-42)continue;
   const h=7+((j*13+edge*7)%9)*3.1,w=8.8;
   box(a,h/2,z,w,h,w,['#92877c','#7b8e95','#ab9078','#657887'][(j+edge)%4],35);
   box(a,h+.15,z,w+.25,.3,w+.25,graphite);
   for(const side of edge===0?[0,1,3]:edge===1?[2,3,0]:[2,1,0]){
    const F=frame({x:a,z,w,d:w},side);
    for(let k=2;k<h-.84;k+=3.1){
     F.pane(0,k,.052,7.8,1.55,'#39515a',42);
     if((j+side+Math.round(k))%5===0)F.pane(1.6,k,.094,1.1,1.5,'#40434a',43);
    }
    for(let i=-3;i<=3;i++)F.pane(i*1.08,h/2,.106,.145,h,'#858683');
   }
  }
 }
 return {build,hq,skyline,siteFrame};
})();
