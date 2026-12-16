import { escape as e } from './markup.js'
import {
  choukaiLevels, choukaiRoute, choukaiHash, choukaiSelection, indexChoukai, mondaiNames,
  choiceList, gradedQuestion, createChoukaiAudioManager, verifiedInterval, choukaiProgress,
} from './choukai-data.js'
import './choukai.css'

const base = new URL(import.meta.env.BASE_URL, location.href)
const curriculumBase = new URL(
  (import.meta.env.VITE_CHOUKAI_DATA_BASE ?? 'choukai/').replace(/\/?$/, '/'), base,
)
const audioOverride = import.meta.env.VITE_CHOUKAI_AUDIO_BASE
const audio = createChoukaiAudioManager(
  audioOverride || new URL('choukai/audio/', base).href,
  audioOverride ? undefined : (import.meta.env.VITE_CHOUKAI_N1_PAGES_BASE || 'https://phuonganhngh.github.io/kitsune-audio-n1/'),
)
let indexRequest

async function readJson(file, optional = false) {
  const response = await fetch(new URL(file, file === 'lessons.json' ? curriculumBase : new URL('choukai/', base)))
  if (optional && [401, 403, 404].includes(response.status)) return null
  if (!response.ok) throw new Error('Choukai data unavailable')
  return response.json()
}

function loadIndex() {
  return indexRequest ??= Promise.all([
    readJson('audio.json'), readJson('lessons.json', true),
    readJson('alignment.json', true), readJson('correct-audio.json', true),
    readJson('section-starts.json', true),
  ]).then(([catalog, lessons, alignment, correct, sectionStarts]) => {
    lessons ??= { version: 1, groups: [], questions: [] }
    const insertIntervals = (entries, clips, id) => {
      const indexed = new Map(entries.map(item => [item[id], item]))
      for (const clip of clips ?? []) {
        const item = indexed.get(clip[id])
        if (item && clip.timestamp_verification_status === 'verified') {
          const {audio_start, audio_end, audio_file, timestamp_verification_status} = clip
          Object.assign(item, {audio_start, audio_end, audio_file, timestamp_verification_status})
        }
      }
    }
    insertIntervals(lessons.questions, alignment?.clips, 'question_id')
    insertIntervals(lessons.groups ?? [], alignment?.groups, 'question_group_id')
    for (const section of catalog.sections) {
      if (section.mondai !== 4 || section.level !== 'N1') continue
      const name = section.audio_file?.replace(/\.mp3$/, '_correct.mp3')
      section.correct_audio = correct?.files?.find(item => item.file === name && item.verification_status === 'verified')
    }
    const index = indexChoukai(catalog, lessons)
    index.sectionStarts = sectionStarts?.version === 1 && sectionStarts.unit === 'seconds' ? sectionStarts.starts : {}
    return index
  }).catch(error => { indexRequest = undefined; throw error })
}

export function choukaiView(ctx) {
  const links = choukaiLevels.map(level => `<a class="button secondary" href="#choukai/${level.toLowerCase()}"
    ${ctx.level === level ? 'aria-current="page"' : ''}>${level}</a>`).join('')
  const validLevel = choukaiLevels.includes(ctx.level)
  const unlocked = validLevel && ctx.dictionaryUnlocked(ctx.level)
  const unlockHref = ctx.level === 'N1' && ctx.needsUnlock ? '#unlock' : ctx.level === 'N3' ? '#library/n3' : '#settings'
  const body = !validLevel ? '<p>N1 または N3 を選んでください。</p>' : unlocked
    ? '<p role="status">教材を読み込み中…</p>'
    : `<p>聴解を使うには ${ctx.level} の教材を開いてください。</p><a class="button secondary" href="${unlockHref}">教材を開く</a>`
  return `<div class="section-heading"><h1>聴解</h1><nav class="actions" aria-label="聴解のレベル">${links}</nav></div>
    <section class="panel content-panel choukai" ${unlocked ? 'data-choukai' : ''} lang="ja">${body}</section>`
}

