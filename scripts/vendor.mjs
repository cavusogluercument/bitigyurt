import {createRequire} from 'node:module';
import {mkdir,copyFile,cp,rm} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const src=dirname(require.resolve('pdfjs-dist/package.json'));
const root=fileURLToPath(new URL('../dist/vendor/pdfjs/',import.meta.url));
// Remove only generated PDF.js assets to avoid retaining stale vulnerable code.
await rm(root,{recursive:true,force:true});
await mkdir(root,{recursive:true});
for(const file of ['pdf.min.mjs','pdf.worker.min.mjs'])await copyFile(join(src,'build',file),join(root,file));
await copyFile(join(src,'LICENSE'),join(root,'LICENSE'));
for(const dir of ['cmaps','standard_fonts','wasm','iccs'])await cp(join(src,dir),join(root,dir),{recursive:true,force:true});
console.log('PDF.js browser assets prepared.');
