import {loadProtectedCatalog,loadProtectedPart} from './protected-library.js';
import * as pdfjs from '../vendor/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdf.worker.min.mjs', import.meta.url).href;
const MAX_PDF = 512 * 1024 * 1024;
const request = r => new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
const dbReady = new Promise((resolve,reject)=>{
  const r=indexedDB.open('kitsune-net-kanji-v1',1);
  r.onupgradeneeded=()=>{for(const name of ['books','files','entries','mentions'])r.result.createObjectStore(name,{keyPath:'id'});};
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('Không mở được bộ nhớ iPad. Hãy dùng Safari thường, không dùng chế độ riêng tư.'));
});
const catalogReady=loadProtectedCatalog();
let bundleManifest;
const downloads=new Map();
async function pdfBlob(id){
  const stored=await get('files',id);if(stored)return stored.blob;
  if(downloads.has(id))return downloads.get(id);
  const task=(async()=>{
    if(!bundleManifest)bundleManifest=fetch(new URL('../library/manifest.json',import.meta.url),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Chưa tải được bộ sách. Hãy kiểm tra mạng rồi thử lại.');return r.json();}).catch(e=>{bundleManifest=null;throw e;});
    const manifest=await bundleManifest,book=manifest.books.find(b=>b.id===id);
    if(!book)throw Error('PDF này chưa có trên thiết bị. Hãy nhập sách hoặc khôi phục bản sao lưu.');
    const parts=[];
    for(const part of book.chunks){
      parts.push(await loadProtectedPart(part));
    }
    const blob=new Blob(parts,{type:'application/pdf'});
    if(blob.size!==book.size||await sha(blob)!==book.digest)throw Error('Tệp tải chưa đúng. Hãy thử lại; dữ liệu cũ vẫn được giữ.');
    try{await write({files:[{id,blob}]});}catch(e){document.querySelector('#storage-info').textContent='Đang xem sách qua mạng; chưa đủ bộ nhớ để giữ bản ngoại tuyến. Hãy giải phóng dung lượng hoặc sao lưu.';}
    return blob;
  })();downloads.set(id,task);
  try{return await task;}finally{downloads.delete(id);}
}
async function all(name){const db=await dbReady;return request(db.transaction(name).objectStore(name).getAll());}
async function get(name,id){const db=await dbReady;return request(db.transaction(name).objectStore(name).get(id));}
async function write(changes){const db=await dbReady;return new Promise((resolve,reject)=>{
  const tx=db.transaction(Object.keys(changes),'readwrite');
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error?.name==='QuotaExceededError'?Error('iPad không còn đủ bộ nhớ. Dữ liệu cũ vẫn được giữ; hãy giải phóng dung lượng rồi thử lại.'):tx.error||Error('Chưa lưu được dữ liệu.'));
  tx.onerror=()=>{};
  for(const [name,items]of Object.entries(changes))for(const item of items)tx.objectStore(name).put(item);
});}
const isHan=c=>/^[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3134f}]$/u.test(c);
const unique=s=>[...new Set([...s])];
async function sha(blob){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');}
async function openPDF(blob){return pdfjs.getDocument({data:new Uint8Array(await blob.arrayBuffer()),cMapUrl:new URL('../vendor/cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL('../vendor/standard_fonts/',import.meta.url).href,isEvalSupported:false}).promise;}
let renderQueue=Promise.resolve();
const docs=new Map();
async function documentFor(id){if(docs.has(id)){const d=docs.get(id);docs.delete(id);docs.set(id,d);return d;}
  const doc=await openPDF(await pdfBlob(id));docs.set(id,doc);if(docs.size>2){const key=docs.keys().next().value;await docs.get(key).destroy();docs.delete(key);}return doc;}
async function cropImage(bookId,pageNumber,rect=[0,0,1,1]){
  const doc=await documentFor(bookId);if(pageNumber<1||pageNumber>doc.numPages)throw Error('Trang PDF không tồn tại.');
  const page=await doc.getPage(pageNumber),base=page.getViewport({scale:1});
  const viewport=page.getViewport({scale:Math.min(2,1400/Math.max(base.width,base.height))});
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
  const [x,y,r,b]=rect,out=document.createElement('canvas');out.width=Math.max(1,Math.round((r-x)*canvas.width));out.height=Math.max(1,Math.round((b-y)*canvas.height));
  out.getContext('2d').drawImage(canvas,x*canvas.width,y*canvas.height,(r-x)*canvas.width,(b-y)*canvas.height,0,0,out.width,out.height);
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));canvas.width=canvas.height=out.width=out.height=0;page.cleanup();
  if(!blob)throw Error('Không tạo được ảnh trang sách.');return blob;
}
async function image(path){const task=renderQueue.catch(()=>{}).then(async()=>{
  let m=path.match(/^\/api\/books\/([^/]+)\/pages\/(\d+)$/);if(m)return cropImage(m[1],Number(m[2]));
  m=path.match(/^\/api\/entries\/([^/]+)\/image$/);if(m){const e=await get('entries',m[1]);if(e&&!e.deleted)return cropImage(e.book_id,e.page,e.rect);}
  m=path.match(/^\/api\/groups\/([^/]+)\/image$/);if(m){const c=await catalogReady,g=c.source_groups.find(g=>g.id===m[1]);if(g)return cropImage(g.source_book_id,g.source_page,g.source_rect);}
  throw Error('Không tìm thấy vùng ảnh.');});renderQueue=task;return task;}
async function importPDF(file,progress=()=>{}){
  await libraryReady;
  if(!file.size||file.size>MAX_PDF)throw Error('PDF phải nhỏ hơn 512 MiB.');
  progress('Đang kiểm tra tệp…');const digest=await sha(file),existing=(await all('books')).find(b=>b.digest===digest);if(existing&&await get('files',existing.id))return existing;
  const catalog=await catalogReady,known=catalog.books.find(b=>b.digest===digest),id=known?.id||crypto.randomUUID();
  const doc=await openPDF(file);let mentions=[],textPages=0;
  try{for(let n=1;n<=doc.numPages;n++){progress(`Đang lập chỉ mục trang ${n}/${doc.numPages}…`);const page=await doc.getPage(n),text=(await page.getTextContent()).items.map(i=>i.str||'').join('');
    if(text.trim())textPages++;for(const character of unique(text).filter(isHan))mentions.push({id:`${id}:${n}:${character}`,book_id:id,page:n,character});page.cleanup();if(n%5===0)await new Promise(r=>setTimeout(r,0));}
    const mappings=catalog.book_pages.filter(p=>p.book_id===id),nums=mappings.map(p=>p.printed_page);
    const book={id,title:known?.title||file.name,pages:doc.numPages,digest,text_pages:textPages,printed_start:nums.length?Math.min(...nums):null,printed_end:nums.length?Math.max(...nums):null};
    const oldEntries=await all('entries'),oldIds=new Set(oldEntries.map(e=>e.id)),provenance=new Map(catalog.entry_provenance.map(p=>[p.entry_id,p]));
    const entries=catalog.entries.filter(e=>e.book_id===id&&!oldIds.has(e.id)).map(e=>({...e,review_status:provenance.get(e.id)?.review_status||null,extraction_method:provenance.get(e.id)?.method||null}));
    await write({books:[book],files:[{id,blob:file}],entries,mentions});return book;
  }finally{await doc.destroy();}
}
function validateEntry(e,books){
  const book=books.find(b=>b.id===e.book_id);if(!book||!Number.isInteger(e.page)||e.page<1||e.page>book.pages)throw Error('Trang PDF không hợp lệ.');
  if(!isHan(e.character)||typeof e.related!=='string'||typeof e.note!=='string'||e.related.length>200||e.note.length>4000)throw Error('Hãy nhập một Hán tự chính, nhóm tối đa 200 ký tự và ghi chú tối đa 4.000 ký tự.');
  if(!Array.isArray(e.rect)||e.rect.length!==4||e.rect.some(n=>!Number.isFinite(n)||n<0||n>1)||e.rect[2]-e.rect[0]<=.005||e.rect[3]-e.rect[1]<=.005)throw Error('Vùng trích không hợp lệ.');
}
async function search(q){if(!isHan(q))throw Error('Hãy nhập đúng một Hán tự.');const [catalog,books,entries,mentions]=await Promise.all([catalogReady,all('books'),all('entries'),all('mentions')]),byId=new Map(books.map(b=>[b.id,b]));
  const printedPages=new Map(catalog.book_pages.map(p=>[`${p.book_id}:${p.page}`,p]));
  const sourceLocation=e=>{const p=printedPages.get(`${e.book_id}:${e.page}`);return {volume:p?.volume,printed_page:p?.printed_page};};
  const found=entries.filter(e=>!e.deleted&&byId.has(e.book_id)&&(e.character+e.related).includes(q)).map(e=>({...e,...sourceLocation(e),title:byId.get(e.book_id).title,group:unique(e.character+e.related)})).sort((a,b)=>(a.review_status==='pending')-(b.review_status==='pending'));
  const groups=catalog.source_groups.filter(g=>byId.has(g.source_book_id)&&g.members.includes(q)).map(g=>{
    const pages=catalog.book_pages.filter(p=>byId.has(p.book_id)&&p.volume===g.volume&&p.printed_page>=g.first_page&&p.printed_page<=g.last_page).sort((a,b)=>a.printed_page-b.printed_page).map(p=>({...p,title:byId.get(p.book_id).title}));
    const present=new Set(pages.map(p=>p.printed_page));
    const illustration_entry=found.find(e=>e.character===q&&pages.some(p=>p.book_id===e.book_id&&p.page===e.page))||null;
    return {...g,members:unique(g.members),pages,illustration_entry,missing_printed_pages:Array.from({length:g.last_page-g.first_page+1},(_,i)=>g.first_page+i).filter(n=>!present.has(n))};});
  const unavailable_sources=catalog.entries.filter(e=>e.character===q&&!byId.has(e.book_id)).map(e=>{
    const page=catalog.book_pages.find(p=>p.book_id===e.book_id&&p.page===e.page),book=catalog.books.find(b=>b.id===e.book_id);
    return {book_id:e.book_id,title:book.title,page:e.page,volume:page?.volume,printed_page:page?.printed_page};
  });
  return{character:q,entries:found,source_groups:groups,unavailable_sources,mentions:mentions.filter(m=>m.character===q&&byId.has(m.book_id)).slice(0,100).map(m=>({...m,...sourceLocation(m),title:byId.get(m.book_id).title}))};
}
async function summary(){const [catalog,books,entries]=await Promise.all([catalogReady,all('books'),all('entries')]),ids=new Set(books.map(b=>b.id)),groups=catalog.source_groups.filter(g=>ids.has(g.source_book_id));
  return{groups:groups.length,books:books.length,excerpts:entries.filter(e=>!e.deleted).length,group_volumes:catalog.volumes.map(v=>({volume:v.volume,groups:groups.filter(g=>g.volume===v.volume).length})),coverage:catalog.volumes.map(v=>{
    const present=new Set(catalog.book_pages.filter(p=>ids.has(p.book_id)&&p.volume===v.volume).map(p=>p.printed_page)),ranges=[];
    for(let n=1;n<=v.content_pages;n++)if(!present.has(n)){if(ranges.length&&ranges.at(-1)[1]===n-1)ranges.at(-1)[1]=n;else ranges.push([n,n]);}return{...v,missing_ranges:ranges};})};}
const worker=new Worker(new URL('./recognizer.js',import.meta.url),{type:'module'});let nextJob=0;const jobs=new Map();
worker.onmessage=({data})=>{const job=jobs.get(data.id);if(job){jobs.delete(data.id);data.error?job.reject(Error(data.error)):job.resolve(data.result);}};
worker.onerror=()=>{for(const job of jobs.values())job.reject(Error('Không tải được bộ nhận dạng. Hãy tải lại trang và thử lại.'));jobs.clear();};
async function recognize(strokes){return new Promise((resolve,reject)=>{const id=++nextJob;jobs.set(id,{resolve,reject});worker.postMessage({id,strokes});});}
async function api(path,options={}){
  await libraryReady;
  const url=new URL(path,location.origin),method=options.method||'GET',p=url.pathname;
  if(p==='/api/books'&&method==='GET'){const db=await dbReady,ids=new Set(await request(db.transaction('files').objectStore('files').getAllKeys()));return (await all('books')).map(b=>({...b,downloaded:ids.has(b.id)}));}
  if(p==='/api/books'&&method==='POST')return importPDF(options.body.get('file'),text=>{document.querySelector('#upload-status').textContent=text;});
  if(p==='/api/search')return search(url.searchParams.get('q'));
  if(p==='/api/library-summary')return summary();
  if(p==='/api/health')return{ok:true,recognizer_characters:1};
  if(p==='/api/recognize')return{candidates:await recognize(JSON.parse(options.body).strokes)};
  let m=p.match(/^\/api\/entries(?:\/([^/]+))?(\/confirm)?$/);if(m){
    if(method==='DELETE'){const old=await get('entries',m[1]);if(!old)throw Error('Không tìm thấy trích dẫn.');await write({entries:[{...old,deleted:true}]});return null;}
    if(m[2]){const old=await get('entries',m[1]);if(!old||old.deleted)throw Error('Không tìm thấy trích dẫn.');await write({entries:[{...old,review_status:'confirmed'}]});return old;}
    const e=JSON.parse(options.body);validateEntry(e,await all('books'));
    let old=m[1]?await get('entries',m[1]):null;if(m[1]&&(!old||old.deleted))throw Error('Không tìm thấy trích dẫn.');
    const result={...old,...e,id:m[1]||crypto.randomUUID(),review_status:'confirmed',extraction_method:'user_corrected'};await write({entries:[result]});return result;
  }throw Error('Chức năng chưa được hỗ trợ.');
}
let busy=false,backupURL;
async function exportBackup(progress){if(busy)throw Error('Hãy chờ thao tác hiện tại hoàn tất.');busy=true;
  try{const [books,entries,mentions]=await Promise.all([all('books'),all('entries'),all('mentions')]);const manifest={format:'net-kanji-ipad',version:1,created_at:new Date().toISOString(),books,entries,mentions};
    const chunks=[];let error;const zip=new fflate.Zip((err,data)=>{if(err)error=err;else chunks.push(data);});
    const meta=new fflate.ZipPassThrough('library.json');zip.add(meta);meta.push(fflate.strToU8(JSON.stringify(manifest)),true);
    for(let i=0;i<books.length;i++){const b=books[i];progress(`Đang tải/sao lưu sách ${i+1}/${books.length}: ${b.title}`);const blob=await pdfBlob(b.id);const item=new fflate.ZipPassThrough(`books/${b.id}.pdf`);zip.add(item);
      for(let offset=0;offset<blob.size;offset+=1024*1024){item.push(new Uint8Array(await blob.slice(offset,offset+1024*1024).arrayBuffer()),offset+1024*1024>=blob.size);if(error)throw error;}}
    zip.end();if(error)throw error;if(backupURL)URL.revokeObjectURL(backupURL);backupURL=URL.createObjectURL(new Blob(chunks,{type:'application/zip'}));return backupURL;
  }finally{busy=false;}
}
async function restoreBackup(file,progress){if(busy)throw Error('Hãy chờ thao tác hiện tại hoàn tất.');busy=true;
  try{if(file.size>2*1024**3)throw Error('Bản sao lưu lớn hơn 2 GiB.');const contents=new Map();let error,total=0;
    const unzip=new fflate.Unzip(item=>{
      if(item.name!=='library.json'&&!/^books\/[a-zA-Z0-9-]+\.pdf$/.test(item.name)){error=Error('Bản sao lưu có tệp không hợp lệ.');return;}
      if(contents.has(item.name)){error=Error('Bản sao lưu có tệp trùng lặp.');return;}
      contents.set(item.name,null);let size=0,parts=[];
      item.ondata=(err,data,final)=>{if(err){error=err;return;}size+=data.length;total+=data.length;if(size>(item.name==='library.json'?16*1024*1024:MAX_PDF)||total>2*1024**3){error=Error('Dữ liệu sao lưu vượt giới hạn.');item.terminate();return;}parts.push(data);if(final)contents.set(item.name,new Blob(parts,{type:item.name==='library.json'?'application/json':'application/pdf'}));};item.start();});
    unzip.register(fflate.UnzipInflate);
    for(let offset=0;offset<file.size;offset+=1024*1024){progress(`Đang đọc bản sao lưu: ${Math.round(offset/file.size*100)}%`);unzip.push(new Uint8Array(await file.slice(offset,offset+1024*1024).arrayBuffer()),offset+1024*1024>=file.size);if(error)throw error;}
    const meta=contents.get('library.json');if(!meta)throw Error('Thiếu thông tin thư viện.');const m=JSON.parse(await meta.text());
    if(m.format!=='net-kanji-ipad'||m.version!==1||![m.books,m.entries,m.mentions].every(Array.isArray))throw Error('Không đúng định dạng sao lưu Nét Kanji.');
    const localBooks=await all('books'),bookIds=new Set(),files=[];
    for(let i=0;i<m.books.length;i++){const b=m.books[i];if(typeof b.id!=='string'||! /^[a-zA-Z0-9-]+$/.test(b.id)||bookIds.has(b.id)||typeof b.title!=='string'||!Number.isInteger(b.pages)||b.pages<1||! /^[a-f0-9]{64}$/.test(b.digest))throw Error('Thông tin sách không hợp lệ.');bookIds.add(b.id);
      const old=localBooks.find(x=>x.id===b.id||x.digest===b.digest);if(old&&(old.id!==b.id||old.digest!==b.digest))throw Error('Mã sách xung đột với thư viện hiện tại; dữ liệu cũ vẫn được giữ.');
      const blob=contents.get(`books/${b.id}.pdf`);if(!blob)throw Error(`Thiếu PDF: ${b.title}`);progress(`Đang kiểm tra sách ${i+1}/${m.books.length}…`);if(await sha(blob)!==b.digest)throw Error(`PDF bị hỏng: ${b.title}`);files.push({id:b.id,blob});}
    const entryIds=new Set();for(const e of m.entries){if(typeof e.id!=='string'||entryIds.has(e.id))throw Error('Trích dẫn không hợp lệ.');entryIds.add(e.id);validateEntry(e,m.books);}
    for(const x of m.mentions)if(typeof x.id!=='string'||!bookIds.has(x.book_id)||!isHan(x.character)||!Number.isInteger(x.page)||x.page<1||x.page>m.books.find(b=>b.id===x.book_id).pages)throw Error('Chỉ mục không hợp lệ.');
    // One transaction: a failed or interrupted import cannot erase existing data.
    await write({books:m.books,files,entries:m.entries,mentions:m.mentions});for(const d of docs.values())await d.destroy();docs.clear();return m.books.length;
  }finally{busy=false;}
}
async function close(){await renderQueue.catch(()=>{});for(const d of docs.values())await d.destroy();docs.clear();worker.terminate?.();(await dbReady).close();}
const libraryReady=Promise.all([dbReady,catalogReady]).then(async([db,catalog])=>{
  const [books,entries]=await Promise.all([all('books'),all('entries')]),bookIds=new Set(books.map(b=>b.id)),entryIds=new Set(entries.map(e=>e.id)),provenance=new Map(catalog.entry_provenance.map(p=>[p.entry_id,p]));
  const newBooks=catalog.books.filter(b=>!bookIds.has(b.id)).map(b=>{const pages=catalog.book_pages.filter(p=>p.book_id===b.id).map(p=>p.printed_page);return {...b,bundled:true,printed_start:pages.length?Math.min(...pages):null,printed_end:pages.length?Math.max(...pages):null};});
  const newEntries=catalog.entries.filter(e=>!entryIds.has(e.id)).map(e=>({...e,review_status:provenance.get(e.id)?.review_status||null,extraction_method:provenance.get(e.id)?.method||null}));
  await write({books:newBooks,entries:newEntries,mentions:catalog.mentions.map(m=>({...m,id:`${m.book_id}:${m.page}:${m.character}`}))});
});
async function saveOffline(progress){await libraryReady;const catalog=await catalogReady;for(let i=0;i<catalog.books.length;i++){progress(`Đang giữ sách ${i+1}/${catalog.books.length} trên iPad…`);await pdfBlob(catalog.books[i].id);}return catalog.books.length;}
window.LocalLibrary={api,image,exportBackup,restoreBackup,summary,importPDF,close,saveOffline,ready:libraryReady};
