// Clip 36 is reserved for a player upload. The first 36 clips work offline.
const ranges=[[37,135],[0,12],[12,12],[24,12],[36,1],[37,12],[49,4],[53,4],[57,4],[61,12],[73,88],[161,11]];
function pool(pack){
 const [start,size]=ranges[pack];
 return Array.from({length:size},(_,i)=>i+start);
}
function makeDeck(pack,count){
 const ids=pool(pack);
 if(pack===4)return ids;
 if(pack===0){
  // Include one of each new category before repeating a category.
  const picks=[5,6,7,8,9,11].map(k=>{const a=pool(k);return a[Math.floor(Math.random()*a.length)]});
  const selected=[];
  while(picks.length&&selected.length<count)selected.push(...picks.splice(Math.floor(Math.random()*picks.length),1));
  for(const i of selected)ids.splice(ids.indexOf(i),1);
  while(selected.length<count)selected.push(...ids.splice(Math.floor(Math.random()*ids.length),1));
  return selected;
 }
 return Array.from({length:count},()=>ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
}
// Room state is changed atomically using a version check. Tokens never appear in public player lists.
const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function random(n){return Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>abc[v&31]).join('')}
function check(ok,reason='Invalid request',status=400){if(!ok)throw Object.assign(new Error(reason),{status})}
const text=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,16);
function clip(s){check(typeof s==='string'&&s.length<=128000&&s.length>=1000&&/^[a-z0-9+/]+=*$/i.test(s));return s}
function config(p){
 const pack=Number(p.pack),count=Number(p.count);
 check(Number.isInteger(pack)&&!!ranges[pack]&&[1,3,4,5,8].includes(count)&&(pack===4||count<=ranges[pack][1]));
 if(pack===4)return {pack,count:1,custom:clip(p.custom)};
 return {pack,count};
}
function deck(c,players){
 const options=pool(c.pack).filter(id=>players.every(p=>!p.missing?.includes(id)));
 check(options.length>=c.count,'Not enough shared clips. Return to the menu and pick a built-in pack.');
 const ids=makeDeck(c.pack,c.count);
 return ids.map(id=>{
  if(options.includes(id))return id;
  const available=options.filter(i=>!ids.includes(i));
  const pick=available[Math.floor(Math.random()*available.length)];
  ids.push(pick);return pick;
 });
}
function schedule(s){
 const modern=s.players.every(player=>player.wheelVersion===2);
 const spin=s.wheelEnabled && s.round>0;
 s.timeline={startsAt:Date.now()+(spin?9500:5000),clipId:s.deck[s.round],replays:1};
 delete s.wheel;
 for(const player of s.players){
  delete player.spin;
  player.effects=[];
  if(spin)player.spin=modern?{v2:true,index:Math.floor(Math.random()*8)}:{index:Math.floor(Math.random()*6)};
 }
 s.phase='play';
}
function character(n){return Number.isInteger(n)&&n>=0&&n<6?n:0}
function replaySlots(s){
 let offset=0;
 return s.players.filter(p=>p.recording).map(p=>{
  const item={id:p.id,offset};
  offset+=Math.ceil((p.recording.replace(/=+$/,'').length*.75)/16)+500;return item;
 });
}
function player(name,token){check(text(name),'Choose a nickname.');return {id:random(8),name:text(name),token,scores:[],vote:''}}
function view(s,me){
 const {players,deck,...other}=s;
 return {...other,wheel:me.spin??s.wheel,remainingMs:s.advanceAt?Math.max(0,s.advanceAt-Date.now()):undefined,me:me.id,clipId:deck[s.round]??null,players:players.map(({token,recording,spin,...p})=>({...p,shared:!!recording}))};
}
function clear(s){delete s.timeline;delete s.revealAt;delete s.advanceAt;for(const p of s.players){delete p.recording;p.vote=''}}
function finished(s){if(s.players.every(p=>p.scores.length>s.round)){s.phase='scores';delete s.timeline;
 const playback=s.players.reduce((ms,p)=>ms+(p.recording?Math.ceil(p.recording.length*.75/16)+500:0),0);
 s.revealAt=Date.now()+3200;
 if(s.round+1<s.config.count)s.advanceAt=Date.now()+(s.sync?Math.max(7000,playback+6500):7000)}}
