import { escape as e } from './markup.js'
import { dictionarySelection, dictionaryLevels, lookupDictionary } from './shared-dictionary.js'
import { dueDictionaryCards } from './dictionary-deck.js'
import { Rating, State } from 'ts-fsrs'
import { schedule } from './model.js'

export function dictionaryDetailLink(level, entry) {
  const reference = entry.refs.find(ref => ref.level === level)
  const segments = [reference?.id ?? '',entry.jp,entry.kana].map(encodeURIComponent)
  return '#dictionary-detail/' + level.toLowerCase() + '/' + segments.join('/')
}

export function dictionaryRoute(hash) {
  const [, level, id, jp, kana, extra] = hash.split('/')
  const active = level?.toUpperCase()
  if (!dictionaryLevels.includes(active) || extra !== undefined || !jp || kana === undefined) return undefined
  try { return { level:active,id:decodeURIComponent(id),jp:decodeURIComponent(jp),kana:decodeURIComponent(kana) } }
  catch { return undefined }
}

function definitions(entry) {
  const entries = entry.senses
  return `${entry.vi.length ? `<ul class="dictionary-definitions" lang="vi" aria-label="Tiếng Việt">${entry.vi.map(vi=>`<li>${e(vi)}</li>`).join('')}</ul>` : ''}
    ${entries.length ? `<ol class="dictionary-definitions" lang="en" aria-label="English">${entries.map(sense=>`<li>${e(sense.en.join(', '))}</li>`).join('')}</ol>`
    : entry.kitsuneEnglish ? `<p lang="en">${e(entry.kitsuneEnglish)}</p>` : ''}`
}

const pos = entry => (entry.pos || [...new Set(entry.senses.map(sense=>sense.pos).filter(Boolean))].join(' · ')).replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').trim()
function detailLinks(entry) {
  return dictionaryLevels.flatMap(level => {
    const refs = entry.refs.filter(ref => ref.level === level)
    return refs.map((ref, i) => {
      const href = dictionaryDetailLink(level, { ...entry, refs: [ref] })
      return `<a href="${e(href)}">${level} 詳細${refs.length > 1 ? ' ' + (i + 1) : ''}</a>`
    })
  }).join('')
}

