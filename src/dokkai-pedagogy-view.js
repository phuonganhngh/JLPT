import { escape } from './markup.js'
import { framework } from './dokkai-framework.js'
import { evidenceFeedback, exerciseFeedback } from './dokkai-pedagogy.js'

const open = value => value ? ' open' : ''
const checked = value => value ? ' checked' : ''
const vietnamese = text => `<p lang="vi">${escape(text)}</p>`

export function unitLabels(units) {
  return `<small class="dt-knowledge">${units.map(unit => escape(`${unit.id} ${unit.name}${unit.verified ? '' : '（読み方の応用）'}`)).join(' ・ ')}</small>`
}

export function guidance(content) {
  return `<div class="dt-coaching">${unitLabels(content.units)}${vietnamese(content.instruction)}</div>`
}

export function protocolView(lesson, work) {
  return `<details class="dt-protocol" data-dt-disclosure="protocol"${open(work.disclosures.has('protocol'))}>
    <summary>読解プロトコル・自己評価 <output aria-label="自己評価の進み具合">${work.protocol.size}/${lesson.protocol.length}</output></summary>
    <progress aria-label="自己評価" value="${work.protocol.size}" max="${lesson.protocol.length}"></progress>
    <ol>${lesson.protocol.map((step, i) => `<li><label class="dt-checklist">
      <input type="checkbox" data-dt="protocol-step" value="${i}"${checked(work.protocol.has(i))}>
      <span>${escape(step.label)}<span lang="vi" class="dt-step-note">${escape(step.instruction)}</span></span></label></li>`).join('')}</ol>
  </details>`
}

export function quizView(id, exercise, work) {
  const choice = work.responses.get(id)
  const feedback = exerciseFeedback(exercise, choice)
  return `<fieldset class="dt-options dt-activity" data-exercise="${escape(id)}">
    <legend>${escape(exercise.prompt)}</legend>
    ${exercise.choices.map((label, i) => `<label><input type="radio" name="dt-exercise-${escape(id)}"
      data-dt="exercise" data-exercise-id="${escape(id)}" value="${i}"${checked(choice === i)}>
      <span>${escape(label)}</span></label>`).join('')}
    <p role="status" lang="vi">${feedback ? escape(feedback.text) : ''}</p>
  </fieldset>`
}

export function firstReadingIntro(item, lesson, work) {
  if (!lesson) return ''
  return `<h2>設問</h2><p lang="ja" id="dt-original-question">${escape(item.question)}</p>
    <h3>設問確認</h3>${guidance(lesson.initial)}${quizView('initial', lesson.initial.quiz, work)}`
}

export function chunkGuidance(lesson, sentence, chunk) {
  const cue = lesson.sequential.cues[sentence][chunk - 1]
  return `<div class="dt-coaching dt-chunk-guidance">
    <h3>読み方のポイント</h3>${unitLabels(lesson.sequential.units)}${vietnamese(cue)}
  </div>`
}

export function predictionView(step, work) {
  const value = work.predictions.get(step) ?? ''
  const revealed = work.revealed.has(step)
  const disclosure = `prediction-${step}`
  return `<div class="dt-prediction">
    <details data-dt-disclosure="${escape(disclosure)}"${open(work.disclosures.has(disclosure))}>
      <summary>自分の予測（任意）</summary>
      <label class="dt-sr" for="dt-prediction">自分の予測（任意）</label>
      <textarea id="dt-prediction" data-dt="prediction" lang="vi" rows="3">
${escape(value)}</textarea>
    </details>
    ${revealed ? '<p lang="vi">Bạn có thể đối chiếu cách hiểu của mình với phần phân tích bên dưới.</p>'
      : '<button type="button" class="button secondary" data-dt="reveal-analysis">分析を見る</button>'}
  </div>`
}

