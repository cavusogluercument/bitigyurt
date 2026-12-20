import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=async path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('patched PDF.js version is pinned and lockfile agrees',async()=>{
 const pkg=JSON.parse(await read('package.json')),lock=JSON.parse(await read('package-lock.json'));
 assert.equal(pkg.dependencies['pdfjs-dist'],'6.5.438');
 assert.equal(lock.packages['node_modules/pdfjs-dist'].version,pkg.dependencies['pdfjs-dist']);
});
test('PDF importer disables evaluation and scripting',async()=>{
 const source=await read('dist/importers.js');
 assert.match(source,/isEvalSupported:false/);
 assert.match(source,/enableScripting:false/);
});
test('application CSP excludes arbitrary scripts and allows PDF worker assets',async()=>{
 const html=await read('dist/index.html'),server=await read('server/index.mjs');
 for(const source of [html,server]){
  assert.match(source,/script-src 'self' 'wasm-unsafe-eval';/);
  assert.doesNotMatch(source,/script-src[^;]*'unsafe-inline'|script-src[^;]*'unsafe-eval'/);
  assert.match(source,/worker-src 'self' blob:/);
  assert.match(source,/object-src 'none'/);
 }
});
