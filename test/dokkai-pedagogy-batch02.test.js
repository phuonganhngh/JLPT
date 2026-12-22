import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import december from '../data/dokkai-training/v1/exams/2025-12.json' with { type: 'json' }
import july from '../data/dokkai-training/v1/exams/2026-07.json' with { type: 'json' }
import decemberEvidence from '../data/dokkai-training/evidence/2025-12.json' with { type: 'json' }
import julyEvidence from '../data/dokkai-training/evidence/2026-07.json' with { type: 'json' }
import { evidenceForQuestion, indexEvidence } from '../src/dokkai-evidence.js'
import { validateEvidence } from '../src/dokkai-framework.js'
import { assessStep, evidenceFeedback, exerciseFeedback, pedagogyState, resolvePedagogy } from '../src/dokkai-pedagogy.js'
import { pedagogyContent } from '../src/dokkai-pedagogy-content.js'
import { evidenceExercise, firstReadingIntro, nagareOverview, transferView } from '../src/dokkai-pedagogy-view.js'
import { answerResult, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { renderStructureMap } from '../src/dokkai-structure-map.js'

const patterns = ['L3.02','L3.01','L3.04','L3.01']
const traps = [['T05','T11',null,'T05'],[null,'T10','T03','T05'],['T05',null,'T10','T01'],['T01','T01','T11',null]]
const cores = [[5],[1,2],[4],[3]]
const counts = [[5,23],[3,14],[5,18],[3,16]]
const types = ['L6.06','L6.02','L6.03','L6.02']
const hash = input => createHash('sha256').update(input).digest('hex')
const julyShort={...july,items:july.items.filter(item=>item.number>=45 && item.number<=48)}

test('period registries validate and stable IDs reject cross-registry collision', () => {
  assert.equal(validateEvidence(julyEvidence),julyEvidence)
  assert.equal(validateEvidence(decemberEvidence),decemberEvidence)
  const index=indexEvidence([julyEvidence,decemberEvidence])
  assert.equal(index.size,26)
  for (const registry of [julyEvidence,decemberEvidence]) {
    for (const row of registry.items) assert.equal(evidenceForQuestion(row.questionId),row)
  }
  assert.throws(()=>indexEvidence([decemberEvidence,decemberEvidence]),/duplicate question ID/)
  const invalid=structuredClone(decemberEvidence)
  invalid.items[0].targets.find(t=>t.targetType==='nagare').scope='local'
  assert.throws(()=>validateEvidence(invalid),/Nagare scope/)
  assert.equal(evidenceForQuestion('n1-2025-07-q45'),undefined)
})

test('July content and canonical exam/framework/evidence files match accepted baseline', () => {
  for (const [path,sha] of [
  [
    "data/dokkai-training/v1/exams/2025-12.json",
    "8f566113e7e73d6ecc5a2d135165f33feb1fd65767f2098b391c77e26bec104f"
  ],
  [
    "data/dokkai-training/v1/exams/2026-07.json",
    "74c1ed532170fea7aa86e66648b4446bb4d5775bc7739c1b52cd394a64acfb8d"
  ],
  [
    "data/dokkai-training/framework/v2.0.json",
    "b1742d4fdbb1bc886302546ba3591476de8c454c3295772c222e40f857e93944"
  ],
  [
    "data/dokkai-training/evidence/2026-07.json",
    "9f4465a92b68350e320382033b2fb6b3a91c43aa93c45cf1bc27e9e4d07a311c"
  ]
]) {
    const original = path.endsWith('/exams/2026-07.json')
      ? JSON.stringify(julyShort,null,2)+'\n'
      : readFileSync(new URL('../'+path,import.meta.url))
    assert.equal(hash(original),sha,path)
  }
  assert.equal(hash(JSON.stringify(julyShort.items.map(i=>pedagogyContent[i.questionId]))),'fe4bbfaacdf955b2a3aecc5dba0fccb756eea55c9060a43c1f760c00f6fb68ce')
  assert.equal(december.items.map(i=>i.correctAnswer).join(''),'3124')
  assert.equal(julyShort.items.map(i=>i.correctAnswer).join(''),'4213')
  assert(december.items[1].passage.includes('諸々の'))
  assert(december.items[2].passage.includes('根茎も太らず、辛くない'))
  assert(december.items[3].passage.includes('集団的にしか発動しない'))
})

for (const [i,item] of validateExam(december).items.entries()) {
  test(`December Q${45+i} exact coverage, source and discourse mapping`, () => {
    const row=evidenceForQuestion(item.questionId)
    const content=pedagogyContent[item.questionId]
    const lesson=resolvePedagogy(item)
    assert.equal(row.passageId,item.passageId)
    assert.deepEqual(row.sourcePages,item.source.pages)
    assert.deepEqual(lesson.initial.units.map(u=>[u.id,u.verified]),[[types[i],true]])
    assert.equal(lesson.pattern.id,patterns[i])
    assert.equal(item.analysis.sentences.length,counts[i][0])
    assert.equal(lesson.syntax.length,counts[i][0])
    assert.equal(lesson.sequential.cues.flat().length,counts[i][1])
    assert.equal(new Set(lesson.sequential.cues.flat()).size,counts[i][1])
    assert.deepEqual(item.options.map(o=>lesson.traps.get(o.id)?.id??null),traps[i])
    const verifiedUnits = new Set([...lesson.initial.units,...lesson.thinking.flatMap(t=>t.units)].map(x=>x.id))
    assert.deepEqual(verifiedUnits,new Set(row.targets.filter(t=>t.targetType==='unit').map(t=>t.targetId)))
    assert.deepEqual(new Set(lesson.thinking.flatMap(t=>t.operators)),new Set(row.targets.filter(t=>t.targetType==='operator').map(t=>t.targetId)))
    for (const [s,sentence] of item.analysis.sentences.entries()) {
      assert(sentence.text.includes(lesson.syntax[s].anchor))
      assert(sentence.text.includes(lesson.thinking[s].anchor))
      assert.match(renderStructureMap(item.analysis.syntax[s].presentation.structureMap),/<svg/)
      for (let k=1;k<=sentence.chunks.length;k++) assert.deepEqual(visibleChunks(sentence,k),sentence.chunks.slice(0,k))
    }
    const bad=structuredClone(content)
    bad.thinking[0].anchor='原文にはない表現'
    assert.throws(()=>resolvePedagogy(item,bad),/anchor/)
    bad.thinking[0].anchor=content.thinking[0].anchor
    bad.nagare.answer=(content.nagare.answer+1)%3
    assert.throws(()=>resolvePedagogy(item,bad),/Nagare/)
  })

  test(`December Q${45+i} evidence, independent protocol and gated activity feedback`, () => {
    const lesson=resolvePedagogy(item)
    const state=pedagogyState()
    const intro=firstReadingIntro(item,lesson,state)
    assert(intro.indexOf(item.question)<intro.indexOf(lesson.initial.quiz.prompt))
    assert.equal(lesson.protocol.length,8)
    assert.equal(answerResult(item,item.correctAnswer,false),null)
    assessStep(state,0,true,8)
    assert.equal(answerResult(item,item.correctAnswer,true).correct,true)
    assert.deepEqual([...state.protocol],[0])
    assert.deepEqual(lesson.evidence.core,cores[i])
    assert.match(evidenceExercise(item,lesson,state),new RegExp(lesson.evidence.instruction))
    assert.equal(evidenceFeedback(lesson.evidence,new Set(cores[i]),false),null)
    assert.equal(evidenceFeedback(lesson.evidence,new Set([99]),true).correct,false)
    assert.equal(evidenceFeedback(lesson.evidence,new Set(cores[i]),true).correct,true)
    assert.doesNotMatch(nagareOverview(lesson,item.analysis,state),/data-nagare-sentence/)
    state.responses.set('author',lesson.author.answer)
    assert.doesNotMatch(nagareOverview(lesson,item.analysis,state),/data-nagare-sentence/)
    state.responses.set('nagare',lesson.nagare.answer)
    assert.equal((nagareOverview(lesson,item.analysis,state).match(/data-nagare-sentence/g)??[]).length,counts[i][0])
    assert.match(transferView(lesson.transfer,state),/オリジナル/)
    assert(!item.passage.includes(lesson.transfer.passage))
    for (const activity of [lesson.initial.quiz,lesson.author,lesson.nagare,lesson.transfer,...lesson.syntax]) {
      activity.choices.forEach((_,choice)=>assert.equal(exerciseFeedback(activity,choice).correct,choice===activity.answer))
    }
    assert.equal(pedagogyState().responses.size,0)
    assert.equal(pedagogyState().protocol.size,0)
  })
}
