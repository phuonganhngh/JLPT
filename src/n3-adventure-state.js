import { activities, episodes, series } from './n3-adventure-content.js'

import { v4Items, v4Targets, v4RecordId, v4TaskKeys, adaptV4, targetPractice } from './n3-adventure-v4.js'

const v4Keys = new Map([...v4Items.values()].map(x=>[v4RecordId(x.id),v4TaskKeys(adaptV4(x))]))
for (const [i,label] of [...v4Targets.keys()].entries()) v4Keys.set(v4RecordId('target-'+i),[targetPractice(label).recognition.id])
const revision = 1
const episodeIds = new Set(episodes.map(item => item.id))
const activityIds = new Set(activities.map(item => item.id))
for (const item of v4Items.values()) (item.kind === 'episode' ? episodeIds : activityIds).add(v4RecordId(item.id))
for (let i=0;i<v4Targets.size;i++) activityIds.add(v4RecordId('target-'+i))
export const stages = ['読む', '理解', '挑戦', '実践']
export const freshAdventureRecord = () => ({ revision, stage: 0, answers: {}, draft: [], completed: false, updatedAt: new Date().toISOString() })

function legacyRecord(completed = false) {
  return { ...freshAdventureRecord(), completed, legacy: true, updatedAt: '1970-01-01T00:00:00.000Z' }
}

export function migrateAdventure(saved, v1 = {}, v2 = {}, writing = {}) {
  if (saved?.version === revision) return saved
  const result = { version: revision, episodes: {}, activities: {} }
  for (const [key, complete] of Object.entries(v1)) {
    if (!/^\d+-\d+$/.test(key) || complete !== true) continue
    const [group, index] = key.split('-').map(Number)
    const id = series[group]?.episodes[index]?.id
    if (id) result.episodes[id] = legacyRecord(true)
  }
  for (const [id, complete] of Object.entries(v2)) {
    if (episodeIds.has(id) && complete === true) result.episodes[id] = legacyRecord(true)
  }
  for (const [id, text] of Object.entries(writing)) {
    if (activityIds.has(id) && typeof text === 'string' && text.trim()) {
      result.activities[id] = { ...legacyRecord(), draft: [text.slice(0, 2000)] }
    }
  }
  return result
}

export function loadLegacyAdventure(saved, local) {
  if (saved?.version === revision) return saved
  const read = key => {
    try {
      const value = JSON.parse(local?.getItem(key) ?? 'null')
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
    } catch {
      return {}
    }
  }
  return migrateAdventure(saved, read('kitsune-n3-adventure-v1'), read('kitsune-n3-adventure-v2'), read('kitsune-n3-activities-v1'))
}

export function mergeAdventureRecords(saved, pending) {
  if (!saved) return pending
  if (!pending) return saved
  const newest = Date.parse(pending.updatedAt) >= Date.parse(saved.updatedAt) ? pending : saved
  const completed = saved.completed || pending.completed
  const earned = [saved, pending].some(record => record.completed && !record.legacy)
  const completion = [pending, saved].find(record => record.completed && !record.legacy)
  return {
    ...newest, completed, legacy: !earned && (saved.legacy || pending.legacy),
    completion: completion?.completion,
  }
}

export function storeAdventureRecord(progress, kind, id, record) {
  const current = progress ?? migrateAdventure()
  return { ...current, [kind]: { ...current[kind], [id]: mergeAdventureRecords(current[kind][id], record) } }
}

export function combineAdventure(older, newer) {
  if (!older || !newer) return newer ?? older
  let result = older
  for (const kind of ['episodes', 'activities']) {
    for (const [id, record] of Object.entries(newer[kind])) result = storeAdventureRecord(result, kind, id, record)
  }
  return result
}

export function validAdventure(progress) {
  const object = value => value && typeof value === 'object' && !Array.isArray(value)
  const safeAnswer = value => typeof value === 'string' && value.length <= 2000
    || Number.isFinite(value) || Array.isArray(value) && value.length <= 20 && value.every(Number.isFinite)
  const validAnswers = (answers,id) => object(answers) && Object.entries(answers)
    .every(([key, value]) => (/^([0-9]|reading)$/.test(key) || v4Keys.get(id)?.includes(key)) && safeAnswer(value))
  const records = (value, ids) => object(value) && Object.entries(value).every(([id, record]) =>
    ids.has(id) && object(record) && record.revision === revision
    && Number.isInteger(record.stage) && record.stage >= 0 && record.stage < stages.length
    && typeof record.completed === 'boolean' && Number.isFinite(Date.parse(record.updatedAt))
    && (record.revealed === undefined || Array.isArray(record.revealed) && record.revealed.length <= 10 && record.revealed.every(i => (Number.isInteger(i) && i >= 0 && i < 10 || v4Keys.get(id)?.includes(i))))
    && validAnswers(record.answers,id) && (record.attempts === undefined || validAnswers(record.attempts,id))
    && Array.isArray(record.draft) && record.draft.length <= 3 && record.draft.every(v => typeof v === 'string' && v.length <= 2000)
    && (record.scroll === undefined || Number.isFinite(record.scroll) && record.scroll >= 0)
    && ['legacy', 'submitted', 'selfChecked', 'translated'].every(key => record[key] === undefined || typeof record[key] === 'boolean')
    && (record.completion === undefined || object(record.completion)
      && typeof record.completion.writing === 'boolean' && Number.isFinite(Date.parse(record.completion.at))))
  return object(progress) && progress.version === revision
    && records(progress.episodes, episodeIds) && records(progress.activities, activityIds)
}

export function lunarPrediction(mass) {
  if (typeof mass !== 'number' && (typeof mass !== 'string' || !mass.trim()) || !Number.isFinite(Number(mass))) return null
  const n = Number(mass)
  return n >= 0 && n <= 500 && Math.abs(n * 10 - Math.round(n * 10)) < 1e-7 ? Math.round(n / 6 * 10) / 10 : null
}

export function taskPassed(task, answer) {
  if (task.type === 'lunar') {
    const weight = lunarPrediction(task.fixedMass ?? answer?.[0] ?? '')
    return weight !== null && answer?.length === 2 && answer.every(Number.isFinite)
      && answer[1] >= 0 && Math.abs(weight - answer[1]) <= 0.1000001
  }
  if (task.type === 'branch') return Array.isArray(answer) && answer.length === 2
    && Number.isInteger(answer[0]) && Number.isInteger(answer[1]) && Boolean(task.branches[answer[0]]?.[answer[1]])
  if (Array.isArray(task.expected)) {
    if (!Array.isArray(answer) || answer.length !== task.expected.length) return false
    if (task.type === 'multi' || task.type === 'compare') return new Set(answer).size === answer.length && answer.every(value => task.expected.includes(value))
    return answer.every((value, i) => value === task.expected[i])
  }
  return typeof task.expected === 'string' ? answer?.toString().trim().normalize('NFKC') === task.expected : answer === task.expected
}

export function canComplete(item, record) {
  return (item.answer === undefined || item.answer === record.answers.reading)
    && item.tasks.every((task, i) => taskPassed(task, record.answers[i]))
    && (!item.writing || record.submitted && record.selfChecked && validDraft(item.writing, record.draft))
}

export function validDraft(writing, draft) {
  return writing.fields.every((_, index) => typeof draft[index] === 'string' && Boolean(draft[index].trim()))
}
