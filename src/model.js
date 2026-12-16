import { createEmptyCard, fsrs, Rating, State } from 'ts-fsrs'
import { validAdventure } from './n3-adventure-state.js'

export const dimensions = { recognition: 'Nhận biết', production: 'Sản sinh' }
export const ratings = { Again: 'Quên', Hard: 'Khó', Good: 'Tốt', Easy: 'Dễ' }
export const levels = ['N1', 'N2', 'N3']
export const schedule = fsrs({ request_retention: 0.9, enable_fuzz: false })

export function emptyState() {
  return { version: 1, packs: {}, cards: {}, events: [], units: {}, articles: [], examples: [], dismissed: {} }
}

export function validatePack(pack) {
  if (pack?.format !== 'kotoba-curriculum' || pack.version !== 1 || !levels.includes(pack.level)
      || typeof pack.datasetId !== 'string' || !matchId(pack.datasetId) || !Array.isArray(pack.items) || !pack.items.length) {
    throw new Error('Gói giáo trình không đúng định dạng.')
  }
  const ids = new Map()
  for (const item of pack.items) {
    if (!item || !['vocabulary', 'grammar'].includes(item.kind)
        || !matchId(item.id) || ids.has(item.id)
        || typeof item.jp !== 'string' || !item.jp.trim() || typeof item.vi !== 'string'
        || !['kana', 'han', 'en', 'note', 'chapter', 'pos'].every(field => item[field] === undefined || typeof item[field] === 'string')
        || (item.alternativeSpellings !== undefined && (!Array.isArray(item.alternativeSpellings)
          || !item.alternativeSpellings.every(spelling => typeof spelling === 'string' && spelling.trim())))
        || (item.replacedBy !== undefined && (item.kind !== 'vocabulary' || !matchId(item.replacedBy)))
        || !Array.isArray(item.sources)
        || !item.sources.every(source => typeof source?.location === 'string')
        || (item.examples !== undefined && (!Array.isArray(item.examples) || !item.examples.every(example =>
          typeof example?.jp === 'string' && typeof example?.vi === 'string')))) {
      throw new Error('Gói giáo trình có mục thiếu dữ liệu hoặc trùng ID.')
    }
    ids.set(item.id, item)
  }
  for (const item of ids.values()) {
    if (!item.replacedBy) continue
    const target = ids.get(item.replacedBy)
    if (target?.kind !== 'vocabulary' || target.replacedBy) {
      throw new Error('Gói giáo trình có liên kết từ vựng không hợp lệ.')
    }
  }
  return pack
}

function matchId(id) {
  return typeof id === 'string' && /^[a-z0-9][\w-]*$/i.test(id) && !Object.hasOwn(Object.prototype, id)
}

export function validateBackup(backup) {
  if (backup?.format !== 'kotoba-backup' || backup.version !== 1 || backup.data?.version !== 1) {
    throw new Error('Bản sao lưu không đúng định dạng hoặc phiên bản.')
  }
  const data = backup.data
  const isRecord = value => value && typeof value === 'object' && !Array.isArray(value)
  if (![data.packs, data.cards, data.units, data.dismissed].every(isRecord)
      || ![data.events, data.articles, data.examples].every(Array.isArray)) {
    throw new Error('Bản sao lưu thiếu dữ liệu.')
  }
  if (data.adventure !== undefined && !validAdventure(data.adventure)) {
    throw new Error('Bản sao lưu có tiến độ Adventure không hợp lệ.')
  }
  for (const [id, pack] of Object.entries(data.packs)) {
    if (validatePack(pack).datasetId !== id) throw new Error('Bản sao lưu có ID giáo trình không hợp lệ.')
  }
  for (const [key, card] of Object.entries(data.cards)) {
    if (!card || !matchId(card.itemId) || key !== cardKey(card.itemId, card.dimension) || !Object.hasOwn(dimensions, card.dimension)
        || !Number.isFinite(Date.parse(card.due)) || ![State.New, State.Learning, State.Review, State.Relearning].includes(card.state)
        || ![card.reps, card.lapses, card.stability, card.difficulty, card.scheduled_days, card.learning_steps].every(Number.isFinite)) {
      throw new Error('Bản sao lưu có thẻ ôn không hợp lệ.')
    }
  }
  if (!Object.values(data.units).every(stage => Number.isInteger(stage) && stage >= 0 && stage <= 5)
      || !data.events.every(event => typeof event?.type === 'string' && Number.isFinite(Date.parse(event.at))
        && (event.ids === undefined || (Array.isArray(event.ids) && event.ids.every(matchId))))
      || !data.articles.every(article => typeof article?.id === 'string' && typeof article.title === 'string'
        && typeof article.text === 'string' && Number.isFinite(Date.parse(article.at)))
      || !data.examples.every(example => typeof example?.id === 'string' && typeof example.quote === 'string')) {
    throw new Error('Bản sao lưu có lịch sử hoặc bài đọc không hợp lệ.')
  }
  return data
}

