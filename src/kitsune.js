import { statusFor } from './model.js'
import { domainMap, lessonUnits } from './curriculum.js'

export const seasons = { spring: 'Xuân · Sakura', summer: 'Hạ · Cẩm tú cầu', autumn: 'Thu · Momiji', winter: 'Đông · Tuyết' }
export const poses = { sitting: 'Ngồi', sleeping: 'Ngủ', reading: 'Đọc sách', studying: 'Học bài', eating: 'Ăn', playing: 'Chơi', celebrating: 'Ăn mừng' }
export const stages = [
  { at: 1, label: 'Baby Kitsune', home: 'Căn phòng nhỏ', art: 'room' },
  { at: 10, label: 'Little Kitsune', home: 'Nhà gỗ ấm áp', art: 'cottage', days: 7, retained: 3 },
  { at: 30, label: 'Growing Kitsune', home: 'Nhà hoa anh đào', art: 'sakura', days: 21, retained: 20 },
  { at: 60, label: 'Magical Kitsune', home: 'Khu vườn nhiệm màu', art: 'sanctuary', days: 45, retained: 60 },
  { at: 100, label: 'Legendary Kitsune', home: 'Khu vườn nhiệm màu', art: 'sanctuary', days: 100, retained: 140 },
]

export const items = [
  { id: 'kimono', category: 'wear', label: 'Kimono sakura', needs: 'Hoàn thành bài học tích hợp', rule: 'unit' },
  { id: 'strawberry', category: 'wear', label: 'Mũ dâu tây', needs: 'Hoàn thành một câu tự viết đã tự đánh giá', rule: 'sentence' },
  { id: 'beret', category: 'wear', label: 'Mũ beret matcha', needs: 'Ôn tập vào 7 ngày khác nhau', rule: 'days', at: 7 },
  { id: 'glasses', category: 'wear', label: 'Kính học giả', needs: 'Làm đúng một bài Grammar Drill', rule: 'drill' },
  { id: 'scarf', category: 'wear', label: 'Khăn len mùa đông', needs: 'Ôn tập vào 14 ngày khác nhau', rule: 'days', at: 14 },
  { id: 'wizard', category: 'wear', label: 'Mũ phép tím', needs: 'Đạt cấp 60', rule: 'level', at: 60 },
  { id: 'blossom', category: 'wear', label: 'Kẹp tóc hoa anh đào', needs: 'Lưu 3 bài đọc khác nhau có kiến thức đã nhận diện', rule: 'read', at: 3 },
  { id: 'festival', category: 'wear', label: 'Yukata lễ hội', needs: 'Đạt cấp 30', rule: 'level', at: 30 },
  { id: 'shelf', category: 'furniture', label: 'Kệ sách gỗ', needs: 'Lưu một bài đọc có kiến thức đã nhận diện', rule: 'read', at: 1 },
  { id: 'desk', category: 'furniture', label: 'Bàn học Nhật', needs: 'Hoàn thành bài học tích hợp', rule: 'unit' },
  { id: 'lamp', category: 'furniture', label: 'Đèn đọc sách', needs: 'Ôn tập vào 3 ngày khác nhau', rule: 'days', at: 3 },
  { id: 'cushion', category: 'furniture', label: 'Đệm hoa anh đào', needs: 'Đồ có sẵn trong phòng', rule: 'starter' },
  { id: 'tea', category: 'furniture', label: 'Bộ trà tí hon', needs: 'Ghi nhớ ổn định 5 mục trong một chủ đề', rule: 'topic' },
  { id: 'bed', category: 'furniture', label: 'Giường tatami', needs: 'Đạt cấp 10', rule: 'level', at: 10 },
  { id: 'plant', category: 'furniture', label: 'Chậu hoa', needs: 'Lưu 2 bài đọc khác nhau có kiến thức đã nhận diện', rule: 'read', at: 2 },
  { id: 'garden', category: 'furniture', label: 'Trang trí vườn', needs: 'Đạt cấp 30', rule: 'level', at: 30 },
  { id: 'taiyaki', category: 'keepsake', label: 'Bánh taiyaki', needs: 'Hoàn thành bài học tích hợp', rule: 'unit' },
  { id: 'toy', category: 'keepsake', label: 'Cáo gỗ & bóng', needs: 'Làm đúng một bài Grammar Drill', rule: 'drill' },
  { id: 'book', category: 'keepsake', label: 'Sách Nhật tí hon', needs: 'Lưu một bài đọc có kiến thức đã nhận diện', rule: 'read', at: 1 },
]

const itemIds = new Set(items.map(item => item.id))
const lessonsById = new Map(lessonUnits.map(lesson => [lesson.id, lesson]))
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' })
const pointsPerLevel = 30
export const gameDay = timestamp => dayFormat.format(new Date(timestamp))

export function emptyGame() {
  return { version: 1, name: 'Kitsune', season: 'spring', pose: 'sitting', focus: false,
    wear: '', furniture: 'cushion', credit: {}, collection: {} }
}

export function restoreGame(value) {
  const game = emptyGame()
  if (value?.version !== 1) return game
  if (typeof value.name === 'string' && value.name.trim()) game.name = [...value.name.trim()].slice(0, 24).join('')
  if (Object.hasOwn(seasons, value.season)) game.season = value.season
  if (Object.hasOwn(poses, value.pose)) game.pose = value.pose
  game.focus = value.focus === true
  for (const [key, record] of Object.entries(value.credit ?? {})) {
    if (!/^(review|drill|sentence|reading|unit|retained|topic):[\w:.-]{1,160}$/.test(key)
        || !Number.isInteger(record?.xp) || record.xp < 1 || record.xp > 100
        || !Number.isFinite(Date.parse(record.at))) continue
    game.credit[key] = { xp: record.xp, at: record.at }
  }
  for (const [id, at] of Object.entries(value.collection ?? {})) {
    if (itemIds.has(id) && Number.isFinite(Date.parse(at))) game.collection[id] = at
  }
  for (const slot of ['wear', 'furniture']) {
    if (value[slot] === '' || items.some(item => item.category === slot && item.id === value[slot] && Object.hasOwn(game.collection, item.id))) {
      game[slot] = value[slot]
    }
  }
  return game
}

