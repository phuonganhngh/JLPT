import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { activities, adventureTargetNotes, episodes, glosses, resolveN3Target, series, worlds } from '../src/n3-adventure-content.js'
import { canComplete, combineAdventure, freshAdventureRecord, loadLegacyAdventure, lunarPrediction, migrateAdventure,
  storeAdventureRecord, taskPassed, validAdventure } from '../src/n3-adventure-state.js'
import { emptyState, enroll, validateBackup } from '../src/model.js'
import { growth, reconcileGame } from '../src/kitsune.js'
import { hasProgress, progressOnly } from '../src/sync-state.js'

test('the LXD retains stable episode and activity IDs and the published story questions', () => {
  assert.equal(worlds.length, 5)
  assert.equal(series.length, 10)
  assert.equal(episodes.length, 16)
  assert.equal(activities.length, 10)
  assert.equal(new Set([...episodes, ...activities].map(item => item.id)).size, 26)
  assert.deepEqual(series[0].episodes.map(ep => ep.id), Array.from({ length: 7 }, (_, i) => 'school-' + (i + 1)))
  assert.deepEqual(worlds.flatMap(world => world.series).sort(), series.map(group => group.id).sort())
  for (const ep of episodes) {
    assert.ok(ep.options[ep.answer])
    assert.ok(ep.passage && ep.translation && ep.explanation && ep.writing.sample)
    assert.ok(ep.targets.every(label => glosses[label]))
  }
  assert.equal(episodes.find(ep => ep.id === 'island-1').answer, 2)
  assert.equal(episodes.find(ep => ep.id === 'island-1').options[2], '危険な岩場へ一人で行かず、安全な海岸で協力して目印を完成させた。')
  assert.match(episodes.find(ep => ep.id === 'mars-1').passage, /同じ初速/)
})

test('target resolution verifies ID, kind and exact textbook headword before following a valid alias', () => {
  const alias = { id: 'n3-existing-representative', jp: '先輩', kind: 'vocabulary' }
  const senior = { id: 'v-n3-mimi-006', jp: '先輩', kind: 'vocabulary', replacedBy: alias.id }
  const nominal = { id: 'g-n3-riki-111', jp: 'N+だらけ', kind: 'grammar' }
  const wrong = { id: 'g-n3-riki-106', jp: 'V ます＋上がる', kind: 'grammar' }
  const data = new Map([alias, senior, nominal, wrong].map(item => [item.id, item]))
  assert.equal(resolveN3Target('先輩', data), alias)
  assert.equal(resolveN3Target('～だらけ', data), nominal)
  assert.equal(resolveN3Target('～上げる', data), undefined)
  assert.equal(resolveN3Target('突然', data), undefined)
  data.set(nominal.id, { ...nominal, kind: 'vocabulary' })
  data.delete(alias.id)
  assert.equal(resolveN3Target('～だらけ', data), undefined)
  assert.equal(resolveN3Target('先輩', data), undefined)
})

test('fallback vocabulary distinguishes the intended reading before checking ambiguity', () => {
  const month = { id: 'v-n3-fixture-month', kind: 'vocabulary', jp: '月', kana: 'げつ' }
  const moon = { id: 'v-n3-fixture-moon', kind: 'vocabulary', jp: '月', kana: 'つき' }
  const items = new Map([[month.id, month]])
  assert.equal(resolveN3Target('月', items), undefined)
  items.set(moon.id, moon)
  assert.equal(resolveN3Target('月', items), moon)
  items.set('v-n3-fixture-second', { ...moon, id: 'v-n3-fixture-second' })
  assert.equal(resolveN3Target('月', items), undefined)
})

test('the legacy maps keep completions and writing across repeat migration and old backup restore', () => {
  const data = new Map([
    ['kitsune-n3-adventure-v1', '{"0-0":true,"0-6":true,"1-0":false,"0-8":true}'],
    ['kitsune-n3-adventure-v2', '{"moon-1":true,"wrong-id":true,"school-7":true}'],
    ['kitsune-n3-activities-v1', '{"future-news":"以前のニュース","grammar-diary":42}'],
  ])
  const migrated = loadLegacyAdventure(undefined, { getItem: key => data.get(key) })
  assert.deepEqual(Object.keys(migrated.episodes).sort(), ['moon-1', 'school-1', 'school-7'])
  assert.equal(migrated.episodes['school-7'].legacy, true)
  assert.deepEqual(migrated.activities['future-news'].draft, ['以前のニュース'])
  assert.equal(loadLegacyAdventure(migrated, { getItem: () => { throw Error('read twice') } }), migrated)
  assert.ok(validAdventure(migrated))
  assert.ok(hasProgress({ ...emptyState(), adventure: migrated }))
  const restored = validateBackup({ format: 'kotoba-backup', version: 1, data: emptyState() })
  assert.equal(combineAdventure(migrated, restored.adventure), migrated)
  assert.deepEqual(progressOnly({ ...restored, adventure: migrated }).adventure, migrated)
})

