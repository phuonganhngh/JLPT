import assert from 'node:assert/strict'
import test from 'node:test'
import { canUseDokkaiTraining, dokkaiTrainingHash, practiceDestination, practiceHashForLevel } from '../src/dokkai-training-route.js'

test('training belongs to the practice subroute and preserves the normal practice landing', () => {
  assert.equal(dokkaiTrainingHash, '#practice/dokkai-training')
  const n1 = { level: 'N1', needsUnlock: false }
  assert(canUseDokkaiTraining(n1))
  assert.equal(practiceDestination({ ...n1, hash: dokkaiTrainingHash }), 'training')
  assert.equal(practiceDestination({ ...n1, hash: '#practice' }), 'practice')
  assert.equal(practiceDestination({ ...n1, hash: '#reading' }), 'practice')
})

test('a direct route uses the existing unlock gate for locked N1', () => {
  const locked = { level: 'N1', needsUnlock: true, hash: dokkaiTrainingHash }
  assert.equal(canUseDokkaiTraining(locked), false)
  assert.equal(practiceDestination(locked), 'unlock')
  assert.equal(practiceHashForLevel(locked.hash, locked.level), dokkaiTrainingHash)
})

test('switching to N2 or N3 exits training without changing other routes', () => {
  for (const level of ['N2', 'N3']) {
    const ctx = { level, hash: dokkaiTrainingHash, needsUnlock: false }
    assert.equal(canUseDokkaiTraining(ctx), false)
    assert.equal(practiceDestination(ctx), 'practice')
    assert.equal(practiceHashForLevel(ctx.hash, level), '#practice')
    for (const hash of ['#reading/n2', '#choukai/n3', '#practice']) {
      assert.equal(practiceHashForLevel(hash, level), hash)
    }
  }
})
