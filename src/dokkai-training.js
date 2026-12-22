import { evidenceForQuestion } from './dokkai-evidence.js'
import { framework } from './dokkai-framework.js'
import { escape } from './markup.js'
import { answerResult, createReviewReadingLookup, errorLabels, moveReading, validateExam, visibleChunks } from './dokkai-training-data.js'
import { renderStructureMap } from './dokkai-structure-map.js'
import { assessStep, pedagogyState, resolvePedagogy, reviewTermReading } from './dokkai-pedagogy.js'
import { chunkGuidance, evidenceExercise, firstReadingIntro, nagareOverview, predictionView, protocolView, quizView, referenceView, reviewVocabulary, transferView, unitLabels } from './dokkai-pedagogy-view.js'
import './dokkai-training.css'

const exams = import.meta.glob('../data/dokkai-training/v1/exams/*.json', { import: 'default' })
const periods = Object.keys(exams).map(path => path.split('/').at(-1).slice(0, -5)).sort().reverse()
const tabs = ['初見', '逐次処理', '構文', '談話', '設問', '復習']
const numerals = ['①', '②', '③', '④', '⑤', '⑥']
const option = (value, label, selected) =>
  `<option value="${escape(value)}"${selected ? ' selected' : ''}>${escape(label)}</option>`
const button = (name, text, disabled = false) =>
  `<button type="button" class="button secondary" data-dt="${name}"${disabled ? ' disabled' : ''}>${escape(text)}</button>`
const paragraph = (text, lang = 'vi') => `<p lang="${lang}">${escape(text)}</p>`
const missing = '<p role="status">未収録</p>'
const list = values => values.length ? `<ul lang="vi">${values.map(text => `<li>${escape(text)}</li>`).join('')}</ul>` : ''
const fields = entries => `<dl>${entries.filter(([,text]) => Array.isArray(text) ? text.length : text).map(([label, text]) =>
  `<dt>${label}</dt><dd>${Array.isArray(text) ? list(text) : paragraph(text)}</dd>`).join('')}</dl>`
const codes = values => values.map(value => `${value} ${errorLabels[value]}`).join('・')
const passage = text => `<p class="dt-passage" lang="ja">${escape(text)}</p>`

export function dokkaiTrainingShell() {
  return `<div class="dokkai-training" data-dokkai-training lang="ja">
    <h1 class="dt-title">N1 読解トレーニング</h1>
    <div class="actions"><a href="#practice" class="button secondary">← 問題演習</a></div>
    <section class="panel content-panel" data-dt-training>
      <div class="dt-selectors">
        <label><span class="dt-sr">試験</span><select data-dt="exam">${periods.map(period =>
          option(period, `${period.slice(0,4)}年${Number(period.slice(-2))}月`)).join('')}</select></label>
        <label data-dt-question-group hidden><span class="dt-sr">設問</span><select data-dt="question"></select></label>
      </div>
      <div data-dt-body></div>
    </section>
  </div>`
}

function original(item) {
  const text = item.passage.replace(/^(\([0-9]+\))\s+/, '$1 ')
  return passage(text) + (item.sourceNotes ?? []).map(note => paragraph(note, 'ja')).join('')
}

function firstView(item, state) {
  const result = answerResult(item, state.selection, state.checked)
  const { lesson, work } = state
  return `${firstReadingIntro(item, lesson, work)}
    <h2>本文</h2>${original(item)}
    <fieldset class="dt-options"${lesson ? ' aria-describedby="dt-original-question"' : ''}><legend lang="ja">${lesson ? '選択肢' : escape(item.question)}</legend>${item.options.map(choice =>
      `<label lang="ja"><input type="radio" name="dt-answer" data-dt="choice" value="${choice.id}"${state.selection === choice.id ? ' checked' : ''}>
      <span>${choice.id}. ${escape(choice.text)}</span></label>`).join('')}</fieldset>
    ${button('check', '答えを確認', !state.selection)}
    <p data-dt-result role="status">${result ? `${result.correct ? '正解' : '不正解'}（正答 ${result.answer}）` : ''}</p>
    ${lesson && result ? '<button type="button" class="button secondary" data-dt="tab" data-index="4">根拠と解説へ</button>' : ''}`
}

