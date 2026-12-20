const MAX_INPUT=12*1024*1024, MAX_TEXT=500000;
const dec=new TextDecoder();
export const SUPPORTED_EXTENSIONS=['txt','md','csv','json','pdf','docx','pptx'];
const bad=msg=>new Error(msg);
export function zipEntries(bytes) {
 const a=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),v=new DataView(a.buffer,a.byteOffset,a.byteLength);
 if(a.length<22)throw bad('Geçersiz Office arşivi.');
 let end=-1;for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===a.length){end=i;break}
 if(end<0)throw bad('ZIP dizini bulunamadı.');
 const count=v.getUint16(end+10,true),size=v.getUint32(end+12,true),offset=v.getUint32(end+16,true);
 if(v.getUint16(end+4,true)||v.getUint16(end+6,true)||count>2000||offset+size>end)throw bad('Desteklenmeyen Office arşivi.');
 let p=offset;const entries=[];
 for(let n=0;n<count;n++) {
  if(p+46>a.length||v.getUint32(p,true)!==0x02014b50)throw bad('Bozuk ZIP dizini.');
  const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),compressed=v.getUint32(p+20,true),uncompressed=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),local=v.getUint32(p+42,true);
  if(p+46+nl+xl+cl>end)throw bad('Bozuk ZIP dizini.');
  const name=dec.decode(a.subarray(p+46,p+46+nl)); p+=46+nl+xl+cl;
  entries.push({name,flags,method,compressed,uncompressed,local});
 }
 return {bytes:a,entries};
}
export async function unzipEntry(zip,entry,limit=5*1024*1024) {
 const {bytes:a}=zip,v=new DataView(a.buffer,a.byteOffset,a.byteLength),{local,method,compressed,uncompressed,flags}=entry;
 if(flags&1||uncompressed>limit||local+30>a.length||v.getUint32(local,true)!==0x04034b50)throw bad('Şifreli veya çok büyük Office içeriği.');
 const start=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true);
 if(start+compressed>a.length)throw bad('Bozuk Office verisi.');
 const raw=a.slice(start,start+compressed);
 if(method===0){if(raw.length!==uncompressed)throw bad('ZIP boyutu uyuşmuyor.');return raw;}
 if(method!==8||!globalThis.DecompressionStream)throw bad('Sıkıştırma biçimi desteklenmiyor.');
 const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 const chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>limit)throw bad('Office içeriği boyut sınırını aşıyor.');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
 if(total!==uncompressed)throw bad('ZIP boyutu uyuşmuyor.');
 const out=new Uint8Array(total);let at=0;for(const c of chunks){out.set(c,at);at+=c.length}return out;
}
function xmlText(xml,tag){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw bad('Güvenli olmayan XML içeriği.');
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror'))throw bad('Office XML içeriği okunamadı.');
 const groups=[...doc.getElementsByTagNameNS('*',tag)];
 return groups.map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).filter(Boolean).join('\n');
}
async function office(file,ext){
 const zip=zipEntries(await file.arrayBuffer());
 const entries=ext==='docx'?zip.entries.filter(e=>e.name==='word/document.xml'):zip.entries.filter(e=>/^ppt\/slides\/slide\d+\.xml$/.test(e.name)).sort((a,b)=>Number(a.name.match(/(\d+)\.xml/)[1])-Number(b.name.match(/(\d+)\.xml/)[1]));
 if(!entries.length)throw bad('Office belgesinde okunabilir içerik bulunamadı.');
 if(entries.length>200)throw bad('En fazla 200 slayt içe aktarılabilir.');
 let output='';
 for(let i=0;i<entries.length;i++){
  const xml=dec.decode(await unzipEntry(zip,entries[i]));
  const text=xmlText(xml,'p');if(text)output+=(ext==='pptx'?'Slayt '+(i+1)+'\n':'')+text+'\n\n';
  if(output.length>MAX_TEXT)throw bad('Belge 500.000 karakter sınırını aşıyor.');
 }
 return output.trim();
}
async function pdf(file,onProgress){
 let pdfjs;try{pdfjs=await import('./vendor/pdfjs/pdf.min.mjs')}catch{throw bad('PDF okuyucu kurulmamış. npm run prepare:pdf komutunu çalıştırın.')}
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
 const root=new URL('./vendor/pdfjs/',import.meta.url).href;
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:root+'cmaps/',cMapPacked:true,standardFontDataUrl:root+'standard_fonts/',wasmUrl:root+'wasm/',iccUrl:root+'iccs/',isEvalSupported:false,useSystemFonts:true,enableScripting:false});
 let doc;let result='',chars=0;
 try{doc=await task.promise;if(doc.numPages>150)throw bad('Bir PDF en fazla 150 sayfa olabilir.');
 for(let n=1;n<=doc.numPages;n++){onProgress?.(n,doc.numPages);const page=await doc.getPage(n),content=await page.getTextContent();const text=content.items.filter(x=>typeof x.str==='string').map(x=>x.str+(x.hasEOL?'\n':' ')).join('').trim();chars+=text.length;if(chars>MAX_TEXT)throw bad('PDF 500.000 karakter sınırını aşıyor.');if(text)result+='Sayfa '+n+'\n'+text+'\n\n';page.cleanup()}
 return result.trim();
 }finally{await task.destroy().catch(()=>{})}
}
export async function extractFile(file,onProgress){
 if(!file||file.size>MAX_INPUT)throw bad('Dosya en fazla 12 MB olabilir.');
 const ext=file.name.split('.').pop().toLowerCase();if(!SUPPORTED_EXTENSIONS.includes(ext))throw bad('Bu dosya biçimi desteklenmiyor.');
 let text=ext==='pdf'?await pdf(file,onProgress):['docx','pptx'].includes(ext)?await office(file,ext):await file.text();
 text=text.trim();if(!text)throw bad('Okunabilir metin bulunamadı. Taranmış PDF için önce OCR gerekir.');
 if(text.length>MAX_TEXT)throw bad('Belge 500.000 karakter sınırını aşıyor.');
 return {title:file.name.replace(/\.[^.]+$/,''),text,type:ext.toUpperCase()};
}
