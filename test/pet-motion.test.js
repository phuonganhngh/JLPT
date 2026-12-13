import test from 'node:test'
import assert from 'node:assert/strict'
import { availableIdleMove, idleDelay, lickAmount, mealTiming, nextPetMove } from '../src/pet-motion.js'

test('learning reactions take priority over touch and automatic idles', () => {
  const greet = nextPetMove(null, 'greet', 'opening', 0)
  const pet = nextPetMove(greet, 'pet', 'touch', 100)
  const review = nextPetMove(pet, 'review', 'learning', 200)
  assert.equal(pet.name, 'pet')
  assert.equal(review.name, 'review')
  assert.equal(nextPetMove(review, 'feed', 'touch', 300), review)
  assert.equal(nextPetMove(review, 'look', 'idle', 350), review)
  assert.equal(nextPetMove(review, 'feed', 'touch', review.ends).name, 'feed')
})

test('repeated taps preserve the running reaction and a new learning outcome can replace it', () => {
  const play = nextPetMove(null, 'play', 'touch', 0)
  assert.equal(nextPetMove(play, 'play', 'touch', 20), play)
  const correct = nextPetMove(play, 'correct', 'learning', 30, 'toy')
  assert.equal(correct.object, 'toy')
  assert.equal(nextPetMove(correct, 'unit', 'learning', 40).name, 'unit')
  assert.equal(nextPetMove(correct, 'unknown', 'touch', 50), correct)
})

test('idle scheduling varies and only chooses clips that have assets', () => {
  assert.equal(idleDelay(() => 0), 7500)
  assert.equal(idleDelay(() => 0.9999), 15499)
  assert.equal(availableIdleMove(() => false, () => 0.9), 'look')
  assert.equal(availableIdleMove(name => name === 'blink', () => 0.9), 'blink')
  assert.equal(nextPetMove(null, 'rest', 'idle', 100).ends, 0)
})

test('touching a body part selects the corresponding reaction', () => {
  for (const [action, cue] of [
    ['pet', 'head-tilt'], ['earLeft', 'ear-left'], ['earRight', 'ear-right'],
    ['ears', 'ear-twitch'], ['belly', 'roll-over'], ['tail', 'tail-wag'],
  ]) {
    const move = nextPetMove(null, action, 'touch', 100)
    assert.equal(move.name, action)
    assert.equal(move.cue, cue)
    assert.equal(move.pose, 'sitting')
  }
})

test('feeding has one short lick at the plate switch and ignores a repeated tap', () => {
  const move = nextPetMove(null, 'feed', 'touch', 100)
  assert.equal(move.duration, mealTiming.duration)
  const visible = Array.from({ length: move.duration }, (_, time) => lickAmount(time) > 0)
  assert.equal(visible.filter((active, index) => active && !visible[index - 1]).length, 1)
  assert.equal(lickAmount(mealTiming.contact), 1)
  assert.equal(lickAmount(move.duration), 0)
  assert.equal(nextPetMove(move, 'feed', 'touch', 120), move)
})