const readingStep = state => `${state.sentence}:${state.chunks}`

function sequential(analysis, state) {
  const { lesson, work } = state
  const step = readingStep(state)
  const showGuide = !lesson || work.revealed.has(step)
  const sentence = analysis.sentences[state.sentence]
  const current = sentence.chunks[state.chunks - 1]
  const atEnd = state.chunks === sentence.chunks.length
  const hasPresentation = analysis.syntax.some(entry => entry.sentence === state.sentence + 1 && entry.presentation)
  return `<div class="dt-sequence-header">
    <label><span class="dt-sr">文</span><select data-dt="sentence">${analysis.sentences.map((_, i) =>
      option(String(i), `第${i+1}文`, i===state.sentence)).join('')}</select></label>
    <span role="status" aria-label="まとまりの進み具合">${state.chunks}/${sentence.chunks.length}${atEnd && hasPresentation ? ' <strong class="dt-completed">読了</strong>' : ''}</span></div>
    <p class="dt-sequence-text" lang="ja">${visibleChunks(sentence,state.chunks).map((chunk, i) =>
      `<span class="dt-chunk"${i === state.chunks - 1 ? ' aria-current="step"' : ''}>${escape(chunk.text)}</span>`).join('')}</p>
    ${lesson ? chunkGuidance(lesson,state.sentence,state.chunks) + predictionView(step, work) : ''}
    ${showGuide ? `<div class="dt-chunk-analysis" tabindex="-1">${fields([['意味のまとまり',current.meaning],['統語・係り受け',[...current.grammarSignals,...current.dependencies]],
      ['予測・更新',[...current.prediction,...current.updates]],['論理・モダリティ',current.logicModality],
      ['意味統合',current.cumulativeMeaning],['再分析',current.reanalysis]])}</div>` : ''}
    <div class="actions dt-sequence-actions">
      ${button('previous','前へ',state.chunks === 1)} ${button('next','次のまとまり',atEnd)}
      ${button('restart','最初から',state.chunks === 1)}
      ${atEnd && hasPresentation && state.sentence + 1 < analysis.sentences.length ? button('next-sentence','次の文') : ''}</div>`
}

function structuredSyntaxView(analysis, state) {
  const sentence = analysis.sentences[state.sentence]
  const entry = analysis.syntax.find(entry => entry.sentence === state.sentence + 1)
  const { skeleton, structureMap, components, scope } = entry.presentation
  const activity = state.lesson?.syntax[state.sentence]
  return `<section class="dt-structured-syntax"><h3>第${state.sentence+1}文・原文</h3>
    ${paragraph(sentence.text,'ja')}
    ${activity ? `<div class="dt-coaching">${unitLabels(activity.units)}${paragraph(activity.anchor,'ja')}
      ${quizView(`syntax-${state.sentence}`, activity, state.work)}</div>` : ''}
    <h3>文の骨格</h3><p class="dt-skeleton" lang="ja">${escape(skeleton)}</p>
    <h3>係り受け・構造マップ</h3>${renderStructureMap(structureMap)}
    <h3>構成要素・役割</h3>
    <table class="dt-table"><thead><tr><th scope="col">構成要素</th><th scope="col">役割</th></tr></thead>
      <tbody>${components.map(part => `<tr><th scope="row" lang="ja">${escape(part.text)}</th>
        <td lang="vi">${escape(part.role)}</td></tr>`).join('')}</tbody></table>
    <h3>${escape(scope.label)}</h3>${paragraph(scope.explanation)}
    ${activity ? `<details data-dt-disclosure="syntax-${state.sentence}"${state.work.disclosures.has(`syntax-${state.sentence}`) ? ' open' : ''}>
      <summary>構文の補足</summary>${fields([['構造',entry.structure],['修飾',entry.modifiers],['係り受け',entry.dependencies],
        ['否定の範囲',entry.negationScope],['条件',entry.conditions],['対立',entry.contrast],['論理関係',entry.logic],['モダリティ',entry.modality]])}</details>` : ''}
    <h3>文全体の意味</h3>${paragraph(sentence.chunks.at(-1).cumulativeMeaning)}
    <div class="actions">${button('previous-sentence','前の文',state.sentence===0)}
      ${button('next-sentence','次の文',state.sentence===analysis.sentences.length-1)}</div>
    </section>`
}

