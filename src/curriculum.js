import { additionalLessons, lessonGlosses } from './lesson-data.js'
import { supplementalVocabulary } from './vocabulary-memory.js'

export const domainMap = [
  ['Kinh doanh', '収益 経費 経営 業績 削減 規模 簿記 主導 契約 黒字 赤字 部署'],
  ['Marketing', '顧客 宣伝 促進 口コミ 市場 反応 改善'],
  ['Digital marketing', '分析 媒体 宣伝 普及 促進 反応'],
  ['Nhân sự', '人材 雇用 勤務 部署 解雇 賃金 育成 異動 適応 継続'],
  ['Luật lao động', '解雇 契約 賃金 義務 違反 補償'],
  ['Bảo hiểm xã hội', '給付 徴収 負担 補償 免除'],
  ['Thuế Nhật Bản', '申告 控除 徴収 経費 免除 利子'],
  ['Sức khỏe tâm thần', '緩和 自我 苦痛 憂慮 負担'],
  ['Khách sạn và du lịch', '行楽 徒歩 繁盛 路地 施設'],
].map(([name, words]) => [name, new Set(words.split(' '))])

const english = {
  ...lessonGlosses,
  '収益': 'earnings / profit', '経費': 'expenses', '削減': 'reduction', '顧客': 'customer',
  '業績': 'performance', '分析': 'analysis', '規模': 'scale', '媒体': 'medium / media',
  '宣伝': 'promotion', '人材': 'human resources / talent', '雇用': 'employment', '控除': 'deduction',
  '申告': 'declaration', '給付': 'benefit / provision', '解雇': 'dismissal', '契約': 'contract',
  '緩和': 'alleviation', '行楽': 'outing / recreation', '免除': 'exemption',
  'N を余儀なくされる': 'be forced to', 'N を踏まえて': 'based on / taking into account',
}

export const unit = {
  id: 'business-response',
  title: 'Ứng phó khi doanh thu giảm',
  description: 'Kết nối từ vựng kinh doanh với cách nêu căn cứ và diễn đạt một quyết định bắt buộc.',
  words: ['収益', '経費', '削減', '業績', '顧客', '分析', '規模', '宣伝'],
  patterns: ['N を余儀なくされる', 'N を踏まえて'],
  stages: ['Bản đồ từ vựng', 'Học từ vựng', 'Học ngữ pháp', 'Luyện tập tích hợp', 'Tổng kết'],
}

export const unitPractice = {
  promptVi: 'Doanh thu giảm buộc công ty phải cắt giảm chi phí.',
  promptEn: 'Falling earnings forced the company to cut expenses.',
  example: '収益の減少により、会社は経費の削減を余儀なくされた。',
  targets: ['収益', '経費', '削減', 'N を余儀なくされる'],
}

export const lessonUnits = [
  { ...unit, practice: unitPractice, drill: {
    instruction: 'Chọn mẫu để nêu căn cứ',
    prompt: '今年の業績（　）、来期の計画を立てた。',
    options: ['を踏まえて', 'を余儀なくされた', 'ならでは'],
    answer: 0, target: 'N を踏まえて',
    explanation: 'Mẫu này chỉ căn cứ để lập kế hoạch.',
  } },
  ...additionalLessons.map(lesson => ({ ...lesson, stages: unit.stages })),
]

export function availableUnits(items, level) {
  if (level !== 'N1') return []
  return lessonUnits.filter(lesson => {
    const { words, grammar } = unitItems(items, lesson)
    return words.length === lesson.words.length && grammar.length === lesson.patterns.length
  })
}

export function catalogs(data, level) {
  const items = new Map()
  for (const pack of Object.values(data.packs).filter(value => value.level === level)) {
    for (const item of pack.items) {
      items.set(item.id, {
        ...item, en: item.en || english[item.jp] || '',
        domains: domainMap.filter(([, words]) => words.has(item.jp)).map(([name]) => name),
      })
    }
  }
  const entries = [...items.values()]
  if (level === 'N1' && data.packs['tettei-new-n1']?.level === level) entries.push(...supplementalVocabulary(entries))
  return entries
}

export function unitItems(items, lesson = unit) {
  const byName = new Map(items.map(item => [`${item.kind}:${item.jp}`, item]))
  return {
    words: lesson.words.map(name => byName.get(`vocabulary:${name}`)).filter(Boolean),
    grammar: lesson.patterns.map(name => byName.get(`grammar:${name}`)).filter(Boolean),
  }
}

export function relatedWords(item, items) {
  const kanji = item.jp.match(/\p{Script=Han}/gu) ?? []
  return items.filter(other => other.id !== item.id && other.kind === 'vocabulary' &&
    (item.domains.some(domain => other.domains.includes(domain)) || kanji.some(char => other.jp.includes(char))))
    .slice(0, 8)
}

export const grammarDetectionRules = {
  'N を余儀なくされる': /を余儀なくさ(?:れる|れた|れて|れます)/gu,
  'N を踏まえて': /を踏まえ(?:て|た|る)/gu,
  'N を皮切りに': /を皮切りに/gu,
  'N ならでは': /ならでは(?:の)?/gu,
  '〜とあって': /とあって(?!は)/gu,
  '〜とあっては': /とあっては/gu,
  'N ごとき': /のごと(?:き|く|し)/gu,
  'Vる やいなや': /や(?:否や|いなや)/gu,
  '〜を機に': /を機に/gu,
  '〜に先立ち': /に先立(?:ち|って|つ)/gu,
  'N いかんでは': /いかんでは/gu,
  'N と相まって': /(?:と|が)相まって/gu,
  'N はおろか': /はおろか/gu,
  '〜べからず': /べからず/gu,
}
