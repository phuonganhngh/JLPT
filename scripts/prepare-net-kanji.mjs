/** Convert the owner-private source into a portable, encrypted browser library.
 * Input source checkout is local; access keys must never be committed or logged publicly.
 */
import { readFile, writeFile, mkdir, readdir, copyFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { randomBytes, createCipheriv, createHash } from 'node:crypto'
const source=resolve(process.argv[2] || '../net-kanji-source/dist')
const destination=resolve('public/net-kanji')
const key=randomBytes(32)
async function encrypted(path,bytes){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);const ciphertext=Buffer.concat([iv,cipher.update(bytes),cipher.final(),cipher.getAuthTag()]);await writeFile(path,ciphertext);return ciphertext.length}
async function copyTree(from,to){await mkdir(to,{recursive:true});for(const item of await readdir(from,{withFileTypes:true})){const a=join(from,item.name),b=join(to,item.name);if(item.isDirectory())await copyTree(a,b);else await copyFile(a,b)}}
await mkdir(destination,{recursive:true})
for(const name of ['static','vendor','model'])await copyTree(join(source,name),join(destination,name))
for(const name of ['index.html','icon.png','manifest.webmanifest'])await copyFile(join(source,name),join(destination,name))
const catalogBytes=await readFile(join(source,'catalog.json')),catalog=JSON.parse(catalogBytes)
await encrypted(join(destination,'catalog.json.enc'),catalogBytes)
await mkdir(join(destination,'library'),{recursive:true})
const manifest=JSON.parse(await readFile(join(source,'library/manifest.json'),'utf8'));manifest.encryption='AES-256-GCM-v1'
for(const book of manifest.books){const digest=createHash('sha256');for(const part of book.chunks){const data=await readFile(join(source,part.url.replace(/^\//,'')));digest.update(data);const name=part.url.split('/').at(-1)+'.enc';part.encrypted_size=await encrypted(join(destination,'library',name),data);part.url='library/'+name;}if(digest.digest('hex')!==book.digest)throw Error('PDF source checksum mismatch')}
await writeFile(join(destination,'library/manifest.json'),JSON.stringify(manifest))
await writeFile(join(destination,'library-info.json'),JSON.stringify({version:1,books:catalog.books.length,pages:catalog.books.reduce((n,b)=>n+b.pages,0),groups:catalog.source_groups.length,excerpts:catalog.entries.length,plain_bytes:manifest.total_bytes}))
console.log(JSON.stringify({access_key:key.toString('base64url'),books:catalog.books.length,pages:catalog.books.reduce((n,b)=>n+b.pages,0),groups:catalog.source_groups.length}))
