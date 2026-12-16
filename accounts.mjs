import {generateRegistrationOptions,verifyRegistrationResponse,generateAuthenticationOptions,verifyAuthenticationResponse} from '@simplewebauthn/server';
const game='https://arya-da-goat.github.io/echo-pop/';
const encoder=new TextEncoder();
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const base=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const tag=async s=>base(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
const send=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const invalid=(error='Couldn’t confirm your passkey. Try again.',status=400)=>send({error},status);
function mailReady(env){return !!(env.WELCOME_KEY&&/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(env.WELCOME_URL||''))}
export function letter(){
 const subject='Account created · Welcome to Echo Pop';
 const text='Your Echo Pop account was created. Sign in with your passkey and play a round with friends. '+game+'\n\nNo action is required. If you didn’t create this account, you can ignore this message.';
 const html='<!doctype html><html lang="en"><body style="background:#f5f3ef;font:16px Arial,sans-serif;color:#1a1919;padding:24px 10px"><div style="max-width:500px;margin:auto;background:white;border-radius:18px;overflow:hidden"><div style="background:#151417;color:white;padding:26px 30px;font-size:26px;font-weight:bold;letter-spacing:-1px"><span style="color:#ff632d">▂▅█▅▂</span>&nbsp; Echo Pop</div><div style="padding:28px 30px 34px"><h1 style="font:700 32px Arial,sans-serif;letter-spacing:-1.3px;margin:0 0 18px">Account created<span style="color:#ff632d">.</span></h1><p style="line-height:1.55">Welcome to Echo Pop! Your player profile is ready. Use your passkey to sign in, pick a sound pack and invite friends to your first round.</p><p style="margin:28px 0"><a href="'+game+'" style="display:inline-block;background:#ff632d;color:#151417;font-weight:bold;padding:15px 24px;text-decoration:none;border-radius:10px">Play Echo Pop →</a></p><div style="border-top:1px solid #ddd;padding-top:22px;line-height:1.5;color:#68676d;font-size:13px">No action is required. If you didn’t create this account, you can ignore this message.</div></div></div></body></html>';
 return {subject,text,html};
}
async function quota(db,key,limit,ms){
 const now=Date.now();
 const row=await db.prepare('INSERT INTO account_quotas(id,used,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET used=CASE WHEN expires<=? THEN 1 ELSE used+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING used').bind(await tag(key),now+ms,now,now).first();
 return row?.used<=limit;
}
export async function welcome(env,email,deliver=fetch){
 if(!mailReady(env))return 'offline';
 try{
  if(!await quota(env.DB,'mail:'+email,1,86400000)||!await quota(env.DB,'all-mail',80,86400000))return 'limited';
  const payload=JSON.stringify({time:Date.now(),id:crypto.randomUUID(),to:email,...letter()});
  const key=await crypto.subtle.importKey('raw',encoder.encode(env.WELCOME_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const signature=base(await crypto.subtle.sign('HMAC',key,encoder.encode(payload)));
  const response=await deliver(env.WELCOME_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload,signature}),signal:AbortSignal.timeout(9000)});
  return response.ok&&(await response.json()).sent===true?'sent':'failed';
 }catch{return 'failed'}
}
function profile(row){return {nickname:row.nickname,avatar:row.avatar,created:row.created,handle:row.handle}}
const validMail=s=>s.length<=254&&/^[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9.-]+\.[a-z]{2,63}$/.test(s)&&!s.includes('..');
export async function accounts(req,env){
 const db=env.DB,origin=req.headers.get('origin');
 const local=['localhost','127.0.0.1'].includes(new URL(req.url).hostname);
 const expectedOrigin=local?new URL(req.url).origin:new URL(game).origin;
 if(req.method!=='POST'||origin!==expectedOrigin)return invalid('Open your profile from Echo Pop.',403);
 const rpID=new URL(expectedOrigin).hostname;
 if(Number(req.headers.get('content-length'))>24000)return invalid();
 try{
  const raw=await req.text();if(raw.length>24000)return invalid();
  const {step,intent,email='',nickname='',avatar,challenge,response,handle=''}=JSON.parse(raw);
  if(step==='status')return send({mail:mailReady(env)});
  if(!['create','login','delete','save','welcome'].includes(intent))return invalid();
  const create=intent==='create',needsAddress=create||intent==='welcome';
  const address=String(email).trim().toLowerCase();
  if(needsAddress&&!validMail(address))return invalid('Enter a valid email address.');
  if((create||intent==='save')&&(!Number.isInteger(avatar)||avatar<0||avatar>5||typeof nickname!=='string'||!nickname.trim()||nickname.length>16||/[\x00-\x1f\x7f<>]/.test(nickname)))return invalid('Use a nickname of 1–16 characters.');
  if(typeof handle!=='string'||handle.length>100)return invalid();
  const ip=req.headers.get('cf-connecting-ip')||'local';
  if(!await quota(db,'request:'+ip,60,60000))return invalid('Too many attempts. Try again in a minute.',429);
  if(step==='options'){
   const now=Date.now();
   if(Math.random()<.1){
    await db.prepare('DELETE FROM account_prompts WHERE expires<=?').bind(now).run();
    await db.prepare('DELETE FROM account_quotas WHERE expires<=?').bind(now).run();
   }
   const opts=create?await generateRegistrationOptions({rpName:'Echo Pop',rpID,userName:address,userDisplayName:nickname.trim(),timeout:90000,attestationType:'none',authenticatorSelection:{residentKey:'required',userVerification:'required'}}):
    await generateAuthenticationOptions({rpID,timeout:90000,userVerification:'required'});
   const uid=create?opts.user.id:handle;
   await db.prepare('INSERT INTO account_prompts(challenge,intent,handle,tag,expires) VALUES(?,?,?,?,?)').bind(opts.challenge,intent,uid,needsAddress?await tag(uid+':'+address):'',now+120000).run();
   return send({options:opts});
  }
  if(step!=='complete'||typeof challenge!=='string'||!response||typeof response.id!=='string')return invalid();
  const record=await db.prepare('DELETE FROM account_prompts WHERE challenge=? AND intent=? AND expires>? RETURNING *').bind(challenge,intent,Date.now()).first();
  if(!record||needsAddress&&record.tag!==await tag(record.handle+':'+address))return invalid('This request expired. Try again.');
  if(create){
   const check=await verifyRegistrationResponse({response,expectedChallenge:challenge,expectedOrigin,expectedRPID:rpID,requireUserVerification:true});
   if(!check.verified)return invalid();
   const {credential}=check.registrationInfo;
   if(!await quota(db,'new:'+ip,10,3600000))return invalid('Account creation is temporarily limited. Please try later.',429);
   const created=Date.now();
   const row=await db.prepare('INSERT INTO performers(id,public_key,counter,handle,address_tag,nickname,avatar,created) VALUES(?,?,?,?,?,?,?,?) RETURNING *').bind(credential.id,base(credential.publicKey),credential.counter,record.handle,record.tag,nickname.trim(),avatar,created).first();
   return send({profile:profile(row),mail:await welcome(env,address)});
  }
  const row=await db.prepare('SELECT * FROM performers WHERE id=?').bind(response.id).first();
  if(!row||record.handle&&record.handle!==row.handle)return invalid('Choose the passkey for this Echo Pop profile.');
  const check=await verifyAuthenticationResponse({response,expectedChallenge:challenge,expectedOrigin,expectedRPID:rpID,requireUserVerification:true,credential:{id:row.id,publicKey:bytes(row.public_key),counter:row.counter}});
  if(!check.verified)return invalid();
  if(intent==='delete'){
   await db.prepare('DELETE FROM performers WHERE id=?').bind(row.id).run();
   return send({deleted:true});
  }
  const updated=await db.prepare('UPDATE performers SET counter=?,nickname=?,avatar=? WHERE id=? AND counter=? RETURNING *').bind(check.authenticationInfo.newCounter,intent==='save'?nickname.trim():row.nickname,intent==='save'?avatar:row.avatar,row.id,row.counter).first();
  if(!updated)return invalid();
  if(intent==='welcome'){
   if(row.address_tag!==record.tag)return invalid('Use the address you signed up with.');
   return send({profile:profile(updated),mail:await welcome(env,address)});
  }
  return send({profile:profile(updated)});
 }catch{return invalid()}
}
