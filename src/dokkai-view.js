import { escape } from './markup.js'
import { mountPencil } from './dokkai-pencil.js'
import { addCard, allCards, cardId, planReview, readCard, saveReview } from './dokkai-flashcard-store.js'
import './dokkai.css'

const base = new URL('./dokkai/', document.baseURI)
const library = '#reading/n2'
const requests = new Map()
const attempts = new Map()
const raw = 'https://raw.githubusercontent.com/phuonganhngh/Dokkai'
const standalone = 'https://phuonganhngh.github.io/Dokkai/'

export function dokkaiLocation(hash) {
  const match = /^#reading\/n2(?:\/(tips|cards|\d{4}-(?:07|12))(?:\/([1-9]\d*))?)?$/.exec(hash)
  if (!match || (match[2] && ['tips', 'cards'].includes(match[1]))) return null
  return { section: match[1], lesson: Number(match[2]) || null }
}

function resource(path, type = 'text') {
  if (!requests.has(path)) {
    requests.set(path, fetch(new URL(path, base)).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response[type]()
    }).catch(error => {
      requests.delete(path)
      throw error
    }))
  }
  return requests.get(path)
}

const period = date => `${date.slice(0, 4)}年${Number(date.slice(-2))}月`
const questionCount = exam => exam.lessons.reduce((count, lesson) => count + Object.keys(lesson.questions).length, 0)
const button = (href, text, primary = false) =>
  `<a href="${href}" class="button ${primary ? 'primary' : 'secondary'}">${text}</a>`

export function dokkaiReading(ctx) {
  return `<div class="section-heading"><div><h1 lang="ja">N2 読解</h1></div></div>
  <div class="dokkai" data-dokkai>
    <nav class="actions" aria-label="N2 読解">${button(library, '過去問', !dokkaiLocation(ctx.hash)?.section)}
      ${button(`${library}/tips`, 'Bí kíp')}${button(`${library}/cards`, 'Flashcard')}</nav>
    <div data-dokkai-content><p lang="vi" role="status">Đang tải đề đọc hiểu…</p></div>
  </div>`
}

function examList(index) {
  const years = Map.groupBy(index.exams, exam => exam.date.slice(0, 4))
  return `<section class="panel content-panel dokkai-library"><h2 lang="ja">過去問</h2>
    ${[...years].map(([year, papers]) => `<div class="dokkai-year"><h3>${year}</h3><div class="dokkai-grid">
      ${papers.map(exam => `<a class="dokkai-entry" href="${library}/${exam.date}">
        <strong lang="ja">${period(exam.date)}</strong><small lang="vi">${exam.lessons.length} bài · ${questionCount(exam)} câu</small></a>`).join('')}
    </div></div>`).join('')}</section>`
}

function examView(exam, revision, selected, answers) {
  const stem = `Dokkai-N2-${exam.date}`
  const actions = `<div class="actions">${button(selected ? `${library}/${exam.date}` : library, selected ? '← 問題一覧' : '← 過去問')}
    ${button(`${raw}/${revision}/exams/${stem}.pdf`, 'PDF')}
    ${button(`${raw}/${revision}/packages/Dokkai-N2-${exam.date.slice(0, 4)}.zip`, 'ZIP')}</div>`
  return `<section class="panel content-panel">
    <h2 lang="ja">${period(exam.date)}</h2>${actions}
    ${selected ? `<div class="actions dokkai-lesson-bar"><label lang="ja">問題
      <select data-dokkai-lessons>${exam.lessons.map(lesson => `<option value="${lesson.number}"${lesson === selected ? ' selected' : ''}>第${lesson.number}問 · ${escape(lesson.title)}</option>`).join('')}</select>
      </label><span data-dokkai-score role="status"></span></div>` : `<div class="dokkai-grid">
      ${exam.lessons.map(lesson => `<a class="dokkai-entry" href="${library}/${exam.date}/${lesson.number}">
        <span lang="ja">第${lesson.number}問</span><strong lang="ja">${escape(lesson.title)}</strong>
        <small lang="vi">Câu ${Object.keys(lesson.questions).join(', ')}${Object.keys(lesson.questions).every(q => answers.has(q)) ? ' · Đã làm' : ''}</small></a>`).join('')}
    </div>`}</section>`
}

function safeCardSource(url) {
  try {
    const source = new URL(url)
    return source.origin === location.origin && ['http:', 'https:'].includes(source.protocol) ? source.href : ''
  } catch {
    return ''
  }
}