export function attachDictionary(root, { context, dictionary, supplement, save, flashcard }) {
  const popup = document.createElement('aside')
  popup.className = 'dictionary-popup'
  popup.hidden = true
  popup.setAttribute('aria-label','辞書')
  const announcement = document.createElement('div')
  announcement.className = 'dictionary-announcement'
  announcement.setAttribute('role','status')
  document.body.appendChild(announcement)
  document.body.appendChild(popup)
  let attempt = 0
  let timer
  let entries = []
  let selectionContext
  let serial = ''
  let payingAttention = false
  let keyboardEntered = false
  let host = document.body
  const clear = () => {
    if (popup.contains(document.activeElement)) document.activeElement.blur()
    popup.hidden = true
    announcement.textContent = ''
    keyboardEntered = false
    serial = ''
    ++attempt
  }
  function position(anchor) {
    popup.style.left = Math.max(8,Math.min(anchor.left,window.innerWidth-popup.offsetWidth-8)) + 'px'
    const height = popup.offsetHeight
    const below = anchor.bottom + 9
    popup.style.top = Math.max(8,Math.min(below + height + 8 <= window.innerHeight ? below : anchor.top - height - 9,
      window.innerHeight-height-8)) + 'px'
  }
  function paint(html,anchor) {
    if (popup.parentElement !== host) host.appendChild(popup)
    popup.innerHTML = `<button type="button" data-dictionary-close class="dictionary-close" aria-label="閉じる">×</button>${html}`
    popup.hidden = false
    position(anchor)
  }
  async function selected() {
    const sel = window.getSelection()
    if (payingAttention || popup.contains(document.activeElement) || popup.contains(sel?.anchorNode)) return
    const ctx = context()
    if (!ctx || !['learn','practice','reading','adventure','reading-analysis','listening-analysis','library','choukai'].includes(ctx.route)
        && !document.querySelector('#item-dialog[open]')) return clear()
    const query = dictionarySelection(sel?.toString())
    const anchor = sel?.anchorNode?.parentElement
    const end = sel?.focusNode?.parentElement
    const content = node => node?.closest('#item-dialog[open]') ?? (root.contains(node) ? node?.closest('main') : null)
    if (!query || !sel.rangeCount || !content(anchor) || content(anchor) !== content(end)
        || anchor.closest('input,textarea,select,button,nav,[contenteditable]')
        || end.closest('input,textarea,select,button,nav,[contenteditable]')) return clear()
    const range = sel.getRangeAt(0).getBoundingClientRect()
    const identity = query + ':' + range.x + ':' + range.y
    if (identity === serial) return
    serial = identity
    selectionContext = ctx
    host = anchor.closest('#item-dialog[open]') ?? document.body
    const id = ++attempt
    paint('<p role="status">検索中…</p>',range)
    const result = await lookupDictionary(query,ctx.catalogs,dictionary,supplement)
    if (id !== attempt) return
    entries = result.entries
    announcement.textContent = entries.length ? '辞書 ' + entries.length + '件。Tabキーで移動できます。' : ''
    if (!entries.length) return paint(`<p role="status">${result.unavailable ? '辞書を読み込めません。もう一度選択してください。' : '見つかりませんでした。'}</p>`,range)
    paint(entries.map((entry,index)=>`<section class="dictionary-result">
      <header><strong lang="ja">${e(entry.jp)}</strong>
      <button type="button" data-dictionary-save="${index}" aria-label="${e(entry.jp)}を単語帳に追加" title="単語帳に追加">＋</button>
      ${ctx.route === 'choukai' && ctx.unlocked(ctx.level) && flashcard?.available(entry)
        ? `<button type="button" data-choukai-flashcard="${index}" aria-label="${e(entry.jp)}を暗記カードに追加">暗記カード</button>` : ''}</header>
      <p class="dictionary-reading" lang="ja">${e(entry.kana)} ${pos(entry) ? `<small>${e(pos(entry))}</small>` : ''}</p>
      ${definitions(entry)}<div class="dictionary-links">${detailLinks(entry)}</div></section>`).join('')
      + '<p data-dictionary-status role="status"></p>', range)
  }
  function queue() {
    clearTimeout(timer)
    timer = setTimeout(() => { void selected() }, 260)
  }
  document.addEventListener('selectionchange', queue)
  document.addEventListener('pointerup', queue)
  popup.addEventListener('pointerdown', () => {
    payingAttention = true
    setTimeout(() => { payingAttention = false }, 350)
  })
  document.addEventListener('pointerdown', event => {
    if (!popup.hidden && !popup.contains(event.target)) clear()
  })
  document.addEventListener('keydown', event => {
    if (popup.hidden || !popup.isConnected) return
    if (event.key === 'Escape') {
      event.preventDefault()
      clear()
    } else if (event.key === 'Tab' && !keyboardEntered && !event.shiftKey && !popup.contains(document.activeElement)) {
      event.preventDefault()
      keyboardEntered = true
      popup.querySelector('[data-dictionary-close]')?.focus()
    }
  })
  popup.addEventListener('click', async event => {
    if (event.target.closest('[data-dictionary-close],a')) { clear(); return }
    const cardButton = event.target.closest('[data-choukai-flashcard]')
    if (cardButton && selectionContext?.route === 'choukai' && selectionContext.unlocked(selectionContext.level)) {
      const entry = entries[Number(cardButton.dataset.choukaiFlashcard)]
      if (!entry || !flashcard?.available(entry)) return
      const status = popup.querySelector('[data-dictionary-status]')
      cardButton.disabled = true
      try {
        const created = await flashcard.save(selectionContext.level, entry)
        status.textContent = created ? '暗記カードに追加しました。' : '暗記カードに登録済みです。'
      } catch {
        status.textContent = '暗記カードに保存できませんでした。'
        cardButton.disabled = false
      }
      return
    }
    const button = event.target.closest('[data-dictionary-save],[data-dictionary-level]')
    if (!button || !selectionContext) return
    const status = popup.querySelector('[data-dictionary-status]')
    const index = Number(button.dataset.dictionarySave ?? button.dataset.dictionaryEntry)
    const entry = entries[index]
    const level = button.dataset.dictionaryLevel ?? selectionContext.level
    if (!entry) return
    if (!dictionaryLevels.includes(level) || !selectionContext.unlocked(level)) {
      status.innerHTML = '保存先を選んでください。 ' + dictionaryLevels.map(target => selectionContext.unlocked(target)
        ? `<button type="button" data-dictionary-level="${target}" data-dictionary-entry="${index}">${target}</button>`
        : `<a href="${target === 'N1' ? '#unlock' : '#library/n3'}">${target} 教材を開く</a>`).join(' ')
      return
    }
    button.disabled = true
    try {
      const created = await save(level,entry)
      status.textContent = created ? level + ' の単語帳に追加しました。' : level + ' の単語帳に登録済みです。'
    } catch {
      status.textContent = '単語帳に保存できませんでした。'
      button.disabled = false
    }
  })
  window.addEventListener('hashchange', clear)
  window.addEventListener('resize', clear)
  return { clear }
}

