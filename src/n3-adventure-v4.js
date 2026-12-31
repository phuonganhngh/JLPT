import data from './n3-adventure-v4.json' with { type: 'json' }

export const v4Revision = 'V4.05-final'
export const v4RecordId = id => id + '@' + v4Revision
export const v4Targets = new Map(data.targets.map(t => [t.label, t]))
export const v4Items = new Map(data.items.map(item => [item.id, item]))
export const v4Meta = data.meta

export function adaptV4(item, original = {}) {
  const tasks = item.challenges.map(t => ({ ...t }))
  if (item.branch) {
    const b = item.branch
    tasks.push({ id: b.id, version: b.version, type: 'branch', prompt: b.prompt,
      options: b.branches.map(x => x.label), branches: b.branches.map(x => x.actions.map(a => a.label)),
      consequences: b.branches.map(x => x.actions.map(a => a.consequence + ' / ' + a.vi)),
      hint: 'Chọn một tình huống và hành động phù hợp.', feedback: 'Giải thích lựa chọn và hệ quả.' })
  }
  const w = item.writing[0]
  return { ...original, ...v4Meta[item.id], id: item.id, targets: item.targets,
    ...(item.reading ? { ...item.reading, understandingFeedback: item.reading.feedback } : {}),
    tasks, writing: { ...w, prompt: [w.context, w.prompt].filter(Boolean).join('\n'), cue: [w.cue, w.sampleTranslation, ...(w.selfAssessment ?? [])].filter(Boolean).join('\n') },
    v4: true }
}

export function targetPractice(label) {
  const t = v4Targets.get(label)
  if (!t) return null
  return { recognition: { ...t.recognition, type: 'choice', material: { ja: t.recognition.context }, hint: '文脈を確認しよう。' },
    production: { id: t.production.id, fields: ['日本語'], prompt: t.production.promptVi + ' (' + label + ')', sample: t.production.sampleJa, cue: t.production.selfAssessment.join(' ') } }
}

export function v4TaskKeys(item) {
  return [...(item.passage ? [item.id+'-reading'] : []), ...item.tasks.map(t=>t.id)]
}
export function normalizeV4Record(record, keys) {
  const key = k => /^\d+$/.test(String(k)) ? keys[Number(k)] : k
  const convert = values => Object.fromEntries(Object.entries(values ?? {}).filter(([k])=>keys.includes(key(k))).map(([k,v])=>[key(k),v]))
  return {...record,answers:convert(record.answers),attempts:convert(record.attempts),revealed:[...new Set((record.revealed??[]).map(key).filter(k=>keys.includes(k)))]}
}
