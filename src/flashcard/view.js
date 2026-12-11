import './view.css'
import { createEmptyCard, Rating } from 'ts-fsrs'
import { cardKey, schedule } from '../model.js'
import { escape as e } from '../markup.js'
import { flashcardState } from '../storage.js'
import builtin from './marketing-interview-v2.json' with { type: 'json' }
import { activeDirection, deckSummary, direction, gradeFlashcard, importFlashcards, modes, shuffleIds, sizes, startSession, undoGrade } from './study.js'

const languages = { japanese: 'ja', english: 'en', vietnamese: 'vi' }
const modeLabels = { 'en-jp': 'EN → JP', 'vi-jp': 'VN → JP', 'jp-en': 'JP → EN' }
const formatTime = value => new Intl.DateTimeFormat('ja-JP', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
const normalize = value => value.normalize('NFKC').toLocaleLowerCase().trim().replace(/\s+/gu, ' ')
const option = (key, label, selected) => `<option value="${e(key)}"${String(key) === String(selected) ? ' selected' : ''}>${e(label)}</option>`
const button = (name, label, style = 'secondary') => `<button type="button" class="button ${style}" data-fc="${name}">${label}</button>`
const deckFor = state => state.decks[state.active] ?? builtin
const modeFor = state => Object.hasOwn(modes, state.mode) ? state.mode : 'en-jp'
const sessionSettings = { group: '', size: 10, shuffle: false, hard: false }

function cardView(card, profile, mode) {
  const session = profile.session
  const [front, back] = modes[mode]
  const previous = profile.cards[cardKey(card.id, 'recognition')]
  const now = new Date()
  const next = session.revealed ? schedule.repeat(previous ?? createEmptyCard(now), now) : null
  const match = session.answer && [card[back], back === 'japanese' ? card.hiragana : ''].filter(Boolean)
    .some(word => normalize(word) === normalize(session.answer))
  const title = `<h3 lang="${languages[front]}">${e(card[front])}</h3>`
  return `<article class="panel content-panel fc-card">${title}
    ${session.revealed ? `<div class="fc-back"><p lang="${languages[back]}" class="fc-main-answer">${e(card[back])}</p>
      ${session.answer ? `<p lang="vi">${match ? 'Khớp đáp án mẫu' : 'Đối chiếu câu trả lời với đáp án mẫu'} · <span lang="${languages[back]}">${e(session.answer)}</span></p>` : ''}
      <dl>${[['日本語','japanese','ja'], ['読み方','hiragana','ja'], ['英語','english','en'], ['ベトナム語','vietnamese','vi'],
        ['漢越音','hanViet','vi'], ['連語','collocation','ja']].filter(([, key]) => key !== front && key !== back && card[key] && card[key] !== '—')
        .map(([label,key,lang]) => `<div><dt>${label}</dt><dd lang="${lang}">${e(card[key])}</dd></div>`).join('')}</dl>
      <div class="rating-grid">${['Again','Hard','Good','Easy'].map(rating =>
        button(rating, `<span lang="en">${rating}</span><small>${formatTime(next[Rating[rating]].card.due)}</small>`)).join('')}</div></div>`
      : `<form data-fc-form="flip"><label>答え <input type="text" maxlength="500" name="answer" value="${e(session.answer)}" lang="${languages[back]}" autocomplete="off"></label>
      <div class="actions"><button class="button primary" type="submit">答えを見る</button>${button('hint','ヒント')}</div>
      ${session.hint ? `<p lang="${languages[back]}">ヒント · ${e([...card[back]][0])}…</p>` : ''}</form>`}
    </article>`
}

function view(state, message) {
  const deck = deckFor(state)
  const mode = modeFor(state)
  const profile = direction(state, deck.id, mode)
  const summary = deckSummary(profile, deck)
  const session = profile.session
  const settings = session?.settings ?? sessionSettings
  const card = deck.cards.find(card => card.id === session?.ids[session.index])
  const nextDue = Object.values(profile.cards).map(card => +new Date(card.due)).filter(time => time > Date.now()).sort((a,b) => a-b)[0]
  return `<div class="section-heading"><div><h1>フラッシュカード</h1><p>${e(deck.title)}</p></div></div>
    <div class="fc-picker"><label>デッキ <select data-fc-choice="deck">${[builtin, ...Object.values(state.decks)].map(item => option(item.id,item.title,deck.id)).join('')}</select></label>
    <label>学習方向 <select data-fc-choice="mode">${Object.entries(modeLabels).map(([id,label]) => option(id,label,mode)).join('')}</select></label></div>
    <section class="panel content-panel fc-stats" aria-label="進捗">
      <dl>${[['新規',summary.new],['学習中',summary.learning],['復習',summary.review],['定着',summary.completed],['期限到来',summary.due]]
        .map(([label,n]) => `<div><dt>${label}</dt><dd>${n}</dd></div>`).join('')}</dl>
      <p>デッキの定着 ${summary.completed} / ${deck.cards.length} 枚</p>
      ${summary.completed === deck.cards.length ? '<p>デッキの全カードが定着しました。</p>' : ''}
      ${session ? `<p>今回 ${session.index} / ${session.ids.length} 枚${!card && session.ids.length ? ' · セッション完了' : ''}</p>` : ''}
      ${session && !card && !session.ids.length ? '<p>条件に合う学習可能なカードがありません。</p>' : ''}
      ${nextDue ? `<p>次の復習 ${formatTime(nextDue)}</p>` : ''}
    </section>
    ${card ? cardView(card, profile, mode) : ''}
    <div class="actions">${card ? button('shuffle','残りをシャッフル') : ''}${profile.undo ? button('undo','直前の評価を取り消す') : ''}</div>
    <form data-fc-form="start" class="panel content-panel fc-controls"><h2>セッション設定</h2><div class="fc-picker">
    <label>テーマ <select name="group">${option('','すべて',settings.group)}${deck.groups.map(group => option(group,group,settings.group)).join('')}</select></label>
    <label>枚数 <select name="size">${sizes.map(size => option(size,size === 'all' ? 'すべて' : size,settings.size)).join('')}</select></label></div>
    <div class="actions"><label><input type="checkbox" name="shuffle" ${settings.shuffle ? 'checked' : ''}> シャッフル</label>
    <label><input type="checkbox" name="hard" ${settings.hard ? 'checked' : ''}> 苦手カードのみ</label>
    <button type="submit" class="button primary">${card ? '新しいセッション' : '学習を始める'}</button></div></form>
    <details><summary>インポート・エクスポート</summary>
    <div class="actions">${button('export-deck','デッキを書き出す')}${button('export-study','デッキと進捗を書き出す')}</div>
    <form data-fc-form="import"><label>JSON <input type="file" name="json" accept="application/json,.json" required></label>
    <label><input type="checkbox" name="restore"> 同じデッキの進捗をバックアップで上書きする</label>
    <button class="button secondary" type="submit">読み込む</button></form></details>
    <p role="status" data-fc-status tabindex="-1">${e(message)}</p>`
}

function download(value, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  Object.assign(link, { href: url, download: filename })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function mountFlashcard(host) {
  if (!host) return
  let state
  let queue = Promise.resolve()
  let draft = Promise.resolve()
  const show = (message = '', focus) => {
    if (!host.isConnected) return
    host.innerHTML = view(state, message)
    if (focus) host.querySelector(focus)?.focus({ preventScroll: true })
  }
  const failure = error => {
    if (host.isConnected) host.querySelector('[data-fc-status]').textContent = error.message || '保存できませんでした。'
  }
  const change = (edit, message = '', focus, shouldPaint = true) => {
    queue = queue.then(async () => {
      state = await flashcardState(edit)
      if (shouldPaint) show(message, focus)
    }).catch(failure)
    return queue
  }
  const target = () => {
    const deck = deckFor(state)
    const mode = modeFor(state)
    const session = direction(state, deck.id, mode).session
    return { deck, mode, id: session?.id, index: session?.index, card: session?.ids[session.index] }
  }
  const profileChange = (current, token, edit) => {
    const profile = activeDirection(current, token.deck.id, token.mode)
    if (token.id !== profile.session?.id
      || token.index !== profile.session?.index) throw new Error('最新のセッションを読み込み直してください。')
    edit(profile)
  }
  host.addEventListener('input', event => {
    if (!state || event.target.name !== 'answer') return
    const value = event.target.value
    const token = target()
    draft = change(current => profileChange(current, token, profile => { profile.session.answer = value }), '', '', false)
  })
  host.addEventListener('change', event => {
    if (!state || !event.target.dataset.fcChoice) return
    const { value, dataset } = event.target
    void change(current => {
      if (dataset.fcChoice === 'deck' && (value === builtin.id || Object.hasOwn(current.decks,value))) current.active = value
      if (dataset.fcChoice === 'mode' && Object.hasOwn(modes,value)) current.mode = value
    }, '', `[data-fc-choice="${dataset.fcChoice}"]`)
  })
  host.addEventListener('submit', event => {
    const form = event.target
    const kind = form.dataset.fcForm
    if (!state || !kind) return
    event.preventDefault()
    const fields = new FormData(form)
    const token = target()
    if (kind === 'start') {
      const group = fields.get('group')
      const size = fields.get('size') === 'all' ? 'all' : Number(fields.get('size'))
      if ((group && !token.deck.groups.includes(group)) || !sizes.includes(size)) return
      void change(current => profileChange(current, token, profile => startSession(profile, token.deck,
        { group, size, shuffle: fields.has('shuffle'), hard: fields.has('hard') })), '', '[name="answer"]')
    } else if (kind === 'flip') {
      void draft.then(() => change(current => profileChange(current, token, profile =>
        Object.assign(profile.session, { answer: String(fields.get('answer') ?? '').slice(0,500), revealed: true })),
      '', '[data-fc="Good"]'))
    } else if (kind === 'import') {
      const file = fields.get('json')
      if (!file?.size || file.size > 10_000_000) { failure(new Error('10 MB以下のJSONを選んでください。')); return }
      void file.text().then(value => {
        const parsed = JSON.parse(value)
        return change(current => importFlashcards({ ...parsed, restore: fields.has('restore') }, current, builtin),
          '読み込みました。', '[data-fc-status]')
      }).catch(failure)
    }
  })
  host.addEventListener('click', event => {
    const action = event.target.closest('[data-fc]')?.dataset.fc
    if (!state || !action) return
    const token = target()
    const { deck, mode } = token
    if (action === 'export-deck' || action === 'export-study') {
      const full = action === 'export-study'
      download(full ? { format:'kitsune-flashcards', version:1, deck, study:state.study[deck.id] ?? {} } : deck,
        deck.id + (full ? '-progress' : '') + '.json')
      return
    }
    void change(current => profileChange(current, token, profile => {
      if (action === 'undo') undoGrade(profile)
      else if (action === 'hint') profile.session.hint = !profile.session.hint
      else if (action === 'shuffle') {
        const { index, ids } = profile.session
        profile.session.ids = [...ids.slice(0,index+1), ...shuffleIds(ids.slice(index+1))]
      } else if (!gradeFlashcard(profile, token, action)) throw new Error('この評価は適用できません。')
    }), '', action === 'hint' ? '[data-fc="hint"]' : action === 'undo' ? '[data-fc="Good"]' : '[name="answer"]')
  })
  void flashcardState().then(loaded => { state = loaded; show() }, failure)
}
