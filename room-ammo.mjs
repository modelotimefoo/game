// Only a current request can receive ammo. Consume it before another donor acts.
export function shareAmmo(room,id,frame,state,now,packet,session){
 const p=state.p,need=frame.need;
 if(need&&Number.isSafeInteger(need.seq)&&need.seq>0&&need.key===frame.held&&
    typeof need.key==='string'&&/^[a-z0-9_]{1,24}$/.test(need.key)&&Number.isInteger(need.count)&&need.count>0&&need.count<=500&&
    p[6]&&p[5]>0&&!p[3]){
  if(need.seq>session.seq&&now>=session.next){
   session.seq=need.seq;session.key=need.key;session.until=now+15000;session.next=now+1800;
  }
  if(need.seq===session.seq&&session.key===need.key&&session.until>now){
   packet.need=state.need={seq:need.seq,key:need.key,count:need.count};
   state.request=session;
  }
 }else session.until=0;
 const g=frame.give;
 if(!g||!Number.isSafeInteger(g.ticket)||g.ticket<1)return;
 if(g.ticket===session.ticket)return room.send(id,session.receipt);
 if(g.ticket<session.ticket)return;
 const q=room.states.get(g.to);
 let count=0;
 if(g.to!==id&&q?.need&&q.need.seq===g.seq&&q.need.key===g.key&&q.request.until>now&&
    now-q.at<1000&&p[6]&&p[5]>0&&!p[3]&&Number.isInteger(g.count)&&g.count>0&&
    Math.hypot(p[0]-q.p[0],p[1]-q.p[1])<=3.02){
  count=Math.min(g.count,q.need.count);
  q.request.until=0;delete q.need;
  room.send(g.to,{delivery:{key:g.key,seq:g.seq,from:id,count}});
 }
 session.ticket=g.ticket;
 room.send(id,session.receipt={receipt:g.ticket,count});
}
