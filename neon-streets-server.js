// Neon Streets score server. No dependencies: node neon-streets-server.js
// Serves the game at http://localhost:8080 and keeps a shared top-ten in scores.json
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||8080,FILE=path.join(__dirname,'scores.json'),PAGE=path.join(__dirname,'neon-streets_v2.0H.html');
let hs=[];try{hs=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch(e){}
const seen={};
http.createServer((q,r)=>{
 const u=q.url.split('?')[0];
 if(u==='/api/scores'){
  r.setHeader('Content-Type','application/json');
  if(q.method==='GET')return r.end(JSON.stringify(hs.slice(0,10)));
  if(q.method==='POST'){let b='';q.on('data',d=>{b+=d;if(b.length>500)q.destroy()});q.on('end',()=>{try{
    const{n,s}=JSON.parse(b),ip=q.headers['x-forwarded-for']||q.socket.remoteAddress,now=Date.now();
    if(!/^[A-Z]{3}$/.test(n)||!Number.isInteger(s)||s<1||s>9999999||now-(seen[ip]||0)<5000){r.statusCode=400;return r.end('{}')}
    seen[ip]=now;hs.push({n,s});hs.sort((a,b)=>b.s-a.s);hs=hs.slice(0,100);fs.writeFileSync(FILE,JSON.stringify(hs));r.end(JSON.stringify(hs.slice(0,10)))
   }catch(e){r.statusCode=400;r.end('{}')}});return}
  r.statusCode=405;return r.end('{}')}
 if(u==='/'||u==='/index.html'){r.setHeader('Content-Type','text/html');return fs.createReadStream(PAGE).pipe(r)}
 r.statusCode=404;r.end('Not found')
}).listen(PORT,()=>console.log('Neon Streets running on http://localhost:'+PORT));
