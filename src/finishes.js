'use strict';

// RGB stores the finish, alpha stores roughness. A 2 x 4 atlas fits WebGL 1's
// 2048px texture limit, including the border retained around each panel.
const armMat={cyclone:73,kestrel:72,ranger:74,meridian:75,frost:70,arc:71,nova:77,glock:70,usp:71,mp5:72,ak:73,m4:74,awp:75,raygun:76,rocket:77};
function armSkins(){
 const palette=[[69,82,96],[58,57,65],[65,83,86],[135,79,45],[67,81,62],[119,118,86],[36,115,121],[150,89,49]];
 const N=512,pixels=new Uint8ClampedArray(N*N*8*4);
 let seed=57439;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<8;i++){
  const ox=i%2*N,oy=(i>>1)*N,base=palette[i];
  const cloudy=new Float32Array(N*N);
  for(const size of [64,24,8,3]){
   const w=Math.ceil(N/size)+1,grid=Float32Array.from({length:w*w},()=>random()-.5);
   for(let y=0;y<N;y++){
    const row=Math.floor(y/size)*w,fy=y/size%1;
    for(let x=0;x<N;x++){
     const j=row+Math.floor(x/size),fx=x/size%1;
     cloudy[y*N+x]+=((grid[j]*(1-fx)+grid[j+1]*fx)*(1-fy)+(grid[j+w]*(1-fx)+grid[j+w+1]*fx)*fy)*(size===64?1:.52);
    }
   }
  }
  for(let y=0;y<N;y++){
   const brushed=(random()-.5)*10;
   for(let x=0;x<N;x++){
    const j=((oy+y)*N*2+ox+x)*4,dust=cloudy[y*N+x],grain=random()-.5;
    const edge=Math.min(x,y,N-1-x,N-1-y),wear=Math.max(0,1-edge/(3+15*Math.abs(dust)));
    const chip=wear+grain*.31+dust*.52>.77?1:0;
    let patina=grain*15+brushed+19*dust,rough=.46+dust*.19+grain*.17;
    if(i===1||i===4){patina+=grain*22+Math.sin(x*.62)*Math.sin(y*.62)*7;rough+=.23;}
    if(i===2)patina+=8*Math.sin((x+y)*.49)*Math.sin((x-y)*.49);
    if(i===3){
     const ring=y*.36+5*dust+2*Math.sin(x*.023+y*.018);
     patina+=14*Math.sin(ring)+9*Math.sin(ring*2.15);rough+=.1;
    }
    if(i===5)patina+=dust>.24?26:dust<-.23?-31:0;
    if(i===6){patina+=Math.cos((x-y)*.15)*5;rough-=.22;}
    if(i===7)patina+=Math.sin(x*.84)*4+grain*15;
    // Inlaid border and a stamped batch mark with a worn lower lip.
    if(edge>21&&edge<27)patina+=edge<25?-26:18;
    if(y>395&&y<447&&x>60&&x<196){
     const notch=Math.floor((x-60)/9),mark=(x-60)%9;
     if((notch+i)%5!==0&&y<441-(notch*7+i*3)%15&&mark<5){
      patina+=mark<4?-36:25;rough+=.18;
     }
    }
    for(let k=0;k<3;k++)pixels[j+k]=(base[k]+patina+wear*41)*(1-chip)+chip*(170+grain*54+k*6);
    pixels[j+3]=255*(rough-wear*.2-chip*.2);
   }
  }
  // Broken hairline scuffs, kept inside each swatch.
  for(let i=0;i<160;i++){
   const x=random()*N,y=random()*N,slope=random()*.82-.41,len=random()**3*98+3;
   for(let j=0;j<len;j++){
    const u=Math.floor(x+j),v=Math.floor(y+j*slope);
    if(u>=N||v<0||v>=N||random()<.19)continue;
    const at=((oy+v)*2*N+ox+u)*4;
    for(let k=0;k<3;k++)pixels[at+k]+=Math.sin(j/len*Math.PI)*58;
    pixels[at+3]*=.53;
   }
  }
 }
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N*2,N*4,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixels.buffer));
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.uniform1i(un.armTex,1);gl.activeTexture(gl.TEXTURE0);
}

