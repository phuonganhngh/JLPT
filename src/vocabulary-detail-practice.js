import { escape } from './markup.js'
import { ui } from './ui-ja.js'

const normalize = value => value.normalize('NFKC').trim().replace(/[\s。．]+$/gu, '')
const kana = value => normalize(value).replace(/[ァ-ヶ]/gu, char => String.fromCodePoint(char.codePointAt(0) - 0x60))
const unique = values => [...new Set(values.filter(Boolean))]

export function acceptsVocabularyAnswer(task, answer) {
  const compare = task.reading ? kana : normalize
  return task.answers.some(value => compare(value) === compare(answer))
}

export function practiceTasks(item, items, comparison, examples) {
  const spellings = unique([item.jp, ...(item.alternativeSpellings ?? []), item.suruForm])
  const readings = unique([item.kana, item.suruKana])
  const peers = [...(comparison?.cards.map(card => card.entry) ?? []), ...items]
    .filter(entry => entry.kind === 'vocabulary' && (entry.jp !== item.jp || entry.kana !== item.kana) && !entry.replacedBy)
  const choice = (key, label, prompt, answer, alternatives, reading = false) => {
    const answers = reading ? readings : [answer]
    const distractors = unique(alternatives).filter(value => !acceptsVocabularyAnswer({ answers, reading }, value)).slice(0, 3)
    const options = distractors.length ? [answer, ...distractors].sort((first, second) => first.localeCompare(second, 'ja')) : []
    return { key, label, prompt, answers, options, dimension: 'recognition', reading }
  }
  const tasks = []
  const ambiguousSpelling = peers.some(entry => entry.jp === item.jp && entry.kana && entry.kana !== item.kana)
  const readingPrompt = ambiguousSpelling && item.vi ? `${item.jp} · ${item.vi}` : item.jp
  const meaningPrompt = ambiguousSpelling && item.kana ? `${item.jp}（${item.kana}）` : item.jp
  if (item.kana && (!ambiguousSpelling || item.vi)) tasks.push(choice('kana', '読み方を選ぶ', readingPrompt, item.kana, peers.map(entry => entry.kana), true))
  if (item.vi && (!ambiguousSpelling || item.kana)) tasks.push(choice('meaning', '意味を選ぶ', meaningPrompt, item.vi, peers.map(entry => entry.vi)))
  const confusable = comparison?.cards.filter(card => card.entry.id !== item.id && card.kana === item.kana)
  if (confusable?.length && item.vi) {
    tasks.push(choice('homophone', '同音異義語を選ぶ', [item.kana, item.vi].join(' · '), item.jp, confusable.map(card => card.word)))
  }
  const otherGlyphs = comparison?.kind === 'glyph' ? comparison.cards.filter(card => card.entry.id !== item.id) : []
  if (otherGlyphs.length && item.vi) {
    tasks.push(choice('glyph', '似た漢字を見分ける', [item.kana, item.vi].filter(Boolean).join(' · '), item.jp, otherGlyphs.map(card => card.word)))
  }
  if (item.vi) tasks.push({ key: 'recall', label: '意味から日本語を書く', prompt: item.vi, answers: unique([...spellings, ...readings]), dimension: 'production', reading: true })
  if (item.kana && /\p{Script=Han}/u.test(item.jp)) {
    tasks.push({ key: 'spelling', label: 'かなから漢字を書く', prompt: [item.kana, item.vi].filter(Boolean).join(' · '),
      answers: spellings.filter(spelling => /\p{Script=Han}/u.test(spelling)), dimension: 'production' })
  }
  // A verified spelling can be removed without modifying the example on the examples tab.
  // Suppress fill-in when inflection or token boundaries make the target ambiguous.
  const escaped = item.jp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const blank = new RegExp(`(?<!\\p{Script=Han})${escaped}(?!\\p{Script=Han}|[すしさせっ])`, 'u')
  const example = !ambiguousSpelling && examples.find(row => blank.test(row.jp))
  if (example) {
    tasks.push({ key: 'blank', label: '空欄に入れる', prompt: example.jp.replace(blank, '［　］'), hint: example.vi,
      answers: unique([item.jp, item.kana, ...(item.alternativeSpellings ?? [])]), dimension: 'production', reading: true })
  }
  if (examples.length) {
    tasks.push({ key: 'sentence', label: '例文を作る', prompt: item.jp, answers: [examples[0].jp], hint: examples[0].vi, dimension: 'production', selfCheck: true })
  }
  return tasks
}

