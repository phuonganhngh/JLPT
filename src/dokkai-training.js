import evidence from '../data/dokkai-training/evidence/2026-07.json' with { type: 'json' }
import { framework } from './dokkai-framework.js'
import { escape } from './markup.js'
import { answerResult, errorLabels, validateExam, visibleChunks } from './dokkai-training-data.js'
import './dokkai-training.css'

const exams = import.meta.glob('../data/dokkai-training/v1/exams/*.json', { import: 'default' })
const periods = Object.keys(exams).map(path => path.split('/').at(-1).slice(0, -5)).sort().reverse()
const tabs = ['初見', '逐次処理', '構文', '談話', '設問', '復習']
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

export function dokkaiTrainingShell(normal) {
  return `<div class="dokkai-training" data-dokkai-training>
    <nav class="actions" aria-label="読解モード" lang="ja">
      <button type="button" class="button secondary" data-dt="normal" aria-pressed="true">通常モード</button>
      <button type="button" class="button secondary" data-dt="training" aria-pressed="false">読解トレーニング</button>
    </nav>
    <div data-dt-normal>${normal}</div>
    <section class="panel content-panel" data-dt-training lang="ja" hidden>
      <h1>N1 読解トレーニング</h1>
      <div class="actions">
        <label>試験 <select data-dt="exam">${periods.map(period =>
          option(period, `${period.slice(0,4)}年${Number(period.slice(-2))}月`)).join('')}</select></label>
        <label data-dt-question-group hidden>設問 <select data-dt="question"></select></label>
      </div>
      <div data-dt-body></div>
    </section>
  </div>`
}

function original(item) {
  return passage(item.passage) + (item.sourceNotes ?? []).map(note => paragraph(note, 'ja')).join('')
}

function firstView(item, state) {
  const result = answerResult(item, state.selection, state.checked)
  return `${original(item)}<h3 lang="ja">${escape(item.question)}</h3>
    <fieldset class="dt-options"><legend>選択肢</legend>${item.options.map(choice =>
      `<label lang="ja"><input type="radio" name="dt-answer" data-dt="choice" value="${choice.id}"${state.selection === choice.id ? ' checked' : ''}>
      <span>${choice.id}．${escape(choice.text)}</span></label>`).join('')}</fieldset>
    ${button('check', '答えを確認', !state.selection)}
    <p data-dt-result role="status">${result ? `${result.correct ? '正解' : '不正解'}（正答 ${result.answer}）` : ''}</p>`
}

function sequential(analysis, state) {
  const sentence = analysis.sentences[state.sentence]
  return `<label>文 <select data-dt="sentence">${analysis.sentences.map(({text}, i) =>
    option(String(i), `第${i+1}文 · ${text.slice(0,22)}`, i===state.sentence)).join('')}</select></label>
    <p role="status">${state.chunks} / ${sentence.chunks.length}</p>
    ${visibleChunks(sentence,state.chunks).map(chunk => `<div class="dt-chunk">${paragraph(chunk.text,'ja')}
      ${fields([['意味のまとまり',chunk.meaning],['文法の手がかり',chunk.grammarSignals],['係り受け',chunk.dependencies],
        ['予測',chunk.prediction],['更新',chunk.updates],['論理・モダリティ',chunk.logicModality],
        ['意味統合',chunk.cumulativeMeaning],['再分析',chunk.reanalysis]])}</div>`).join('')}
    ${button('next', '次のまとまり', state.chunks >= sentence.chunks.length)}`
}

