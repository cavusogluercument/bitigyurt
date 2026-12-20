import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {configuredPort,supportedNode} from '../server/config.mjs';
import {dependenciesReady,inspectServer} from './doctor.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
function openBrowser(port){
 const url='http://127.0.0.1:'+port;
 // The URL is constructed exclusively from an integer port on loopback.
 const child=process.platform==='win32'?spawn('cmd.exe',['/d','/c','start','',url],{stdio:'ignore',windowsHide:true}):spawn(process.platform==='darwin'?'open':'xdg-open',[url],{stdio:'ignore'});
 child.on('error',()=>console.log('Tarayıcıda açın: '+url));
 child.unref();
}
async function launch(){
 if(!supportedNode()){console.error('Node.js 22.13 veya üzeri gerekli.');return 1;}
 let port;try{port=configuredPort();}catch{console.error('PORT geçersiz. .env.local dosyasını kontrol edin.');return 1;}
 if(!await dependenciesReady()){
  console.log('Bağımlılıklar hazırlanıyor (ilk kurulum internet gerektirebilir).');
  // Fixed command, no user-controlled shell input.
  const env={...process.env};delete env.OPENAI_API_KEY;
  const result=process.platform==='win32'?spawnSync('cmd.exe',['/d','/c','npm.cmd ci'],{cwd:root,stdio:'inherit',env}):spawnSync('npm',['ci'],{cwd:root,stdio:'inherit',env});
  if(result.status!==0||!await dependenciesReady()){console.error('Kurulum tamamlanamadı. npm ci komutunu kontrol edin.');return 1;}
 }
 const existing=await inspectServer(port);
 if(existing==='ready'){console.log('BitigYurt zaten çalışıyor.');openBrowser(port);return 0;}
 if(existing==='other'){console.error('PORT başka bir hizmet ya da eski BitigYurt sürümü tarafından kullanılıyor.');return 1;}
 const child=spawn(process.execPath,['--env-file-if-exists=.env.local','server/index.mjs'],{cwd:root,stdio:'inherit'});
 let ended=false,exitCode=1;
 const completion=new Promise(done=>{
  child.on('exit',code=>{ended=true;exitCode=code??1;done(exitCode);});
  child.on('error',()=>{ended=true;done(1);});
 });
 const stop=()=>{if(!ended)child.kill();};
 process.once('SIGINT',stop);process.once('SIGTERM',stop);
 for(let attempt=0;attempt<30&&!ended;attempt++){
  if(await inspectServer(port)==='ready'&&!ended){openBrowser(port);console.log('BitigYurt hazır. Durdurmak için Ctrl+C.');return await completion;}
  await wait(300);
 }
 if(!ended){console.error('Sunucu zamanında hazır olmadı.');stop();await completion;return 1;}
 return exitCode;
}
process.exitCode=await launch();
