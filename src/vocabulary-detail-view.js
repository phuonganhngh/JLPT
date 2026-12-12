import { n3VocabularyStudy } from './n3-learning-content.js'
import { escape } from './markup.js'
import { analyse } from './reading.js'
import { vocabularyHanViet } from './vocabulary-han-viet.js'
import { memorySpelling, vocabularyMemory } from './vocabulary-memory.js'
import { vocabularyMemorySection } from './vocabulary-memory-view.js'
import { vocabularyComparison } from './vocabulary-comparisons.js'
import { renderVocabularyComparison } from './vocabulary-comparison-view.js'
import { usage } from './journeys.js'
import { detailSupplements } from './vocabulary-detail-content.js'
import { attachVocabularyPractice, translationTasks, practiceTasks, renderVocabularyPractice } from './vocabulary-detail-practice.js'
import { ui, domainsJa, dimensionsJa } from './ui-ja.js'

const tabs = [
  ['meaning', '意味'], ['usage', '使い方'], ['examples', '例文'], ['related', '関連語彙'], ['practice', '練習'],
]
const unavailable = '<p class="vocab-unavailable" lang="ja">未収録の学習内容です。</p>'
const supplementLabel = ''
const missing = ''
const unique = (records, key) => [...new Map(records.map(record => [key(record), record])).values()]
const han = item => vocabularyHanViet(item).map(({ character, reading }) =>
  `<span class="vocab-han-pair"><span lang="ja">${escape(character)}</span> <span lang="vi">${escape(reading ?? ui.hanVietUnverified)}</span></span>`).join(' ')
const meta = (label, value, lang) => `<div><dt>${label}</dt><dd${lang ? ` lang="${lang}"` : ''}>${value || missing}</dd></div>`
const openWord = item => `<button type="button" class="vocab-related-link" data-action="item" data-id="${escape(item.id)}" aria-label="${escape(item.jp)}を開く" lang="ja">${escape(item.jp)}</button>`
const short = text => (text ?? '').split(/[,;\n]/u, 1)[0]

export function vocabularyDetailDialog(item, statuses, reviewAction) {
  const supplement = n3VocabularyStudy(item) ?? detailSupplements.get(item.jp)
  const pos = item.pos || item.sources?.find(source => source.pos)?.pos
  const readingHan = vocabularyHanViet(item).map(({ reading }) => reading || '').filter(Boolean).join(' ').toLocaleUpperCase('vi')
  const english = item.en || usage[item.jp]?.en
  return `<dialog id="item-dialog" class="vocab-detail" aria-labelledby="vocab-title"><div class="dialog-body">
    <header class="vocab-header">
      <div class="vocab-title-row"><div><h2 id="vocab-title" lang="ja">${escape(item.jp)}</h2>
        <p class="vocab-reading" lang="ja" aria-label="読み方 ${escape(item.kana)}">${escape(item.kana) || missing}</p></div>
        <form method="dialog"><button class="icon-button" aria-label="${ui.close}">×</button></form></div>
      <div class="vocab-gloss"><p lang="vi" aria-label="ベトナム語">${escape(item.vi) || missing}</p>
        <div class="vocab-english"><span lang="en">${escape(english || supplement?.en) || missing}</span>
          ${item.id.startsWith('v-n3-original-') ? '<small lang="ja">Kitsune オリジナル</small>' : !english && supplement?.en ? supplementLabel : ''}</div></div>
      <dl class="vocab-meta">
        ${readingHan ? meta('', escape(readingHan), 'vi') : ''}
        ${pos || supplement?.pos ? meta('', escape(pos || supplement?.pos), 'ja') : ''}
        ${item.domains?.length ? meta('分野', item.domains.map(domain => escape(domainsJa[domain] ?? domain)).join('・'), 'ja') : ''}
      </dl>
      <dl class="vocab-status">${Object.entries(dimensionsJa).map(([key, label]) => meta(label, escape(statuses[key]), 'ja')).join('')}</dl>
    </header>
    <div class="vocab-tabs" role="tablist" aria-label="語彙の詳細">${tabs.map(([key, title], index) =>
      `<button type="button" id="vocab-tab-${key}" role="tab" data-vocab-tab="${key}" aria-controls="vocab-panel" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${title}</button>`).join('')}</div>
    <div id="vocab-panel" class="vocab-panel" role="tabpanel" aria-labelledby="vocab-tab-meaning" tabindex="0"></div>
    <footer class="vocab-footer">${reviewAction}</footer>
  </div></dialog>`
}

