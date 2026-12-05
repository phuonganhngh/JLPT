import { escape } from './markup.js'
import { ui } from './ui-ja.js'

const illustrations = {
  relay: '<svg viewBox="0 0 134 30" aria-hidden="true"><rect x="2" y="3" width="29" height="24" rx="5"/><rect x="52" y="3" width="29" height="24" rx="5"/><rect x="102" y="3" width="29" height="24" rx="5"/><path d="M32 15h17m-5-4 5 4-5 4m38-4h17m-5-4 5 4-5 4"/><text x="17" y="19">A</text><text x="67" y="19">B</text><text x="117" y="19">C</text></svg>',
  break: '<svg viewBox="0 0 134 30" aria-hidden="true"><path d="M5 15h46m32 0h46"/><path class="comparison-warning" d="m60 8 14 14m0-14L60 22"/></svg>',
  shield: '<svg viewBox="0 0 80 42" aria-hidden="true"><path d="m40 3 14 5v11q0 11-14 19-14-8-14-19V8Z"/><path class="comparison-warning" d="m42 5-6 13 9 4-6 13"/></svg>',
  mirror: '<svg viewBox="0 0 134 38" aria-hidden="true"><path stroke-dasharray="3 4" d="M67 2v34"/><path d="m58 7-25 12 25 12Zm18 0 25 12-25 12Z"/></svg>',
}

function comparisonDiagram([type, first, second]) {
  if (type === 'flow') return `<div class="comparison-flow" lang="vi"><span>${escape(first)}</span><span aria-hidden="true">→</span><span>${escape(second)}</span></div>`
  return `<figure class="comparison-figure">${illustrations[type]}<figcaption lang="vi">${escape(first)}</figcaption></figure>`
}

function compareText(value, peers, highlightShared) {
  const characters = [...value]
  const alternatives = peers.map(peer => [...peer])
  return characters.map((character, index) => {
    const shared = alternatives.every(peer => peer.length === characters.length
      ? peer[index] === character
      : peer[index] === character || peer[peer.length - characters.length + index] === character)
    return shared === highlightShared ? `<mark>${escape(character)}</mark>` : escape(character)
  }).join('')
}

function comparisonSummary(cards, selectedId, han) {
  const rows = cards.map(({ entry, word, kana, meaning }) => {
    const peers = cards.filter(card => card.entry.id !== entry.id)
    return {
      current: entry.id === selectedId ? ' aria-current="true"' : '',
      spell: compareText(word, peers.map(card => card.word), false),
      reading: compareText(kana, peers.map(card => card.kana), true),
      meaning: escape(meaning),
      readingHan: han ? han(entry) : '',
    }
  })
  if (rows.length >= 4) return `<table class="comparison-summary comparison-summary-table" aria-label="${ui.vocabularyComparison}">
    <thead><tr><th scope="col">${ui.vocabulary}</th><th scope="col">${ui.kana}</th><th scope="col">${ui.memoryMeaning}</th></tr></thead>
    <tbody>${rows.map(({ current, spell, reading, meaning, readingHan }) => `<tr${current}>
      <th scope="row" lang="ja">${spell}</th><td lang="ja">${reading}${readingHan ? `<small>${readingHan}</small>` : ''}</td><td lang="vi">${meaning}</td></tr>`).join('')}</tbody>
  </table>`
  return `<div class="comparison-summary">${rows.map(({ current, spell, reading, meaning, readingHan }) => `
    <div class="comparison-summary-card"${current}>
      <strong lang="ja">${spell}</strong><span lang="ja">${reading}</span>${readingHan ? `<small>${readingHan}</small>` : ''}<small lang="vi">${meaning}</small>
    </div>`).join('')}</div>`
}

export function renderVocabularyComparison({ title, cue, cards }, selectedId, han, headingId = 'vocabulary-comparison-heading') {
  return `<section class="vocabulary-comparison" aria-labelledby="${headingId}">
    <h3 id="${headingId}">${ui.vocabularyComparison}</h3>
    <p class="comparison-title" lang="ja">${escape(title)}${cards.every(card => card.kana === cards[0].kana)
      ? ` <small>${ui.memoryHomophones}</small>` : ''}</p>
    ${comparisonSummary(cards, selectedId, han)}
    <p class="comparison-cue" lang="vi">${escape(cue)}</p>
    <dl class="comparison-list">${cards.map(({ entry, word, kana, distinction, example, diagram }) => {
      const displayWord = cards.some(peer => peer.word === word && peer.kana !== kana) ? `${word}（${kana}）` : word
      return `
      <div class="comparison-entry">
        <dt lang="ja">${entry.id === selectedId ? escape(displayWord) :
          `<button type="button" class="comparison-open" data-action="item" data-id="${escape(entry.id)}" aria-label="${escape(displayWord)}を開く">${escape(displayWord)} <span aria-hidden="true">›</span></button>`}</dt>
        <dd><div>${distinction ? `<p lang="vi">${escape(distinction)}</p>` : ''}${example ? `<small lang="ja">${escape(example)}</small>` : ''}</div>
          ${diagram ? comparisonDiagram(diagram) : ''}</dd>
      </div>`
    }).join('')}</dl>
  </section>`
}