function syntaxView(analysis) {
  return analysis.syntax.map(s => {
    const sentence = analysis.sentences[s.sentence - 1]
    return `<section class="dt-section"><h3>第${s.sentence}文・原文</h3>
      ${paragraph(sentence.text,'ja')}
      <table class="dt-table"><thead><tr><th scope="col">構成要素</th><th scope="col">役割</th></tr></thead>
        <tbody>${sentence.chunks.map(chunk => {
          const annotations = [...chunk.grammarSignals,...chunk.dependencies]
          return `<tr><th scope="row" lang="ja">${escape(chunk.text)}</th>
            <td>${annotations.length ? list(annotations) : '—'}</td></tr>`
        }).join('')}</tbody></table>
      ${fields([['構造',s.structure],['修飾',s.modifiers],['係り受け',s.dependencies],['否定の範囲',s.negationScope],
        ['条件',s.conditions],['対立',s.contrast],['論理関係',s.logic],['モダリティ',s.modality]])}</section>`
  }).join('')
}

const connective = /^(そうではなくて|それよりも|だからこそ|あるいは|しかし|ただし|これらの事実から|そこで|そして|また|逆に|だから|ただ(?=[、，]))/u
function discourseView(analysis, state) {
  const { discourse, sentences } = analysis
  const roles = discourse.roles.map(role => {
    const match = /^Câu (\d+)\.\s*/.exec(role)
    const number = Number(match?.[1])
    const sentence = sentences[number-1]?.text
    return { key: match ? `Câu ${number}` : null, number, label: sentence?.match(connective)?.[0],
      text: match ? role.slice(match[0].length) : role }
  })
  const shown = new Set()
  const flow = roles.map((role, i) => {
    const edge = discourse.map.find(e => role.key && e.from === role.key && e.to === roles[i+1]?.key)
    if (edge) shown.add(edge.relation)
    const thinking = state.lesson?.thinking[role.number - 1]
    return `<li><div class="dt-flow-node"><strong lang="ja">${role.label ?? (role.number ? `第${role.number}文` : '役割')}</strong>
      ${paragraph(role.text)}
      ${thinking ? `<div class="dt-thinking">${unitLabels(thinking.units)}
        ${paragraph(thinking.anchor,'ja')}${paragraph(thinking.text)}
        ${thinking.operators?.length ? `<small>${escape(thinking.operators.join(' ・ '))}</small>` : ''}</div>` : ''}</div>${edge ? `<p class="dt-flow-edge" lang="vi"><span aria-hidden="true">↓</span> ${escape(edge.relation)}</p>` : ''}</li>`
  }).join('')
  const remaining = discourse.map.filter(edge=>!shown.has(edge.relation))
  const detail = `<ol class="dt-flow">${flow}</ol>
    ${fields([['文のつながり',[...new Set(discourse.relationships.filter(rel=>!shown.has(rel) && !remaining.some(e=>e.relation===rel))
      .concat(remaining.map(edge=>`${edge.from} → ${edge.to} · ${edge.relation}`)))]],
      ['筆者の主張',discourse.authorView],['含意・推論',discourse.implications]])}
    <details><summary>論の展開</summary>${list(discourse.argument)}</details>`
  const { lesson, work } = state
  return `<h2>文章の流れ</h2>${lesson?.author ? quizView('author', lesson.author, work) : ''}${lesson ? quizView('nagare', lesson.nagare, work) : ''}
    ${lesson?.overview ? `${nagareOverview(lesson,analysis,work)}
      <details data-dt-disclosure="discourse-detail"${work.disclosures.has('discourse-detail') ? ' open' : ''}>
        <summary>文ごとの解説</summary>${detail}</details>` : detail}`
}

