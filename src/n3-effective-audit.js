import { createJMdict, createDictionarySupplement, lookupDictionary, dictionaryKey, dictionaryShard } from './shared-dictionary.js'
import { detail } from './views.js'
import { attachVocabularyDetail } from './vocabulary-detail-view.js'

const nonblank = node => Boolean(node?.textContent?.trim())
const paired = (root, selector) => [...root.querySelectorAll(selector)].some(row =>
  nonblank(row.querySelector('[lang="ja"]')) && nonblank(row.querySelector('[lang="vi"]')))
const han = value => [...new Set(String(value ?? '').match(/\p{Script=Han}/gu) ?? [])]
const safe = id => /^[vg]-n3-(?:mimi-\d+|riki-\d+|original-[a-z0-9-]+)$/.test(id)
async function kanji(items) {
  if (!indexedDB.databases || !(await indexedDB.databases()).some(db => db.name === 'kitsune-net-kanji-v1')) return {status:'not-initialized'}
  const db = await new Promise((resolve,reject) => {
    const r = indexedDB.open('kitsune-net-kanji-v1')
    r.onupgradeneeded = () => r.transaction.abort()
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(new Error('Kanji database unavailable'))
  })
  try {
    const tx = db.transaction(['books','entries','mentions'],'readonly')
    const read = name => new Promise((resolve,reject) => {
      const r = tx.objectStore(name).getAll()
      r.onsuccess = () => resolve(r.result)
      r.onerror = reject
    })
    const [books,entries,mentions] = await Promise.all(['books','entries','mentions'].map(read))
    if (!books.length) return {status:'not-initialized'}
    const ids = new Set(books.map(b=>b.id))
    const active = entries.filter(e=>!e.deleted && ids.has(e.book_id))
    const required = new Set(items.flatMap(i=>han(i.jp)))
    const count = values => [...required].filter(c=>values.has(c)).length
    return {status:'measured-local-index',books:books.length,required:required.size,
      primary:count(new Set(active.flatMap(e=>han(e.character)))),
      primaryOrRelated:count(new Set(active.flatMap(e=>han(e.character+ (e.related??''))))),
      nonPendingPrimaryOrRelated:count(new Set(active.filter(e=>e.review_status!=='pending').flatMap(e=>han(e.character+(e.related??''))))),
      textMentions:count(new Set(mentions.filter(m=>ids.has(m.book_id)).flatMap(m=>han(m.character))))}
  } finally {db.close()}
}
export function dictionaryEvidence(result, item) {
  const entries = result.entries ?? []
  return {
    linked: entries.some(e => e.refs?.some(ref => ref.level === 'N3' && ref.id === item.id)),
    externalExact: entries.some(e => dictionaryKey(e.jp) === dictionaryKey(item.jp) && dictionaryKey(e.kana) === dictionaryKey(item.kana) && e.senses?.length),
    unavailable: Boolean(result.unavailable),
  }
}
async function dictionaryAudit(items, catalogs) {
  const base = new URL('./dictionary/', document.baseURI).href
  const lookup = createJMdict(base)
  const supplement = createDictionarySupplement(base)
  const report = {total:items.length,linked:0,externalExact:0,unavailable:0,errors:0,missingLinkIds:[],missingExternalIds:[]}
  // Group by shard to reduce repeated downloads; all requests are static same-origin assets.
  const ordered = [...items].sort((a,b)=>dictionaryShard(dictionaryKey(a.jp)).localeCompare(dictionaryShard(dictionaryKey(b.jp))))
  for (const item of ordered) {
    try {
      const evidence = dictionaryEvidence(await lookupDictionary(item.jp,catalogs,lookup,supplement),item)
      if(evidence.linked) report.linked++; else if(!evidence.unavailable) report.missingLinkIds.push(item.id)
      if(evidence.externalExact) report.externalExact++; else if(!evidence.unavailable) report.missingExternalIds.push(item.id)
      if(evidence.unavailable) report.unavailable++
    } catch {report.errors++}
  }
  return report
}
export async function effectiveAudit(ctx, catalogs = {N3:ctx.items}) {
  if(ctx.level!=='N3' || !ctx.data.packs['kitsune-n3']) throw new Error('Open unlocked N3 first')
  const report={schema:'kitsune-n3-effective-audit-v2',revision:Number.isInteger(ctx.data.packs['kitsune-n3'].contentRevision) ? ctx.data.packs['kitsune-n3'].contentRevision : null,
    inventory:{active:ctx.items.length,eligible:ctx.items.filter(i=>safe(i.id)).length,excluded:ctx.items.filter(i=>!safe(i.id)).length},
    vocabulary:{},grammar:{},errors:[],kanji:{status:'unavailable'}}
  const record=(group,key,ok,id)=>{
    const m=group[key]??={total:0,present:0,missing:0,missingIds:[]}
    m.total++; if(ok)m.present++;else {m.missing++;if(safe(id))m.missingIds.push(id)}
  }
  for(const item of ctx.items.filter(i=>safe(i.id))) {
    const checks = []
    const stage = (...args) => checks.push(args)
    try {
      const host=document.createElement('div')
      host.innerHTML=detail(ctx,item)
      const dialog=host.querySelector('dialog')
      if(!dialog) throw new Error('Missing detail')
      if(item.kind==='vocabulary'){
        attachVocabularyDetail(dialog,item,ctx.items,()=>{})
        const group=report.vocabulary
        stage(group,'english',nonblank(dialog.querySelector('.vocab-english [lang="en"]')),item.id)
        for(const tab of ['meaning','usage','examples','related','practice']){
          dialog.querySelector('[data-vocab-tab="'+tab+'"]').click()
          const panel=dialog.querySelector('#vocab-panel')
          const ok=tab==='examples'?paired(panel,'li'):tab==='usage'?[...panel.querySelectorAll('tr')].some(row=>nonblank(row.querySelector('td[lang="vi"]'))&&row.querySelector('td').textContent.trim()!=='Chưa có bản dịch'):tab==='practice'?Boolean(panel.querySelector('form')):nonblank(panel)&&!panel.querySelector('.vocab-unavailable')
          stage(group,tab,ok,item.id)
        }
      } else {
        stage(report.grammar,'bilingualExample',paired(dialog,'.example, .gf-usage dd'),item.id)
        stage(report.grammar,'english',[...dialog.querySelectorAll('[lang="en"]')].some(nonblank),item.id)
        stage(report.grammar,'memory',Boolean(dialog.querySelector('.grammar-memory')),item.id)
        stage(report.grammar,'production',Boolean(dialog.querySelector('[data-form="n3-grammar-production"]')),item.id)
      }
      for (const args of checks) record(...args)
    } catch {report.errors.push(item.id)}
  }
  try {report.kanji=await kanji(ctx.items.filter(i=>i.kind==='vocabulary'&&safe(i.id)))}catch{}
  const words=ctx.items.filter(i=>i.kind==='vocabulary'&&safe(i.id))
  report.dictionary=await dictionaryAudit(words,catalogs)
  try {
    const url=new URL('./net-kanji/static/protected-library.js',document.baseURI).href
    const { auditSavedCatalog }=await import(/* @vite-ignore */ url)
    report.kanjiCatalog=await auditSavedCatalog([...new Set(words.flatMap(i=>han(i.jp)))])
  } catch {report.kanjiCatalog={status:'unavailable'}}
  report.limitations=['Detached renderer presence checks, not semantic correctness. Grammar family example rows included; semantic correctness not assessed. Kanji local index excludes protected catalog-only groups. Dictionary exact spelling/reading evidence is not sense correctness; unavailable results are not confirmed gaps. No personal progress or curriculum text exported.']
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='n3-effective-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
