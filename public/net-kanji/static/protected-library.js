const base=new URL('../',import.meta.url)
const storageKey='kitsune.net-kanji.access.v1'
let courseKey
const decode=text=>Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
async function importKey(value){if(!/^[A-Za-z0-9_-]{43}$/.test(value))throw Error('Mã mở thư viện không đúng.');return crypto.subtle.importKey('raw',decode(value),'AES-GCM',false,['decrypt'])}
async function decrypt(bytes,key){const data=new Uint8Array(bytes);if(data.length<29)throw Error('Tệp sách chưa tải đủ.');return crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))}
async function catalogWith(value){const key=await importKey(value),response=await fetch(new URL('catalog.json.enc',base));if(!response.ok)throw Error('Không tải được thư viện sách. Hãy kiểm tra kết nối mạng.');let bytes;try{bytes=await decrypt(await response.arrayBuffer(),key)}catch{throw Error('Mã mở thư viện không đúng.')}
  const catalog=JSON.parse(new TextDecoder().decode(bytes));if(!Array.isArray(catalog.books)||!Array.isArray(catalog.source_groups))throw Error('Chỉ mục sách không hợp lệ.');courseKey=key;localStorage.setItem(storageKey,value);return catalog;}
export async function loadProtectedCatalog(){
  const saved=localStorage.getItem(storageKey);if(saved){try{return await catalogWith(saved)}catch(error){if(!navigator.onLine)throw error;}}
  const dialog=document.querySelector('#access-dialog'),form=document.querySelector('#access-form'),message=document.querySelector('#access-error');
  dialog.addEventListener('cancel',event=>event.preventDefault());dialog.showModal();
  return new Promise(resolve=>{form.addEventListener('submit',async event=>{event.preventDefault();const button=form.querySelector('button');button.disabled=true;message.textContent='Đang mở thư viện…';try{const catalog=await catalogWith(form.elements.access.value.trim());form.reset();dialog.close();resolve(catalog);}catch(error){message.textContent=error.message;}finally{button.disabled=false;}});});
}
export async function loadProtectedPart(part){if(!courseKey)throw Error('Hãy mở khóa thư viện trước.');let response;try{response=await fetch(new URL(part.url,base),{cache:'no-store'})}catch{throw Error('Sách chưa tải xong. Hãy kết nối mạng rồi mở lại ảnh.')}
  if(!response.ok)throw Error('Không tải được sách. Hãy thử lại.');const bytes=await response.arrayBuffer();if(bytes.byteLength!==part.encrypted_size)throw Error('Tệp sách chưa tải đủ. Hãy thử lại.');let plain;try{plain=await decrypt(bytes,courseKey)}catch{throw Error('Không giải mã được tệp sách. Hãy mở lại bằng liên kết thư viện riêng.')}
  if(plain.byteLength!==part.size)throw Error('Tệp sách chưa đúng kích thước.');return new Blob([plain],{type:'application/pdf'});
}

 // Explicit diagnostic: saved access only, no prompt, no storage writes, no key or text returned.
export async function auditSavedCatalog(characters){
  const saved=localStorage.getItem(storageKey);
  if(!saved)return {status:'locked'};
  const key=await importKey(saved);
  const response=await fetch(new URL('catalog.json.enc',base));
  if(!response.ok)throw Error('Catalog unavailable');
  const catalog=JSON.parse(new TextDecoder().decode(await decrypt(await response.arrayBuffer(),key)));
  if(!Array.isArray(catalog.source_groups)||!Array.isArray(catalog.entries))throw Error('Invalid catalog');
  const required=new Set(characters.filter(c=>typeof c==='string'&&/^\p{Script=Han}$/u.test(c)));
  const count=values=>{const found=new Set(values.flatMap(v=>[...String(v??'')]));return [...required].filter(c=>found.has(c)).length;};
  return {status:'measured-protected-catalog',required:required.size,books:catalog.books.length,groups:catalog.source_groups.length,
    primary:count(catalog.entries.map(e=>e.character)),groupMembers:count(catalog.source_groups.flatMap(g=>g.members)),
    primaryOrGroup:count([...catalog.entries.map(e=>e.character),...catalog.source_groups.flatMap(g=>g.members)])};
}