function frameworkGuide(tab) {
  const layers = [[],[0],[0,1],[1,2,3,4],[5],[0,1,2,3,4,5]][tab]
  const units = layers.flatMap(i => framework.layers[i].units)
  const entries = tab === 0 ? framework.readingProtocol : units.map(u => u.id+' '+u.name+' — '+u.definitionVi)
  return '<details class="dt-framework"><summary>読解フレームワーク V2.0</summary>'+list(entries)+'</details>'
}
function evidenceGuide(item, state) {
  if (!state.checked) return ''
  const row = evidence.items.find(q => q.questionId === item.questionId)
  if (!row) return ''
  const units = framework.layers.flatMap(l => l.units)
  const layers = [[],[0],[0,1],[1,2,3,4],[5],[0,1,2,3,4,5]][state.tab]
  const entries = row.targets.filter(t => t.targetType === 'unit'
    ? layers.includes(Number(t.targetId[1])-1)
    : state.tab === 5 || (t.targetType === 'operator' && [2,3].includes(state.tab)) || (t.targetType === 'nagare' && state.tab === 3))
    .map(t => t.targetId + ' ' + (units.find(u => u.id === t.targetId)?.name ?? '') + (t.scope ? ' ('+t.scope+')' : '') + ' · '+t.status)
  if (state.tab === 0) entries.push('読解プロトコル：確認済み')
  if ([4,5].includes(state.tab)) entries.push(...row.distractors.map(t => '選択肢 '+t.optionId+' · '+(framework.answerTraps.find(a => a.id === t.targetId)?.name ?? '未確認')+' · '+t.status))
  if ([3,5].includes(state.tab) && row.nagareStatus === 'not_applicable') entries.push('文章の流れ：対象外')
  return '<details class="dt-framework"><summary>設問別フレームワーク</summary>'+list(entries)+'</details>'
}
function panel(item, state) {
  if (state.tab === 0) return firstView(item,state)
  const a = item.analysis
  if (a.status !== 'complete') return `${missing}${state.tab === 5 ? original(item) : ''}`
  switch (state.tab) {
    case 1: return sequential(a,state)
    case 2: return a.syntax.map(s => `<h3>第${s.sentence}文</h3>${fields([
      ['構造',s.structure],['修飾',s.modifiers],['係り受け',s.dependencies],['否定の範囲',s.negationScope],
      ['条件',s.conditions],['対立',s.contrast],['論理関係',s.logic],['モダリティ',s.modality]])}`).join('')
    case 3: return fields([['文・段落の役割',a.discourse.roles],['文のつながり',a.discourse.relationships],
      ['論の展開',a.discourse.argument],['筆者の主張',a.discourse.authorView],['含意・推論',a.discourse.implications],
      ['談話マップ',a.discourse.map.map(edge => `${edge.from} → ${edge.to} · ${edge.relation}`)]])
    case 4: return state.checked ? `<h3>正答 ${item.correctAnswer}</h3>
      ${fields([['設問分類',a.questionAnalysis.type],['誤答分類',codes(a.questionAnalysis.errorCodes)]])}
      <h3>根拠</h3>${a.questionAnalysis.evidence.map(e => `<blockquote>${paragraph(e.quote,'ja')}${paragraph(e.note)}</blockquote>`).join('')}
      <h3>選択肢の分析</h3>${a.questionAnalysis.options.map(o => fields([
        [`選択肢 ${o.id}`,o.explanation],['誤答分類',codes(o.errorCodes)]])).join('')}` :
      '<p>初見で答えを確認してください。</p>'
    case 5: return `${[['語彙',a.review.vocabulary],['文法',a.review.grammar]].map(([title,items]) =>
      `<h3>${title}</h3><ul>${items.map(o => `<li>${paragraph(o.term,'ja')}${paragraph(o.explanation)}${paragraph(codes(o.errorCodes),'ja')}</li>`).join('')}</ul>`).join('')}
      ${fields([['要約',a.review.summary]])}
      <h3>セルフチェック</h3>${a.review.checklist.map((entry,i) =>
        `<div><label><input type="checkbox" data-dt="review" value="${i}"${state.reviewed.has(i) ? ' checked' : ''}>
        <span lang="vi">${escape(entry.text)}</span> ${escape(codes(entry.errorCodes))}</label></div>`).join('')}
      <details><summary>本文を読み直す</summary>${original(item)}</details>`
  }
}