export function cardKey(itemId, dimension) {
  return `${itemId}:${dimension}`
}

function addEvent(data, event, at = new Date()) {
  data.events.push({ ...event, id: crypto.randomUUID(), at: at.toISOString() })
}

export function enroll(data, id, now = new Date(), equivalentId) {
  let added = false
  for (const dimension of Object.keys(dimensions)) {
    const key = cardKey(id, dimension)
    if (data.cards[key] || (equivalentId && data.cards[cardKey(equivalentId, dimension)])) continue
    data.cards[key] = { ...createEmptyCard(now), itemId: id, dimension }
    added = true
  }
  if (added) addEvent(data, { type: 'started', itemId: id }, now)
}

export function grade(data, key, rating, expectedReps, now = new Date()) {
  const card = data.cards[key]
  if (!card || card.reps !== expectedReps || !Object.hasOwn(ratings, rating)) return false
  const { card: scheduled } = schedule.next(card, now, Rating[rating])
  data.cards[key] = { ...scheduled, itemId: card.itemId, dimension: card.dimension }
  addEvent(data, { type: 'review', itemId: card.itemId, dimension: card.dimension, rating }, now)
  return true
}

export function recordChoukaiAttempt(data, question, choice) {
  addEvent(data, { type: 'choukai', level: question.level, year: question.year, month: question.month,
    mondai: question.mondai, questionId: question.question_id, choice, correct: String(question.correct_answer) === choice })
}

export function practice(data, ids, mode, result, assistance) {
  addEvent(data, { type: 'practice', ids, mode, result, assistance })
}

export function saveArticle(data, article, ids) {
  data.articles.push(article)
  const uniqueIds = [...new Set(ids)]
  if (uniqueIds.length) addEvent(data, { type: 'encounter', articleId: article.id, ids: uniqueIds })
}

export function deleteExample(data, id) {
  data.examples = data.examples.filter(example => example.id !== id)
}
export function deleteArticle(data, id) {
  data.articles = data.articles.filter(article => article.id !== id)
}
export function dueQueue(data, itemIds, now = new Date()) {
  return Object.entries(data.cards).filter(([, card]) =>
    itemIds.has(card.itemId) && new Date(card.due) <= now)
    .sort(([, a], [, b]) => new Date(a.due) - new Date(b.due))
}

export function localDayStart(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function statusFor(data, itemId, dimension) {
  const card = data.cards[cardKey(itemId, dimension)]
  if (!card) return 'Mới'
  if (card.state === State.New || card.state === State.Learning) return 'Đang học'
  if (card.state === State.Relearning) return 'Học lại'
  if (card.state === State.Review && card.stability >= 30) {
    const history = data.events.filter(event => event.type === 'review' && event.itemId === itemId && event.dimension === dimension)
    const sinceLapse = history.slice(history.findLastIndex(event => event.rating === 'Again') + 1)
    if (new Set(sinceLapse.map(event => localDayStart(new Date(event.at)).getTime())).size >= 3) return 'Ghi nhớ ổn định'
  }
  return 'Đang ôn'
}

export function recommendations(data, items, now = new Date()) {
  const cutoff = new Date(now.getTime() - 30 * 86400000)
  const frequency = new Map()
  for (const event of data.events) {
    if (event.type !== 'encounter') continue
    const recent = new Date(event.at) >= cutoff
    for (const id of event.ids ?? []) {
      const current = frequency.get(id) ?? { hits: 0, recent: 0 }
      current.hits++
      if (recent) current.recent++
      frequency.set(id, current)
    }
  }
  return items.filter(item => frequency.has(item.id) && !data.cards[cardKey(item.id, 'recognition')] && !data.dismissed[item.id])
    .map(item => ({ item, ...frequency.get(item.id) }))
    .sort((a, b) => b.recent - a.recent || b.hits - a.hits || Number(Boolean(b.item.domains.length)) - Number(Boolean(a.item.domains.length)) || a.item.id.localeCompare(b.item.id))
}
