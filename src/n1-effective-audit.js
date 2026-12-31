// Explicit, local, READ-ONLY audit; only counts and opaque item IDs leave the renderer.
const safe = id => typeof id === 'string' && /^[vg]-[a-z0-9-]{1,100}$/i.test(id)
const nonblank = node => Boolean(node?.textContent?.trim())
const paired = (root, selector) => [...root.querySelectorAll(selector)].some(row =>
  nonblank(row.querySelector('strong[lang="ja"],span[lang="ja"]')) &&
  nonblank(row.querySelector('span[lang="vi"],p[lang="vi"],small[lang="vi"]')))
const blank = (item) => !item || !String(item).trim() || /^[-—–]+$/.test(String(item).trim())

export function inventoryN1Vocabulary(ctx) {
  const all=ctx.items.filter(i=>i.kind==='vocabulary')
  const active=all.filter(i=>!i.replacedBy)
  const raw=Object.values(ctx.data.packs).filter(p=>p.level==='N1').flatMap(p=>p.items??[]).filter(i=>i.kind==='vocabulary')
  const norm=x=>String(x??'').normalize('NFKC').trim()
  const groups=(items,key)=> {
    const map=new Map()
    for(const i of items){const k=key(i);if(!k||!safe(i.id))continue;const a=map.get(k)??[];a.push(i.id);map.set(k,a)}
    return [...map.values()].filter(a=>a.length>1)
  }
  const byId=new Map(all.map(i=>[i.id,i]))
  const ids=items=>items.map(i=>i.id).filter(safe)
  return {rawRecords:raw.length, catalogRecords:all.length, activeRecords:active.length,redirects:all.length-active.length,
    duplicateRawIds:groups(raw,i=>i.id), duplicateSpellingReading:groups(active,i=>norm(i.jp)&&norm(i.kana)?norm(i.jp)+'|'+norm(i.kana):''),
    homographCandidates:groups(active,i=>norm(i.jp)),homophoneCandidates:groups(active,i=>norm(i.kana)),
    missingSpellingIds:ids(active.filter(i=>blank(i.jp))),missingReadingIds:ids(active.filter(i=>blank(i.kana))),
    missingSourceIds:ids(active.filter(i=>!Array.isArray(i.sources)||!i.sources.length)),
    missingStoredNoteIds:ids(active.filter(i=>blank(i.note))),untaggedIds:ids(active.filter(i=>!i.domains?.length)),
    invalidRedirectIds:ids(all.filter(i=>i.replacedBy&&(!byId.has(i.replacedBy)||i.id===i.replacedBy||byId.get(i.replacedBy)?.replacedBy))),
    academicReviewPendingIds:ids(active)}
}

