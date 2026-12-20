export const clean = (str='') => String(str).replace(/\s+/g,' ').trim();
export const tokenize = str => clean(str).toLocaleLowerCase('tr').match(/[\p{L}\p{N}]{2,}/gu)||[];
const stop = new Set('bir bu ve ile için olan nasıl nedir mi mı mu mü ne çok daha en gibi hangi olarak da de ben bana anlat açıkla the and is of to a in what how'.split(' '));
export function sentences(str) {
 return String(str).split(/\n+|(?<=[.!?])\s+/).map(clean).filter(s=>s.length>22);
}
export function passages(sources) {
 return sources.filter(s=>s.enabled!==false).flatMap(s=>sentences(s.text).map((text,index)=>({text,sourceId:s.id,title:s.title,index:index+1})));
}
export function retrieve(sources,query='',limit=5) {
 const terms=[...new Set(tokenize(query).filter(t=>!stop.has(t)))];
 const docs=passages(sources);
 return docs.map((p,i)=>{
 const words=tokenize(p.text+' '+p.title);
 const score=terms.reduce((n,t)=>n+words.filter(w=>w===t||w.startsWith(t)||t.startsWith(w)&&w.length>=5).length,0);
 return {...p,score,order:i};
 }).filter(r=>!terms.length||r.score>0).sort((a,b)=>b.score-a.score||a.order-b.order).slice(0,limit);
}
export function summarize(sources,limit=6) {
 const docs=passages(sources), used=new Set(), result=[];
 for(const p of docs) if(!used.has(p.sourceId)){result.push(p);used.add(p.sourceId);}
 for(const p of docs) if(result.length<limit&&!result.includes(p))result.push(p);
 return result.slice(0,limit);
}
export function answer(sources,query) {
 const picked=retrieve(sources,query,5);
 if(!picked.length)return {text:'Seçili kaynaklarda sorunuzla eşleşen bir bölüm bulamadım. Farklı bir anahtar kelime deneyin veya yeni bir kaynak ekleyin.',items:[]};
 return {text:'Seçili kaynaklarda sorunuzla ilişkili şu bölümler bulundu:',items:picked};
}
export function cards(sources,max=12) {
 return summarize(sources,max).map((p,i)=>{
 const match=p.text.match(/^([^:]{3,65}):\s*(.{12,})$/);
 return {id:'card-'+i,q:match?match[1]+' nedir?':p.title+' — '+(p.index)+'. bilgiyi hatırla',a:match?match[2]:p.text,sourceId:p.sourceId,title:p.title,index:p.index};
 });
}
export function quiz(sources,max=10) {
 return summarize(sources,max).map((p,i)=>{
 const candidates=tokenize(p.text).filter(w=>w.length>=6&&!stop.has(w)).sort((a,b)=>b.length-a.length);
 const word=candidates[0]||tokenize(p.text)[0];
 if(!word)return null;
 const idx=p.text.toLocaleLowerCase('tr').indexOf(word);
 return {id:'quiz-'+i,q:p.text.slice(0,idx)+'________'+p.text.slice(idx+word.length),a:word,sourceId:p.sourceId,title:p.title};
 }).filter(Boolean);
}
export function slug() {return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
