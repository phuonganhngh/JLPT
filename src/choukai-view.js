import { escape as e } from './markup.js'
import {
  choukaiLevels, choukaiRoute, choukaiHash, choukaiSelection, indexChoukai, mondaiNames,
  choiceList, gradedQuestion, hasPrintedChoices, createChoukaiAudioManager, verifiedInterval, choukaiProgress,
} from './choukai-data.js'
import './choukai.css'
import './choukai-explanation.css'
import explanations from './choukai-explanations.json'
import { answerExplanation, explanationFor, bindExplanationControls, correctOnlyExplanation } from './choukai-explanation.js'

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

function content(value, originalOnly = false) {
  if (!has(value)) return ''
  if (typeof value === 'string') return `<p class="choukai-text">${e(value)}</p>`
  if (Array.isArray(value)) return value.map(item => content(item, originalOnly)).join('')
  if (value.type === 'table' && Array.isArray(value.rows)) return `<div class="choukai-table"><table>
    ${value.caption ? `<caption>${e(value.caption)}</caption>` : ''}
    ${value.headers?.length ? `<thead><tr>${value.headers.map(cell => `<th scope="col">${content(cell)}</th>`).join('')}</tr></thead>` : ''}
    <tbody>${value.rows.map(row => `<tr>${row.map(cell => `<td>${content(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`
  if (value.type === 'image' && /^source\/[a-z0-9_/-]+\.webp$/i.test(value.src ?? '')) {
    const url = new URL(value.src, curriculumBase).href
    return `<figure><img loading="lazy" src="${e(url)}" alt="${e(value.alt ?? '教材原本')}">
      ${value.caption ? `<figcaption>${e(value.caption)}</figcaption>` : ''}</figure>
      ${value.text && !originalOnly ? `<details><summary>文字認識の下書き</summary>${content(value.text)}</details>` : ''}`
  }
  return content(value.text)
}

const fullExam = state => state.level === 'N1' && state.mondai === 4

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
    <div class="choukai-filters">${state.order === 'year' ? exam + type : type + exam}${fullExam(state) ? '' : select('question', '設問', numbers)}</div>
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
  const printedChoices = hasPrintedChoices(question)
  const integratedListening = state.level === 'N1' && state.mondai === 5
  const script = [group?.script, question.script, group?.translation, question.translation].filter(has)
  const guidance = [group?.explanation, question.explanation, group?.tips, question.tips].filter(has)
  const index = state.questions.indexOf(question)
  const answers = choices.map((item, i) => {
    const tone = result && String(question.correct_answer) === item.id ? ' positive' : result === item.id ? ' negative' : ''
    return `<button type="button" class="button secondary${tone}" data-listen="answer" data-choice="${e(item.id)}"
      ${tone ? `aria-label="${i + 1} ${tone === ' positive' ? '正解' : '不正解'}"` : ''}
      ${result || !gradeable ? 'disabled' : ''}>${i + 1}${showText && !printedChoices ? '　' + e(item.text) : ''}</button>`
  }).join('')
  const guidanceTitle = integratedListening && !script.length ? 'スクリプト・解説' : '解説・コツ'
  const showMissingPanels = state.level !== 'N1' || showText
  const panels = [['スクリプト', script], [guidanceTitle, guidance]].map(([title, blocks]) =>
    blocks.length ? `<details><summary>${title}</summary>${content(blocks)}</details>` :
      showMissingPanels && !(title === guidanceTitle && explanationFor(explanations, question)) ? `<button type="button" class="button secondary" disabled>${title} · 教材準備中</button>` : '').join('')
  const prompt = showText || integratedListening ? content(question.question_text) : ''
  return `${content(group?.references)}${content(question.references)}${prompt}
    ${choices.length && (gradeable || !showText) ? `<div class="choukai-options" aria-label="選択肢">${answers}</div>` : ''}
    ${gradeable ? '' : '<p role="status">教材準備中</p>'}
    ${result ? `<div class="choukai-review">${panels}${answerExplanation(explanations, question, true)}</div>` : ''}
    <div class="actions choukai-actions">${button('prev', '前の設問', index > 0 ? '' : 'disabled')}
      ${button('next', '次の設問', index < state.questions.length - 1 ? '' : 'disabled')}
      ${button('retry', 'もう一度', result ? '' : 'disabled')}</div>`
}

function fullExercise(state, correctOnly, answers, submitted, pending) {
  if (correctOnly) {
    const scripts = content(state.questions.map(q => q.script), true)
    const available = state.questions.some(q => explanationFor(explanations, q))
    const review = available ? `<h3 class="ce-review-title">聴解解説</h3>
      <div class="ce-result-nav ce-review-nav"><div class="ce-marks" role="tablist" aria-label="解説する設問">${state.questions.map((q,i) => `<button type="button" role="tab" id="ce-m4-tab-${i}" aria-controls="ce-m4-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" class="button secondary ce-mark" data-ce-pick="${i}" aria-pressed="${i===0}"><span>${e(q.question_label ?? q.question_number)}番</span></button>`).join('')}</div></div>
      <div class="choukai-review ce-question-reviews">${state.questions.map((q,i) => `<section role="tabpanel" id="ce-m4-panel-${i}" aria-labelledby="ce-m4-tab-${i}" data-ce-review-index="${i}" ${i?'hidden':''}>${correctOnlyExplanation(explanations,q)}</section>`).join('')}</div>` : ''
    return `<p class="subtle">会話練習用です。</p><h3>スクリプト</h3>
      ${scripts ? `<div class="choukai-full-script">${scripts}</div>` :
        '<p class="subtle">正解のみのスクリプトは準備中です。</p>'}${review}`
  }
  if (!state.questions.length) return '<p role="status">教材準備中</p>'
  const gradeable = state.questions.filter(gradedQuestion)
  const rows = state.questions.map(q => {
    const selected = answers.get(q.question_id)
    const choices = choiceList(q).map((item, i) => {
      const tone = submitted && gradedQuestion(q) ? (item.id === String(q.correct_answer) ? ' positive' : selected === item.id ? ' negative' : '') : ''
      return `<button type="button" class="button secondary${tone}" data-listen="full-answer" data-id="${e(q.question_id)}" data-choice="${e(item.id)}" aria-pressed="${selected === item.id}" ${submitted || pending || !gradedQuestion(q) ? 'disabled' : ''}>${i+1}</button>`
    }).join('')
    return `<div class="choukai-options"><span>${e(q.question_label ?? q.question_number)}番</span>${choices}</div>`
  }).join('')
  if (!submitted) return `<h3>解答欄</h3><div class="choukai-full-answers">${rows}</div>
    <p class="subtle">${answers.size}/${gradeable.length} 回答済み</p>
    ${gradeable.length !== state.questions.length ? '<p class="subtle">一部の設問は教材準備中です。</p>' : ''}
    ${button('full-submit','採点する',pending || !gradeable.length || answers.size !== gradeable.length ? 'disabled' : '')}`
  const score = gradeable.filter(q => answers.get(q.question_id) === String(q.correct_answer)).length
  const marks = gradeable.map((q,i) => {
    const correct = answers.get(q.question_id) === String(q.correct_answer)
    const label = e(q.question_label ?? q.question_number)
    return `<button type="button" role="tab" id="ce-m4-tab-${i}" aria-controls="ce-m4-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" class="ce-mark ${correct?'ce-correct':'ce-wrong'}" data-ce-pick="${i}" aria-pressed="${i===0}" aria-label="${label}番 ${correct?'正解':'不正解'}"><span>${label}番</span><span aria-hidden="true">${correct?'○':'×'}</span></button>`
  }).join('')
  const missingExplanation = state.questions.some(q => !explanationFor(explanations, q))
  const fallbackScript = missingExplanation ? content(state.section?.full_script, true) : ''
  const seen = new Set()
  const guidance = state.questions.flatMap(q => [q.explanation, q.tips]).flat(Infinity).filter(has).filter(block => {
    const key = typeof block === 'object' && block.src ? block.src : JSON.stringify(block)
    if (seen.has(key)) return false
    seen.add(key); return true
  }).map(block => content(block, true)).join('')
  return `<h3>採点結果 ${score}/${gradeable.length} · ${Math.round(100*score/gradeable.length)}%</h3>
    <h3 class="ce-review-title">聴解解説</h3>
    <div class="ce-result-nav ce-review-nav"><div class="ce-marks" role="tablist" aria-label="解説する設問">${marks}</div></div>
    <div class="choukai-review ce-question-reviews">${gradeable.map((q,i) => `<section role="tabpanel" id="ce-m4-panel-${i}" aria-labelledby="ce-m4-tab-${i}" data-ce-review-index="${i}" ${i?"hidden":""}>${answerExplanation(explanations, q, submitted)}</section>`).join('')}</div>
    ${fallbackScript ? '<details class="ce-source-fallback"><summary>原本スクリプト</summary><div class="choukai-full-script ce-m4-script">'+fallbackScript+'</div></details>' : ''}
    ${guidance ? '<details class="ce-source-fallback"><summary>原本解説・コツ</summary>'+guidance+'</details>' : ''}
    ${button('full-reset','もう一度')}`
}

export function mountChoukai(host, ctx, saveAnswer) {
  const controller = new AbortController()
  const { signal } = controller
  bindExplanationControls(host, signal)
  const selectReview = pick => {
    host.querySelectorAll('[data-ce-pick]').forEach(tab => {
      const active = tab === pick
      tab.setAttribute('aria-pressed', String(active))
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
    })
    host.querySelectorAll('[data-ce-review-index]').forEach(panel => {
      panel.hidden = panel.dataset.ceReviewIndex !== pick.dataset.cePick
    })
  }
  host.addEventListener('click', event => {
    const pick = event.target.closest('[data-ce-pick]')
    if (pick) selectReview(pick)
  }, {signal})
  host.addEventListener('keydown', event => {
    const pick = event.target.closest('[data-ce-pick]')
    if (!pick || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return
    const tabs = [...host.querySelectorAll('[data-ce-pick]')]
    const i = tabs.indexOf(pick)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 : (i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length
    event.preventDefault()
    selectReview(tabs[next])
    tabs[next].focus()
  }, {signal})
  let state, player, audioStatus, interval, stop, drill, sectionStarts
  let result = '', correctOnly = false, pending = false
  const answers = new Map()
  let submitted = false
  const go = change => { location.hash = choukaiHash({ ...state, question: 1, ...change }) }
  const paint = () => { drill.innerHTML = fullExam(state) ? fullExercise(state, correctOnly, answers, submitted, pending) : exercise(state, correctOnly, result) }

  function showAudio() {
    stop = undefined
    const source = audio(state.section, fullExam(state) ? undefined : state.group, fullExam(state) ? undefined : state.question, correctOnly)
    interval = !fullExam(state) && !correctOnly && source ? verifiedInterval(state.question, state.group, source.file) : undefined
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
    // Verified N1 M1–2 questions use their own bounds for native play as well as replay.
    // Preserve full-section playback for unaligned questions and all other Mondai.
    const questionBounded = state.level === 'N1' && state.mondai <= 2 && !!interval
    const start = questionBounded ? interval.start : sectionStarts?.[source.file]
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
    media.addEventListener('play', () => {
      if (questionBounded) {
        if (media.currentTime < interval.start || media.currentTime >= interval.end) {
          media.currentTime = interval.start
        }
        stop = interval.end
      }
      seekInitial()
    }, { signal })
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
    const number = state.question && !fullExam(state) ? ` · Q${state.question.question_label ?? state.question.question_number}` : ''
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
    if (fullExam(state)) {
      if (action === 'full-answer' && !submitted && !pending && !correctOnly) {
        const q = state.questions.find(item => item.question_id === element.dataset.id)
        if (gradedQuestion(q) && choiceList(q).some(item => item.id === element.dataset.choice)) {
          answers.set(q.question_id, element.dataset.choice); paint()
        }
      } else if (action === 'full-submit' && !submitted && !pending && !correctOnly) {
        const questions = state.questions.filter(gradedQuestion)
        if (!questions.length || questions.some(q => !answers.has(q.question_id))) return
        player?.pause()
        pending = true; paint()
        try {
          for (const q of questions) await saveAnswer(q, answers.get(q.question_id))
          submitted = true
        } catch {
          if (!signal.aborted) { pending = false; paint(); drill.insertAdjacentHTML('beforeend','<p role="status">記録を保存できませんでした。</p>') }
        } finally { pending = false; if (!signal.aborted && submitted) paint() }
      } else if (action === 'full-reset' && !pending) {
        answers.clear(); submitted = false; player?.pause(); showAudio(); paint()
      }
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