export async function effectiveN1Audit(ctx) {
  const { detail } = await import('./views.js')
  const { attachVocabularyDetail } = await import('./vocabulary-detail-view.js')
  const pack = ctx.data.packs['tettei-new-n1']
  if (ctx.level !== 'N1' || !pack) throw new Error('Open unlocked N1 first')
  const vocabulary = ctx.items.filter(i=>i.kind==='vocabulary'&&!i.replacedBy)
  const grammar = ctx.items.filter(i=>i.kind==='grammar')
  const report = {schema:'kitsune-n1-effective-audit-v2',revision:pack.contentRevision??null,
    inventory:{vocabulary:vocabulary.length,grammar:grammar.length},vocabulary:{},grammar:{},errors:[]}
  const record = (group,key,value,id) => {
    const m = group[key] ??= {total:0,present:0,missing:0,unknown:0,missingIds:[],unknownIds:[]}
    m.total++
    if(value === null){m.unknown++;if(safe(id))m.unknownIds.push(id)}
    else if(value)m.present++
    else {m.missing++;if(safe(id))m.missingIds.push(id)}
  }
  const vkeys=['english','meaning','meaningSupport','usage','examples','related','practice','production']
  const gkeys=['meaning','english','noteOrMemory','bilingualExample','memory','practice','contextPractice']
  const inspected = [...vocabulary,...grammar]
  for (let index=0;index<inspected.length;index++){
    const item=inspected[index], isV=item.kind==='vocabulary'
    const result=Object.fromEntries((isV?vkeys:gkeys).map(k=>[k,null]))
    let step='dialog'
    try {
      if(!safe(item.id))throw new Error('Invalid ID')
      const host=document.createElement('div')
      host.innerHTML=detail(ctx,item)
      const dialog=host.querySelector('dialog')
      if(!dialog)throw new Error('Missing dialog')
      if(isV){
        step='attach'
        attachVocabularyDetail(dialog,item,ctx.items,()=>{})
        result.english=nonblank(dialog.querySelector('.vocab-english [lang="en"]'))
        result.meaning=nonblank(dialog.querySelector('.vocab-gloss p[lang="vi"]'))
        for(const tab of ['meaning','usage','examples','related','practice']){
          step='tab-'+tab
          const button=dialog.querySelector('[data-vocab-tab="'+tab+'"]')
          const panel=dialog.querySelector('#vocab-panel')
          if(!button||!panel)throw new Error('Missing tab')
          button.click()
          if(button.getAttribute('aria-selected')!=='true'||panel.getAttribute('aria-labelledby')!==button.id||!panel.firstElementChild)throw new Error('Tab not rendered')
          const answer='.vocab-practice-question [name="answer"]'
          const form=panel.querySelector('form.vocab-practice')
          result[tab==='meaning'?'meaningSupport':tab]=tab==='examples'?paired(panel,'.vocab-examples li')
            :tab==='usage'?[...panel.querySelectorAll('tr')].some(row=>{
              const meaning=row.querySelector('td[lang="vi"]')?.textContent.trim()
              return nonblank(row.querySelector('th[lang="ja"]'))&&Boolean(meaning)&&meaning!=='Chưa có bản dịch'
            }):tab==='practice'?Boolean(form?.querySelector(answer))
            :nonblank(panel)&&!panel.querySelector('.vocab-unavailable')
          if(tab==='practice'){
            const select=form?.querySelector('select[name="task"]')
            const option=select?.querySelector('optgroup[label="産出練習"] option')
            if(option){select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}))}
            const production=option||form?.querySelector('input[name="task"][value^="translation-"]')
            result.production=Boolean(production&&form.querySelector(answer+':not([type="radio"])'))
          }
        }
      } else {
        step='grammar'
        result.meaning=!blank(item.vi)
        result.english=[...dialog.querySelectorAll('[lang="en"]')].some(nonblank)
        result.noteOrMemory=!blank(item.note)||Boolean(dialog.querySelector('.grammar-memory'))
        result.bilingualExample=paired(dialog,'.example,[data-family-node]:not([hidden]) .gf-usage dd')
        result.memory=Boolean(dialog.querySelector('.grammar-memory'))
        result.practice=Boolean(dialog.querySelector('.grammar-mini-choices button,form[data-form="grammar-memory"]'))
        result.contextPractice=Boolean(dialog.querySelector('[data-n1-context-practice] details summary'))
      }
    } catch { if(safe(item.id))report.errors.push({id:item.id,step}) }
    const group=isV?report.vocabulary:report.grammar
    for(const [k,value] of Object.entries(result))record(group,k,value,item.id)
    const required=isV?['meaning','english','usage','examples']:['meaning','noteOrMemory','bilingualExample']
    record(group,'basicContent',required.some(k=>result[k]===null)?null:required.every(k=>result[k]),item.id)
    // Yield to the browser between batches without changing its storage or study state.
    if((index+1)%50===0)await new Promise(resolve=>setTimeout(resolve,0))
  }
  report.structural=inventoryN1Vocabulary(ctx)
  const union=(...lists)=>[...new Set(lists.flat())]
  const missing=k=>report.vocabulary[k]?.missingIds??[]
  const unknown=union(...Object.values(report.vocabulary).map(x=>x.unknownIds??[]))
  report.remediation={mustFixIds:union(missing('meaning'),report.structural.missingSpellingIds,report.structural.missingReadingIds,report.structural.invalidRedirectIds,report.structural.duplicateRawIds.flat()),
    shouldReviewIds:union(missing('english'),missing('usage'),missing('examples'),report.structural.missingSourceIds,report.structural.duplicateSpellingReading.flat()),
    optionalTopicReviewIds:report.structural.untaggedIds,unknownRendererIds:unknown,academicReviewPendingIds:report.structural.academicReviewPendingIds,
    settledIds:[],classificationNote:'Structural candidates require human review; homophones and untagged words are not inherently errors. Presence is not academic correctness.'}
  report.topics={uniqueTagged:vocabulary.filter(i=>i.domains.length).length,
    assignments:vocabulary.reduce((n,i)=>n+i.domains.length,0),
    counts:Object.fromEntries([...new Set(vocabulary.flatMap(i=>i.domains))].map(n=>[n,vocabulary.filter(i=>i.domains.includes(n)).length])),
    untagged:vocabulary.filter(i=>!i.domains.length).length,
    availableUnits:ctx.lessons.length}
  report.limitations=['Current detached renderer checks field presence only, not academic correctness. Generic generated related-word panels may not be curated comparisons. Unknown and missing are separate. No text, progress, or credentials exported. Listening and reading are outside this catalog audit.']
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='n1-effective-audit.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
  return report
}
