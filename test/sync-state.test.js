import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyState, enroll, grade } from '../src/model.js'
import { emptyGame } from '../src/kitsune.js'
import { generateSyncKey, importSyncKey, synchronize } from '../src/sync-state.js'

const target = 'example/kitsune-progress'
const makeKey = () => importSyncKey(generateSyncKey())
const fixed = new Date('2026-01-01T00:00:00Z')
const copy = value => structuredClone(value)
const error = status => Object.assign(new Error(String(status)), { status })

function device(pack = {}) {
  const state = { data: { ...emptyState(), packs: pack, game: emptyGame() }, meta: undefined, revision: 0 }
  return {
    state,
    read: async () => copy(state),
    write: async (revision, meta, progress) => {
      if (revision !== state.revision) return false
      if (progress) state.data = { ...copy(progress), packs: state.data.packs }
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

test('two branches, wrong keys and a deleted remote fail closed', async () => {
  const key = await makeKey(), remote = git(), laptop = device(), phone = device()
  const sync = local => synchronize({ local, remote, key, target })
  laptop.change(data => enroll(data, 'first', fixed))
  await sync(laptop)
  await sync(phone)
  laptop.change(data => enroll(data, 'offline', fixed))
  phone.change(data => enroll(data, 'newer', fixed))
  await sync(phone)
  assert.equal(await sync(laptop), 'conflict')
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