test('new progress survives backup and newer drafts merge without erasing previous completion', () => {
  const stored = { ...freshAdventureRecord(), completed: true, submitted: true, selfChecked: true, draft: ['文'],
    completion: { writing: true, at: '2026-12-11T10:00:00Z' }, updatedAt: '2026-12-11T10:00:00Z' }
  let adventure = storeAdventureRecord(undefined, 'episodes', 'school-1', stored)
  const reset = { ...freshAdventureRecord(), draft: ['新しい文'], updatedAt: '2026-12-11T11:00:00Z' }
  adventure = combineAdventure(adventure, storeAdventureRecord(undefined, 'episodes', 'school-1', reset))
  const result = adventure.episodes['school-1']
  assert.equal(result.completed, true)
  assert.equal(result.completion.writing, true)
  assert.deepEqual(result.draft, ['新しい文'])
  const backup = JSON.parse(JSON.stringify({ format: 'kotoba-backup', version: 1, data: { ...emptyState(), adventure } }))
  assert.deepEqual(validateBackup(backup).adventure, backup.data.adventure)
  backup.data.adventure.episodes['invalid-id'] = result
  assert.throws(() => validateBackup(backup), /Adventure/)
})

test('each objective accepts its intended result and each composition requires explicit self-check', () => {
  for (const item of [...episodes, ...activities]) {
    const record = freshAdventureRecord()
    assert.ok(!canComplete(item, record), item.id)
    if (item.answer !== undefined) record.answers.reading = item.answer
    for (const [i, task] of item.tasks.entries()) {
      assert.ok(!taskPassed(task, undefined), item.id)
      const answer = task.type === 'branch' ? [1, 1] : task.type === 'lunar' ? [60, 10] : task.expected
      assert.ok(taskPassed(task, answer), item.id)
      record.answers[i] = answer
    }
    if (item.writing) {
      record.draft = item.writing.fields.map(() => '任意の入力')
      record.submitted = true
      assert.ok(!canComplete(item, record), item.id)
      record.selfChecked = true
    }
    assert.ok(canComplete(item, record), item.id)
  }
})

test('lunar simulation enforces range and resolution and accepts rounding tolerance', () => {
  const task = activities.find(item => item.id === 'lunar-gravity').tasks[0]
  for (const invalid of [null, NaN, '', ' ', -1, 501, 1.01]) assert.equal(lunarPrediction(invalid), null)
  assert.equal(lunarPrediction(0), 0)
  assert.equal(lunarPrediction(60), 10)
  assert.equal(lunarPrediction(500), 83.3)
  assert.ok(taskPassed(task, [60, 9.9]))
  assert.ok(taskPassed(task, [60, 10.1]))
  assert.ok(!taskPassed(task, [60, 10.101]))
  assert.ok(!taskPassed(task, [500.1, 83.3]))
  assert.ok(!taskPassed(task, [0, -0.1]))
})

test('Adventure completion and re-enrollment leave review events, XP and existing cards alone', () => {
  const data = emptyState()
  const item = { id: 'v-n3-mimi-006', jp: '先輩', kind: 'vocabulary' }
  data.packs.test = { items: [item] }
  const date = new Date('2026-12-11T06:00:00Z')
  enroll(data, item.id, date)
  const cards = structuredClone(data.cards)
  const events = structuredClone(data.events)
  const before = reconcileGame(data, null, date)
  data.adventure = storeAdventureRecord(migrateAdventure(), 'episodes', 'school-2', { ...freshAdventureRecord(), completed: true })
  enroll(data, item.id, new Date('2026-12-13T09:00:00Z'))
  assert.deepEqual(data.cards, cards)
  assert.deepEqual(data.events, events)
  assert.equal(growth(reconcileGame(data, before, date), date).xp, growth(before, date).xp)
  assert.equal(growth(before, date).xp, 0)
})