export function mountDokkaiTraining(host) {
  const normal = host.querySelector('[data-dt-normal]')
  const training = host.querySelector('[data-dt-training]')
  const body = host.querySelector('[data-dt-body]')
  const question = host.querySelector('[data-dt="question"]')
  const group = host.querySelector('[data-dt-question-group]')
  const examSelect = host.querySelector('[data-dt="exam"]')
  let exam, state, request = 0
  const current = () => exam.items[Number(question.value)]
  const fresh = () => ({ tab: 0, sentence: 0, chunks: 1, selection: '', checked: false, reviewed: new Set() })
  function paint(focus) {
    body.innerHTML = `<div class="dt-tabs" role="tablist" aria-label="練習内容">${tabs.map((label,i) =>
      `<button type="button" class="button ${i===state.tab?'primary':'secondary'}" id="dt-tab-${i}" data-dt="tab" data-index="${i}"
      role="tab" aria-controls="dt-panel" aria-selected="${i===state.tab}" tabindex="${i===state.tab?0:-1}">${['①','②','③','④','⑤','⑥'][i]} ${label}</button>`).join('')}</div>
      <div class="dt-analysis" id="dt-panel" role="tabpanel" aria-labelledby="dt-tab-${state.tab}" tabindex="0">${panel(current(),state)}${state.tab !== 4 || state.checked ? frameworkGuide(state.tab) : ''}${evidenceGuide(current(),state)}</div>`
    if (focus) body.querySelector(focus)?.focus()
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
      question.innerHTML = exam.items.map((item,index) => option(String(index), `${exam.category} Q${item.number}`)).join('')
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
    if (action === 'normal' || action === 'training') {
      normal.hidden = action === 'training'
      training.hidden = !normal.hidden
      for (const mode of ['normal','training']) host.querySelector(`[data-dt="${mode}"]`).setAttribute('aria-pressed', String(mode===action))
      if (!training.hidden && request===0) void load()
    } else if (action === 'retry') void load()
    else if (exam && action === 'tab') {
      state.tab = Number(control.dataset.index)
      paint(`#dt-tab-${state.tab}`)
    } else if (exam && action === 'next') {
      state.chunks = Math.min(state.chunks+1,current().analysis.sentences[state.sentence].chunks.length)
      const isLast = state.chunks === current().analysis.sentences[state.sentence].chunks.length
      paint(isLast ? '#dt-panel' : '[data-dt="next"]')
    } else if (exam && action === 'check' && state.selection) {
      state.checked = true
      const result = answerResult(current(),state.selection,true)
      paint('[data-dt="check"]')
    }
  })
  host.addEventListener('change', event => {
    const { dataset, value } = event.target
    if (dataset.dt === 'exam') void load()
    else if (exam && dataset.dt === 'question') { state = fresh(); paint() }
    else if (exam && dataset.dt === 'sentence') { state.sentence = Number(value); state.chunks = 1; paint('[data-dt="sentence"]') }
    else if (exam && dataset.dt === 'review') {
      if (event.target.checked) state.reviewed.add(Number(value))
      else state.reviewed.delete(Number(value))
    } else if (exam && dataset.dt === 'choice') {
      state.selection = value
      state.checked = false
      paint('[data-dt="choice"]:checked')
    }
  })
  host.addEventListener('keydown', event => {
    const tab = event.target.closest('[role="tab"]')
    const offsets = { ArrowLeft:-1, ArrowRight:1 }
    if (!tab || (!Object.hasOwn(offsets,event.key) && !['Home','End'].includes(event.key))) return
    event.preventDefault()
    state.tab = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 :
      (state.tab + offsets[event.key] + tabs.length) % tabs.length
    paint(`#dt-tab-${state.tab}`)
  })
}