function exampleHighlight(text, item) {
  const ranges = analyse(text, [item]).vocabularyMatches
  const stem = item.jp.match(/^\p{Script=Han}+(?=[ぁ-ゖ])/u)?.[0]
  // Match unchanged written stems only for explicitly recognized conjugating forms.
  if (!ranges.length && stem && /動詞|形容詞/u.test(item.pos || detailSupplements.get(item.jp)?.pos || '')) {
    const parsed = new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)
    const verbStem = item.jp.slice(0, -1)
    for (const token of parsed) {
      if (!token.segment.startsWith(verbStem) || !/^[ぁ-ゖ]/u.test(token.segment.slice(verbStem.length))) continue
      ranges.push({ start: token.index, end: token.index + token.segment.length })
    }
  }
  let offset = 0
  let result = ''
  for (const range of ranges) {
    result += escape(text.slice(offset, range.start)) + `<mark>${escape(text.slice(range.start, range.end))}</mark>`
    offset = range.end
  }
  return result + escape(text.slice(offset))
}

function exampleSources(example) {
  const direct = example.location ?? example.source?.location ?? (typeof example.source === 'string' ? example.source : '')
  return [...new Set([direct, ...(Array.isArray(example.sources) ? example.sources.map(source => source?.location) : [])].filter(value => typeof value === 'string' && value.trim()))]
}

function sourceExamples(item, memory, wordUsage, supplement) {
  const original = (item.examples ?? []).filter(example => example?.jp)
  const additions = unique([wordUsage?.example, memory?.example, supplement?.example, ...(supplement?.examples ?? []), ...(memory?.examples ?? [])].filter(example => example?.[0]), example => example[0])
    .filter(([jp]) => !original.some(example => example.jp === jp)).map(([jp, vi]) => ({ jp, vi }))
  return { original, additions }
}

function examplesPanel(item, { original, additions }) {
  const examples = (title, list) => list.length ? `<section class="vocab-examples">
    <ol>${list.map(example => `<li><strong lang="ja">${exampleHighlight(example.jp, item)}</strong>
      <span lang="vi">${escape(example.vi)}</span>
      ${example.senseLabel ? `<small lang="vi">${escape(example.senseLabel)}</small>` : ''}
      ${item.id.startsWith('v-n3-mimi-') ? exampleSources(example).map(source => `<small lang="vi">${escape(source)}</small>`).join('') : ''}
      </li>`).join('')}</ol>
  </section>` : ''
  return (examples('', original) + (additions.length ? '<small lang="ja">補足例文</small>' + examples('', additions) : '')) || '<p class="vocab-unavailable" lang="ja">例文は未収録です。</p>'
}

