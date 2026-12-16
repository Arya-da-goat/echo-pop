import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {route} from './rooms.mjs';
const sqlite=new DatabaseSync(':memory:');
sqlite.exec(readFileSync('schema.sql','utf8'));
const db={prepare:sql=>({bind:(...args)=>({
 run:async()=>({meta:sqlite.prepare(sql).run(...args)}),
 first:async()=>sqlite.prepare(sql).get(...args)
})})};
const players=Array.from({length:7},()=>crypto.randomUUID());
let code='',game=0,round=0;
async function call(i,action,data={},ok=200){
 const r=await route(new Request('https://game.test/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code,game,round,token:players[i],action,...data})}),db);
 const m=await r.json();assert.equal(r.status,ok,JSON.stringify(m).slice(0,90));return m;
}
const room=await call(0,'create',{name:'Test',pack:2,count:3});
code=room.state.code;
assert.ok(!JSON.stringify(room).includes(players[0]));
const join=await Promise.all(players.slice(1,6).map((_,i)=>call(i+1,'join',{name:'Guest '+i})));
await call(6,'join',{name:'Full'},400);
await call(4,'start',{},400);
const start=await call(0,'start');game=1;assert.equal(start.state.players.length,6);
assert.ok(start.state.clipId>=12&&start.state.clipId<24);
await call(6,'poll',{},403);
for(round=0;round<3;round++){
 await Promise.all(players.slice(0,6).map((_,i)=>call(i,'score',{points:63+i,audio:i===0?'a'.repeat(64000):undefined})));
 const m=await call(2,'poll');
 assert.equal(m.state.phase,'scores');
 assert.equal(m.state.players[0].scores[round],63);
 assert.equal(m.state.players[1].shared,false);
 assert.equal(m.state.players[0].recording,undefined);
 const audio=await call(1,'audio',{id:m.state.host});assert.equal(audio.data.length,64000);
 await call(2,'vote',{id:m.state.host});
 await call(0,'score',{points:7});
 if(round!==2)await call(0,'next');
}
round=2;
const rematch=await call(0,'rematch');assert.equal(rematch.state.game,2);
assert.equal(rematch.state.players[0].shared,false);
await call(0,'leave');assert.equal((await call(1,'poll')).state.host,join[0].state.me);
console.log('PASS · Six simultaneous players, host controls, scoring, replay visibility, voting, rematch and host transfer');
const html=readFileSync('index.html','utf8');
const source=html.split('<script>')[1].split('</script>')[0];
new vm.Script(source);
const proc=source.split('const workletCode=`')[1].split('`;')[0];
let Capture,arr=[];
const scope={AudioWorkletProcessor:class{},currentFrame:0,registerProcessor:(name,c)=>{Capture=c}};
vm.runInNewContext(proc,scope);
const node=new Capture({processorOptions:{start:3*44100}});node.port={postMessage:a=>arr.push(...a)};
for(let i=0;i<145000;i+=128){scope.currentFrame=i;node.process([[Float32Array.from({length:128},(_,j)=>i+j)]])}
assert.equal(arr[0],132300);assert.equal(arr.at(-1),132299+arr.length);
console.log('PASS · First audio sample at precisely 3 seconds on a 44.1 kHz clock, continuous capture');

// Check the actual canvas plot with reference and mic impulses at the same real time.
const rectangles=[];
const painter={clearRect(){rectangles.length=0},fillRect(x,y,w,h){rectangles.push({ink:this.fillStyle,x,h})}};
const canvas={clientWidth:240,getContext(){return painter}};
const output={};
const graphScope=vm.createContext({
 $:sel=>sel==='#live'?canvas:output,
 target:new Float32Array(32000), RATE:16000, dur:a=>a.length/16000, clamp:n=>Math.min(1,Math.max(0,n))
});
graphScope.target[12000]=.65;
vm.runInContext(source.slice(source.indexOf('function draw('),source.indexOf('function play(')),graphScope);
for(const hz of [44100,48000]){
 const samples=new Float32Array(hz*3);
 samples[hz*.75+1]=.5; // Not on a decimated sample boundary.
 samples[hz*2]=.8;     // A future peak must stay hidden.
 const draw=count=>graphScope.draw('live',samples,3,count/hz,true,count,hz,1);
 const bars=prefix=>rectangles.filter(r=>r.ink.startsWith(prefix)&&r.h>4).map(r=>r.x);
 draw(0);
 assert.deepEqual(bars('rgba(0,'),[120]);
 assert.deepEqual(bars('rgba(207,'),[]);
 draw(hz);
 assert.deepEqual(bars('rgba(0,'),[120]);
 assert.deepEqual(bars('rgba(207,'),[120]);
 assert.equal(output.textContent,'1.00 / 3.00 s');
}
console.log('PASS · Ghost visible before GO, live samples align at 44.1 and 48 kHz, future input hidden');

// Verify that an in-flight decode cannot restart music during recording.
const starts=[],stops=[];
const mockContext={
 currentTime:1,createGain:()=>({gain:{cancelScheduledValues(){},setTargetAtTime(){}},connect(){}}),
 createBufferSource:()=>({start(){starts.push(1)},stop(){stops.push(1)},connect(){},disconnect(){}}),
 decodeAudioData:async()=>({duration:26})
};
const musicScope=vm.createContext({
 ac:mockContext,source:null,phase:'',wake(){},musicData:'',atob,clearTimeout,setTimeout,
 $:()=>({setAttribute(){}}),document:{addEventListener(){}},toast(){throw Error('Music failed')}
});
vm.runInContext(source.slice(source.indexOf('let musicOn='),source.indexOf('function credits(')),musicScope);
musicScope.toggleMusic();
await musicScope.syncMusic();
assert.equal(starts.length,1);
musicScope.hush(true);
assert.equal(stops.length,1);
const pending=musicScope.syncMusic();
musicScope.phase='mic';await pending;
assert.equal(starts.length,1);
musicScope.phase='setup';await musicScope.syncMusic();
assert.equal(starts.length,2);
musicScope.hush(true);
console.log('PASS · Music starts once, mutes for previews, stays off during capture and resumes on menu');