export function nagareOverview(lesson, analysis, work) {
  if (!lesson.overview) return ''
  const { forkAfter, labels, summaries, branchLabels, transitions } = lesson.overview
  const visible = work.responses.has('nagare') || work.disclosures.has('nagare-overview')
  if (!visible) return '<button type="button" class="button secondary" data-dt="show-nagare">ヒント：全体の流れを見る</button>'
  const node = (entry, index) => `<div class="dt-nagare-node" data-nagare-sentence="${entry.sentence}">
    <strong>第${entry.sentence}文 ・ ${escape(labels[index])}</strong>
    ${index >= forkAfter ? `<small>${escape(branchLabels[index-forkAfter])}</small>` : ''}
    ${vietnamese(summaries[index])}</div>`
  const spine = lesson.thinking.slice(0, forkAfter)
  return `<section class="dt-nagare" aria-labelledby="dt-nagare-title">
    <h3 id="dt-nagare-title" tabindex="-1">文章全体 ・ ${escape(lesson.pattern.id+' '+lesson.pattern.name)}</h3>
    ${spine.map((entry, i) => `${i ? `<div class="dt-nagare-transition"><span aria-hidden="true">↓</span> ${escape(transitions?.[i-1] ?? entry.anchor.replace(/[、。].*$/u,''))}</div>` : ''}${node(entry,i)}`).join('')}
    ${forkAfter !== undefined ? `<div class="dt-nagare-fork" aria-label="二つの並列の条件">
      ${lesson.thinking.slice(forkAfter).map((entry, i) => `<div><div class="dt-nagare-transition" aria-hidden="true">↓</div>${node(entry, i+forkAfter)}</div>`).join('')}
    </div>` : ''}
    ${vietnamese(analysis.discourse.authorView)}
    ${vietnamese(lesson.overview.scopeNote)}
  </section>`
}

export function reviewVocabulary(entries, codes) {
  return `<dl class="dt-review-vocabulary">${entries.map(entry => `<div>
    <dt lang="ja"><strong>${escape(entry.term)}</strong><span class="dt-reading-line" data-dt-reading="${escape(entry.term)}"></span></dt>
    <dd>${vietnamese(entry.explanation)}${entry.errorCodes.length ? `<small>${escape(codes(entry.errorCodes))}</small>` : ''}</dd>
  </div>`).join('')}</dl>`
}

export function evidenceExercise(item, lesson, work) {
  const feedback = evidenceFeedback(lesson.evidence, work.evidence, work.evidenceChecked)
  return `<fieldset class="dt-options dt-activity"><legend>根拠の範囲を選ぶ</legend>
    <p lang="vi">${escape(lesson.evidence.instruction ?? 'Chọn các câu trực tiếp xác lập lập trường. Để riêng các câu cung cấp bối cảnh.')}</p>
    ${item.analysis.sentences.map((sentence, i) => `<label class="dt-checklist">
      <input type="checkbox" data-dt="evidence-choice" value="${i+1}"${checked(work.evidence.has(i+1))}>
      <span>第${i+1}文 ・ ${escape(sentence.text)}</span></label>`).join('')}
    <button type="button" class="button secondary" data-dt="check-evidence"${work.evidence.size ? '' : ' disabled'}>根拠を確認</button>
    <div role="status">${feedback ? `<p lang="vi">${feedback.correct ? 'Đúng. Bạn đã chọn đủ các câu trực tiếp.' : 'Hãy đối chiếu lại bằng chứng trực tiếp với bối cảnh.'}</p>
      <ol lang="vi">${feedback.roles.map(role => `<li>${escape(role)}</li>`).join('')}</ol>` : ''}</div>
  </fieldset>`
}

export function transferView(exercise, work) {
  return `<section class="dt-section"><h2>応用練習（オリジナル）</h2>
    <p><strong>${escape(exercise.rule)}</strong></p>${vietnamese(exercise.instruction)}${exercise.units?.length ? unitLabels(exercise.units) : ''}
    <blockquote>${escape(exercise.passage)}</blockquote>${quizView('transfer', exercise, work)}</section>`
}

export function referenceView(work) {
  return `<details class="dt-framework" data-dt-disclosure="reference"${open(work.disclosures.has('reference'))}>
    <summary>読解フレームワーク V2.0</summary>
    ${framework.layers.map(layer => `<details data-dt-disclosure="${escape(layer.id)}"${open(work.disclosures.has(layer.id))}>
      <summary>${escape(layer.id+' '+layer.name)}</summary>
      <ul>${layer.units.map(unit => `<li>${escape(unit.id+' '+unit.name)} — <span lang="vi">${escape(unit.definitionVi)}</span></li>`).join('')}</ul>
    </details>`).join('')}
    <p>論理関係 ・ ${escape(framework.logicalOperators.join(' ・ '))}</p>
    <p>誤答の型 ・ ${escape(framework.answerTraps.map(trap => trap.id+' '+trap.name).join(' ・ '))}</p>
    <p>読解プロトコル ・ ${escape(framework.readingProtocol.join(' ・ '))}</p>
  </details>`
}