export function renderVocabularyPractice(tasks) {
  if (tasks.every(task => task.translation)) return `<form class="vocab-practice" aria-label="翻訳練習">
    <strong>翻訳練習</strong><small>ベトナム語 → 日本語</small>
    <div class="vocab-translation-nav"><button type="button" class="button secondary" data-vocab-practice="previous">前へ</button>
      <span class="vocab-translation-count" aria-live="polite"></span>
      <button type="button" class="button secondary" data-vocab-practice="next">次へ</button></div>
    <input type="hidden" name="task" value="${tasks[0].key}">
    <div class="vocab-practice-question"></div>
    <div class="vocab-practice-actions"><button type="submit" class="button primary">${ui.checkAnswers}</button>
      <button type="button" class="button secondary" data-vocab-practice="reveal">答えを見る</button>
      <button type="button" class="button secondary" data-vocab-practice="retry">もう一度</button></div>
    <p class="vocab-practice-feedback" role="status"></p></form>`
  return `<form class="vocab-practice" aria-label="${ui.practice}">
    <label><span>練習の種類</span><select name="task">${Object.entries({ recognition: '認識練習', production: '産出練習' }).map(([dimension, label]) => {
      const group = tasks.filter(task => task.dimension === dimension)
      return group.length ? `<optgroup label="${label}">${group.map(task => `<option value="${task.key}">${task.label}</option>`).join('')}</optgroup>` : ''
    }).join('')}</select></label>
    <div class="vocab-practice-question"></div>
    <div class="vocab-practice-actions"><button type="submit" class="button primary">${ui.checkAnswers}</button>
      <button type="button" class="button secondary" data-vocab-practice="reveal">答えを見る</button>
      <button type="button" class="button secondary" data-vocab-practice="retry">もう一度</button></div>
    <p class="vocab-practice-feedback" role="status"></p>
  </form>`
}

export function attachVocabularyPractice(form, tasks, record) {
  const question = form.querySelector('.vocab-practice-question')
  const feedback = form.querySelector('.vocab-practice-feedback')
  const check = form.querySelector('button[type=submit]')
  const selected = () => tasks.find(task => task.key === form.elements.task.value)
  function reset() {
    const task = selected()
    if (!task) return
    question.innerHTML = `<strong>${escape(task.prompt)}</strong>${task.hint && !task.selfCheck ? `<small lang="vi">${escape(task.hint)}</small>` : ''}
      ${task.options?.length
        ? `<fieldset><legend>答えを選ぶ</legend>${task.options.map(option => `<label><input type="radio" name="answer" value="${escape(option)}"> <span>${escape(option)}</span></label>`).join('')}</fieldset>`
        : task.selfCheck ? '<label>解答<textarea name="answer" lang="ja" rows="3"></textarea></label>'
          : '<label>解答<input name="answer" lang="ja" autocomplete="off" spellcheck="false"></label>'}`
    feedback.textContent = ''
    check.disabled = false
    if (task.translation) {
      const index = tasks.indexOf(task)
      form.querySelector('.vocab-translation-count').textContent = '問題 ' + (index + 1) + ' / ' + tasks.length
      form.querySelector('[data-vocab-practice="previous"]').disabled = index === 0
      form.querySelector('[data-vocab-practice="next"]').disabled = index === tasks.length - 1
    }
  }
  function reveal(task, title, explanation) {
    feedback.textContent = ''
    const result = document.createElement('strong')
    result.textContent = title
    const answer = document.createElement('span')
    answer.textContent = task.answers[0]
    const detail = document.createElement('small')
    detail.lang = 'vi'
    detail.textContent = explanation ?? (task.selfCheck ? task.hint : '')
    feedback.append(result, answer, detail)
    check.disabled = true
  }
  form.addEventListener('change', event => {
    if (event.target === form.elements.task) reset()
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const task = selected()
    const answer = String(new FormData(form).get('answer') ?? '')
    if (!task || check.disabled) return
    if (!answer.trim()) {
      feedback.textContent = '解答を入力するか選んでください。'
      return
    }
    if (task.translation) {
      const exact = acceptsVocabularyAnswer(task, answer)
      reveal(task, exact ? '正解！' : '模範解答', exact ? 'Đáp án trùng khớp.' : 'Đối chiếu nghĩa và cách dùng với câu mẫu. Cách diễn đạt khác vẫn có thể đúng.')
      if (exact) record(task, true)
      return
    }
    if (task.selfCheck) {
      reveal(task, '例文で確認', 'Đối chiếu nghĩa và cách dùng với câu mẫu. Bạn có thể diễn đạt theo cách khác.')
      return
    }
    const correct = acceptsVocabularyAnswer(task, answer)
    reveal(task, correct ? ui.correctAnswer : '不正解', correct ? '' : 'Đối chiếu với cách viết hoặc cách đọc của từ trong thẻ.')
    record(task, correct)
  })
  form.addEventListener('click', event => {
    const action = event.target.closest('[data-vocab-practice]')?.dataset.vocabPractice
    if (action === 'previous' || action === 'next') {
      const index = tasks.indexOf(selected()) + (action === 'next' ? 1 : -1)
      if (tasks[index]) { form.elements.task.value = tasks[index].key; reset() }
    }
    if (action === 'retry') reset()
    if (action === 'reveal' && selected()) reveal(selected(), '正解例')
  })
  reset()
}

export function translationTasks(item, examples, supplement) {
  const phrases = (supplement?.usage ?? []).filter(([jp,vi]) => jp && vi && !jp.includes('〜') && !jp.includes('～'))
  const rows = [...phrases.slice(0,1).map(([jp,vi]) => ({jp,vi})), ...examples].filter(row => row.jp && row.vi)
  const distinct = [...new Map(rows.map(row => [row.vi,row])).values()].slice(0,3)
  if (!distinct.length && item.jp && item.vi) distinct.push({jp:item.jp,vi:item.vi})
  return distinct.map((row,i) => ({key:'translation-'+i,label:'翻訳練習',prompt:row.vi,answers:[row.jp],dimension:'production',selfCheck:true,translation:true}))
}
