import test from 'node:test';
import assert from 'node:assert/strict';
import {ollamaStatus,generateOllama,DEFAULT_OLLAMA_MODEL,OLLAMA_URL} from '../server/ollama.mjs';
import {generate} from '../server/ai.mjs';
import {normalizeStatus,requestAI} from '../dist/ai-client.js';
const body={mode:'chat',question:'What is it?',passages:[{title:'Source',text:'First passage'}]};
const tags=()=>new Response(JSON.stringify({models:[{name:DEFAULT_OLLAMA_MODEL,size:2500000000}]}));
test('Ollama readiness requires an installed non-remote local model',async()=>{
 assert.deepEqual(await ollamaStatus({fetcher:async()=>tags()}),{available:true,model:DEFAULT_OLLAMA_MODEL,reason:'ready'});
 for(const model of [{name:'qwen3:8b',size:1},{name:DEFAULT_OLLAMA_MODEL,size:0},{name:DEFAULT_OLLAMA_MODEL,size:1,remote_host:'ollama.com'}]){
  assert.equal((await ollamaStatus({fetcher:async()=>new Response(JSON.stringify({models:[model]}))})).reason,'model_missing');
 }
});
test('Ollama offline and cloud model failure are safe',async()=>{
 assert.equal((await ollamaStatus({fetcher:async()=>{throw Error('offline')}})).reason,'offline');
 assert.equal((await ollamaStatus({model:'qwen3:cloud',fetcher:async()=>{throw Error('must not run')}})).reason,'invalid_model');
 await assert.rejects(generateOllama(body,{model:'qwen3:cloud'}),/desteklenmiyor/);
});
test('Ollama generates a grounded response with no authorization or cloud fallback',async()=>{
 const sent=[];const res=await generateOllama(body,{fetcher:async(url,opts)=>{
  sent.push({url,opts});
  return url.endsWith('/api/tags')?tags():new Response(JSON.stringify({message:{content:'Answer [S1]',thinking:'private trace'},prompt_eval_count:42,eval_count:9,done_reason:'stop'}));
 }});
 assert.deepEqual(sent.map(s=>s.url),[OLLAMA_URL+'/api/tags',OLLAMA_URL+'/api/chat']);
 const req=JSON.parse(sent[1].opts.body);
 assert.equal(req.model,'qwen3:4b');assert.equal(req.stream,false);assert.equal(req.think,false);
 assert.match(req.messages[1].content,/"label":"S1"/);assert.equal(req.options.num_predict,1200);
 assert.equal(sent[1].opts.headers.Authorization,undefined);assert.equal(sent[1].opts.redirect,'error');
 assert.deepEqual(res,{text:'Answer [S1]',provider:'ollama',model:'qwen3:4b',usage:{input:42,output:9},incomplete:false});
});
test('missing model stops before chat request',async()=>{
 let calls=0;await assert.rejects(generateOllama(body,{fetcher:async()=>{calls++;return new Response(JSON.stringify({models:[]}))}}),/bulunamadı/);assert.equal(calls,1);
});
test('Ollama request failure never falls back to paid API',async()=>{
 let urls=[];await assert.rejects(generateOllama(body,{fetcher:async(url)=>{urls.push(url);return url.endsWith('/api/tags')?tags():new Response('{}',{status:500})}}),/yanıt veremedi/);
 assert.ok(urls.every(url=>url.startsWith(OLLAMA_URL)));
});
test('provider status normalizes only advertised providers',()=>{
 const s=normalizeStatus({server:true,providers:{ollama:{available:true,model:DEFAULT_OLLAMA_MODEL,reason:'ready'},openai:{available:false,model:'gpt-5.4-mini',reason:'not_configured'}}});
 assert.equal(s.providers.ollama.available,true);assert.equal(s.providers.openai.available,false);assert.equal(normalizeStatus({available:true}).server,false);
});
test('AI client rejects missing or unknown provider before network',async()=>{
 await assert.rejects(requestAI([{id:'s',title:'Title',text:'A passage.'}],'question','chat'),/sağlayıcısı/);
});
test('OpenAI quota errors distinguish balance and rate limits without raw body',async()=>{
 for(const [code,message] of [['credit_balance_exhausted',/kredisi tükendi/],['rate_limit_exceeded',/istek hızı/],['project_spend_limit_exceeded',/proje harcama limiti/]]){
  await assert.rejects(generate(body,{key:'test-only',fetcher:async()=>new Response(JSON.stringify({error:{code,message:'hidden detail'}}),{status:429})}),message);
 }
});
