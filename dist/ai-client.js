import {retrieve,summarize} from './engine.js';
export const emptyStatus=()=>({server:false,providers:{openai:{available:false,model:null,reason:'no_server'},ollama:{available:false,model:null,reason:'no_server'}}});
export function normalizeStatus(j){
 const result=emptyStatus();if(j?.server!==true)return result;
 result.server=true;
 for(const provider of ['openai','ollama']){
  const s=j.providers?.[provider];if(s)result.providers[provider]={available:s.available===true,model:typeof s.model==='string'?s.model:null,reason:typeof s.reason==='string'?s.reason:'unknown'};
 }
 return result;
}
export async function serverStatus(){
 try{const r=await fetch('./api/status',{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(5000)});if(!r.ok)return emptyStatus();return normalizeStatus(await r.json())}catch{return emptyStatus()}
}
export function contextFor(sources,question,mode){
 let candidates=mode==='chat'?retrieve(sources,question,12):summarize(sources,12);
 if(!candidates.length&&mode==='chat')candidates=summarize(sources,8);
 let length=0;const list=[];
 for(const p of candidates){const text=p.text.slice(0,3000),title=p.title.slice(0,180);if(length+text.length+title.length>15000)break;length+=text.length+title.length;list.push({...p,text,title})}
 return list;
}
export async function requestAI(sources,question,mode='chat',provider){
 if(!['openai','ollama'].includes(provider))throw Error('Yapay zekâ sağlayıcısı seçin.');
 const parts=contextFor(sources,question,mode);
 if(!parts.length)throw Error('Önce en az bir okunabilir kaynak seç.');
 const res=await fetch('./api/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider,mode,question,passages:parts.map(({title,text})=>({title,text}))})});
 const payload=await res.json().catch(()=>({}));
 if(!res.ok)throw Error(payload.error||'Yapay zekâ isteği başarısız.');
 if(typeof payload.text!=='string'||payload.provider!==provider)throw Error('Geçersiz model yanıtı.');
 const labels=new Set([...payload.text.matchAll(/\[S(\d+)\]/g)].map(x=>Number(x[1])));
 const items=parts.flatMap((p,i)=>labels.has(i+1)?[{...p,label:'S'+(i+1)}]:[]);
 return {...payload,items};
}
