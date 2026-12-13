import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {kanjiAccessFromHash,acceptKanjiAccessLink,netKanjiView,netKanjiStorageKey} from '../src/net-kanji-route.js'
test('Nét Kanji has a peer tab and keeps the three JLPT levels independent',async()=>{
 const source=await readFile(new URL('../src/views.js',import.meta.url),'utf8')
 assert.match(source,/\['N1', 'N2', 'N3'\]/);assert.match(source,/data-action="kanji"/)
 assert.match(source,/!\['home','kanji','media'\]\.includes\(ctx\.route\) && ctx\.level === level/)
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8')
 assert.match(main,/if \(ctx\.route === 'home' \|\| ctx\.route === 'media' \|\| ctx\.route === 'kanji'/)
 const styles=await readFile(new URL('../src/style.css',import.meta.url),'utf8')
 assert.match(styles,/\.route-home \.sidebar,\s*\.route-home \.mobile-nav\s*\{\s*display:\s*none\s*;\s*\}/)
 assert.match(netKanjiView(),/src="\.\/net-kanji\/index\.html(?:\?v=[a-f0-9]+)?"/)
})
test('private library links are consumed locally and removed from the address',()=>{
 const value='A'.repeat(43),saved=new Map(),history={state:null,replaceState(_a,_b,hash){this.hash=hash}}
 assert.equal(kanjiAccessFromHash('#kanji='+value),value);assert.equal(kanjiAccessFromHash('#kanji=invalid'),null)
 assert.equal(acceptKanjiAccessLink({hash:'#kanji='+value},history,{setItem:(k,v)=>saved.set(k,v)}),true)
 assert.equal(saved.get(netKanjiStorageKey),value);assert.equal(history.hash,'#kanji')
 assert.equal(acceptKanjiAccessLink({hash:'#n1='+value},history,{setItem(){throw Error('not called')}}),false)
})
test('all supplied books are present as encrypted bounded parts, with no plaintext PDF or catalog',async()=>{
 const directory=new URL('../public/net-kanji/',import.meta.url),info=JSON.parse(await readFile(new URL('library-info.json',directory),'utf8'))
 assert.equal(info.pages,943);assert.equal(info.books,12);assert.equal(info.groups,443)
 const manifest=JSON.parse(await readFile(new URL('library/manifest.json',directory),'utf8'))
 assert.equal(manifest.encryption,'AES-256-GCM-v1');assert.equal(manifest.books.length,12)
 for(const book of manifest.books){assert.match(book.digest,/^[a-f\d]{64}$/);for(const part of book.chunks){assert.match(part.url,/^library\/[a-zA-Z0-9-]+\.bin\.enc$/);assert.equal(part.encrypted_size,part.size+28);assert.ok(part.size<=8*1024*1024);assert.equal((await stat(new URL(part.url,directory))).size,part.encrypted_size)}}
 const names=await readdir(directory);assert.ok(!names.includes('catalog.json'));assert.ok(names.includes('catalog.json.enc'))
 assert.ok((await readdir(new URL('library/',directory))).every(name=>name==='manifest.json'||name.endsWith('.bin.enc')))
 const html=await readFile(new URL('index.html',directory),'utf8');assert.doesNotMatch(html,/(?:src|href)="\/(?!\/)/)
})
