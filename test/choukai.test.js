import test from 'node:test'
import assert from 'node:assert/strict'
import {
  choukaiHash, choukaiRoute, choukaiSelection, indexChoukai, gradedQuestion,
  verifiedInterval, createChoukaiAudioManager, choukaiProgress,
} from '../src/choukai-data.js'
import { emptyState, recordChoukaiAttempt } from '../src/model.js'
import { addChoukaiFlashcard, choukaiFlashcard } from '../src/choukai-flashcard.js'
import { mergeProgress } from '../src/sync-merge.js'

const section = {level:'N1',year:2026,month:7,mondai:5,audio_file:'N1_2026-07_M05.mp3'}
const common = {...section,question_group_id:'group',audio_start:12,audio_end:66,timestamp_verification_status:'verified'}
const first = {...section,question_id:'first',question_number:1,question_group_id:'group',
  data_status:'ready',answer_verification_status:'verified',options:[{id:'1'},{id:'2'}],correct_answer:'2'}
const second = {...first,question_id:'second',question_number:2}

test('both Choukai entry orders resolve the same question and common audio', () => {
  const index = indexChoukai({version:1,sections:[section]},{version:1,groups:[common],questions:[first,second]})
  const state = ['year','type'].map(order => choukaiSelection(index,'N1',choukaiRoute(
    choukaiHash({level:'N1',order,date:'2026-07',mondai:5,question:2}))))
  assert.equal(state[0].question, second)
  assert.equal(state[1].question, second)
  assert.deepEqual(verifiedInterval(first,state[0].group), verifiedInterval(second,state[1].group))
  assert.equal(state[1].section.audio_file, section.audio_file)
})

test('answer and timeline verification are independent', () => {
  assert.equal(gradedQuestion(first),true)
  assert.equal(gradedQuestion({...first,mondai:2}),false)
  assert.equal(gradedQuestion({...first,answer_verification_status:'missing'}),false)
  assert.equal(gradedQuestion({...first,options:[{id:'1'}]}),false)
  assert.equal(verifiedInterval({...first,audio_start:0,audio_end:5}),undefined)
  assert.equal(verifiedInterval(undefined,{...common,audio_end:11}),undefined)
  assert.deepEqual(verifiedInterval(first,common),{start:12,end:66})
})

test('N1 Mondai 1–2 accept four numbered choices from a verified printed prompt', () => {
  const data = {...first,level:'N1',mondai:1,choice_presentation:'printed',
    options:['1','2','3','4'].map(id => ({id})),
    question_text:[{type:'image',src:'source/n1-2010-07-m01-q1-booklet.webp'}]}
  assert.equal(gradedQuestion(data),true)
  assert.equal(gradedQuestion({...data,mondai:2}),true)
  assert.equal(gradedQuestion({...data,level:'N3'}),false)
  assert.equal(gradedQuestion({...data,question_text:[]}),false)
  assert.equal(gradedQuestion({...data,options:data.options.slice(0,3)}),false)
  assert.equal(gradedQuestion({...data,correct_answer:'5'}),false)
  assert.equal(gradedQuestion({...data,answer_verification_status:'missing'}),false)
})

test('correct-only uses a verified independent source or remains unavailable', () => {
  const manager = createChoukaiAudioManager('https://example.test/audio/')
  assert.equal(manager(section,common,first,false).url,'https://example.test/audio/N1_2026-07_M05.mp3')
  assert.equal(manager(section,common,first,true),undefined)
  assert.equal(manager({...section,correct_audio:{file:'N1_2026-07_M04_correct.mp3',verification_status:'pending'}},null,null,true),undefined)
  assert.equal(manager({...section,correct_audio:{file:'N1_2026-07_M04_correct.mp3',verification_status:'verified'}},null,null,true).file,
    'N1_2026-07_M04_correct.mp3')
})

test('N1 Pages URLs share exam folders for normal, timestamped and correct-only playback', () => {
  const local = 'https://app.example.test/choukai/audio/'
  const pages = 'https://phuonganhngh.github.io/kitsune-audio-n1/'
  const manager = createChoukaiAudioManager(local, pages.slice(0, -1))
  const normal = manager(section, common, first, false)
  assert.deepEqual(normal, {file:section.audio_file, url:`${pages}2026/07/${section.audio_file}`})
  assert.deepEqual(verifiedInterval(first, common, normal.file), {start:12,end:66})
  const correct = {file:'N1_2011-07_M04_correct.mp3',verification_status:'verified'}
  assert.equal(manager({...section,correct_audio:correct}, null, null, true).url,
    `${pages}2011/07/${correct.file}`)
  const n3 = {audio_file:'N3_2026-07_M01.mp3'}
  assert.equal(manager(n3, null, null, false).url, local + n3.audio_file)
  assert.equal(createChoukaiAudioManager(local)(section, common, first, false).url, local + section.audio_file)
})

