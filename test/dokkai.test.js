import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { test } from 'node:test'

const directory = new URL('../public/dokkai/', import.meta.url)

test('the N2 catalog has one available study fragment per lesson and four explanations per question', async () => {
  const index = JSON.parse(await readFile(new URL('index.json', directory), 'utf8'))
  assert.match(index.revision, /^[a-f\d]{40}$/)
  assert.equal(new Set(index.exams.map(exam => exam.date)).size, 31)
  let questions = 0
  for (const exam of index.exams) {
    for (const lesson of exam.lessons) {
      const body = await readFile(new URL(`${exam.date}/${lesson.number}.html`, directory), 'utf8')
      assert.doesNotMatch(body, /<script\b|\sonclick=/i)
      for (const [id, answer] of Object.entries(lesson.questions)) {
        const start = body.indexOf(`id="q-${id}" data-answer="${answer}"`)
        assert.ok(start >= 0, `${exam.date}, question ${id}`)
        const end = body.indexOf('</article>', start)
        const question = body.slice(start, end)
        assert.deepEqual([...question.matchAll(/data-dokkai-choice="([1-4])"/g)].map(match => match[1]), [...'1234'])
        assert.deepEqual([...question.matchAll(/<p class="review-note" data-choice="([1-4])"/g)].map(match => match[1]).sort(), [...'1234'])
        questions++
      }
    }
  }
  assert.equal(questions, 641)
})
