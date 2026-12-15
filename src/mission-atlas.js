'use strict';
const MissionAtlas=(()=>{
 let basis,mask,prior,trail=[],stamp;
 const width=105,depth=85;
 // Five samples per map cell let the route avoid furniture between cell centres.
 function index(X,Z){
  return Math.round((X/T+10)*5+2)+width*Math.round((Z/T+8)*5+2);
 }
 function point(i){return [((i%width-2)/5-10)*T,((Math.floor(i/width)-2)/5-8)*T];}
 function rebuild(){
  basis=sol;stamp=null;
  mask=new Uint8Array(width*depth);
  for(const s of sol){
   const l=Math.max(0,Math.ceil((s.l-.24)*5/T+52)),r=Math.min(width-1,Math.floor((s.r+.24)*5/T+52));
   const u=Math.max(0,Math.ceil((s.f-.24)*5/T+42)),d=Math.min(depth-1,Math.floor((s.k+.24)*5/T+42));
   for(let j=u;j<=d&&l<=r;j++)mask.fill(1,j*width+l,j*width+r+1);
  }
 }
 function search(X,Z){
  if(basis!==sol)rebuild();
  const start=index(X,Z);
  prior=new Int16Array(mask.length).fill(-1);
  if(start<0||start>=mask.length||mask[start])return;
  const q=[start];prior[start]=start;
  for(let i=0;i<q.length;i++){
   const a=q[i];
   for(const j of [a-width,a+width,a-1,a+1]){
    if(prior[j]!==-1||mask[j]||Math.abs(j%width-a%width)>1)continue;
    prior[j]=a;q.push(j);
   }
  }
 }
 function route(X,Z){
  const out=[];let a=index(X,Z);
  if(!(prior[a]>=0))return out;
  while(prior[a]!==a){out.push(point(a));a=prior[a];}
  out.push(point(a));return out.reverse();
 }
 function trim(){
  const ac=opsAccent[mi];
  for(let a=OP_L;a<=OP_R;a++)for(let b=OP_U;b<=OP_D;b++){
   if(ord(a,b)!=='#')continue;
   const [X,Z]=world(a,b);
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(ord(a+u,b+v)==='#')continue;
    const A=X+u*(T/2+.012),B=Z+v*(T/2+.012);
    box(A,1.04,B,u?.024:T,.077,u?T:.024,ac,4);
    box(A,2.85,B,u?.032:T,.14,u?T:.032,'#3b4549',4);
    if((a+b+mi)%3===0)box(A+u*.03,2.68,B+v*.03,u?.05:.91,.045,u?.91:.05,ac,6);
   }
  }
 }
 function draw(g,ox,oy,w){
  const exits=M.doors.filter((_,i)=>i===0||field.mode!=='escape');
  g.save();
  for(const o of M.doors){
   const X=ox+(o.a+.5)*w,Y=oy+(o.b+.5)*w;
   g.fillStyle=exits.includes(o)?'#80edbc':'#9eb5cd';
   g.fillRect(X-7,Y-7,14,14);
   if(mapMode===2){
    g.font='bold 12px system-ui';g.textAlign=o.dx>0?'right':o.dx<0?'left':'center';
    g.lineWidth=3;g.strokeStyle='#10242e';
    g.strokeText(o.label,X,Y+21);g.fillText(o.label,X,Y+21);
   }
  }
  const pending=field.nodes.filter(n=>!n.done);
  const goals=field.done||field.guide?exits.map(o=>world(o.a,o.b)):
   pending.filter(n=>field.mode!=='sequence'||pending.length===1||n.j!==2).map(n=>[n.x,n.z]);
  const key=[index(x,z),...goals.flat(),!!approach].join('/');
  if(basis!==sol||stamp!==key){
   trail=[];
   if(!approach&&goals.length){
    search(x,z);
    for(const p of goals){
     const line=route(...p);
     if(line.length&&(!trail.length||line.length<trail.length))trail=line;
    }
   }
   stamp=key;
  }
  if(trail.length){
   g.lineWidth=3;g.strokeStyle=field.done?'#80edbc':'#ffd183';g.setLineDash([4,5]);g.beginPath();
   for(const [X,Z] of trail)g.lineTo(ox+(X/T+13.5)*w,oy+(Z/T+11.5)*w);
   g.stroke();
  }
  g.restore();
 }
 return {trim,draw,search,route};
})();
