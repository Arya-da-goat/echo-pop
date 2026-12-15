// Run with Node 20 or newer. No network, microphone or packages needed.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(__dirname+'/index.html','utf8');
const js=html.split('<script>')[1].split('</script>')[0];
function instance(){
 const dom={close(){},innerHTML:'',querySelectorAll:()=>[],classList:{remove(){}},getContext:()=>({clearRect(){},beginPath(){},roundRect(){},fill(){}})};
 const ctx=vm.createContext({
   console,crypto,TextEncoder,TextDecoder,innerWidth:390,location:{hash:''},localStorage:{},clearTimeout,
   window:{scrollTo(){},addEventListener(){}},cancelAnimationFrame(){},
   document:{querySelector:()=>dom,querySelectorAll:()=>[],body:{},addEventListener(){}}
 });
 vm.runInContext(js,ctx);
 return code=>vm.runInContext(code,ctx);
}
const solo=instance();
for(let id=0;id<solo('sounds.length');id++){
 const a=solo('synth('+id+')');
 const check=solo('judge');
 const delayed=new Float32Array(48000);delayed.set(a.map(x=>.3*x),5472);
 assert.equal(check(a,delayed).points,100);
 assert.equal(check(a,new Float32Array(48000)),null);
 assert.ok(check(a,solo('synth('+((id+4)%12)+')')).points<85);
}
console.log('PASS: matching, mismatched and silent audio for all 12 challenges');
solo("mode='solo';startGame(['You']);lock(85);round++;challenge();lock(40);round++;challenge();lock(100)");
assert.equal(solo('localStorage.echoBest'),225);
solo("mode='local';startGame(['One','Two','Three']);lock(90);challenge();lock(19);challenge();lock(50)");
assert.equal(solo('phase'),'scores');
assert.equal(solo('scores.join()'),'90,19,50');
console.log('PASS: solo high score and pass-the-mic scoring');
const host=instance(),guest=instance();
host("mode='online';let outbox=[];room={host:true,code:'ABCDEF',name:'Host',seq:0,clients:[{nick:'Guest',open:true,send:m=>outbox.push(JSON.stringify(m))}]};syncLobby()");
guest("mode='online';phase='connecting';let outbox=[];room={host:false,name:'Guest',seq:0,link:{send:m=>outbox.push(JSON.stringify(m))}}");
function deliver(){const msg=host('outbox.shift()');assert.ok(msg);guest('receive('+msg+')')}
deliver();
for(let match=0;match<2;match++){
 for(let round=0;round<3;round++){
  host('launch('+Boolean(round)+')');deliver();
  assert.equal(guest('deck[round]'),host('deck[round]'));
  guest('lock(75)');
  if(round===1)host('lock(90)');
  const m=JSON.parse(guest('outbox.shift()'));
  assert.deepEqual(Object.keys(m).sort(),['points','seq','type']);
  host('credit(1,'+m.points+');credit(1,100)');
  if(round!==1)host('lock(90)');
  deliver();
  assert.equal(guest('phase'),'scores');
  assert.equal(host('JSON.stringify(scores)'),guest('JSON.stringify(scores)'));
 }
 assert.equal(guest("scores[1].join()"),'75,75,75');
}
console.log('PASS: simulated host and guest, score validation, duplicate submission, two full matches');
(async()=>{
 const {key}=await host('relayKeys("ABCDEF2345")');
 const second=await guest('relayKeys("ABCDEF2345")');
 const encrypted=await host('seal')(key,{points:81});
 assert.equal((await guest('unseal')(second.key,encrypted)).points,81);
 encrypted[18]^=2;
 await assert.rejects(guest('unseal')(second.key,encrypted));
 console.log('PASS: relay payload round trip and tamper rejection');
})().catch(e=>{console.error(e);process.exitCode=1});
const links=instance();
links("location.hash='#duel=1-2-3-180';openFromLink()");
assert.equal(links('rival'),180);
assert.equal(links('deck.join()'),'1,2,3');
links("challenge();lock(80);round++;challenge();lock(92);round++;challenge();lock(48)");
assert.ok(links("app.innerHTML.includes('You won!')"));
links("location.hash='#join=ABCDEF2345';openFromLink()");
assert.equal(links('phase'),'setup');
assert.ok(links("app.innerHTML.includes('ABCDEF2345')"));
console.log('PASS: score challenge and second invite in the same tab');
