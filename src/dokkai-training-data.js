import schema from '../data/dokkai-training/v1/schema.json' with { type: 'json' }
import { dictionaryKey } from './shared-dictionary.js'

export const errorLabels = {
  E01: '語彙', E02: '意味のまとまり', E03: '係り受け', E04: '構文', E05: '論理関係',
  E06: '否定の範囲', E07: '指示関係', E08: '筆者の主張', E09: '推論', E10: '時間管理',
}

function matches(rule, value) {
  if (rule.oneOf) return rule.oneOf.filter(option => matches(option, value)).length === 1
  if (rule.enum) return rule.enum.includes(value)
  if (rule.type === 'string') return typeof value === 'string' &&
    (!rule.minLength || value.trim().length >= rule.minLength) && (!rule.pattern || new RegExp(rule.pattern).test(value))
  if (rule.type === 'integer') return Number.isInteger(value) && value >= rule.minimum
  if (rule.type === 'array') return Array.isArray(value) && value.length >= rule.minItems &&
    value.length <= (rule.maxItems ?? Infinity) && (!rule.uniqueItems || new Set(value).size === value.length) &&
    value.every(item => matches(rule.items, item))
  if (rule.type === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    rule.required.every(key => Object.hasOwn(value, key)) &&
    Object.keys(value).every(key => Object.hasOwn(rule.properties, key) && matches(rule.properties[key], value[key]))
  return false
}

export function validateExam(exam, expectedPeriod = exam?.period) {
  if (!matches(schema, exam) || exam.period !== expectedPeriod) throw new Error('Invalid Dokkai exam schema')
  const questionIds = new Set()
  for (const item of exam.items) {
    if (questionIds.has(item.questionId) || item.options.map(option => option.id).join('') !== '1234') {
      throw new Error('Invalid Dokkai question or option IDs')
    }
    questionIds.add(item.questionId)
    if (item.analysis.status !== 'complete') continue
    const { sentences, syntax, questionAnalysis } = item.analysis
    if (questionAnalysis.options.map(option => option.id).join('') !== '1234' ||
      questionAnalysis.options.some(option => option.id !== item.correctAnswer && !option.errorCodes.length) ||
      syntax.some(entry => entry.sentence > sentences.length) ||
      questionAnalysis.evidence.some(entry => !item.passage.includes(entry.quote))) {
      throw new Error('Invalid Dokkai analysis references')
    }
  }
  return exam
}

export function visibleChunks(sentence, count) {
  return sentence.chunks.slice(0, count)
}

export function answerResult(item, selection, checked) {
  if (!checked || !item.options.some(option => option.id === selection)) return null
  return { correct: selection === item.correctAnswer, answer: item.correctAnswer }
}

export function createReviewReadingLookup(lookupDictionary) {
  const requests = new Map()
  return term => {
    if (!requests.has(term)) {
      const request = Promise.resolve().then(() => lookupDictionary(dictionaryKey(term))).then(entries => {
        const readings = new Set(entries.filter(entry => entry.jp === term && entry.kana).map(entry => entry.kana))
        return readings.size === 1 ? readings.values().next().value : null
      }).catch(() => {
        requests.delete(term)
        return null
      })
      requests.set(term, request)
    }
    return requests.get(term)
  }
}