test('all 43 expected optimized assets have valid WebP versions with unique sizes', async () => {
  const manifest = JSON.parse(await readFile(new URL('../src/n3-art.json', import.meta.url)))
  const expected = [...worlds.map(world => world.art), ...series.map(group => group.cover), ...episodes.map(ep => ep.assetKey),
    ...Array.from({ length: 12 }, (_, i) => Object.keys(manifest).find(key => key.startsWith(String(i + 1).padStart(2, '0') + '-')))]
  assert.equal(new Set(expected).size, 43)
  assert.deepEqual(new Set(Object.keys(manifest)), new Set(expected))
  for (const [key, versions] of Object.entries(manifest)) {
    assert.equal(new Set(versions.map(([width]) => width)).size, versions.length)
    for (const [width, height] of versions) {
      assert.ok(width > 0 && height > 0)
      const image = await readFile(new URL(`../public/n3/assets/${key}-${width}.webp`, import.meta.url))
      assert.equal(image.toString('ascii', 0, 4), 'RIFF')
      assert.equal(image.toString('ascii', 8, 12), 'WEBP')
    }
  }
})

test('replaying Adventure does not increase the existing per-card JST review credit', () => {
  const data = emptyState()
  const item = { id: 'v-n3-mimi-006', jp: '先輩', kind: 'vocabulary' }
  data.packs.test = { items: [item] }
  const at = '2026-12-11T14:59:00Z'
  const nextDay = '2026-12-11T15:00:00Z'
  const review = { type: 'review', itemId: item.id, dimension: 'recognition', rating: 'Good', at }
  data.events.push(review, { ...review, rating: 'Again' }, { ...review, at: nextDay })
  const now = new Date(nextDay)
  const before = reconcileGame(data, null, now)
  assert.equal(growth(before, now).xp, 6)
  assert.equal(growth(before, now).reviewsToday, 1)
  for (let i = 0; i < 3; i++) {
    data.adventure = storeAdventureRecord(data.adventure, 'episodes', 'school-2', {
      ...freshAdventureRecord(), completed: true, updatedAt: nextDay,
    })
  }
  assert.deepEqual(reconcileGame(data, before, now).credit, before.credit)
})

test('Adventure contrast links use the installed N3 item IDs in shared detail components', async () => {
  const { vocabularyComparison } = await import('../src/vocabulary-comparisons.js')
  const { n3GrammarContrast } = await import('../src/n3-adventure-content.js')
  const peers = [
    { id: 'v-n3-mimi-004', jp: '年上', kana: 'としうえ', kind: 'vocabulary' },
    { id: 'v-n3-mimi-005', jp: '目上', kana: 'めうえ', kind: 'vocabulary' },
  ]
  assert.deepEqual(vocabularyComparison(peers[0], peers).cards.map(card => card.entry.id), peers.map(item => item.id))
  assert.equal(vocabularyComparison(peers[0], [{ ...peers[1], id: 'other-level' }]), undefined)
  const start = { id: 'g-n3-riki-101', jp: 'V ます＋はじめる', kind: 'grammar' }
  const sudden = { id: 'g-n3-riki-108', jp: 'V ます＋出す', kind: 'grammar' }
  assert.equal(n3GrammarContrast(start, new Map([[start.id, start], [sudden.id, sudden]])).other, sudden)
})

test('horror learning points use the original 11 IDs and three validated author-created entries', async () => {
  const { installN3HorrorOriginals, n3VocabularyStudy, n3GrammarStudy } = await import('../src/n3-learning-content.js')
  const { validatePack } = await import('../src/model.js')
  const fixtures = [
    ['v-n3-mimi-006', '先輩', 'せんぱい'], ['v-n3-mimi-007', '後輩', 'こうはい'], ['v-n3-mimi-009', '相手', 'あいて'],
    ['v-n3-mimi-011', '友人', 'ゆうじん'], ['v-n3-mimi-013', '生年月日', 'せいねんがっぴ'],
    ['g-n3-riki-098', '～ふりをする'], ['g-n3-riki-108', 'V ます＋出す'], ['g-n3-riki-095', 'Ｖたまま'],
    ['g-n3-riki-101', 'V ます＋はじめる'], ['g-n3-riki-102', 'V てはじめて'], ['g-n3-riki-111', 'N+だらけ'],
  ].map(([id,jp,kana]) => ({ id,jp,kana,kind:id.startsWith('v-') ? 'vocabulary' : 'grammar',vi:'Nghĩa sách',sources:[{location:'fixture'}] }))
  const pack = { format:'kotoba-curriculum',version:1,datasetId:'kitsune-n3',level:'N3',items:fixtures }
  assert.equal(installN3HorrorOriginals(pack),true)
  assert.equal(installN3HorrorOriginals(pack),false)
  const supplemental = validatePack(pack).items.slice(14)
  assert.deepEqual(supplemental.map(item => item.jp), [
    '重力', '約', '実験', '月', '海', '～上げる', '～より', '～前に', 'もし～たら', '～てから', '～かもしれない',
  ])
  for (const item of supplemental) {
    assert.ok(n3VocabularyStudy(item) || n3GrammarStudy(item), item.jp)
  }
  assert.deepEqual(pack.items.slice(0,11),fixtures)
  const episodesInScope = episodes.filter(ep => ['school','midnight-call'].includes(ep.series))
  assert.equal(episodesInScope.length,8)
  const byId = new Map(pack.items.map(item => [item.id,item]))
  const distinct = new Set()
  for (const label of episodesInScope.flatMap(ep => ep.targets)) {
    const item = resolveN3Target(label,byId)
    assert.ok(item,label)
    distinct.add(item.id)
    assert.ok(n3VocabularyStudy(item) || n3GrammarStudy(item), label)
  }
  assert.equal(distinct.size,14)
  const existing = { ...pack, items:[...fixtures, { ...pack.items[11], id:'v-n3-future-totsuzen' }] }
  assert.ok(installN3HorrorOriginals(existing))
  assert.equal(existing.items.filter(item => item.jp === '突然').length,1)
  assert.equal(installN3HorrorOriginals({ ...pack, datasetId:'n1', level:'N1' }),false)
})

