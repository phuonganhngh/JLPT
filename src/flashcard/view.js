import './view.css'
import { interviewId, interviewTitle, renderInterview, editInterview, showInterviewDetail, handleInterviewAudio, stopInterviewSpeech } from './interview-view.js'
import { createEmptyCard, Rating } from 'ts-fsrs'
import { cardKey, schedule } from '../model.js'
import { escape as e } from '../markup.js'
import { flashcardState } from '../storage.js'
import builtin from './marketing-interview-v2.json' with { type: 'json' }
import { activeDirection, deckSummary, direction, gradeFlashcard, importFlashcards, modes, sessionCandidates, shuffleIds, sizes, startSession, undoGrade } from './study.js'

const languages = { japanese: 'ja', english: 'en', vietnamese: 'vi' }
const modeLabels = { 'en-jp': 'EN → JP', 'vi-jp': 'VN → JP', 'jp-en': 'JP → EN' }
const formatTime = value => new Intl.DateTimeFormat('ja-JP', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
const normalize = value => value.normalize('NFKC').toLocaleLowerCase().trim().replace(/\s+/gu, ' ')
const option = (key, label, selected) => `<option value="${e(key)}"${String(key) === String(selected) ? ' selected' : ''}>${e(label)}</option>`
const button = (name, label, style = 'secondary', attributes = '') => `<button type="button" class="button ${style}" data-fc="${name}" ${attributes}>${label}</button>`
const deckOptions = state => [option(builtin.id,'面接 01 · 語彙暗記',state.active || builtin.id),option(interviewId,interviewTitle,state.active),...Object.values(state.decks).map(item=>option(item.id,item.title,state.active))].join('')
const deckFor = state => state.decks[state.active] ?? builtin
const modeFor = state => Object.hasOwn(modes, state.mode) ? state.mode : 'en-jp'
const sessionSettings = { group: '', size: 10, shuffle: false, hard: false }

const ratingOptions = [
  ['Again', '忘れた', '思い出せなかった、または答えを間違えた', '<path d="M3 10a9 9 0 1 1 1.8 7M3 4v6h6"/>'],
  ['Hard', '難しい', '正解できたが、思い出すのに時間がかかった', '<path d="M12 18V5a3 3 0 0 0-6-.5 4 4 0 0 0-2 7 4 4 0 0 0 2 6.5 3 3 0 0 0 6 0Zm0 0a3 3 0 0 0 6 0 4 4 0 0 0 2-6.5 4 4 0 0 0-2-7 3 3 0 0 0-6 .5M7 9a3 3 0 0 1 3 3m7-3a3 3 0 0 0-3 3"/>'],
  ['Good', '覚えた', '自力で思い出して正解できた', '<path d="m5 12 4 4L19 6"/>'],
  ['Easy', '簡単', 'すぐに迷わず思い出せた', '<path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"/>'],
]
const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
const faceFocus = '[data-fc="face"]'
const relative = new Intl.RelativeTimeFormat('ja', { numeric: 'always' })
const dueIn = (due, now) => {
  const minutes = Math.max(1, Math.ceil((+due - +now) / 60_000))
  if (minutes < 60) return relative.format(minutes, 'minute')
  if (minutes < 1440) return relative.format(Math.ceil(minutes / 60), 'hour')
  return relative.format(Math.ceil(minutes / 1440), 'day')
}

function ratingView(card, profile) {
  const now = new Date()
  const previous = profile.cards[cardKey(card.id, 'recognition')] ?? createEmptyCard(now)
  const forecast = schedule.repeat(previous, now)
  return `<section class="fc-rating" aria-labelledby="fc-rating-title">
    <h2 id="fc-rating-title">どのくらい覚えていますか？</h2>
    <div class="fc-rating-grid">${ratingOptions.map(([rating, ja, description, drawing], index) => {
      const due = forecast[Rating[rating]].card.due
      return `<button type="button" class="fc-rate fc-rate-${rating.toLowerCase()}" data-fc="${rating}"
        aria-keyshortcuts="${index + 1}" aria-description="${e(description)}" title="${e(description)}">
        <span class="fc-rate-top">${icon(drawing)}<span lang="en">${rating}</span><kbd aria-hidden="true">${index + 1}</kbd></span>
        <strong lang="ja">${ja}</strong>
        ${profile.session?.settings?.custom && profile.session.settings.reschedule === false ? '<span class="fc-rate-due">練習のみ</span>' : `<span class="fc-rate-due"><span>次回</span> <time datetime="${due.toISOString()}" title="${formatTime(due)}" lang="ja">${dueIn(due, now)}</time></span>`}
      </button>`
    }).join('')}</div>
  </section>`
}

// The approved mnemonic is shared by the two standalone cards in the built-in deck.
const strategyMnemonicIds = new Set(['japanese-marketing-interview-v2-01-06', 'japanese-marketing-interview-v2-01-07'])
const strategyMnemonicSteps = [
  ['目標', 'Mục tiêu', 'goal'],
  ['立案', 'Lập kế hoạch', 'planning'],
  ['施策', 'Biện pháp', 'measure'],
  ['実行', 'Thực thi', 'execution'],
]

const decisionMnemonicIds = new Set(['japanese-marketing-interview-v2-05-07', 'japanese-marketing-interview-v2-06-03'])
const decisionMnemonicSteps = [
  ['考慮', 'Tính đến yếu tố', 'planning'],
  ['検討', 'Xem xét phương án', 'measure'],
  ['決定', 'Quyết định', 'execution'],
]

function strategyMnemonic(card) {
  const decision = decisionMnemonicIds.has(card.id)
  if (!decision && !strategyMnemonicIds.has(card.id)) return ''
  const steps = decision ? decisionMnemonicSteps : strategyMnemonicSteps
  return `<span class="fc-mnemonic" lang="ja"><span class="fc-mnemonic-title">覚え方</span>
    <span class="fc-mnemonic-flow${decision ? ' fc-mnemonic-three' : ''}">${steps.map(([jp, vi, kind], index) =>
      `${index ? '<span class="fc-mnemonic-arrow" aria-hidden="true">→</span>' : ''}<span class="fc-mnemonic-step fc-mnemonic-${kind}${jp === card.japanese ? ' fc-mnemonic-current' : ''}"><strong>${jp}</strong><span lang="vi">${vi}</span></span>`
     ).join('')}</span>${decision ? '<span class="fc-mnemonic-example"><span lang="ja">予算を考慮して、新しい施策を検討する。</span><span lang="vi">Tính đến ngân sách để xem xét biện pháp mới.</span></span>' : ''}</span>`
}

const acquisitionMnemonicIds = new Set([
  'japanese-marketing-interview-v2-04-01', 'japanese-marketing-interview-v2-05-09',
  'japanese-marketing-interview-v2-08-02', 'japanese-marketing-interview-v2-08-10',
  'japanese-marketing-interview-v2-09-02', 'japanese-marketing-interview-v2-09-19',
])

function acquisitionMnemonic(card) {
  if (!acquisitionMnemonicIds.has(card.id)) return ''
  return `<span class="fc-mnemonic fc-acquisition"><span class="fc-mnemonic-title">覚え方</span>
    <svg viewBox="0 0 360 140" width="100%" role="img" aria-label="獲得 Acquire / Obtain — Giành được; 顧客獲得 Thu hút khách hàng; 需要獲得 Nắm bắt nhu cầu; 資格獲得 Đạt được chứng chỉ; 利益獲得 Thu được lợi nhuận">
      <g stroke="#a6a39a" stroke-width="1" fill="none"><path d="M122 26 L139 70 L122 114 M238 26 L221 70 L238 114"/></g>
      <g fill="#e7edf5" stroke="#c9d4e2"><rect x="2" y="5" width="120" height="42" rx="7"/><rect x="2" y="93" width="120" height="42" rx="7"/><rect x="238" y="5" width="120" height="42" rx="7"/><rect x="238" y="93" width="120" height="42" rx="7"/></g>
      <g text-anchor="middle" fill="#334f78" font-size="12" font-weight="600"><text x="62" y="22">顧客獲得</text><text x="62" y="110">資格獲得</text><text x="298" y="22">需要獲得</text><text x="298" y="110">利益獲得</text></g>
      <g text-anchor="middle" fill="#334f78" font-size="10"><text x="62" y="37">Thu hút khách hàng</text><text x="62" y="125">Đạt được chứng chỉ</text><text x="298" y="37">Nắm bắt nhu cầu</text><text x="298" y="125">Thu được lợi nhuận</text></g>
      <rect x="139" y="42" width="82" height="56" rx="8" fill="#e7edde" stroke="#b8c9ab"/>
      <g text-anchor="middle" fill="#426445"><text x="180" y="59" font-size="15" font-weight="700">獲得</text><text x="180" y="74" font-size="9.5">Acquire / Obtain</text><text x="180" y="88" font-size="11">Giành được</text></g>
    </svg>
    <span class="fc-acquisition-examples"><span>顧客獲得 <span lang="en">Customer acquisition</span></span><span>需要の獲得 <span lang="en">Demand capture</span></span><span>再生回数を獲得する <span lang="en">Gain video views</span></span></span></span>`
}

function cardView(card, profile, mode, typing) {
  const session = profile.session
  const [front, back] = modes[mode]
  const flipped = session.revealed
  const face = flipped ? back : front
  const match = session.answer && [card[back], back === 'japanese' ? card.hiragana : ''].filter(Boolean)
    .some(word => normalize(word) === normalize(session.answer))
  const answerFields = [
    ['日本語','japanese','ja'], ['読み方','hiragana','ja'], ['英語','english','en'], ['ベトナム語','vietnamese','vi'],
    ['漢越音','hanViet','vi'], ['連語','collocation','ja'],
  ].filter(([, key]) => key !== face && card[key] && card[key] !== '—')
  return `<article class="fc-card">
    <button type="button" class="fc-face ${flipped ? 'fc-face-back' : ''}" data-fc="face"
      aria-label="${flipped ? '表に戻す' : '答えを見る'}" aria-describedby="fc-card-content">
      <span class="fc-face-label">${flipped ? '裏面 · 答え' : '表面 · 問題'}</span>
      <span id="fc-card-content" class="fc-face-body">
        <strong class="fc-term" lang="${languages[face]}">${e(card[face])}</strong>
        ${flipped ? `<span class="fc-back-fields">${answerFields.map(([label,key,lang]) =>
          `<span><small>${label}</small><span lang="${lang}">${e(card[key])}</span></span>`).join('')}</span>${strategyMnemonic(card)}${acquisitionMnemonic(card)}`
          : session.hint ? `<span class="fc-hint">ヒント · <span lang="${languages[back]}">${e([...card[back]][0])}…</span></span>` : ''}
      </span>
      <span class="fc-face-action">${icon('<path d="M3 8h16m-4-4 4 4-4 4m6 4H5m4-4-4 4 4 4"/>')}
        ${flipped ? '表に戻す' : 'タップして答えを見る'}</span>
    </button>
    ${flipped ? ratingView(card, profile) : ''}
    <div class="fc-learning-controls" aria-label="学習操作">
      ${button('hint','ヒント', `secondary${session.hint ? ' fc-selected' : ''}`, `aria-pressed="${session.hint}"${flipped ? ' disabled' : ''}`)}
      ${button('face',flipped ? '表に戻す' : 'カードをめくる')}
      ${button('undo','取り消す', 'secondary', profile.undo ? '' : 'disabled')}
      ${button('shuffle','シャッフル', 'secondary', session.ids.length - session.index < 3 ? 'disabled' : '')}
      ${flipped ? '' : button('typing', typing ? '入力を閉じる' : '答えを入力', 'secondary', `aria-expanded="${typing}" aria-controls="fc-answer-input"`)}
    </div>
    ${flipped && session.answer ? `<p class="fc-answer-note" lang="ja">${match ? '解答例と一致' : '解答例と比べてみましょう'} · <span lang="${languages[back]}">${e(session.answer)}</span></p>` : ''}
    ${!flipped ? `<div id="fc-answer-input" ${typing ? '' : 'hidden'}><form data-fc-form="flip" class="fc-input">
      <label>答え <input type="text" maxlength="500" name="answer" value="${e(session.answer)}" lang="${languages[back]}" autocomplete="off"></label>
      <button class="button secondary" type="submit">答えを見る</button>
    </form></div>` : ''}
  </article>`
}

function customStudyForm(deck, settings) {
  return `<details class="fc-custom"><summary>カスタム学習</summary>
    <form data-fc-form="custom" class="fc-custom-form">
      <div class="fc-custom-picker">
        <label>テーマ <select name="group">${option('','すべて',settings.group)}${deck.groups.map(group => option(group,group,settings.group)).join('')}</select></label>
        <label>枚数 <input type="number" name="size" min="1" max="${deck.cards.length}" value="${deck.cards.length}" required></label>
      </div>
      <div class="fc-custom-options"><label><input type="checkbox" name="hard"> 苦手カードのみ</label>
      <label><input type="checkbox" name="shuffle"> シャッフル</label></div>
      <label class="fc-custom-reschedule"><span>復習スケジュールを更新<small>FSRSに学習結果を反映</small></span><input type="checkbox" role="switch" name="reschedule" checked></label>
      <button type="submit" class="button secondary fc-custom-start">追加学習を始める（${deck.cards.length}枚）</button>
      <small class="fc-custom-note">復習期限の早いカードを優先します。</small>
    </form></details>`
}

function settingsView(deck, settings, active) {
  return `<section id="fc-settings" class="panel content-panel fc-settings">
    <form data-fc-form="start"><h2>セッション設定</h2><div class="fc-picker">
      <label>テーマ <select name="group">${option('','すべて',settings.group)}${deck.groups.map(group => option(group,group,settings.group)).join('')}</select></label>
      <label>枚数 <select name="size">${sizes.map(size => option(size,size === 'all' ? 'すべて' : size,sizes.includes(settings.size) ? settings.size : 'all')).join('')}</select></label></div>
      <div class="actions"><label><input type="checkbox" name="shuffle" ${settings.shuffle ? 'checked' : ''}> シャッフル</label>
      <label><input type="checkbox" name="hard" ${settings.hard ? 'checked' : ''}> 苦手カードのみ</label>
      <button type="submit" class="button primary">${active ? '新しいセッション' : '学習を始める'}</button></div>
    </form>
    ${customStudyForm(deck, settings)}
    <details><summary>インポート・エクスポート</summary>
      <div class="actions">${button('export-deck','デッキを書き出す')}${button('export-study','デッキと進捗を書き出す')}</div>
      <form data-fc-form="import"><label>JSON <input type="file" name="json" accept="application/json,.json" required></label>
      <label><input type="checkbox" name="restore"> 同じデッキの進捗をバックアップで上書きする</label>
      <button class="button secondary" type="submit">読み込む</button></form>
    </details></section>`
}

function view(state, message, { settingsOpen, typing }) {
  if (state.active === interviewId) return renderInterview(state, deckOptions(state))
  const deck = deckFor(state)
  const mode = modeFor(state)
  const profile = direction(state, deck.id, mode)
  const summary = deckSummary(profile, deck)
  const session = profile.session
  const settings = session?.settings ?? sessionSettings
  const card = deck.cards.find(card => card.id === session?.ids[session.index])
  const now = new Date()
  const normalSettings = { group: settings.group, size: settings.size, shuffle: settings.shuffle, hard: settings.hard }
  const available = sessionCandidates(profile, deck, normalSettings, now).length
  const count = Math.min(available, normalSettings.size === 'all' ? available : normalSettings.size)
  const nextDue = Object.values(profile.cards).map(card => +new Date(card.due)).filter(time => time > +now).sort((a,b) => a-b)[0]
  const total = session?.ids.length ?? 0
  const answered = session?.index ?? 0
  return `<header class="fc-header">
    <div class="fc-title"><h1>フラッシュカード</h1>
      <select data-fc-choice="deck" aria-label="デッキ">${deckOptions(state)}</select></div>
    <div class="fc-header-actions"><span class="fc-topic" title="テーマ">${e(settings.group || '全テーマ')}</span>
      <select data-fc-choice="mode" aria-label="学習方向">${Object.entries(modeLabels).map(([id,label]) => option(id,label,mode)).join('')}</select>
      ${button('settings','設定', 'secondary', `aria-expanded="${settingsOpen}" aria-controls="fc-settings"`)}
    </div></header>
    <div ${settingsOpen ? '' : 'hidden'}>${settingsView(deck, settings, Boolean(card))}</div>
    <dl class="fc-stats" aria-label="定着状況">${[['新規',summary.new],['学習中',summary.learning],['復習',summary.review],
      ['定着',`${summary.completed}/${deck.cards.length}`],['期限到来',summary.due]]
      .map(([label,n]) => `<div><dt>${label}</dt><dd>${n}</dd></div>`).join('')}</dl>
    <section class="fc-progress" aria-label="セッション進捗">
      <p>今回 ${answered} / ${total} 枚${!card && total ? ' · セッション完了' : ''}</p>
      <progress value="${answered}" max="${total || 1}" aria-label="セッション進捗"></progress>
    </section>
    ${card ? cardView(card, profile, mode, typing) : `<div class="panel fc-ready">
      <p class="fc-ready-title">${count ? count + '枚のカードを学習できます' : '現在、条件に合う学習可能なカードはありません。'}</p>
      ${!count && summary.due ? '<p class="fc-ready-note">期限到来のカードがあります。テーマ・苦手カードの設定を確認してください。</p>' : ''}
      ${summary.completed === deck.cards.length ? '<p>デッキの全カードが定着しました。</p>' : ''}
      ${nextDue ? `<p class="fc-ready-note">次の復習予定 ${formatTime(nextDue)}</p>` : ''}
      ${button('start', count ? `学習を始める（${count}枚）` : '学習を始める','primary fc-normal-start')}
      ${customStudyForm(deck, settings)}
      ${profile.undo ? button('undo','取り消す') : ''}
    </div>`}
    <p role="status" data-fc-status tabindex="-1">${e(message)}</p>`
}

function download(value, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  Object.assign(link, { href: url, download: filename })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

let shortcuts

export function mountFlashcard(host) {
  if (!host) return
  stopInterviewSpeech()
  shortcuts?.abort()
  shortcuts = new AbortController()
  let state
  let queue = Promise.resolve()
  let ratingPending = false
  const ui = { settingsOpen: false, typing: false }

  const show = (message = '', focus) => {
    if (!host.isConnected) return
    host.innerHTML = view(state, message, ui)
    if (focus) (host.querySelector(focus) ?? host.querySelector('[data-fc="start"]'))?.focus({ preventScroll: true })
  }
  const failure = error => {
    if (host.isConnected) {
      const status = host.querySelector('[data-fc-status]')
      if (status) status.textContent = error.message || '保存できませんでした。'
    }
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
  const start = (token, settings) => {
    void change(current => profileChange(current, token, profile => {
      startSession(profile, token.deck, settings)
      ui.settingsOpen = false
    }), '', faceFocus)
  }
  const rate = rating => {
    if (ratingPending) return
    const token = target()
    if (!direction(state, token.deck.id, token.mode).session?.revealed) return
    ratingPending = true
    const buttons = [...host.querySelectorAll('.fc-rate')]
    for (const control of buttons) control.disabled = true
    void change(current => profileChange(current, token, profile => {
      if (!gradeFlashcard(profile, token, rating)) throw new Error('この評価は適用できません。')
    }), '', faceFocus).finally(() => {
      ratingPending = false
      for (const control of buttons) control.disabled = false
    })
  }
  document.addEventListener('keydown', event => {
    if (!host.isConnected || !state || event.defaultPrevented || event.repeat || event.isComposing
      || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
      || event.target.closest?.('input, textarea, select, [contenteditable], [role="textbox"]')
      || document.querySelector('dialog[open]') || !/^[1-4]$/.test(event.key)
      || !host.querySelector('.fc-rating')) return
    event.preventDefault()
    rate(ratingOptions[Number(event.key) - 1][0])
  }, { signal: shortcuts.signal })

  host.addEventListener('input', event => {
    if (!state) return
    const custom = event.target.closest('[data-fc-form="custom"]')
    if (custom) {
      const size = custom.elements.namedItem('size')
      const submit = custom.querySelector('button[type="submit"]')
      submit.textContent = '追加学習を始める（' + size.value + '枚）'
      const hint = custom.querySelector('.fc-custom-reschedule small')
      hint.textContent = custom.elements.namedItem('reschedule').checked ? 'FSRSに学習結果を反映' : '復習予定を変更しない'
      return
    }
    if (event.target.name !== 'answer') return
    const value = event.target.value
    const token = target()
    void change(current => profileChange(current, token, profile => { profile.session.answer = value }), '', '', false)
  })
  host.addEventListener('change', event => {
    if (!state) return
    if (state.active === interviewId && event.target.matches('[data-iv-unit], [data-iv-lang]')) {
      stopInterviewSpeech()
      const field = event.target.matches('[data-iv-unit]') ? 'unit' : 'lang'
      const value = field === 'unit' ? event.target.value : event.target.checked ? 'en' : 'off'
      void change(current => editInterview(current,field,value))
      return
    }
    if (!event.target.dataset.fcChoice) return
    if (event.target.dataset.fcChoice === 'deck') stopInterviewSpeech()
    const { value, dataset } = event.target
    void change(current => {
      if (dataset.fcChoice === 'deck' && (value === builtin.id || value === interviewId || Object.hasOwn(current.decks,value))) current.active = value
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
    if (kind === 'start' || kind === 'custom') {
      const group = fields.get('group')
      const size = fields.get('size') === 'all' ? 'all' : Number(fields.get('size'))
      if ((group && !token.deck.groups.includes(group)) || (kind === 'custom' ? !Number.isInteger(size) || size < 1 || size > token.deck.cards.length : !sizes.includes(size))) return
      start(token, { group, size, shuffle: fields.has('shuffle'), hard: fields.has('hard'), ...(kind === 'custom' ? { custom: true, reschedule: fields.has('reschedule') } : {}) })
    } else if (kind === 'flip') {
      void change(current => profileChange(current, token, profile => {
        Object.assign(profile.session, { answer: String(fields.get('answer') ?? '').slice(0,500), revealed: true })
      }), '', faceFocus)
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
    if (state?.active === interviewId) {
      const audio = event.target.closest('[data-iv-audio]')
      if (audio) { handleInterviewAudio(audio); return }
      const iv = event.target.closest('[data-iv-field], [data-iv-detail]')
      if (!iv) return
      if (iv.hasAttribute('data-iv-detail')) showInterviewDetail(host,state,Number(iv.dataset.ivDetail),iv)
      else { stopInterviewSpeech(); void change(current => editInterview(current,iv.dataset.ivField,iv.dataset.ivValue)) }
      return
    }
    const control = event.target.closest('[data-fc]')
    const action = control?.dataset.fc
    if (!state || !action) return
    if (action === 'settings') {
      ui.settingsOpen = !ui.settingsOpen
      control.setAttribute('aria-expanded', String(ui.settingsOpen))
      host.querySelector('#fc-settings').parentElement.hidden = !ui.settingsOpen
      return
    }
    if (action === 'typing') {
      void queue.then(() => {
        const toggle = host.querySelector('[data-fc="typing"]')
        if (!toggle || !host.isConnected) return
        ui.typing = !ui.typing
        toggle.setAttribute('aria-expanded', String(ui.typing))
        toggle.textContent = ui.typing ? '入力を閉じる' : '答えを入力'
        const panel = host.querySelector('#fc-answer-input')
        panel.hidden = !ui.typing
        if (ui.typing) panel.querySelector('input').focus()
      })
      return
    }
    if (control.classList.contains('fc-rate')) { rate(action); return }
    const token = target()
    const { deck, mode } = token
    if (action === 'export-deck' || action === 'export-study') {
      const full = action === 'export-study'
      download(full ? { format:'kitsune-flashcards', version:1, deck, study:state.study[deck.id] ?? {} } : deck,
        deck.id + (full ? '-progress' : '') + '.json')
      return
    }
    const session = direction(state, deck.id, mode).session
    if (action === 'start') { const { group, size, shuffle, hard } = session?.settings ?? sessionSettings; start(token, { group, size, shuffle, hard }); return }
    const updating = change(current => profileChange(current, token, profile => {
      if (action === 'undo') undoGrade(profile)
      else if (action === 'face') profile.session.revealed = !profile.session.revealed
      else if (action === 'hint') profile.session.hint = !profile.session.hint
      else if (action === 'shuffle') {
        const { index, ids } = profile.session
        profile.session.ids = [...ids.slice(0,index+1), ...shuffleIds(ids.slice(index+1))]
      }
    }), '', action === 'hint' ? '[data-fc="hint"]' : faceFocus, action !== 'shuffle')
    if (action === 'shuffle') void updating.then(() => {
      const status = host.querySelector('[data-fc-status]')
      if (host.isConnected && status && !status.textContent) status.textContent = '残りのカードをシャッフルしました。'
    })
  })
  void flashcardState().then(loaded => {
    state = loaded
    const { deck, mode } = target()
    ui.typing = Boolean(direction(state, deck.id, mode).session?.answer)
    show()
  }, failure)
}
