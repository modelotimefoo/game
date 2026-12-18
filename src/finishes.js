'use strict';

// RGB stores the finish, alpha stores roughness. A 2 x 4 atlas fits WebGL 1's
// 2048px texture limit, including the border retained around each panel.
const armMat={frost:70,arc:71,nova:77,glock:70,usp:71,mp5:72,ak:73,m4:74,awp:75,raygun:76,rocket:77};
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
 for(let j=start;j<V.length;j+=10)for(const off of [0,3]){
  const i=j+off,u=V[i]+(off?0:X),w=V[i+2]+(off?0:Z);
  V[i]=cs*u-sn*w+(off?0:px);V[i+1]+=off?0:y+Y;V[i+2]=sn*u+cs*w+(off?0:pz);
 }
}