test('N3 expansion authors all 22 remaining unique targets without changing Horror scope', async () => {
  const { default: enrichment } = await import('../src/n3-adventure-enrichment.json', { with: { type: 'json' } })
  const { n3VocabularyStudy, n3GrammarStudy } = await import('../src/n3-learning-content.js')
  const horror = new Set(episodes.filter(ep => ['school','midnight-call'].includes(ep.series)).flatMap(ep => ep.targets))
  const all = new Set([...episodes,...activities].flatMap(item => item.targets))
  const remaining = [...all].filter(label => !horror.has(label)).sort()
  const authored = [...enrichment.vocabulary,...enrichment.grammar]
  assert.equal(all.size, 36)
  assert.equal(horror.size, 14)
  assert.equal(enrichment.vocabulary.length, 13)
  assert.equal(enrichment.grammar.length, 9)
  assert.deepEqual(authored.map(note => note.label).sort(), remaining)
  for (const [i,note] of enrichment.vocabulary.entries()) {
    const item = { id: note.sourceId ?? 'v-n3-fixture-' + i, kind:'vocabulary', jp:note.label, kana:note.kana }
    const study = n3VocabularyStudy(item)
    assert.ok(study?.cue && study?.contrast && study?.example?.length === 2, note.label)
    assert.ok(study.usage.length >= 2 && study.related.length > 0, note.label)
    assert.equal(study.memory.reading.join(''), item.kana)
    assert.equal(n3VocabularyStudy({...item,kana:'ちがう'}),undefined)
    assert.equal(n3VocabularyStudy({...item,id:'v-n1-fixture-' + i}),undefined)
  }
  for (const [i,note] of enrichment.grammar.entries()) {
    const item = { id:note.sourceId ?? 'g-n3-fixture-' + i,kind:'grammar',jp:note.sourceForm ?? note.label }
    const study = n3GrammarStudy(item)
    assert.ok(study?.tip && study?.connection && study?.examples?.length === 2,note.label)
    assert.ok(study.question.includes('（　）') && study.choices[study.answer],note.label)
    assert.equal(n3GrammarStudy({...item,id:'g-n1-fixture-' + i}),undefined)
  }
  // Library enrichment now covers 上がる independently; it must not receive the Adventure 上げる note.
  const libraryNote = n3GrammarStudy({id:'g-n3-riki-106',kind:'grammar',jp:'V ます＋上がる'})
  assert.equal(libraryNote?.id,'g-n3-riki-106')
  assert.ok(libraryNote.connection.includes('上がる'))
  assert.ok(!libraryNote.aliases.includes('～上げる'))
  // Fixture coverage is not proof of identity in the encrypted production curriculum.
})