test('question progress uses the existing event history and keeps retries', () => {
  const state = emptyState()
  recordChoukaiAttempt(state,first,'1')
  recordChoukaiAttempt(state,first,'2')
  const progress = choukaiProgress(state.events,'N1')
  assert.deepEqual([progress.attempts,progress.answered,progress.correct],[2,1,1])
  assert.equal(choukaiProgress(state.events,'N3').answered,0)
  assert.deepEqual([state.events[0].year,state.events[0].month,state.events[0].mondai],[2026,7,5])
})


test('Choukai vocabulary saves to the existing Flashcard store and merges across devices', async () => {
  const entry = {jp:'約束',kana:'やくそく',homograph:'1',senses:[{en:['promise']}],vi:['lời hứa']}
  const n1 = await choukaiFlashcard(entry,'N1')
  const n3 = await choukaiFlashcard(entry,'N3')
  assert.equal(await choukaiFlashcard({...entry,vi:[]},'N1'),undefined)
  const makeState = () => ({...emptyState(),flashcards:{decks:{},study:{},active:''}})
  const left=makeState(), right=makeState()
  assert.equal(addChoukaiFlashcard(left.flashcards,n1),true)
  assert.equal(addChoukaiFlashcard(left.flashcards,n1),false)
  assert.equal(addChoukaiFlashcard(right.flashcards,n3),true)
  const merged=mergeProgress(left,right,makeState())
  const deck=merged.flashcards.decks['choukai-vocabulary']
  assert.deepEqual(deck.groups,['N1','N3'])
  assert.equal(deck.cards.length,2)
})

test('2010 N1 M1–2 have 26 unique verified question clips matched to source and audio', async () => {
  const {readFile} = await import('node:fs/promises')
  const read = async name => JSON.parse(await readFile(new URL('../public/choukai/' + name, import.meta.url), 'utf8'))
  const [catalog, lessons, alignment, starts] = await Promise.all(['audio.json','lessons.json','alignment.json','section-starts.json'].map(read))
  const clips = alignment.clips.filter(c => /^n1-2010-(07|12)-m0[12]-q\d+$/.test(c.question_id))
  assert.equal(clips.length, 26)
  assert.equal(new Set(clips.map(c => c.question_id)).size, 26)
  for (const month of [7,12]) for (const mondai of [1,2]) {
    const section = catalog.sections.find(s => s.level === 'N1' && s.year === 2010 && s.month === month && s.mondai === mondai)
    const group = clips.filter(c => c.audio_file === section.audio_file).sort((a,b) => a.audio_start - b.audio_start)
    assert.equal(group.length, mondai === 1 ? 6 : 7)
    assert.equal(group[0].audio_start, starts.starts[section.audio_file])
    for (const [i,c] of group.entries()) {
      const q = lessons.questions.find(q => q.question_id === c.question_id)
      assert.ok(gradedQuestion(q))
      assert.ok(q.script.length)
      assert.equal(q.question_number, i + 1)
      assert.equal(c.timestamp_verification_status, 'verified')
      assert.deepEqual(verifiedInterval({...q,...c}, undefined, section.audio_file), {start:c.audio_start,end:c.audio_end})
      assert.ok(c.audio_start >= 0 && c.audio_end <= section.duration && c.audio_end > c.audio_start)
      if (i !== 0) assert.ok(group[i-1].audio_end < c.audio_start)
    }
  }
})

