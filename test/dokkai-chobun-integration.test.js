import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import july from '../data/dokkai-training/v1/exams/2026-07.json' with {type:'json'}
import { evidenceForQuestion } from '../src/dokkai-evidence.js'
import { resolvePedagogy } from '../src/dokkai-pedagogy.js'
import { pedagogyContent } from '../src/dokkai-pedagogy-content.js'
import { answerResult, errorLabels, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { edgePoints, structureMapWidth } from '../src/dokkai-structure-map.js'

// Full-object hashes from private-final 2f6110f4bf8cfa039e06f53e1bc4b48ee9967fd8f707d9dd0e25af4493bef1a6.
const accepted = [
  "65f31ff6647620dd12e24e44a95ce3ce6015517fd4425ffe57ac03c7772960f3",
  "773c410ac8e3677a74f76e193cbfc7d9067148429c958b4049595eb8b10261b5",
  "11acad46fbbdc36a889af06dc74512efd2537209f1ff6e157c3b8138b299203a"
]
const historicalJuly = july.items.slice(0,15)
const chobun = historicalJuly.slice(12)

test('July retains exact ordering, frozen chobun objects and approved provenance', () => {
  assert.equal(validateExam(july,'2026-07'),july)
  assert.deepEqual(historicalJuly.map(item=>item.number),Array.from({length:15},(_,i)=>45+i))
  assert.equal(historicalJuly.map(item=>item.correctAnswer).join(''),'421312344321223')
  assert.deepEqual(chobun.map(item=>createHash('sha256').update(JSON.stringify(item)).digest('hex')),accepted)
  for (const item of chobun) {
    assert.equal(item.questionId,'n1-2026-07-q'+item.number)
    const row=evidenceForQuestion(item.questionId)
    assert.equal(row.category,'長文')
    assert.equal(row.passageId,item.passageId)
    assert.match(row.sourcePath,/mondai-10\.json$/)
    assert.equal(july.source.checkpoint,'ec4bd2446bb7340d1ca71cf073be280f6f3f25f5')
    assert(item.source.pages.every(page=>row.sourcePages.includes(page)))
  }
})

test('chobun shares one exact gold analysis, preserves fallback and gates answers', () => {
  const first=chobun[0]
  assert.equal(first.analysis.sentences.length,21)
  assert.equal(first.analysis.sentences.flatMap(s=>s.chunks).length,74)
  assert.equal(first.analysis.syntax.length,21)
  for (const item of chobun) {
    assert.equal(item.passageId,first.passageId)
    assert.equal(item.passage,first.passage)
    for (const key of ['sentences','syntax','discourse']) assert.deepEqual(item.analysis[key],first.analysis[key])
    assert.equal(resolvePedagogy(item),null)
    assert.equal(answerResult(item,item.correctAnswer,false),null)
    assert.deepEqual(answerResult(item,item.correctAnswer,true),{correct:true,answer:item.correctAnswer})
    assert.equal(item.analysis.questionAnalysis.options.length,4)
    for (const evidence of item.analysis.questionAnalysis.evidence) assert(item.passage.includes(evidence.quote))
    for (const option of item.analysis.questionAnalysis.options) assert(option.errorCodes.every(code=>Object.hasOwn(errorLabels,code)))
  }
  for (const [i,sentence] of first.analysis.sentences.entries()) {
    assert.equal(sentence.chunks.map(c=>c.text).join(''),sentence.text)
    let state={sentence:i,chunks:1}
    for (let count=1; count<=sentence.chunks.length; count++) {
      assert.deepEqual(visibleChunks(sentence,state.chunks),sentence.chunks.slice(0,count))
      state=moveReading(first.analysis.sentences,state,'next')
    }
    assert.equal(moveReading(first.analysis.sentences,state,'previous').chunks,Math.max(1,sentence.chunks.length-1))
    assert.equal(moveReading(first.analysis.sentences,state,'restart').chunks,1)
    const map=first.analysis.syntax[i].presentation.structureMap
    const nodes=new Map(map.nodes.map(n=>[n.id,n]))
    assert.equal(nodes.size,map.nodes.length)
    assert(map.nodes.every(n=>n.x>=0 && n.y>=0 && n.x+n.width<=structureMapWidth && n.y+n.height<=map.height))
    for (const edge of map.edges) {
      assert(nodes.has(edge.from) && nodes.has(edge.to))
      assert(edgePoints(edge,nodes).every(p=>p.x>=0 && p.y>=0 && p.x<=structureMapWidth && p.y<=map.height))
    }
  }
})

test('integrated production has exact units, chunks, maps, options and sidecars', () => {
  const exams=new URL('../data/dokkai-training/v1/exams/',import.meta.url)
  const items=readdirSync(exams).filter(file=>file.endsWith('.json')).flatMap(file=>{
    const exam=validateExam(JSON.parse(readFileSync(new URL(file,exams))),file.slice(0,-5))
    return exam.period==='2026-07' ? historicalJuly : exam.items
  })
  const units=items.flatMap(item=>item.analysis.sentences)
  const maps=items.flatMap(item=>item.analysis.syntax).filter(entry=>entry.presentation?.structureMap)
  const choices=items.flatMap(item=>item.analysis.questionAnalysis.options)
  assert.deepEqual([items.length,units.length,units.flatMap(unit=>unit.chunks).length,maps.length,choices.length],[35,282,1000,282,140])
  assert.equal(Object.keys(pedagogyContent).length,8)
  assert.deepEqual(items.filter(item=>resolvePedagogy(item)).map(item=>item.questionId).sort(),Object.keys(pedagogyContent).sort())
})
