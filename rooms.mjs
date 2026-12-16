// Room state is changed atomically using a version check. Tokens never appear in public player lists.
const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function random(n){return Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>abc[v&31]).join('')}
function check(ok,reason='Invalid request',status=400){if(!ok)throw Object.assign(new Error(reason),{status})}
const text=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,16);
function clip(s){check(typeof s==='string'&&s.length<=128000&&s.length>=1000&&/^[a-z0-9+/]+=*$/i.test(s));return s}
function config(p){
 const pack=Number(p.pack),count=Number(p.count);
 check([0,1,2,3,4].includes(pack)&&[1,3,5,8].includes(count));
 if(pack===4)return {pack,count:1,custom:clip(p.custom)};
 return {pack,count};
}
function deck(c){
 if(c.custom)return [36];
 const ids=Array.from({length:c.pack?12:36},(_,i)=>i+(c.pack?12*(c.pack-1):0));
 return Array.from({length:c.count},()=>ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
}
function player(name,token){check(text(name),'Choose a nickname.');return {id:random(8),name:text(name),token,scores:[],vote:''}}
function view(s,me){
 const {players,deck,...other}=s;
 return {...other,me:me.id,clipId:deck[s.round]??null,players:players.map(({token,recording,...p})=>({...p,shared:!!recording}))};
}
function clear(s){for(const p of s.players){delete p.recording;p.vote=''}}
function finished(s){if(s.players.every(p=>p.scores.length>s.round))s.phase='scores'}
const response=(data,status=200)=>Response.json({...data,serverNow:Date.now()},{status,headers:{'Cache-Control':'no-store'}});
export async function route(req,db){
 try{
  check(req.method==='POST'&&req.headers.get('content-type')?.startsWith('application/json'));
  const origin=req.headers.get('origin');
  if(origin)check(new URL(origin).host===new URL(req.url).host||new URL(req.url).hostname==='terminal.local','Invalid origin',403);
  const raw=await req.text();check(raw.length<140000);
  const p=JSON.parse(raw),action=p.action,now=Date.now(),exp=now+7200000;
  check(typeof p.token==='string'&&/^[0-9a-f-]{36}$/.test(p.token));
  const query=(sql,...params)=>db.prepare(sql).bind(...params);
  if(action==='create'||Math.random()<.015)await query('DELETE FROM parties WHERE expires < ?',now).run();
  if(action==='create'){
   const me=player(p.name,p.token),code=random(6);
   const s={code,host:me.id,players:[me],config:config(p),deck:[],round:0,game:0,phase:'lobby',timeline:null};
   const write=await query('INSERT OR IGNORE INTO parties (code,version,expires,data) VALUES (?,1,?,?)',code,exp,JSON.stringify(s)).run();
   check(write.meta.changes,'Please create a room again.',409);
   return response({version:1,state:view(s,me)});
  }
  check(/^[A-Z2-9]{6}$/.test(p.code),'Enter the six-character code.');
  for(let i=0;i<6;i++){
   const row=await query('SELECT version,CASE WHEN version=? THEN NULL ELSE data END AS data FROM parties WHERE code=? AND expires>?',action==='poll'?p.version??-1:-1,p.code,now).first();
   check(row,'Room closed or expired.',404);
   if(!row.data)return response({version:row.version});
   const s=JSON.parse(row.data);let me=s.players.find(q=>q.token===p.token);
   const show=()=>response({version:row.version,state:view(s,me)});
   if(action==='join'){
    if(me)return show();
    check(s.phase==='lobby','A match is already running. Ask the host for a new lobby.');
    check(s.players.length<6,'This room is full.');
    me=player(p.name,p.token);
    check(!s.players.some(q=>me.name.toLowerCase()===q.name.toLowerCase()),'Nickname taken. Choose another one.');
    s.players.push(me);
   }else{
    check(me,'You’re no longer in this room.',403);
    if(action==='poll')return show();
    if(action==='audio'){
     check(s.phase==='scores'&&s.game===p.game&&s.round===p.round);
     const data=s.players.find(q=>q.id===p.id)?.recording;
     check(data,'That replay has expired.',404);return response({data});
    }
    const host=me.id===s.host;
    if(action!=='leave'&&(p.game!==s.game||p.round!==s.round))return show();
    if(action==='leave'||action==='remove'){
     const id=action==='leave'?me.id:p.id;
     check(id===me.id||host);
     s.players=s.players.filter(q=>q.id!==id);
     if(!s.players.length){
      const res=await query('DELETE FROM parties WHERE code=? AND version=?',p.code,row.version).run();
      if(!res.meta.changes)continue;
      return response({left:true});
     }
     if(s.host===id)s.host=s.players[0].id;
     if(s.phase==='play')finished(s);
    }else if(action==='start'||action==='rematch'){
     check(host&&s.players.length>1,'Invite at least one friend first.');
     check(s.phase==='lobby'||(s.phase==='scores'&&s.round===s.config.count-1));
     s.round=0;s.game++;s.deck=deck(s.config);s.phase='play';s.timeline={serverNow:now,startsAt:now+5000,replays:2,clipId:s.deck[0]};clear(s);
     for(const q of s.players)q.scores=[];
    }else if(action==='score'){
     if(me.scores.length>s.round)return show();
     check(s.phase==='play'&&Number.isInteger(p.points)&&p.points>=0&&p.points<=100);
     me.scores.push(p.points);
     if(p.audio)me.recording=clip(p.audio);
     finished(s);
    }else if(action==='finish'){
     check(host&&s.phase==='play');
     for(const q of s.players)if(q.scores.length<=s.round)q.scores.push(0);
     finished(s);
    }else if(action==='vote'){
     check(s.phase==='scores'&&p.id!==me.id&&s.players.some(q=>q.id===p.id&&q.recording));
     me.vote=p.id;
    }else if(action==='next'){
     check(host&&s.phase==='scores'&&s.round+1<s.config.count);
     clear(s);s.phase='play';s.round++;s.timeline={serverNow:now,startsAt:now+5000,replays:2,clipId:s.deck[s.round]};
    }else if(action==='lobby'){
     check(host&&s.phase==='scores');clear(s);s.deck=[];s.round=0;s.game++;s.phase='lobby';s.timeline=null;s.players.forEach(q=>q.scores=[]);
    }else check(false);
   }
   const res=await query('UPDATE parties SET data=?,version=version+1,expires=? WHERE code=? AND version=?',JSON.stringify(s),exp,p.code,row.version).run();
   if(res.meta.changes)return action==='leave'?response({left:true}):response({version:row.version+1,state:view(s,me)});
  }
  return response({error:'The room changed. Please try again.'},409);
 }catch(e){return response({error:e.status?e.message:'Room service unavailable. Try again.'},e.status||500)}
}