const labels = { Again:'もう一度', Hard:'難しい', Good:'普通', Easy:'簡単' }
const formatDate = date => new Intl.DateTimeFormat('ja-JP',{dateStyle:'short',timeStyle:'short'}).format(new Date(date))
export function dictionaryDeckView(ctx, session) {
  const level = ctx.level === 'N3' ? 'N3' : 'N1'
  const opening = level === 'N1' ? '#unlock' : '#library/n3'
  let body = `<p role="status">単語帳を読み込んでいます…</p>`
  if (!ctx.dictionaryUnlocked(level)) body = `<p>単語帳を使うには教材を開いてください。</p><a class="button primary" href="${opening}">教材を開く</a>`
  else if (session?.error) body = '<p role="status">単語帳を読み込めませんでした。ページを再読み込みしてください。</p>'
  else if (session?.deck) {
    const { deck, answered = 0 } = session
    const all = Object.values(deck.cards)
    const counts = [all.filter(card=>card.state===State.New).length,
      all.filter(card=>[State.Learning,State.Relearning].includes(card.state)).length,
      all.filter(card=>card.state===State.Review).length]
    const due = dueDictionaryCards(deck)
    const active = (session.order ?? []).map(key => due.find(([id])=>id===key)).find(Boolean) ?? due[0]
    const stats = `<p>新規 ${counts[0]} · 学習中 ${counts[1]} · 復習 ${counts[2]}</p>
      <p aria-live="polite">今回 ${answered}枚 · 残り ${due.length}枚</p>`
    if (!active) {
      const next = all.map(card=>+new Date(card.due)).sort((a,b)=>a-b)[0]
      body = stats + `<p>${next ? '次回 ' + formatDate(next) : '教材の語句を選択して単語帳に追加できます。'}</p>`
    } else {
      const [key,card] = active
      const { entry } = deck.entries[card.itemId]
      const revealed = session.revealed === key
      const forecast = revealed ? schedule.repeat(card,new Date()) : null
      body = stats + `<section class="panel content-panel dictionary-card">
      <h2 lang="ja">${e(entry.jp)}</h2>
      ${revealed ? `<div class="dictionary-card-back"><p lang="ja">${e(entry.kana)}</p><p>${e(pos(entry))}</p>${definitions(entry)}
       <button type="button" class="button secondary" data-action="dictionary-speak" data-value="${e(entry.kana || entry.jp)}">発音</button>
       <div class="dictionary-links">${detailLinks(entry)}</div>
       <p>期限 ${formatDate(card.due)}</p><div class="rating-grid">${Object.entries(labels).map(([rating,label])=>
        `<button class="button secondary" type="button" data-action="dictionary-grade" data-id="${e(key)}" data-value="${rating}" data-reps="${card.reps}">${label}<small>${formatDate(forecast[Rating[rating]].card.due)}</small></button>`).join('')}</div></div>`
      : `<button class="button primary" type="button" data-action="dictionary-reveal" data-id="${e(key)}">答えを見る</button>`}
      </section><button class="button secondary" type="button" data-action="dictionary-shuffle">シャッフル</button>`
    }
  }
  return `<h1>マイ辞書 · ${level}</h1><div class="actions"><a href="#my-dictionary/n1">N1 単語帳</a><a href="#my-dictionary/n3">N3 単語帳</a><a href="#review">教材の復習</a></div>${body}`
}
