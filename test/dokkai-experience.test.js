import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import exam from '../data/dokkai-training/v1/exams/2026-07.json' with { type: 'json' }
import { pedagogyContent } from '../src/dokkai-pedagogy-content.js'
import { visibleChunks, createReviewReadingLookup } from '../src/dokkai-training-data.js'
import { pedagogyState, resolvePedagogy, reviewTermReading } from '../src/dokkai-pedagogy.js'
import { chunkGuidance, firstReadingIntro, nagareOverview, predictionView, reviewVocabulary } from '../src/dokkai-pedagogy-view.js'

const [item,unsupported] = exam.items
const lesson = resolvePedagogy(item)

test('Q45 question introduces the activity exactly once without revealing the answer', () => {
  const html = firstReadingIntro(item,lesson,pedagogyState())
  assert.equal(html.split(item.question).length,2)
  assert(html.indexOf(item.question)<html.indexOf(lesson.initial.quiz.prompt))
  assert.doesNotMatch(html,/dt-answer-key/)
  assert.equal(firstReadingIntro(unsupported,null,pedagogyState()),'')
})

test('contextual cues follow all 28 original chunk positions and preserve reveal prefixes', () => {
  const rendered = new Set()
  for (const [i,sentence] of item.analysis.sentences.entries()) {
    sentence.chunks.forEach((chunk,k) => {
      const html = chunkGuidance(lesson,i,k+1)
      assert.match(html,/L1\.01/)
      assert(html.includes(lesson.sequential.cues[i][k]))
      assert.deepEqual(visibleChunks(sentence,k+1),sentence.chunks.slice(0,k+1))
      rendered.add(html)
    })
  }
  assert.equal(rendered.size,28)
  assert.throws(()=>resolvePedagogy(item,{...structuredClone(pedagogyContent[item.questionId]),sequential:{cues:[[]]}}),/invalid chunk cues/)
})

test('optional prediction preserves long escaped text and is scoped by reading position', () => {
  const work = pedagogyState()
  const text = '語'.repeat(1200)+'<b>'
  work.predictions.set('0:1',text)
  assert(predictionView('0:1',work).includes('語'.repeat(1200)+'&lt;b&gt;'))
  assert(!predictionView('0:2',work).includes('語'.repeat(1200)))
  assert.doesNotMatch(predictionView('0:2',work),/disabled|maxlength/)
})

test('Nagare is gated until voluntary reveal or attempt, then shows six units and both parallel requirements', () => {
  const state = pedagogyState()
  const before = nagareOverview(lesson,item.analysis,state)
  assert.match(before,/show-nagare/)
  assert.doesNotMatch(before,/L3\.02|data-nagare-sentence/)
  state.disclosures.add('nagare-overview')
  const overview = nagareOverview(lesson,item.analysis,state)
  assert.match(overview,/L3\.02 一般論・反論/)
  assert.deepEqual([...overview.matchAll(/data-nagare-sentence="(\d)"/g)].map(match => match[1]),['1','2','3','4','5','6'])
  assert.match(overview,/第4文 ・ 条件・限定/)
  assert.match(overview,/dt-nagare-fork[\s\S]*第5文[\s\S]*第6文/)
  for (const text of ['ただ','そこで','ただし']) assert(overview.includes(`</span> ${text}</div>`))
  state.disclosures.clear()
  state.responses.set('nagare',0)
  assert.equal(nagareOverview(lesson,item.analysis,state),overview)
})

test('review separates meanings and uses the verified JMdict base form without guessing missing readings', async () => {
  const html = reviewVocabulary(item.analysis.review.vocabulary,values=>values.join())
  assert.match(html,/<strong>妥当性<\/strong><span class="dt-reading-line"/)
  assert(html.includes(item.analysis.review.vocabulary[0].explanation))
  const shard = JSON.parse(gunzipSync(readFileSync(new URL('../public/dictionary/a4.gz',import.meta.url))))
  const entry = Object.values(shard).map(section=>section?.['1588770']).find(Array.isArray)
  assert(entry[2].includes('延々') && entry[3].some(([reading])=>reading==='えんえん') && entry[4].some(sense=>sense[0].includes('adv-to')))
  const lookup = createReviewReadingLookup(async term => term==='延々' ? [{jp:term,kana:'えんえん'}] : [])
  assert.equal(await reviewTermReading('延々と',lookup,lesson.readingForms),'えんえんと')
  assert.equal(await reviewTermReading('延々と',async()=>null,lesson.readingForms),null)
  assert.equal(await reviewTermReading('延々と',lookup),null)
})