const button = (action, label, attributes = '') => `<button type="button" class="button secondary" data-listen="${action}" ${attributes}>${label}</button>`
const option = (value, title, active) => `<option value="${e(value)}" ${value === active ? 'selected' : ''}>${e(title)}</option>`
const select = (key, title, options) => `<label>${title}<select data-field="${key}" ${options ? '' : 'disabled'}>${options}</select></label>`
const dateLabel = date => date ? `${date.slice(0, 4)}年${Number(date.slice(5))}月` : '開催回なし'
const has = value => value != null && (!Array.isArray(value) || value.length > 0) && value !== ''

function content(value) {
  if (!has(value)) return ''
  if (typeof value === 'string') return `<p class="choukai-text">${e(value)}</p>`
  if (Array.isArray(value)) return value.map(content).join('')
  if (value.type === 'table' && Array.isArray(value.rows)) return `<div class="choukai-table"><table>
    ${value.caption ? `<caption>${e(value.caption)}</caption>` : ''}
    ${value.headers?.length ? `<thead><tr>${value.headers.map(cell => `<th scope="col">${content(cell)}</th>`).join('')}</tr></thead>` : ''}
    <tbody>${value.rows.map(row => `<tr>${row.map(cell => `<td>${content(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`
  if (value.type === 'image' && /^source\/[a-z0-9_/-]+\.webp$/i.test(value.src ?? '')) {
    const url = new URL(value.src, curriculumBase).href
    return `<figure><img loading="lazy" src="${e(url)}" alt="${e(value.alt ?? '教材原本')}">
      ${value.caption ? `<figcaption>${e(value.caption)}</figcaption>` : ''}</figure>
      ${value.text ? `<details><summary>文字認識の下書き</summary>${content(value.text)}</details>` : ''}`
  }
  return content(value.text)
}

function filters(state) {
  const exam = select('date', '開催回', state.choices.map(date => option(date, dateLabel(date), state.date)).join(''))
  const type = select('mondai', '問題', mondaiNames[state.level].map((_, i) =>
    option(i + 1, `問題${i + 1}`, state.mondai)).join(''))
  const order = ['year', 'type'].map((key, i) => button(key, ['年度別','問題別'][i], `aria-pressed="${state.order === key}"`)).join('')
  const numbers = state.questions.map(item => option(item.question_number,
    `Q${item.question_label ?? item.question_number}`, state.question?.question_number)).join('')
  const tabs = mondaiNames[state.level].map((name, i) => button(`mondai-${i + 1}`, `問題${i + 1}`,
    `aria-label="問題${i + 1} ${name}" aria-pressed="${state.mondai === i + 1}"`)).join('')
  return `<div class="segments choukai-segments" aria-label="選び方">${order}</div>
    <div class="choukai-filters">${state.order === 'year' ? exam + type : type + exam}${select('question', '設問', numbers)}</div>
    <p class="subtle">${state.level} · ${dateLabel(state.date)}</p>
    <div class="segments choukai-segments choukai-mondai" aria-label="問題の切り替え">${tabs}</div>`
}

function exercise(state, correctOnly, result) {
  const { question, group } = state
  if (correctOnly) return '<p class="subtle">会話練習用です。</p>'
  if (!question) return '<p role="status">教材準備中</p>'
  const choices = choiceList(question)
  const gradeable = gradedQuestion(question)
  const showText = state.mondai < 3
  const integratedListening = state.level === 'N1' && state.mondai === 5
  const script = [group?.script, question.script, group?.translation, question.translation].filter(has)
  const guidance = [group?.explanation, question.explanation, group?.tips, question.tips].filter(has)
  const index = state.questions.indexOf(question)
  const answers = choices.map((item, i) => {
    const tone = result && String(question.correct_answer) === item.id ? ' positive' : result === item.id ? ' negative' : ''
    return `<button type="button" class="button secondary${tone}" data-listen="answer" data-choice="${e(item.id)}"
      ${result || !gradeable ? 'disabled' : ''}>${i + 1}${showText ? '　' + e(item.text) : ''}</button>`
  }).join('')
  const feedback = result ? `<p class="drill-feedback" role="status">${result === String(question.correct_answer) ? '正解' : '不正解'}</p>` : ''
  const guidanceTitle = integratedListening && !script.length ? 'スクリプト・解説' : '解説・コツ'
  const showMissingPanels = state.level !== 'N1' || showText
  const panels = [['スクリプト', script], [guidanceTitle, guidance]].map(([title, blocks]) =>
    blocks.length ? `<details><summary>${title}</summary>${content(blocks)}</details>` :
      showMissingPanels ? `<button type="button" class="button secondary" disabled>${title} · 教材準備中</button>` : '').join('')
  const prompt = showText || integratedListening ? content(question.question_text) : ''
  return `${content(group?.references)}${content(question.references)}${prompt}
    ${choices.length && (gradeable || !showText) ? `<div class="choukai-options" aria-label="選択肢">${answers}</div>` : ''}
    ${gradeable ? feedback : '<p role="status">教材準備中</p>'}
    ${result ? `<div class="choukai-review">${panels}</div>` : ''}
    <div class="actions choukai-actions">${button('prev', '前の設問', index > 0 ? '' : 'disabled')}
      ${button('next', '次の設問', index < state.questions.length - 1 ? '' : 'disabled')}
      ${button('retry', 'もう一度', result ? '' : 'disabled')}</div>`
}

export function mountChoukai(host, ctx, saveAnswer) {
  const controller = new AbortController()
  const { signal } = controller
  let state, player, audioStatus, interval, stop, drill, sectionStarts
  let result = '', correctOnly = false, pending = false
  const go = change => { location.hash = choukaiHash({ ...state, question: 1, ...change }) }
  const paint = () => { drill.innerHTML = exercise(state, correctOnly, result) }

  function showAudio() {
    stop = undefined
    const source = audio(state.section, state.group, state.question, correctOnly)
    interval = !correctOnly && source ? verifiedInterval(state.question, state.group, source.file) : undefined
    const panel = host.querySelector('[data-choukai-player]')
    if (!source) {
      panel.innerHTML = '<p role="status">音声準備中</p>'
      player = undefined
      return
    }
    panel.innerHTML = `<audio controls preload="metadata" aria-label="聴解の音声"></audio>
      <p data-audio-status role="status">音声を読み込み中…</p><div class="actions">
      ${interval ? button('replay', '設問を聞き直す', 'disabled') : ''}
      ${correctOnly ? '<label><input type="checkbox" data-field="loop"> 繰り返す</label>' : ''}</div>`
    const media = player = panel.querySelector('audio')
    const status = audioStatus = panel.querySelector('[data-audio-status]')
    const replay = panel.querySelector('[data-listen="replay"]')
    const start = sectionStarts?.[source.file]
    let initialSeekPending = Number.isFinite(start) && start > 0
    let initialSeekRequested = false
    function seekInitial() {
      if (!initialSeekPending || media.readyState < 1 || media.seeking) return
      if (start >= media.duration) {
        initialSeekPending = false
        status.textContent = '音声の開始位置を確認できません。'
        return
      }
      if (Math.abs(media.currentTime - start) <= 0.1) {
        initialSeekPending = false
        return
      }
      initialSeekRequested = true
      media.currentTime = start
    }
    media.addEventListener('seeked', () => {
      if (initialSeekRequested && Math.abs(media.currentTime - start) <= 0.1) initialSeekPending = false
    }, { signal })
    media.addEventListener('choukai-replay', () => { initialSeekPending = false }, { signal })
    media.addEventListener('play', seekInitial, { signal })
    media.addEventListener('canplay', seekInitial, { signal })
    media.addEventListener('loadedmetadata', () => {
      status.textContent = ''
      seekInitial()
      if (replay) {
        replay.disabled = interval.end > media.duration + 0.05
        if (replay.disabled) status.textContent = '設問の再生位置を確認できません。'
      }
    }, { signal })
    media.addEventListener('error', () => {
      status.textContent = '音声を読み込めません。'
      if (replay) replay.disabled = true
    }, { signal })
    media.addEventListener('timeupdate', () => {
      if (stop !== undefined && media.currentTime >= stop) {
        stop = undefined
        media.pause()
      }
    }, { signal })
    media.src = source.url
  }

  function render() {
    const number = state.question ? ` · Q${state.question.question_label ?? state.question.question_number}` : ''
    const variants = state.level === 'N1' && state.mondai === 4
    host.innerHTML = `${filters(state)}<h2>${mondaiNames[state.level][state.mondai - 1]}${e(number)}</h2>
      ${variants ? `<div class="segments choukai-segments" aria-label="音声の種類">${button('normal', '通常音声', 'aria-pressed="true"')}
        ${button('correct', '正解のみ', 'aria-pressed="false"')}</div>` : ''}
      <div data-choukai-player class="choukai-player"></div>
      ${state.section?.verification_status === 'needs_review' ? '<p class="subtle">音声の区切りに要確認箇所があります。</p>' : ''}
      <div data-choukai-exercise></div>`
    drill = host.querySelector('[data-choukai-exercise]')
    showAudio()
    paint()
  }

  host.addEventListener('change', event => {
    const key = event.target.dataset.field
    if (!state || !key) return
    if (key === 'loop') { if (player) player.loop = event.target.checked; return }
    go({[key]: key === 'date' ? event.target.value : Number(event.target.value)})
  }, { signal })

  host.addEventListener('click', async event => {
    const element = event.target.closest('[data-listen]')
    const action = element?.dataset.listen
    if (!state || !action || element.disabled) return
    if (action === 'year' || action === 'type') return go({order: action, question: state.question?.question_number ?? 1})
    if (action.startsWith('mondai-')) return go({mondai: Number(action.slice(-1))})
    if (action === 'prev' || action === 'next') {
      return go({question: state.questions[state.questions.indexOf(state.question) + (action === 'next' ? 1 : -1)].question_number})
    }
    if (action === 'correct' || action === 'normal') {
      const next = action === 'correct'
      if (next === correctOnly) return
      player?.pause()
      correctOnly = next
      host.querySelector('[data-listen="normal"]').setAttribute('aria-pressed', String(!next))
      host.querySelector('[data-listen="correct"]').setAttribute('aria-pressed', String(next))
      showAudio()
      paint()
      return
    }
    if (action === 'replay' && player && interval && interval.end <= player.duration + 0.05) {
      stop = interval.end
      player.dispatchEvent(new Event('choukai-replay'))
      player.currentTime = interval.start
      try { await player.play() } catch { audioStatus.textContent = '再生できませんでした。' }
      return
    }
    if (action === 'retry') { if (!pending) { result = ''; paint() }; return }
    if (action !== 'answer' || pending || result || correctOnly || !gradedQuestion(state.question)) return
    const choice = element.dataset.choice
    if (!choiceList(state.question).some(item => item.id === choice)) return
    result = choice
    pending = true
    paint()
    try { await saveAnswer(state.question, choice) }
    catch {
      if (!signal.aborted) {
        result = ''
        paint()
        drill.insertAdjacentHTML('beforeend', '<p role="status">記録を保存できませんでした。もう一度選んでください。</p>')
      }
    } finally { pending = false }
  }, { signal })

  void loadIndex().then(index => {
    if (signal.aborted) return
    sectionStarts = index.sectionStarts
    state = choukaiSelection(index, ctx.level, choukaiRoute(ctx.hash))
    const last = choukaiProgress(ctx.data.events, ctx.level).latest.get(state.question?.question_id)
    if (gradedQuestion(state.question) && choiceList(state.question).some(item => item.id === last?.choice)) result = last.choice
    render()
  }, () => {
    if (!signal.aborted) host.innerHTML = '<p role="status">教材を読み込めませんでした。</p>'
  })
  return () => { controller.abort(); player?.pause() }
}
