const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0].replace(/boot\(\);\s*$/,'');
function client(latency,frequency,epoch){
 const ctx={clearRect(){},fillRect(){}},nodes={};
 const $=s=>nodes[s]??={isConnected:true,clientWidth:330,innerHTML:'',textContent:'',querySelectorAll:()=>[],classList:{add(){},remove(){},toggle(){}},setAttribute(){},getContext:()=>ctx,style:{}};
 const track={enabled:false,readyState:'live',stop(){}};
 const mic={active:true,getAudioTracks:()=>[track],getTracks:()=>[track]};
 let opts,raf,calls=0,at;
 const node=()=>({connect:n=>n,disconnect(){},start(t){at=t;calls++},stop(){},gain:{}});
 const ac={sampleRate:frequency,currentTime:epoch+latency/1000,state:'running',resume:async()=>{},createMediaStreamSource:node,createBufferSource:node,createGain:node,createBuffer:()=>({copyToChannel(){}})};
 const obj={document:{querySelector:$,querySelectorAll:()=>[],body:{},addEventListener(){}},window:{scrollTo(){},addEventListener(){}},location:{hostname:'localhost',protocol:'https:'},console,ac0:ac,mic,navigator:{mediaDevices:{getUserMedia:async()=>mic}},atob,btoa,clearInterval,clearTimeout,setTimeout,setInterval,performance:{now:()=>latency},cancelAnimationFrame(){},requestAnimationFrame:f=>raf=f,AudioWorkletNode:class{constructor(c,s,p){opts=p.processorOptions;this.port={close(){}}}connect(n){return n}disconnect(){}}};
 const scope=vm.createContext(obj),run=s=>vm.runInContext(s,scope);
 run(script);run("ac=ac0;moduleReady=true;armedMic=mic;mode='online';room={offset:10000,state:{config:{count:3},players:[{avatar:1}],timeline:{startsAt:15000}}};deck=[37];decoded.set(37,new Float32Array(37600));");
 return async()=>{
  await run("challenge()");
  assert.equal(calls,1);assert.ok(Math.abs(at-epoch-5)<.00001);assert.equal(opts.size,Math.round(2.35*frequency));
  assert.equal(opts.start,Math.round((epoch+10.35)*frequency));
  for(const [t,txt] of [[5.3,'Playing'],[7.4,'3'],[8.4,'2'],[9.4,'1'],[10.36,'GO!']]){
   ac.currentTime=epoch+t;raf();assert.equal($('#countdown').textContent,txt)
  }
  assert.equal(calls,1);run('stop();releaseMic()');assert.equal(track.enabled,false);
 };
}
Promise.all([client(200,48000,7)(),client(1550,44100,130)()]).then(()=>console.log('PASS · Different clocks and arrival times produce identical clip, countdown and recording times'));