function answerView(item, state) {
  const { questionAnalysis } = item.analysis
  return `<div class="dt-sequence-header"><h2>正解</h2><strong class="dt-answer-key">${numerals[Number(item.correctAnswer)-1]}</strong></div>
    ${fields([['設問分類',questionAnalysis.type],['誤答分類',codes(questionAnalysis.errorCodes)]])}
    ${state.lesson ? evidenceExercise(item,state.lesson,state.work) : ''}
    <h3>本文の根拠</h3>${questionAnalysis.evidence.map(e => `<blockquote>${paragraph(e.quote,'ja')}${paragraph(e.note)}</blockquote>`).join('')}
    <ul class="dt-answer-list">${item.options.map(choice => {
      const analysis = questionAnalysis.options.find(a => a.id === choice.id)
      const correct = choice.id === item.correctAnswer
      const trap = state.lesson?.traps.get(choice.id)
      return `<li${correct ? ' class="dt-correct"' : ''}><div class="dt-answer-status">
        <span aria-hidden="true">${correct ? '✓' : '×'}</span><span class="dt-sr">${correct ? '正解' : '不正解'}</span>
        <strong lang="ja">${numerals[Number(choice.id)-1]} ${escape(choice.text)}</strong></div>
        ${trap ? `<small>${escape(trap.id+' '+trap.name)}</small>` : ''}
        ${paragraph(analysis.explanation)}${analysis.errorCodes.length ? `<small>${escape(codes(analysis.errorCodes))}</small>` : ''}</li>`
    }).join('')}</ul>`
}

function reviewView(item, state) {
  const review = item.analysis.review
  const vocabulary = state.lesson ? reviewVocabulary(review.vocabulary,codes) : `<table class="dt-table"><thead class="dt-sr"><tr><th scope="col">語彙</th><th scope="col">意味</th></tr></thead>
    <tbody>${review.vocabulary.map(o => `<tr><th scope="row" lang="ja">${escape(o.term)}<span data-dt-reading="${escape(o.term)}"></span></th>
      <td>${paragraph(o.explanation)}${o.errorCodes.length ? `<small>${escape(codes(o.errorCodes))}</small>` : ''}</td></tr>`).join('')}</tbody></table>`
  return `<h2>語彙</h2>${vocabulary}
    <h2>文法</h2><dl>${review.grammar.map(o => `<dt lang="ja">${escape(o.term)}</dt>
      <dd>${paragraph(o.explanation)}${o.errorCodes.length ? `<small>${escape(codes(o.errorCodes))}</small>` : ''}</dd>`).join('')}</dl>
    <div class="dt-section"><h2>要約・セルフチェック</h2>
    <details${state.summaryOpen ? ' open' : ''} data-dt-summary><summary><span>要約を見る</span><span>要約を閉じる</span></summary>${paragraph(review.summary)}</details>
    ${review.checklist.map((entry,i) =>
      `<label class="dt-checklist"><input type="checkbox" data-dt="review" value="${i}"${state.reviewed.has(i) ? ' checked' : ''}>
      <span><span lang="vi">${escape(entry.text)}</span> ${escape(codes(entry.errorCodes))}</span></label>`).join('')}
    <details${state.rereadOpen ? ' open' : ''} data-dt-reread><summary>本文を読み直す</summary>${original(item)}</details></div>${state.lesson ? transferView(state.lesson.transfer,state.work) : ''}`
}

