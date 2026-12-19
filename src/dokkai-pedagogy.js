import { framework } from './dokkai-framework.js'
import evidence from '../data/dokkai-training/evidence/2026-07.json' with { type: 'json' }
import { pedagogyContent } from './dokkai-pedagogy-content.js'

const units = new Map(framework.layers.flatMap(layer => layer.units).map(unit => [unit.id, unit]))
const traps = new Map(framework.answerTraps.map(trap => [trap.id, trap]))

export function resolvePedagogy(item, content = pedagogyContent[item.questionId]) {
  if (!content) return null
  const row = evidence.items.find(entry => entry.questionId === item.questionId)
  const verified = (type, id, scope) => row?.targets.some(target =>
    target.targetType === type && target.targetId === id && target.status === 'verified' && target.scope === scope)
  const assert = (valid, field) => {
    if (!valid) throw new Error(`Pedagogy ${item.questionId}: invalid ${field}`)
  }
  const nonempty = value => typeof value === 'string' && value.trim()
  const resolveUnits = ids => ids.map(id => {
    assert(units.has(id), id)
    return { ...units.get(id), verified: Boolean(verified('unit', id)) }
  })
  const quiz = entry => {
    assert(nonempty(entry.prompt) && entry.choices.length >= 2 && entry.choices.every(nonempty)
      && new Set(entry.choices).size === entry.choices.length && entry.feedback.length === entry.choices.length
      && entry.feedback.every(nonempty) && Number.isInteger(entry.answer)
      && entry.answer >= 0 && entry.answer < entry.choices.length, 'exercise')
    return entry
  }
  const sentences = item.analysis.sentences
  const anchorRows = (entries, kind) => {
    assert(entries.length === sentences.length, kind)
    return entries.map((entry, index) => {
      assert(entry.sentence === index + 1 && nonempty(entry.anchor)
        && sentences[index].text.includes(entry.anchor) && item.passage.includes(entry.anchor), `${kind} anchor`)
      return { ...entry, units: resolveUnits(entry.units) }
    })
  }
  assert(row?.passageId === item.passageId && item.analysis.status === 'complete', 'source')
  assert(content.protocol.length === framework.readingProtocol.length && content.protocol.every(nonempty), 'protocol')
  assert(nonempty(content.initial.instruction), 'instruction')
  const { cues } = content.sequential
  assert(cues.length === sentences.length && cues.every((row, index) =>
    row.length === sentences[index].chunks.length && row.every(nonempty)), 'chunk cues')
  const syntax = anchorRows(content.syntax, 'syntax').map(quiz)
  assert(syntax.every(({sentence}) => item.analysis.syntax.find(entry => entry.sentence === sentence)?.presentation), 'syntax presentation')
  const thinking = anchorRows(content.thinking, 'thinking').map(entry => {
    assert(nonempty(entry.text) && entry.units.every(unit => unit.verified)
      && (entry.operators ?? []).every(id => verified('operator', id)), 'verified discourse mapping')
    return entry
  })
  const overview = content.overview
  if (overview) {
    const { forkAfter, labels, summaries, branchLabels, transitions } = overview
    assert(labels.length === thinking.length && summaries.length === thinking.length
      && nonempty(overview.scopeNote) && [...labels, ...summaries].every(nonempty), 'overview')
    if (forkAfter !== undefined) {
      assert(Number.isInteger(forkAfter) && forkAfter > 1 && branchLabels.length === 2
        && branchLabels.length === thinking.length - forkAfter && branchLabels.every(nonempty), 'overview fork')
    } else {
      assert(transitions?.length === thinking.length - 1 && transitions.every(nonempty), 'overview transitions')
    }
    assert(thinking.slice(1).every((entry, i) => item.analysis.discourse.map.some(edge =>
      edge.from === `Câu ${i+1}` && edge.to === `Câu ${entry.sentence}`)), 'overview flow')
  }
  const nagare = quiz(content.nagare)
  assert(nagare.choices.every(id => framework.nagarePatterns.includes(id))
    && verified('nagare', nagare.choices[nagare.answer], 'passage'), 'Nagare scope')
  const { core, roles } = content.evidence
  assert(roles.length === sentences.length && roles.every(nonempty) && core.length > 0
    && new Set(core).size === core.length && core.every(number => Number.isInteger(number) && sentences[number - 1]), 'evidence exercise')
  assert(nonempty(content.transfer.passage) && nonempty(content.transfer.rule) && nonempty(content.transfer.instruction), 'transfer')
  const forms = content.reviewReadingForms ?? []
  const readingForms = new Map(forms.map(form => [form.term, form]))
  assert(readingForms.size === forms.length && forms.every(({ term, base, particle }) =>
    nonempty(base) && particle === 'と' && term === base+particle
    && item.analysis.review.vocabulary.some(entry => entry.term === term)), 'review reading form')
  return {
    protocol: content.protocol.map((instruction, i) => ({ label: framework.readingProtocol[i], instruction })),
    initial: { ...content.initial, units: resolveUnits(content.initial.units), quiz: quiz(content.initial.quiz) },
    sequential: { ...content.sequential, units: resolveUnits(content.sequential.units) },
    syntax, thinking, overview, readingForms,
    author: content.author ? quiz(content.author) : null,
    nagare: { ...nagare, choices: nagare.choices.map(id => units.get(id).name) },
    pattern: units.get(nagare.choices[nagare.answer]),
    evidence: content.evidence,
    traps: new Map(row.distractors.filter(entry => entry.status === 'verified').map(entry => [entry.optionId, traps.get(entry.targetId)])),
    transfer: { ...quiz(content.transfer), units: resolveUnits(content.transfer.units ?? []) },
  }
}

export function pedagogyState() {
  return { protocol: new Set(), predictions: new Map(), revealed: new Set(), responses: new Map(),
    evidence: new Set(), evidenceChecked: false, disclosures: new Set() }
}

export function assessStep(state, step, checked, total) {
  if (!Number.isInteger(step) || step < 0 || step >= total) return
  if (checked) state.protocol.add(step)
  else state.protocol.delete(step)
}

export function exerciseFeedback(exercise, choice) {
  if (!Number.isInteger(choice) || choice < 0 || choice >= exercise.choices.length) return null
  return { correct: choice === exercise.answer, text: exercise.feedback[choice] }
}

export function evidenceFeedback(exercise, selected, checked) {
  if (!checked) return null
  return { correct: exercise.core.length === selected.size && exercise.core.every(n => selected.has(n)), roles: exercise.roles }
}

export async function reviewTermReading(term, lookup, forms) {
  const exact = await lookup(term)
  if (exact) return exact
  const form = forms?.get(term)
  if (!form) return null
  const base = await lookup(form.base)
  return base ? base+form.particle : null
}