function flashcardView(content) {
  const ratings = [['again', 'Lại'], ['hard', 'Khó'], ['good', 'Tốt'], ['easy', 'Dễ']]
  function render() {
    const cards = allCards()
    const due = cards.filter(card => card.due <= Date.now())
    due.sort((a, b) => (a.state === 'new') - (b.state === 'new') || a.due - b.due)
    const card = due[0]
    const next = cards.length ? new Date(Math.min(...cards.map(item => item.due))).toLocaleString('vi') : ''
    content.innerHTML = `<section class="panel content-panel dokkai-card"><h2>Flashcard</h2>
      <p lang="vi">${cards.length} thẻ · ${due.length} đến hạn</p>
      ${card ? `<h2 lang="ja">${escape(card.term)}</h2>
        <button class="button primary" type="button" data-dokkai-reveal>Xem nghĩa</button>
        <div data-dokkai-back hidden>${card.reading ? `<p lang="ja">${escape(card.reading)}</p>` : ''}<p lang="vi">${escape(card.meaning)}</p>
          ${safeCardSource(card.source) ? button(escape(safeCardSource(card.source)), 'Mở bài gốc') : ''}
          <div class="actions">${ratings.map(([grade, label]) => `<button type="button" class="button secondary" data-dokkai-grade="${grade}">${label} · ${escape(planReview(card, grade).intervalLabel)}</button>`).join('')}</div>
        </div>` : `<p lang="vi">${next ? `Lần ôn tiếp theo vào ${escape(next)}.` : 'Chọn 復 ở mục từ vựng của một bài và thêm từ vào Flashcard.'}</p>`}
      <p role="status" data-dokkai-card-status></p></section>`
    const reveal = content.querySelector('[data-dokkai-reveal]')
    reveal?.addEventListener('click', () => {
      reveal.hidden = true
      content.querySelector('[data-dokkai-back]').hidden = false
      content.querySelector('[data-dokkai-grade]').focus()
    })
    for (const grade of content.querySelectorAll('[data-dokkai-grade]')) {
      grade.addEventListener('click', () => {
        try {
          const updated = saveReview(card, grade.dataset.dokkaiGrade)
          render()
          if (!updated) content.querySelector('[data-dokkai-card-status]').textContent = 'Thẻ vừa được cập nhật ở tab khác.'
          content.querySelector('[data-dokkai-reveal]')?.focus()
        } catch {
          content.querySelector('[data-dokkai-card-status]').textContent = 'Không lưu được lịch ôn. Hãy thử lại.'
        }
      })
    }
  }
  render()
}

function addVocabControl(choice, exam, lesson) {
  const vocab = choice.closest('.vocab')
  vocab.querySelector('[data-dokkai-add-wrap]')?.remove()
  if (choice.value !== 'unknown') return
  const definition = vocab.querySelector('.vocab-definition')
  const term = vocab.querySelector('.vocab-term')?.textContent.trim()
  const meaning = definition?.querySelector('p:not(.small)')?.textContent.trim()
  if (!term || !meaning) return
  const reading = definition.querySelector('.reading')?.textContent.trim() || ''
  const source = new URL(`${library}/${exam.date}/${lesson.number}`, location.href).href
  const id = cardId(term, reading)
  const wrap = document.createElement('div')
  wrap.dataset.dokkaiAddWrap = ''
  const add = document.createElement('button')
  add.type = 'button'
  add.className = 'button secondary compact'
  add.textContent = 'Thêm vào Flashcard'
  const status = document.createElement('span')
  status.setAttribute('role', 'status')
  const saved = () => {
    const link = document.createElement('a')
    link.href = `${library}/cards`
    link.className = 'button secondary compact'
    link.textContent = 'Đã thêm · Mở Flashcard'
    add.replaceWith(link)
    return link
  }
  definition.append(wrap)
  wrap.append(add, status)
  try {
    if (readCard(id)) saved()
  } catch {
    status.textContent = 'Trình duyệt chưa cho phép truy cập bộ thẻ.'
  }
  add.addEventListener('click', () => {
    try {
      addCard({ term, reading, meaning, source })
      saved().focus()
    } catch {
      status.textContent = 'Không lưu được thẻ. Hãy thử lại.'
    }
  })
}

function internalAnchors(container) {
  container.addEventListener('click', event => {
    const link = event.target.closest('[data-dokkai-anchor]')
    if (!link) return
    event.preventDefault()
    const target = [...container.querySelectorAll('[id]')].find(node => node.id === link.dataset.dokkaiAnchor)
    if (!target) return
    for (let node = target; node && node !== container; node = node.parentElement) {
      if (node.tagName === 'DETAILS') node.open = true
    }
    target.scrollIntoView({ block: 'center' })
  })
}

