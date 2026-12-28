import { auditAssetURL, dictionaryEvidence } from './n3-audit-evidence.js'
import { createJMdict, createDictionarySupplement, lookupDictionary, dictionaryKey, dictionaryShard } from './shared-dictionary.js'
import { detail } from './views.js'
import { attachVocabularyDetail } from './vocabulary-detail-view.js'

const nonblank = node => Boolean(node?.textContent?.trim())
const paired = (root, selector) => [...root.querySelectorAll(selector)].some(row =>
  nonblank(row.querySelector('strong[lang="ja"], span[lang="ja"]')) && nonblank(row.querySelector('span[lang="vi"], p[lang="vi"], small[lang="vi"]')))
const han = value => [...new Set(String(value ?? '').match(/\p{Script=Han}/gu) ?? [])]
const safe = id => /^[vg]-n3-(?:mimi-\d+|riki-\d+|original-[a-z0-9-]+)$/.test(id)
async function kanji(items) {
  if (!globalThis.indexedDB?.databases) return {status:'inspection-unsupported'}
  if (!(await indexedDB.databases()).some(db => db.name === 'kitsune-net-kanji-v1')) return {status:'not-initialized'}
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
async function dictionaryAudit(items, catalogs) {
  const base = auditAssetURL('dictionary/', import.meta.env.BASE_URL, document.baseURI)
  const lookup = createJMdict(base)
  const supplement = createDictionarySupplement(base)
  const report = {total:items.length,linked:0,externalExact:0,unavailable:0,errors:0,jmdictUnavailable:0,supplementUnavailable:0,missingLinkIds:[],missingExternalIds:[]}
  // Group by shard to reduce repeated downloads; all requests are static same-origin assets.
  const ordered = [...items].sort((a,b)=>dictionaryShard(dictionaryKey(a.jp)).localeCompare(dictionaryShard(dictionaryKey(b.jp))))
  for (const item of ordered) {
    try {
      let jmdictFailed = false
      let supplementFailed = false
      const result = await lookupDictionary(item.jp, catalogs,
        key => lookup(key).catch(error => { jmdictFailed = true; throw error }),
        () => supplement().catch(error => { supplementFailed = true; throw error }))
      if (jmdictFailed) report.jmdictUnavailable++
      if (supplementFailed) report.supplementUnavailable++
      const evidence = dictionaryEvidence(result,item)
      if(result.type === 'ignored') { report.ignored = (report.ignored ?? 0) + 1; continue }
      if(evidence.linked) report.linked++; else if(!evidence.unavailable) report.missingLinkIds.push(item.id)
      if(evidence.externalExact) report.externalExact++; else if(!jmdictFailed) report.missingExternalIds.push(item.id)
      if(evidence.unavailable) report.unavailable++
    } catch {report.errors++}
  }
  return report
}
export async function effectiveAudit(ctx, catalogs = {N3:ctx.items}) {
  if(ctx.level!=='N3' || !ctx.data.packs['kitsune-n3']) throw new Error('Open unlocked N3 first')
  const report={schema:'kitsune-n3-effective-audit-v2',revision:Number.isInteger(ctx.data.packs['kitsune-n3'].contentRevision) ? ctx.data.packs['kitsune-n3'].contentRevision : null,
    inventory:{active:ctx.items.length,eligible:ctx.items.filter(i=>safe(i.id)).length,excluded:ctx.items.filter(i=>!safe(i.id)).length},
    vocabulary:{},grammar:{},errors:[],errorStages:{},kanji:{status:'unavailable'}}
  const record=(group,key,ok,id)=>{
    const m=group[key]??={total:0,present:0,missing:0,missingIds:[]}
    m.total++; if(ok)m.present++;else {m.missing++;if(safe(id))m.missingIds.push(id)}
  }
  for(const item of ctx.items.filter(i=>safe(i.id))) {
    const checks = []
    const stage = (...args) => checks.push(args)
    let step = 'detail'
    try {
      const host=document.createElement('div')
      host.innerHTML=detail(ctx,item)
      const dialog=host.querySelector('dialog')
      if(!dialog) throw new Error('Missing detail')
      if(item.kind==='vocabulary'){
        step = 'attach-vocabulary'
        attachVocabularyDetail(dialog,item,ctx.items,()=>{})
        const group=report.vocabulary
        stage(group,'english',nonblank(dialog.querySelector('.vocab-english [lang="en"]')),item.id)
        stage(group, 'meaning', nonblank(dialog.querySelector('.vocab-gloss p[lang="vi"]')), item.id)
        for (const tab of ['meaning','usage','examples','related','practice']) {
          step = 'vocabulary-' + tab
          const button = dialog.querySelector('[data-vocab-tab="' + tab + '"]')
          const panel = dialog.querySelector('#vocab-panel')
          if (!button || !panel) throw new Error('Missing vocabulary tab or panel')
          const previous = panel.firstElementChild
          button.click()
          if ((tab !== 'meaning' && panel.firstElementChild === previous) || button.getAttribute('aria-selected') !== 'true' || panel.getAttribute('aria-labelledby') !== button.id || !panel.firstElementChild) {
            throw new Error('Vocabulary tab did not render')
          }
          const answer = '.vocab-practice-question [name="answer"]'
          const form = panel.querySelector('form.vocab-practice')
          const ok = tab === 'examples' ? paired(panel, '.vocab-examples li')
            : tab === 'usage' ? [...panel.querySelectorAll('tr')].some(row => {
              const meaning = row.querySelector('td[lang="vi"]')?.textContent.trim()
              return nonblank(row.querySelector('th[lang="ja"]')) && Boolean(meaning) && meaning !== 'Chưa có bản dịch'
            }) : tab === 'practice' ? Boolean(form?.querySelector(answer))
            : nonblank(panel) && !panel.querySelector('.vocab-unavailable')
          stage(group, tab === 'meaning' ? 'meaningSupport' : tab, ok, item.id)
          if (tab === 'practice') {
            const select = form?.querySelector('select[name="task"]')
            const option = select?.querySelector('optgroup[label="産出練習"] option')
            if (option) {
              select.value = option.value
              select.dispatchEvent(new Event('change', { bubbles: true }))
            }
            const production = option || form?.querySelector('input[name="task"][value^="translation-"]')
            stage(group, 'production', Boolean(production && form.querySelector(answer + ':not([type="radio"])')), item.id)
          }
        }
      } else {
        step = 'grammar-selectors'
        stage(report.grammar,'bilingualExample',paired(dialog,'.example, [data-family-node]:not([hidden]) .gf-usage dd'),item.id)
        stage(report.grammar,'english',[...dialog.querySelectorAll('[lang="en"]')].some(nonblank),item.id)
        stage(report.grammar,'memory',Boolean(dialog.querySelector('.grammar-memory')),item.id)
        stage(report.grammar,'production',Boolean(dialog.querySelector('form[data-form="n3-grammar-production"] input[name="answer"]')),item.id)
      }
      for (const args of checks) record(...args)
    } catch {
      report.errors.push(item.id)
      report.errorStages[item.id] = step
    }
  }
  try {report.kanji=await kanji(ctx.items.filter(i=>i.kind==='vocabulary'&&safe(i.id)))}catch{}
  const words=ctx.items.filter(i=>i.kind==='vocabulary'&&safe(i.id))
  report.dictionary=await dictionaryAudit(words,catalogs)
  try {
    const url=auditAssetURL('net-kanji/static/protected-library.js', import.meta.env.BASE_URL, document.baseURI)
    const { auditSavedCatalog }=await import(/* @vite-ignore */ url)
    report.kanjiCatalog=await auditSavedCatalog([...new Set(words.flatMap(i=>han(i.jp)))])
  } catch {report.kanjiCatalog={status:'unavailable'}}
  report.limitations=['Detached renderer presence checks, not semantic correctness. Grammar family example rows included; semantic correctness not assessed. Kanji local index excludes protected catalog-only groups. Dictionary exact spelling/reading evidence is not sense correctness; unavailable results are not confirmed gaps. No personal progress or curriculum text exported.']
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='n3-effective-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
