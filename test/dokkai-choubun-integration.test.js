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

// Full-object hashes from approved private-final c282bfa1fe31f365fb99d238cca24e8558486afce2fd2e6fc7cd83ea7118c929.
const accepted = [
  "50c5938e2a69450be8033713df5cfb8018acdbd5d5797a5dd05559713e920fbd",
  "673022ac9156416a1592b4e2bf3a84caebe873ed6da71874a5339feea1677bba",
  "90aed866cd97423f42f10896d76b80002b0376e1d369f50ecfd90173169019b0"
]
const chobun = july.items.slice(12)

test('July retains exact ordering, frozen chobun objects and approved provenance', () => {
  assert.equal(validateExam(july,'2026-07'),july)
  assert.deepEqual(july.items.map(item=>item.number),Array.from({length:15},(_,i)=>45+i))
  assert.equal(july.items.map(item=>item.correctAnswer).join(''),'421312344321223')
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
  assert.equal(new Set(chobun.map(item => JSON.stringify(item.analysis.questionAnalysis))).size, 3)
  for (const item of chobun) {
    assert.equal(item.analysis.status, "complete")
    assert(item.analysis.review.vocabulary.length)
    assert(item.analysis.review.grammar.length)
    assert(item.analysis.review.checklist.length)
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
  const items=readdirSync(exams).filter(file=>file.endsWith('.json')).flatMap(file=>
    validateExam(JSON.parse(readFileSync(new URL(file,exams))),file.slice(0,-5)).items)
  const units=items.flatMap(item=>item.analysis.sentences)
  const maps=items.flatMap(item=>item.analysis.syntax).filter(entry=>entry.presentation?.structureMap)
  const choices=items.flatMap(item=>item.analysis.questionAnalysis.options)
  assert.deepEqual([items.length,units.length,units.flatMap(unit=>unit.chunks).length,maps.length,choices.length],[31,258,920,258,124])
  const unique = [...new Map(items.map(item => [item.passageId, item])).values()]
  const uniqueUnits = unique.flatMap(item => item.analysis.sentences)
  assert.deepEqual([unique.length, uniqueUnits.length, uniqueUnits.flatMap(unit => unit.chunks).length,
    unique.flatMap(item => item.analysis.syntax).filter(entry => entry.presentation?.structureMap).length], [25,168,598,168])
  assert.equal(Object.keys(pedagogyContent).length,8)
  assert.deepEqual(items.filter(item=>resolvePedagogy(item)).map(item=>item.questionId).sort(),Object.keys(pedagogyContent).sort())
})
