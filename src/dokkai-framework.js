import registry from '../data/dokkai-training/framework/v2.0.json' with { type: 'json' }
export function validateRegistry(r) {
  const fail = () => { throw new Error('Invalid Framework V2.0 registry') }
  if (r.version !== '2.0' || r.layers.length !== 6) fail()
  const counts = [6,10,5,7,7,10]
  r.layers.forEach((l,i) => {
    if (l.id !== 'L'+(i+1) || l.units.length !== counts[i] || !l.name) fail()
    l.units.forEach((u,j) => { if (u.id !== l.id+'.'+String(j+1).padStart(2,'0') || !u.name?.trim() || !u.definitionVi?.trim()) fail() })
  })
  for (const [key,n] of [['nagarePatterns',5],['logicalOperators',12],['answerTraps',12],['readingProtocol',8]]) {
    if (!Array.isArray(r[key]) || r[key].length !== n) fail()
  }
  if (r.nagarePatterns.some((id,i)=>id!==r.layers[2].units[i].id)) fail()
  if (r.answerTraps.some((t,i)=>t.id!=='T'+String(i+1).padStart(2,'0') || !t.name)) fail()
  for (const key of ['logicalOperators','readingProtocol']) if (new Set(r[key]).size!==r[key].length || r[key].some(x=>typeof x!=='string'||!x.trim())) fail()
  return r
}
export const framework = validateRegistry(registry)

const evidencePeriods = {
  '2026-07': { answers: '4213123443212234213424', nagareCount: 20 },
  '2025-12': { answers: '3124', nagareCount: 4 },
}

export function validateEvidence(data, registry = framework) {
  const assert = (ok, message) => { if (!ok) throw new Error('Evidence: '+message) }
  assert(data.frameworkVersion === registry.version, 'version')
  const period = /^n1-(\d{4}-\d{2})-q45$/.exec(data.items[0]?.questionId)?.[1]
  const inventory = evidencePeriods[period]
  assert(inventory && data.items.length === inventory.answers.length, 'period or count')
  const units = new Set(registry.layers.flatMap(l => l.units.map(u => u.id)))
  const refs = {unit:units, operator:new Set(registry.logicalOperators), nagare:new Set(registry.nagarePatterns)}
  const traps = new Set(registry.answerTraps.map(t => t.id))
  const { answers, nagareCount } = inventory
  data.items.forEach((q,i) => {
    assert(q.questionId === `n1-${period}-q${45+i}`, 'question ID')
    assert(q.sourcePath && q.sourcePages.length && q.passageId, 'source pointer')
    if (period === '2025-12') {
      assert(q.category === '短文' && q.passageId === `n1-${period}-s08-p0${i+1}`
        && q.sourcePath === `data/n1-exam-master/exams/${period}/mondai-08.json`
        && q.sourcePages.length === 1 && q.sourcePages[0] === 11+i, 'December source pointer')
      assert(q.targets.filter(t => t.targetType === 'nagare').length === 1
        && q.targets.some(t => t.targetType === 'nagare' && t.scope === 'passage' && t.status === 'verified'), 'December Nagare scope')
    }
    assert(['mapped','pending'].includes(q.status), 'row status')
    assert(q.targets.length && q.targets.every(t => refs[t.targetType]?.has(t.targetId) && ['verified','pending'].includes(t.status)), 'target reference')
    assert(new Set(q.targets.map(t => t.targetType+':'+t.targetId)).size === q.targets.length, 'duplicate target')
    assert(q.nagareStatus === (i>=nagareCount?'not_applicable':'verified'), 'nagare status')
    assert(q.targets.some(t=>t.targetType==='nagare') === (i<nagareCount), 'nagare target')
    assert(q.distractors.length === 3 && new Set(q.distractors.map(t=>t.optionId)).size === 3, 'distractor count')
    assert(q.distractors.every(t => /^[1-4]$/.test(t.optionId) && t.optionId !== answers[i] && (t.status==='verified' ? traps.has(t.targetId) : t.status==='pending' && t.targetId===null)), 'distractor reference')
  })
  return data
}