function frameworkGuide(tab) {
  const layers = [[],[0],[0,1],[1,2,3,4],[5],[0,1,2,3,4,5]][tab]
  const units = layers.flatMap(i => framework.layers[i].units)
  const entries = tab === 0 ? framework.readingProtocol : units.map(u => u.id+' '+u.name+' — '+u.definitionVi)
  return '<details class="dt-framework"><summary>読解フレームワーク V2.0</summary>'+list(entries)+'</details>'
}
function evidenceGuide(item, state) {
  if (!state.checked) return ''
  const row = evidenceForQuestion(item.questionId)
  if (!row) return ''
  const units = framework.layers.flatMap(l => l.units)
  const layers = [[],[0],[0,1],[1,2,3,4],[5],[0,1,2,3,4,5]][state.tab]
  const entries = row.targets.filter(t => t.targetType === 'unit'
    ? layers.includes(Number(t.targetId[1])-1)
    : state.tab === 5 || (t.targetType === 'operator' && [2,3].includes(state.tab)) || (t.targetType === 'nagare' && state.tab === 3))
    .map(t => t.targetId + ' ' + (units.find(u => u.id === t.targetId)?.name ?? '') + (t.scope ? ' ('+t.scope+')' : '') + ' · '+t.status)
  if ([4,5].includes(state.tab)) entries.push(...row.distractors.map(t => '選択肢 '+t.optionId+' · '+(framework.answerTraps.find(a => a.id === t.targetId)?.name ?? '未確認')+' · '+t.status))
  if ([3,5].includes(state.tab) && row.nagareStatus === 'not_applicable') entries.push('文章の流れ：対象外')
  if (!entries.length) return ''
  return '<details class="dt-framework"><summary>設問別フレームワーク</summary>'+list(entries)+'</details>'
}
function panel(item, state) {
  if (state.tab === 0) return firstView(item,state)
  const a = item.analysis
  if (a.status !== 'complete') return `${missing}${state.tab === 5 ? original(item) : ''}`
  switch (state.tab) {
    case 1: return sequential(a,state)
    case 2: return a.syntax.find(entry => entry.sentence === state.sentence+1)?.presentation
      ? structuredSyntaxView(a,state) : syntaxView(a)
    case 3: return discourseView(a,state)
    case 4: return state.checked ? answerView(item,state) : '<p>初見で答えを確認してください。</p>'
    case 5: return reviewView(item,state)
  }
}

