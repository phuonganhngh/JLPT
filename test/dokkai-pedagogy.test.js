import assert from 'node:assert/strict'
import test from 'node:test'
import july from '../data/dokkai-training/v1/exams/2026-07.json' with { type: 'json' }
import december from '../data/dokkai-training/v1/exams/2025-12.json' with { type: 'json' }
import evidence from '../data/dokkai-training/evidence/2026-07.json' with { type: 'json' }
import { validateEvidence, validateRegistry, framework } from '../src/dokkai-framework.js'
import { validateExam, answerResult } from '../src/dokkai-training-data.js'
import { pedagogyContent } from '../src/dokkai-pedagogy-content.js'
import { resolvePedagogy, pedagogyState, assessStep, exerciseFeedback, evidenceFeedback } from '../src/dokkai-pedagogy.js'
import { predictionView, protocolView, quizView, evidenceExercise } from '../src/dokkai-pedagogy-view.js'

const [q45] = july.items
const model = resolvePedagogy(q45)
const fixture = () => structuredClone(pedagogyContent[q45.questionId])

test('Q45 adapter reads validated unchanged analysis, framework and evidence registries', () => {
  validateExam(july)
  validateExam(december)
  validateRegistry(framework)
  validateEvidence(evidence)
  assert.deepEqual(q45.analysis.sentences.map(s => s.chunks.length), [5,5,4,3,5,6])
  assert.equal(q45.analysis.syntax.filter(s => s.presentation).length, 6)
  assert.equal(q45.correctAnswer, '4')
  assert.equal(model.pattern.id, 'L3.02')
  assert.equal(model.thinking.length, 6)
  assert.deepEqual([...new Set(model.thinking.flatMap(row => row.units.map(unit => unit.id)))].sort(),
    ['L2.08','L2.09','L4.01','L4.02','L5.06','L6.06'])
  assert.deepEqual([...model.traps.values()].map(trap => trap.id), ['T09','T09','T10'])
  assert(model.sequential.units.every(unit => !unit.verified))
  assert(model.initial.units.every(unit => unit.verified))
})

test('adapter rejects invalid source anchors, scope, knowledge and exercise references', () => {
  for (const mutate of [
    content => { content.syntax[0].anchor = 'not from source' },
    content => { content.thinking[0].sentence = 7 },
    content => { content.thinking[0].units = ['L4.03'] },
    content => { content.nagare.answer = 0 },
    content => { content.evidence.core = [7] },
    content => { content.transfer.answer = -1 },
  ]) {
    const content = fixture()
    mutate(content)
    assert.throws(() => resolvePedagogy(q45,content), /invalid/)
  }
})

test('eight self-assessments are independent from checking the official answer', () => {
  const state = pedagogyState()
  assessStep(state, 2, true, model.protocol.length)
  assert.equal(answerResult(q45,'4',false), null)
  assert.deepEqual(answerResult(q45,'4',true), {correct:true,answer:'4'})
  assert.equal(state.protocol.size, 1)
  for (let step=0; step<model.protocol.length; step++) assessStep(state,step,true,model.protocol.length)
  assessStep(state,8,true,model.protocol.length)
  assert.equal(state.protocol.size, 8)
  assessStep(state,2,false,model.protocol.length)
  assert.match(protocolView(model,state), /7\/8/)
})

test('predictions have separate per-chunk state and render escaped without grading', () => {
  const state = pedagogyState()
  state.predictions.set('0:1','<img src=x onerror=alert(1)>')
  assert.match(predictionView('0:1',state), /&lt;img/)
  assert.doesNotMatch(predictionView('0:1',state), /<img/)
  assert.match(predictionView('0:2',state), /自分の予測（任意）/)
  assert.match(predictionView('0:2',state), /data-dt="reveal-analysis">分析を見る/)
  assert.doesNotMatch(predictionView('0:2',state), /disabled|maxlength/)
  state.revealed.add('0:1')
  assert.match(predictionView('0:1',state), /đối chiếu/)
  assert.doesNotMatch(predictionView('0:1',state), /data-dt="reveal-analysis"/)
})

test('each exercise supports correct and incorrect explanatory feedback', () => {
  for (const exercise of [model.initial.quiz,...model.syntax,model.nagare,model.transfer]) {
    assert.equal(exerciseFeedback(exercise,null),null)
    exercise.choices.forEach((_,i) => {
      const result = exerciseFeedback(exercise,i)
      assert.equal(result.correct,i===exercise.answer)
      assert(result.text)
    })
  }
  const state = pedagogyState()
  state.responses.set('transfer',2)
  assert.match(quizView('transfer',model.transfer,state), /Đúng/)
  assert.equal(answerResult(q45,'2',false),null)
})

test('checked evidence compares the exact core set and explains supporting context', () => {
  const state = pedagogyState()
  state.evidence = new Set([3,4,5,6])
  assert.equal(evidenceFeedback(model.evidence,state.evidence,false),null)
  assert.doesNotMatch(evidenceExercise(q45,model,state), /Bằng chứng trực tiếp/)
  assert(evidenceFeedback(model.evidence,state.evidence,true).correct)
  state.evidence.add(2)
  assert.equal(evidenceFeedback(model.evidence,state.evidence,true).correct,false)
  state.evidenceChecked = true
  assert.match(evidenceExercise(q45,model,state), /Bối cảnh hỗ trợ/)
})

test('unsupported questions and periods have no sidecar and start with fresh state', () => {
  assert.equal(resolvePedagogy({ ...q45, questionId: 'n1-2026-07-q49' }),null)
  assert.equal(resolvePedagogy({ ...december.items[0], questionId: 'n1-2025-07-q45' }),null)
  const old = pedagogyState()
  old.protocol.add(0)
  old.predictions.set('0:1','nhận định')
  old.responses.set('syntax-0',0)
  old.evidence.add(3)
  old.disclosures.add('reference')
  assert.deepEqual(pedagogyState(),{
    protocol:new Set(), predictions:new Map(), revealed:new Set(), responses:new Map(),
    evidence:new Set(), evidenceChecked:false, disclosures:new Set(),
  })
})
