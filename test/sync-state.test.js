import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyState, enroll, grade } from '../src/model.js'
import { emptyGame } from '../src/kitsune.js'
import { generateSyncKey, importSyncKey, restoreSyncCopy, synchronize } from '../src/sync-state.js'

import builtin from '../src/flashcard/marketing-interview-v2.json' with { type: 'json' }
import { activeDirection, freshFlashcards, gradeFlashcard, resumeSyncedSession, startSession } from '../src/flashcard/study.js'

const target = 'example/kitsune-progress'
const makeKey = () => importSyncKey(generateSyncKey())
const fixed = new Date('2026-01-01T00:00:00Z')
const copy = value => structuredClone(value)
const error = status => Object.assign(new Error(String(status)), { status })

function device(pack = {}) {
  const state = { data: { ...emptyState(), packs: pack, game: emptyGame() }, meta: undefined, revision: 0, backups: [] }
  return {
    state,
    read: async () => copy(state),
    write: async (revision, meta, progress, backup) => {
      if (revision !== state.revision) return false
      if (progress) state.data = { ...copy(progress), packs: state.data.packs }
      if (backup) state.backups.unshift(copy(backup))
      state.meta = copy(meta)
      state.revision++
      return true
    },
    change(callback) {
      callback(state.data)
      state.revision++
    },
  }
}

function git() {
  let data
  let counter = 0
  return {
    readonly() { return data },
    denied: false,
    loseConfirmation: false,
    onWrite: null,
    async read() {
      if (this.denied) throw error(401)
      return data && copy(data)
    },
    async write(sha, text) {
      if (data?.sha !== sha) throw error(409)
      data = { text, sha: String(++counter) }
      this.onWrite?.()
      if (this.loseConfirmation) {
        this.loseConfirmation = false
        throw new TypeError('offline')
      }
    },
  }
}

test('three sequential devices share progress but keep their own course packs', async () => {
  const key = await makeKey()
  const remote = git()
  const laptop = device({ course: { protected: '教材-N1' } })
  const tablet = device()
  const phone = device()
  const sync = local => synchronize({ local, remote, key, target })
  laptop.change(data => enroll(data, 'sample', fixed))
  assert.equal(await sync(laptop), 'synced')
  assert.equal(await sync(tablet), 'downloaded')
  tablet.change(data => assert.ok(grade(data, 'sample:recognition', 'Good', 0, new Date(+fixed + 30000))))
  assert.equal(await sync(tablet), 'synced')
  assert.equal(await sync(phone), 'downloaded')
  phone.change(data => {
    data.game.name = 'Momo'
    data.units['lesson'] = 2
  })
  assert.equal(await sync(phone), 'synced')
  assert.equal(await sync(laptop), 'downloaded')
  assert.equal(laptop.state.data.cards['sample:recognition'].reps, 1)
  assert.equal(laptop.state.data.events.length, 2)
  assert.equal(laptop.state.data.game.name, 'Momo')
  assert.equal(laptop.state.data.units.lesson, 2)
  assert.equal(laptop.state.data.packs.course.protected, '教材-N1')
  assert.deepEqual(phone.state.data.packs, {})
  assert.doesNotMatch(remote.readonly().text, /sample|Momo|教材/)
})

test('disjoint branches merge while wrong keys and a deleted remote fail closed', async () => {
  const key = await makeKey(), remote = git(), laptop = device(), phone = device()
  const sync = local => synchronize({ local, remote, key, target })
  laptop.change(data => enroll(data, 'first', fixed))
  await sync(laptop)
  await sync(phone)
  laptop.change(data => enroll(data, 'offline', fixed))
  phone.change(data => enroll(data, 'newer', fixed))
  await sync(phone)
  assert.equal(await sync(laptop), 'downloaded')
  assert.equal(await sync(phone), 'downloaded')
  assert.ok(laptop.state.data.cards['offline:recognition'])
  assert.ok(phone.state.data.cards['newer:recognition'])
  await assert.rejects(synchronize({ local: device(), remote, key: await makeKey(), target }))
  assert.equal(await synchronize({ local: phone, remote: git(), key, target }), 'conflict')
})

