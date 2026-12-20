import {retrieve,summarize} from './engine.js';
export async function serverStatus(){
 try{const r=await fetch('./api/status',{headers:{Accept:'application/json'},cache:'no-store'});if(!r.ok)return {available:false};const j=await r.json();return {available:j.available===true,model:typeof j.model==='string'?j.model:null}}catch{return {available:false}}
}
export function contextFor(sources,question,mode){
 let candidates=mode==='chat'?retrieve(sources,question,12):summarize(sources,12);
 if(!candidates.length&&mode==='chat')candidates=summarize(sources,8);
 let length=0;const list=[];
 for(const p of candidates){const text=p.text.slice(0,3000),title=p.title.slice(0,180);if(length+text.length+title.length>15000)break;length+=text.length+title.length;list.push({...p,text,title})}
 return list;
}
export async function requestAI(sources,question,mode='chat'){
 const parts=contextFor(sources,question,mode);
 if(!parts.length)throw Error('Önce en az bir okunabilir kaynak seç.');
 const res=await fetch('./api/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,question,passages:parts.map(({title,text})=>({title,text}))})});
 const payload=await res.json().catch(()=>({}));
 if(!res.ok)throw Error(payload.error||'Yapay zekâ isteği başarısız.');
 if(typeof payload.text!=='string')throw Error('Geçersiz model yanıtı.');
 const labels=new Set([...payload.text.matchAll(/\[S(\d+)\]/g)].map(x=>Number(x[1])));
 const items=parts.flatMap((p,i)=>labels.has(i+1)?[{...p,label:'S'+(i+1)}]:[]);
 return {...payload,items};
}
