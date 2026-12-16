const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const imgs=Array.from(html.matchAll(/data:image\/webp;base64,([^)]+)/g),m=>m[1]);
assert.equal(new Set(imgs).size,19);
for(const b of imgs)assert.equal(Buffer.from(b,'base64').toString('ascii',8,12),'WEBP');
const js=html.split('<script>')[1].split('</script>')[0];
const cast=js.slice(js.indexOf('const cast='),js.indexOf('function applause('));
const context=vm.createContext({esc:x=>x.replaceAll('<','&lt;'),RATE:16000,mode:'online',names:[],room:{state:{players:[]}},turn:0});
vm.runInContext(cast,context);
for(let n=1;n<=6;n++){
 context.names.push('<name'+n+'>');
 context.room.state.players.push({avatar:6-n});
 for(let i=0;i<n;i++){
  context.turn=i;
  const text=context.stageCast('take');
  assert.equal((text.match(/class="artist /g)||[]).length,n);
  assert.ok(text.includes('artist lead" data-player="'+i+'"'));
  assert.ok(!text.includes('<name'));
  assert.ok(text.includes('class="avatar a'+(5-i)+'"'));
  assert.ok(!text.includes('NaN'));
  assert.ok(text.startsWith('<div class="studio take size'));
  assert.ok(text.includes('"><div class="floor">'));
 }
}
context.mode='local';
assert.equal((context.stageCast('take').match(/class="artist /g)||[]).length,1);
assert.equal((context.stageCast('encore').match(/class="artist /g)||[]).length,6);
for(const hz of [16000,44100,48000]){
 for(const [v,expected] of [[0,'quiet'],[.05,'soft'],[.32,'loud']]){
  const buf=new Float32Array(hz).fill(.32);
  buf.fill(v,hz*.5,hz*.7);
  assert.equal(context.mouthFrame(buf,hz*.6,hz),expected);
 }
}
console.log('PASS · 19 original WebP assets, local and online group views, focus and three speech states');