test('renewed access retries an unconfirmed write without losing later work', async () => {
  const key = await makeKey(), remote = git(), laptop = device(), phone = device()
  const sync = local => synchronize({ local, remote, key, target })
  laptop.change(data => enroll(data, 'first', fixed))
  remote.denied = true
  await assert.rejects(sync(laptop), { status: 401 })
  assert.ok(laptop.state.data.cards['first:recognition'])
  remote.denied = false
  remote.loseConfirmation = true
  await assert.rejects(sync(laptop), /offline/)
  laptop.change(data => enroll(data, 'second', fixed))
  assert.equal(await sync(laptop), 'synced')
  assert.equal(await sync(phone), 'downloaded')
  assert.equal(phone.state.data.events.length, 2)
})

test('GitHub transport refuses public repositories and attaches the observed SHA on writes', async () => {
  const { githubProgress } = await import('../src/sync-github.js')
  const token = 'github_pat_' + 'A'.repeat(40)
  const requests = []
  let privateRepo = false
  const fetcher = async (url, init) => {
    requests.push({ url, init })
    assert.equal(new URL(url).origin, 'https://api.github.com')
    assert.equal(init.headers.Authorization, 'Bearer ' + token)
    assert.equal(init.credentials, 'omit')
    assert.equal(init.redirect, 'error')
    if (!url.includes('/contents/')) return Response.json({
      private: privateRepo, full_name: target, default_branch: 'private-branch',
    })
    if (init.method === 'GET') return Response.json({ type: 'file', encoding: 'base64', content: btoa('abc'), sha: 'observed-sha' })
    return Response.json({ content: { sha: 'new-sha' } })
  }
  await assert.rejects(githubProgress({ owner: 'example', token, fetcher }).read(), /private/)
  assert.equal(requests.length, 1)
  privateRepo = true
  const client = githubProgress({ owner: 'example', token, fetcher })
  const old = await client.read()
  assert.deepEqual(old, { sha: 'observed-sha', text: 'abc' })
  assert.ok(requests.some(request => new URL(request.url).pathname.endsWith('/readme')))
  await client.write(old.sha, 'ciphertext')
  assert.deepEqual(JSON.parse(requests.at(-1).init.body), {
    content: btoa('ciphertext'), message: 'Save encrypted Kitsune progress',
    branch: 'private-branch', sha: 'observed-sha',
  })
  assert.ok(requests.every(request => !request.url.includes(token) && !request.init.body?.includes(token)))
})

test('single-user session saves in response to learning and reconnects without polling', async () => {
  const { createSyncSession } = await import('../src/sync-session.js')
  const key = await makeKey(), remote = git(), laptop = device(), phone = device()
  let isOnline = false
  let resolve
  let wanted
  const waitFor = state => new Promise(done => {
    resolve = done
    wanted = state
  })
  const session = createSyncSession({
    local: laptop, online: () => isOnline,
    notify(state) { if (state === wanted) resolve() },
    onDownload: async () => {},
  })
  const offline = waitFor('offline')
  session.connect({ key, remote, target })
  await offline
  laptop.change(data => enroll(data, 'offline-then-sent', fixed))
  session.changed()
  assert.equal(remote.readonly(), undefined)
  isOnline = true
  const synced = waitFor('synced')
  session.resume()
  await synced
  assert.equal(await synchronize({ local: phone, remote, key, target }), 'downloaded')
  assert.equal(phone.state.data.events.length, 1)
  laptop.change(data => enroll(data, 'changed-then-sent', fixed))
  const afterChange = waitFor('synced')
  session.changed()
  await afterChange
  assert.equal(await synchronize({ local: phone, remote, key, target }), 'downloaded')
  assert.equal(phone.state.data.events.length, 2)
})

test('a completed iPhone deck merges into a tablet with an ungraded EN → JP session', async () => {
  const key = await makeKey(), remote = git(), iphone = device(), ipad = device()
  const sync = local => synchronize({ local, remote, key, target })
  const settings = { size: 'all', group: '', hard: false, shuffle: false }
  iphone.change(data => {
    const flash = data.flashcards = freshFlashcards()
    const profile = activeDirection(flash, builtin.id, 'en-jp')
    startSession(profile, builtin, settings, fixed)
    for (const id of profile.session.ids) {
      profile.session.revealed = true
      assert.ok(gradeFlashcard(profile, { id: profile.session.id, index: profile.session.index, card: id }, 'Good', fixed))
    }
    activeDirection(flash, builtin.id, 'vi-jp')
  })
  ipad.change(data => {
    const flash = data.flashcards = freshFlashcards()
    startSession(activeDirection(flash, builtin.id, 'en-jp'), builtin, settings, fixed)
    data.units['ipad-only-lesson'] = 1
  })
  assert.equal(await sync(iphone), 'synced')
  assert.equal(await sync(ipad), 'downloaded')
  const profile = ipad.state.data.flashcards.study[builtin.id]['en-jp']
  assert.equal(Object.keys(profile.cards).length, builtin.cards.length)
  assert.equal(profile.events.length, builtin.cards.length)
  assert.deepEqual(profile.cards, JSON.parse(JSON.stringify(iphone.state.data.flashcards.study[builtin.id]['en-jp'].cards)))
  assert.equal(await sync(iphone), 'downloaded')
  assert.equal(iphone.state.data.units['ipad-only-lesson'], 1)
  assert.equal(await sync(ipad), 'synced')
  assert.equal(ipad.state.data.flashcards.study[builtin.id]['en-jp'].events.length, builtin.cards.length)
})

