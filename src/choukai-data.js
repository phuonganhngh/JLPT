export const choukaiLevels = ['N1', 'N3']
export const mondaiNames = {
  N1: ['課題理解', 'ポイント理解', '概要理解', '即時応答', '統合理解'],
  N3: ['課題理解', 'ポイント理解', '概要理解', '発話表現', '即時応答'],
}

const datePattern = /^20\d{2}-(?:0[1-9]|1[0-2])$/
const safeFile = /^[\w-]+\.mp3$/i
const n1AudioFile = /^N1_(20\d{2})-(0[1-9]|1[0-2])_M0[1-5](?:_correct)?\.mp3$/
export const examDate = entry => `${entry.year}-${String(entry.month).padStart(2, '0')}`
export const sectionKey = (level, date, mondai) => `${level}_${date}_M0${mondai}`

export function choukaiRoute(hash) {
  const [, level, order, date, mondai, question] = hash.slice(1).split('/')
  return {
    level: choukaiLevels.find(item => item.toLowerCase() === level),
    order: order === 'type' ? 'type' : 'year',
    date: datePattern.test(date ?? '') ? date : '',
    mondai: /^[1-5]$/.test(mondai ?? '') ? Number(mondai) : 1,
    question: /^\d{1,3}$/.test(question ?? '') ? Number(question) : 1,
  }
}

export function choukaiHash({level, order, date, mondai, question}) {
  return ['#choukai', level.toLowerCase(), order, date ?? '', mondai, question].join('/')
}

export function indexChoukai(catalog, lessons) {
  if (catalog?.version !== 1 || lessons?.version !== 1) throw new Error('Unsupported Choukai data version')
  const sections = new Map(), groups = new Map(), questions = new Map(), ids = new Set()
  const valid = entry => choukaiLevels.includes(entry.level) && datePattern.test(examDate(entry))
    && Number.isInteger(entry.mondai) && entry.mondai >= 1 && entry.mondai <= 5
  const key = entry => sectionKey(entry.level, examDate(entry), entry.mondai)
  for (const item of catalog.sections) {
    if (!valid(item) || sections.has(key(item))) throw new Error('Invalid Choukai audio manifest')
    sections.set(key(item), item)
  }
  for (const group of lessons.groups ?? []) {
    if (!valid(group) || !group.question_group_id || groups.has(group.question_group_id)) {
      throw new Error('Invalid Choukai question group')
    }
    groups.set(group.question_group_id, group)
    if (!sections.has(key(group))) sections.set(key(group), group)
  }
  for (const question of lessons.questions) {
    if (!valid(question) || !Number.isInteger(question.question_number) || question.question_number < 1
        || typeof question.question_id !== 'string' || !question.question_id || ids.has(question.question_id)) {
      throw new Error('Invalid Choukai question')
    }
    if (question.question_group_id) {
      const group = groups.get(question.question_group_id)
      if (!group || key(group) !== key(question)) throw new Error('Invalid Choukai group reference')
    }
    if (!sections.has(key(question))) sections.set(key(question), {
      level: question.level, year: question.year, month: question.month, mondai: question.mondai,
    })
    ids.add(question.question_id)
    const list = questions.get(key(question)) ?? []
    if (list.some(item => item.question_number === question.question_number)) throw new Error('Duplicate Choukai question number')
    list.push(question)
    questions.set(key(question), list)
  }
  for (const list of questions.values()) list.sort((a, b) => a.question_number - b.question_number)
  return { sections, groups, questions }
}

export function choukaiSelection(index, level, route) {
  const sections = [...index.sections.values()].filter(item => item.level === level)
  const dates = [...new Set(sections.map(examDate))].sort().reverse()
  const datesForMondai = [...new Set(sections.filter(item => item.mondai === route.mondai).map(examDate))].sort().reverse()
  const choices = route.order === 'type' ? datesForMondai : dates
  const date = choices.includes(route.date) ? route.date : choices[0]
  const key = sectionKey(level, date, route.mondai)
  const questions = index.questions.get(key) ?? []
  const question = questions.find(item => item.question_number === route.question) ?? questions[0]
  return {
    ...route, level, date, choices, questions, question,
    group: index.groups.get(question?.question_group_id),
    section: index.sections.get(key),
  }
}

export function choiceList(question) {
  if (!Array.isArray(question?.options)) return []
  return question.options.map((option, index) => {
    if (typeof option === 'object' && option !== null) return {id: String(option.id ?? index + 1), text: option.text ?? ''}
    return {id: String(index + 1), text: typeof option === 'string' ? option : ''}
  })
}

export function hasPrintedChoices(question) {
  return question?.level === 'N1' && [1, 2].includes(question.mondai)
    && question.choice_presentation === 'printed'
    && Array.isArray(question.question_text)
    && question.question_text.some(block => block?.type === 'image'
      && /^source\/[a-z0-9_/-]+\.webp$/i.test(block.src ?? ''))
}

export function gradedQuestion(question) {
  if (!question || question.data_status !== 'ready'
      || (question.answer_verification_status ?? question.verification_status) !== 'verified') return false
  const options = choiceList(question)
  if (hasPrintedChoices(question)) {
    return options.map(option => option.id).join(',') === '1,2,3,4'
      && options.some(option => option.id === String(question.correct_answer))
  }
  return options.length > 1 && new Set(options.map(option => option.id)).size === options.length
    && options.some(option => option.id === String(question.correct_answer))
    && (question.mondai > 2 || options.every(option => typeof option.text === 'string' && option.text.trim()))
}

export function verifiedInterval(question, group, file = undefined) {
  for (const entry of [question, group]) {
    if (!entry || (entry.timestamp_verification_status ?? entry.verification_status) !== 'verified') continue
    if (entry.audio_file && file && entry.audio_file !== file) continue
    const {audio_start: start, audio_end: end} = entry
    if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && end > start) return { start, end }
  }
  return undefined
}

export function createChoukaiAudioManager(base, n1PagesBase) {
  return (section, group, question, correctOnly) => {
    const variant = [section, group, question].find(item => item?.correct_audio)
    const candidate = correctOnly ? variant?.correct_audio
      : question?.audio_file ?? group?.audio_file ?? section?.audio_file
    const file = typeof candidate === 'string' ? candidate : candidate?.file
    const verification = typeof candidate === 'string'
      ? variant?.correct_audio_verification_status : candidate?.verification_status
    if (!safeFile.test(file ?? '') || (correctOnly && verification !== 'verified')) return undefined
    const exam = n1PagesBase && n1AudioFile.exec(file)
    const directory = exam ? n1PagesBase : base
    const path = exam ? `${exam[1]}/${exam[2]}/${encodeURIComponent(file)}` : encodeURIComponent(file)
    const root = new URL(directory.endsWith('/') ? directory : directory + '/', globalThis.document?.baseURI)
    if (!['http:', 'https:'].includes(root.protocol)) return undefined
    return { file, url: new URL(path, root).href }
  }
}

export function choukaiProgress(events, level) {
  const attempts = events.filter(event => event.type === 'choukai' && event.level === level)
  const latest = new Map()
  for (const event of attempts) {
    if (!latest.has(event.questionId) || latest.get(event.questionId).at <= event.at) latest.set(event.questionId, event)
  }
  return { attempts: attempts.length, answered: latest.size, correct: [...latest.values()].filter(event => event.correct).length, latest }
}