function activateLesson(content, exam, lesson, answers) {
  const area = content.querySelector('.lesson')
  const score = content.querySelector('[data-dokkai-score]')
  const answerKey = Object.assign({}, ...exam.lessons.map(item => item.questions))
  const choices = area.querySelectorAll('[data-dokkai-choice]')
  const showScore = () => {
    const correct = [...answers].filter(([question, choice]) => answerKey[question] === choice).length
    score.textContent = `Đã làm ${answers.size}/${questionCount(exam)} · Đúng ${correct}/${answers.size}`
  }
  function showAnswer(question, selected, open) {
    const key = lesson.questions[question.id.slice(2)]
    for (const button of question.querySelectorAll('[data-dokkai-choice]')) {
      const option = Number(button.dataset.dokkaiChoice)
      button.setAttribute('aria-pressed', String(option === selected))
      button.closest('li').classList.toggle('right', option === key)
      button.closest('li').classList.toggle('wrong', option === selected && option !== key)
    }
    question.querySelector('.feedback').textContent = selected === key ? 'Đúng.' : `Chưa đúng. Đáp án là ${key}.`
    if (open) question.querySelector('details.solution').open = true
  }
  const scans = area.querySelectorAll(':scope > [data-pencil-key] > .pencil-surface img')
  for (const strip of area.querySelectorAll('.review-strip')) {
    const original = scans[Number(strip.dataset.page)]
    if (original) strip.querySelector('img').src = original.src
  }
  for (const question of area.querySelectorAll('article[data-answer]')) {
    const number = question.id.slice(2)
    if (answers.has(number)) showAnswer(question, answers.get(number), false)
  }
  showScore()
  for (const choice of choices) {
    choice.setAttribute('aria-label', `Đáp án ${choice.dataset.dokkaiChoice}`)
    if (!choice.hasAttribute('aria-pressed')) choice.setAttribute('aria-pressed', 'false')
  }
  internalAnchors(area)
  area.addEventListener('click', event => {
    const choice = event.target.closest('[data-dokkai-choice]')
    if (!choice) return
    const question = choice.closest('article[data-answer]')
    const selected = Number(choice.dataset.dokkaiChoice)
    answers.set(question.id.slice(2), selected)
    showAnswer(question, selected, true)
    showScore()
  })
  area.addEventListener('change', event => {
    if (event.target.matches('.vocab-rating input')) addVocabControl(event.target, exam, lesson)
  })
  content.querySelector('[data-dokkai-lessons]').addEventListener('change', event => {
    location.hash = `${library}/${exam.date}/${event.target.value}`
  })
  mountPencil(area)
}

export async function mountDokkai(container, hash) {
  const content = container.querySelector('[data-dokkai-content]')
  const { section, lesson } = dokkaiLocation(hash) ?? {}
  try {
    if (section === 'cards') {
      flashcardView(content)
      return
    }
    if (section === 'tips') {
      const markup = await resource('tips.html')
      if (!container.isConnected) return
      content.innerHTML = `<div class="dokkai-tips">${markup}</div>`
      internalAnchors(content)
      return
    }
    const index = await resource('index.json', 'json')
    if (!container.isConnected) return
    const exam = index.exams.find(item => item.date === section)
    if (!exam) {
      content.innerHTML = examList(index)
      return
    }
    if (!attempts.has(exam.date)) attempts.set(exam.date, new Map())
    const answers = attempts.get(exam.date)
    const selected = exam.lessons.find(item => item.number === lesson)
    const markup = selected ? await resource(`${exam.date}/${selected.number}.html`) : ''
    if (!container.isConnected) return
    content.innerHTML = examView(exam, index.revision, selected, answers) + markup
    if (selected) activateLesson(content, exam, selected, answers)
  } catch (error) {
    if (!container.isConnected) return
    console.error(error)
    content.innerHTML = `<section class="panel content-panel"><p lang="vi">Chưa mở được nội dung N2. Hãy thử lại.</p>
      <div class="actions"><button class="button secondary" type="button" data-dokkai-retry>Thử lại</button>
      ${button(standalone, 'Mở Dokkai')}</div></section>`
    content.querySelector('[data-dokkai-retry]').addEventListener('click', () => void mountDokkai(container, hash), { once: true })
  }
}
