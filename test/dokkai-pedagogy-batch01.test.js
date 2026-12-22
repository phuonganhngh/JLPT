import assert from 'node:assert/strict'
import test from 'node:test'
import { createHash } from 'node:crypto'
import july from '../data/dokkai-training/v1/exams/2026-07.json' with {type:'json'}
import december from '../data/dokkai-training/v1/exams/2025-12.json' with {type:'json'}
import prior from '../data/dokkai-training/v1/exams/2025-07.json' with {type:'json'}
import { pedagogyContent } from '../src/dokkai-pedagogy-content.js'
import { assessStep, evidenceFeedback, exerciseFeedback, pedagogyState, resolvePedagogy, reviewTermReading } from '../src/dokkai-pedagogy.js'
import { chunkGuidance, evidenceExercise, firstReadingIntro, nagareOverview, predictionView, transferView } from '../src/dokkai-pedagogy-view.js'
import { answerResult, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { renderStructureMap } from '../src/dokkai-structure-map.js'

const expected = [
  { number:46, chunks:21, answer:'2', pattern:'L3.01', units:'L2.04 L2.05 L4.07 L5.05 L6.05', operators:'添加 抽象化 結果', traps:[['1','T02'],['3','T06'],['4','T05']] },
  { number:47, chunks:15, answer:'1', pattern:'L3.01', units:'L2.02 L2.01 L4.03 L6.02', operators:'定義 対比', traps:[['2','T05'],['3','T11'],['4','T10']] },
  { number:48, chunks:16, answer:'3', pattern:'L3.02', units:'L2.09 L4.01 L4.04 L4.06 L5.06 L6.06', operators:'逆接 条件', traps:[['1','T05'],['2','T08'],['4','T04']] },
]
const hash = object => createHash('sha256').update(JSON.stringify(object)).digest('hex')

test('Q45 baseline fixtures and unsupported July 2025 fallback', () => {
  validateExam(july)
  assert.deepEqual(Object.keys(pedagogyContent), [...july.items.filter(item=>item.number>=45 && item.number<=48),...december.items].map(item=>item.questionId))
  assert.equal(hash(pedagogyContent[july.items[0].questionId]), '27e72f8729bde8ac89f0a2ae29c8f808aac7f1a847c3c19e24a57faa28c2719c')
  assert.equal(hash(july.items[0]), 'ac8f8270259d1400048dda92be83e6f57fe7338042719a98a7fb7e1f395482c0')
  assert(prior.items.every(item=>resolvePedagogy(item)===null))
  assert.equal(july.items.filter(item=>item.number>=45 && item.number<=48).map(item=>item.correctAnswer).join(''),'4213')
  assert(july.items[2].passage.includes('受け止めて'))
})

for (const [i, target] of expected.entries()) {
  const item = july.items[i+1]
  const lesson = resolvePedagogy(item)

  test(`Q${target.number} anchors, full reveal, syntax, and verified mapping`, () => {
    assert.equal(item.questionId,`n1-2026-07-q${target.number}`)
    assert.equal(item.passageId,`n1-2026-07-s08-p0${i+2}`)
    assert.equal(item.correctAnswer,target.answer)
    assert.equal(lesson.pattern.id,target.pattern)
    assert.deepEqual([...lesson.traps].map(([option,trap])=>[String(option),trap.id]),target.traps)
    const mapped = new Set([...lesson.initial.units,...lesson.thinking.flatMap(row=>row.units)].map(unit=>unit.id))
    assert.deepEqual([...mapped].sort(),target.units.split(' ').sort())
    assert.deepEqual([...new Set(lesson.thinking.flatMap(row=>row.operators))].sort(),target.operators.split(' ').sort())
    const { sentences,syntax,questionAnalysis } = item.analysis
    assert.equal(sentences.length,5)
    assert.equal(syntax.length,5)
    assert.equal(lesson.syntax.length,5)
    assert.equal(sentences.reduce((sum,s)=>sum+s.chunks.length,0),target.chunks)
    const cues = new Set()
    for (const [s,sentence] of sentences.entries()) {
      assert(renderStructureMap(syntax[s].presentation.structureMap).includes('<svg'))
      assert(sentence.text.includes(lesson.syntax[s].anchor))
      assert(sentence.text.includes(lesson.thinking[s].anchor))
      sentence.chunks.forEach((_,c)=>{
        cues.add(chunkGuidance(lesson,s,c+1))
        assert.deepEqual(visibleChunks(sentence,c+1),sentence.chunks.slice(0,c+1))
      })
    }
    assert.equal(cues.size,target.chunks)
    assert(questionAnalysis.evidence.every(e=>item.passage.includes(e.quote)))
  })

  test(`Q${target.number} gated learning interactions, feedback, and independent state`, async () => {
    const state = pedagogyState()
    const intro = firstReadingIntro(item,lesson,state)
    assert(intro.indexOf(item.question)<intro.indexOf(lesson.initial.quiz.prompt))
    assert.doesNotMatch(predictionView('0:1',state),/disabled/)
    assert.doesNotMatch(nagareOverview(lesson,item.analysis,state),/data-nagare-sentence/)
    state.responses.set('author',lesson.author.answer)
    assert.doesNotMatch(nagareOverview(lesson,item.analysis,state),/data-nagare-sentence/)
    state.responses.set('nagare',(lesson.nagare.answer+1)%3)
    const overview = nagareOverview(lesson,item.analysis,state)
    assert.equal((overview.match(/data-nagare-sentence/g)??[]).length,5)
    assert.doesNotMatch(overview,/dt-nagare-fork/)
    for (const activity of [lesson.initial.quiz,lesson.author,lesson.nagare,lesson.transfer,...lesson.syntax]) {
      activity.choices.forEach((_,choice)=>assert.equal(exerciseFeedback(activity,choice).correct,choice===activity.answer))
    }
    assert.match(transferView(lesson.transfer,state),/オリジナル/)
    assert.doesNotMatch(evidenceExercise(item,lesson,state),/class="dt-answer-key"/)
    assert.equal(evidenceFeedback(lesson.evidence,new Set(lesson.evidence.core),false),null)
    assert.equal(evidenceFeedback(lesson.evidence,new Set(lesson.evidence.core.slice(1)),true).correct,false)
    assert.equal(evidenceFeedback(lesson.evidence,new Set(lesson.evidence.core),true).correct,true)
    assert.equal(answerResult(item,target.answer,false),null)
    assessStep(state,1,true,8)
    assert.equal(answerResult(item,target.answer,true).correct,true)
    assert.deepEqual([...state.protocol],[1])
    state.predictions.set('0:1','Riêng bài này')
    state.revealed.add('0:1')
    const next = pedagogyState()
    assert.doesNotMatch(predictionView('0:1',next),/Riêng bài này/)
    assert.equal(next.protocol.size+next.responses.size+next.revealed.size,0)
    assert.equal(await reviewTermReading('語',async()=>null,lesson.readingForms),null)
  })
}