test('academic revision preserves existing answer indexes, task contracts and writing field IDs', async () => {
  const previous = [
    ["school-1",1,[["choice",1]],["日本語"]],
    ["school-2",1,[["sort",[0,1]]],["日本語"]],
    ["school-3",0,[["order",[1,2,0]]],["日本語"]],
    ["school-4",2,[["order",[1,2,0]]],["日本語"]],
    ["school-5",1,[["sort",[1,0]]],["日本語"]],
    ["school-6",0,[["evidence",2]],["日本語"]],
    ["school-7",2,[["order",[1,3,0,2]],["choice",0]],["日本語"]],
    ["mars-1",0,[["lunar",null]],["日本語"]],
    ["ancient-city-1",0,[["compare",1]],["日本語"]],
    ["yokai-1",1,[["sort",[0,1]]],["日本語"]],
    ["future-1",0,[["sort",[0,1]]],["日本語"]],
    ["time-travel-1",1,[["sort",[1,0]]],["日本語"]],
    ["island-1",2,[["order",[2,1,0]]],["日本語"]],
    ["midnight-call-1",0,[["evidence",1]],["日本語"]],
    ["moon-1",1,[["sort",[0,1]]],["日本語"]],
    ["customs-1",2,[["sort",[0,1]]],["日本語"]],
    ["mystery-file",null,[["sort",[0,0,0,1]],["evidence",1]],null],
    ["lunar-gravity",null,[["lunar",null],["choice",0]],null],
    ["escape-lock",null,[["lock",[0,1,2]]],["日本語"]],
    ["grammar-diary",null,[["order",[2,0,1]],["gap","まま"]],["日本語"]],
    ["world-mystery",null,[["compare",[0,1]]],["日本語"]],
    ["what-if",null,[["branch",null]],["日本語"]],
    ["yokai-guide",null,[["sort",[0,1]]],["名前","住む場所","特徴"]],
    ["future-news",null,[["sort",[1,0]]],["見出し","本文"]],
    ["fact-hypothesis",null,[["sort",[0,1,2]]],null],
    ["story-sequence",null,[["order",[3,5,2,6,0,1,4]],["choice",0]],["日本語"]]
  ]
  const actual = [...episodes,...activities].map(item => [
    item.id, item.answer ?? null, item.tasks.map(task => [task.type,task.expected ?? null]),item.writing?.fields ?? null,
  ])
  assert.deepEqual(actual,previous)
  for (const ep of episodes) {
    assert.ok(ep.passage.length >= 150 && ep.passage.length <= 300,ep.id)
    assert.ok(ep.understandingFeedback.length >= 50,ep.id)
    assert.equal(ep.options.length,3,ep.id)
  }
  const { horrorVocabulary,horrorGrammar } = await import('../src/n3-learning-content.js')
  for (const [label,note] of horrorVocabulary) assert.ok(note.usage.length >= 2,label)
  for (const [label,note] of horrorGrammar) assert.ok(note.examples.length >= 2 && note.choices[note.answer],label)
})

test('V3 episodes have source-grounded bilingual feedback and all target notes', () => {
  const targets = new Set([...episodes, ...activities].flatMap(item => item.targets))
  assert.equal(targets.size, 36)
  assert.deepEqual(Object.keys(adventureTargetNotes).sort(), [...targets].sort())
  assert.equal([...targets].filter(label => /^[～]|もし～/u.test(label)).length, 16)
  for (const note of Object.values(adventureTargetNotes)) {
    assert.equal(note.length, 2)
    assert.ok(note.every(Boolean))
  }
  for (const episode of episodes) {
    assert.ok(episode.hint && episode.writing.prompt && episode.writing.cue, episode.id)
    assert.equal(new Set(episode.options).size, 3, episode.id)
    for (const quote of episode.explanation.split('／')) {
      assert.ok(episode.passage.includes(quote), episode.id + ': ' + quote)
    }
    assert.ok(episode.understandingFeedback.includes(episode.explanation), episode.id)
  }
  const finale = episodes.find(episode => episode.id === 'school-7')
  for (const clue of ['録音', '糸', '電話の声', '明かり', '安全な道', '録画', '鍵', '誕生日', '卒業前']) {
    assert.ok(finale.passage.includes(clue), clue)
  }
  const mars = episodes.find(episode => episode.id === 'mars-1')
  assert.match(mars.passage, /空気の影響を無視し、同じ初速/)
  assert.match(mars.passage, /質量は変わらない/)
})

 test('What-if preserves all four answer pairs and distinct consequences', () => {
  const task = activities.find(item => item.id === 'what-if').tasks[0]
  const consequences = []
  for (let branch = 0; branch < 2; branch++) {
    for (let action = 0; action < 2; action++) {
      assert.ok(taskPassed(task, [branch, action]))
      const consequence = task.consequences[branch][action]
      assert.equal(typeof consequence, 'string')
      assert.ok(consequence.length > 0)
      consequences.push(consequence)
    }
  }
  assert.equal(new Set(consequences).size, 4)
})