export function mountDokkaiTraining(host, lookupDictionary) {
  const reviewReading = createReviewReadingLookup(lookupDictionary)
  const body = host.querySelector('[data-dt-body]')
  const question = host.querySelector('[data-dt="question"]')
  const group = host.querySelector('[data-dt-question-group]')
  const examSelect = host.querySelector('[data-dt="exam"]')
  let exam, state, request = 0
  const current = () => exam.items[Number(question.value)]
  const fresh = () => {
    const work = pedagogyState()
    work.disclosures.add('protocol')
    return { lesson: resolvePedagogy(current()), work, tab: 0, sentence: 0, chunks: 1, selection: '',
      checked: false, reviewed: new Set(), summaryOpen: false, rereadOpen: false }
  }
  function paint(focus) {
    body.innerHTML = `${state.lesson ? protocolView(state.lesson,state.work) : ''}<div class="dt-tabs" role="tablist" aria-label="練習内容">${tabs.map((label,i) =>
      `<button type="button" class="button ${i===state.tab?'primary':'secondary'}" id="dt-tab-${i}" data-dt="tab" data-index="${i}"
      role="tab" aria-controls="dt-panel" aria-selected="${i===state.tab}" tabindex="${i===state.tab?0:-1}">${numerals[i]} ${label}</button>`).join('')}</div>
      <div class="dt-analysis" id="dt-panel" role="tabpanel" aria-labelledby="dt-tab-${state.tab}" tabindex="0">${panel(current(),state)}${state.lesson ? referenceView(state.work) :
        (state.tab !== 4 || state.checked ? frameworkGuide(state.tab) : '') + evidenceGuide(current(),state)}</div>`
    if (focus) body.querySelector(focus)?.focus()
    for (const reading of body.querySelectorAll('[data-dt-reading]')) {
      void reviewTermReading(reading.dataset.dtReading,reviewReading,state.lesson?.readingForms).then(kana => {
        if (!kana || !reading.isConnected) return
        if (reading.classList.contains('dt-reading-line')) {
          if (kana !== reading.dataset.dtReading) reading.textContent = kana
        } else {
          reading.textContent = `（${kana}）`
        }
      })
    }
  }
  async function load() {
    const sequence = ++request
    const period = examSelect.value
    exam = null
    group.hidden = true
    body.innerHTML = '<p role="status">読み込み中…</p>'
    try {
      const data = validateExam(await exams[`../data/dokkai-training/v1/exams/${period}.json`](), period)
      if (!host.isConnected || sequence !== request) return
      exam = data
      question.innerHTML = exam.items.map((item,index) => option(String(index), `${evidenceForQuestion(item.questionId)?.category ?? exam.category}・Q${item.number}`)).join('')
      group.hidden = false
      state = fresh()
      paint()
    } catch {
      if (host.isConnected && sequence === request) body.innerHTML =
        '<p role="status">データを読み込めませんでした。</p>' + button('retry','再読み込み')
    }
  }
  host.addEventListener('click', event => {
    const control = event.target.closest('button[data-dt]')
    if (!control) return
    const action = control.dataset.dt
    if (action === 'retry') void load()
    else if (exam && action === 'tab') {
      state.tab = Number(control.dataset.index)
      paint(`#dt-tab-${state.tab}`)
    } else if (exam && ['next', 'previous', 'restart', 'previous-sentence', 'next-sentence'].includes(action)) {
      Object.assign(state, moveReading(current().analysis.sentences, state, action))
      const selector = `[data-dt="${action}"]`
      paint()
      const replacement = body.querySelector(selector)
      const fallback = state.tab === 1 ? '[data-dt="sentence"]' : '#dt-panel'
      if (replacement && !replacement.disabled) replacement.focus()
      else body.querySelector(fallback)?.focus()
    } else if (exam && action === 'check' && state.selection) {
      state.checked = true
      paint('[data-dt="check"]')
    } else if (exam && state.lesson && state.tab === 1 && action === 'reveal-analysis') {
      state.work.revealed.add(readingStep(state))
      paint('.dt-chunk-analysis')
    } else if (exam && state.lesson?.overview && state.tab === 3 && action === 'show-nagare') {
      state.work.disclosures.add('nagare-overview')
      paint('#dt-nagare-title')
    } else if (exam && state.lesson && action === 'check-evidence' && state.tab === 4 && state.checked) {
      state.work.evidenceChecked = true
      paint('[data-dt="check-evidence"]')
    }
  })
  host.addEventListener('change', event => {
    const { dataset, value } = event.target
    if (dataset.dt === 'exam') void load()
    else if (exam && dataset.dt === 'question') { state = fresh(); paint() }
    else if (exam && dataset.dt === 'sentence') {
      Object.assign(state, moveReading(current().analysis.sentences, state, 'sentence', Number(value)))
      paint('[data-dt="sentence"]')
    }
    else if (exam && dataset.dt === 'review') {
      if (event.target.checked) state.reviewed.add(Number(value))
      else state.reviewed.delete(Number(value))
    } else if (exam && dataset.dt === 'choice') {
      state.selection = value
      state.checked = false
      state.work.evidenceChecked = false
      paint('[data-dt="choice"]:checked')
    } else if (exam && state.lesson && dataset.dt === 'protocol-step') {
      assessStep(state.work, Number(value), event.target.checked, state.lesson.protocol.length)
      paint(`[data-dt="protocol-step"][value="${Number(value)}"]`)
    } else if (exam && state.lesson && dataset.dt === 'exercise') {
      const id = dataset.exerciseId
      state.work.responses.set(id, Number(value))
      paint('[data-dt="exercise"]:checked')
    } else if (exam && state.lesson && dataset.dt === 'evidence-choice' && state.tab === 4 && state.checked) {
      const number = Number(value)
      if (event.target.checked) state.work.evidence.add(number)
      else state.work.evidence.delete(number)
      state.work.evidenceChecked = false
      paint(`[data-dt="evidence-choice"][value="${number}"]`)
    }
  })
  host.addEventListener('input', ({target}) => {
    if (!exam || !state.lesson || target.dataset.dt !== 'prediction') return
    state.work.predictions.set(readingStep(state), target.value)
  })
  host.addEventListener('toggle', ({target}) => {
    if (!state || !target.isConnected) return
    if (target.matches('[data-dt-summary]')) state.summaryOpen = target.open
    if (target.matches('[data-dt-reread]')) state.rereadOpen = target.open
    const id = target.dataset.dtDisclosure
    if (!id) return
    if (target.open) state.work.disclosures.add(id)
    else state.work.disclosures.delete(id)
  }, true)
  host.addEventListener('keydown', event => {
    const tab = event.target.closest('[role="tab"]')
    const offsets = { ArrowLeft:-1, ArrowRight:1 }
    if (!tab || (!Object.hasOwn(offsets,event.key) && !['Home','End'].includes(event.key))) return
    event.preventDefault()
    state.tab = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 :
      (state.tab + offsets[event.key] + tabs.length) % tabs.length
    paint(`#dt-tab-${state.tab}`)
  })
  void load()
}