const response=(data,status=200)=>Response.json({...data,serverNow:Date.now()},{status,headers:{'Cache-Control':'no-store'}});
export async function route(req,db){
 try{
  check(req.method==='POST'&&/^(application\/json|text\/plain)\b/i.test(req.headers.get('content-type')||''));
  const origin=req.headers.get('origin');
  if(origin)check(origin==='https://arya-da-goat.github.io'||new URL(origin).host===new URL(req.url).host||new URL(req.url).hostname==='terminal.local','Invalid origin',403);
  const raw=await req.text();check(raw.length<140000);
  const p=JSON.parse(raw),action=p.action,now=Date.now(),exp=now+7200000;
  check(typeof p.token==='string'&&/^[0-9a-f-]{36}$/.test(p.token));
  const query=(sql,...params)=>db.prepare(sql).bind(...params);
  if(action==='create'||Math.random()<.015)await query('DELETE FROM parties WHERE expires < ?',now).run();
  if(action==='create'){
   const me=player(p.name,p.token),code=random(6);
   me.avatar=character(p.avatar);me.wheelVersion=p.wheelVersion===2?2:1;
   const s={code,sync:p.sync===true,wheelEnabled:p.wheel===true,host:me.id,players:[me],config:config(p),deck:[],round:0,game:0,phase:'lobby'};
   const write=await query('INSERT OR IGNORE INTO parties (code,version,expires,data) VALUES (?,1,?,?)',code,exp,JSON.stringify(s)).run();
   check(write.meta.changes,'Please create a room again.',409);
   return response({version:1,state:view(s,me)});
  }
  check(/^[A-Z2-9]{6}$/.test(p.code),'Enter the six-character code.');
  for(let i=0;i<6;i++){
   const row=await query('SELECT version,CASE WHEN version=? THEN NULL ELSE data END AS data FROM parties WHERE code=? AND expires>?',action==='poll'&&!p.checkTimer?p.version??-1:-1,p.code,now).first();
   check(row,'Room closed or expired.',404);
   if(!row.data)return response({version:row.version});
   const s=JSON.parse(row.data);let me=s.players.find(q=>q.token===p.token);
   const show=()=>response({version:row.version,state:view(s,me)});
   if(action==='join'){
    if(me)return show();
    check(s.phase==='lobby','A match is already running. Ask the host for a new lobby.');
    check(s.players.length<6,'This room is full.');
    me=player(p.name,p.token);me.avatar=character(p.avatar);me.wheelVersion=p.wheelVersion===2?2:1;
    check(!s.players.some(q=>me.name.toLowerCase()===q.name.toLowerCase()),'Nickname taken. Choose another one.');
    s.players.push(me);
   }else{
    check(me,'You’re no longer in this room.',403);
    if(action==='poll'&&!(s.phase==='scores'&&s.advanceAt&&now>=s.advanceAt))return show();
    if(action==='playlist'){
     check(s.phase==='scores'&&s.game===p.game&&s.round===p.round);
     return response({playlist:replaySlots(s).map(t=>({...t,effects:s.players.find(q=>q.id===t.id).effects,data:s.players.find(q=>q.id===t.id).recording}))});
    }
    if(action==='audio'){
     check(s.phase==='scores'&&s.game===p.game&&s.round===p.round);
     const data=s.players.find(q=>q.id===p.id)?.recording;
     check(data,'That replay has expired.',404);return response({data,effects:s.players.find(q=>q.id===p.id)?.effects});
    }
    const host=me.id===s.host;
    if(action!=='leave'&&(p.game!==s.game||p.round!==s.round))return show();
    if(action==='poll'){
     clear(s);s.round++;schedule(s);
    }else if(action==='ready'){
     check(s.phase==='lobby');me.ready=!!p.ready;
     me.missing=Array.isArray(p.missing)?p.missing.filter(i=>Number.isInteger(i)&&i>=0&&i<=171).slice(0,160):[];
    }else if(action==='leave'||action==='remove'){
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
     check(s.phase==='lobby'||(!s.sync&&s.phase==='scores'&&s.round===s.config.count-1));
     check(!s.sync||s.players.every(q=>q.ready),'Waiting for everyone to get ready.');
     s.round=0;s.game++;s.deck=deck(s.config,s.players);clear(s);schedule(s);
     for(const q of s.players)q.scores=[];
    }else if(action==='score'){
     if(me.scores.length>s.round)return show();
     check(s.phase==='play'&&Number.isInteger(p.points)&&p.points>=0&&p.points<=100);
     const effects=[{bonus:15},{bonus:-10},{factor:2},{},{bonus:5},{factor:.5}];
     const spin=me.spin;
     const effect=spin?.v2?[{bonus:10},{},{bonus:20},{},{factor:1.5},{bonus:5},{},{bonus:1}][spin.index]:effects[spin?.index??s.wheel?.index??3];
     const target=s.players.find(q=>q.id===p.target && q.id!==me.id);
     if(target && spin?.v2 && [1,3,6].includes(spin.index)){
      target.effects.push(spin.index);
      if(target.scores.length>s.round)target.scores[s.round]=Math.max(0,target.scores[s.round]-5);
     }
     me.scores.push(p.points===0?0:Math.max(0,Math.round(p.points*(effect.factor||1)+(effect.bonus||0))-5*(me.effects?.length||0)));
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
     check(host&&s.phase==='scores'&&s.round+1<s.config.count&&(!s.sync||now>=s.advanceAt));
     clear(s);s.round++;schedule(s);
    }else if(action==='lobby'){
     check(host&&s.phase==='scores');clear(s);s.deck=[];s.round=0;s.game++;s.phase='lobby';s.players.forEach(q=>{q.scores=[];q.ready=false});
    }else check(false);
   }
   const res=await query('UPDATE parties SET data=?,version=version+1,expires=? WHERE code=? AND version=?',JSON.stringify(s),exp,p.code,row.version).run();
   if(res.meta.changes)return action==='leave'?response({left:true}):response({version:row.version+1,state:view(s,me)});
  }
  return response({error:'The room changed. Please try again.'},409);
 }catch(e){return response({error:e.status?e.message:'Room service unavailable. Try again.'},e.status||500)}
}
