import {buildRequest} from './ai.mjs';
export const OLLAMA_URL='http://127.0.0.1:11434';
export const DEFAULT_OLLAMA_MODEL='qwen3:4b';
export const LOCAL_MODELS=Object.freeze(['qwen3:1.7b','qwen3:4b','qwen3:8b']);
const err=(message,status=503)=>Object.assign(Error(message),{status});
export async function ollamaStatus({model=DEFAULT_OLLAMA_MODEL,fetcher=fetch}={}){
 if(!LOCAL_MODELS.includes(model))return {available:false,model:DEFAULT_OLLAMA_MODEL,reason:'invalid_model'};
 try{
  const response=await fetcher(OLLAMA_URL+'/api/tags',{method:'GET',signal:AbortSignal.timeout(2500),redirect:'error'});
  if(!response.ok)throw Error('status');
  const json=await response.json();
  if(!Array.isArray(json.models))throw Error('invalid tags');
  const installed=json.models.some(m=>m&&[m.name,m.model].includes(model)&&Number(m.size)>0&&!m.remote_model&&!m.remote_host);
  return {available:installed,model,reason:installed?'ready':'model_missing'};
 }catch{return {available:false,model,reason:'offline'}}
}
export async function generateOllama(body,{model=DEFAULT_OLLAMA_MODEL,fetcher=fetch}={}){
 if(!LOCAL_MODELS.includes(model))throw err('Ollama model ayarı desteklenmiyor. Yerel Qwen3 modeli seçin.');
 const req=buildRequest(body,model);
 const status=await ollamaStatus({model,fetcher});
 if(!status.available)throw err(status.reason==='model_missing'?'Ollama modeli bulunamadı. Modeli ollama pull ile indirin.':'Ollama çalışmıyor. Uygulamayı başlatın ve yeniden deneyin.');
 let response;
 try{
  response=await fetcher(OLLAMA_URL+'/api/chat',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(180000),body:JSON.stringify({model,messages:[{role:'system',content:req.instructions},{role:'user',content:req.input}],stream:false,think:false,options:{num_ctx:8192,num_predict:1200,temperature:0.2}})});
 }catch{throw err('Ollama bağlantısı kesildi veya yanıt süresi doldu.',502)}
 if(!response.ok)throw err(response.status===404?'Ollama modeli bulunamadı.':'Ollama yanıt veremedi. Modeli ve kaynakları kontrol edin.',502);
 const json=await response.json().catch(()=>null);
 const text=typeof json?.message?.content==='string'?json.message.content.trim():'';
 if(!text)throw err('Ollama metinsel yanıt üretmedi.',502);
 return {text,model,provider:'ollama',usage:{input:Number(json.prompt_eval_count)||0,output:Number(json.eval_count)||0},incomplete:json.done_reason==='length'};
}
