const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
 try{
  const p=await browser.newPage({viewport:{width:800,height:450}});
  await p.goto(new URL('/src/touch.css',process.env.GAME_URL).href);
  console.log(await p.evaluate(async()=>{
   const code=crypto.randomUUID().slice(0,8).toUpperCase(),clients=[];
   const wait=(c,match)=>new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('Room update missing for P'+c.id)),30000);
    function handle(e){
     const packet=JSON.parse(e.data);
     if(match(packet)){clearTimeout(timeout);c.removeEventListener('message',handle);resolve(packet);}
    }
    c.addEventListener('message',handle);
   });
   for(let id=1;id<=4;id++){
    const c=new WebSocket(location.origin.replace(/^http/,'ws')+'/crew/'+code+'?mode='+(id===1?'city':'join'));
    c.id=id;clients[id]=c;
    await wait(c,q=>q.welcome===id);
   }
   async function driver(car,speed=0){
    const update=wait(clients[2],q=>q.id===1&&q.p[3]===car);
    clients[1].send(JSON.stringify({p:[18,-70,0,car,0,100,1,0],speed}));
    await update;
   }
   let ticket=0;
   async function board(id,expected){
    const c=clients[id],ack=wait(c,q=>q.seat!==undefined);
    c.send(JSON.stringify({p:[20,-70,0,0,0,100,1,0],ride:1,board:++ticket}));
    const result=await ack;
    if(result.seat!==expected)throw Error('P'+id+' seat '+JSON.stringify(result));
    return result;
   }
   const pause=()=>new Promise(r=>setTimeout(r,100));
   await driver(2,9);await board(2,0);await pause();
   await driver(2);await board(2,1);
   if(!(await board(3,0)).full)throw Error('Compact capacity');
   await pause();await driver(0);await pause();await driver(3);
   await Promise.all([2,3,4].map(id=>board(id,1)));
   await pause();
   const exits=[2,3,4].map(id=>wait(clients[id],q=>q.seat===0));
   await driver(0);await Promise.all(exits);
   for(const c of clients.slice(1))c.close();
   return 'Four connections · moving car refused · compact full · sedan seats and release passed';
  }));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