// The finish shader reads face-local coordinates instead of world space to
// keep details fixed to a moving prop. Retain the original per-part value.
function finishBox(X,Y,Z,W,H,D,col,m){
 if(!(m>=70&&m<78))return box(X,Y,Z,W,H,D,col,m);
 const center=[X,Y,Z],half=[W/2,H/2,D/2],cut=Math.min(.009,W*.13,H*.13,D*.13);
 const value=.38+1.08*[1,3,5].reduce((sum,i)=>sum+parseInt(col.slice(i,i+2),16),0)/765;
 // Facet the edges and corners so even the moving silhouette catches light.
 const point=(sign,axis)=>half.map((h,i)=>center[i]+sign[i]*(h-(i===axis?0:cut)));
 const emit=(p,n,u,v)=>V.push(...p,...n,value,u,v,m);
 const signs=[-1,1];
 for(let axis=0;axis<3;axis++){
  const a=(axis+1)%3,b=(axis+2)%3;
  for(const side of signs){
   const n=[0,0,0];n[axis]=side;
   const s=n.slice();
   for(const j of [0,1,2,0,2,3]){
    const u=+(j===1||j===2),v=+(j>=2);
    s[a]=(2*u-1)*side;s[b]=2*v-1;
    emit(point(s,axis),n,u,v);
   }
   for(const other of signs){
    const normal=n.slice();normal[axis]=side*Math.SQRT1_2;normal[a]=other*Math.SQRT1_2;
    s[a]=other;
    for(const j of [0,1,2,0,2,3]){
     s[b]=(j>=2?1:-1)*side*other;
     emit(point(s,j===1||j===2?a:axis),normal,j>=2?.95:.05,.008);
    }
   }
  }
 }
 for(const i of signs)for(const j of signs)for(const k of signs){
  const s=[i,j,k],n=s.map(v=>v/Math.sqrt(3));
  for(const axis of i*j*k>0?[0,1,2]:[2,1,0])emit(point(s,axis),n,.01,.01);
 }
}

function heldFinish(actor,joints,pose){
 const {px,pz,y,ang,o}=actor,id=o.finish;
 const k=14*16,[a,b,c]=joints[14];
 const offset=i=>pose[k+i]*a+pose[k+4+i]*b+pose[k+8+i]*c+pose[k+12+i];
 const cs=Math.cos(ang),sn=Math.sin(ang),X=offset(0),Y=offset(1),Z=offset(2);
 const start=V.length,long=!arms[id].kind.includes('PISTOL'),m=armMat[id];
 finishBox(0,.062,-.06,.071,.075,long?.46:.20,'#9ea6ae',m);
 finishBox(0,.106,-.075,.056,.02,long?.36:.145,'#78898c',m);
 finishBox(0,-.013,0,.052,.105,.062,'#323c44',m);
 if(Relics.items[id])finishBox(0,.12,-.07,.046,.02,.31,Relics.items[id].color,80);
 if(long)finishBox(0,.069,-.33,.036,.04,.15,'#50565d',m);
 if(o.flash){
  const tip=long?-.405:-.164;
  for(const side of [-1,1])atlasBeam([0,.07,tip],[.08*side,.07+side*.064,tip-.16],.038,'#ff962b',6);
  box(0,.07,tip-.11,.082,.078,.23,'#fff1bc',6);
 }
 if(o.brass){
  const f=o.brass;
  box(.05+.51*f,.10+.21*Math.sin(f*Math.PI)-.19*f*f,-.07+.18*f,.017,.017,.043,'#f3bf6a',4);
 }
 const pitch=o.combat?.18*o.kick-.54*o.reload-.32*(1-o.aim):0,C=Math.cos(pitch),S=Math.sin(pitch);
 for(let j=start;j<V.length;j+=10)for(const off of [0,3]){
  const i=j+off,u=V[i]+(off?0:X),w=V[i+1]*S+V[i+2]*C+(off?0:Z);
  V[i+1]=V[i+1]*C-V[i+2]*S;
  V[i]=cs*u-sn*w+(off?0:px);V[i+1]+=off?0:y+Y;V[i+2]=sn*u+cs*w+(off?0:pz);
 }
}

// First-person parts run from muzzle (-Z) to shoulder (+Z). Profiles allow
// tapered sleeves, curved palms, and round housings without imported meshes.
function viewProfile(rows,color,mat=20,count=12,cap=true){
 const rgb=[1,3,5].map(k=>parseInt(color.slice(k,k+2),16)/255);
 const emit=(p,n)=>V.push(...p,...n,...rgb,mat);
 let prev;
 for(const [x,y,z,rx,ry] of rows){
  const ring=[];
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count,u=Math.cos(a),v=Math.sin(a);
   ring.push([[x+rx*u,y+ry*v,z],[u,v,0]]);
  }
  for(let i=0;i<count;i++){
   const j=(i+1)%count;
   if(prev){
    for(const p of [prev[i],prev[j],ring[j],prev[i],ring[j],ring[i]])emit(...p);
   }
   if(cap&&(!prev||z===rows.at(-1)[2])){
    const n=[0,0,prev?1:-1];
    emit([x,y,z],n);emit(ring[prev?i:j][0],n);emit(ring[prev?j:i][0],n);
   }
  }
  prev=ring;
 }
}

