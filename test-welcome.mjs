import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import {welcome} from './accounts.mjs';
// Drive both sides of the signed relay in memory. No network or inbox required.
const key=crypto.randomUUID(),messages=[],cache=new Map(),limits=new Map();
const env={WELCOME_KEY:key,WELCOME_URL:'https://script.google.com/macros/s/local_example/exec',DB:{prepare(){return {bind(id){return {first(){const used=(limits.get(id)||0)+1;limits.set(id,used);return {used}}}}}}}};
const ctx=vm.createContext({
 ContentService:{MimeType:{},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},
 PropertiesService:{getScriptProperties:()=>({getProperty:()=>key})},
 CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
 LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
 Utilities:{Charset:{},computeHmacSha256Signature:(v,k)=>createHmac('sha256',k).update(v).digest(),base64Encode:b=>b.toString('base64')},
 MailApp:{sendEmail:m=>messages.push(m)}
});
vm.runInContext(fs.readFileSync('Welcome.gs','utf8'),ctx);
const send=async(url,{body})=>{
 const dispatch=()=>ctx.doPost({postData:{contents:body,length:body.length}});
 const result=dispatch();
 assert.equal(dispatch().sent,false);
 return Response.json(result);
};
const to='player@example.invalid';
assert.equal(await welcome({},to,send),'offline');
assert.equal(await welcome(env,to,send),'sent');
assert.equal(await welcome(env,to,send),'limited');
assert.equal(messages.length,1);
assert.equal(messages[0].to,to);
assert.equal(messages[0].name,'Echo Pop');
assert.match(messages[0].subject,/Account created/);
assert.doesNotMatch(messages[0].htmlBody,/otp|verification code|passcode/i);
console.log('PASS · Signed welcome, no OTP, duplicate protection and sender-off handling');