test('legacy cloud packets with core data migrate independently of local flashcards and dictionary decks', async () => {
  const key = await makeKey(), remote = git(), phone = device(), tablet = device()
  const sync = local => synchronize({ local, remote, key, target })
  phone.change(data => {
    enroll(data, 'old-core', fixed)
    data.game.credit['reading:old'] = { xp: 12, at: fixed.toISOString() }
  })
  await sync(phone)
  tablet.change(data => {
    data.flashcards = freshFlashcards()
    data.flashcards.interview = { unit: '02', row: 3, level: 2, tab: 'map', lang: 'en' }
    data.dictionaries = { N3: { entries: { x: { id: 'x', entry: { jp: '語', kana: 'ご', vi: [], en: [], refs: [], senses: [] } } }, cards: {}, events: [] } }
    data.units['tablet-only'] = 3
  })
  assert.equal(await sync(tablet), 'downloaded')
  await sync(phone)
  assert.ok(phone.state.data.cards['old-core:production'])
  assert.equal(phone.state.data.flashcards.interview.row, 3)
  assert.equal(phone.state.data.dictionaries.N3.entries.x.entry.jp, '語')
  assert.equal(phone.state.data.units['tablet-only'], 3)
  assert.equal(phone.state.data.game.credit['reading:old'].xp, 12)
})

test('concurrent ratings preserve both review events, separate directions and both unfinished sessions', async () => {
  const key = await makeKey(), remote = git(), iphone = device(), ipad = device()
  const sync = local => synchronize({ local, remote, key, target })
  const settings = { size: 10, group: '', hard: false, shuffle: false }
  const work = (local, rating, time, mode) => local.change(data => {
    const flash = data.flashcards ??= freshFlashcards()
    const profile = activeDirection(flash, builtin.id, mode)
    startSession(profile, builtin, settings, time)
    profile.session.revealed = true
    assert.ok(gradeFlashcard(profile, { id: profile.session.id, index: 0, card: builtin.cards[0].id }, rating, time))
  })
  work(iphone, 'Good', fixed, 'en-jp')
  work(ipad, 'Hard', new Date(+fixed + 60000), 'en-jp')
  work(ipad, 'Good', fixed, 'jp-en')
  work(iphone, 'Good', fixed, 'vi-jp')
  await sync(iphone)
  await sync(ipad)
  const profile = ipad.state.data.flashcards.study[builtin.id]['en-jp']
  assert.deepEqual(profile.events.map(event => event.rating), ['Good', 'Hard'])
  assert.equal(+new Date(profile.cards[builtin.cards[0].id + ':recognition'].last_review), +fixed + 60000)
  const parked = Object.keys(profile.parked)
  assert.equal(parked.length, 1)
  const archive = profile.parked[parked[0]]
  assert.equal(archive.index, 1)
  assert.equal(resumeSyncedSession(profile, parked[0], fixed), true)
  assert.equal(profile.session.id, archive.id)
  assert.equal(profile.session.index, archive.index)
  assert.ok(ipad.state.data.flashcards.study[builtin.id]['jp-en'])
  assert.ok(ipad.state.data.flashcards.study[builtin.id]['vi-jp'])
})

test('GitHub SHA conflicts fetch and merge the winning concurrent write before retrying', async () => {
  const key = await makeKey(), remote = git(), first = device(), second = device()
  const sync = local => synchronize({ local, remote, key, target })
  first.change(data => enroll(data, 'initial', fixed))
  await sync(first)
  await sync(second)
  first.change(data => enroll(data, 'device-a', fixed))
  second.change(data => enroll(data, 'device-b', fixed))
  const write = remote.write.bind(remote)
  remote.write = async (sha, payload) => {
    remote.write = write
    await sync(second)
    return write(sha, payload)
  }
  assert.equal(await sync(first), 'downloaded')
  await sync(second)
  assert.equal(second.state.data.events.length, 3)
  assert.ok(second.state.data.cards['device-a:recognition'])
  assert.ok(second.state.data.cards['device-b:recognition'])
})