test('Sequence 02 and 04 cover all 116 N1 M1–2 intervals and retain 2010 intervals', async () => {
  const {readFile} = await import('node:fs/promises')
  const read = async name => JSON.parse(await readFile(new URL('../public/choukai/' + name, import.meta.url), 'utf8'))
  const [catalog, lessons, alignment] = await Promise.all(['audio.json','lessons.json','alignment.json'].map(read))
  const target = /^n1-(201[1-4]-(07|12)|2015-07)-m0[12]-q\d+$/
  const clips = alignment.clips.filter(c => target.test(c.question_id))
  const targets = lessons.questions.filter(q => target.test(q.question_id))
  const missing = targets.filter(q=>!clips.some(c=>c.question_id===q.question_id)).map(q=>q.question_id).sort()
  assert.equal(targets.length,116)
  assert.equal(clips.length,116)
  assert.deepEqual(missing,[])
  assert.equal(new Set(alignment.clips.map(c => c.question_id)).size,alignment.clips.length)
  for (const c of clips) {
    const q = targets.find(q=>q.question_id===c.question_id)
    const section = catalog.sections.find(s => s.audio_file === c.audio_file)
    assert.ok(gradedQuestion(q) && q.script?.length)
    assert.equal(section.year,q.year)
    assert.equal(section.month,q.month)
    assert.equal(section.mondai,q.mondai)
    assert.equal(c.timestamp_verification_status,'verified')
    assert.deepEqual(verifiedInterval({...q,...c},undefined,c.audio_file),{start:c.audio_start,end:c.audio_end})
    assert.ok(c.audio_start>=0 && c.audio_end>c.audio_start && c.audio_end<=section.duration)
  }
  for (const f of new Set(clips.map(c=>c.audio_file))) {
    const group=clips.filter(c=>c.audio_file===f).sort((a,b)=>a.audio_start-b.audio_start)
    for (let i=1;i<group.length;i++) assert.ok(group[i-1].audio_end<=group[i].audio_start)
  }
  assert.equal(alignment.clips.filter(c=>/^n1-2010-(07|12)-m0[12]-q\d+$/.test(c.question_id)).length,26)
})

test('Sequence 03 adds 13 verified intervals for December 2015 without replacing existing clips', async () => {
  const {readFile} = await import('node:fs/promises')
  const read = async name => JSON.parse(await readFile(new URL('../public/choukai/' + name, import.meta.url), 'utf8'))
  const [catalog, lessons, alignment, starts] = await Promise.all(['audio.json','lessons.json','alignment.json','section-starts.json'].map(read))
  const target = /^n1-2015-12-m0[12]-q\d+$/
  const clips = alignment.clips.filter(c=>target.test(c.question_id))
  const questions = lessons.questions.filter(q=>target.test(q.question_id))
  assert.equal(questions.length,13)
  assert.equal(clips.length,13)
  assert.equal(new Set(alignment.clips.map(c=>c.question_id)).size,alignment.clips.length)
  for (const m of [1,2]) {
    const audioFile = `N1_2015-12_M0${m}.mp3`
    const section = catalog.sections.find(s=>s.audio_file===audioFile)
    const group = clips.filter(c=>c.audio_file===audioFile).sort((a,b)=>a.audio_start-b.audio_start)
    assert.equal(group.length,m===1?6:7)
    assert.equal(group[0].audio_start,starts.starts[audioFile])
    for (const [i,c] of group.entries()) {
      const q = questions.find(q=>q.question_id===c.question_id)
      assert.ok(gradedQuestion(q) && q.script?.length)
      assert.equal(q.question_number,i+1)
      assert.equal(q.mondai,m)
      assert.equal(c.timestamp_verification_status,'verified')
      assert.deepEqual(verifiedInterval({...q,...c},undefined,audioFile),{start:c.audio_start,end:c.audio_end})
      assert.ok(c.audio_start>=0 && c.audio_end>c.audio_start && c.audio_end<=section.duration)
      if (i) assert.ok(group[i-1].audio_end<c.audio_start)
    }
  }
})


test('Sequence 04 covers every N1 question with a verified individual or shared interval', async () => {
  const {readFile} = await import('node:fs/promises')
  const read = async name => JSON.parse(await readFile(new URL('../public/choukai/' + name, import.meta.url), 'utf8'))
  const [catalog, lessons, alignment] = await Promise.all(['audio.json','lessons.json','alignment.json'].map(read))
  const questions = lessons.questions.filter(q => q.level === 'N1')
  assert.equal(questions.length,1101)
  const clips = new Map(alignment.clips.map(c=>[c.question_id,c]))
  const groups = new Map(alignment.groups.map(c=>[c.question_group_id,c]))
  assert.equal(clips.size,alignment.clips.length)
  assert.equal(groups.size,alignment.groups.length)
  for (const q of questions) {
    const c = q.question_group_id ? groups.get(q.question_group_id) : clips.get(q.question_id)
    assert.ok(c,q.question_id)
    const section = catalog.sections.find(s=>s.audio_file===c.audio_file)
    assert.ok(section,q.question_id)
    assert.equal(section.year,q.year)
    assert.equal(section.month,q.month)
    assert.equal(section.mondai,q.mondai)
    assert.equal(c.timestamp_verification_status,'verified')
    assert.ok(c.audio_start>=0 && c.audio_end>c.audio_start && c.audio_end<=section.duration,q.question_id)
  }
})
