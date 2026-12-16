import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {accounts} from './accounts.mjs';
import {route} from './rooms.mjs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
const adapter={prepare:sql=>({bind:(...args)=>({
 run:async()=>({meta:db.prepare(sql).run(...args)}),
 first:async()=>db.prepare(sql).get(...args)
})})};
const html=readFileSync(new URL('index.html',import.meta.url));
createServer(async(req,res)=>{
 if((req.url==='/api/room'||req.url==='/api/account')&&req.method==='POST'){
  try{
   const parts=[];let size=0;
   for await(const part of req){
    size+=part.length;
    if(size>150000){res.writeHead(413);res.end();return}
    parts.push(part);
   }
   const request=new Request('http://'+req.headers.host+'/api/room',{method:'POST',headers:{'content-type':req.headers['content-type']||'',origin:req.headers.origin||''},body:Buffer.concat(parts)});
   const reply=req.url==='/api/account'?await accounts(request,{DB:adapter}):await route(request,adapter);
   res.writeHead(reply.status,Object.fromEntries(reply.headers));res.end(await reply.text());
  }catch{res.writeHead(400);res.end()}
 }else if(req.url==='/party-refresh.css'){
  res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});res.end(readFileSync(new URL('party-refresh.css',import.meta.url)));
 }else if(req.url==='/'||req.url==='/index.html'){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);
 }else{res.writeHead(404);res.end()}
}).listen(8000,'127.0.0.1',()=>console.log('Echo Pop! at http://127.0.0.1:8000'));