test('conflicting note edits retain encrypted copies and can recover onto an empty device', async () => {
  const key = await makeKey(), remote = git(), phone = device(), tablet = device()
  const sync = local => synchronize({ local, remote, key, target })
  phone.change(data => { data.notes = [{ id: 'note', text: 'original' }] })
  await sync(phone)
  await sync(tablet)
  phone.change(data => { data.notes[0].text = 'phone private edit' })
  tablet.change(data => { data.notes[0].text = 'tablet private edit' })
  await sync(phone)
  const remoteBefore = remote.readonly()
  assert.equal(await sync(tablet), 'conflict')
  assert.equal(tablet.state.data.notes[0].text, 'tablet private edit')
  assert.deepEqual(remote.readonly(), remoteBefore)
  const backup = tablet.state.backups[0]
  assert.doesNotMatch(JSON.stringify(backup), /private edit/)
  const local = device()
  assert.equal(await restoreSyncCopy({ local, key, target, backup, source: 'device' }), 'downloaded')
  assert.equal(local.state.data.notes[0].text, 'tablet private edit')
  await assert.rejects(restoreSyncCopy({ local, key: await makeKey(), target, backup, source: 'github' }))
  assert.equal(local.state.data.notes[0].text, 'tablet private edit')
})

test('N1/N3, Adventure, dictionary schedules and XP survive merges without double award', async () => {
  const { activities, episodes } = await import('../src/n3-adventure-content.js')
  const { freshAdventureRecord } = await import('../src/n3-adventure-state.js')
  const { emptyDictionaryDeck, saveDictionaryCard, gradeDictionaryCard } = await import('../src/dictionary-deck.js')
  const key = await makeKey(), remote = git(), first = device(), second = device()
  const sync = local => synchronize({ local, remote, key, target })
  const n1 = { jp: '語彙', kana: 'ごい', vi: ['từ vựng'], en: ['vocabulary'], refs: [], senses: [], homograph: 'n1-catalog' }
  const jp = { ...n1, homograph: 'jmdict' }
  const credit = { xp: 3, at: fixed.toISOString() }
  first.change(data => {
    enroll(data, 'N1-example', fixed)
    data.game.credit['review:duplicate-credit'] = credit
    data.adventure = { version: 1, episodes: { [episodes[0].id]: { ...freshAdventureRecord(), stage: 2, completed: true } }, activities: {} }
    const deck = emptyDictionaryDeck()
    data.dictionaries = { N1: deck }
    const { id } = saveDictionaryCard(deck, n1, fixed)
    assert.ok(gradeDictionaryCard(deck, id + ':recognition', 'Good', 0, fixed))
  })
  second.change(data => {
    enroll(data, 'N3-example', fixed)
    data.game.credit['review:duplicate-credit'] = credit
    data.game.credit['review:second-credit'] = credit
    data.adventure = { version: 1, episodes: {}, activities: { [activities[0].id]: { ...freshAdventureRecord(), draft: ['日本語'] } } }
    data.dictionaries = { N1: emptyDictionaryDeck(), N3: emptyDictionaryDeck() }
    saveDictionaryCard(data.dictionaries.N1, jp, fixed)
    saveDictionaryCard(data.dictionaries.N3, jp, fixed)
  })
  await sync(first)
  assert.equal(await sync(second), 'downloaded')
  assert.ok(second.state.data.cards['N1-example:recognition'])
  assert.ok(second.state.data.cards['N3-example:recognition'])
  assert.equal(Object.keys(second.state.data.game.credit).length, 2)
  assert.equal(second.state.data.adventure.episodes[episodes[0].id].completed, true)
  assert.deepEqual(second.state.data.adventure.activities[activities[0].id].draft, ['日本語'])
  assert.equal(Object.keys(second.state.data.dictionaries.N1.entries).length, 1)
  assert.equal(Object.keys(second.state.data.dictionaries.N3.entries).length, 1)
  assert.equal(Object.values(second.state.data.dictionaries.N1.cards)[0].reps, 1)
  assert.equal(Object.values(second.state.data.dictionaries.N3.cards)[0].reps, 0)
  assert.equal(second.state.data.dictionaries.N1.events.length, 1)
  await sync(first)
  await sync(second)
  assert.equal(second.state.data.dictionaries.N1.events.length, 1)
})
