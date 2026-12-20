import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {APP_VERSION,configuredPort} from './config.mjs';
import {generate,DEFAULT_MODEL} from './ai.mjs';
import {generateOllama,ollamaStatus,DEFAULT_OLLAMA_MODEL} from './ollama.mjs';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.wasm':'application/wasm','.json':'application/json; charset=utf-8'};
const csp="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'";
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
async function readJSON(req){let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>90000)throw Object.assign(Error('İstek çok büyük.'),{status:413});chunks.push(c)}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw Object.assign(Error('Geçersiz JSON.'),{status:400})}}
export function createBitigYurtServer({key='',model=DEFAULT_MODEL,ollamaModel=DEFAULT_OLLAMA_MODEL}={}){
const hits=[];let inflight=0;
const server=createServer(async(req,res)=>{
 try{
  const port=server.address()?.port;
  const host=req.headers.host||'';if(!['127.0.0.1:'+port,'localhost:'+port,'[::1]:'+port].includes(host))return json(res,403,{error:'Bu yerel sunucu yalnızca loopback adresinden kullanılabilir.'});
  const u=new URL(req.url,'http://'+host);
  if(u.pathname==='/api/health'&&req.method==='GET')return json(res,200,{app:'BitigYurt',version:APP_VERSION,ok:true});
  if(u.pathname==='/api/status'&&req.method==='GET')return json(res,200,{server:true,providers:{openai:{available:!!key,model,reason:key?'configured':'not_configured'},ollama:await ollamaStatus({model:ollamaModel})}});
  if(u.pathname==='/api/research'){
   if(req.method!=='POST')return json(res,405,{error:'POST gerekli.'});
   if(req.headers.origin!=='http://'+host||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return json(res,403,{error:'Yalnızca bu uygulamadan gelen JSON istekleri kabul edilir.'});
   const t=Date.now();while(hits.length&&hits[0]<t-60000)hits.shift();if(hits.length>=8||inflight>=2)return json(res,429,{error:'İstek sınırına ulaşıldı. Bir dakika sonra deneyin.'});
   hits.push(t);inflight++;
   try{const body=await readJSON(req);if(!['openai','ollama'].includes(body?.provider))return json(res,400,{error:'Geçerli bir yapay zekâ sağlayıcısı seçin.'});const result=body.provider==='ollama'?await generateOllama(body,{model:ollamaModel}):await generate(body,{key,model});return json(res,200,result)}finally{inflight--}
  }
  if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'Method not allowed'});
  let pathname=decodeURIComponent(u.pathname);if(pathname==='/')pathname='/index.html';
  const path=resolve(root,'.'+pathname);if(!path.startsWith(root))return json(res,403,{error:'Forbidden'});
  if(!(await stat(path)).isFile())return json(res,404,{error:'Not found'});
  const data=await readFile(path);
  res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':csp+"; frame-ancestors 'none'"});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){if(!res.headersSent)json(res,e.status||404,{error:e.status?e.message:'İstek tamamlanamadı.'});else res.end()}
});
return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const port=configuredPort();
  const key=process.env.OPENAI_API_KEY?.trim();
  const model=process.env.OPENAI_MODEL?.trim()||DEFAULT_MODEL;
  const ollamaModel=process.env.OLLAMA_MODEL?.trim()||DEFAULT_OLLAMA_MODEL;
  const server=createBitigYurtServer({key,model,ollamaModel});
  server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Bu port kullanımda. Önceki sunucuyu durdurun veya PORT ayarını değiştirin.':'Yerel sunucu başlatılamadı.');process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>console.log('BitigYurt '+APP_VERSION+': http://127.0.0.1:'+port+' | OpenAI: '+(key?'configured':'not configured')+' | Ollama: '+ollamaModel));
 }catch{console.error('PORT ayarı 1 ile 65535 arasında bir tam sayı olmalıdır.');process.exitCode=1;}
}
