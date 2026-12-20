import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {configuredPort,supportedNode,APP_VERSION} from '../server/config.mjs';
import {createBitigYurtServer} from '../server/index.mjs';
import {dependenciesReady,inspectServer} from '../scripts/doctor.mjs';
import {generate} from '../server/ai.mjs';

test('release version matches package, lockfile and health protocol',async()=>{
 const read=async name=>JSON.parse(await readFile(new URL('../'+name,import.meta.url),'utf8'));
 const pkg=await read('package.json'),lock=await read('package-lock.json');
 assert.equal(APP_VERSION,pkg.version);assert.equal(lock.version,APP_VERSION);assert.equal(lock.packages[''].version,APP_VERSION);
});
test('launcher runtime and port validation are bounded',()=>{
 assert.equal(supportedNode('22.13.0'),true);assert.equal(supportedNode('24.0.0'),true);
 assert.equal(supportedNode('22.12.9'),false);assert.equal(supportedNode('20.20.0'),false);
 assert.equal(configuredPort('8000'),8000);
 for(const p of ['0','65536','abc','1.5','8e3','-1',' 8000'])assert.throws(()=>configuredPort(p));
});
test('installation detects prepared assets and missing dependencies',async()=>{
 assert.equal(await dependenciesReady(),true);
 assert.equal(await dependenciesReady(new URL('../tests/',import.meta.url).pathname),false);
});
test('launcher health checks only recognize matching app and version',async()=>{
 const response=data=>async()=>new Response(JSON.stringify(data),{status:200});
 assert.equal(await inspectServer(8000,response({app:'BitigYurt',version:APP_VERSION,ok:true})),'ready');
 assert.equal(await inspectServer(8000,response({app:'Other',version:APP_VERSION,ok:true})),'other');
 assert.equal(await inspectServer(8000,response({app:'BitigYurt',version:'0.3.0',ok:true})),'other');
 assert.equal(await inspectServer(8000,async()=>{throw Error()}),'unavailable');
});
test('HTTP server: loopback health and status, CSP, origin and provider guards',async t=>{
 const server=createBitigYurtServer({ollamaModel:'invalid',key:''});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 assert.equal(await inspectServer(server.address().port),'ready');
 const health=await fetch(base+'/api/health');assert.deepEqual(await health.json(),{app:'BitigYurt',version:APP_VERSION,ok:true});assert.equal(health.headers.get('cache-control'),'no-store');
 const status=await (await fetch(base+'/api/status')).json();
 assert.equal(status.providers.openai.available,false);assert.equal(status.providers.ollama.reason,'invalid_model');
 const home=await fetch(base);assert.equal(home.status,200);assert.match(home.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 const pdf=await fetch(base+'/vendor/pdfjs/pdf.min.mjs',{method:'HEAD'});assert.equal(pdf.status,200);
 const post=(body,origin=base)=>fetch(base+'/api/research',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await post({provider:'openai'},'https://untrusted.invalid')).status,403);
 assert.equal((await post({provider:'other'})).status,400);
 assert.equal((await post({provider:'openai'})).status,503);
 assert.equal((await post({provider:'ollama'})).status,503);
 assert.equal((await fetch(base+'/api/research')).status,405);
 assert.equal((await fetch(base+'/.env.local')).status,404);
});
test('network failures are sanitized without leaking transport details',async()=>{
 const body={mode:'chat',question:'q',passages:[{text:'source',title:'title'}]};
 await assert.rejects(generate(body,{key:'test-secret',fetcher:async()=>{throw Error('private token') }}),e=>e.status===502&&!e.message.includes('private token'));
 await assert.rejects(generate(body,{key:'test-secret',fetcher:async()=>new Response('invalid')}),e=>e.status===502&&!e.message.includes('test-secret'));
});
