import { analysisLessons } from './analysis-lessons.js'
import { escape } from './markup.js'
import { ui } from './ui-ja.js'

const titles = {
  listening: {
    page: [ui.listeningAnalysis, 'Chữa bài nghe'],
    traps: ['選択肢の罠', 'Phân tích bẫy'],
    evidence: ['決め手', 'Câu quyết định đáp án'],
    technique: ['聴解テクニック', 'Kỹ thuật nghe'],
    trapColumns: ['会話の情報', '実際の役割'],
  },
  reading: {
    page: [ui.readingAnalysis, 'Chữa bài đọc'],
    traps: ['選択肢の検討', 'Phân tích phương án'],
    evidence: ['正解の根拠', 'Căn cứ chọn đáp án'],
    technique: ['読解テクニック', 'Kỹ thuật đọc'],
    trapColumns: ['本文の情報', '実際の役割'],
  },
}

const check = '<svg class="analysis-check" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>'
const bilingual = ([ja, vi]) => `<span lang="ja">${escape(ja)}</span><span class="analysis-translation" lang="vi">${escape(vi)}</span>`
const heading = (number, words) => `<h2><span class="analysis-number">${number}</span>${bilingual(words)}</h2>`

function pairedTable(columns, rows) {
  return `<table class="analysis-table">
    <thead><tr>${columns.map(label => `<th scope="col" lang="ja">${escape(label)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(({ ja, vi, tone }) => `<tr>
      <td lang="ja" class="${tone === 'key' ? 'analysis-key' : tone === 'excluded' ? 'analysis-excluded' : ''}">${escape(ja)}</td>
      <td lang="vi">${escape(vi)}</td>
    </tr>`).join('')}</tbody>
  </table>`
}

function decisiveQuote({ ja, emphasis }) {
  const index = emphasis ? ja.indexOf(emphasis) : -1
  if (index === -1) return escape(ja)
  return `${escape(ja.slice(0, index))}<strong>${escape(emphasis)}</strong>${escape(ja.slice(index + emphasis.length))}`
}

function answerCard({ question, answer }) {
  return `<section class="analysis-card analysis-question" aria-labelledby="analysis-question-label">
    <h2 class="analysis-kicker" id="analysis-question-label">${bilingual(['質問', 'Câu hỏi'])}</h2>
    <p class="analysis-question-ja" lang="ja"><strong>${escape(question.ja)}</strong></p>
    <p class="analysis-caption" lang="vi">${escape(question.vi)}</p>
    <div class="analysis-answer">
      <p class="analysis-answer-ja" lang="ja">${check}<span class="analysis-sr-only">正解：</span><strong>${escape(answer.ja)}</strong></p>
      <p lang="vi">${escape(answer.vi)}</p>
    </div>
  </section>`
}

function evidenceBlock({ ja, vi, emphasis, pattern }) {
  return `<blockquote class="analysis-quote" lang="ja">${decisiveQuote({ ja, emphasis })}</blockquote>
    <p class="analysis-definition" lang="vi">→ ${escape(vi)}</p>
    ${pattern ? `<div class="analysis-card analysis-pattern">
      <strong lang="ja">${escape(pattern.ja)}</strong>
      <p lang="vi">${escape(pattern.vi)}</p>
      <p class="analysis-caption" lang="vi">${escape(pattern.role)}</p>
    </div>` : ''}`
}

function reasoningBlock(rows) {
  return `<dl class="analysis-card analysis-flow">${rows.map(row => `<div class="analysis-flow-row">
    <dt lang="ja">${escape(row.label)}</dt>
    <dd><p lang="ja"${row.key ? ' class="analysis-key"' : ''}>${escape(row.ja)}</p>
      <p class="analysis-caption" lang="vi">${escape(row.vi)}</p>
      ${row.key ? check : ''}</dd>
  </div>`).join('')}</dl>`
}

function renderAnalysis(kind, { level, analysisId }) {
  const list = analysisLessons[level][kind]
  const lesson = list.find(item => item.id === analysisId) ?? list[0]
  const labels = titles[kind]
  const title = `<h1>${bilingual([`${level} ${labels.page[0]}`, labels.page[1]])}</h1>`
  const article = `<article class="lesson-analysis" data-analysis-kind="${kind}" data-analysis-level="${level}">`
  if (!lesson) return `${article}
    <header class="analysis-title">${title}</header>
    <section class="analysis-card analysis-question" aria-labelledby="analysis-material-status">
      <h2 class="analysis-kicker" id="analysis-material-status" lang="ja">${ui.analysisAwaitingMaterial}</h2>
      <p lang="vi">Bài chữa ${kind === 'listening' ? 'nghe' : 'đọc'} ${level} sẽ xuất hiện ở đây khi có tài liệu.</p>
    </section>
  </article>`
  return `${article}
    <header class="analysis-title">
      ${title}
      <p lang="ja">${escape(lesson.title)}</p>
      ${lesson.sample ? '<p class="analysis-caption" lang="vi">Bài mẫu tự soạn để minh họa cách chữa đề.</p>' : ''}
      ${list.length > 1 ? `<ul class="analysis-lessons">${list.map(item =>
        `<li><a lang="ja" href="#${kind}-analysis/${escape(item.id)}"${item === lesson ? ' aria-current="page"' : ''}>${escape(item.title)}</a></li>`).join('')}</ul>` : ''}
    </header>
    ${answerCard(lesson)}
    ${lesson.passage?.length ? `<section class="analysis-section analysis-passage">
      <h2>${bilingual(['本文', 'Bài đọc'])}</h2>
      ${lesson.passage.map(paragraph => `<p lang="ja">${escape(paragraph)}</p>`).join('')}
    </section>` : ''}
    <section class="analysis-section">${heading('①', labels.traps)}${pairedTable(labels.trapColumns, lesson.traps)}</section>
    <section class="analysis-section">${heading('②', labels.evidence)}${evidenceBlock(lesson.evidence)}</section>
    <section class="analysis-section">${heading('③', lesson.reasoning.heading)}${reasoningBlock(lesson.reasoning.rows)}</section>
    <section class="analysis-section">
      ${heading('④', labels.technique)}
      <p lang="vi">${escape(lesson.technique.intro)}</p>
      ${pairedTable(['合図', '意味・働き'], lesson.technique.signals)}
      <p class="analysis-tip" lang="vi">${escape(lesson.technique.trap)}</p>
      <p class="analysis-rule" lang="vi"><strong>${escape(lesson.technique.rule)}</strong></p>
    </section>
  </article>`
}

export const listeningAnalysis = ctx => renderAnalysis('listening', ctx)
export const readingAnalysis = ctx => renderAnalysis('reading', ctx)