function articleKey(text) {
  let hash = 2166136261
  for (const char of text.normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '')) {
    hash = Math.imul(hash ^ char.codePointAt(0), 16777619)
  }
  return (hash >>> 0).toString(36)
}

export function growth(game, now = new Date()) {
  const today = gameDay(now)
  const reviews = new Set()
  let xp = 0
  let retained = 0
  let reviewsToday = 0
  let learnedToday = false
  let readToday = false
  const counts = { drill: 0, sentence: 0, reading: 0, unit: 0, topic: 0 }
  for (const [key, { xp: amount, at }] of Object.entries(game.credit)) {
    xp += amount
    const [kind, day] = key.split(':', 2)
    if (kind === 'retained') retained++
    if (kind === 'review') {
      reviews.add(day)
      if (day === today) reviewsToday++
    }
    if (Object.hasOwn(counts, kind)) counts[kind]++
    if (!learnedToday && ['unit', 'drill', 'sentence'].includes(kind) && gameDay(at) === today) learnedToday = true
    if (!readToday && kind === 'reading' && gameDay(at) === today) readToday = true
  }
  const rawLevel = 1 + Math.floor(xp / pointsPerLevel)
  let level = rawLevel
  let stage = 0
  for (let index = 1; index < stages.length; index++) {
    const next = stages[index]
    if (level < next.at) break
    if (reviews.size < next.days || retained < next.retained) {
      level = next.at - 1
      break
    }
    stage = index
  }
  return { xp, level, stage, days: reviews.size, retained, reviewsToday, learnedToday, readToday, counts,
    percent: level < rawLevel ? 100 : xp % pointsPerLevel / pointsPerLevel * 100,
    showGate: level < rawLevel, next: stages[stage + 1] }
}

export function reconcileGame(data, previous, now = new Date()) {
  const game = restoreGame(previous)
  const timestamp = now.toISOString()
  const add = (kind, id, xp, at) => {
    const key = `${kind}:${id}`
    if (!Object.hasOwn(game.credit, key)) game.credit[key] = { xp, at }
  }
  const documents = new Map(data.articles.map(article => [article.id, article.text]))
  const catalog = new Map(Object.values(data.packs).flatMap(pack => pack.items.map(item => [item.id, item])))
  const drillEvidence = new Set()
  const writingEvidence = new Set()
  for (const event of data.events) {
    if (event.type === 'review' && ['recognition', 'production'].includes(event.dimension)
        && ['Again', 'Hard', 'Good', 'Easy'].includes(event.rating) && catalog.has(event.itemId)) {
      add('review', `${gameDay(event.at)}:${event.dimension}:${event.itemId}`, 3, event.at)
    }
    if (event.type === 'practice' && event.ids?.length && event.ids.every(id => catalog.has(id))) {
      const targets = event.ids.map(id => catalog.get(id).jp)
      const signature = [...new Set(event.ids)].sort().join('.')
      const assessed = event.result?.grammar && event.result?.vocabulary && event.result?.submittedJapanese !== false
      const lesson = lessonsById.get(event.result?.lessonId ?? 'business-response')
      if (event.mode === 'drill' && event.result?.correct === true) {
        add('drill', signature, 12, event.at)
        if (lesson && targets.includes(lesson.drill.target)) drillEvidence.add(lesson.id)
      }
      if (event.mode === 'sentence' && assessed) {
        add('sentence', signature, 18, event.at)
        if (lesson && lesson.practice.targets.every(target => targets.includes(target))) writingEvidence.add(lesson.id)
      }
    }
    if (event.type === 'encounter' && event.ids?.some(id => catalog.has(id))) {
      const article = documents.get(event.articleId)
      if (article && /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]{2}/u.test(article)) {
        add('reading', articleKey(article), 12, event.at)
      }
    }
  }
  for (const lesson of lessonUnits) {
    if (data.units[lesson.id] === lesson.stages.length && drillEvidence.has(lesson.id) && writingEvidence.has(lesson.id)) {
      add('unit', lesson.id, 30, timestamp)
    }
  }
  for (const card of Object.values(data.cards)) {
    if (card.stability >= 30 && catalog.has(card.itemId) && !game.credit[`retained:${card.itemId}`]
        && statusFor(data, card.itemId, card.dimension) === 'Ghi nhớ ổn định') {
      add('retained', card.itemId, 14, timestamp)
    }
  }
  const retained = [...catalog.values()].filter(item => game.credit[`retained:${item.id}`])
  domainMap.forEach(([, words], index) => {
    if (new Set(retained.filter(item => item.kind === 'vocabulary' && words.has(item.jp)).map(item => item.jp)).size >= 5) {
      add('topic', index, 26, timestamp)
    }
  })

  const summary = growth(game, now)
  const progress = { starter: 1, level: summary.level, days: summary.days, read: summary.counts.reading, ...summary.counts }
  for (const item of items) {
    if (!Object.hasOwn(game.collection, item.id) && progress[item.rule] >= (item.at ?? 1)) game.collection[item.id] = timestamp
  }
  return game
}

export function updateGame(game, change) {
  const next = restoreGame({ ...game, ...change })
  Object.assign(game, next)
}