const verifiedUsageReadings = new Map([["生活が苦しい","せいかつがくるしい"],["生活が楽だ","せいかつがらくだ"],["生活を送る","せいかつをおくる"],["生活費","せいかつひ"],["学生生活","がくせいせいかつ"],["社会生活","しゃかいせいかつ"],["結婚生活","けっこんせいかつ"],["年金生活","ねんきんせいかつ"]])
function usageReading(phrase, items, supplied) {
  if (typeof supplied === 'string' && supplied.trim()) return supplied.trim()
  if (verifiedUsageReadings.has(phrase)) return verifiedUsageReadings.get(phrase)
  if (/^[{｛【（(]?楽しい[／/]苦しい[／/]豊かな/.test(phrase) && phrase.includes('生活を送る')) return phrase.replace('楽しい','たのしい').replace('苦しい','くるしい').replace('豊かな','ゆたかな').replace('生活を送る','せいかつをおくる')
  const readings = new Set(items.filter(entry => entry.jp === phrase && entry.kana).map(entry => entry.kana))
  return readings.size === 1 ? [...readings][0] : ''
}

function usagePanel(item, memory, wordUsage, supplement, items) {
  const rows = [
    ...(wordUsage?.collocations ?? []).map(phrase => Array.isArray(phrase) ? phrase : [phrase, '']),
    ...(memory?.collocation ? [[memory.collocation[0], memory.collocation[2], memory.collocation[1]]] : []),
    ...(item.collocations ?? []).map(phrase => Array.isArray(phrase) ? phrase : [typeof phrase === 'string' ? phrase : phrase?.jp, phrase?.vi ?? '', phrase?.kana]),
    ...(supplement?.usage ?? []),
  ]
  const merged = new Map()
  for (const [phrase, meaning, kana] of rows) {
    if (!phrase) continue
    const previous = merged.get(phrase)
    merged.set(phrase, { meaning: meaning || previous?.meaning || '', kana: kana || previous?.kana || '' })
  }
  const entries = [...merged]
  return `${entries.length ? `<table class="vocab-table" aria-label="使い方">
      <tbody>${entries.map(([phrase, { meaning, kana }]) => { const reading = usageReading(phrase, items, kana); return `<tr><th scope="row" lang="ja">${escape(phrase)}${reading && reading !== phrase ? `<small lang="ja" style="display:block;font-weight:400;font-size:.85em;opacity:.85">${escape(reading)}</small>` : ''}</th><td lang="vi">${escape(meaning || 'Chưa có bản dịch')}</td></tr>` }).join('')}</tbody></table>`
      : '<p class="vocab-unavailable" lang="ja">用例・連語は未収録です。</p>'}
    ${item.note || supplement?.usageNote ? `<p class="vocab-usage-note" lang="vi">${escape(item.note || supplement.usageNote)}</p>` : ''}`
}

function meaningPanel(item, memory, spelling) {
  const locations = [...new Set((item.sources ?? []).map(source => source.location).filter(Boolean))]
  const relatedKanji = vocabularyHanViet(item, spelling)
  const uncovered = relatedKanji.filter(entry => !memory?.parts?.some(([part]) => part === entry.character))
  const chars = unique(uncovered, entry => entry.character)
  const hasStudy = memory && (memory.meaning || memory.cue || memory.parts || memory.senses || memory.links || memory.diagram || memory.visual)
  return `${hasStudy ? `<div class="vocab-study-addition">${supplementLabel}${vocabularyMemorySection(memory, spelling, relatedKanji, { compact: true })}</div>` : ''}
    ${chars.length ? `<section class="vocab-characters"><h3>漢字・漢越音</h3><div>${chars.map(({ character, reading }) =>
      `<div><strong lang="ja">${escape(character)}</strong><span lang="vi">${escape(reading ?? ui.hanVietUnverified)}</span></div>`).join('')}</div></section>` : ''}
    ${!hasStudy && !chars.length ? unavailable : ''}
    `
}

function vocabularyMap(item, entries) {
  if (entries.length < 2) return ''
  const node = entry => `<div>${openWord(entry)}<small lang="vi">${escape(short(entry.vi))}</small></div>`
  const entriesInMap = entries.slice(0, 4)
  const split = Math.ceil(entriesInMap.length / 2)
  const secondColumn = entriesInMap.length - split
  const left = split === 1 ? 'M50 50H17' : 'M50 50H33V27H17m16 23v23H17'
  const right = secondColumn === 1 ? 'M50 50H83' : 'M50 50H67V27H83m-16 23v23h16'
  return `<div class="vocab-map" aria-label="語彙マップ">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${left}${right}"/></svg>
    <div class="vocab-map-side">${entriesInMap.slice(0, split).map(node).join('')}</div>
    <div class="vocab-map-center"><strong lang="ja">${escape(item.jp)}</strong><small lang="vi">${escape(short(item.vi))}</small></div>
    <div class="vocab-map-side">${entriesInMap.slice(split).map(node).join('')}</div>
  </div>`
}

function relatedTable(entries) {
  return `<table class="vocab-table vocab-related-table" aria-label="関連語彙">
    <tbody>${entries.map(entry => {
      const readingHan = vocabularyHanViet(entry).map(({ reading }) => reading || '').filter(Boolean).join(' ').toLocaleUpperCase('vi')
      return `<tr><th scope="row">${openWord(entry)}
      ${entry.kana ? `<small lang="ja">${escape(entry.kana)}</small>` : ''}</th><td lang="vi">${readingHan ? `<strong>${escape(readingHan)}</strong>${entry.vi ? ' – ' : ''}` : ''}${escape(entry.vi)}</td></tr>`
    }).join('')}</tbody></table>`
}

const sourceRelationLabels = new Map([
  ['関', '関連語'], ['類', '類義語'], ['対', '反対語'], ['連', '連語'], ['合', '複合語'], ['動', '動詞'],
])

function sourceRelatedPanel(item, peers) {
  if (!item.id.startsWith('v-n3-mimi-') || !Array.isArray(item.relatedVocabulary)) return ''
  const rows = item.relatedVocabulary.filter(entry => typeof entry?.jp === 'string' && entry.jp.trim())
  if (!rows.length) return ''
  return `<section class="vocab-related-group"><h3>教材の関連語彙</h3><table class="vocab-table vocab-related-table" aria-label="教材の関連語彙">
    <tbody>${rows.map(({ kind, jp, kana, vi }) => {
      const matching = peers.find(entry => entry.jp === jp && entry.kana === kana)
      return `<tr><th scope="row" lang="ja">${matching ? openWord(matching) : escape(jp)}
        ${typeof kana === 'string' && kana !== jp ? `<small>${escape(kana)}</small>` : ''}
        <small>${sourceRelationLabels.get(kind) ?? '関連語'}</small></th><td lang="vi">${escape(vi)}</td></tr>`
    }).join('')}</tbody></table></section>`
}

function relatedPanel(item, items, comparison) {
  const peers = unique(items.filter(entry => entry.kind === 'vocabulary' && entry.id !== item.id && !entry.replacedBy), entry => entry.jp + '\u0000' + entry.kana)
    .filter(entry => entry.jp !== item.jp)
  const letters = new Set(vocabularyHanViet(item).map(entry => entry.character))
  const curatedIds = new Set(comparison?.cards.map(card => card.entry.id))
  const shared = peers.filter(entry => [...entry.jp].some(char => letters.has(char))
    && (!curatedIds.has(entry.id) || comparison?.kind === 'shared')).slice(0, 8)
  const homophones = item.kana ? peers.filter(entry => entry.kana === item.kana && !curatedIds.has(entry.id)).slice(0, 4) : []
  const sameSound = comparison?.cards.every(card => card.kana === item.kana)
  const category = sameSound ? '同音異義語' : comparison?.kind === 'glyph' ? '類似漢字' : comparison?.kind === 'reading' ? '読み方・使い分け' : comparison?.kind === 'shared' ? '共通漢字' : '類義語・反対語'
  const study = n3VocabularyStudy(item)
  const semantic = study ? peers.filter(entry => study.related.includes(entry.jp)) : []
  const authored = comparison ? `<section class="vocab-related-group"><h3>${category}</h3>${renderVocabularyComparison(comparison, item.id, han)}</section>` : ''
  const soundGroup = homophones.length ? {
    title: item.kana,
    cue: 'Các từ này cùng cách đọc. Hãy đối chiếu chữ viết và nghĩa trong bảng.',
    cards: [item, ...homophones].slice(0, 4).map(entry => ({
      entry, word: entry.jp, kana: entry.kana, meaning: entry.vi,
      example: entry.examples?.[0]?.jp,
    })),
  } : undefined
  return [study?.contrast ? `<section class="vocab-related-group"><h3>使い分け</h3><p lang="vi">${escape(study.contrast)}</p></section>` : '', semantic.length ? `<section class="vocab-related-group"><h3>関連語彙</h3>${vocabularyMap(item, semantic)}${relatedTable(semantic)}</section>` : '', sourceRelatedPanel(item, peers), authored,
    soundGroup ? `<section class="vocab-related-group"><h3>同音異義語</h3>${renderVocabularyComparison(soundGroup, item.id, han, 'vocabulary-homophones-heading')}</section>` : '',
    shared.length ? `<section class="vocab-related-group">${comparison?.kind === 'shared' ? '' : '<h3>共通漢字</h3>'}${vocabularyMap(item, shared)}${relatedTable(shared)}</section>` : '',
  ].join('') || unavailable
}

export function attachVocabularyDetail(dialog, item, items, record) {
  const buttons = [...dialog.querySelectorAll('[data-vocab-tab]')]
  const host = dialog.querySelector('#vocab-panel')
  const memory = n3VocabularyStudy(item)?.memory ?? vocabularyMemory(item)
  const spelling = memorySpelling(item) ?? item.jp
  const comparison = vocabularyComparison(item, items)
  const wordUsage = usage[item.jp]
  const supplement = n3VocabularyStudy(item) ?? detailSupplements.get(item.jp)
  const examples = sourceExamples(item, memory, wordUsage, supplement)
  const sections = {
    meaning: () => meaningPanel(item, memory, spelling),
    usage: () => usagePanel(item, memory, wordUsage, supplement, items),
    examples: () => examplesPanel(item, examples),
    related: () => relatedPanel(item, items, comparison),
  }
  const cache = new Map()
  function select(button, focus = false) {
    const key = button.dataset.vocabTab
    for (const tab of buttons) {
      tab.setAttribute('aria-selected', String(tab === button))
      tab.tabIndex = tab === button ? 0 : -1
    }
    if (!cache.has(key)) {
      const content = document.createElement('div')
      if (key === 'practice') {
        const exampleList = [...examples.original, ...examples.additions]
        const hasTranslation = exampleList.some(row => row.jp && row.vi) || supplement?.usage?.some(([jp, vi]) => jp && vi && !/[〜～]/u.test(jp))
        const tasks = n3VocabularyStudy(item)
          ? practiceTasks(item, items, comparison, exampleList)
          : hasTranslation ? translationTasks(item, exampleList, supplement) : practiceTasks(item, items, comparison, exampleList)
        content.innerHTML = tasks.length ? renderVocabularyPractice(tasks) : unavailable
        if (tasks.length) attachVocabularyPractice(content.querySelector('form'), tasks, record)
      } else content.innerHTML = sections[key]()
      cache.set(key, content)
    }
    if (host.firstElementChild !== cache.get(key)) host.replaceChildren(cache.get(key))
    host.setAttribute('aria-labelledby', button.id)
    host.scrollTop = 0
    if (focus) button.focus()
  }
  for (const button of buttons) button.addEventListener('click', () => select(button))
  dialog.querySelector('[role=tablist]').addEventListener('keydown', event => {
    const index = buttons.indexOf(event.target)
    if (index < 0) return
    const next = { ArrowLeft: (index + buttons.length - 1) % buttons.length, ArrowRight: (index + 1) % buttons.length, Home: 0, End: buttons.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(buttons[next], true)
  })
  select(buttons[0])
}