function operatorHands(w,y,rifle,pose,o){
 const skin=o.hands[2],sleeve=o.jacket[2],covered=o.hands[0]!=='plain';
 function hand(x,h,z,side){
  const left=side<0;
  const palm=x+side*.032;
  const limb=(rows,color,mat=20)=>viewProfile(rows.map(([u,v,d,a,b])=>[palm+side*u,h+v,z+d,a,b]),color,mat,10);
  limb([[.025,-.051,.075,.059,.052],[.042,-.069,.112,.065,.058],[.055,-.08,.126,.06,.054],[.08,-.105,.16,.077,.068],[.18,-.18,.31,.097,.084]],sleeve,21);
  limb([[.018,-.041,.055,.052,.048],[.029,-.056,.084,.059,.053]],'#242c32');
  if(!left&&o.accessory[0]==='watch'){
   limb([[.025,-.052,.067,.062,.055],[.036,-.061,.09,.064,.057]],o.accessory[2]);
   box(palm+.027,h-.003,z+.08,.054,.012,.041,'#17272f',4);
  }
  limb([[0,0,-.046,.031,.046],[.005,.002,-.009,.045,.062],[.012,-.01,.033,.05,.059],[.019,-.04,.068,.049,.045]],skin);
  for(let i=0;i<4;i++){
   const v=.033-i*.025,d=.004*i;
   limb([[-.046,v,-.081+d,.02,.01],[-.032,v,-.063+d,.044,.013],[.003,v,-.03+d,.031,.014]],skin);
   if(covered)limb([[.014,v,-.047+d,.012,.01],[.023,v,-.019+d,.015,.011]],'#273037');
  }
  limb([[.002,.039,-.091,.012,.01],[.014,.047,-.065,.018,.017],[.016,.024,.006,.024,.021]],skin);
 }
 hand(w,y-.081,-.408,1);
 const {lift,pull}=pose;
 const forward=rifle?-.723:-.48;
 hand(w-.012-.068*pull,y-(rifle?.069:.113)-.044*lift-.162*pull,
      forward+((rifle?-.6:-.42)-forward)*lift+.101*pull,-1);
}

