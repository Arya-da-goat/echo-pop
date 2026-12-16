const fs=require('node:fs'),assert=require('node:assert/strict'),exec=require('node:child_process').execFileSync;
const html=fs.readFileSync('index.html','utf8');
const bank=JSON.parse(html.split('const bank=')[1].split(';')[0]);
const js=html.slice(html.indexOf('// Local speech processing'),html.indexOf('let ac,source'));
const {clean,judge,decodeClip,encodeClip}=new Function(js+';return {clean,judge,decodeClip,encodeClip}')();
const clips=bank.map(s=>{
 const b=exec('ffmpeg',['-loglevel','error','-i','pipe:0','-ar','16000','-f','f32le','-'],{input:Buffer.from(s,'base64')});
 return clean(new Float32Array(b.buffer,b.byteOffset,b.length/4));
});
assert.equal(clips.length,36);
assert.equal(clean(new Float32Array(50000)),null);
for(const [i,a] of clips.entries()){
 assert.ok(a);assert.equal(judge(a,a).points,100);
 const b=new Float32Array(a.length+17000);b.set(a.map(x=>.03*x),14650);
 const quiet=judge(a,clean(b)).points;
 assert.ok(quiet>75);
 assert.ok(judge(a,clips[(i+1)%36]).points<65);
 assert.ok(judge(a,decodeClip(encodeClip(a))).points>=80);
}
console.log('PASS · All 36 audio clips, gain, leading silence, different lines and replay compression');
