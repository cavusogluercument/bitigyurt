import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {configuredPort,supportedNode,APP_VERSION} from '../server/config.mjs';
import {ollamaStatus,DEFAULT_OLLAMA_MODEL} from '../server/ollama.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export async function dependenciesReady(base=root){
 try{
  const read=async path=>JSON.parse(await readFile(resolve(base,path),'utf8'));
  const pkg=await read('package.json');
  const installed=await read('node_modules/pdfjs-dist/package.json');
  const lock=await read('package-lock.json');
  const npmLock=await read('node_modules/.package-lock.json');
  const expected=pkg.dependencies['pdfjs-dist'];
  if(expected!==installed.version||expected!==lock.packages['node_modules/pdfjs-dist'].version||expected!==npmLock.packages['node_modules/pdfjs-dist'].version)return false;
  for(const name of ['pdf.min.mjs','pdf.worker.min.mjs']){
   const asset=await stat(resolve(base,'dist/vendor/pdfjs',name));
   if(!asset.isFile()||asset.size===0)return false;
  }
  return true;
 }catch{return false;}
}
export async function inspectServer(port,fetcher=fetch){
 try{
  const res=await fetcher('http://127.0.0.1:'+port+'/api/health',{signal:AbortSignal.timeout(800),redirect:'error'});
  const data=await res.json();
  return res.ok&&data.app==='BitigYurt'&&data.ok===true&&data.version===APP_VERSION?'ready':'other';
 }catch{return 'unavailable';}
}
export async function doctor(){
 const nodeOK=supportedNode(),deps=await dependenciesReady();
 console.log('BitigYurt '+APP_VERSION+' | Kurulum kontrolü');
 console.log((nodeOK?'[OK]':'[!]')+' Node.js '+process.versions.node+' (22.13+ gerekli)');
 console.log(deps?'[OK] PDF.js ve bağımlılıklar hazır.':'[!] Bağımlılıklar eksik. npm.cmd ci (Windows) veya npm ci çalıştırın.');
 console.log(process.env.OPENAI_API_KEY?.trim()?'[OK] OpenAI anahtarı ayarlanmış; doğruluk ve kredi kontrol edilmedi.':'[i] OpenAI ayarlanmadı; yerel çalışma ve Ollama için gerekmez.');
 let port;
 try{port=configuredPort();}catch{console.log('[!] PORT geçersiz; .env.local dosyasını kontrol edin.');return 1;}
 const status=await inspectServer(port);
 console.log(status==='ready'?'[OK] Yerel sunucu hazır: http://127.0.0.1:'+port:'[i] Güncel yerel sunucu çalışmıyor. Start-BitigYurt.cmd veya npm start kullanın.');
 const model=process.env.OLLAMA_MODEL?.trim()||DEFAULT_OLLAMA_MODEL;
 const ai=await ollamaStatus({model});
 console.log(ai.available?'[OK] Ollama yerel modeli bulundu: '+ai.model+' (üretim testi yapılmadı).':ai.reason==='model_missing'?'[i] Ollama modeli eksik. ollama pull '+ai.model:ai.reason==='invalid_model'?'[!] OLLAMA_MODEL desteklenmiyor; .env.local dosyasını kontrol edin.':'[i] Ollama kapalı veya erişilemiyor. Ollama uygulamasını açın.');
 console.log('Bu kontrol hiçbir model üretimi veya ücretli API isteği yapmaz.');
 return nodeOK&&deps?0:1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)process.exitCode=await doctor();