// Motion.present transforms vertices in place, so only retain a pristine copy.
// A single slot also bounds memory when cycling wardrobe combinations.
let restingModel=null;
function fieldModel(id,preview=false){
 const outfitNow=outfit();
 const idle=!preview&&!reload&&!recoil&&!(beam&&t<beam.until);
 const key=idle&&[id,id==='cyclone'&&profile.skyGold,scoped,outfitNow.hands[0],outfitNow.jacket[2],outfitNow.accessory[0],outfitNow.accessory[2]].join('/');
 if(idle&&restingModel?.key===key){V=restingModel.mesh.slice();return;}
 const pistol=id==='glock'||id==='usp',sniper=id==='awp',wood=id==='ak';
 const pose=Motion.pose(),{pull,snap}=pose,mt=armMat[id];
 const aim=scoped&&!sniper;
 const w=aim?0:pistol?.19:.216,y=aim?-.106:pistol?-.19:-.219;
 const r=recoil*.04,steel='#313c47',dark='#161e27',edge='#7d8b92';
 const part=(x,h,z,a,b,c,color=steel,m=20)=>finishBox(w+x,y+h,z+r,a,b,c,color,m);
 const tube=(h,z,l,radius,color,n=12,cap=true)=>viewProfile(
  [z-l*.5,z+l*.5].map(d=>[w,y+h,d+r,radius,radius]),color,20,n,cap);
 const muzzle={cyclone:-1.24,kestrel:-.95,ranger:-1.057,meridian:-1.245,glock:-.725,usp:-.912,mp5:-.99,m4:-1.16,ak:-1.09,awp:-1.29}[id];
 if(!preview)operatorHands(w,y,!pistol,pose,outfitNow);
 const slide=.054*(snap+recoil**3);
 if(id==='cyclone'){
  const trim=profile.skyGold?'#ffce62':steel;
  tube(0,-.55,.4,.116,trim,24);
  part(0,-.025,-.54,.225,.174,.24,'#454f55',mt);
  part(0,.1,-.49,.091,.044,.22,dark);
  for(const side of [-1,1])part(side*.118,-.055,-.54,.045,.16,.18,profile.skyGold?'#ffca54':'#9a763f');
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3+(preview?0:Math.min(.33,Math.max(0,t-lastShot))*20);
   const X=w+.065*Math.cos(a),Y=y+.065*Math.sin(a);
   viewProfile([[X,Y,-1.24+r,.021,.021],[X,Y,-.708+r,.021,.021]],edge,20,10);
  }
  for(const z of [-.764,-.943,-1.17])tube(0,z,.046,.096,profile.skyGold?trim:dark,24);
  tube(0,-.796,.018,.098,'#d5a454',24);
 }else if(pistol){
  const rear=-.381+slide,front=(id==='glock'?-.703:-.75)+slide;
  part(0,-.026,-.532,.092,.061,.292,dark);
  part(0,.023,(front+rear)/2,.101,.073,rear-front,'#8b9499',mt);
  part(0,-.112,-.43,.074,.146,.093,dark);
  part(-.068*pull,-.179-.176*pull,-.43+.101*pull,.086,.103,.078,steel);
  part(0,.021,rear+.001,.065,.052,.006,dark);
  part(0,.022,rear+.005,.044,.034,.004,steel);
  for(let j=0;j<5;j++)part(0,.01+j*.006,rear+.008,.038,.002,.002,dark);
  for(let i=0;i<7;i++)part(-.051,.022,rear-.022-i*.011,.004,.052,.005,dark);
  part(0,.059,rear-.154,.051,.005,.088,dark);
  part(0,.062,rear-.152,.041,.004,.073,edge);
  tube(.022,muzzle+.105,.21,id==='usp'?.034:.023,dark);
  if(id==='usp')for(let i=0;i<4;i++)tube(.022,muzzle+.021+i*.013,.005,.036,steel);
 }else{
  const smg=id==='mp5'||id==='kestrel';
  const front=smg?-.79:sniper?-.983:-.899;
  part(0,-.091,-.439,.074,.137,.091,dark);
  part(-.068*pull,-.124-.176*pull,-.607+.101*pull,smg?.065:.087,.199,.112,dark);
  for(let i=0;i<3;i++)part(-.044-.068*pull,-.124-.176*pull,-.573-.034*i+.101*pull,.007,.145,.009,steel);
  part(0,-.031,-.525,.111,.078,.32,'#636c73',wood?70:mt);
  if(smg||wood)tube(.019,-.525,.356,.056,steel);
  else part(0,.025,-.53,.116,.075,.36,'#959999',mt);
  part(0,-.022,-.321,.119,.119,.156,wood?'#ac7957':'#454e53',wood?mt:20);
  part(0,-.019,-.241,.111,.102,.009,dark);
  for(let i=0;i<6;i++)part(0,.015-i*.013,-.235,.082,.005,.004,steel);
  const length=-front-.657;
  part(0,-.006,front+length/2,.117,.102,length,'#a1a79e',mt);
  tube(.011,(muzzle+front)/2,front-muzzle+.04,.026,dark);
  tube(.011,muzzle+.071,.142,smg||id==='m4'?.039:.031,steel);
  for(let i=0;i<6;i++)part(-.059,.01,front+.012+i*length/6,.006,.028,length*.094,dark);
  for(let i=0;i<10;i++)part(0,.061,-.418-i*.028,.081,.013,.014,dark);
  if(id==='kestrel'){
   tube(.015,-.799,.15,.064,'#406266');part(0,.079,-.539,.083,.045,.148,'#395c61');
  }else if(id==='ranger'){
   part(0,-.107,-.762,.055,.15,.083,'#5c7046');part(0,.067,-.775,.094,.024,.152,'#777c54');
  }else if(id==='meridian'){
   tube(.011,-1.12,.19,.037,'#776344');part(0,.066,-.55,.11,.04,.23,'#887e62');
   for(let j=0;j<4;j++)part(0,-.02,-.77-j*.035,.126,.092,.009,'#806c46');
  }
  if(sniper){
   part(0,.071,-.576,.081,.068,.212,dark);
   tube(.151,-.56,.386,.065,steel,24);
   tube(.151,-.391,.11,.082,dark,24);
   tube(.151,-.335,.007,.069,edge,24);
   tube(.151,-.33,.006,.064,'#102836',24);
   tube(.151,-.325,.006,.047,'#194452',24);
   part(-.018,.174,-.32,.034,.004,.003,'#6bafba',6);
   part(0,.228,-.55,.066,.037,.058,dark);
  }
 }
 if(!sniper){
  const rear=pistol?-.431+slide:-.386;
  part(0,.068,rear,.085,.014,.033,dark);
  for(const side of [-1,1]){
   part(.031*side,.081,rear,.022,.025,.029,steel);
   part(.031*side,.084,rear+.015,.009,.008,.003,'#c0d9cc',6);
  }
  const post=pistol?-.657+slide:-.757;
  part(0,.074,post,.015,.046,.022,dark);
  part(0,.091,post+.012,.009,.009,.003,'#ffaf53',6);
 }
 part(-.054,-.009,-.536,.014,.021,.105,dark);
 part(-.063,-.008,-.509+slide,.009,.014,.043,edge);
 if(idle)restingModel={key,mesh:V.slice()};
 if(!preview&&beam?.id===id&&t<beam.until)ShotFX.flash(id,w,y+.015,muzzle+r);
}
